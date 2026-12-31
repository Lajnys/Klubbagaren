// Tifo i rörelse: duken böljar, korten vänds, flaggor vajar, bengaler brinner. Allt räknas fram ur tiden, så inget behöver sparas mellan bilderna
const TLIV = (() => {
  // Vilken rörelse varje tifo har: 0 tyg, 1 kort, 2 kort som vänds, 3 remsor, 4 halsdukar, 5 norrsken, 6 vågen, 7 nästan stilla. -1: ingen duk
  const S = { halv: 2, rand: 2, schack: 2, namn: 1, ar: 1, sol: 1, land: 1, rems: 3, hals: 4, norr: 5, vag: 6, tyst: 7, vand: 8, marke: 0, hjal: 0, livet: 0, arenan: 0, landm: 0, stad: 0, riddar: 0, kapten: 0, arv: 0, sekel: 0, eldvagg: -1, hav: -1, derby: 2, avsked: 1, europa: 1, guld: 1, flagg: -1, stor: -1, ball: -1, ljus: -1, beng: -1, rok: -1, papp: -1 };
  // Ytan mitt i korten där en duk hänger: x, y, bredd, höjd i bildens mått
  const RU = { sol: [235, 92, 150, 160], land: [192, 8, 236, 254], derby: [100, 72, 420, 120], europa: [200, 60, 220, 160] };
  const sl = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, br = v => v - Math.floor(v), kl_ = v => v < 0 ? 0 : v > 1 ? 1 : v;
  return { S, RU, sl, br, kl_ };
})();
function TifoLiv(E) {
  const gl = E.gl, { sl, br, kl_ } = TLIV, MAXP = 1500, MAXF = 330;
  const mk = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const tyg = mk(`layout(location=0) in vec2 q; uniform mat4 VP; uniform float T,M,A; uniform vec4 G,H; out vec2 uv; out float sh;
float hj(vec2 p){ float g=A*(1.+.45*sin(T*.7+p.x*2.)); if(M>7.5) return .02*sin(p.x*22.+T*3.);
 if(M>.5&&M<2.5){ float s=fract(T*.16)*1.7-.35; return .16*exp(-pow((s-p.x)*8.,2.))+.025*sin(p.x*22.+T*3.); }
 if(M>2.5&&M<3.5){ float s=floor(p.x*13.); return g*1.25*sin(p.y*7.-T*3.4+s*1.9)*(.35+p.y*.65); }
 return g*(sin(p.x*9.-T*2.7+p.y*2.)*.55+sin(p.x*18.+T*2.1+p.y*5.)*.2+sin(p.y*7.-T*3.5+p.x*4.)*.33); }
void main(){ uv=q; float w=hj(q), dx=(hj(q+vec2(.01,0.))-w)*100., dy=(hj(q+vec2(0.,.02))-w)*50.; sh=M>7.5||M>.5&&M<2.5?0.:dx*.085-dy*.075;
 w+=.12+sin(q.x*21.)*.03+sin(q.x*8.+1.)*.04; float t=1.-q.y; vec3 p=vec3((q.x-.5)*G.x, H.x+t*G.y*G.w+w*G.z, H.y-t*G.y*G.z+w*G.w);
 p.x+=dx*.012*A*(M<.5?1.:0.); gl_Position=VP*vec4(p,1.); }`,
  `in vec2 uv; in float sh; out vec4 o; uniform sampler2D B; uniform float T,M,d,S; uniform vec4 R; uniform vec3 a,b,tint;
float h1(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); }
void main(){ vec2 u=uv; vec4 c; float l=1.+sh;
 if(M>4.5&&M<5.5){ vec2 n=vec2(78.,26.),k=floor(u*n),f=fract(u*n)-.5; vec2 m=(k+.5)/n; float y=.5+.17*sin(m.x*7.3+T*.8)+.07*sin(m.x*17.-T*1.3)+.03*sin(m.x*31.+T*2.), e=m.y-y; float z=(e<0.?exp(e*3.):exp(-e*9.))*(.6+.4*sin(m.x*24.+T*1.7+sin(T+m.x*9.)*2.)); vec3 g=mix(vec3(.25,1.,.66),vec3(.62,.36,1.),clamp(-e*2.4,0.,1.)); float q=z*exp(-dot(f,f)*7.)*2.1*smoothstep(0.,1.,d*2.-m.x); o=vec4(g*q+vec3(1.)*pow(q,5.)*.3,q*.75); if(q<.02) discard; return; }
 if(M>7.5){ vec2 n=vec2(78.,26.),k=floor(u*n),f=fract(u*n); vec2 m=(k+.5)/n; float h=h1(k), ap=clamp((d*1.5-m.x*.55-h*.35)*4.,0.,1.), p=max(0.,S-m.x*.3-h*.04), g=min(floor(p),2.), t=smoothstep(0.,.14,fract(p)), v=1.; if(p>=1.&&p<3.){ v=abs(cos(3.1416*t)); if(t<.5) g-=1.; }
  vec3 q=textureLod(B,vec2(m.x,(m.y+g)/3.),0.).rgb; if(abs(f.y-.5)*2.>ap*v) discard; l=.93+.07*h; if(f.x>.95||f.y>.95) l*=.8; o=vec4(q*l*tint,1.); return; }
 bool inne=u.x>R.x&&u.x<R.z&&u.y>R.y&&u.y<R.w;
 if(M>.5&&M<2.5&&!inne){ vec2 n=vec2(78.,26.),k=floor(u*n),f=fract(u*n); vec2 m=(k+.5)/n; float h=h1(k), ap=clamp((d*1.5-m.x*.55-h*.35)*4.,0.,1.), v=1.; c=texture(B,m); if(c.a<.5) discard; c/=c.a;
  if(M>1.5){ float p=T*.27-m.x*.26-h*.025, t=smoothstep(0.,.1,fract(p)), s=floor(p)-(t<.5?1.:0.); v=abs(cos(3.1416*t)); if(mod(s,2.)>.5){ float qa=distance(c.rgb,a),qb=distance(c.rgb,b); c.rgb=qa<qb?b*(c.rgb+.1)/(a+.1):a*(c.rgb+.1)/(b+.1); c.rgb=clamp(c.rgb,0.,1.); } }
  if(abs(f.y-.5)*2.>ap*v) discard; float s=fract(T*.16)*1.7-.35; l=.93+.07*h+.05*sin(T*5.+h*40.)+.2*exp(-pow((s-u.x)*8.,2.)); if(f.x>.95||f.y>.95) l*=.8; o=vec4(c.rgb*l*tint,1.); return; }
 if(M>3.5&&M<4.5){ float r=floor((u.y*265.-3.)/45.); u.x+=.016*sin(T*2.5+mod(r,2.)*3.14); u.y+=.012*abs(sin(T*5.+r)); u=clamp(u,.002,.998); }
 if(M>5.5&&M<6.5){ vec2 n=vec2(78.,26.); vec2 k=floor(u*n), m=(k+.5)/n; float h=h1(k); u=vec2(m.x, m.y*.73+fract(T*.2)*.27); l=.92+.1*h; vec2 f=fract(uv*n); if(f.x>.95||f.y>.95) l*=.82; }
 if(uv.y>d*1.02) discard; c=texture(B,u); if(c.a<.12) discard; c.rgb/=c.a; l*=1.-.45*smoothstep(.05,0.,d*1.02-uv.y)*step(d,.985); o=vec4(c.rgb*l*tint*c.a,c.a); }`);
  const fla = mk(`layout(location=0) in vec3 q; layout(location=1) in vec4 i0; layout(location=2) in vec4 i1; layout(location=3) in vec4 i2; uniform mat4 VP; uniform vec3 X,Y,Z; uniform float T; out vec2 uv; out float sh,st; out vec3 a,b;
void main(){ float ph=i1.x, w=i1.y, sp=(1.9+ph*.12)/max(1.,sqrt(i0.w*.45)); float an=w*.55*sin(T*sp+ph), tr=-tanh(2.4*cos(T*sp+ph)); vec2 p; float z=0.; uv=q.xy; st=q.z; sh=0.;
 if(q.z>.5) p=vec2((q.x-.5)*.035,q.y); else { float x=q.x, k=x*6.5-T*8.5+ph*3.; float f=sin(k)*.075*x; sh=cos(k)*.24*min(1.,x*2.); p=vec2(x*.95*tr, .46+q.y*.54+f-abs(1.-abs(tr))*.12*x); }
 float c=cos(an),s=sin(an); p=vec2(p.x*c-p.y*s,p.x*s+p.y*c); a=i2.rgb; float v=i2.w; b=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.; uv.x+=i1.z*10.; gl_Position=VP*vec4(i0.xyz+(X*p.x+Y*p.y)*i0.w*i1.w+Z*.03,1.); }`,
  `in vec2 uv; in float sh,st; in vec3 a,b; out vec4 o; uniform vec3 tint;
void main(){ float m=floor(uv.x/10.+.001); vec2 u=vec2(uv.x-m*10.,uv.y); vec3 c=a; if(st>.5) c=vec3(.8,.83,.86); else if(m<.5) c=u.y>.5?a:b; else if(m<1.5) c=mod(floor(u.y*5.),2.)<.5?a:b; else if(m<2.5) c=mod(floor(u.x*3.),2.)<.5?a:b; else if(m<3.5) c=(u.x>.28&&u.x<.46)||(u.y>.4&&u.y<.6)?b:a; o=vec4(c*(1.+(st>.5?0.:sh))*tint,1.); }`);
  const pkt = mk(`layout(location=0) in vec2 q; layout(location=1) in vec4 i0; layout(location=2) in vec4 i1; layout(location=3) in vec4 i2; uniform mat4 VP; uniform vec3 X,Y; out vec2 uv; out vec4 c; out float k,s;
void main(){ uv=q; c=i2; k=floor(i1.z); s=fract(i1.z); float a=cos(i1.y),b=sin(i1.y); vec2 p=q*vec2(i0.w,i1.x); p=vec2(p.x*a-p.y*b,p.x*b+p.y*a); gl_Position=VP*vec4(i0.xyz+X*p.x+Y*p.y,1.); }`,
  `in vec2 uv; in vec4 c; in float k,s; out vec4 o; uniform vec3 tint;
float h1(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(uv);
 if(k<.5){ float n=ns(uv*2.2+s*91.)*.65+ns(uv*5.+s*37.)*.35, a=c.a*smoothstep(1.,.15,r+(n-.5)*.75); if(a<.01) discard; o=vec4(c.rgb*(.8+.35*n+.12*uv.y)*mix(vec3(1.),tint,.6)*a,a); }
 else if(k<1.5){ float g=pow(max(0.,1.-r),2.2)*c.a, w=pow(max(0.,1.-r*2.6),1.5)*c.a; o=vec4(c.rgb*g+vec3(1.)*w,w*.6); }
 else if(k<2.5){ o=vec4(c.rgb*tint,1.)*c.a; }
 else { if(uv.y>-.8){ vec2 p=vec2(uv.x,(uv.y-.1)/.9); float e=length(p); if(e>1.) discard; vec2 q=p-vec2(-.35,.4); o=vec4((c.rgb*(1.05-.3*e*e)+vec3(.5)*smoothstep(.3,.1,length(q)))*tint,1.); } else { if(abs(uv.x)>.12) discard; o=vec4(c.rgb*.7,1.); } } }`);
  const vao = (p, n, m) => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); const o = { a, n: p.length / n }; if (m) { o.d = new Float32Array(m * 12); o.i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.i); gl.bufferData(gl.ARRAY_BUFFER, o.d.byteLength, gl.DYNAMIC_DRAW); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(k + 1); gl.vertexAttribPointer(k + 1, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(k + 1, 1); } } gl.bindVertexArray(null); return o; };
  const NX = 104, NY = 40, gr = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = x / NX, b = (x + 1) / NX, c = y / NY, d = (y + 1) / NY; gr.push(a, c, a, d, b, d, a, c, b, d, b, c); }
  const fg = []; for (let x = 0; x < 9; x++) { const a = x / 9, b = (x + 1) / 9; fg.push(a, 0, 0, b, 0, 0, b, 1, 0, a, 0, 0, b, 1, 0, a, 1, 0); } fg.push(0, 0, 1, 1, 0, 1, 1, 1.03, 1, 0, 0, 1, 1, 1.03, 1, 0, 1.03, 1);
  const vT = vao(gr, 2), vF = vao(fg, 3, MAXF), vP = vao([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], 2, MAXP);
  let L = null, nf = 0, np = 0, Y_ = null, alla = [];
  const rgb = h => typeof h === 'string' ? hex(h) : h;
  // En flagga: plats, storlek, fas, hur mycket den svingas, mönster 0 halv 1 ränder 2 lodrätt 3 kors
  const flagga = (x, y, z, k, ph, sv, mo, a, b, u = 1) => { if (nf >= MAXF || u < .02) return; a = rgb(a); b = rgb(b).map(v => Math.round(v * 255)); vF.d.set([x, y, z, k, ph, sv, mo, u, a[0], a[1], a[2], b[0] * 65536 + b[1] * 256 + b[2]], nf++ * 12); };
  // En partikel: sort 0 rök, 1 ljus, 2 papper, 3 ballong
  const prick = (x, y, z, sx, sy, r, k, s, c, a) => { if (np >= MAXP || a < .01) return; vP.d.set([x, y, z, sx, sy, r, k + s * .98, 0, c[0], c[1], c[2], a], np++ * 12); };
  const RÖK = [.80, .74, .76], EL = [1, .22, .12];
  // En bengal: vit kärna, fladdrande sken, gnistor som faller och rök som stiger och färgas av elden
  const bengal = (x, y, z, i, T, u, far = EL) => {
    const f = .78 + .22 * Math.sin(T * 23 + i * 5) * Math.sin(T * 13.7 + i * 2.3) + .12 * Math.sin(T * 41 + i), vx = Math.sin(T * 2.1 + i * 1.7) * .1, vy = Math.sin(T * 3.3 + i) * .05; x += vx; y += vy;
    for (let k = 0; k < 13; k++) { const q = br(T * .2 + k / 13 + sl(i)), g = kl_(1 - q * 1.7), s = .2 + q * 1.25; prick(x + Math.sin(q * 4 + i + T * .3) * .22 * q + q * q * .9, y + .1 + q * 2.5, z - .05 - q * .3, s, s, i + q * 1.3, 0, sl(i, k), RÖK.map((v, j) => v * (.75 + q * .3) * (1 - g) + (far[j] * .9 + .1) * g), u * .85 * Math.min(1, q * 9) * (1 - q)); }
    prick(x, y, z + .06, 1.5 * f, 1.5 * f, 0, 1, 0, far, .75 * u); prick(x, y + .03, z + .08, .4 * f, .56 * f, vx, 1, 0, [1, .62, .4], u);
    for (let k = 0; k < 5; k++) { const q = br(T * 1.5 + k / 5 + sl(i, 3)), n = Math.floor(T * 1.5 + k / 5 + sl(i, 3)), a = sl(n, i + k) * 6.28; prick(x + Math.cos(a) * q * .32, y + .12 + q * .45 * sl(n, k) - q * q * .75, z + .1, .035, .035, 0, 1, 0, [1, .75, .4], u * (1 - q) * 1.3); }
  };
  const rökare = (x, y, z, i, T, u, c, st = 1) => { for (let k = 0; k < 17; k++) { const q = br(T * .15 + k / 17 + sl(i)), s = (.22 + q * 1.15) * st; prick(x + (sl(i, k) - .5) * .5 + Math.sin(q * 5 + i + k) * .25 * q + q * q * .8, y + q * 2.6 * st, z - q * .25, s, s, k + q * 1.5, 0, sl(i, k + 9), c, u * .72 * Math.min(1, q * 8) * (1 - q * q)); } };
  const papper = (n, T, u, C, fart = 1) => { for (let i = 0; i < n; i++) { const q = br(T * (.10 + .07 * sl(i, 1)) * fart + sl(i, 2)), v = T * (3 + 4 * sl(i, 3)) + i; prick((sl(i) - .5) * 10.5 + Math.sin(T * 1.6 + i) * .22, 5.6 - q * 5.3, Y_.z0 - 3.2 + sl(i, 4) * 4.4, .055, .037 * Math.abs(Math.cos(v)) + .006, Math.sin(v * .4 + i) * 1.6, 2, 0, C[i % C.length], u); } };
  // Punkt på läktarens lutning. u vänster till höger, t nerifrån och upp, w ut från läktaren
  const ytan = (u, t, w) => [(u - .5) * Y_.W, Y_.y0 + t * Y_.H * Y_.si + w * Y_.co, Y_.z0 - t * Y_.H * Y_.co + w * Y_.si];
  // En enkel bengal för eldväggen, så att hela klacken kan tända samtidigt
  const tand = (x, y, z, i, T, u) => { const f = .75 + .25 * Math.sin(T * 21 + i * 5) * Math.sin(T * 12.3 + i * 2.1); x += Math.sin(T * 2 + i * 1.7) * .08; prick(x, y, z, 1.35 * f, 1.35 * f, 0, 1, 0, EL, .62 * u); prick(x, y + .03, z + .06, .36 * f, .5 * f, 0, 1, 0, [1, .66, .44], u); for (let k = 0; k < 2; k++) { const n = Math.floor(T * 1.7 + k / 2 + sl(i)), q = br(T * 1.7 + k / 2 + sl(i)); prick(x + (sl(n, i) - .5) * q * .5, y + .1 + q * .4 - q * q * .6, z + .1, .035, .035, 0, 1, 0, [1, .78, .45], u * (1 - q)); } };
  const FX_ = {
    eldvagg: (T, u, a, b) => { for (let i = 0; i < 46; i++) { const r = i % 4, p = ytan((Math.floor(i / 4) + .3 + r % 2 * .5) / 11.8, .06 + r * .27, .4); tand(p[0], p[1], p[2], i, T, kl_(u * 3.4 - Math.abs(p[0]) * .42 - r * .12)); } for (let i = 0; i < 11; i++) { const p = ytan((i + .5) / 11, .35 + i % 3 * .25, .3); for (let k = 0; k < 11; k++) { const q = br(T * .16 + k / 11 + sl(i)), s = .5 + q * 1.9, g = kl_(1 - q * 1.35); prick(p[0] + Math.sin(q * 4 + i) * .4 * q + q * q, p[1] + q * 3.4, p[2] - q * .6, s, s, i + q, 0, sl(i, k), RÖK.map((v, j) => v * .8 * (1 - g) + (EL[j] * .75 + .12) * g), u * .6 * Math.min(1, q * 7) * (1 - q)); } } },
    hav: (T, u, a, b) => { for (let i = 0; i < 150; i++) { const p = ytan(sl(i) * .98 + .01, sl(i, 1) * .95, 0); flagga(p[0], p[1] - .25, p[2], 1.05 + sl(i, 2) * .7, sl(i, 3) * 6.28, 1, i % 3, i % 2 ? a : b, i % 2 ? b : a, kl_(u * 1.6 - sl(i, 4) * .6)); } },
    flagg: (T, u, a, b) => { for (let i = 0; i < 118; i++) { const t = sl(i, 1), p = ytan(sl(i) * .98 + .01, t * .93, .0); flagga(p[0], p[1] - .25, p[2], .95 + sl(i, 2) * .5, sl(i, 3) * 6.28, 1, i % 3, i % 2 ? a : b, i % 2 ? b : a, kl_(u * 1.6 - sl(i, 4) * .6)); } },
    stor: (T, u, a, b) => { for (let i = 0; i < 26; i++) { const p = ytan(sl(i), .45 + sl(i, 1) * .5, 0); flagga(p[0], p[1] - .2, p[2], 1.6, sl(i, 3) * 6.28, 1, i % 3, a, b, u); } for (let i = 0; i < 7; i++) { const p = ytan((i + .5) / 7, .03 + i % 2 * .16, .25); flagga(p[0], p[1] - .3, p[2], 3.3, i * 1.9, 1.15, i % 3, i % 2 ? b : a, i % 2 ? a : b, kl_(u * 1.8 - i * .11)); } },
    skane: (T, u, a, b) => { for (let i = 0; i < 34; i++) { const v = sl(i), t = i % 2 ? .02 + sl(i, 1) * .1 : sl(i, 1), k = i % 2 ? v : (v < .5 ? v * .34 : 1 - (1 - v) * .34), p = ytan(k, t * .9, .22); i % 3 ? flagga(p[0], p[1] - .3, p[2], 1.15 + sl(i, 2) * .5, sl(i, 3) * 6.28, 1, 3, '#d3222a', '#f6c915', u) : flagga(p[0], p[1] - .3, p[2], 1.1, sl(i, 3) * 6.28, 1, 0, a, b, u); } },
    kaos: (T, u, a, b, g) => { for (let i = 0; i < 64; i++) { const p = ytan(sl(i), sl(i, 1) * .95, -.05 + .2 * (i % 2)); flagga(p[0], p[1] - .3, p[2], .95 + sl(i, 2) * .8, sl(i, 3) * 6.28, 1.1, i % 3, i % 2 ? a : b, i % 2 ? b : a, u); } for (let i = 0; i < 4; i++) { const p = ytan(.12 + i * .25, .03, .3); flagga(p[0], p[1] - .3, p[2], 2.5, i * 2.1, 1.2, i % 3, i % 2 ? b : a, i % 2 ? a : b, u); } [[.16, g], [.84, a]].forEach(([k, c], i) => { const p = ytan(k, .55, .2); rökare(p[0], p[1], p[2], i, T, u, hex(c).map(v => .15 + v * .85)); }); for (let i = 0; i < 3; i++) { const p = ytan(.3 + i * .2, .8, .3); bengal(p[0], p[1], p[2], i, T, u); } papper(150, T, u, [a, b, g].map(hex)); },
    ball: (T, u, a, b, g) => { const C = [a, b, a, b, g].map(hex), R = 13; for (let i = 0; i < 330; i++) { const q = T % R, s = 2 + sl(i, 4) * 3.2, f = Math.max(0, q - s), p = ytan(sl(i) * .98 + .01, sl(i, 1) * .97, .3), k = .115 * u * Math.min(1, q * 1.2), v = f * (.45 + sl(i, 5) * .25) + f * f * .11; if (v > 9) continue; prick(p[0] + Math.sin(T * 1.7 + i) * .05 + Math.sin(f * 1.3 + i) * .16 * Math.min(1, f) + f * f * .02, p[1] + Math.sin(T * 5 + i * 2) * .035 + v, p[2], k * .85, k * 1.1, Math.sin(T * 2 + i) * .16, 3, 0, C[i % 5], 1); } },
    ljus: (T, u) => { for (let i = 0; i < 520; i++) { const t = sl(i, 1), p = ytan(sl(i), t, .22), f = .62 + .38 * Math.sin(T * (1.5 + sl(i, 2) * 3) + i), k = (.1 + sl(i, 3) * .1) * (.8 + f * .3); prick(p[0] + Math.sin(T * 1.6 + t * 2.4) * .13, p[1] + Math.abs(Math.cos(T * 1.6 + t * 2.4)) * .05, p[2], k, k, 0, 1, 0, i % 9 ? [.72, .86, 1] : [1, .86, .55], u * f * kl_(u * 2.2 - sl(i, 5) * 1.2)); } },
    beng: (T, u) => { for (let i = 0; i < 15; i++) { const p = ytan((i + .5 + (sl(i) - .5) * .5) / 15, .1 + (i * 7 % 5) * .17, .35); bengal(p[0], p[1], p[2], i, T, kl_(u * 2.4 - sl(i, 8) * 1.3)); } },
    rok: (T, u, a, b) => { const m = hex(a), l = hex(b), d = Math.max(...m) < .25 ? [.12, .13, .15] : m; for (let i = 0; i < 10; i++) { const p = ytan((i + .5) / 10, .12 + (i % 3) * .22, .2); rökare(p[0], p[1], p[2], i, T, u, i < 5 ? d : l.map(v => v * .94), 1.05); } },
    papp: (T, u, a, b, g) => { papper(620, T, u, [b, b, a, g, '#ffffff'].map(hex), 1.1); for (let i = 0; i < 26; i++) { const n = T * .3 + sl(i), q = br(n), j = i + Math.floor(n) * 31, p = ytan(sl(j), .2 + sl(j, 1) * .6, .2), e = kl_(q * 1.7), x0 = p[0], y0 = p[1], z0 = p[2]; for (let k = 0; k < 9; k++) { const s = Math.max(0, e - k * .035), x = x0 + (sl(j, 2) - .5) * 2.4 * s + Math.sin(k * .9 + T * 5) * .035, y = y0 + 2.6 * s - 3.6 * s * s + (q > .6 ? -(q - .6) * .8 : 0), z = z0 + 2.1 * s; prick(x, y, z, .035, .085, Math.atan2(2.6 - 7.2 * s, (sl(j, 2) - .5) * 2.4) + 1.57, 2, 0, i % 4 ? [1, 1, 1] : hex(g), u * kl_((1 - q) * 5)); } } },
    guld: (T, u, a, b) => papper(420, T, u, ['#ffe27a', '#f4c21a', '#fff6d0', '#d9a514', b].map(hex)),
    europa: (T, u) => { for (let i = 0; i < 70; i++) { const p = ytan(sl(i), sl(i, 1), .3), f = Math.max(0, Math.sin(T * (1 + sl(i, 2) * 2) + i * 3)); prick(p[0], p[1], p[2], .16 * f, .16 * f, 0, 1, 0, [.8, .9, 1], u * f); } },
    hem: (T, u) => papper(130, T, u, ['#f4c21a', '#ffe27a', '#ffffff'].map(hex), .8),
    avsked: (T, u, a, b) => papper(110, T, u, [a, b].map(hex), .7),
    leg: (T, u) => { for (const i of [0, 1, 2, 3]) { const p = ytan([.02, .06, .94, .98][i], .3 + i % 2 * .4, .3); bengal(p[0], p[1], p[2], i, T, u, [1, .6, .2]); } },
    derby: (T, u, a, b) => { for (let i = 0; i < 6; i++) { const p = ytan([.03, .1, .17, .83, .9, .97][i], .75 + i % 2 * .16, .35); bengal(p[0], p[1], p[2], i, T, u); } }
  };
  const Q = {
    ljusnat: { beng: [.80, .60, .64], eldvagg: [.86, .56, .56], ljus: [.62, .66, .86], norr: [.60, .68, .88], europa: [.80, .84, 1.02], kaos: [1.05, .92, .9] },
    // Flaggor, eld, rök och halsdukar hålls av dem som står på marken när det inte finns någon läktare
    mark: i => ['flagg', 'stor', 'ball', 'ljus', 'beng', 'rok', 'papp', 'kaos', 'hals', 'norr', 'eldvagg', 'hav'].some(k => TI[k] === i),
    // Rita om till en ny duk. y: läktarens mått { W, H, co, si, y0, z0 }
    matt(y) { Y_ = y; }, yta: ytan,
    // Varje duk får ett nummer. Nummer 0 är huvudtifot. vepa: text på räcket längst fram
    // y.stor: jätteduk ritad i läktarens egna mått. res: urklippt figur som reses på linor
    satt(i, o, y, vepa, res) { const k = vepa ? 'vepa' : Object.keys(TI).find(n => TI[n] === i), m = vepa ? 0 : TLIV.S[k] ?? 0, L_ = { ...y, k, m, a: o.a, b: o.b, g: o.g, d: 0, t: 0, tx: null, A: vepa || res ? .05 : m === 7 ? .04 : [TI.riddar, TI.kapten, TI.landm].includes(i) ? .05 : y.stor ? .17 : .23, res: !!res }; if (!alla.length) { L = L_; Y_ = y; } if (m >= 0) { const c = vepa ? TIFO.vepa(i, o, vepa) : res ? TIFO.res(i, o) : y.stor ? TIFO.stor(i, o, 1200, Math.round(1200 * y.H / y.W)) : m === 8 ? TIFO.tre(o) : TIFO.duk(i, o), tx = L_.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v); const r = TLIV.RU[k]; L_.R = r ? TIFO.del(r) : [2, 2, 2, 2]; } return alla.push(L_) - 1; },
    // Hur mycket av varje duk som är uppe just nu
    visa(D, dt) { alla.forEach((f, i) => { const d = D[i] || 0; f.t = d > .01 ? f.t + dt : 0; f.d = d; }); }, antal: () => alla.length,
    bort() { for (const f of alla) if (f.tx) gl.deleteTexture(f.tx); alla = []; L = null; }, finns: () => !!L, sort: () => L?.k,
    tom() { nf = np = 0; }, flagga, bengal, fx: (k, T, u, a, b, g) => Y_ && FX_[k](T, u, a, b, g), remsa: (x, y, z, w, h, r, c, a) => prick(x, y, z, w, h, r, 2, 0, c, a), sken: (x, y, z, s, c, a) => prick(x, y, z, s, s, 0, 1, 0, c, a), ballong: (x, y, z, k, c, r) => prick(x, y, z, k * .85, k * 1.1, r, 3, 0, c, 1), lapp: (x, y, z, w, h, r, c, a) => prick(x, y, z, w, h * Math.abs(Math.cos(r)) + .01, r * .4, 2, 0, c, a),
    // Räkna fram bilden för tiden T. d: hur mycket av tifot som är framme
    steg(T) { for (const f of alla) { f.T = T; if (f.d > .01 && !f.res) FX_[f.k]?.(T, f.d, f.a, f.b, f.g); } },
    rita(T) {
      const vis = alla.filter(f => f.tx && f.d > .01); if (!nf && !np && !vis.length) return; const V = E.VP, no = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, X = no([V[0], V[4], V[8]]), Y = no([V[1], V[5], V[9]]), Z = no(E.eye.map((v, i) => v - [0, 2, -8][i]));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const L of vis) { const u = tyg.u, tx = L.tx; gl.useProgram(tyg.p); gl.uniformMatrix4fv(u.VP, false, V); gl.uniform1f(u.T, L.T); gl.uniform1f(u.M, L.m); gl.uniform1f(u.A, L.A); if (u.S) gl.uniform1f(u.S, L.t / 2.4); const re = L.res ? 1 - (1 - L.d) ** 3 : 1; gl.uniform1f(u.d, L.res ? 1 : L.d); gl.uniform4f(u.G, L.W, L.H, L.co, L.si); gl.uniform4f(u.H, L.y0 - (1 - re) * L.H * L.si, L.z0, 0, 0); gl.uniform4fv(u.R, L.R); gl.uniform3fv(u.a, hex(L.a)); gl.uniform3fv(u.b, hex(L.b)); gl.uniform3fv(u.tint, E.tint); gl.uniform1i(u.B, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.bindVertexArray(vT.a); gl.drawArrays(gl.TRIANGLES, 0, vT.n); }
      const inst = (p, v, n) => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.VP, false, V); gl.uniform3fv(p.u.X, X); gl.uniform3fv(p.u.Y, Y); if (p.u.Z) gl.uniform3fv(p.u.Z, Z); if (p.u.T) gl.uniform1f(p.u.T, Q.T || 0); gl.uniform3fv(p.u.tint, E.tint); gl.bindVertexArray(v.a); gl.bindBuffer(gl.ARRAY_BUFFER, v.i); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v.d.subarray(0, n * 12)); gl.drawArraysInstanced(gl.TRIANGLES, 0, v.n, n); };
      if (nf) inst(fla, vF, nf); if (np) { gl.depthMask(false); inst(pkt, vP, np); gl.depthMask(true); }
      gl.bindVertexArray(null); gl.disable(gl.BLEND);
    }
  };
  E.efter.push(Q.rita); return Q;
}
