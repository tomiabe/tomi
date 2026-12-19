(() => {
  const hero = document.querySelector('.hero, .interfere-hero');
  if (!hero) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'glow-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return;

  const vertex = 'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}';
  const fragment = `
    precision mediump float;
    uniform vec2 resolution, pointer;
    uniform float time, influence, dark;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,-1.2,1.2,1.6)*p;a*=.5;}return v;}
    void main(){
      vec2 uv=gl_FragCoord.xy/resolution;
      float aspect=resolution.x/resolution.y;
      vec2 p=vec2((uv.x-.5)*aspect,uv.y-.53);
      vec2 cursor=vec2((pointer.x-.5)*aspect,pointer.y-.53);
      vec2 delta=p-cursor;
      float d=length(delta);
      float local=exp(-d*d*30.)*influence;
      vec2 displaced=p+delta*local*.75;
      float t=time*.07;
      float flow=fbm(vec2(displaced.x*2.3+t,displaced.y*5.5-t*.6));
      float warp=fbm(vec2(displaced.x*3.8-t*.5,displaced.y*7.+flow));
      float ribbon=sin(displaced.y*28.+flow*5.5+warp*2.0+t*2.);
      float texture=.32+.68*smoothstep(-.65,.85,ribbon);
      float cloud=smoothstep(.18,.78,flow*.72+warp*.5);
      float field=exp(-pow(p.x/1.12,4.)-pow(p.y/.23,2.));
      float aperture=1.-.7*local;
      float alpha=field*(.07+.33*cloud*texture)*aperture;
      vec3 colour=mix(vec3(.18,.65,1.),vec3(.02,.43,.96),cloud*.7);
      gl_FragColor=vec4(colour,alpha*mix(.9,1.35,dark));
    }`;
  function shader(type, source) {
    const item = gl.createShader(type); gl.shaderSource(item, source); gl.compileShader(item);
    if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) { gl.deleteShader(item); return null; }
    return item;
  }
  const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  const program = gl.createProgram(); gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(['resolution','pointer','time','influence','dark'].map(name => [name, gl.getUniformLocation(program, name)]));
  hero.prepend(canvas);
  let frame = 0, visible = true, pointerX = .5, pointerY = .5, strength = 0, target = 0, lastTime = 0, elapsed = 0;
  function resize(){const r=hero.getBoundingClientRect(), scale=Math.min(devicePixelRatio || 1, 1.5);canvas.width=Math.max(1,Math.round(r.width*scale));canvas.height=Math.max(1,Math.round(r.height*scale));gl.viewport(0,0,canvas.width,canvas.height);}
  function draw(now){
    if (reduced.matches || !visible || document.hidden) { frame=0; lastTime=0; return; }
    if (lastTime) elapsed+=Math.min((now-lastTime)/1000,.05); lastTime=now;
    strength+=(target-strength)*.055;
    gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);gl.uniform2f(uniforms.pointer,pointerX,pointerY);
    gl.uniform1f(uniforms.time,elapsed);gl.uniform1f(uniforms.influence,strength);gl.uniform1f(uniforms.dark,document.documentElement.dataset.doopTheme==='dark'?1:0);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);frame=requestAnimationFrame(draw);
  }
  function sync(){if(reduced.matches){hero.classList.remove('has-shader');if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;}else{hero.classList.add('has-shader');if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);}}
  hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches)return;const r=hero.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width;pointerY=1-(e.clientY-r.top)/r.height;target=1;});
  hero.addEventListener('pointerleave',()=>{target=0;});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();hero.classList.remove('has-shader');if(frame)cancelAnimationFrame(frame);frame=0;});
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(hero);
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  resize();sync();
})();
