(function () {
  "use strict";

  var mark = window.TOMI_MARK;
  var activity = window.TOMI_LOGO_ACTIVITY;
  if (!mark || !activity || !mark.paths || mark.paths.length !== 2) return;

  var NS = "http://www.w3.org/2000/svg";
  var viewBox = mark.viewBox.split(/\s+/).map(Number);
  var cx = viewBox[0] + viewBox[2] / 2;
  var cy = viewBox[1] + viewBox[3] / 2;
  var size = Math.max(viewBox[2], viewBox[3]);
  var baseData = mark.paths.join(" ");

  var MOTION_KEY = "tomi-logo-motion";
  var MODES = ["gradient", "ripple", "pulse"];
  var DENT_SCALE = 0.055;
  var RIPPLE_SCALE = 0.05;
  var REVEAL_DURATION = 700;
  var RIPPLE_DURATION = 2200;
  var NUDGE_DURATION = 1600;
  var DEMO_DURATION = 2600;
  var DEMO_PAUSE = 400;
  var DEMO_SCALE = 0.045;
  var DEMO_ORIGIN = 0.2;
  var FRESH_WINDOW = 3 * 86400000;

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var playing = !motionQuery.matches;
  var mode = storedMode();
  var ampScale = 1;
  var clock = 0;
  var lastFrame = 0;
  var frameId = null;
  var demoStart = null;

  var dents = [];
  var tempDents = [];
  var dentRevealStart = null;
  var ripple = null;
  var pulseBoost = 0;
  var pulseAmp = 0.01;
  var pulseSpeed = 0.7;
  var pulsePhase = Math.random() * Math.PI * 2;

  var samples = [];
  var signal = null;
  var source = "loading";

  var glyphs = [];
  var stage = null;
  var demoPath = null;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function circularDistance(a, b) {
    var distance = Math.abs(a - b);
    return distance > 0.5 ? 1 - distance : distance;
  }

  function gaussian(distance, width) {
    if (distance >= width) return 0;
    return Math.exp(-Math.pow(distance / width, 2) * 3.2);
  }

  function storedMode() {
    try {
      var value = window.localStorage.getItem(MOTION_KEY);
      if (value === "still") return "gradient";
      return MODES.indexOf(value) >= 0 ? value : "gradient";
    } catch (error) {
      return "gradient";
    }
  }

  function collectMarks() {
    Array.prototype.slice.call(document.querySelectorAll(".mark-live")).forEach(function (path) {
      var plate = path.closest ? path.closest(".mark-plate") : null;
      var stageHost = path.closest ? path.closest(".stage-mark") : null;
      if (stageHost) {
        stage = { path: path, host: stageHost, ghost: stageHost.querySelector(".mark-ghost") };
      } else if (plate) {
        demoPath = path;
      } else {
        glyphs.push({
          path: path,
          host: path.closest ? path.closest(".brand-lockup, .living-mark") : null
        });
      }
    });
    return glyphs.length > 0 || stage !== null || demoPath !== null;
  }

  function applyMask() {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='-30 -30 410 413'>"
      + "<path fill-rule='evenodd' fill='#000' stroke='#000' stroke-width='40' stroke-linejoin='round' d='"
      + baseData + "'/></svg>";
    document.documentElement.style.setProperty("--mark-mask", 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
  }

  function buildSamples() {
    var holder = document.createElementNS(NS, "svg");
    holder.setAttribute("aria-hidden", "true");
    holder.style.cssText = "position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;pointer-events:none";
    document.body.appendChild(holder);

    var measurePaths = mark.paths.map(function (pathData) {
      var path = document.createElementNS(NS, "path");
      path.setAttribute("d", pathData);
      holder.appendChild(path);
      return path;
    });

    samples = measurePaths.map(function (path) {
      var length = path.getTotalLength();
      var count = Math.max(32, Math.round(length / 4.5));
      var points = [];
      for (var index = 0; index < count; index += 1) {
        var point = path.getPointAtLength((length * index) / count);
        points.push([point.x, point.y]);
      }
      return points;
    });

    document.body.removeChild(holder);
  }

  function shape(offset, scale) {
    var factor = size * scale;
    return samples.map(function (points) {
      var count = points.length;
      var commands = [];
      for (var index = 0; index < count; index += 1) {
        var x = points[index][0];
        var y = points[index][1];
        var dx = x - cx;
        var dy = y - cy;
        var length = Math.sqrt(dx * dx + dy * dy) || 1;
        var amount = offset(index / count) * factor;
        commands.push((index === 0 ? "M" : "L") + (x + (dx / length) * amount).toFixed(1) + " " + (y + (dy / length) * amount).toFixed(1));
      }
      commands.push("Z");
      return commands.join("");
    }).join(" ");
  }

  function dentReveal(now) {
    if (dentRevealStart === null) return 1;
    var progress = clamp((now - dentRevealStart) / REVEAL_DURATION, 0, 1);
    return 1 - Math.pow(1 - progress, 3);
  }

  function dentAmount(t, now) {
    var amount = 0;
    var reveal = dentReveal(now);
    var index;
    for (index = 0; index < dents.length; index += 1) {
      var dent = dents[index];
      amount += dent.strength * gaussian(circularDistance(t, dent.t), 0.085) * dent.dir * reveal;
    }
    for (index = 0; index < tempDents.length; index += 1) {
      var temp = tempDents[index];
      var progress = clamp((now - temp.start) / temp.duration, 0, 1);
      amount += temp.strength * Math.sin(Math.PI * progress) * gaussian(circularDistance(t, temp.t), 0.11) * temp.dir;
    }
    return amount;
  }

  function rippleAmount(t, progress) {
    if (!ripple || progress >= 1) return 0;
    var front = (ripple.origin + progress) % 1;
    return gaussian(circularDistance(t, front), 0.09) * Math.sin(Math.PI * progress);
  }

  function stageOffset(now) {
    if (mode === "ripple") {
      if (!ripple) return function () { return 0; };
      return function (t) { return rippleAmount(t, clamp((now - ripple.start) / RIPPLE_DURATION, 0, 1)); };
    }
    if (mode === "pulse") {
      return function () { return Math.sin(clock * pulseSpeed + pulsePhase) * (1 + pulseBoost); };
    }
    return function (t) { return dentAmount(t, now); };
  }

  function stageScale() {
    if (mode === "ripple") return RIPPLE_SCALE * ampScale;
    if (mode === "pulse") return pulseAmp * ampScale;
    return DENT_SCALE * ampScale;
  }

  function demoOffset(now) {
    if (demoStart === null) demoStart = now;
    var phase = (now - demoStart) % (DEMO_DURATION + DEMO_PAUSE);
    if (phase > DEMO_DURATION) return function () { return 0; };
    var progress = phase / DEMO_DURATION;
    var front = (DEMO_ORIGIN + progress) % 1;
    return function (t) {
      return gaussian(circularDistance(t, front), 0.09) * Math.sin(Math.PI * progress);
    };
  }

  function render(now) {
    var when = typeof now === "number" ? now : performance.now();
    var dentShape = null;
    function dentsShape() {
      if (dentShape === null) dentShape = shape(function (t) { return dentAmount(t, when); }, DENT_SCALE * ampScale);
      return dentShape;
    }
    glyphs.forEach(function (glyph) {
      glyph.path.setAttribute("d", dentsShape());
    });
    if (stage) {
      stage.path.setAttribute("d", mode === "gradient" ? dentsShape() : shape(stageOffset(when), stageScale()));
    }
    if (demoPath) {
      demoPath.setAttribute("d", playing ? shape(demoOffset(when), DEMO_SCALE) : baseData);
    }
  }

  function needsFrame() {
    if (!playing) return false;
    if (document.visibilityState === "hidden") return false;
    if (demoPath) return true;
    if (mode === "pulse") return true;
    return dentRevealStart !== null || ripple !== null || tempDents.length > 0 || pulseBoost > 0;
  }

  function tick(now) {
    frameId = null;
    var delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
    lastFrame = now;
    clock += delta;

    if (dentRevealStart !== null && now - dentRevealStart >= REVEAL_DURATION) dentRevealStart = null;
    if (ripple && now - ripple.start >= RIPPLE_DURATION) ripple = null;
    tempDents = tempDents.filter(function (temp) { return now - temp.start < temp.duration; });
    if (pulseBoost > 0) pulseBoost = Math.max(0, pulseBoost - delta / 1.6);

    render(now);
    if (needsFrame()) frameId = window.requestAnimationFrame(tick);
    else lastFrame = 0;
  }

  function schedule() {
    if (playing && frameId === null) frameId = window.requestAnimationFrame(tick);
  }

  function hosts() {
    var list = glyphs.map(function (glyph) { return glyph.host; });
    if (stage) list.push(stage.host);
    return list.filter(Boolean);
  }

  function freshness() {
    if (!playing || source === "fallback" || source === "loading") return false;
    if (!signal || !signal.latest) return false;
    return Date.now() - Date.parse(signal.latest) < FRESH_WINDOW;
  }

  function refreshLive() {
    var live = freshness();
    hosts().forEach(function (host) { host.classList.toggle("is-live", live); });
  }

  function relativeTime(timestamp) {
    if (!timestamp) return "…";
    var seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (seconds < 60) return "just now";
    var minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + " min ago";
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? " hr ago" : " hrs ago");
    var days = Math.floor(hours / 24);
    return days + (days === 1 ? " day ago" : " days ago");
  }

  var chip = document.querySelector(".stage-head .chip");
  var chipLabel = chip ? chip.querySelector("[data-chip-label]") : null;

  function updateChip() {
    if (!chip || !chipLabel) return;
    if (!playing) {
      chip.dataset.tone = "off";
      chipLabel.textContent = "Paused";
    } else if (source === "live") {
      chip.dataset.tone = "live";
      chipLabel.textContent = "Live from GitHub";
    } else if (source === "cached") {
      chip.dataset.tone = "live";
      chipLabel.textContent = "Cached from GitHub";
    } else if (source === "fallback") {
      chip.dataset.tone = "off";
      chipLabel.textContent = "Sydney time signal";
    } else {
      chip.dataset.tone = "off";
      chipLabel.textContent = "Checking GitHub";
    }
  }

  function setStat(name, value) {
    var node = document.querySelector('[data-stat="' + name + '"]');
    if (node) node.textContent = value;
  }

  function updateStats() {
    if (source === "fallback") {
      setStat("commits", "…");
      setStat("repos", "…");
      setStat("last", "…");
      setStat("source", "Sydney time");
      return;
    }
    if (!signal) return;
    setStat("commits", String(signal.commits));
    setStat("repos", String(signal.repos));
    setStat("last", relativeTime(Date.parse(signal.latest)));
    setStat("source", source === "fallback" ? "Sydney time" : "Public GitHub events");
  }

  function updatePulse() {
    var ageDays = 30;
    if (signal && signal.latest) {
      ageDays = clamp((Date.now() - Date.parse(signal.latest)) / 86400000, 0, 30);
    }
    var freshnessDays = 1 - ageDays / 30;
    pulseAmp = 0.006 + freshnessDays * 0.01;
    pulseSpeed = 0.4 + freshnessDays * 0.5;
  }

  function useSignal(next, from) {
    signal = next;
    source = from;
    dents = (next.marks || []).slice();
    updatePulse();
    dentRevealStart = playing ? performance.now() : null;
    render(performance.now());
    updateStats();
    updateChip();
    refreshLive();
    schedule();
  }

  function triggerActivity() {
    var origin = signal && signal.marks && signal.marks[0] ? signal.marks[0].t : Math.random();
    if (!playing) return;
    if (mode === "gradient") dentRevealStart = performance.now();
    else if (mode === "ripple") ripple = { start: performance.now(), origin: origin };
    else pulseBoost = 0.9;
    refreshLive();
    schedule();
  }

  var pauseButton = document.querySelector('[data-stage-action="pause"]');
  var compareButton = document.querySelector('[data-stage-action="compare"]');
  var nudgeButton = document.querySelector('[data-stage-action="nudge"]');
  var motionButtons = Array.prototype.slice.call(document.querySelectorAll("[data-motion]"));
  var ampInput = document.querySelector(".amp input[type='range']");
  var ampOutput = document.querySelector(".amp output");

  if (!collectMarks()) return;

  function setPlaying(next) {
    playing = next && !motionQuery.matches;
    if (!playing) {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = null;
      lastFrame = 0;
      dentRevealStart = null;
      ripple = null;
      tempDents = [];
      pulseBoost = 0;
    }
    if (pauseButton) pauseButton.textContent = playing ? "Pause animation" : "Play animation";
    render(performance.now());
    updateChip();
    refreshLive();
    if (playing) schedule();
  }

  function setMode(next) {
    if (MODES.indexOf(next) < 0) return;
    mode = next;
    motionButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.motion === mode));
    });
    try {
      window.localStorage.setItem(MOTION_KEY, mode);
    } catch (error) {
      // Remembering the choice is a nicety, not a requirement.
    }
    dentRevealStart = playing ? performance.now() : null;
    ripple = null;
    lastFrame = 0;
    render(performance.now());
    schedule();
  }

  if (pauseButton) {
    pauseButton.addEventListener("click", function () { setPlaying(!playing); });
  }

  if (compareButton && stage && stage.ghost) {
    compareButton.addEventListener("click", function () {
      var visible = stage.ghost.classList.toggle("is-visible");
      compareButton.setAttribute("aria-pressed", String(visible));
      compareButton.textContent = visible ? "Stop comparing" : "Compare with original";
    });
  }

  if (nudgeButton) {
    nudgeButton.addEventListener("click", function () {
      if (!playing) setPlaying(true);
      if (mode === "ripple") {
        ripple = { start: performance.now(), origin: Math.random() };
      } else if (mode === "pulse") {
        pulseBoost = 1;
      } else {
        tempDents = [{ t: Math.random(), strength: 0.6, dir: 1, start: performance.now(), duration: NUDGE_DURATION }];
      }
      dentRevealStart = mode === "gradient" ? performance.now() : dentRevealStart;
      schedule();
    });
  }

  motionButtons.forEach(function (button) {
    button.addEventListener("click", function () { setMode(button.dataset.motion); });
  });

  if (ampInput) {
    ampInput.addEventListener("input", function () {
      ampScale = Number(ampInput.value) / 100;
      if (ampOutput) ampOutput.textContent = ampInput.value + "%";
      render(performance.now());
    });
  }

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) setPlaying(false);
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      demoStart = null;
      lastFrame = 0;
      render(performance.now());
      schedule();
    }
  });

  activity.onUpdate(function (update) {
    if (!update || !update.signal) return;
    useSignal(update.signal, update.source);
  });

  activity.onNewEvent(function () {
    triggerActivity();
  });

  buildSamples();
  applyMask();
  document.documentElement.classList.add("js-marks");
  if (pauseButton) pauseButton.textContent = playing ? "Pause animation" : "Play animation";
  if (ampInput && ampOutput) ampOutput.textContent = ampInput.value + "%";
  setMode(mode);
  render(performance.now());
  updateChip();
  window.setInterval(function () { refreshLive(); }, 60000);
  activity.start();
})();
