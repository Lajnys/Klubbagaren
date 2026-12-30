// Spelare och supportrar med ben som springer, armar, frisyrer och tröjnummer. En egen liten shader ritar alla i ett svep.
function Figurer(E, MAX = 230) {
  const gl = E.gl, V = [], F = 24;
  // Kroppens delar: 0 bål, 1-2 lår, 3-4 underben, 5-6 armar, 7 huvud, 8 halsduk, 10-15 frisyrer. Färgplats: 0 tröja 1 byxor 2 strumpor 3 skor 4 hud 5 hår 6 hand 7 halsduk
  const lyft = (g, del, sl, uv) => { for (let i = 0; i < g.v.length; i += 10) { const p = g.v.slice(i, i + 6); V.push(...p, del, sl, ...(uv ? [p[0] / .27 + .5, (p[1] - .32) / .27] : [0, 0])); } }, G1 = f => { const g = new Geo(); f(g); return g; };
  lyft(G1(g => g.box(0, .31, 0, .23, .27, .14, '#ffffff', 0, .3, .16)), 0, 0, 1); lyft(G1(g => g.box(0, .575, 0, .09, .03, .09, '#ffffff')), 0, 4); lyft(G1(g => g.box(0, .27, 0, .235, .07, .15, '#ffffff')), 0, 1);
  for (const [s, x] of [[0, -.065], [1, .065]]) { lyft(G1(g => g.box(x, .17, 0, .105, .15, .125, '#ffffff', 0, .115, .14)), 1 + s, 1); lyft(G1(g => g.box(x, .135, 0, .075, .05, .085, '#ffffff')), 1 + s, 4); lyft(G1(g => g.box(x, .035, 0, .075, .11, .085, '#ffffff', 0, .085, .095)), 3 + s, 2); lyft(G1(g => g.box(x, 0, .022, .08, .042, .15, '#ffffff')), 3 + s, 3);
    const a = x < 0 ? -.185 : .185; lyft(G1(g => g.box(a, .45, 0, .085, .125, .095, '#ffffff')), 5 + s, 0); lyft(G1(g => g.box(a, .335, 0, .058, .12, .065, '#ffffff')), 5 + s, 4); lyft(G1(g => g.box(a, .29, 0, .066, .05, .075, '#ffffff')), 5 + s, 6); }
  lyft(G1(g => g.sph(0, .69, 0, .1, '#ffffff', 1.12, 8)), 7, 4); lyft(G1(g => g.box(0, .68, .095, .025, .03, .03, '#ffffff')), 7, 4);
  lyft(G1(g => g.sph(0, .715, -.012, .106, '#ffffff', .95, 8, 1)), 10, 5); lyft(G1(g => g.sph(0, .725, -.006, .102, '#ffffff', .86, 8, 1)), 11, 5); lyft(G1(g => g.sph(0, .755, -.015, .15, '#ffffff', .85, 9)), 12, 5);
  lyft(G1(g => { g.box(0, .77, -.01, .035, .07, .19, '#ffffff'); g.sph(0, .72, -.008, .102, '#ffffff', .8, 8, 1); }), 13, 5); lyft(G1(g => { g.sph(0, .715, -.012, .107, '#ffffff', .95, 8, 1); g.sph(0, .7, -.12, .05, '#ffffff', 1, 6); g.box(0, .56, -.125, .045, .13, .04, '#ffffff'); }), 14, 5); lyft(G1(g => { g.cyl(0, .71, 0, .108, .085, .08, '#ffffff', 8); g.sph(0, .805, 0, .03, '#ffffff', 1, 5); }), 15, 7);
  lyft(G1(g => { g.box(0, .565, 0, .2, .055, .19, '#ffffff'); g.box(.05, .36, .095, .06, .22, .025, '#ffffff'); }), 8, 7);
  const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 d; layout(location=3) in vec4 i0; layout(location=4) in vec4 i1; layout(location=5) in vec4 i2; layout(location=6) in vec4 i3; layout(location=7) in vec4 i4; layout(location=8) in vec4 i5;
uniform mat4 VP; uniform vec4 SK; out vec3 N,W; out vec2 uv; flat out vec3 K,K2; flat out ivec3 I; 
vec3 fa(float v){ return vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.; }
void vrid(inout vec3 q,inout vec3 m,float y,float a){ float s=sin(a),c=cos(a); q.y-=y; q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); q.y+=y; m=vec3(m.x,m.y*c-m.z*s,m.y*s+m.z*c); }
void main(){ int del=int(d.x+.5), sl=int(d.y+.5), st=int(i3.z+.5); float ph=i1.y,am=i1.z,po=i1.w; vec3 q=p,m=n; bool bort=(del>=10&&del-10!=st)||(del==8&&i4.w<.5);
 float si=(del==2||del==4||del==6)?1.:0., f=ph+si*3.14159;
 if(del==3||del==4) vrid(q,m,.15,am*max(0.,sin(f-1.2))*1.25+(si>.5?i4.y*.5*(1.-i4.y):0.));
 if(del>=1&&del<=4) vrid(q,m,.3,-sin(f)*am*.85-(si>.5?sin(i4.y*3.14159)*1.35:0.));
 if(del==5||del==6){ float a=sin(f)*am*.95+am*.12; a=mix(a,-2.75+.3*sin(ph*1.3+si*2.),po); vrid(q,m,.55,a); if(po>.01){ float v=(si>.5?1.:-1.)*.35*po,c=cos(v),s=sin(v); vec2 r=vec2(q.x-(si>.5?.185:-.185),q.y-.55); q.xy=vec2(r.x*c+r.y*s,-r.x*s+r.y*c)+vec2((si>.5?.185:-.185),.55); } }
 if(del==0||del>=5) vrid(q,m,.3,am*.16); q.y+=abs(sin(ph))*am*.035;
 q.x*=i4.z; { float s=sin(i4.x),c=cos(i4.x); q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c); m.xy=vec2(m.x*c-m.y*s,m.x*s+m.y*c); }
 float s=sin(i0.w),c=cos(i0.w); q*=i1.x; q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c)+i0.xyz; m=vec3(m.x*c+m.z*s,m.y,-m.x*s+m.z*c);
 if(SK.w>.5){ float h=max(0.,q.y-i5.w); q=vec3(q.x-SK.x*h,i5.w+.012,q.z-SK.z*h); }
 N=m; W=q; uv=d.zw; I=ivec3(sl,int(i3.w+.5),n.z>.5?1:n.z<-.5?2:0); K2=fa(i2.y); K=sl==0?fa(i2.x):sl==1?fa(i2.z):sl==2?fa(i2.w):sl==3?vec3(.12,.12,.14):sl==4?fa(i3.x):sl==5?fa(i3.y):sl==6?fa(i5.x):fa(i5.y); uv.x=(si>.5?1.:0.)*step(4.5,d.x)*step(d.x,6.5)*4.+uv.x; I.y+=int(i5.z+.5)*128; gl_Position=bort?vec4(2.,2.,2.,1.):VP*vec4(q,1.); }`;
  const FS = `#version 300 es
