// Liten WebGL2-motor: färgade ytor, sol, skuggor, dis och instansierade figurer.
const hex = c => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];
const hexCache = {};
const col = c => typeof c === 'string' ? (hexCache[c] ||= hex(c)) : c;

// Bygger geometri av enkla former. Alla former står på y (underkanten), om inget annat sägs.
class Geo {
  constructor() { this.v = []; this.kind = 0; }
  face(p, c, o) {
    const [a, b, d] = p, k = col(c);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
    if (o && n[0] * (a[0] - o[0]) + n[1] * (a[1] - o[1]) + n[2] * (a[2] - o[2]) < 0) n = n.map(x => -x);
    for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) this.v.push(...q, ...n, ...k, this.kind);
  }
  // Åtta hörn i ordningen botten 0-3, topp 4-7
  hexa(q, c) {
    const o = [0, 1, 2].map(i => q.reduce((s, p) => s + p[i], 0) / 8);
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) this.face(f.map(i => q[i]), c, o);
  }
  box(x, y, z, w, h, d, c, r = 0, tw = w, td = d) {
    const s = Math.sin(r), k = Math.cos(r), P = (a, b, e) => [x + a * k + e * s, y + b, z - a * s + e * k];
    const m = (a, b, y0) => [P(-a, y0, -b), P(a, y0, -b), P(a, y0, b), P(-a, y0, b)];
    this.hexa([...m(w / 2, d / 2, 0), ...m(tw / 2, td / 2, h)], c);
    return this;
  }
  gable(x, y, z, w, h, d, c, r = 0, wall = c) { // nock längs z
    const s = Math.sin(r), k = Math.cos(r), P = (a, b, e) => [x + a * k + e * s, y + b, z - a * s + e * k], o = [x, y + h / 3, z];
    const A = P(-w / 2, 0, -d / 2), B = P(w / 2, 0, -d / 2), C = P(w / 2, 0, d / 2), D = P(-w / 2, 0, d / 2), E = P(0, h, -d / 2), F = P(0, h, d / 2);
    this.face([A, D, F, E], c, o); this.face([B, C, F, E], c, o); this.face([A, B, E], wall, o); this.face([D, C, F], wall, o);
    return this;
  }
  cyl(x, y, z, rb, rt, h, c, n = 10, r = 0) {
    const o = [x, y + h / 2, z], a = [], b = [];
    for (let i = 0; i < n; i++) { const t = r + i / n * Math.PI * 2; a.push([x + Math.cos(t) * rb, y, z + Math.sin(t) * rb]); b.push([x + Math.cos(t) * rt, y + h, z + Math.sin(t) * rt]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; rt > .001 ? this.face([a[i], a[j], b[j], b[i]], c, o) : this.face([a[i], a[j], b[i]], c, o); }
    if (rt > .001) this.face(b, c, o);
    return this;
  }
  sph(x, y, z, r, c, sy = 1, n = 8, half = 0) { // y = mitten. Gröna klot är lövverk (sort 5) och byter färg med årstiden
    if (!this.kind && typeof c === 'string' && r > .3) { const q = col(c); if (q[1] > q[0] * 1.12 && q[1] > q[2] * 1.3) { this.kind = 5; this.sph(x, y, z, r, c, sy, n, half); this.kind = 0; return this; } }
    const o = [x, y, z], m = 5, P = (i, j) => { const a = (half ? 0 : -Math.PI / 2) + i / m * (half ? Math.PI / 2 : Math.PI), t = j / n * Math.PI * 2; return [x + Math.cos(a) * Math.cos(t) * r, y + Math.sin(a) * r * sy, z + Math.cos(a) * Math.sin(t) * r]; };
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) i === m - 1 ? this.face([P(i, j), P(i, j + 1), P(m, 0)], c, o) : i === 0 && !half ? this.face([P(0, 0), P(1, j), P(1, j + 1)], c, o) : this.face([P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], c, o);
    return this;
  }
  beam(a, b, t, c, t2 = t) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, f = d.map(x => x / l);
    const up = Math.abs(f[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    let s = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(x => x / sl);
    const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
    const q = p => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => p.map((v, k) => v + s[k] * i * t / 2 + u[k] * j * t2 / 2));
    this.hexa([...q(a), ...q(b)], c); return this;
  }
  arc(fn, n, t, c, t2) { for (let i = 0; i < n; i++) this.beam(fn(i / n), fn((i + 1) / n), t, c, t2); return this; }
  // Fönsterrader på alla fyra sidor av en låda
  win(x, y, z, w, h, d, nx, ny, nz, c = '#2b3a4a', f = .55) {
    const sy = h / ny, k0 = this.kind;
    for (let j = 0; j < ny; j++) {
      const y0 = y + sy * (j + .5 - f / 2), y1 = y0 + sy * f;
      for (const s of [-1, 1]) {
        for (let i = 0; i < nx; i++) { if (!k0) this.kind = 3 + Math.abs(Math.sin((x + i * 1.7 + j * 3.1 + s) * 12.9 + z * 7.7) * 437.5) % .9; const a = x - w / 2 + w / nx * (i + .5 - f / 2), b = a + w / nx * f, e = z + s * (d / 2 + .02); this.face([[a, y0, e], [b, y0, e], [b, y1, e], [a, y1, e]], c, [x, y0, z]); }
        for (let i = 0; i < nz; i++) { if (!k0) this.kind = 3 + Math.abs(Math.sin((z + i * 1.3 + j * 2.7 + s) * 14.1 + x * 5.3) * 391.7) % .9; const a = z - d / 2 + d / nz * (i + .5 - f / 2), b = a + d / nz * f, e = x + s * (w / 2 + .02); this.face([[e, y0, a], [e, y0, b], [e, y1, b], [e, y1, a]], c, [x, y0, z]); }
      }
    }
    this.kind = k0; return this;
  }
}

