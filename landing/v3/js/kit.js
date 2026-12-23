// Детали 3D-мира: загрузка лепки, материалы, телефон, карточки приложения
import * as T from '../vendor/three.module.min.js';
export { T };
export const C = { bg: 0x19252a, deep: 0x10191d, lime: 0xb8e026, text: 0xf2f6f8, mute: 0x82979f };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = t => t * t * t * (t * (6 * t - 15) + 10);          // мягкий вход и выход
export const out = t => 1 - (1 - t) ** 4;
export const inn = t => t * t * t;
export const es = (p, a, b) => ease(seg(p, a, b));
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

// ---------- картинки и видео ----------
const texCache = new Map(); let maxAniso = 4, renderer = null;
export const setRenderer = r => { renderer = r; maxAniso = Math.min(8, r.capabilities.getMaxAnisotropy()); };
let sl; const slate = () => { if (!sl) { sl = document.createElement('canvas'); sl.width = sl.height = 4; const x = sl.getContext('2d'); x.fillStyle = '#1b282e'; x.fillRect(0, 0, 4, 4); } return sl; };
export function tex(name) {   // цвета экрана показываем как есть, без пересчёта света
  if (texCache.has(name)) return texCache.get(name);
  const t = new T.Texture(); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = maxAniso; t.userData = { ready: false };
  t.image = slate(); t.needsUpdate = true;   // пока картинка едет — спокойный графит, а не чёрная дыра
  t.promise = (async () => { const im = new Image(); im.src = 'img/' + name + '.webp'; await im.decode(); t.dispose(); t.image = im; t.needsUpdate = true; t.userData.ready = true; if (renderer) renderer.initTexture(t); })().catch(e => console.warn('нет картинки', name, e));
  texCache.set(name, t); return t;
}
const vids = new Map();
export function video(name) {   // запись настоящего приложения; играет, только пока её видно
  if (vids.has(name)) return vids.get(name);
  const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  for (const [e, m] of [['mp4', 'video/mp4'], ['webm', 'video/webm']]) { const s = document.createElement('source'); s.src = `vid/${name}.${e}`; s.type = m; v.append(s); }
  const t = new T.VideoTexture(v); t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.anisotropy = 1;
  const o = { v, t, name, want: false, got: false, get ready() { return this.got && v.readyState >= 2; }, play(from) { if (from != null && !o.want) try { v.currentTime = from; } catch (_) {} o.want = true; o.seen = performance.now(); if (v.paused) v.play().catch(() => {}); } };
  if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => { o.got = true; }); else v.addEventListener('timeupdate', () => { o.got = true; });   // первый кадр уже нарисован
  vids.set(name, o); v.load(); return o;
}
export function restVideos() { const n = performance.now(); for (const o of vids.values()) if (o.want && n - o.seen > 250) { o.want = false; o.v.pause(); } }

