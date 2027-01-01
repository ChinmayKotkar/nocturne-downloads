// A picture forms out of glowing dust: thousands of specks swirl in, and each one carries its own small piece of it.
var DUST_V = `#version 300 es
precision highp float;
uniform vec2 uGrid,uBox,uCanvas; uniform float uT,uCell,uShow; out vec2 vCell; out float vE,vA,vGlow; out vec3 vTint;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 c=vec2(float(gl_VertexID%int(uGrid.x)),float(gl_VertexID/int(uGrid.x))), u=(c+.5)/uGrid, d=u-.5;
  float a=h(c),b=h(c+7.3), wave=sin(u.x*9.+u.y*6.)*.5+sin(u.y*13.-u.x*7.+2.)*.5;
  float start=.05+.55*length(d*vec2(1.,.8))+.16*wave*.5+.34*a, e=clamp((uT-start)/1.05,0.,1.); e=1.-pow(1.-e,3.);
  float ang=b*6.283+(1.-e)*2.6, far=(1.-e)*(.05+.20*a*a);
  vec2 p=u*uBox+vec2(cos(ang),sin(ang)*.9)*far*uBox.x+vec2(0.,(1.-e)*.05*uBox.x);
  vec2 s=p/uCanvas*2.; gl_Position=vec4(s.x,-s.y,0.,1.)+vec4(-uBox.x/uCanvas.x,uBox.y/uCanvas.y,0.,0.);
  vCell=c; vE=e; vA=smoothstep(0.,.25,(uT-start)/1.05+.06); vGlow=1.-smoothstep(.72,1.,e);
  gl_PointSize=mix(uCell*(.28+.5*b),uCell+1.,smoothstep(.55,1.,e));
  vTint=mix(vec3(.38,.34,1.),vec3(1.,.36,.76),smoothstep(.1,.9,u.x+.25*(a-.5)));
}`, DUST_F = `#version 300 es
precision highp float;
uniform sampler2D uPic; uniform vec2 uGrid,uCrop; in vec2 vCell; in float vE,vA,vGlow; in vec3 vTint; out vec4 o;
void main(){
  vec2 q=gl_PointCoord; float r=length(q-.5)*2., dot_=smoothstep(1.,.2,r), whole=smoothstep(.6,.95,vE);
  vec3 pic=texture(uPic,(vCell+q)/uGrid*uCrop).rgb, c=mix(pic,vTint*1.25+.15,vGlow);
  float a=vA*mix(dot_,1.,whole); o=vec4(c*a,a*mix(.35,1.,whole));
}`;
function form(box) {
  var img = box.querySelector("img.on") || box.querySelector("img"), done = function () { box.classList.add("whole"); box.classList.remove("dust"); setTimeout(function () { box.classList.remove("whole") }, 700) };  // at once, not faded in
  img.decode().then(function () {
    var canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { antialias: false });
    if (!gl) return done();
    var pen = gl.createProgram();
    [[gl.VERTEX_SHADER, DUST_V], [gl.FRAGMENT_SHADER, DUST_F]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(pen, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)) });
    gl.linkProgram(pen); if (!gl.getProgramParameter(pen, gl.LINK_STATUS)) return done();
    var w = img.clientWidth, h = img.clientHeight, z = Math.min(devicePixelRatio || 1, 1.5), side = Math.round(Math.min(w * .16, (innerWidth - w) / 2 + 40)), up = Math.round(w * .12);
    var cw = w + side * 2, ch = h + up * 2, nx = Math.round(Math.min(190, w / 5)), ny = Math.round(nx * h / w), at = function (n) { return gl.getUniformLocation(pen, n) };
    canvas.className = "air"; canvas.width = cw * z; canvas.height = ch * z;
    canvas.style.cssText = "width:" + cw + "px;height:" + ch + "px;left:" + (img.offsetLeft - side) + "px;top:" + (img.offsetTop - up) + "px";
    box.appendChild(canvas);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(pen); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform2f(at("uGrid"), nx, ny); gl.uniform2f(at("uBox"), w, h); gl.uniform2f(at("uCanvas"), cw, ch); gl.uniform1f(at("uCell"), w / nx * z); gl.uniform2f(at("uCrop"), 1, Math.min(1, img.naturalWidth / img.naturalHeight * h / w));
    var t = at("uT"), began = 0, shown = false;
    (box.air = function (now, still) {
      began = began || now; var s = still || (now - began) / 1000;
      gl.uniform1f(t, s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, nx * ny);
      if (still) return;
      if (s > 1.9 && !shown) { shown = true; done(); canvas.classList.add("gone") }  // the real picture takes over
      if (s < 2.5) requestAnimationFrame(box.air); else { canvas.remove(); var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext() }
    });
    requestAnimationFrame(box.air);
  }).catch(done);
}
