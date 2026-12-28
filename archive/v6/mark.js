(function () {
  "use strict";

  var mark = window.TOMI_MARK;
  var activity = window.TOMI_LOGO_ACTIVITY;
  if (!mark || !activity || !mark.paths || !mark.paths.length) return;

  var FRESH_WINDOW = 3 * 86400000;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var playing = !motionQuery.matches;
  var signal = null;
  var source = "loading";

  var rails = Array.prototype.slice.call(document.querySelectorAll(".living-mark"));
  var stage = document.querySelector(".stage-mark");
  var pauseButton = document.querySelector('[data-stage-action="pause"]');
  var chip = document.querySelector(".stage-head .chip");
  var chipLabel = chip ? chip.querySelector("[data-chip-label]") : null;

  function applyMask() {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='-30 -30 410 413'>"
      + "<path fill-rule='evenodd' fill='none' stroke='#000' stroke-width='16' stroke-linejoin='round' d='"
      + mark.paths.join(" ") + "'/></svg>";
    document.documentElement.style.setProperty("--mark-mask", 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
  }

  function freshness() {
    if (source === "fallback" || source === "loading") return false;
    if (!signal || !signal.latest) return false;
    return Date.now() - Date.parse(signal.latest) < FRESH_WINDOW;
  }

  function refreshLive() {
    var live = playing && freshness();
    rails.forEach(function (host) { host.classList.toggle("is-live", live); });
    if (stage) stage.classList.toggle("is-paused", !playing);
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
    setStat("source", "Public GitHub events");
  }

  function setPlaying(next) {
    playing = next && !motionQuery.matches;
    if (pauseButton) pauseButton.textContent = playing ? "Pause animation" : "Play animation";
    updateChip();
    refreshLive();
  }

  if (pauseButton) {
    pauseButton.addEventListener("click", function () { setPlaying(!playing); });
  }

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) setPlaying(false);
    });
  }

  activity.onUpdate(function (update) {
    if (!update || !update.signal) return;
    signal = update.signal;
    source = update.source;
    updateStats();
    updateChip();
    refreshLive();
  });

  activity.onNewEvent(refreshLive);

  applyMask();
  if (pauseButton) pauseButton.textContent = playing ? "Pause animation" : "Play animation";
  refreshLive();
  updateChip();
  window.setInterval(refreshLive, 60000);
  activity.start();
})();