// ---------- лепка ----------
export async function loadBin(url) {
  const raw = atob((await (await fetch(url)).json()).b), u8 = Uint8Array.from(raw, c => c.charCodeAt(0)), b = u8.buffer, n = new Uint32Array(b, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, R = {};
  for (const k in head) {
    const h = head[k], g = new T.BufferGeometry(), at = (A, [off, len], s, norm) => new T.BufferAttribute(new A(b, o + off, len), s, norm);
    g.setAttribute('position', at(Uint16Array, h.p, 4, true)); g.setAttribute('normal', at(Int8Array, h.n, 4, true)); g.setAttribute('color', at(Uint8Array, h.c, 4, true));
    g.setIndex(at(h.i32 ? Uint32Array : Uint16Array, h.i, 1)); g.userData = { lo: h.lo, s: h.s };
    g.boundingSphere = new T.Sphere(new T.Vector3(.5, .5, .5), 1); R[k] = g;
  }
  return R;
}
// матовая «глина»: цвет и тень в углах — из вершин, свет от экрана в руках считается прямо здесь
export function clay(o = {}) {
  const m = new T.MeshStandardMaterial({ roughness: .82, metalness: 0, vertexColors: true, envMapIntensity: .55, ...o });
  m.userData.u = { uGlow: { value: new T.Vector3() }, uGlowC: { value: new T.Color(0, 0, 0) }, uRim: { value: new T.Color(.32, .42, .47) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNw;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz; vNw=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vNw; uniform vec3 uGlow,uGlowC,uRim;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=pow(vColor.rgb,vec3(2.2)); float cAO=vColor.a;')
      .replace('#include <opaque_fragment>', `vec3 nn=normalize(vNw); vec3 L=uGlow-vW; float ld=length(L); L/=ld;
        float ndv=clamp(dot(nn,normalize(cameraPosition-vW)),0.,1.);
        outgoingLight*=mix(.25,1.,cAO); outgoingLight+=diffuseColor.rgb*uGlowC*max(dot(nn,L)*.8+.2,0.)*cAO/(1.+ld*ld*.22);
        outgoingLight+=uRim*pow(1.-ndv,3.)*(nn.y*.5+.6)*cAO*(.25+diffuseColor.rgb);
        diffuseColor.a=opacity;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'clay2'; return m;
}
export function lump(g, mat) {   // сетка в своих размерах
  const h = new T.Group(), m = new T.Mesh(g, mat); m.scale.setScalar(g.userData.s); m.position.fromArray(g.userData.lo); m.castShadow = m.receiveShadow = true; h.add(m); h.mesh = m; return h;
}

// ---------- плоские детали со скруглением ----------
export function rr(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2, k = r * .55228 * .86, e = r * 1.12;   // чуть «суперэллипс», как у настоящих телефонов
  s.moveTo(x + e, y); s.lineTo(x + w - e, y); s.bezierCurveTo(x + w - e + k, y, x + w, y + e - k, x + w, y + e); s.lineTo(x + w, y + h - e); s.bezierCurveTo(x + w, y + h - e + k, x + w - e + k, y + h, x + w - e, y + h);
  s.lineTo(x + e, y + h); s.bezierCurveTo(x + e - k, y + h, x, y + h - e + k, x, y + h - e); s.lineTo(x, y + e); s.bezierCurveTo(x, y + e - k, x + e - k, y, x + e, y); return s;
}
export function flat(w, h, r) { const g = new T.ShapeGeometry(rr(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
export function slab(w, h, r, d, b = .06, seg = 4) { const g = new T.ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, Math.max(.02, r - b)), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: seg, curveSegments: 10 }); g.translate(0, 0, -d / 2 + b); return g; }

const SCREEN_VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const SCREEN_FS = `precision highp float; varying vec2 vUv; uniform sampler2D A,B; uniform float mixT,dim,time,portal,alpha,gridN,fit; uniform vec2 aspect,org,uvA; uniform vec3 fog;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){ vec2 uv=vUv; vec3 add=vec3(0.);
  if(portal>0.){ vec2 q=(uv-.5)*aspect; float r=length(q); float w=sin(r*3.4-time*5.)*exp(-r*.55)*.012*portal; uv+=normalize(q+1e-4)*w/aspect*3.; 
    float ring=0.; for(int i=0;i<3;i++){float f=fract(time*.33+float(i)/3.); float R=(1.-f)*4.6; ring+=smoothstep(.16,0.,abs(r-R))*f*(1.-f)*3.2;} add+=vec3(.72,.88,.15)*ring*.42*portal; add+=vec3(.72,.88,.15)*exp(-r*r*.9)*.55*portal; }
  vec4 a=texture2D(A,uv*vec2(1.,uvA.x)+vec2(0.,uvA.y)); vec3 c=a.rgb;
  if(mixT>0.){ vec2 n=vec2(gridN,floor(gridN*aspect.y/aspect.x+.5)); vec2 cell=floor(vUv*n); float d=length((cell/n-org)*aspect)/length(aspect); float t=smoothstep(0.,.16,mixT*1.32-d-h(cell)*.13); vec3 b=texture2D(B,uv).rgb;
    c=mix(c,b,step(.5,t)); float e=t*(1.-t)*4.; c=mix(c,vec3(.72,.88,.15),e*.75); }
  gl_FragColor=vec4(mix(fog,c*dim+add,alpha),1.); }`;
let blank;
export function screenMat(a, w, h) {
  blank ||= new T.DataTexture(new Uint8Array([16, 25, 29, 255]), 1, 1); blank.needsUpdate = true;
  return new T.ShaderMaterial({ vertexShader: SCREEN_VS, fragmentShader: SCREEN_FS, toneMapped: false, uniforms: { A: { value: a || blank }, B: { value: blank }, mixT: { value: 0 }, dim: { value: 1 }, time: { value: 0 }, portal: { value: 0 }, alpha: { value: 1 }, gridN: { value: 9 }, fit: { value: 1 }, uvA: { value: new T.Vector2(1, 0) }, aspect: { value: new T.Vector2(w, h) }, org: { value: new T.Vector2(.5, .3) }, fog: { value: new T.Color(0x10191d).convertLinearToSRGB() } } });
}
export const PW = 3.9, PH = 8.44;
let phoneParts;
export function phone(a) {
  const g = new T.Group();
  phoneParts ||= {
    body: slab(PW + .34, PH + .34, .72, .46, .1, 6), rim: slab(PW + .2, PH + .2, .66, .475, .02, 2), scr: flat(PW, PH, .56), isl: flat(1.24, .36, .18), btn: slab(.09, .95, .04, .15, .03, 2), glass: flat(PW + .18, PH + .18, .64),
    back: flat(PW + .1, PH + .1, .6), cam: slab(1.75, 1.75, .5, .2, .06, 4), lens: new T.CylinderGeometry(.36, .36, .1, 32),
    metal: new T.MeshStandardMaterial({ color: 0xaeb8bd, metalness: 1, roughness: .24, envMapIntensity: 1.35 }), black: new T.MeshStandardMaterial({ color: 0x05080a, roughness: .35, metalness: .2 }),
    backM: new T.MeshStandardMaterial({ color: 0x22323a, roughness: .42, metalness: .35 }), camM: new T.MeshStandardMaterial({ color: 0x1b282e, roughness: .3, metalness: .5 }), lensM: new T.MeshPhysicalMaterial({ color: 0x06090b, roughness: .08, metalness: .4, clearcoat: 1 }),
    islM: new T.MeshBasicMaterial({ color: 0x000000 }), glassM: new T.MeshPhysicalMaterial({ color: 0x000000, roughness: .06, metalness: 0, transparent: true, opacity: .07, envMapIntensity: 2.2, blending: T.AdditiveBlending, depthWrite: false })
  };
  const P = phoneParts, M = (geo, mat, z = 0, x = 0, y = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const body = M(P.body, P.metal); body.castShadow = body.receiveShadow = true; M(P.rim, P.black);
  const mat = screenMat(a, PW, PH), scr = M(P.scr, mat, .245); M(P.isl, P.islM, .25, 0, PH / 2 - .37); const gl = M(P.glass, P.glassM, .256); gl.renderOrder = 3;
  for (const [x, y, k] of [[1, 1.3, 1.35], [-1, 1.95, .55], [-1, 1.0, .8], [-1, .0, .8]]) { const b = M(P.btn, P.metal, 0, x * (PW / 2 + .19), y); b.scale.y = k; }
  const bk = M(P.back, P.backM, -.243); bk.rotation.y = Math.PI; const cm = M(P.cam, P.camM, -.3, .92, 3.1); for (const [x, y] of [[-.4, .4], [.4, .4], [-.4, -.4]]) { const l = M(P.lens, P.lensM, -.42, .92 + x, 3.1 + y); l.rotation.x = Math.PI / 2; }
  const lg = new T.Mesh(new T.PlaneGeometry(1.9, 1.9 * 212 / 800), new T.MeshBasicMaterial({ map: tex('logo'), transparent: true, opacity: .55 })); lg.position.set(0, -.2, -.247); lg.rotation.y = Math.PI; g.add(lg);
  g.scr = scr; g.mat = mat; g.u = mat.uniforms; g.show = (t, r = 1, o = 0) => { mat.uniforms.A.value = t; mat.uniforms.uvA.value.set(r, o); }; return g;
}
const edgeM = {}; const edge = (c = 0x22323a, met = .1) => edgeM[c + '_' + met] ||= new T.MeshStandardMaterial({ color: c, roughness: .5, metalness: met });
export function device(name, w, h, o = {}) {   // планшет, телефон или окно с любой картинкой
  const g = new T.Group(), b = o.bez ?? .12, body = new T.Mesh(slab(w + 2 * b, h + 2 * b, (o.r ?? .22) + b, o.d ?? .16, Math.min(.05, (o.d ?? .16) / 3), 3), edge(o.c, o.met)); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const m = screenMat(typeof name === 'string' ? tex(name) : name, w, h), s = new T.Mesh(flat(w, h, o.r ?? .22), m); s.position.z = (o.d ?? .16) / 2 + .006; g.add(s); g.mat = m; g.u = m.uniforms; g.body = body; g.w = w; g.h = h; return g;
}
export const card = (name, w, ratio, o = {}) => device(name, w, w * ratio, { bez: .035, r: .2, d: .1, c: 0x3a4d55, ...o });

// ---------- поверхности с фирменной сеткой ----------
function gridTex(cell = 256, a = .2, bg = '#1d2a30') {
  const c = document.createElement('canvas'); c.width = c.height = cell * 2; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, cell * 2, cell * 2); x.strokeStyle = `rgba(145,168,179,${a})`; x.lineWidth = 1.6;
  for (let i = 0; i < 2; i++) { x.beginPath(); x.moveTo(i * cell + cell / 2, 0); x.lineTo(i * cell + cell / 2, cell * 2); x.moveTo(0, i * cell + cell / 2); x.lineTo(cell * 2, i * cell + cell / 2); x.stroke(); }
  x.strokeStyle = `rgba(200,216,224,${a * 2.2})`; x.lineWidth = 2; const p = (u, v, r) => { x.beginPath(); x.moveTo(u - r, v); x.lineTo(u + r, v); x.moveTo(u, v - r); x.lineTo(u, v + r); x.stroke(); }; p(cell / 2, cell / 2, 13);
  x.fillStyle = 'rgba(184,224,38,.55)'; x.fillRect(cell * 1.5 - 4, cell * 1.5 - 4, 8, 8);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = maxAniso; return t;
}
export function gridPlane(w, h, cell = 1.6, a = .2, bg) {
  const t = gridTex(256, a, bg); t.repeat.set(w / cell / 2, h / cell / 2); t.offset.set(-(w / cell / 4) % 1, -(h / cell / 4) % 1);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .92, metalness: 0, envMapIntensity: .35 })); m.receiveShadow = true; return m;
}
export function studioEnv(r) {   // отражения: тёмная студия с мягкими световыми панелями
  const s = new T.Scene(), box = (w, h, d, x, y, z, c, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color(0x0d1518); box(9, 4, .1, -6, 7, 5, 0xeaf4f8, 7); box(2, 10, .1, 9, 1, 3, 0xcfe4ee, 5); box(1.2, 9, .1, -9, 0, -2, 0xb8e026, 3.2); box(12, 2, .1, 0, -8, 4, 0x5f7a86, 1.2); box(10, 5, .1, 2, 5, -9, 0x7fa0ae, 1.4);
  const p = new T.PMREMGenerator(r), e = p.fromScene(s, .035).texture; p.dispose(); return e;
}
