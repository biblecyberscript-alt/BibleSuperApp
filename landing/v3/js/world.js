// Один холст на всю страницу: выбирает сцену по прокрутке, двигает камеру и свет
import { T, C, clamp, lerp, damp, ease, setRenderer, studioEnv, loadBin, restVideos, tex } from './kit.js';
import * as Acts from './acts.js';
const canvas = document.getElementById('gl'), Q = new URLSearchParams(location.search), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const F = 28, secs = [...document.querySelectorAll('[data-act]')].map(el => ({ el, name: el.dataset.act, top: 0, h: 1 }));
let r; try { r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.add('nogl'); }
export function start() {
  if (!r) return;
  setRenderer(r); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.04; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.autoClear = true;
  const scene = new T.Scene(); scene.background = new T.Color(C.bg); scene.fog = new T.Fog(C.bg, 60, 130); scene.environment = studioEnv(r);
  const sun = new T.DirectionalLight(0xfff3e2, 2.4); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target, new T.HemisphereLight(0xa9c6d4, 0x0e1619, .55));
  const cam = new T.PerspectiveCamera(F, 1, .1, 220), look = new T.Vector3(), A = {}, acts = {}, k = { t: 0, dt: .016, asp: 1, mx: 0, my: 0, px: 0, py: 0, cam, mouse: !touch, idle: 9 };
  // переход «сборка по сетке»: клетки закрывают кадр и открывают следующую сцену
  const ws = new T.Scene(), wc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), wm = new T.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { k: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u; uniform float k,a; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} void main(){ vec2 n=a>1.?vec2(floor(9.*a),9.):vec2(7.,floor(7./a)); vec2 c=floor(u*n),f=fract(u*n)-.5; float d=length((c+.5)/n-.5)*.9; float t=clamp((k*1.75-d-h(c)*.22)*3.2,0.,1.); float s=t*.52; float in_=step(max(abs(f.x),abs(f.y)),s); float e=in_*step(s-.05,max(abs(f.x),abs(f.y)))*(1.-smoothstep(.86,1.,t)); gl_FragColor=vec4(mix(vec3(.063,.098,.114),vec3(.72,.88,.15),e),in_); }' }); ws.add(new T.Mesh(new T.PlaneGeometry(2, 2), wm));
  let W = 1, H = 1, dpr = 1, vis = null, frameN = 0, slow = 0; const cap = Q.get('dpr') ? +Q.get('dpr') : Math.min(devicePixelRatio || 1, touch ? 1.75 : 2); dpr = cap;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; r.setPixelRatio(dpr); r.setSize(W, H, false); k.asp = W / H; k.H = H; cam.aspect = k.asp; const y = scrollY; for (const s of secs) { const b = s.el.getBoundingClientRect(); s.top = b.top + y; s.h = b.height; } };
  const get = n => { if (acts[n]) return acts[n]; const need = { kids: 'people', final: 'people', desk: 'people', make: 'props', keys: 'props' }[n]; if (need && !A[need] || n === 'desk' && !A.props || n === 'hero' && !A.letters) return null; const a = n === 'final' ? Acts.kids(A, true) : Acts[n](A); a.root.visible = false; scene.add(a.root); return acts[n] = a; };
  addEventListener('resize', size); new ResizeObserver(size).observe(document.body);
  addEventListener('pointermove', e => { k.px = e.clientX / W * 2 - 1; k.py = 1 - e.clientY / H * 2; k.idle = 0; k.mouse = e.pointerType !== 'touch' || true; }, { passive: true }); addEventListener('touchmove', e => { const q = e.touches[0]; k.px = q.clientX / W * 2 - 1; k.py = 1 - q.clientY / H * 2; k.idle = 0; k.mouse = true; }, { passive: true });
  let sy = scrollY; const v = new T.Vector3();
  const frame = (dt, still) => {
    k.dt = dt; if (!CALM) k.t += dt; k.idle += dt; sy = still || CALM ? scrollY : damp(sy, scrollY, 9, dt); if (Math.abs(sy - scrollY) > H * 2.5) sy = scrollY;
    k.mx = damp(k.mx, touch || CALM ? 0 : k.px, 3, dt); k.my = damp(k.my, touch || CALM ? 0 : k.py, 3, dt);
    const mid = sy + H / 2; let s = null; for (const q of secs) if (mid >= q.top && mid < q.top + q.h) s = q; if (!s) for (const q of secs) if (sy < q.top + q.h && sy + H > q.top) s = q;   // край сцены виден из-под соседнего блока
    canvas.style.visibility = s ? 'visible' : 'hidden'; if (!s) { restVideos(); return; }
    const a = get(s.name); if (!a) return; const p = clamp((mid - s.top) / s.h);
    for (const n in acts) acts[n].root.visible = acts[n] === a;
    const c = a.update(p, k); s.el.dataset.on = a.active ?? '';
    cam.position.fromArray(c.p); cam.up.fromArray(c.up || [0, 1, 0]); if (c.up) cam.up.normalize(); look.fromArray(c.l); cam.lookAt(look); if (c.roll) cam.rotateZ(c.roll); cam.near = c.near || .1; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -(c.sx || 0); cam.projectionMatrix.elements[9] = -(c.sy || 0); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    const L = a.light, sh = sun.shadow.camera; sun.target.position.fromArray(L.t); sun.position.fromArray(L.p).add(v.fromArray(L.follow ? L.t : [0, 0, 0])); sun.intensity = L.i; sun.shadow.radius = L.r; if (sh.right !== L.box) { sh.left = sh.bottom = -L.box; sh.right = sh.top = L.box; sh.near = 1; sh.far = 70; sh.updateProjectionMatrix(); }
    r.autoClear = true; r.render(scene, cam);
    // стыки, которые закрывает сетка
    const i = secs.indexOf(s), wa = s.el.dataset.wipeIn != null ? 1 - clamp(p * s.h / (H * .42)) : 0, wb = s.el.dataset.wipeOut != null ? 1 - clamp((1 - p) * s.h / (H * .42)) : 0, w = Math.max(wa, wb); if (w > .002) { wm.uniforms.k.value = w; wm.uniforms.a.value = k.asp; r.autoClear = false; r.render(ws, wc); }
    restVideos();
  };
  let last = 0; const loop = n => { requestAnimationFrame(loop); const raw = (n - last) / 1000; last = n; if (document.hidden) return; frame(Math.min(raw, .05));
    if (frameN++ > 40 && raw < .5) { slow = lerp(slow, raw, .05); if (slow > .027 && dpr > .9 && !Q.get('dpr')) { dpr = Math.max(.9, dpr * .85); slow = .018; size(); } } };   // слабой видеокарте — меньше пикселей
  (async () => {
    A.letters = await (await fetch('geo/letters.json')).json(); size(); get('hero'); await Promise.race([Promise.all(['v-styles', 'w-links', 'w-john', 'w-samaria', 'w-chron', 'logo'].map(n => tex(n).promise)), new Promise(f => setTimeout(f, 4000))]); document.documentElement.classList.add('gl');
    if (Q.has('shot')) { window.__frame = (t, n = 1, d = .016) => { size(); k.t = t; k.idle = 9; for (let i = 0; i < n; i++) frame(i === n - 1 ? d : .016, true); }; window.__k = k; window.__info = r.info; window.__acts = acts; window.__get = get; } else requestAnimationFrame(n => { last = n; loop(n); });
    for (const n of 's-text g-game g-social g-comic g-music g-video g-d0 g-d1 g-d2 g-d3 g-d4 g-d5 g-d6 g-d7 g-d8 g-d9 s-home icons g-studio v-install v-viewer'.split(' ')) tex(n);   // экраны следующих сцен — заранее
    [A.people, A.props] = await Promise.all([loadBin('geo/people.json'), loadBin('geo/props.json')]);
    const idle = f => (window.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 1500 }); const q = ['kids', 'desk', 'solve', 'make', 'formats', 'ideas', 'mission', 'keys', 'final']; const next = () => { const n = q.shift(); if (!n) { window.__ready = 1; return; } const a = get(n); a.root.visible = true; r.compileAsync ? r.compileAsync(a.root, cam, scene).catch(() => {}).then(() => idle(next)) : idle(next); }; if (Q.has('shot')) window.__ready = 1; else idle(next);
  })();
}