precision highp float; in vec3 N,W; in vec2 uv; flat in vec3 K,K2; flat in ivec3 I; out vec4 o; uniform sampler2D B; uniform vec3 sun,tint; uniform float nt,al; uniform vec4 SK;
float lu(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
void main(){ if(SK.w>.5){ o=vec4(.03,.07,.05,1.)*al; return; } vec3 c=K,n=normalize(N); int pa=I.y/128, nr=I.y-pa*128;
 if(I.x==0&&uv.x<1.6&&uv.x>-.6){ float x=uv.x; if(pa==1) c=x<.5?K:K2; else if(pa==2) c=mod(floor(x*5.+.001),2.)<.5?K:K2; else if(pa==3) c=x<.16||x>.84?K2:K;
  if(nr>0&&I.z>0){ vec2 a=I.z==2?vec2((.5-uv.x)*1.35+.5,(uv.y-.5)*1.18+.5):vec2((uv.x-.68)*2.7+.5,(uv.y-.66)*2.5+.5); vec3 bo=pa==1?mix(K,K2,.5):K; vec3 tx=lu(K)>.5?vec3(.05,.06,.08):vec3(1.); if(pa==1||pa==2){ vec2 r=abs(a-.5); if(r.x<.42&&r.y<.4) c=K; } if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){ float v=texture(B,(vec2(float(nr%10),float(nr/10))+vec2(a.x,1.-a.y))/10.).r; c=mix(c,tx,smoothstep(.35,.65,v)); } } }
 vec3 l=mix(vec3(.54,.58,.68),vec3(.70,.76,.86),n.y*.5+.5)+vec3(.62,.54,.40)*max(0.,dot(n,sun)); vec3 ll=mix(vec3(.62,.66,.76),vec3(1.04,1.07,1.12),n.y*.5+.5)+vec3(.12)*max(0.,n.z); l=mix(l,al>.5?ll:ll*.62+vec3(.05,.03,0.),nt); o=vec4(c*l*tint,1.); }`;
  const mk = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; }, pr = mk(VS, FS);
  const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), D = new Float32Array(MAX * F), NV = V.length / 10; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  for (const [i, c, f] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 40, f); } gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
  for (let k = 0; k < 6; k++) { gl.enableVertexAttribArray(3 + k); gl.vertexAttribPointer(3 + k, 4, gl.FLOAT, false, F * 4, k * 16); gl.vertexAttribDivisor(3 + k, 1); } gl.bindVertexArray(null);
  // Siffrorna på tröjorna
  const c = document.createElement('canvas'); c.width = c.height = 1000; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1000, 1000); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i < 100; i++) { x.font = `900 ${i > 9 ? 74 : 88}px "Arial Black",Impact,system-ui,sans-serif`; x.fillText(i, i % 10 * 100 + 50, Math.floor(i / 10) * 100 + 54, 88); }
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const n24 = h => typeof h === 'string' ? parseInt(h.slice(1, 7), 16) : h; let n = 0, plan_ = true;
  const Q = {
    enkel: false, tom() { n = 0; }, plan(v) { plan_ = v; }, get n() { return n; },
    // o: { a, b tröja, sh byxor, st strumpor, hy hud, ha hår, fr frisyr, nr, pa mönster, ha2 händer, hd halsduk }. k: { am, ph, po armar upp, lu lutning, sp spark, br bredd, my markens höjd }
    satt(x, y, z, r, s, o, k = {}) { if (n >= MAX) return; D.set([x, y, z, r, s, k.ph || 0, k.am || 0, k.po || 0, n24(o.a), n24(o.b || o.a), n24(o.sh || '#2a2f36'), n24(o.st || o.a), n24(o.hy || '#e8c39c'), n24(o.ha || '#3a2a1c'), o.fr ?? 0, o.nr || 0, k.lu || 0, k.sp || 0, k.br || 1, o.hd ? 1 : 0, n24(o.ha2 || o.hy || '#e8c39c'), n24(o.hd || o.a), o.pa || 0, k.my ?? y], n++ * F); },
    rita() {
      if (!n) return; const u = pr.u; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.VP, false, E.VP); gl.uniform3fv(u.sun, E.sn); gl.uniform3fv(u.tint, E.tint); gl.uniform1f(u.nt, E.nt); gl.uniform1i(u.B, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, n * F)); gl.uniform4f(u.SK, 0, 0, 0, 0); gl.uniform1f(u.al, plan_ ? 1 : 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, NV, n);
      if (E.nt > .5 && !plan_) { gl.bindVertexArray(null); return; } // Solen ger en skugga, fyra strålkastare ger fyra svaga
      const S = E.nt > .5 ? Q.enkel ? [[.5, .5]] : [[.75, .6], [-.75, .6], [.75, -.6], [-.75, -.6]] : [[E.sn[0] / E.sn[1], E.sn[2] / E.sn[1]]]; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.al, E.nt > .5 ? .17 : .36 * (1 - (E.mulet || 0) * .6)); gl.enable(gl.STENCIL_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false);
      S.forEach(([a, b], i) => { gl.polygonOffset(0, -4); gl.stencilMask(1 << i); gl.stencilFunc(gl.EQUAL, 0, 1 << i); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT); gl.uniform4f(u.SK, a, 0, b, 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, NV, n); }); gl.stencilMask(255); gl.disable(gl.STENCIL_TEST); gl.depthMask(true); gl.polygonOffset(0, 0); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.BLEND); gl.bindVertexArray(null);
    }
  };
  E.efter.push(Q.rita); return Q;
}
// Regn, snö och dimdrivor över hela bilden. En enda yta, så att det går lika fort hur mycket det än vräker ner
function Vaderlager(E) {
  const gl = E.gl, mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); return h; }, p = gl.createProgram(), vao = gl.createVertexArray();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, 'out vec2 u; void main(){ vec2 q=vec2(float(gl_VertexID==1)*4.-1.,float(gl_VertexID==2)*4.-1.); u=q*.5+.5; gl_Position=vec4(q,0.,1.); }'));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, `in vec2 u; out vec4 o; uniform vec2 S; uniform float T,M,A,L; float h(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 v=vec2(u.x*S.x/S.y,u.y); float a=0.; vec3 c=vec3(.86,.92,1.);
 if(M<1.5){ for(int i=0;i<int(L);i++){ float k=float(i),z=1.+k*.55; vec2 q=vec2(v.x+v.y*.09,v.y)*vec2(26.*z,2.6*z); q.y+=T*(5.2+k*.7)+h(vec2(floor(q.x),k))*9.; vec2 g=floor(q),f=fract(q); float r=h(g+k*17.); a+=step(.62,r)*smoothstep(.10,.0,abs(f.x-.5))*smoothstep(0.,.12,f.y)*smoothstep(.62,.2,f.y)*(.34-.06*k); } }
 else if(M<2.5){ c=vec3(1.); for(int i=0;i<int(L)+1;i++){ float k=float(i),z=5.+k*3.6; vec2 q=v*z; q.y+=T*(.95+k*.22); q.x+=sin(T*.7+k*2.+floor(q.y)*1.7)*.22+T*.18; vec2 g=floor(q),f=fract(q)-.5; vec2 j=vec2(h(g+k),h(g+k+7.))-.5; float d=length(f-j*.6); a+=smoothstep(.085+.03*h(g),.03,d)*step(.35,h(g+3.*k))*(.9-.13*k); } }
 else { c=mix(vec3(.80,.84,.88),vec3(.22,.26,.36),A<0.?1.:0.); float n=ns(v*2.4+vec2(T*.05,0.))*.6+ns(v*5.+vec2(-T*.07,T*.02))*.4; a=(.12+.5*smoothstep(.35,.85,n))*(.35+.65*u.y); }
 a=clamp(a*abs(A),0.,.92); o=vec4(c*a,a); }`)); gl.linkProgram(p); const U = {}; for (const n of ['S', 'T', 'M', 'A', 'L']) U[n] = gl.getUniformLocation(p, n);
  const Q = { typ: '', enkel: false, rita(t) { const M = { regn: 1, sno: 2, dimma: 3 }[Q.typ]; if (!M) return; gl.useProgram(p); gl.bindVertexArray(vao); gl.uniform2f(U.S, E.W, E.H); gl.uniform1f(U.T, t % 1000); gl.uniform1f(U.M, M); gl.uniform1f(U.A, M === 3 && E.nt > .5 ? -.7 : M === 1 ? .8 : 1); gl.uniform1f(U.L, Q.enkel ? 2 : 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(null); } };
  return Q;
}
