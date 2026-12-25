// 3D-сцена лендинга: стол, телефон, иконки, окна, глобус, ключи и «линзы» (чертёж, рентген, ночь, тепловизор).
// Камера всегда смотрит прямо, а стол поворачивается (tilt): 0 — вид сверху, ~1.35 — вид сбоку.
import * as THREE from '../lib/three.module.min.js';
import { ICONS } from './icons.js';

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
const PW = 1.56, PH = 3.24, PT = 0.15, SW = 1.45, SH = 3.13;
const COLS = 5, ROWS = 10;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tick = () => new Promise(r => setTimeout(r)); // короткая пауза: браузер успевает нарисовать страницу и ответить на прокрутку
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rrect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function flat(w, h, r) { // плоскость со скруглением и правильной развёрткой текстуры
  const g = new THREE.ShapeGeometry(rrect(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g;
}
function slab(w, h, d, r, b = .02, q = 10) {
  const g = new THREE.ExtrudeGeometry(rrect(w - b * 2, h - b * 2, r), { depth: Math.max(d - b * 2, .001), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: q > 10 ? 6 : 3, curveSegments: q });
  g.translate(0, 0, -d / 2 + b); return g;
}

export async function createScene(el, { mobile, still, force }) {
  // failIfMajorPerformanceCaveat: без настоящей видеокарты сцена не создаётся, страница остаётся на готовых кадрах
  const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force });
  renderer.debug.checkShaderErrors = false;
  const gl = renderer.getContext(), inf = gl.getExtension('WEBGL_debug_renderer_info'), gpu = inf ? String(gl.getParameter(inf.UNMASKED_RENDERER_WEBGL)) : '';
  if (!force && /swiftshader|llvmpipe|software|basic render/i.test(gpu)) { renderer.dispose(); throw new Error('нет видеокарты: ' + gpu); }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);

  // Мягкий студийный свет для отражений
  {
    const s = new THREE.Scene(), box = (c, i, x, y, z, w, h) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
    };
    s.background = new THREE.Color(0x0b1012);
    box('#fff2dc', 7, -5, 4, 4, 3, 5); box('#dfeec0', 4, 6, 1, 2, 1.2, 6); box('#9fc9c4', 2.4, 0, -6, 3, 8, 1.5); box('#ffffff', 5, 1, 6, 1, 6, 2);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, .03).texture; scene.environmentIntensity = .55;
  }

  const loader = new THREE.TextureLoader(), cache = {};
  const load = n => cache[n] ||= new Promise(r => loader.load('img/' + n + '.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const ok = () => r(t); t.image.decode ? t.image.decode().then(ok, ok) : ok(); }, 0, () => r(null)));
  const img = n => load(n).then(t => t && t.image);

  // ---------- Стол ----------
  const desk = new THREE.Group(), rig = new THREE.Group(); scene.add(desk, rig);
  const dimmed = []; // материалы, которые гаснут вместе со столом
  const std = o => { const m = new THREE.MeshStandardMaterial({ roughness: .7, metalness: 0, ...o }); m.userData.c = m.color.clone(); dimmed.push(m); return m; };
  const add = (g, m, p = [0, 0, 0], r = [0, 0, 0], par = desk) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; par.add(o); return o; };

  const wood = tex(canvas(2048, 2048, (c, w, h) => {
    c.fillStyle = '#5b4030'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const y = rnd() * h, a = rnd(), l = 200 + rnd() * 1800, x = rnd() * w - 300;
      c.strokeStyle = a < .55 ? `rgba(28,16,10,${.05 + rnd() * .22})` : `rgba(168,118,80,${.03 + rnd() * .15})`;
      c.lineWidth = .6 + rnd() * 3; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * .3, y + rnd() * 16 - 8, x + l * .6, y + rnd() * 16 - 8, x + l, y + rnd() * 10 - 5); c.stroke();
    }
    for (let i = 1; i < 3; i++) { c.fillStyle = 'rgba(10,5,3,.75)'; c.fillRect(0, h * i / 3, w, 4); }
  }));
  add(new THREE.PlaneGeometry(26, 18), std({ map: wood, roughness: .58 }), [0, 0, 0]);
  await tick();
  const MW = 7.2, MH = 5.4;
  const matTex = tex(canvas(2048, 1536, (c, w, h) => {
    c.fillStyle = '#24473a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},.035)`; c.fillRect(rnd() * w, rnd() * h, 2, 2); }
    const m = 84, st = (w - m * 2) / 28;
    c.font = '500 21px Mono, monospace'; c.textAlign = 'center';
    for (let i = 0; i <= 28; i++) {
      const x = m + i * st; c.strokeStyle = `rgba(214,236,196,${i % 4 ? .2 : .62})`; c.lineWidth = i % 4 ? 1.5 : 3;
      c.beginPath(); c.moveTo(x, m); c.lineTo(x, h - m); c.stroke(); c.fillStyle = 'rgba(214,236,196,.7)'; c.fillText(i * 10, x, h - m + 38);
      const y = h - m - i * st; if (y < m) continue;
      c.beginPath(); c.moveTo(m, y); c.lineTo(w - m, y); c.stroke(); c.save(); c.translate(m - 22, y); c.rotate(-Math.PI / 2); c.fillText(i * 10, 0, 0); c.restore();
    }
  }));
  const mat = new THREE.Group(); mat.position.set(1.1, .1, 0); mat.rotation.z = .055; desk.add(mat);
  add(slab(MW, MH, .05, .16, .012), std({ color: 0x1b372c, roughness: .85 }), [0, 0, .025], [0, 0, 0], mat);
  add(flat(MW - .02, MH - .02, .16), std({ map: matTex, roughness: .82 }), [0, 0, .0515], [0, 0, 0], mat).castShadow = false;

  await tick();
  // Карманная Библия
  const bible = new THREE.Group(); desk.add(bible);
  {
    const leather = std({ color: 0x2a1512, roughness: .55 }), w = 1.05, h = 1.5, d = .3;
    const cover = tex(canvas(512, 730, (c, W, H) => {
      c.fillStyle = '#3a1a15'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '255,190,150' : '0,0,0'},.06)`; c.beginPath(); c.arc(rnd() * W, rnd() * H, 1 + rnd() * 3, 0, 7); c.fill(); }
      c.strokeStyle = '#d9b26a'; c.lineWidth = 4; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 1.5; c.strokeRect(46, 46, W - 92, H - 92);
      c.fillStyle = '#e6c27c'; c.textAlign = 'center'; c.font = '600 112px Georgia, serif'; c.fillText('Bible', W / 2, H * .47); c.fillRect(W / 2 - 50, H * .54, 100, 3);
    }));
    add(slab(w, h, .035, .05, .01), leather, [0, 0, .02], [0, 0, 0], bible); add(slab(w, h, .035, .05, .01), leather, [0, 0, d], [0, 0, 0], bible);
    add(flat(w - .02, h - .02, .05), std({ map: cover, roughness: .5 }), [0, 0, d + .0185], [0, 0, 0], bible);
    add(new THREE.BoxGeometry(w - .06, h - .1, d - .05), std({ color: 0xd8c49c, roughness: .9 }), [.015, 0, d / 2 + .01], [0, 0, 0], bible);
    add(new THREE.BoxGeometry(.04, h - .02, d), leather, [-w / 2 + .02, 0, d / 2 + .01], [0, 0, 0], bible);
    add(new THREE.BoxGeometry(.05, .4, .008), std({ color: 0xb8e026, roughness: .6 }), [.2, -h / 2 - .1, d * .55], [0, 0, 0], bible);
  }
  // Карандаш, ластик, скрепки
  const pencil = new THREE.Group(); desk.add(pencil);
  add(new THREE.CylinderGeometry(.055, .055, 2.1, 6), std({ color: 0xb8e026, roughness: .4 }), [0, 0, .06], [0, 0, 0], pencil);
  add(new THREE.CylinderGeometry(.055, .014, .2, 12), std({ color: 0xd9b48a }), [0, -1.15, .06], [0, 0, 0], pencil);
  add(new THREE.ConeGeometry(.018, .07, 10), std({ color: 0x222222 }), [0, -1.27, .06], [Math.PI, 0, 0], pencil);
  add(new THREE.CylinderGeometry(.057, .057, .16, 16), std({ color: 0xcfd6d8, metalness: .9, roughness: .3 }), [0, 1.1, .06], [0, 0, 0], pencil);
  const eraser = add(slab(.4, .62, .16, .06, .03), std({ color: 0xe9ece6, roughness: .9 }), [-3.4, -1.9, .09], [0, 0, .5]);
  {
    const pts = [[-.1, .3], [-.1, -.22], [0, -.32], [.1, -.22], [.1, .3], [0, .42], [-.15, .3], [-.15, -.28], [0, -.44], [.15, -.28], [.15, .16]].map(p => new V3(p[0], p[1], 0));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .35), 90, .013, 8), m = std({ color: 0xdfe5e8, metalness: 1, roughness: .25 });
    [[-3.55, .3, .5], [-3.05, .05, 1.5], [-3.95, -.1, -.6]].forEach(([x, y, r]) => add(g, m, [x, y, .02], [0, 0, r]).scale.setScalar(.58));
  }
  await tick();
  // Фотокарточки с элементами приложения
  const cards = [];
  await Promise.all([['c-guide', -1.5, .28, .13], ['c-ill', -1.38, -1.5, -.1], ['c-david', 2.02, 1.5, -.12], ['c-map', 2.1, -1.55, .09]].map(async ([n, x, y, r], i) => {
    const im = await img(n), c = canvas(560, 640, (k, w, h) => { k.fillStyle = '#f4f2ea'; k.fillRect(0, 0, w, h); if (im) k.drawImage(im, 26, 26, w - 52, w - 52); });
    const g = new THREE.PlaneGeometry(1.12, 1.28, 12, 12), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) p.setZ(k, .012 + .05 * Math.pow(Math.abs(p.getX(k) / .56), 2.4) * (i % 2 ? 1 : .6) + .02 * Math.max(0, p.getY(k)));
    g.computeVertexNormals();
    const m = add(g, std({ map: tex(c), roughness: .5, side: 2 }), [x, y, .06], [0, 0, r]); m.userData = { x, y, r }; cards.push(m);
  }));
  // Задняя стена (видна при взгляде сбоку)
  const wall = new THREE.Group(); wall.position.set(0, 4.2, 0); wall.rotation.x = Math.PI / 2; desk.add(wall);
  {
    const peg = tex(canvas(1024, 512, (c, w, h) => {
      c.fillStyle = '#c9cdbb'; c.fillRect(0, 0, w, h); c.fillStyle = '#4b5147';
      for (let y = 0; y < 8; y++) for (let x = 0; x < 24; x++) { c.beginPath(); c.roundRect(x * 42.67 + (y % 2 ? 21 : 0) + 8, y * 64 + 14, 9, 30, 5); c.fill(); }
    })); peg.wrapS = peg.wrapT = THREE.RepeatWrapping; peg.repeat.set(2.2, 2.6);
    const pegWall = add(new THREE.PlaneGeometry(20, 12), std({ map: peg, roughness: .9 }), [0, 5.6, 0], [0, 0, 0], wall); wall.userData.peg = pegWall;
    const fr = std({ color: 0x2b1d15, roughness: .5 });
    (await Promise.all(['i-e', 'i-f', 'i-g'].map(img))).forEach((im, i) => {
      const w = 1.15, h = 1.65, x = [-3.2, -1.8, 4.1][i], y = [2.75, 3.0, 2.9][i];
      add(new THREE.BoxGeometry(w + .14, h + .14, .08), fr, [x, y, .05], [0, 0, 0], wall);
      const t = tex(canvas(460, 660, (c, W, H) => im && c.drawImage(im, 0, im.height * .25, im.width, im.width * H / W, 0, 0, W, H)));
      add(new THREE.PlaneGeometry(w, h), std({ map: t, roughness: .4 }), [x, y, .1], [0, 0, 0], wall);
    });
    add(new THREE.BoxGeometry(3.4, .08, .7), std({ map: wood }), [-2.5, 1.35, .36], [0, 0, 0], wall);
    let x = -4.05; ['#274b3d', '#8a3b2a', '#d6c9a4', '#1f2d33', '#b8e026', '#4e3426', '#35535a', '#c08a3e', '#233f33'].forEach((k, i) => {
      const w = .13 + rnd() * .12, h = .62 + rnd() * .3; add(new THREE.BoxGeometry(w, h, .5), std({ color: k, roughness: .75 }), [x + w / 2, 1.39 + h / 2, .36], [0, 0, i === 8 ? -.16 : 0], wall); x += w + .012;
    });
    add(new THREE.LatheGeometry([[0, 0], [.2, 0], [.27, .1], [.3, .5], [.27, .5], [.24, .1], [0, .06]].map(p => new THREE.Vector2(...p)), 40), std({ color: 0xe8e4d8, roughness: .45, side: 2 }), [-1.35, 1.39, .38], [0, 0, 0], wall);
  }
  // Подставка для телефона
  const stand = new THREE.Group(); desk.add(stand);
  add(slab(1.5, 1.15, .1, .12, .02), std({ color: 0xa9774b, roughness: .55 }), [0, .15, .05], [0, 0, 0], stand);
  add(slab(1.0, 1.7, .08, .1, .02), std({ color: 0xa9774b, roughness: .55 }), [0, .42, .78], [1.22, 0, 0], stand);
  add(new THREE.BoxGeometry(1.3, .1, .18), std({ color: 0x8a5d38, roughness: .55 }), [0, -.36, .16], [0, 0, 0], stand);

  // ---------- Свет ----------
  const gobo = tex(canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(20,26,20,.8)';
    for (let b = 0; b < 7; b++) { const x = rnd() * w, y = rnd() * h * .7, a = rnd() * 6; for (let i = 0; i < 13; i++) { c.save(); c.translate(x + Math.cos(a) * i * 17, y + Math.sin(a) * i * 17); c.rotate(a + (i % 2 ? .9 : -.9)); c.beginPath(); c.ellipse(24, 0, 30, 8, 0, 0, 7); c.fill(); c.restore(); } }
  }), false);
  const sun = new THREE.SpotLight(0xffe6c0, 5.4, 0, .62, .5, 0); sun.position.set(-5, 5.5, 9); sun.castShadow = true; sun.map = gobo;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; sun.shadow.camera.near = 3; sun.shadow.camera.far = 24;
  rig.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xcfe88a, 1.5); rim.position.set(6, 2, -3); const key = new THREE.DirectionalLight(0xffffff, .9); key.position.set(-3, 3, 8); scene.add(rim, key);
  const lamp = new THREE.PointLight(0xbfe3dc, 0, 7, 1.4); scene.add(lamp);

  // ---------- Телефон ----------
  const phone = new THREE.Group(); scene.add(phone);
  const body = new THREE.MeshStandardMaterial({ color: 0x3b4447, metalness: .92, roughness: .3 });
  const backM = new THREE.MeshStandardMaterial({ color: 0x3a4a50, metalness: .45, roughness: .36 });
  const mesh = (g, m, p, r) => add(g, m, p, r, phone);
  const shell = mesh(slab(PW, PH, PT, .21, .035, 40), body);
  mesh(flat(PW - .07, PH - .07, .19), backM, [0, 0, -PT / 2 - .001], [0, Math.PI, 0]);
  const bezel = mesh(flat(PW - .035, PH - .035, .2), new THREE.MeshBasicMaterial({ color: 0x030506 }), [0, 0, PT / 2 + .001]);
  [[-PW / 2, .75, .16], [-PW / 2, .4, .3], [-PW / 2, .02, .3], [PW / 2, .35, .48]].forEach(([x, y, h]) => mesh(new THREE.BoxGeometry(.03, h, .06), body, [x, y, 0]));
  const lens = new THREE.MeshPhysicalMaterial({ color: 0x050a0c, roughness: .08, clearcoat: 1 });
  mesh(slab(.72, .72, .05, .18, .015), backM, [.34, 1.18, -PT / 2 - .02]);
  [[.5, 1.34], [.5, 1.02], [.18, 1.18]].forEach(([x, y]) => { const o = mesh(new THREE.CylinderGeometry(.125, .125, .06, 32), body, [x, y, -PT / 2 - .04], [Math.PI / 2, 0, 0]); add(new THREE.CylinderGeometry(.095, .095, .065, 32), lens, [0, -.004, 0], [0, 0, 0], o); });
  img('mark').then(im => { if (!im) return; const t = tex(canvas(488, 374, c => c.drawImage(im, 0, 0, 488, 374))); mesh(new THREE.PlaneGeometry(.62, .475), new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: .5, roughness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 }), [0, -.15, -PT / 2 - .004], [0, Math.PI, 0]).castShadow = false; });

  const logoIm = await img('logo');
  const logoTex = tex(canvas(600, 1298, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2F3A3F'); g.addColorStop(.6, '#19252A'); g.addColorStop(1, '#10181b'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = c.createRadialGradient(w / 2, h * .5, 10, w / 2, h * .5, 420); r.addColorStop(0, 'rgba(184,224,38,.28)'); r.addColorStop(1, 'rgba(184,224,38,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h);
    if (logoIm) c.drawImage(logoIm, 90, h / 2 - 56, 420, 420 * logoIm.height / logoIm.width);
  }));
  const screenM = new THREE.ShaderMaterial({
    uniforms: { a: { value: logoTex }, b: { value: logoTex }, m: { value: 0 }, l: { value: 1 }, o: { value: 1 }, h: { value: 0 } }, transparent: true,
    vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform sampler2D a,b;uniform float m,l,o,h;varying vec2 u;varying vec3 n,v;
      void main(){float x=u.x+m;vec3 c=x<1.?texture2D(a,vec2(x,u.y)).rgb*(1.-.55*m):texture2D(b,vec2(x-1.,u.y)).rgb;
      vec2 q=(u-vec2(.5,.967))*vec2(${SW},${SH});float d=length(vec2(max(abs(q.x)-.13,0.),q.y))-.05;c*=smoothstep(-.004,.004,d);
      vec3 N=normalize(n),R=reflect(-normalize(v),N);float g=smoothstep(.25,.3,R.x*.7+R.y*.7)*smoothstep(.62,.5,R.x*.7+R.y*.7);
      float f=pow(1.-max(dot(N,normalize(v)),0.),3.);gl_FragColor=vec4(c*l+h+g*.05*step(.5,l)+f*.12,o);}` });
  const screen = mesh(flat(SW, SH, .16), screenM, [0, 0, PT / 2 + .003]); screen.castShadow = false;
  const TX = { logo: logoTex };
  function setScreen(a, b, m) { for (const n of [a, b]) if (!(n in TX)) { TX[n] = null; load(n).then(t => TX[n] = t || logoTex); } screenM.uniforms.a.value = TX[a] || TX.last || logoTex; screenM.uniforms.b.value = TX[b] || screenM.uniforms.a.value; screenM.uniforms.m.value = TX[b] ? m : 0; if (TX[a]) TX.last = TX[a]; }

  await tick();
  // Окна, выступающие из экрана
  const wins = [];
  const winG = flat(1, 1200 / 780, .09), winB = slab(1.01, 1200 / 780 + .01, .035, .095, .01), winBM = new THREE.MeshStandardMaterial({ color: 0x55656b, metalness: .4, roughness: .3, transparent: true });
  (await Promise.all(['w-sub', 'w-key', 'w-char', 'w-read'].map(load))).forEach((t, i) => {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map: t, transparent: true });
    add(winB, winBM, [0, 0, -.019], [0, 0, 0], g); add(winG, m, [0, 0, .002], [0, 0, 0], g).castShadow = false;
    g.userData = { m, p: [[-1.32, .72, .62], [1.36, .78, .5], [-1.2, -.92, .95], [1.28, -.86, .85]][i], ry: [.3, -.3, .24, -.24][i] }; phone.add(g); wins.push(g);
  });
  // Слои рентгена: внутренности и ссылки на места Писания
  const inside = new THREE.Group(); phone.add(inside);
  add(flat(SW, SH, .16), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, map: tex(canvas(600, 1296, (c, w, h) => {
    c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 5; c.globalAlpha = .75; c.strokeRect(60, 560, 330, 600); c.globalAlpha = .3; c.fillRect(60, 560, 330, 600); c.globalAlpha = .75;
    c.strokeRect(60, 90, 480, 380); for (let i = 0; i < 16; i++) { c.globalAlpha = .2 + rnd() * .5; c.fillRect(80 + (i % 4) * 112, 110 + (i >> 2) * 88, 50 + rnd() * 50, 30 + rnd() * 44); }
    c.globalAlpha = .5; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(430 + i * 13, 480); c.lineTo(430 + i * 13, 700 + i * 40); c.lineTo(560, 760 + i * 40); c.stroke(); } c.beginPath(); c.arc(470, 1010, 90, 0, 7); c.stroke();
  })) }), [0, 0, 0], [0, 0, 0], inside).renderOrder = 3;
  [['Ин 4:10', -.35, 1.0, .3], ['Быт 24:11', .9, .1, .7], ['Ин 7:38', -1.15, -.1, .8], ['Ис 55:1', .3, -.55, 1.15], ['Иер 2:13', -.7, -1.3, .5], ['Откр 22:17', 1.0, -1.35, 1.0], ['Чис 21:16', .95, 1.35, .35]].forEach(([s, x, y, z]) => {
    const t = tex(canvas(512, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(6, 6, 500, 116, 58); c.fill(); c.fillStyle = '#000'; c.font = '600 62px Onest, sans-serif'; c.textAlign = 'center'; c.fillText(s, 256, 86); }));
    add(new THREE.PlaneGeometry(.92, .23), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }), [x, y, z], [0, 0, 0], inside).renderOrder = 6;
  });
  inside.traverse(o => o.castShadow = false);

  // ---------- Иконки форматов ----------
  const NAMES = ['image', 'user-round', 'map', 'compass', 'gamepad-2', 'headphones', 'clock', 'languages', 'music', 'key-round', 'book-open', 'star', 'message-circle', 'layers', 'users', 'lightbulb'];
  const BG = ['#c5662f', '#2f7f86', '#4d8f3a', '#B8E026', '#6a4bb0', '#33464e', '#33464e', '#2a5d63', '#7a3f5c', '#B8E026', '#33464e', '#8a7420', '#2f7f86', '#33464e', '#4d8f3a', '#c5662f'];
  const atlas = tex(await (async () => {
    const c = canvas(1024, 1024, () => {}), k = c.getContext('2d');
    await Promise.all(NAMES.map((n, i) => new Promise(r => {
      const x = (i % 4) * 256, y = (i >> 2) * 256, lime = BG[i] === '#B8E026', g = k.createLinearGradient(x, y, x, y + 256); g.addColorStop(0, BG[i]); g.addColorStop(1, lime ? '#8fb312' : '#19252A');
      k.fillStyle = g; k.fillRect(x, y, 256, 256); const im = new Image(); im.onload = () => { k.drawImage(im, x + 62, y + 62, 132, 132); r(); }; im.onerror = r;
      im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 24 24" fill="none" stroke="${lime ? '#19252A' : '#F2F6F8'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`);
    }))); return c;
  })());
  const tileG = (() => { const g = slab(1, 1, .4, .2, .04), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) + .5, p.getY(i) + .5); return g; })();
  const N = COLS * ROWS, tileM = new THREE.ShaderMaterial({
    uniforms: { atlas: { value: atlas }, scr: { value: logoTex }, dark: { value: 1 } },
    vertexShader: 'attribute vec2 cell;attribute float ico,mx;varying vec2 u,c;varying float i,k;varying vec3 n,o,v;void main(){u=uv;c=cell;i=ico;k=mx;o=normal;n=normalize(normalMatrix*mat3(instanceMatrix)*normal);vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform sampler2D atlas,scr;uniform float dark;varying vec2 u,c;varying float i,k;varying vec3 n,o,v;void main(){
      vec2 q=clamp(u,.01,.99);vec3 s=texture2D(scr,(c+q)/vec2(${COLS}.,${ROWS}.)).rgb;float id=floor(i+.5),r=floor((id+.1)/4.),x=id-r*4.;vec3 a=texture2D(atlas,(vec2(x,3.-r)+q)/4.).rgb;
      float f=smoothstep(.5,.9,o.z);vec3 b=mix(vec3(.02,.03,.035),a*.45,k);vec3 col=mix(b,mix(s,a,k),f);vec3 N=normalize(n);
      float L=.55+.6*max(dot(N,normalize(vec3(-.4,.6,.8))),0.),R=pow(1.-max(dot(N,normalize(v)),0.),2.5);col*=mix(1.,L,k);col+=R*vec3(.42,.55,.25)*.6;gl_FragColor=vec4(col*dark,1.);}` });
  const mkTiles = () => {
    const g = tileG.clone(), cell = new Float32Array(N * 2), ico = new Float32Array(N), mx = new Float32Array(N).fill(1);
    for (let i = 0; i < N; i++) { cell[i * 2] = i % COLS; cell[i * 2 + 1] = i / COLS | 0; ico[i] = i % 7 < 5 ? (i * 3) % 5 : 5 + (i * 7) % 11; }
    g.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2)); g.setAttribute('ico', new THREE.InstancedBufferAttribute(ico, 1)); g.setAttribute('mx', new THREE.InstancedBufferAttribute(mx, 1));
    const m = new THREE.InstancedMesh(g, tileM, N); m.frustumCulled = false; scene.add(m); return m;
  };
  const pieces = mkTiles(), flow = mkTiles();
  const scat = Array.from({ length: N }, (_, i) => { const a = i * 2.39996, r = .5 + 3.6 * Math.sqrt((i + .5) / N), x = Math.cos(a) * r * 1.28; let y = Math.sin(a) * r * .78; if (!mobile && Math.abs(x) > 1.2 && Math.abs(y) < 1.25) y = (y < 0 ? -1 : 1) * (1.3 + rnd() * 1.1); if (mobile) y = clamp(y * .46, -1.3, 1.15); return { x, y, z: rnd() * 4.4 - 2.9, rx: rnd() - .5, ry: rnd() * 1.4 - .7, rz: rnd() - .5, d: rnd(), s: .3 + rnd() * .22 }; });

  await tick();
  // ---------- Глобус ----------
  const globe = new THREE.Group(); scene.add(globe);
  const GR = .92, gp = []; for (let i = 0; i < 1500; i++) { const y = 1 - 2 * (i + .5) / 1500, r = Math.sqrt(1 - y * y), a = i * 2.39996; if (Math.sin(a * 2 + y * 4) + Math.cos(y * 7 + a) > -.45) gp.push(Math.cos(a) * r * GR, y * GR, Math.sin(a) * r * GR); }
  const gG = new THREE.BufferGeometry(); gG.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); globe.add(new THREE.Points(gG, new THREE.PointsMaterial({ color: 0x9a9a9a, size: .022 })));
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(GR * .97, 40, 30), new THREE.MeshBasicMaterial({ color: 0x1c1c1c })));
  const sph = (la, lo) => new V3(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)).multiplyScalar(GR);
  const cities = [[.25, .15], [.9, -.5], [.75, .9], [-.3, .85], [.1, -.95], [-.55, -.2], [1.15, .45], [-.05, 1.35], [.5, -1.3]].map(c => sph(...c));
  const ap = [], at = [], ak = [], ad = [];
  const arc = (a, b, k) => {
    const mid = a.clone().add(b).multiplyScalar(.5).normalize().multiplyScalar(GR * (1 + a.distanceTo(b) * .32)), cv = new THREE.QuadraticBezierCurve3(a, mid, b);
    for (let i = 0; i < 46; i++) { const p = cv.getPoint(i / 45); ap.push(p.x, p.y, p.z); at.push(i / 45); ak.push(k); ad.push(0, 0, 0); }
    const n = b.clone().normalize(), t = new V3(0, 1, 0).cross(n).normalize(), s = n.clone().cross(t);
    for (let i = 0; i < 40; i++) { const g = i / 40 * 6.283, r = (.4 + .6 * rnd()) * .3, d = t.clone().multiplyScalar(Math.cos(g) * r).addScaledVector(s, Math.sin(g) * r).addScaledVector(n, rnd() * .24); ap.push(b.x, b.y, b.z); at.push(2); ak.push(k); ad.push(d.x, d.y, d.z); }
  };
  cities.slice(1).forEach((c, i) => arc(cities[0], c, i * .125)); [[1, 6], [2, 7], [4, 8], [3, 5]].forEach(([a, b], i) => arc(cities[a], cities[b], .5 + i * .13));
  const aG = new THREE.BufferGeometry(); aG.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3)); aG.setAttribute('t', new THREE.Float32BufferAttribute(at, 1)); aG.setAttribute('k', new THREE.Float32BufferAttribute(ak, 1)); aG.setAttribute('d', new THREE.Float32BufferAttribute(ad, 3));
  const arcM = new THREE.ShaderMaterial({ uniforms: { time: { value: 0 }, px: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float t,k;attribute vec3 d;uniform float time,px;varying float a;void main(){float f=fract(time*.22+k);vec3 p=position;float s=2.6;if(t>1.5){float e=clamp((f-.55)/.4,0.,1.);p+=d*(1.-pow(1.-e,3.));a=step(.001,e)*(1.-e);s=3.4*(1.-e*.5);}else{float h=f/.55;a=step(t,h)*(1.-smoothstep(.8,1.,f));s=mix(2.2,5.,smoothstep(.08,.0,abs(h-t)));}vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=s*px*9./-q.z;}',
    fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);if(r>.5||a<.01)discard;gl_FragColor=vec4(vec3(1.),a);}' });
  globe.add(new THREE.Points(aG, arcM));

  await tick();
  // ---------- Ключи ----------
  const keyM = new THREE.MeshStandardMaterial({ color: 0xb8e026, metalness: .75, roughness: .28 }), keys = [];
  const mkKey = () => {
    const g = new THREE.Group(), a = (q, p, r) => add(q, keyM, p, r, g);
    a(slab(.72, .72, .15, .2, .03), [0, .62, 0]); a(new THREE.CylinderGeometry(.075, .075, 1.25, 20), [0, -.32, 0]); a(new THREE.BoxGeometry(.26, .13, .1), [.16, -.82, 0]); a(new THREE.BoxGeometry(.18, .11, .1), [.12, -.6, 0]);
    a(new THREE.TorusGeometry(.09, .035, 12, 28), [0, 1.03, 0]);
    const f = add(new THREE.PlaneGeometry(.44, .337), markM, [0, .62, .078], [0, 0, 0], g); f.castShadow = false; const b = f.clone(); b.position.z = -.078; b.rotation.y = Math.PI; g.add(b); return g;
  };
  const markIm = await img('mark'), markM = new THREE.MeshBasicMaterial({ transparent: true, map: tex(canvas(488, 374, c => { if (markIm) c.drawImage(markIm, 0, 0, 488, 374); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#19252A'; c.fillRect(0, 0, 488, 374); })) });
  const bigKey = mkKey(); scene.add(bigKey); for (let i = 0; i < 6; i++) { const k = mkKey(); scene.add(k); keys.push(k); }

  // ---------- Сведение кадра и «линзы» ----------
  const rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: mobile ? 2 : 4 });
  const A = rt(), B = rt(), post = new THREE.Scene(), pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const U = { a: A.texture, b: B.texture, ma: 0, mb: 0, w: 0, r: new THREE.Vector2(1, 1), rect: new THREE.Vector4(0, 0, 1, 1), time: 0, glow: 1, top: 0, edge: 0, shade: 0, bg: new THREE.Color(0x0b1012) };
  const pm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: Object.fromEntries(Object.entries(U).map(([k, value]) => [k, { value }])),
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D a,b;uniform float ma,mb,w,time,glow,top,edge,shade;uniform vec2 r;uniform vec4 rect;uniform vec3 bg;varying vec2 u;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 G(vec3 c){vec3 k=vec3(.72);return mix(c,k+.28*(1.-exp(-(c-k)/.28)),step(k,c));}
    vec3 S(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
    float Y(vec3 c){return dot(c,vec3(.3,.59,.11));}
    vec3 back(){vec2 p=u-vec2(-.02,-.05);p.x*=r.x/r.y*.62;float g=exp(-dot(p,p)*3.6);vec2 q=u-vec2(.5,1.08);q.x*=r.x/r.y;float t=exp(-dot(q,q)*4.);return S(bg)+vec3(.20,.29,.10)*g*glow+vec3(.21,.31,.11)*t*top;}
    vec3 heat(float t){t=clamp(t,0.,1.);vec3 c=mix(vec3(.035,.02,.13),vec3(.34,.05,.5),smoothstep(0.,.26,t));c=mix(c,vec3(.86,.14,.36),smoothstep(.2,.48,t));c=mix(c,vec3(1.,.56,.08),smoothstep(.45,.72,t));return mix(c,vec3(1.,.97,.72),smoothstep(.7,1.,t));}
    vec4 T(sampler2D s,vec2 p){return texture2D(s,p);}
    vec3 look(sampler2D s,float m){vec4 t=T(s,u);vec3 c=S(G(t.rgb));vec2 e=1.3/r;
      if(m<.5||(m>2.5&&m<3.5))return mix(back(),c,t.a);
      if(m<1.5){vec3 x=S(G(T(s,u+vec2(e.x,0.)).rgb))-S(G(T(s,u-vec2(e.x,0.)).rgb)),y=S(G(T(s,u+vec2(0.,e.y)).rgb))-S(G(T(s,u-vec2(0.,e.y)).rgb));float g=sqrt(dot(x,x)+dot(y,y));g=smoothstep(.10,.5,g);
        vec2 q=gl_FragCoord.xy/r.y*30.;vec2 l=abs(fract(q)-.5)/fwidth(q),L=abs(fract(q/5.)-.5)/fwidth(q/5.);float gr=max((1.-min(min(l.x,l.y),1.))*.055,(1.-min(min(L.x,L.y),1.))*.12);
        return vec3(.035,.075,.08)+vec3(.6,.85,.75)*gr+mix(vec3(.72,.88,.15),vec3(.93,.98,.88),smoothstep(.4,1.,g))*g*.95;}
      if(m<2.5){float y=Y(c);y=1.-y;y=pow(y,1.5);float v=1.-.55*length((u-.5)*vec2(1.1,1.));return vec3(.80,.86,.88)*mix(.06,.92,y)*v;}
      if(m<4.5){float y=Y(c);return heat(pow(y,1.35)*1.05+(h(u*r+time)-.5)*.05);}
      float y=Y(c);return vec3(y)*vec3(.86,.9,.88);}
    void main(){float e=w*1.24-.12,x=u.x+(u.y-.5)*.06;vec3 c;
      if(w<=0.)c=look(a,ma);else if(w>=1.)c=look(b,mb);else{float k=smoothstep(e-.05,e+.05,x);c=mix(look(b,mb),look(a,ma),k);c+=vec3(.72,.88,.15)*exp(-abs(x-e)*46.)*.5;}
      vec2 i=smoothstep(rect.xy-.5/r,rect.xy+.5/r,u)*(1.-smoothstep(rect.zw-.5/r,rect.zw+.5/r,u));c=mix(back(),c,i.x*i.y);
      c*=1.-shade;
      if(edge>0.){vec2 d=min(u,1.-u)*vec2(r.x/r.y,1.);float s=min(d.x,d.y)+.02*sin(atan(u.y-.5,u.x-.5)*3.+time*1.4);float a2=atan(u.y-.5,u.x-.5)+time*.5;vec3 n=.5+.5*cos(a2+vec3(2.2,.2,3.6));n=mix(n,vec3(.72,.88,.15),.5);c+=n*(exp(-max(s,0.)*34.)*.95+exp(-max(s,0.)*9.)*.13)*edge;}
      c+=(h(gl_FragCoord.xy+time)-.5)*.022;gl_FragColor=vec4(c,1.);}` });
  post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pm));

  let W = 1, H = 1, DPR = 1;
  function resize(w, h, dpr) { W = w; H = h; DPR = dpr; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); A.setSize(w * dpr, h * dpr); B.setSize(w * dpr, h * dpr); pm.uniforms.r.value.set(w * dpr, h * dpr); cam.aspect = w / h; cam.updateProjectionMatrix(); arcM.uniforms.px.value = h * dpr / 810; }

  const m1 = new M4(), m2 = new M4(), pA = new V3(), pB = new V3(), qA = new Q4(), qB = new Q4(), sA = new V3(), eu = new THREE.Euler(), one = new V3(), qT = new Q4(), pT = new V3();
  const poseOf = (P, p, q) => { eu.set(P.rx, P.ry, P.rz); q.setFromEuler(eu); p.set(P.px, P.py, P.pz); if (P.on) { m1.compose(p, q, one.set(1, 1, 1)); m2.multiplyMatrices(desk.matrixWorld, m1); m2.decompose(p, q, sA); } };

  function mode(m, P) { // настройка сцены под линзу
    const night = m === 3, x = m === 2, th = m === 4, blue = m === 1;
    sun.intensity = (night ? .02 : blue ? 4.4 : th ? .75 : 5.4) * P.sun; key.intensity = night ? .02 : th ? .25 : .9; rim.intensity = night ? .1 : 1.5;
    scene.environmentIntensity = night ? .014 : th ? .12 : .55;
    lamp.intensity = night ? 7 : 0; lamp.position.set(0, 0, 1.3).applyMatrix4(phone.matrixWorld);
    body.transparent = backM.transparent = x; body.opacity = x ? .3 : 1; backM.opacity = x ? .15 : 1; body.depthWrite = backM.depthWrite = !x; bezel.material.transparent = x; bezel.material.opacity = x ? .12 : 1; bezel.material.depthWrite = !x;
    screenM.uniforms.o.value = x ? .4 : 1; screenM.uniforms.l.value = (th ? 1.5 : 1) * P.pl; screenM.uniforms.h.value = th ? .3 : 0; inside.visible = x; globe.visible = th && P.globe > .01;
    if (m >= 1 && m <= 4 && P.lens) setScreen(...(night ? ['s-clean', 's-clean', 0] : th ? ['s-pack', 's-pack', 0] : ['s-text', 's-text', 0]));
    winBM.opacity = x ? .25 : 1; wins.forEach((g, i) => { g.visible = P.win > .01 && !night && !(th && (i === 1 || i === 3)); g.userData.m.opacity = x ? .5 : 1; g.userData.m.color.setScalar(th ? 2.4 : 1); });
    wall.userData.peg.visible = !blue;
  }

  let t = 0;
  function render(dt, P, S) {
    t += still ? 0 : dt; const d = clamp(P.dim);
    cam.position.set(P.cx, P.cy, P.cz); cam.updateMatrixWorld();
    desk.position.set(P.dx, P.dy, P.dz); desk.rotation.x = -P.tilt; desk.updateMatrixWorld(true); desk.visible = d > .004;
    rig.position.copy(desk.position); rig.rotation.copy(desk.rotation); sun.target.position.set(Math.sin(t * .5) * .06, Math.cos(t * .37) * .06, 0);
    for (const m of dimmed) { m.color.copy(m.userData.c).multiplyScalar(d); m.envMapIntensity = d; }
    const side = ss(.5, 1, P.tilt); wall.visible = P.tilt > 1.02; stand.visible = P.stand > .5; stand.position.set(P.sx, P.sy, .05);
    cards.forEach((c, i) => { const u = c.userData, k = mobile ? .62 : 1; c.position.set(u.x * k + (P.tilt > .5 ? (i < 2 ? -1.2 : 2.4) : 0), u.y * (mobile ? .98 : 1), .06); c.scale.setScalar(mobile ? .74 : 1); });
    bible.position.set(...(P.tilt > .5 ? [-2.3, 1.5, .05] : mobile ? [-.98, -1.72, .05] : [3.45, -1.62, .05])); bible.rotation.z = P.tilt > .5 ? .5 : mobile ? .3 : -.24; bible.scale.setScalar(mobile ? .62 : 1);
    pencil.position.set(...(P.tilt > .5 ? [-1.5, -.6, .04] : mobile ? [1.25, .2, .05] : [3.15, 1.7, .05])); pencil.rotation.z = P.tilt > .5 ? -1.1 : .42;

    // Телефон: позиция между двумя ключевыми кадрами (в координатах стола или экрана)
    poseOf(P.A, pA, qA); poseOf(P.B, pB, qB); pA.lerp(pB, P.k); qA.slerp(qB, P.k);
    phone.position.copy(pA); phone.quaternion.copy(qA); const sway = P.sway; if (sway && !still) { phone.position.y += Math.sin(t * 1.1) * .035 * sway; qT.setFromEuler(eu.set(Math.sin(t * .8) * .03 * sway + S.my * .08 * sway, Math.sin(t * .6) * .05 * sway + S.mx * .14 * sway, 0)); phone.quaternion.premultiply(qT); }
    phone.position.y += S.lift || 0; phone.scale.setScalar(Math.max(P.ps, .0001)); phone.visible = P.ps > .01 && P.brk < .015; phone.updateMatrixWorld(true);
    body.color.setHex(0x5a666a).multiplyScalar(P.pl); backM.color.setHex(0x3a4a50).multiplyScalar(P.pl); body.envMapIntensity = backM.envMapIntensity = P.pl;
    wins.forEach((g, i) => { const u = g.userData, w = ss(i * .08, .7 + i * .1, P.win); g.position.set(u.p[0] * w, u.p[1] * (.4 + .6 * w), .1 + u.p[2] * w + (still ? 0 : Math.sin(t * .9 + i * 1.7) * .03)); g.rotation.y = u.ry * w; g.scale.setScalar(.55 + .45 * w); });

    // Телефон рассыпается на иконки
    pieces.visible = P.brk >= .015; tileM.uniforms.scr.value = screenM.uniforms.a.value;
    if (pieces.visible) {
      const mx = pieces.geometry.attributes.mx, spread = mobile ? .46 : 1;
      for (let i = 0; i < N; i++) {
        const s = scat[i], k = ss(s.d * .35, .6 + s.d * .4, P.brk), cx = (i % COLS - 2) * SW / COLS, cy = ((i / COLS | 0) - 4.5) * SH / ROWS;
        pT.set(cx, cy, 0).applyMatrix4(phone.matrixWorld); const f = still ? 0 : t;
        pB.set(s.x * spread + Math.sin(f * .5 + i) * .1 + P.bx, s.y * (mobile ? 1.15 : 1) + Math.sin(f * .7 + i * 2) * .1, s.z + S.my * .1);
        pT.lerp(pB, k); pT.z += Math.sin(k * Math.PI) * 1.1; qT.setFromEuler(eu.set(s.rx + Math.sin(f * .4 + i) * .2, s.ry + S.mx * .3, s.rz)); qB.copy(phone.quaternion).slerp(qT, k);
        const z = SW / COLS * P.ps; pA.set(z * (1 - k) + s.s * k, SH / ROWS * P.ps * (1 - k) + s.s * k, (z * (1 - k) + s.s * k) * (1 - .2 * k)); m1.compose(pT, qB, pA); pieces.setMatrixAt(i, m1); mx.array[i] = ss(.1, .55, k);
      } pieces.instanceMatrix.needsUpdate = mx.needsUpdate = true;
    }
    // Поток иконок в телефон: с двух сторон (flow) или в экран, как в портал (port)
    flow.visible = P.flow > .01 || P.port > .01;
    if (flow.visible) for (let i = 0; i < N; i++) {
      const s = scat[i], f = (t * .13 + i / N + s.d * .02 + S.y * .00025) % 1; let z;
      if (P.port > P.flow) { const a = i * 2.39996 + f * 2.2, r = (1 - f) ** 1.5 * (mobile ? 2.4 : 6.5) + .02; pT.set(phone.position.x + Math.cos(a) * r * (!mobile && Math.cos(a) < 0 ? .42 : 1), phone.position.y + Math.sin(a) * r * (mobile ? .4 : .72), phone.position.z + .12 + (1 - f) ** 1.2 * (mobile ? .9 : 4.6)); z = s.s * (mobile ? .62 : 1.15) * ss(0, .1, f) * (1 - ss(.72, 1, f) * .92) * P.port; }
      else { const d2 = i % 2 ? 1 : -1, g = f ** .85; pT.set(phone.position.x + d2 * (1 - g) * (mobile ? 3.4 : 6.2), phone.position.y + (s.rx * 3.2 + (mobile ? 0 : d2 * .55)) * (1 - ss(.25, .95, g)) + Math.sin(f * 7 + i) * .08, -.5 - s.d * 1.1); z = s.s * 1.1 * ss(0, .08, f) * (1 - ss(.9, 1, f)) * P.flow; }
      qT.setFromEuler(eu.set(s.rx + Math.sin(t * .8 + i) * .3, s.ry * .7 + Math.sin(t * .6 + i * 2) * .5, s.rz)); m1.compose(pT, qT, one.setScalar(Math.max(z, .0001))); flow.setMatrixAt(i, m1);
    } if (flow.visible) flow.instanceMatrix.needsUpdate = true;

    if (P.globe > .01) { globe.position.set(P.gx, P.gy, 1.0); globe.scale.setScalar(P.globe * (mobile ? .7 : 1)); globe.rotation.set(.15, .1 + Math.sin(t * .15) * .35, 0); arcM.uniforms.time.value = still ? 2.4 : t; }
    globe.visible = false;
    bigKey.visible = P.key > .01; if (bigKey.visible) { bigKey.position.set(P.kx, P.ky + Math.sin(t) * .05, 0); bigKey.scale.setScalar(P.key); bigKey.rotation.set(.25 + P.kr * .4, t * .35 + P.kr * 5, .35); }
    keys.forEach((k, i) => { const v = k.userData.v = (k.userData.v || 0) + ((i < S.keys ? 1 : 0) * P.keys - (k.userData.v || 0)) * Math.min(1, dt * 5 || 1); k.visible = v > .01; const a = i / Math.max(S.keys, 1) * 6.283 + .35 + Math.sin(t * .4) * .3, R = mobile ? .95 : 1.55; k.position.set(phone.position.x + Math.cos(a) * R, phone.position.y + Math.sin(a * 2) * .22 - .1, Math.sin(a) * R * .8); k.rotation.set(.2, Math.sin(t * .7 + i) * .7, i % 2 ? .3 : -.3); k.scale.setScalar(v * (mobile ? .42 : .62)); });

    const u = pm.uniforms; u.ma.value = S.ma; u.mb.value = S.mb; u.w.value = S.w; u.time.value = t % 60; u.glow.value = P.glow; u.top.value = P.top; u.edge.value = P.edge; u.shade.value = P.shade; u.rect.value.copy(S.rect);
    const empty = S.rect.z <= S.rect.x;
    if (!empty && S.w < 1) { mode(S.ma, P); renderer.setRenderTarget(A); renderer.clear(); renderer.render(scene, cam); }
    if (!empty && S.w > 0) { mode(S.mb, P); renderer.setRenderTarget(B); renderer.clear(); renderer.render(scene, cam); }
    renderer.setRenderTarget(null); renderer.render(post, pc);
  }
  // Прогрев: шейдеры собираются в фоне, текстуры уходят в видеокарту по одной
  async function warm() {
    renderer.setRenderTarget(A); const job = renderer.compileAsync(scene, cam); renderer.setRenderTarget(null); await job; await renderer.compileAsync(post, pc);
    const maps = new Set(); scene.traverse(o => { const m = o.material; if (m) for (const x of [m.map, ...Object.values(m.uniforms || {}).map(u => u.value)]) if (x && x.isTexture && x.image) maps.add(x); });
    for (const x of maps) { renderer.initTexture(x); await tick(); }
  }
  return { warm, render, resize, setScreen, load, renderer, THREE };
}
