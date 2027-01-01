// Ropes of light. When the page opens they drift in loose, and Nocturne's moon grabs them one by one and pulls them tight.
// At the end of the page the same ropes grow into a tree. They bend towards the mouse. Drawn only while they can be seen.
(function () {
"use strict";
var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, FIBRES = 17, STEPS = 150, DONE = 6.2, WAVE = .6, BURST = 3.75;
var COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes,uHub,uMouse; uniform float uTime,uOpen,uFar,uReach,uTree,uHot,uPull,uZoom,uWave;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
vec3 tint(float x){ // blue, violet, pink
  vec3 n=mix(vec3(.16,.26,1.),vec3(.36,.24,1.),smoothstep(-1.,-.45,x)); n=mix(n,vec3(.62,.20,1.),smoothstep(-.5,-.05,x)); return mix(n,vec3(1.,.22,.68),smoothstep(.05,.75,x)); }
`;
var SKY_V = COMMON + `in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
var SKY_F = COMMON + `out vec4 o;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y); }
void main(){
  vec2 p=((gl_FragCoord.xy-.5*uRes)/uRes.y-uHub)/uZoom; float x=p.x/uFar,t=uTime;
  vec2 q=p*1.5+vec2(t*.012,-t*.008); float w=n2(q*1.3+7.); q+=w*.9;
  float fog=n2(q)*.5+n2(q*2.1+3.)*.3+n2(q*4.3+9.)*.2; fog=smoothstep(.34,.86,fog);
  float lit=mix(.18,1.,smoothstep(1.,3.9,uOpen));
  vec3 c=vec3(.022,.011,.055)+tint(x*1.05)*fog*.34*lit*exp(-p.y*p.y*(uTree>.5?1.6:2.6));
  vec2 g=p*26.,i=floor(g),s=fract(g)-.5; float r=h2(i);
  c+=mix(tint(x),vec3(1.),.5)*step(.93,r)*smoothstep(.11,.0,length(s-(vec2(h2(i+3.),h2(i+5.))-.5)*.7))*(.35+.35*sin(t*.9+r*90.));
  float l=length(p*vec2(.85,1.));
  c+=vec3(.66,.28,1.)*(exp(-l*8.)*.55+exp(-l*2.9)*.20)*uHot+vec3(1.,.75,.96)*exp(-l*17.)*.5*uHot+vec3(.80,.24,1.)*exp(-l*4.5)*max(uHot-1.,0.)*.7;
  float age=uWave; if(uTree<.5&&uOpen>3.7&&uOpen<6.3) age=uOpen-3.75;  // the last grab, or a pressed download button
  if(age<2.5){ float r=age*.60,d=length(p)-r; c+=(tint(x*1.1)*.9+vec3(.5,.25,.6))*(exp(-d*d*900.)*.9+exp(-abs(d)*13.)*step(d,0.)*.5)*exp(-age*.85)*smoothstep(2.4,1.8,age)*step(0.,age); }
  c=1.-exp(-c*1.35); c*=1.-.22*smoothstep(.5,1.3,length(vec2(x,p.y*1.2)));
  o=vec4(c+(h2(gl_FragCoord.xy)-.5)*.016,1.);
}`;
var ROPE_V = COMMON + `
in vec2 grid;   // along -1..1, side -1..1
in vec4 ends;   // where the rope leaves the picture: left x y, right x y
in vec4 rope;   // seed, thickness, when it is grabbed, nearness
in vec3 fibre;  // kind (0 dark body, 1 halo, 2 fibre), place around the rope, own number
out float vSide,vKind,vPow; out vec3 vCol;
float n1(float x){ float i=floor(x),f=fract(x); return mix(h1(i),h1(i+1.),f*f*(3.-2.*f)); }
float slim(){ return mix(.5,1.,smoothstep(.25,.7,uFar)); }  // a narrow screen gets finer, calmer ropes
float snap(float s){ return s<0.?0.:1.-exp(-5.5*s)*cos(10.*s); }
vec2 path(float t){
  float a=abs(t),k=rope.x,T=uTime; vec2 E=t<0.?ends.xy:ends.zw; E.x*=uFar; E.y*=uReach; vec2 p;
  float sway=.050*sin(t*4.6+k*40.+T*.33)+.030*sin(t*10.-T*.26+k*90.)+.010*sin(t*25.+k*13.+T*.5); sway*=slim();
  if(uTree>.5){
    p=t<0.?vec2(E.x*pow(a,2.1),E.y*a*(1.35-.35*a)):vec2(E.x*pow(a,1.75),E.y*a*(1.7-.7*a));
    p.x+=(h1(k*9.)-.5)*.085*(1.-a*.6)+sway*a*.9*min(1.,uFar*1.4); p.y+=sway*a*.5;
  } else {
    p=vec2(E.x*a,E.y*pow(a,1.5)+sway*a*1.25*uReach);
    if(uOpen<7.){ // still loose: it floats across, until the grab runs along it from the middle
      float s=uOpen-rope.z; vec2 L=vec2(E.x*a,(mix(ends.y,ends.w,t*.5+.5)*.55+(h1(k*5.)-.5)*.75)*uReach+sway*2.4+.05*sin(T*1.1+k*30.+t*2.));
      p=mix(L,p,snap(s-a*.28));
    }
  }
  vec2 d=uMouse-p; p+=d*.42*uPull*exp(-dot(d,d)*26.)*smoothstep(0.,.25,a);
  return p;
}
void main(){
  float t=grid.x,a=abs(t),k=rope.x,T=uTime; vec2 p=path(t),q=path(t+.013),z=path(t-.013); vec2 d=normalize(q-z+1e-5),n=vec2(-d.y,d.x);
  float round_=length(q-z)*.5/max(length(normalize(q-p+1e-5)-normalize(p-z+1e-5)),.001);  // how tight the bend is
  float s=uOpen-rope.z,held=uTree>.5?1.:smoothstep(0.,.5,s-a*.28);
  float thick=rope.y*slim()*(uTree>.5?(.30+.42*exp(-a*a*9.)+.25*a*(1.-a)):mix(.62,.20+.95*pow(a,1.15),held));
  // light that runs: in from the old side, out to the new one; and the surge of the grab itself
  float run=uTree>.5?a:t,ph=fract(run*.42-T*(.07+.05*h1(k*3.))+h1(k*7.)),surge=exp(-pow((ph-.5)*8.5,2.))*held;
  float grab=uOpen<7.&&uTree<.5?exp(-pow((s-.05-a*.60)*5.5,2.))*1.7:0.; surge+=grab;
  vec2 m=uMouse-p; float near=uPull*exp(-dot(m,m)*30.); surge+=near*.8;
  thick*=1.+.55*surge*smoothstep(.02,.3,a);
  float vis=uTree>.5?smoothstep(0.,.14,uOpen*.5*1.2-a):smoothstep(0.,.16,uOpen*1.7-(1.-a));
  vKind=fibre.x; vSide=grid.y; float px=1./uRes.y,half_=thick,off=0.; vec3 col=tint(p.x/uFar+(h1(k*11.)-.5)*.22);
  if(fibre.x<.5){ half_=thick*1.05; vCol=col*.045; vPow=.80*vis; }
  else if(fibre.x<1.5){ half_=min(thick*4.2+.01,round_*.8); vCol=col; vPow=(.055+.34*surge)*vis; }
  else {
    float f=fibre.z,turn=fibre.y+t*(7.+5.*h1(f+k))*(h1(k*2.)>.5?1.:-1.)+T*.22,face=sin(turn);
    off=cos(turn)*thick*(.45+.55*h1(f*3.+k));
    // a few fibres leave the rope, like branches
    float leave=.35+.4*h1(f*5.+k*2.); if(h1(f*13.+k*17.)>(uTree>.5?.52:.74)&&a>leave) { float e=(a-leave)*held; off+=(h1(f*19.+k)-.5)*(uTree>.5?1.5:.95)*pow(e,1.45)*uReach; }
    float grit=n1(t*46.+f*31.+k*77.),glint=pow(n1(t*19.+f*11.+k*51.-T*.5),3.);
    half_=px*pow(uZoom,.7)/uZoom*(.75+1.5*h1(f*23.+k)*(.4+a)*rope.w+1.6*surge*glint);
    float front=.42+.58*face;
    vPow=max(front,.10)*(.20+.55*grit*grit+1.15*glint+surge*(.55+1.9*glint))*vis*mix(1.,.72,rope.w-.6);
    vCol=mix(col,vec3(1.,.76,1.),clamp(.14*glint+surge*.42*(.35+glint),0.,.74)*smoothstep(1.,.35,a*(uTree>.5?1.:.55)));
  }
  p+=n*(off+grid.y*half_);
  float alive=uTree>.5?1.:smoothstep(-.02,.22,s-a*.5); if(fibre.x>.5){ vPow*=mix(.34,1.,alive); vCol=mix(vec3(.30,.24,.62),vCol,alive); }
  vPow*=uTree>.5?smoothstep(1.,.72,a):mix(1.,.5,smoothstep(.75,1.05,a));
  gl_Position=vec4((p*uZoom+uHub)*2.*vec2(uRes.y/uRes.x,1.),0.,1.);
}`;
var ROPE_F = `#version 300 es
precision highp float; in float vSide,vKind,vPow; in vec3 vCol; out vec4 o;
void main(){ float v=abs(vSide);
  if(vKind<.5){ float b=smoothstep(1.,.55,v)*vPow; o=vec4(vCol*b,b); }
  else if(vKind<1.5){ float g=(exp(-v*v*5.)-.0067)*vPow; o=vec4(vCol*g,0.); }
  else { float g=(1.-v*v)*vPow; o=vec4(vCol*g,0.); } }`;
function rnd(n) { var v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v) }
function scene(canvas) {
  var tree = canvas.hasAttribute("data-tree"), gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return canvas.remove();
  var box = canvas.parentNode, hub = box.querySelector(".hub"), ropes = tree ? 20 : 15, when = [], data = [], bad = false;
  function program(v, f, names) {
    var pen = gl.createProgram(), at = {};
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(pen, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)) });
    names.forEach(function (n, i) { gl.bindAttribLocation(pen, i, n) }); gl.linkProgram(pen);
    if (!gl.getProgramParameter(pen, gl.LINK_STATUS)) bad = true;
    ["uRes", "uHub", "uMouse", "uTime", "uOpen", "uFar", "uReach", "uTree", "uHot", "uPull", "uZoom", "uWave"].forEach(function (k) { at[k] = gl.getUniformLocation(pen, k) });
    return { pen: pen, at: at };
  }
  var sky = program(SKY_V, SKY_F, ["p"]), cord = program(ROPE_V, ROPE_F, ["grid", "ends", "rope", "fibre"]);
  if (bad) return canvas.remove();
  function buffer(list) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW) }
  var flat = gl.createVertexArray(); gl.bindVertexArray(flat); buffer([-1, -1, 3, -1, -1, 3]); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (var i = 0; i < ropes; i++) {
    var u = i / (ropes - 1), v = (i * 7 % ropes) / (ropes - 1), seed = rnd(i + 3), near = i > ropes - 4 ? 1.6 : .7 + .5 * u, turn = (i * 4 % (ropes - 2)) / (ropes - 3), grab = i == ropes - 1 ? 1.15 : i == ropes - 2 ? 1.95 : 2.55 + 1.05 * Math.sqrt(turn), e;
    if (tree) e = [(rnd(i + 50) - .5) * 1.9, -.62, (u * 2 - 1) * 1.34, .72 - .40 * Math.pow(Math.abs(u * 2 - 1), 1.4) + .12 * (rnd(i + 9) - .5)];
    else e = [-1.14, .58 - 1.22 * v + .1 * (rnd(i) - .5), 1.14, .58 - 1.22 * ((i * 4 + 2) % ropes) / (ropes - 1) + .1 * (rnd(i + 7) - .5)];
    when.push({ t: grab, y: rnd(i + 20) - .5, big: i > ropes - 3 ? 2.2 : 1 });
    for (var f = -2; f < FIBRES; f++) data.push(e[0], e[1], e[2], e[3], seed, (tree ? .030 : .021) * near, grab, near, f < 0 ? (f == -2 ? 1 : 0) : 2, f / FIBRES * 6.283, f + 1);
  }
  var many = gl.createVertexArray(), grid = []; gl.bindVertexArray(many);
  for (i = 0; i <= STEPS; i++) { var t = i / STEPS * 2 - 1; t = Math.sign(t) * Math.pow(Math.abs(t), 1.15); grid.push(t, -1, t, 1) }
  buffer(grid); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  buffer(data); [[1, 4, 0], [2, 4, 16], [3, 3, 32]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 44, a[2]); gl.vertexAttribDivisor(a[0], 1) });
  var W, H, hy, seen = false, going = false, odd = 0, last = 0, slow = 0, count = 0, soft = 1, began = 0, opened = true, pressed = -1e5;
  var words = [];
  if (!tree) {  // everything the wave switches on: each word, button and label
    document.querySelectorAll(".top h1, .top > p, .top small").forEach(function (e) { e.innerHTML = e.textContent.split(" ").map(function (w) { return "<span class=word>" + w + "</span>" }).join(" ") });
    document.querySelectorAll(".ends span, .top .go, header .wrap").forEach(function (e) { e.classList.add("word") });
    words = [].slice.call(document.querySelectorAll(".word"));
  }
  var mouse = { x: 9, y: 9, tx: 9, ty: 9, on: 0, pull: 0 };
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    var z = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.3e6 / (W * H))) * soft;
    canvas.width = Math.round(W * z); canvas.height = Math.round(H * z); gl.viewport(0, 0, canvas.width, canvas.height);
    var b = hub.parentNode.getBoundingClientRect(), c = canvas.getBoundingClientRect(); hy = .5 - (b.top + b.height / 2 - c.top) / H;  // everything meets in the moon
  }
  function paint(now) {
    var open = calm ? 9 : began ? (now - began) / 1000 : 0, hot = 1, zoom = 1, hubY = hy, dx = 0, dy = 0;
    if (!tree && open < 7) {
      var jolt = 0, lean = 0;
      when.forEach(function (w) { var s = open - w.t; if (s > -.12) { var k = Math.exp(-s * s * 42) * w.big; jolt += k; lean += k * w.y } });
      var back = Math.min(Math.max((open - 1.9) / 2.1, 0), 1); back = back * back * (3 - 2 * back);           // the camera pulls back
      var up = Math.min(Math.max((open - .2) / .8, 0), 1); up = 1 - Math.pow(1 - up, 3);
      var burst = Math.exp(-Math.pow((open - BURST - .05) * 4, 2)), grip = Math.exp(-Math.pow((open - BURST + .2) * 8, 2));
      zoom = 1 + (W < 700 ? .8 : 1.5) * (1 - back) - .06 * grip + .03 * burst; hubY = hy * back;
      dx = Math.sin(open * 71) * Math.min(jolt, 2.4) * .0028; dy = Math.cos(open * 83) * Math.min(jolt, 2.4) * .0028 + lean * .018;  // each grab shakes the picture
      hot = .18 * up + .82 * Math.min(Math.max((open - 1.1) / 2.5, 0), 1) + Math.min(jolt, 3) * .20 + 1.7 * burst;
      hub.style.opacity = up;
      hub.style.transform = "translate(" + (dx * H).toFixed(1) + "px," + ((hy - hubY - dy) * H).toFixed(1) + "px) scale(" + (zoom * (.7 + .3 * up) * (1 + Math.min(jolt, 2.4) * .035 - .08 * grip + .12 * burst)).toFixed(3) + ")";
      if (!opened && open > BURST) {  // how far each word and button is from the moon
        opened = true; var m = hub.parentNode.getBoundingClientRect();
        words.forEach(function (w) { var b = w.getBoundingClientRect(); w.far = Math.hypot(b.left + b.width / 2 - m.left - m.width / 2, b.top + b.height / 2 - m.top - m.height / 2) });
      }
      if (opened && open > BURST) words.forEach(function (w) { if (w.far < (open - BURST) * WAVE * zoom * H) w.classList.add("lit") });  // the wave has reached it
      if (open > DONE) end();
    } else if (!tree && hub.style.transform) hub.style.opacity = hub.style.transform = "";
    mouse.x += (mouse.tx - mouse.x) * .13; mouse.y += (mouse.ty - mouse.y) * .13; mouse.pull += (mouse.on - mouse.pull) * .07;
    var time = calm ? 12 : now / 1000 % 3600 + 20, thin = W < 700;
    [sky, cord].forEach(function (p) {
      gl.useProgram(p.pen); var a = p.at;
      gl.uniform2f(a.uRes, canvas.width, canvas.height); gl.uniform2f(a.uHub, dx, hubY + dy); gl.uniform2f(a.uMouse, mouse.x, mouse.y); gl.uniform1f(a.uTime, time); gl.uniform1f(a.uOpen, open);
      gl.uniform1f(a.uFar, .5 * W / H); gl.uniform1f(a.uReach, thin ? .62 : 1); gl.uniform1f(a.uTree, tree ? 1 : 0); gl.uniform1f(a.uHot, hot); gl.uniform1f(a.uPull, mouse.pull); gl.uniform1f(a.uZoom, zoom); gl.uniform1f(a.uWave, (now - pressed) / 1000);
      if (p == sky) { gl.disable(gl.BLEND); gl.bindVertexArray(flat); gl.drawArrays(gl.TRIANGLES, 0, 3) }
      else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(many); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, grid.length / 2, data.length / 11) }
    });
  }
  function go(now) {
    if (!seen) { going = false; return }
    if (!began && !tree) began = last = now;  // starts when somebody can see it
    if (!tree && now - began < 7000) began += Math.max(0, now - last - 70);  // a slow moment pauses the opening, so nothing is skipped
    if (now - last > 30) slow++;
    last = now;
    if (++count == 40) { if (slow > 20 && soft > .6) { soft *= .85; size() } count = slow = 0 }  // a slow computer gets a softer picture
    if (odd++ % 2 == 0 || now - pressed < 2500 || (!tree && now - began < 7000)) paint(now);
    requestAnimationFrame(go);
  }
  function fresh() { size(); paint(performance.now()) }
  fresh(); addEventListener("resize", fresh); document.fonts.ready.then(fresh);
  if (calm) return;
  if (!tree) {
    var page = document.documentElement, keys = ["wheel", "pointerdown", "keydown", "touchmove"], watch, skipped = -1e4;
    var end = function () { clearInterval(watch); page.classList.remove("opening"); opened = true; if ("scrollRestoration" in history) history.scrollRestoration = "auto"; words.forEach(function (w) { w.classList.remove("lit") }); keys.forEach(function (e) { removeEventListener(e, skip) }) };
    var skip = function () { skipped = performance.now(); began = skipped - 20000; end() };
    var play = function () {
      if (page.classList.contains("opening") || performance.now() - skipped < 500) return;
      began = 0; opened = false; page.classList.add("opening"); last = performance.now(); clearInterval(watch); watch = setInterval(function () { if (!document.hidden && performance.now() - last > 2500) end() }, 500);  // never leave the page without words
      keys.forEach(function (e) { addEventListener(e, skip, { passive: true }) });
    };
    var visit = (performance.getEntriesByType("navigation")[0] || {}).type, back = visit == "back_forward" || (visit != "reload" && document.referrer.indexOf(location.origin + "/") == 0);  // from the privacy page: no opening again
    if (!location.hash && !back) { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; if (document.hidden) document.addEventListener("visibilitychange", play, { once: true }); else play() } else skip();
    hub.addEventListener("click", play);  // press the moon to see it again
  }
  box.querySelectorAll(".go").forEach(function (b) {
    b.addEventListener("click", function () { pressed = performance.now(); hub.animate({ scale: [1, .93, 1.09, 1] }, { duration: 620, easing: "ease-out" }) });  // the moon sends out a wave
    b.addEventListener("pointermove", function (e) { if (e.pointerType != "mouse") return; var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * .15 + "px"); b.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * .25 + "px") });
    b.addEventListener("pointerleave", function () { b.style.removeProperty("--mx"); b.style.removeProperty("--my") });
  });
  box.addEventListener("pointermove", function (e) {
    if (e.pointerType != "mouse") return;
    var c = canvas.getBoundingClientRect(); mouse.tx = (e.clientX - c.left - W / 2) / H; mouse.ty = .5 - (e.clientY - c.top) / H - hy;
    if (!mouse.on && mouse.pull < .05) { mouse.x = mouse.tx; mouse.y = mouse.ty } mouse.on = 1;
  });
  box.addEventListener("pointerleave", function () { mouse.on = 0 });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen && tree && !began && e[0].intersectionRatio > .3) began = performance.now(); if (seen && !going) { going = true; requestAnimationFrame(go) } }, { threshold: [0, .35] }).observe(canvas);
}
document.querySelectorAll("canvas.threads").forEach(scene);
})();