const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(f, a, n, r) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); },
  ortho(s, n, r) { return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]); },
  look(e, t, u) {
    const nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const z = nrm(e.map((v, i) => v - t[i])), x = nrm(X(u, z)), y = X(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -D(x, e), -D(y, e), -D(z, e), 1]);
  }
};

function Engine(cv) {
  const gl = cv.getContext('webgl2', { antialias: true, stencil: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c;
layout(location=3) in vec4 io; layout(location=4) in vec3 is; layout(location=5) in vec4 ic;
uniform mat4 VP, LVP; out vec3 N, W; out vec4 C; out vec4 L;
void main(){ float s=sin(io.w),k=cos(io.w); vec3 q=p*is; q=vec3(q.x*k+q.z*s,q.y,-q.x*s+q.z*k)+io.xyz;
 N=vec3(n.x*k+n.z*s,n.y,-n.x*s+n.z*k); W=q; C=vec4(mix(c.rgb,ic.rgb,ic.a*step(.999,c.r)*step(.999,c.g)*step(.999,c.b)),c.a); L=LVP*vec4(q,1.); gl_Position=VP*vec4(q,1.); }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 N,W; in vec4 C,L; out vec4 o;
uniform sampler2DShadow S; uniform vec3 sun, eye, fog, tint; uniform float T, far, nt, ms; uniform vec2 ar; uniform vec4 ars; float hh(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); }
void main(){ vec3 n=normalize(N); vec3 q=L.xyz/L.w*.5+.5; float sh=1.;
 if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float b=.0012+.002*(1.-max(dot(n,sun),0.)); sh=0.; for(int i=0;i<4;i++) sh+=texture(S,vec3(q.xy+vec2(float(i%2)-.5,float(i/2)-.5)/1500.,q.z-b)); sh*=.25; }
 float d=max(dot(n,sun),0.)*sh; vec3 c=C.rgb; bool plan=abs(W.x)<4.7&&abs(W.z)<7.3&&W.y<.35;
 if(C.a>4.5){ float h=hh(floor(W.xz*.31)); vec3 p=h<.3?vec3(.88,.55,.15):h<.55?vec3(.80,.33,.13):h<.8?vec3(.90,.71,.22):vec3(.50,.56,.20); c=mix(c,p*(.88+.24*hh(floor(W.xy*3.+W.z))),ars.x); c=mix(c,vec3(.43,.36,.31),ars.y*.8); }
 else if(ars.x>.1&&C.a>.1&&C.a<.25&&!plan){ vec2 g=floor(W.xz*3.4); float h=hh(g); if(h>.93&&length(fract(W.xz*3.4)-.5)<.36) c=mix(c,h>.965?vec3(.85,.45,.14):vec3(.87,.66,.2),ars.x*.9); c=mix(c,c*vec3(1.1,.98,.8),ars.x*.6); }
 if(C.a>.5&&C.a<1.5){ float w=sin(W.x*1.7+T*1.3+sin(W.z*1.1+T)*1.5)*sin(W.z*2.3-T*.9); c+=smoothstep(.72,1.,w)*.22; }
 if(C.a>.1&&C.a<.5){ vec2 u=W.xz*(C.a<.25?13.:16.); float h=fract(sin(dot(floor(u),vec2(12.99,78.23)))*43758.5);
  if(C.a<.25) c*=.86+.28*h; else if(C.a<.35) c=mix(c,vec3(.72,.64,.36),smoothstep(.55,1.,sin(W.x*1.3+sin(W.z*.9)*2.)*sin(W.z*1.1+1.)*.6+h*.45)*.55);
  else { vec3 e=normalize(eye-W); float r=pow(1.-max(dot(n,e),0.),2.); c+=vec3(.55,.68,.75)*(r*.55+step(.965,h)*(.25+.25*sin(T*2.5+h*900.))*sh+.05*smoothstep(.2,1.,sin(W.x*.9+W.z*.5)*sin(W.z*.7))); } }
 vec3 l=mix(vec3(.50,.54,.66),vec3(.66,.72,.82),n.y*.5+.5)+vec3(.62,.54,.40)*d;
 if(nt>.01){ float fl=(1.-smoothstep(.72,1.5,length(W.xz/ar)))*(1.-smoothstep(9.,14.,W.y)); vec2 r=abs(abs(W.xz-vec2(0.,2.2))-vec2(24.6,24.2)); vec2 a=abs(W.xz-vec2(0.,2.2))-vec2(24.6,24.2); float rd=a.x>0.||a.y>0.?length(max(a,0.)):min(r.x,r.y), pl=.5+.5*cos((r.x<r.y?W.z:W.x)*.8976), sl=(1.-smoothstep(.5,4.2,rd))*(.25+.75*pl*pl)*.75*(1.-smoothstep(1.,4.,W.y));
  vec3 nl=mix(vec3(.11,.13,.23),vec3(.17,.21,.37),n.y*.5+.5), ll=mix(vec3(.52,.56,.66),vec3(.95,.98,1.04),n.y*.5+.5)+vec3(.08)*max(0.,dot(n,normalize(vec3(-W.x,3.,2.-W.z)))); l=mix(l,mix(nl,ll,fl)+vec3(1.,.70,.34)*sl,nt); if(C.a>=2.9&&C.a<4.2&&fract(C.a)>.38) { l=vec3(1.); c=mix(c,mix(vec3(1.,.80,.46),vec3(1.,.93,.74),fract(C.a*7.)),nt*.92); } }
 if(C.a>1.5&&C.a<2.5) l=vec3(1.15+.25*nt);
 if(ars.z>.01&&ms>.5&&!(C.a>1.5&&C.a<4.)){ float s=ars.z*smoothstep(.35,.75,n.y), mx=max(c.r,max(c.g,c.b)), mi=min(c.r,min(c.g,c.b)); if(C.a>.5&&C.a<1.5) s*=.2; else if(plan) s*=.16+.5*step(.80,hh(floor(W.xz*9.)))*smoothstep(3.2,4.7,max(abs(W.x),abs(W.z)*.66)); else if(W.y<.25&&mx-mi<.07&&mx<.75) s*=.35; else s*=.82+.18*hh(floor(W.xz*2.)); c=mix(c,vec3(.93,.96,1.),clamp(s,0.,.96)); }
 vec3 bl=vec3(0.); if(ars.w>.01&&n.y>.8&&W.y<.6&&!(C.a>.5&&C.a<4.)){ vec3 e=normalize(eye-W); float pu=smoothstep(.42,.72,sin(W.x*1.9+sin(W.z*1.3)*1.4)*sin(W.z*1.6+1.7+sin(W.x)*.8)*.5+.5), wa=.6+.4*sin(W.x*31.+T*3.+sin(W.z*27.-T*4.)*2.); c*=1.-ars.w*(.16+.12*pu); bl=mix(vec3(.66,.74,.82),vec3(.20,.26,.40),nt)*(.14+.5*pow(1.-max(e.y,0.),2.))*(.35+.65*pu); if(nt>.3) for(int i=0;i<4;i++){ vec3 mp=vec3(ar.x*(i%2==0?1.:-1.),8.,ar.y*(i<2?1.:-1.)); vec3 hv=normalize(normalize(mp-W)+e); bl+=vec3(1.,.98,.9)*pow(max(hv.y,0.),60.)*(.5+1.1*pu)*wa; } bl*=ars.w; }
 c=c*l*tint+bl*tint; float f=smoothstep(far*.62,far*1.25,distance(W.xz,eye.xz)); o=vec4(mix(c,fog,f),1.); }`;
  const DS = `#version 300 es
precision mediump float; void main(){}`;
  const mk = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const main = mk(VS, FS), dep = mk(VS, DS), SZ = 2048;
  const st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, st);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SZ, SZ, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST);

  const E = {
    gl, efter: [], meshes: new Set(), dirty: true, sun: [.52, .70, .48], fog: [.80, .89, .93], tint: [1, 1, 1], T: 0, nt: 0, ars: [0, 0, 0, 0], sikt: 1, px: 2, ar: [8, 10],
    cam: { x: 0, z: 2, y: 0, yaw: .5, pitch: .78, dist: 95, fov: .5 }, W: 1, H: 1,
    mesh(geo, o = {}) {
      const m = { n: geo.v.length / 10, vao: gl.createVertexArray(), buf: gl.createBuffer(), x: 0, y: 0, z: 0, r: 0, s: 1, vis: true, cast: true, ...o };
      gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geo.v), gl.STATIC_DRAW);
      for (const [i, c, f] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 40, f); }
      if (o.max) {
        m.data = new Float32Array(o.max * 11); m.count = 0; m.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferData(gl.ARRAY_BUFFER, m.data.byteLength, gl.DYNAMIC_DRAW);
        for (const [i, c, f] of [[3, 4, 0], [4, 3, 16], [5, 4, 28]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 44, f); gl.vertexAttribDivisor(i, 1); }
        m.set = (i, x, y, z, r, sx, sy, sz, c) => { const k = c ? col(c) : [1, 1, 1]; m.data.set([x, y, z, r, sx, sy, sz, k[0], k[1], k[2], c ? 1 : 0], i * 11); };
        m.flush = n => { m.count = n; gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data.subarray(0, n * 11)); };
      }
      gl.bindVertexArray(null); E.meshes.add(m); E.dirty = true; return m;
    },
    drop(m) { if (!m) return; E.meshes.delete(m); gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.buf); if (m.ib) gl.deleteBuffer(m.ib); E.dirty = true; },
    resize() { const d = Math.min(E.px, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d | 0; cv.height = h * d | 0; } E.W = w; E.H = h; },
    view() {
      const c = E.cam, cp = Math.cos(c.pitch), t = [c.x, c.y, c.z];
      E.eye = [c.x + Math.sin(c.yaw) * cp * c.dist, c.y + Math.sin(c.pitch) * c.dist, c.z + Math.cos(c.yaw) * cp * c.dist];
      E.VP = M4.mul(M4.persp(c.fov, E.W / E.H, c.dist > 190 ? 12 : 2, Math.max(420, c.dist * 2.6)), M4.look(E.eye, t, [0, 1, 0]));
    },
    project(x, y, z) { const m = E.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * E.W / 2 + E.W / 2, E.H / 2 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * E.H / 2, w]; },
    ground(sx, sy) { // skärmpunkt till marken
      const c = E.cam, th = Math.tan(c.fov / 2), a = (sx / E.W * 2 - 1) * th * E.W / E.H, b = (1 - sy / E.H * 2) * th;
      const sy_ = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch);
      const f = [-sy_ * cp, -sp, -cy * cp], r = [cy, 0, -sy_], u = [-sy_ * sp, cp, -cy * sp], d = f.map((v, i) => v + r[i] * a + u[i] * b);
      const t = -E.eye[1] / Math.min(d[1], -.05); return [E.eye[0] + d[0] * t, E.eye[2] + d[2] * t];
    },
    draw(pr, shadow) {
      for (const m of E.meshes) {
        if (!m.vis || (shadow && !m.cast) || (m.max && !m.count)) continue;
        gl.bindVertexArray(m.vao); if (!shadow) gl.uniform1f(pr.u.ms, m.cast || m.sno ? 1 : 0);
        if (m.max) gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.count);
        else { gl.vertexAttrib4f(3, m.x, m.y, m.z, m.r); gl.vertexAttrib3f(4, m.s, m.sy ?? m.s, m.s); gl.vertexAttrib4f(5, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
      }
      gl.bindVertexArray(null);
    },
    render(t) {
      E.T = t; E.resize(); E.view();
      if (E.dirty) {
        E.dirty = false; const l = Math.hypot(...E.sun), s = E.sun.map(v => v / l); E.sn = s;
        E.LVP = M4.mul(M4.ortho(66, 10, 260), M4.look(s.map(v => v * 130), [0, 0, 0], [0, 1, 0]));
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(dep.p); gl.uniformMatrix4fv(dep.u.VP, false, E.LVP); E.draw(dep, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...E.fog, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      const u = main.u; gl.useProgram(main.p); gl.uniformMatrix4fv(u.VP, false, E.VP); gl.uniformMatrix4fv(u.LVP, false, E.LVP);
      gl.uniform3fv(u.sun, E.sn); gl.uniform3fv(u.eye, E.eye); gl.uniform3fv(u.fog, E.fog); gl.uniform3fv(u.tint, E.tint); gl.uniform1f(u.T, t); gl.uniform1f(u.far, Math.max(150, E.cam.dist * 1.9) * E.sikt); gl.uniform4fv(u.ars, E.ars); gl.uniform1i(u.S, 0); gl.uniform1f(u.nt, E.nt); gl.uniform2fv(u.ar, E.ar);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st); E.draw(main, false); for (const f of E.efter) f(t);
    }
  };
  return E;
}
