// Сцены лендинга. Каждая: root (группа), light (свет), update(p, k) → камера. p — доля прокрутки раздела 0…1
import { T, C, clamp, lerp, seg, ease, es, out, inn, damp, tex, video, clay, lump, slab, flat, rr, screenMat, phone, device, card, gridPlane, PW, PH } from './kit.js';
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU = Math.PI * 2, F = 28, TAN = Math.tan(F * Math.PI / 360);
const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
const rnd = (() => { let s = 7; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; }; })();
const fit = (h, w, k) => Math.max(h / (2 * TAN), w / (2 * TAN * k.asp));       // расстояние, с которого в кадр входит h × w
const MATCH = 1.12;                                                          // «проход через экран»: высота телефона в долях кадра на стыке сцен
const dive = (h, k) => k.asp > .5 ? h * PH / PH / (MATCH * 2 * TAN) : h / (MATCH * 2 * TAN);
const add = (g, ...o) => (g.add(...o), o[0]);
const mesh = (g, m, x = 0, y = 0, z = 0, sh = 1) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = !!sh; return q; };
const std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .7, ...o });
const sway = (o, t, i, a = 1) => { o.rotation.x += Math.sin(t * .55 + i * 1.7) * .022 * a; o.rotation.y += Math.cos(t * .47 + i * 2.3) * .035 * a; o.position.y += Math.sin(t * .62 + i * 2.1) * .09 * a; };

export function tile(k, s = 1) {   // значок инструмента из приложения (k — номер в листе 5×4)
  const g = new T.Group(), f = flat(s, s, s * .3), uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (k % 5 + .02 + uv.getX(i) * .96) / 5, 1 - ((k / 5 | 0) + .98 - uv.getY(i) * .96) / 4);
  const m = mesh(f, screenMat(tex('icons'), 1, 1), 0, 0, s * .09, 0); g.add(mesh(slab(s * 1.03, s * 1.03, s * .31, s * .17, s * .04), std(0x2b3d45, .45)), m); g.u = m.material.uniforms; return g;
}
// телефон с записью приложения: пока ролик не готов — его первый кадр
function player(ph) { let cur; return (name, still, from) => { const key = name; if (CALM) { ph.show(tex(still)); cur = key; return; } const v = video(name); v.play(cur === key ? null : from); if (v.ready) ph.show(v.t); else ph.show(tex(still)); cur = key; }; }

// =============== 1. Первый экран ===============
export function hero(A) {
  const root = new T.Group(), wall = gridPlane(110, 70, 2.3, .17); wall.position.z = -3.6; root.add(wall);
  const ph = phone(tex('v-styles')), play = player(ph); root.add(ph); tex('s-text');
  const Lm = new T.MeshStandardMaterial({ color: 0xf2f6f8, roughness: .5, metalness: .0, envMapIntensity: .9 }), Lg = {};
  const word = k => { if (Lg[k]) return Lg[k]; const d = A.letters[k], pts = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(new T.Vector2(a[i], a[i + 1])); return o; }, sp = d.g.map(q => { const s = new T.Shape(pts(q[0])); s.holes = q.slice(1).map(h => new T.Path(pts(h))); return s; });
    const g = new T.ExtrudeGeometry(sp, { depth: 420, bevelThickness: 26, bevelSize: 12, bevelOffset: -12, bevelSegments: 2, curveSegments: 7 }); const m = mesh(g, Lm); m.userData = d; root.add(m); return Lg[k] = m; };
  const W = [  // имя, ширина, пропорция, старт(x,y,z), место(x,y,z), поворот y
    ['w-links', 3.0, 803 / 720, -4.3, 2.72, -.9, -4.7, 3.1, -1.0, .3], ['w-john', 2.7, 450 / 720, -6.5, 3.15, -1.9, -7.7, 4.6, -1.8, .3], ['w-family', 3.1, 978 / 720, -9.5, -2.5, 1.5, -5.6, -.75, .5, .34], ['w-guide', 3.4, 528 / 720, -7, -7, 2.5, -5.0, -4.2, 1.5, .26],
    ['w-samaria', 2.9, 626 / 720, 4.3, 2.75, -1.1, 4.7, 3.75, -1.1, -.3], ['w-chron', 2.7, 1, 6.5, 3.0, -2.0, 7.9, 3.4, -1.5, -.34], ['w-jesus', 3.3, 626 / 720, 9.5, -1.8, 1.8, 5.1, .25, 1.1, -.3], ['w-map', 2.1, 1091 / 720, 11, -4, -.5, 8.1, -1.3, -.7, -.36], ['w-formats', 3.1, 738 / 720, 7, -7, 2.4, 4.9, -3.6, .9, -.24], ['w-game', 2.0, 997 / 720, 11, -7, -1, 8.0, -5.0, -.4, -.3]
  ].map((w, i) => { const c = card(w[0], w[1], w[2]); root.add(c); return { c, a: w.slice(3, 6), b: w.slice(6, 9), ry: w[9], i }; });
  const ma = mesh(new T.PlaneGeometry(1.75, 1.75 * 360 / 327), new T.MeshBasicMaterial({ map: tex('m-w1'), transparent: true, alphaTest: .4, toneMapped: false }), 1.0, 2.05, .02); ma.material.map = tex('m-w1'); ma.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', ''); }; W[3].c.add(ma);
  const ic = [[5, -3.4, 5.6, .9], [8, -9.2, 2.4, 1], [10, 3.4, 5.9, .9], [9, 9.6, 5.3, 1], [13, -8.6, -2.6, 1.05], [19, 7.3, -7.0, 1.05], [4, -3.3, -6.3, 1.1], [14, 9.9, .9, .9], [6, -9.4, 6.0, .85]].map(([k, x, y, s], i) => { const g = tile(k, s); root.add(g); return { g, x, y, z: -1.6 + (i % 3) * 1.1, i }; });
  return { root, light: { p: [-9, 13, 17], t: [0, 0, -2], i: 2.6, box: 13, r: 5 },
    update(p, k) {
      p = seg(p, .2, 1); const tall = k.asp < .8, t = k.t, open = es(p, .04, .46), go = es(p, .62, .98);
      // буквы — по ширине кадра
      const vh = tall ? 10.6 : 9.5, vw = Math.min(vh * k.asp, 19), lz = -3.25, D0 = vh / (2 * TAN), kz = (D0 - lz) / D0, lw = (tall ? vw * .9 : Math.min(vw * .915, 17)) * kz, top = 4.4;
      for (const m of Object.values(Lg)) m.visible = false;
      const put = (q, x, y, s, i) => { const m = word(q); const u = es(p, .015 + i * .03, .2 + i * .03); m.visible = u < 1; m.scale.set(s, s, s * .9); m.position.set(x, y, lz - .3 - u * u * 1.6); m.rotation.x = -u * 1.75; };
      const cy0 = tall ? 2.15 : 3.15, low = Math.max(0, 104 / k.H - .115) * vh;
      if (tall) { const L = ['a2', 'b2', 'c2'].map(q => lw / word(q).userData.w); let y = cy0 + vh / 2 * kz - .098 * vh * kz - .05; L.forEach((s, i) => { y -= 1456 * s; put(['a2', 'b2', 'c2'][i], -lw / 2, y, s, i); y -= .26; }); }
      else { const a = word('a').userData.w, b = word('b').userData.w, s = lw / (a + b + 620), s2 = lw / word('c').userData.w; let y = cy0 + vh / 2 * kz - Math.max(.115, 104 / k.H) * vh * kz - 1456 * s; put('a', -lw / 2, y, s, 0); put('b', -lw / 2 + (a + 620) * s, y, s, 1); put('c', -lw / 2, y - 1456 * s2 - .34, s2, 2); }
      ph.rotation.set(lerp(.05, 0, open) * (1 - go) + Math.sin(t * .5) * .018 * (1 - go), lerp(-.34, .16, open) * (1 - go) + k.mx * .14 * (1 - go) + Math.sin(t * .4) * .03 * (1 - go), lerp(.018, 0, open) * (1 - go));
      ph.position.y = Math.sin(t * .6) * .07 * (1 - go) + (tall ? lerp(-1.25, 0, open) : lerp(-low, 0, open));
      play('styles', 'v-styles', 0); ph.u.mixT.value = es(p, .56, .8); ph.u.B.value = tex('s-text'); ph.u.dim.value = 1;
      const sq = tall ? .56 : Math.min(1, k.asp / 1.5) * .98 + .02;
      for (const w of W) { const q = w.c, e = clamp(open * 1.25 - w.i % 5 * .05), g = inn(clamp(go * 1.5 - (w.i % 4) * .06)); let [x, y, z] = [0, 1, 2].map(j => lerp(w.a[j], w.b[j], e)); if (tall) { x *= lerp(.62, .5, e); z -= 1.2; y = lerp(y - 1.5, y * 1.05, e); } else { x *= sq; y -= low * (1 - e); }
        q.position.set(x + x * g * 1.5, y + y * g * .8, z + g * 9); q.rotation.set(y * .02, w.ry * (1 - .25 * e) + k.mx * .07, 0); q.scale.setScalar(tall ? .62 : lerp(.86, 1, e)); sway(q, t, w.i); q.position.x += k.mx * z * .12; q.visible = g < .98; }
      for (const o of ic) { const a = es(open, .1 + o.i * .05, .75 + o.i * .02), g = inn(clamp(go * 1.5)); o.g.visible = a > .01 && g < .98; o.g.scale.setScalar(Math.max(.001, a) * (tall ? .7 : 1)); const x = o.x * (tall ? .48 : sq); o.g.position.set(x * (1 + g * 1.4), o.y * lerp(.6, 1, a) * (1 + g * .7), o.z + g * 8); o.g.rotation.set(0, -x * .035 + (1 - a) * 2, 0); sway(o.g, t, o.i + 4, 1.6); }
      const D1 = fit(14.4, tall ? 9.6 : 20.5, k), D2 = PH / (MATCH * 2 * TAN), D = lerp(lerp(D0, D1, open), D2, go);
      return { p: [k.mx * .9 * (1 - go), lerp(cy0, 0, open) + k.my * -.4 * (1 - go), D], l: [0, lerp(cy0, 0, open), 0] };
    } };
}

// =============== 2а. Круг подростков (и финал) ===============
const R = 7.35;
export function kids(A, final = false) {
  const root = new T.Group(), fl = gridPlane(120, 120, 2.6, .2); fl.rotation.x = -Math.PI / 2; root.add(fl);
  const rug = mesh(new T.CircleGeometry(12.6, 96), std(final ? 0x22333b : 0x1b272d, .95), 0, .012, 0); rug.castShadow = false; rug.rotation.x = -Math.PI / 2; root.add(rug); const ring = mesh(new T.RingGeometry(12.3, 12.42, 128), new T.MeshBasicMaterial({ color: C.lime, toneMapped: false }), 0, .02, 0, 0); ring.rotation.x = -Math.PI / 2; ring.visible = final; root.add(ring);
  const G = [[1.35, 1.35], [2.75, 1.92], [1.3, 2.81], [1.75, 2.33], [1.3, 2.81], [1.3, 2.81]], N = final ? ['s-reader', 's-home', 'v-map', 'v-dossier', 'v-guide', 'v-game'] : ['s-text', 'g-game', 'g-social', 'g-comic', 'g-music', 'g-video'];
  const K = G.map(([w, h], i) => {
    const g = new T.Group(), a = i * Math.PI / 3; g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.rotation.y = a + Math.PI; const m = clay(), body = lump(A.people['k' + i], m), head = new T.Group(), hm = lump(A.people['k' + i + 'h'], m);
    const piv = new T.Vector3(0, 5.6, .45); head.position.copy(piv); hm.position.sub(piv); head.add(hm); g.add(body, head);
    let d; if (i === 0 || final) { d = phone(tex(N[i])); d.scale.setScalar(i === 0 ? .36 : .35); } else d = device(N[i], w, h, { r: .16 });
    d.position.set(0, i ? 3.2 : 3.36, i ? 3.34 : 3.85); d.rotation.set(-.98, Math.PI, 0, 'YXZ'); g.add(d); root.add(g); g.updateMatrixWorld(true); const gl = m.userData.u.uGlow.value; d.getWorldPosition(gl); gl.y += .7;
    return { g, m, head, d, i, base: g.position.clone(), turn: 0 };
  });
  K[1].d.u.uvA.value.set(1, 0); const cols = [[.8, .9, 1], [.5, .85, 1.1], [1, .95, .9], [1, .85, .5], [.7, .4, 1.2], [1.2, .5, .6]]; const v = new T.Vector3(), n = new T.Vector3();
  return { root, K, light: { p: [-12, 26, -9], t: [0, 0, 0], i: 2.5, box: 17, r: 4 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8;
      for (const q of K) { const i = q.i, b = Math.sin(t * .9 + i * 1.9); q.g.position.y = b * .025; q.g.rotation.z = Math.sin(t * .5 + i) * .008;
        q.m.userData.u.uGlowC.value.setRGB(...cols[i]).multiplyScalar((final ? 1.5 : 1.35) + Math.sin(t * 2.1 + i * 3) * .12);
        q.head.rotation.x = Math.sin(t * .7 + i * 2.2) * .035; q.head.rotation.y = Math.sin(t * .37 + i * 1.3) * .06; }
      if (!final) {
        K[2].d.u.uvA.value.set(.3636, .6364 - .6 * ((t * .055) % 1 < .5 ? ease(((t * .055) % 1) * 2) : 1 - ease(((t * .055) % 1) * 2 - 1)));
        const look = es(p, .4, .56) * (1 - es(p, .86, .97)); K[0].head.rotation.y += -look * 1.02; K[0].head.rotation.x += -look * .12; K[0].head.rotation.z = look * .16; K[0].d.u.dim.value = 1 - look * .35;
        K[1].d.u.dim.value = 1.02 + Math.sin(t * 3) * .03;
        const up = es(p, 0, .36), down = es(p, .8, 1), w = up * (1 - down), d = K[0].d; d.getWorldPosition(v); n.set(0, 0, 1).transformDirection(d.matrixWorld);
        const Dm = PH * .36 / (MATCH * 2 * TAN), H = fit(tall ? 32 : 23.5, tall ? 21 : 32, k), a = (p - .4) * .22, far = new T.Vector3(Math.sin(a) * H * .2, H * .97, Math.cos(a) * H * (tall ? .1 : .22)), near = v.clone().addScaledVector(n, Dm), pos = near.lerp(far, w), l = v.clone().lerp(new T.Vector3(0, 1.2, tall ? 0 : .2), Math.min(1, w * 1.15));
        const dist = pos.distanceTo(v);
        return { p: pos.toArray(), l: l.toArray(), up: [0, lerp(.6, .1, w), -1], near: Math.max(.1, lerp(dist - .9, .1, es(w, .12, .55))), sx: (tall ? 0 : .36) * w, sy: (tall ? .3 : -.03) * w };
      }
      const look = es(p, .1, .7); for (const q of K) { q.head.rotation.x -= look * .2; q.d.u.dim.value = 1.05; } ring.scale.setScalar(lerp(.6, 1, es(p, 0, .6)));
      const e = es(p, 0, .8), a = lerp(.9, -.35, e), D = fit(tall ? 34 : 22, tall ? 19 : 31, k), pit = lerp(.3, .82, e);
      return { p: [Math.sin(a) * Math.cos(pit) * D, Math.sin(pit) * D, Math.cos(a) * Math.cos(pit) * D], l: [0, 2.6, 0], sx: tall ? 0 : .37, sy: tall ? -.36 : 0 };
    } };
}

// =============== 2б. Стол с десятью устройствами ===============
export function desk(A) {
  const root = new T.Group(), top = gridPlane(120, 90, 3, .15, '#222f36'); top.rotation.x = -Math.PI / 2; root.add(top);
  const m = clay(), g = new T.Group(); g.position.set(0, 0, 9.4); g.rotation.y = Math.PI; const body = lump(A.people.boy, m), head = new T.Group(), hm = lump(A.people.boyh, m), piv = new T.Vector3(0, 3.6, -.7); head.position.copy(piv); hm.position.sub(piv); head.add(hm); g.add(body, head); root.add(g);
  m.userData.u.uGlow.value.set(0, 2.2, 5.2); m.userData.u.uGlowC.value.setRGB(1, 1.05, 1.1).multiplyScalar(2);
  const U = lump(A.people.armU, m), Fo = lump(A.people.armF, m); root.add(U, Fo);
  const cen = phone(tex('s-text')); cen.scale.setScalar(.36); cen.rotation.x = -Math.PI / 2; cen.position.set(-.55, .1, 4.4); root.add(cen);
  const S = [['d1', 3.4, 4.53, -5.2, .2, .1], ['d2', 5.2, 3.64, -9.6, -5.4, .14], ['d4', 5.4, 3.78, 5.9, -4.9, -.1], ['d0', 1.75, 3.78, -1.7, -1.3, -.12], ['d3', 1.75, 3.78, 1.15, -2.3, .1], ['d7', 3.3, 4.4, -2.9, -6.4, -.06], ['d8', 1.7, 3.68, 8.3, .5, .2], ['d5', 1.75, 3.78, -9.8, .9, -.2], ['d6', 1.7, 3.68, 1.5, -7.2, -.12], ['d9', 4.6, 3.22, 5.0, .9, .07]].map(([n, w, h, x, z, r], i) => {
    const d = device('g-' + n, w, h, { r: .14, d: .2, bez: w > 3 ? .16 : .1, c: [0x2a3a42, 0xc9d3d7, 0x33464f, 0xe3e9ec][i % 4], met: .3 }); d.rotation.set(-Math.PI / 2, 0, r); d.position.set(x, .13, z); root.add(d); return { d, hx: x, hz: z, x, z, vx: 0, vz: 0, r, r0: r, rad: Math.hypot(w, h) * .42, i, lift: 0 }; });
  const mug = lump(A.props.mug, clay()); mug.position.set(-6.4, 0, 6.2); mug.rotation.y = 2.2; root.add(mug); const hp = lump(A.props.phones, clay()); hp.position.set(6.7, 0, 5.4); hp.rotation.y = -.5; root.add(hp);
  const hand = new T.Vector3(2, .5, 3), v = new T.Vector3(), sh = new T.Vector3(-1.95, 2.55, -.95).applyAxisAngle(new T.Vector3(0, 1, 0), Math.PI).add(g.position), goal = new T.Vector3(); let hov = 0;
  sh.x = 1.95; const X = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1), Y = new T.Vector3(0, 1, 0), M4 = new T.Matrix4();
  const aim = (o, a, b) => { o.position.copy(a); M4.lookAt(b, a, Y); o.quaternion.setFromRotationMatrix(M4); };
  return { root, light: { p: [-13, 24, -10], t: [0, 0, 0], i: 2.4, box: 17, r: 4 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8, w = es(p, 0, .3) * (1 - es(p, .82, 1)), dt = Math.min(k.dt, .033);
      // рука тянется к указателю; без мыши — сама ищет устройства по кругу
      const auto = k.idle > 2.2 || !k.mouse; if (auto) { const a = t * .55; goal.set(1.2 + Math.sin(a) * 5.4, .55, -.4 + Math.cos(a * 1.37) * 3.6); } else { v.set(k.px, k.py, .5).unproject(k.cam).sub(k.cam.position).normalize(); const s = (.4 - k.cam.position.y) / v.y; if (s > 0 && s < 90) goal.copy(k.cam.position).addScaledVector(v, s); else goal.set(1.2, .55, -.4); }
      hov = damp(hov, w > .6 ? 1 : 0, 4, dt); const gx = goal.x, gz = goal.z; goal.lerp(v.set(2.6, .5, 5.6), 1 - hov); const reach = 7.0; v.copy(goal).sub(sh); v.y = 0; if (v.length() > reach) goal.copy(sh).add(v.setLength(reach)).setY(.5); goal.y = .55; hand.x = damp(hand.x, goal.x, 5.5, dt); hand.y = .55; hand.z = damp(hand.z, goal.z, 5.5, dt);
      const L1 = 3.1, L2 = 3.6; v.copy(hand).sub(sh); const dist = Math.min(v.length(), L1 + L2 - .02), sc = Math.max(1, v.length() / (L1 + L2 - .05)); const ca = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1), ang = Math.acos(ca); v.normalize(); const el = v.clone().applyAxisAngle(Y, -ang * .75).multiplyScalar(L1 * sc).add(sh); el.y = Math.max(.75, el.y - .3); aim(U, sh, el); aim(Fo, el, hand); U.scale.z = sh.distanceTo(el) / 3.1; Fo.scale.z = el.distanceTo(hand) / 3.75;
      const cx = auto ? hand.x : gx, cz = auto ? hand.z : gz;
      for (const o of S) { let fx = (o.hx - o.x) * 7, fz = (o.hz - o.z) * 7; const push = (x, z, r, f) => { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || .01, q = r + o.rad - d; if (q > 0) { fx += dx / d * q * f; fz += dz / d * q * f; return q; } return 0; };
        const q = hov * push(cx, cz, 1.7, 60) + push(hand.x, hand.z, .7, 26); for (const b of S) if (b !== o) push(b.x, b.z, b.rad * .62 - o.rad * .25, 12); push(-.55, 4.4, .7, 20);
        o.vx = (o.vx + fx * dt) * Math.exp(-5.2 * dt); o.vz = (o.vz + fz * dt) * Math.exp(-5.2 * dt); o.x += o.vx * dt; if (!tall) o.x = Math.min(o.x, 9 - o.d.w / 2); o.z += o.vz * dt; o.lift = damp(o.lift, q > 0 ? .35 : 0, 7, dt); o.r = damp(o.r, o.r0 + clamp(o.vx * .05, -.4, .4), 6, dt);
        o.d.position.set(o.x, .13 + o.lift, o.z); o.d.rotation.set(-Math.PI / 2 + clamp(o.vz * .03, -.25, .25), clamp(o.vx * .03, -.25, .25), o.r); }
      head.rotation.y = clamp((-(hand.x)) * .07, -.5, .5); head.rotation.x = clamp((5 - hand.z) * -.02, -.2, .1) + .05; head.rotation.z = Math.sin(t * .6) * .02;
      const H = fit(tall ? 33 : 21.5, tall ? 20 : 33, k), Dm = PH * .36 / (MATCH * 2 * TAN), a = (p - .5) * .16;
      const c = [lerp(-.55, Math.sin(a) * 6 - .4, w), lerp(.2 + Dm, H, w), lerp(4.4, (tall ? .6 : 1.2) + H * .1 * w, w)];
      return { p: c, l: [lerp(-.55, -.4, w), 0, lerp(4.4, tall ? .6 : .9, w)], up: [Math.sin(a) * w * .5, 0, -1], near: Math.max(.1, lerp(Dm - .9, .1, es(w, .1, .6))), sx: (tall ? 0 : -.35) * w, sy: (tall ? .3 : 0) * w };
    } };
}

// =============== 3. Решение: телефон-портал ===============
export function solve() {
  const root = new T.Group(), wall = gridPlane(130, 80, 2.3, .15); wall.position.z = -9; root.add(wall); const ph = phone(tex('s-home')); root.add(ph);
  const N = matchMedia('(max-width:700px)').matches ? 120 : 230, geo = flat(1, 1, .3), body = new T.InstancedMesh(slab(1.03, 1.03, .31, .18, .045), new T.MeshStandardMaterial({ color: 0x33464f, roughness: .42, metalness: .2 }), N), cell = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const c = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19][(i * 7) % 20]; cell[i * 2] = c % 5; cell[i * 2 + 1] = c / 5 | 0; } geo.setAttribute('cell', new T.InstancedBufferAttribute(cell, 2));
  const face = new T.InstancedMesh(geo, new T.ShaderMaterial({ uniforms: { A: { value: tex('icons') } }, vertexShader: 'attribute vec2 cell; varying vec2 u; varying float f; void main(){ u=vec2((cell.x+.02+uv.x*.96)/5.,1.-(cell.y+.98-uv.y*.96)/4.); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); f=clamp((w.z+9.)/12.,0.,1.); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'varying vec2 u; varying float f; uniform sampler2D A; void main(){ gl_FragColor=vec4(texture2D(A,u).rgb*mix(.45,1.06,f),1.); }' }), N);
  body.frustumCulled = face.frustumCulled = false; body.castShadow = true; root.add(body, face); const it = Array.from({ length: N }, (_, i) => ({ s: i % 2 ? 1 : -1, u: Math.floor(i / 2) / (N / 2) + rnd(-.004, .004), dy: rnd(-1, 1), dr: rnd(-1, 1), z: rnd(.62, 1.05), a: rnd(0, TAU) })), o = new T.Object3D(), off = new T.Matrix4().makeTranslation(0, 0, .097), M = new T.Matrix4();
  const spark = new T.PointLight(C.lime, 0, 14, 1.6); spark.position.set(0, 0, 2.2); root.add(spark); let fl = 0;
  return { root, light: { p: [-8, 13, 18], t: [0, 0, -4], i: 2.3, box: 15, r: 5 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8, on = es(p, .08, .34), w = es(p, 0, .3) * (1 - inn(seg(p, .84, 1))); fl += k.dt * .042;
      ph.u.time.value = t; ph.u.portal.value = on; spark.intensity = on * 34; ph.rotation.set(Math.sin(t * .5) * .02 * w, (Math.sin(t * .33) * .12 + k.mx * .16) * w, 0); ph.position.y = Math.sin(t * .7) * .06 * w; ph.u.dim.value = 1;
      for (let i = 0; i < N; i++) { const q = it[i], u = (q.u + fl) % 1, live = clamp((on * 1.5 - (1 - u)) * 5 + 0), wd = 1 - ease(seg(u, .55, .95));
        const r = u < .36 ? lerp(21, 5.5, out(u / .36)) : u < .86 ? lerp(5.5, 4.4, (u - .36) / .5) : lerp(4.4, .2, inn((u - .86) / .14)), th = q.s < 0 ? Math.PI + 1.5 * Math.PI * ease(seg(u, .12, .9)) : -1.5 * Math.PI * ease(seg(u, .12, .9));
        const y0 = q.s * 4.4, y = lerp(y0, 0, ease(seg(u, .1, .86))) + q.dy * 1.45 * wd; const rr_ = r + q.dr * .95 * wd;
        o.position.set(Math.cos(th) * rr_ * (tall ? .62 : 1), y * (tall ? 1.25 : 1), Math.sin(th) * rr_ + .25); const sc = q.z * lerp(1, .12, ease(seg(u, .88, 1))) * Math.max(.0001, live) * (tall ? .8 : 1); o.scale.setScalar(sc);
        o.rotation.set(Math.sin(t * .5 + q.a) * .28 * wd, Math.cos(th) * -.35 + Math.sin(t * .4 + q.a * 2) * .3 * wd, Math.sin(q.a + t * .3) * .3 * wd); o.updateMatrix(); body.setMatrixAt(i, o.matrix); face.setMatrixAt(i, M.multiplyMatrices(o.matrix, off)); }
      body.instanceMatrix.needsUpdate = face.instanceMatrix.needsUpdate = true;
      const D = lerp(PH / (MATCH * 2 * TAN), fit(tall ? 18.5 : 13.6, tall ? 9 : 19, k), w), end = inn(seg(p, .84, 1)), a = (p - .5) * .5 * w;
      return { p: [Math.sin(a) * D, Math.sin(p * 3) * .8 * w, lerp(Math.cos(a) * D, 1.2, end)], l: [0, 0, 0], sx: tall ? 0 : .36 * w, sy: tall ? .33 * w : 0 };
    } };
}

// =============== 4. Мастерская: от стола автора к столу читателя ===============
function pencils(root, A) {
  const wood = std(0xe2b985, .8), dark = std(0x26343b), hex = new T.CylinderGeometry(.1, .1, 3.1, 6), cone = new T.ConeGeometry(.1, .34, 6), tip = new T.ConeGeometry(.035, .12, 6);
  return (x, z, r, c) => { const g = new T.Group(); g.add(mesh(hex, std(c, .45)), mesh(cone, wood, 0, 1.72, 0), mesh(tip, dark, 0, 1.84, 0), mesh(new T.CylinderGeometry(.1, .1, .22, 12), std(0xaeb8bd, .3, .8), 0, -1.6, 0)); g.rotation.set(Math.PI / 2, 0, r, 'YXZ'); g.rotation.y = r; g.position.set(x, .1, z); root.add(g); return g; };
}
function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const paper = (root, x, z, w, h, r, f, y = .02) => { const m = mesh(new T.BoxGeometry(w, .02, h), std(0xffffff, .95)); m.material.map = canvasTex(512, Math.round(512 * h / w), f); m.position.set(x, y, z); m.rotation.y = r; root.add(m); return m; };
const lineArt = (x, w, h) => { x.fillStyle = '#efece3'; x.fillRect(0, 0, w, h); x.strokeStyle = '#26343b'; x.lineWidth = 3; x.lineJoin = x.lineCap = 'round'; };
function creator(root, A, X) {
  const L = o => { o.position.x += X; root.add(o); return o; }, P = pencils(root, A);
  L(mesh(slab(17, 11, .5, .12, .05), std(0x24474a, .9), 0, 0, 0)).rotation.x = -Math.PI / 2; root.children.at(-1).position.set(X, .0, .6); root.children.at(-1).castShadow = false;
  const mat = mesh(new T.PlaneGeometry(16.2, 10.2), std(0xffffff, .95, 0, { map: canvasTex(1024, 645, (x, w, h) => { x.fillStyle = '#24474a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(184,224,38,.28)'; for (let i = 0; i <= 32; i++) { x.lineWidth = i % 4 ? 1 : 2.4; x.beginPath(); x.moveTo(i * w / 32, 0); x.lineTo(i * w / 32, h); x.stroke(); if (i <= 20) { x.beginPath(); x.moveTo(0, i * h / 20); x.lineTo(w, i * h / 20); x.stroke(); } } }) }), X, .068, .6); mat.rotation.x = -Math.PI / 2; mat.castShadow = false; root.add(mat);
  [[-6.2, 3.4, .5, 0xb8e026], [-5.4, 3.9, .75, 0xc96f3b], [6.6, 3.6, -.7, 0x5b5fa8], [2.2, 4.9, 1.35, 0xf0b43c]].forEach(q => P(X + q[0], q[1], q[2], q[3]));
  paper(root, X - 7.2, -.6, 3.6, 4.8, .22, (x, w, h) => { lineArt(x, w, h); x.strokeRect(34, 34, w - 68, h * .36); x.strokeRect(34, h * .45, w * .4, h * .22); x.strokeRect(w * .52, h * .45, w * .41, h * .22); x.strokeRect(34, h * .71, w - 68, h * .24); x.beginPath(); x.ellipse(w * .5, h * .27, 84, 26, 0, 0, 7); x.moveTo(w * .5 - 84, h * .27); x.lineTo(w * .5 - 76, h * .36); x.moveTo(w * .5 + 84, h * .27); x.lineTo(w * .5 + 76, h * .36); x.moveTo(130, h * .15); x.arc(116, h * .15, 14, 0, 7); x.moveTo(116, h * .17); x.lineTo(104, h * .34); x.lineTo(140, h * .34); x.closePath(); x.moveTo(400, h * .17); x.arc(386, h * .17, 14, 0, 7); x.moveTo(386, h * .19); x.lineTo(400, h * .3); x.lineTo(352, h * .33); x.stroke(); x.lineWidth = 2; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(60, h * .75 + i * 17); x.bezierCurveTo(180, h * .72 + i * 17, 330, h * .79 + i * 17, w - 60, h * .75 + i * 17); x.stroke(); } }, .09);
  paper(root, X + 7.3, -.4, 3.5, 3.5, -.3, (x, w, h) => { lineArt(x, w, h); x.beginPath(); for (let i = 0; i < 9; i++) { const y = h * .9 - i * 40; x.moveTo(60 + i * 12, y); x.bezierCurveTo(180, y - 60, 300, y + 50, w - 60 - i * 14, y - 20); } x.stroke(); x.strokeStyle = '#c96f3b'; x.lineWidth = 6; x.setLineDash([14, 14]); x.beginPath(); x.moveTo(90, h * .8); x.bezierCurveTo(200, h * .5, 300, h * .7, 410, h * .24); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(410, h * .24, 13, 0, 7); x.stroke(); }, .09);
  const te = lump(A.props.temple, clay()); te.position.set(X + 7.4, 0, -5.4); te.rotation.y = -.5; te.scale.setScalar(1.35); root.add(te); const mg = lump(A.props.mug, clay()); mg.position.set(X + 7.6, 0, 2.2); mg.scale.setScalar(1.15); root.add(mg);
  const cup = new T.Group(); cup.add(mesh(new T.CylinderGeometry(.82, .74, 1.9, 40, 1, true), std(0xdfe5e6, .6, 0, { side: T.DoubleSide }), 0, .95, 0), mesh(new T.CylinderGeometry(.74, .74, .1, 40), std(0x33464f), 0, .05, 0)); [0xb8e026, 0xf0b43c, 0x2d7f83, 0xc96f3b, 0xe9eef0].forEach((c, i) => { const b = mesh(new T.CylinderGeometry(.075, .06, 3.4, 10), std(c, .5), Math.cos(i * 1.3) * .36, 2, Math.sin(i * 1.3) * .36); b.rotation.set(Math.sin(i * 1.3) * .16, 0, -Math.cos(i * 1.3) * .16); cup.add(b); const h = mesh(new T.SphereGeometry(.14, 12, 10), std(i % 2 ? 0x3b2a20 : 0x26343b), b.position.x * 1.7, 3.75, b.position.z * 1.7); h.scale.y = 1.9; cup.add(h); }); cup.position.set(X - 5.4, 0, -6); root.add(cup);
  const lamp = new T.Group(), met = std(0x26343b, .35, .6); lamp.add(mesh(new T.CylinderGeometry(1.1, 1.2, .22, 40), met, 0, .11, 0)); const rod = (a, b) => { const d = new T.Vector3().subVectors(b, a), m = mesh(new T.CylinderGeometry(.08, .08, d.length(), 12), met); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); lamp.add(m); }, a = new T.Vector3(0, .2, 0), b = new T.Vector3(-1.5, 4.2, -.4), c = new T.Vector3(1.6, 6.8, .9); rod(a, b); rod(b, c); lamp.add(mesh(new T.SphereGeometry(.16, 16, 12), met, b.x, b.y, b.z)); const hd = new T.Group(); hd.add(mesh(new T.CylinderGeometry(.3, 1.05, 1.15, 40, 1, true), std(C.lime, .45, 0, { side: T.DoubleSide })), mesh(new T.SphereGeometry(.4, 20, 14), new T.MeshBasicMaterial({ color: 0xfff1cf, toneMapped: false }), 0, -.3, 0, 0)); hd.position.copy(c); hd.rotation.set(-.35, 0, .5); lamp.add(hd); lamp.position.set(X - 9.6, 0, -6.6); root.add(lamp);
}
function student(root, A, X) {
  const pad = lump(A.props.pad, clay()); pad.position.set(X - 7.4, 0, 2.6); pad.rotation.y = .5; pad.scale.setScalar(1.25); root.add(pad); const hp = lump(A.props.phones, clay()); hp.position.set(X + 8, 0, -3.6); hp.scale.setScalar(1.5); hp.rotation.y = -.7; root.add(hp); const ms = lump(A.props.mouse, clay()); ms.position.set(X + 6.4, .06, 2.7); ms.rotation.y = -.25; ms.scale.setScalar(1.15); root.add(ms);
  const mp = mesh(slab(5.4, 4.6, .4, .06, .02), std(0x2a3a42, .95), X + 6.5, .03, 2.8); mp.rotation.set(-Math.PI / 2, 0, -.2); mp.castShadow = false; root.add(mp);
  const kb = new T.Group(), rows = [14, 14, 13, 12, 9], n = rows.reduce((a, b) => a + b), key = slab(.56, .56, .12, .3, .07, 2); key.rotateX(-Math.PI / 2); const K = new T.InstancedMesh(key, std(0xffffff, .6), n), o = new T.Object3D(), c = new T.Color(); let i = 0; rows.forEach((m, r) => { const W = 14 * .66; let x = -W / 2; for (let j = 0; j < m; j++) { const w = r === 4 && j === 3 ? 6 : (W / .66 - (r === 4 ? 6 + m - 1 : 0) - (r === 4 ? 0 : m)) > 0 && (j === m - 1 || j === 0) ? 1 + (r === 4 ? 0 : (14 - m) / 2) : 1; o.position.set(x + w * .33, .5, (r - 2) * .66); o.scale.set((w * .66 - .1) / .56, 1, 1); o.updateMatrix(); K.setMatrixAt(i, o.matrix); K.setColorAt(i, c.set(r === 2 && j === 0 || r === 4 && j === 3 ? C.lime : (i * 7) % 5 ? 0x33464f : 0x22323a)); x += w * .66; i++; } }); K.castShadow = K.receiveShadow = true; kb.add(K, mesh(slab(9.7, 3.7, .3, .3, .06), std(0x18242a, .4, .3)).rotateX(-Math.PI / 2).translateZ(.2)); const gl = mesh(slab(9.9, 3.9, .34, .05, .02), new T.MeshBasicMaterial({ color: 0xb8e026, toneMapped: false }), 0, .05, 0, 0); gl.rotation.x = -Math.PI / 2; kb.add(gl); kb.position.set(X - .6, 0, 4.3); kb.rotation.y = .07; root.add(kb);
  [[0x8f3a3f, 4.2, 3], [0x2d7f83, 3.9, 2.8], [0xdfe5e6, 3.7, 2.7], [0xf0b43c, 3.4, 2.5]].forEach(([col, w, d], j) => { const b = new T.Group(); b.add(mesh(slab(w, d, .1, .5, .05), std(col, .7)), mesh(new T.BoxGeometry(w - .1, d - .12, .36), std(0xf4efe2, .95), .08, 0, 0)); b.rotation.set(-Math.PI / 2, 0, (j % 2 ? -.12 : .1) + j * .05); b.position.set(X + 9.6, .26 + j * .51, -8.2); root.add(b); });
  const can = new T.Group(); can.add(mesh(new T.CylinderGeometry(.62, .62, 2.1, 40), std(0xb8e026, .3, .35), 0, 1.2, 0), mesh(new T.CylinderGeometry(.5, .62, .16, 40), std(0xc6d0d5, .25, .9), 0, 2.33, 0), mesh(new T.CylinderGeometry(.62, .5, .16, 40), std(0xc6d0d5, .25, .9), 0, .08, 0), mesh(new T.CylinderGeometry(.625, .625, .55, 40), std(0x19252a, .4), 0, 1.25, 0)); can.position.set(X - 4.7, 0, -4.6); root.add(can);
  const mon = device('g-game', 12.6, 8.8, { r: .12, d: .5, bez: .22, c: 0x141d22, met: .3 }); mon.u.dim.value = .8; mon.position.set(X + .4, 7.2, -9.4); mon.rotation.x = -.04; root.add(mon, mesh(new T.CylinderGeometry(.3, .4, 3, 20), std(0x18242a, .4, .4), X + .4, 1.6, -9.8), mesh(slab(5, 2.6, .5, .2, .06), std(0x18242a, .4, .4), X + .4, .1, -9.6).rotateX(-Math.PI / 2)); return mon;
}
export function make(A) {
  for (const n of ['v-install', 'v-styles', 's-shop']) tex(n);
  const root = new T.Group(), SX = 35, top = gridPlane(190, 80, 3, .13, '#253239'); top.rotation.x = -Math.PI / 2; top.position.x = SX / 2; root.add(top); creator(root, A, 0); const mon = student(root, A, SX);
  const wash = [new T.PointLight(0xffd9a0, 260, 26, 1.7), new T.PointLight(0x6f7dff, 260, 30, 1.7)]; wash[0].position.set(-7.6, 6.2, -4.6); wash[1].position.set(SX - 9, 6, -7); root.add(...wash); const lime = new T.PointLight(C.lime, 160, 24, 1.7); lime.position.set(SX + 9, 5, -7); root.add(lime);
  const tab = device('g-studio', 7.0, 5.0, { r: .22, d: .26, bez: .2, c: 0x1a262c, met: .4 }), ph = phone(tex('s-shop')), play = player(ph); root.add(tab, ph);
  const Fl = [['w-map', 1.9, 1091 / 720, -4.5, 7.7, -1.6], ['w-jesus', 2.7, 626 / 720, 5.5, 5.9, -1.3], ['w-family', 2.2, 978 / 720, -4.6, 1.3, 1.4], ['w-chron', 2.1, 1, 6.1, 3.0, .7], ['ill-cyber', 1.35, 1378 / 620, -1.6, 8.6, -2.6], ['w-game', 1.6, 997 / 720, 3.4, 8.0, -2.4], ['ill-dino', 1.2, 1378 / 620, 8.0, 5.2, -2.7]].map(([n, w, r, x, y, z], i) => { const c = card(n, w, r); root.add(c); return { c, x, y, z, i }; }).concat([[17, .1, 8.0, -2], [18, .8, 7.9, -1.4], [6, 2.2, 8.9, -1.5], [9, 7.4, 7.2, -1]].map(([k, x, y, z], i) => { const c = tile(k, .95); root.add(c); return { c, x, y, z, i: i + 7 }; }));
  // картинка, рассыпанная на клетки, перетекает с планшета в телефон
  const NX = 8, NY = 12, N = NX * NY, q = new T.PlaneGeometry(1, 1), cell = new Float32Array(N * 2); for (let i = 0; i < N; i++) { cell[i * 2] = i % NX; cell[i * 2 + 1] = i / NX | 0; } q.setAttribute('cell', new T.InstancedBufferAttribute(cell, 2)); const bits = new T.InstancedMesh(q, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { A: { value: tex('ill-anime') }, glow: { value: 0 } }, vertexShader: 'attribute vec2 cell; varying vec2 u; varying vec2 e; void main(){ e=uv; u=(cell+uv)/vec2(8.,12.); u.y=.3+u.y*.62; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; varying vec2 e; uniform sampler2D A; uniform float glow; void main(){ vec2 d=min(e,1.-e); float b=1.-smoothstep(0.,.09,min(d.x,d.y)); gl_FragColor=vec4(mix(texture2D(A,u).rgb,vec3(.72,.88,.15),b*glow),1.); }' }), N); bits.frustumCulled = false; root.add(bits); const o = new T.Object3D(), pa = new T.Vector3(), pb = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion();
  return { root, ph, light: { p: [-10, 21, 13], t: [0, 0, 0], i: 2.1, box: 16, r: 5, follow: 1 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8, s2 = es(p, .19, .31), mv = es(p, .47, .6), s4 = es(p, .72, .82), X = SX * mv;
      const base = new T.Vector3(0, 4.35, .4);
      // планшет
      tab.position.set(lerp(0, -2.0, s2), 4.35 + Math.sin(t * .7) * .06 + s2 * .1, lerp(.4, .7, s2)); tab.rotation.set(-.34, lerp(-.1, .16, s2) + Math.sin(t * .4) * .015, lerp(0, .085, s2)); tab.scale.setScalar(1); tab.visible = mv < .98; tab.u.dim.value = 1;
      for (const f of Fl) { const a = es(p, f.i * .009, .1 + f.i * .009) * (1 - es(p, .2 + f.i * .004, .3)); f.c.visible = a > .01; f.c.position.set(f.x * lerp(.3, 1, a) * (tall ? .56 : 1), lerp(3.5, f.y, a), f.z); f.c.rotation.set(-.24, -f.x * .045, 0); f.c.scale.setScalar(Math.max(.001, a) * (tall ? .74 : 1)); sway(f.c, t, f.i, 1.2); }
      // телефон
      const inn_ = es(p, .19, .32); ph.visible = inn_ > .003; const px = lerp(11, 3.3, inn_), big = lerp(.7, 1, mv * .35 + s4 * .65); ph.scale.setScalar(big * .84); ph.position.set(lerp(px, 0, mv) + X, lerp(4.5, 4.7, mv) + Math.sin(t * .6 + 1) * .06 + s4 * .2, lerp(1.0, 1.4, mv) + s4 * 2); ph.rotation.set(lerp(-.34, -.2, s4), lerp(lerp(-1.4, -.2, inn_), .22, mv) + Math.sin(t * .37) * .03 + k.mx * .06, lerp(-.05, 0, mv));
      const fly = seg(p, .3, .44), got = es(p, .425, .455);
      if (p < .46) { ph.show(tex('s-shop')); ph.u.B.value = tex('v-install'); ph.u.mixT.value = got; } else if (p < .735) { ph.u.mixT.value = 0; if (p < .59) ph.show(tex('v-install')); else play('install', 'v-install', .4); ph.u.B.value = tex('v-styles'); ph.u.mixT.value = es(p, .7, .735); } else { ph.u.mixT.value = 0; play('styles', 'v-styles', .2); }
      bits.visible = fly > 0 && fly < 1; bits.material.uniforms.glow.value = Math.sin(fly * Math.PI);
      if (bits.visible) { tab.updateMatrixWorld(); ph.updateMatrixWorld(); tab.getWorldQuaternion(qa); ph.getWorldQuaternion(qb); for (let i = 0; i < N; i++) { const cx = i % NX, cy = i / NX | 0, d = ((cx * .5 + (NY - cy) * .35) / 9) * .42 + ((i * 37) % 11) / 110, u = ease(clamp((fly - d) / .48)); pa.set(-2.55 + (cx + .5) * .505, .28 + (cy + .5 - NY / 2) * .178 + .85, .17); tab.localToWorld(pa); pb.set((cx + .5 - NX / 2) * PW / NX, 1.0 + (cy + .5) * 3.2 / NY, .3); ph.localToWorld(pb); const ar = Math.sin(u * Math.PI); o.position.lerpVectors(pa, pb, u); o.position.y += ar * (1.7 + ((i * 13) % 7) * .16); o.position.z += ar * (1.3 + ((i * 29) % 5) * .22); o.quaternion.slerpQuaternions(qa, qb, u); o.rotateX(ar * 3.1 * (i % 2 ? 1 : -1)); o.rotateY(ar * 1.2); const a = seg(fly, 0, .06) * (1 - seg(fly, .95, 1)); o.scale.set(lerp(.5, PW / NX * ph.scale.x, u), lerp(.176, 3.2 / NY * ph.scale.x, u) * (1 - ar * .1), 1).multiplyScalar(Math.max(.001, a) * .98); o.updateMatrix(); bits.setMatrixAt(i, o.matrix); } bits.instanceMatrix.needsUpdate = true; }
      wash[0].intensity = 260 * (1 - mv); wash[1].intensity = 300 * mv; lime.intensity = 200 * mv; mon.u.dim.value = lerp(.8, .5, s4);
      const D = lerp(lerp(fit(12.8, tall ? 10.4 : 21, k), fit(11.5, tall ? 9.8 : 20, k), s2), fit(tall ? 14 : 11, tall ? 7.4 : 15, k), mv), D4 = lerp(D, fit(tall ? 13.4 : 9.6, tall ? 7 : 13, k), s4), pit = lerp(lerp(.5, .42, s2), lerp(.36, .14, s4), mv), cx = lerp(lerp(0, .4, s2), SX, mv) + Math.sin(mv * Math.PI) * 0, yaw = lerp(lerp(-.16, .12, es(p, 0, .4)), lerp(-.2, .0, s4), mv), ly = lerp(lerp(4.5, 4.4, s2), lerp(4.5, 4.9, s4), mv), arc = Math.sin(mv * Math.PI) * 7;
      this.light.t = [cx, 0, 0]; return { p: [cx + Math.sin(yaw) * (D4 + arc), ly + Math.sin(pit) * (D4 + arc), Math.cos(yaw) * Math.cos(pit) * (D4 + arc)], l: [cx, ly, .6], sx: tall ? 0 : .38, sy: tall ? .26 : .02, roll: Math.sin(mv * Math.PI) * -.05, near: .3 };
    } };
}

// =============== 5. Пять форматов ===============
export function formats(A) {
  const root = new T.Group(), wall = gridPlane(130, 80, 2.3, .16); wall.position.z = -7.5; root.add(wall); const ph = phone(tex('v-styles')), play = player(ph); root.add(ph);
  const S = [0, 1, 2, 3, 4].map(() => add(root, new T.Group())), O = S.map(() => []); const put = (j, m, x, y, z, ry = 0, s = 1) => { S[j].add(m); O[j].push({ m, x, y, z, ry, s, i: O[j].length }); return m; };
  [['ill-dino', -2.9, .35, -2.4, .3], ['ill-lowpoly', 3.1, .5, -1.7, -.2], ['ill-cyber', 5.7, -.1, -3.4, -.3], ['ill-cube', 8.6, -.7, -5.2, -.4]].forEach(([n, x, y, z, r]) => put(0, card(n, 3.5, 1378 / 620, { r: .3 }), x, y, z, r));
  [['w-samaria', 3.5, 626 / 720, -3.2, 3.0, -1.4, .3], ['w-links', 3.0, 803 / 720, -3.1, -2.9, -1.2, .3], ['w-john', 3.5, 450 / 720, 4.9, 3.5, -1.6, -.34], ['w-family', 3.3, 978 / 720, 5.2, -1.2, .7, -.36]].forEach(([n, w, a, x, y, z, r]) => put(1, card(n, w, a), x, y, z, r));
  // рельеф из шестигранников: цвета сняты с карты приложения
  const im = tex('w-map'); const hexG = new T.CylinderGeometry(.115, .115, 1, 6); hexG.translate(0, .5, 0); const HX = 74, HZ = 88, land = new T.InstancedMesh(hexG, new T.MeshStandardMaterial({ roughness: .75, envMapIntensity: .5 }), HX * HZ), o = new T.Object3D(); land.castShadow = land.receiveShadow = true; const LG = new T.Group(); LG.add(land); let hs = [];
  const ti = new Image(); ti.src = 'img/terrain.png'; land.ready = ti.decode().then(() => { const c = document.createElement('canvas'); c.width = 90; c.height = 125; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(ti, 0, 0); const d = x.getImageData(0, 0, 90, 125).data, col = new T.Color(); for (let i = 0; i < HX * HZ; i++) { const u = i % HX, v = i / HX | 0, px = Math.min(89, 4 + (u + (v % 2) * .5) / HX * 82 | 0), py = Math.min(124, 3 + v / HZ * 112 | 0), q = (py * 90 + px) * 4, [r, g, b] = [d[q], d[q + 1], d[q + 2]], sea = b > r + 22 && b > g - 6, gray = 1 - Math.min(1, (Math.max(r, g, b) - Math.min(r, g, b)) / 70), n = Math.sin(u * .9 + v * .37) * Math.sin(v * .8 - u * .21) * .5 + .5, j = Math.abs(Math.sin(u * 12.9 + v * 78.2) * 43758) % 1; hs.push({ x: (u + (v % 2) * .5 - HX / 2) * .2, z: (v - HZ / 2) * .173, h: sea ? .12 : .24 + gray * gray * 1.5 * (.45 + n * .8) + j * .1, d: Math.hypot(u - HX * .56, v - HZ * .42) / 60 + j * .06 }); col.setRGB(r / 255, g / 255, b / 255, T.SRGBColorSpace).multiplyScalar(sea ? .95 : .95 + j * .28); land.setColorAt(i, col); } land.instanceColor.needsUpdate = true; hs.last = -1; });
  LG.position.set(.6, -4.2, -.6); S[2].add(LG); const pin = (x, z, c) => { const g = new T.Group(); g.add(mesh(new T.SphereGeometry(.24, 20, 16), std(c, .3), 0, 1.5, 0), mesh(new T.ConeGeometry(.17, .62, 16), std(c, .3), 0, 1.13, 0)); g.children[1].rotation.x = Math.PI; g.position.set(x, .6, z); LG.add(g); return g; }; const pins = [pin(-3.4, -2.2, C.lime), pin(3.8, -4.1, 0xffffff), pin(4.6, 2.6, C.lime), pin(-3.6, 3.4, 0xffffff)];
  const mb = new T.MeshBasicMaterial({ map: tex('m-w3'), transparent: true, alphaTest: .35, toneMapped: false }); mb.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <colorspace_fragment>', ''); }; const guy = mesh(new T.PlaneGeometry(6.0, 6.0 * 360 / 321), mb); put(3, guy, 5.4, -1.9, .9, -.12); put(3, card('w-guide', 4.4, 528 / 720), 4.9, 3.2, -1.2, -.26);
  [0, 1, 2, 3, 4].forEach(i => put(4, card('p' + i, 2.9, 1.2, { r: .22, d: .12, c: 0xf2e7cd, bez: .12 }), 0, 0, 0)); O[4].forEach((q, i) => q.i = i);
  const NM = [['viewer', 'v-viewer'], ['dossier', 'v-dossier'], ['map', 'v-map'], ['guide', 'v-guide'], ['game', 'v-game']]; NM.forEach(n => tex(n[1]));
  return { root, light: { p: [-9, 14, 17], t: [0, -1, -3], i: 2.5, box: 14, r: 5 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8, q = clamp(p * 5, 0, 4.999), j = Math.floor(q), f = q - j, turn = j < 4 ? ease(seg(f, .78, 1)) : 0, pre = j > 0 ? 0 : 1, show = turn > .5 ? j + 1 : j;
      play(NM[show][0], NM[show][1], show === 0 ? .2 : show === 4 ? 2.4 : .3); this.active = show; const half = turn > .5 ? turn - 1 : turn;
      ph.rotation.set(-.02 + Math.sin(t * .5) * .015, (show % 2 ? .24 : -.24) + half * Math.PI * 2 * .5 + Math.sin(t * .37) * .03 + k.mx * .08, half * .12); ph.position.set(0, Math.sin(t * .6) * .06, Math.sin(turn * Math.PI) * 1.5); ph.u.dim.value = 1;
      S.forEach((g, i) => { const a = i === show ? (turn > .5 ? ease((turn - .5) * 2) : i === j ? (i === 0 ? es(p, 0, .035) : 1) * (1 - ease(Math.min(1, turn * 2))) : 0) : 0; g.visible = a > .004; if (!g.visible) return; g.a = a; const sc = tall ? .6 : 1;
        for (const e of O[i]) { const b = ease(clamp(a * 1.5 - e.i * .1)); if (i === 4) { const lp = (t * .32 + e.i) % 5, th = lp - 1, fl = lp > 4 ? (lp - 4) : 0; const c = th + (fl ? -fl * 4 : 0); e.m.position.set((tall ? (c - 1) * 1.7 : c * 2.85) * lerp(.15, 1, b), -2.7 - Math.abs(c - 1) * .26 + (fl ? Math.sin(fl * Math.PI) * 1.2 : 0), lerp(-3, 2.2 - Math.abs(c - .4) * .6 - (fl ? Math.sin(fl * Math.PI) * 6 : 0), b)); e.m.rotation.set(0, -c * .1, (1 - c) * .05); e.m.scale.setScalar(Math.max(.001, b) * sc); continue; }
          e.m.position.set(e.x * lerp(.12, 1, b) * (tall ? .5 : 1), e.y * lerp(.3, 1, b), lerp(-3, e.z, b)); e.m.rotation.set(0, lerp(e.ry * 4, e.ry, b), 0); e.m.scale.setScalar(Math.max(.001, b) * (tall ? .66 : 1)); sway(e.m, t, e.i + i, 1.1); } });
      if (S[2].visible && hs.length) { const a = S[2].a, key = Math.round(a * 200); if (hs.last !== key) { hs.last = key; for (let i = 0; i < hs.length; i++) { const h = hs[i]; o.position.set(h.x, 0, h.z); o.scale.set(1, Math.max(.001, h.h * out(clamp(a * 2 - h.d))), 1); o.updateMatrix(); land.setMatrixAt(i, o.matrix); } land.instanceMatrix.needsUpdate = true; land.computeBoundingSphere(); } LG.rotation.set(.3, Math.sin(t * .16) * .14 - .1 + (f - .5) * .3, 0); LG.scale.setScalar(tall ? .56 : 1.02); LG.position.set(tall ? 0 : .3, tall ? -4 : -5.1, tall ? -.2 : -1.6); pins.forEach((g, i) => { g.position.y = .35 + Math.abs(Math.sin(t * 1.1 + i)) * .16 + (1 - out(clamp(a * 2 - .6))) * 5; g.visible = a > .35; }); }
      const zoom = [0, .2, 1.2, .3, 0][show], D = fit(tall ? 19.4 : 11.6, tall ? 7.6 : 19, k) + zoom - Math.sin(f * Math.PI) * .7, a = (show % 2 ? -.1 : .1) * Math.sin(f * Math.PI);
      const hgt = lerp(0, 2.6, (show === 2 ? 1 : 0) * S[2].a || 0); return { p: [Math.sin(a) * D, .25 + hgt + k.my * -.3, Math.cos(a) * D], l: [0, -.05, 0], sx: tall ? 0 : .3, sy: tall ? .35 : 0 };
    } };
}

// =============== 6. Что ещё смогут создать авторы ===============
export function ideas() {
  const root = new T.Group(), fl = gridPlane(120, 120, 2.3, .17); fl.rotation.x = -Math.PI / 2; fl.position.y = -5.4; root.add(fl); const ph = phone(tex('s-home')); root.add(ph); const R_ = 7.4, Q = Array.from({ length: 7 }, (_, i) => { const c = card('i' + i, 3.7, 672 / 512, { r: .34, d: .16 }); root.add(c); return c; }); const ring = mesh(new T.RingGeometry(R_ - .03, R_ + .03, 160), new T.MeshBasicMaterial({ color: C.lime, toneMapped: false, transparent: true }), 0, -5.36, 0, 0); ring.rotation.x = -Math.PI / 2; root.add(ring);
  const pl = new T.PointLight(C.lime, 60, 16, 1.7); pl.position.set(0, -4.6, 0); root.add(pl);
  return { root, light: { p: [-9, 20, 13], t: [0, -3, 0], i: 2.4, box: 14, r: 5 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8, spin = -p * TAU * .98 + .4 + t * .02; ph.rotation.set(0, Math.sin(p * 5) * .3, 0); ph.position.y = Math.sin(t * .6) * .07; ph.scale.setScalar(.95);
      Q.forEach((c, i) => { const a = spin + i * TAU / 7, e = es(p, i * .045, .14 + i * .045), r = (tall ? 4.7 : R_) * lerp(1.7, 1, e); c.position.set(Math.sin(a) * r, lerp(-9, .15, e) + Math.sin(t * .5 + i) * .12, Math.cos(a) * r); c.rotation.set(0, a, 0); c.scale.setScalar(tall ? .74 : 1); const fr = Math.cos(a); c.u.dim.value = lerp(.35, 1, clamp(fr * .8 + .6)); c.visible = e > .001; });
      const D = fit(tall ? 20 : 14.5, tall ? 10 : 21, k) + 3; return { p: [k.mx * 1.2, 3.6 + k.my * -.5, D], l: [0, -.2, 0], sy: tall ? -.08 : -.2 };
    } };
}

// =============== 7. Миссия: из множества частиц складывается раскрытая книга ===============
export function mission() {
  const root = new T.Group(), fl = gridPlane(140, 140, 2.6, .15); fl.rotation.x = -Math.PI / 2; root.add(fl); const N = matchMedia('(max-width:700px)').matches ? 2600 : 5200, g = new T.BoxGeometry(1, 1, 1), M = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: .5, envMapIntensity: .7 }), N), c = new T.Color(), P = [], o = new T.Object3D(), pal = [0x2d7f83, 0xc96f3b, 0x5b5fa8, 0x8f3a3f, 0xf0b43c, 0xb8e026, 0xf2f6f8]; M.castShadow = M.receiveShadow = true; M.frustumCulled = false; root.add(M);
  const nx = Math.round(Math.sqrt(N * .8 * 2 * 5.2 / 7)), nz = Math.floor(N * .8 / nx); let i = 0; const h = x => { const u = Math.abs(x) / 5.4; return .55 + Math.sin(Math.pow(u, .55) * Math.PI) * 1.15 + u * .35; };
  for (; i < N; i++) { let x, y, z, col, s; if (i < nx * nz) { const a = i % nx, b = i / nx | 0; x = (a + .5) / nx * 10.8 - 5.4; z = (b + .5) / nz * 7.2 - 3.6; if (Math.abs(x) < .1) x += .1; y = h(x); const u = Math.abs(x), ln = Math.floor((z + 3.6) / 7.2 * 21), text = ln > 2 && ln < 19 && ln % 2 === 1 && u > .9 && u < 4.7 - ((ln * 7 + (x > 0 ? 3 : 0)) % 5) * .32; const hl = text && (x > 0 ? ln === 9 || ln === 11 : ln === 5); col = hl ? C.lime : text ? 0x51646d : 0xf4f1e8; if (text) y += .05; if (hl) y += .12; s = 10.8 / nx * .94; } else { const e = i - nx * nz, side = e % 3, q = rnd(-1, 1), l = rnd(0, 1); if (side === 0) { x = q * 5.4; z = 3.66; } else { x = side === 1 ? 5.45 : -5.45; z = q * 3.6; } y = h(x) * l * .96; col = l < .1 ? C.lime : 0xd9d3c2; s = .13; }
    const a = rnd(0, TAU), r = 5.5 + Math.pow(rnd(), .6) * 11; P.push({ x, y, z, s, sx: Math.cos(a) * r, sy: rnd(.3, 4.6), sz: Math.sin(a) * r * .8 - 2, d: Math.hypot(x, z) / 7 * .4 + rnd(0, .16), a, col: new T.Color(col), c0: new T.Color(pal[i % 7]) }); M.setColorAt(i, P[i].c0); }
  const pl = new T.PointLight(0xfff0c8, 0, 18, 1.5); pl.position.set(0, 4.2, 0); root.add(pl); let last = -1;
  return { root, light: { p: [-10, 17, 8], t: [0, 0, 0], i: 2.5, box: 13, r: 5 },
    update(p, k) {
      const t = k.t, tall = k.asp < .8, f = seg(p, .08, .68); const moving = f < 1 || last < 1; if (moving) { for (let i = 0; i < N; i++) { const q = P[i], u = ease(clamp((f * 1.55 - q.d) / .95)), v = 1 - u, a = q.a + t * .06 * v, r = Math.hypot(q.sx, q.sz), sw = v * u * 4; o.position.set(lerp(Math.cos(a) * r, q.x, u) + Math.sin(u * 5 + q.a) * sw * .8, lerp(q.sy + Math.sin(t * .5 + q.a * 3) * .4, q.y, u) + sw * .9, lerp(Math.sin(a) * r * .8 - 2, q.z, u)); o.rotation.set(v * (q.a + t * .3), v * (q.a * 2 + t * .2), 0); const s = lerp(.16 + (i % 5) * .045, q.s, u); o.scale.set(s, i < nx * nz ? lerp(s, .12, u) : s, s); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.lerpColors(q.c0, q.col, ease(seg(u, .5, 1)))); } M.instanceMatrix.needsUpdate = M.instanceColor.needsUpdate = true; } last = f;
      pl.intensity = es(p, .5, .85) * 60; const e = es(p, 0, 1), a = lerp(-.7, .12, e), D = fit(tall ? 22 : 14, tall ? 13 : 19, k), pit = lerp(.44, .72, e); return { p: [Math.sin(a) * Math.cos(pit) * D + k.mx, Math.sin(pit) * D + 1, Math.cos(a) * Math.cos(pit) * D], l: [0, 1, 0], sy: tall ? -.34 : -.42 };
    } };
}

// =============== 8. Программа «1+1»: один ключ становится двумя ===============
export function keys(A) {
  const root = new T.Group(), wall = gridPlane(120, 70, 2.3, .15); wall.position.z = -4.5; root.add(wall); const K = [0, 1].map(() => { const g = new T.Group(), q = lump(A.props.key, clay({ roughness: .28, metalness: .35, envMapIntensity: 1.5 })); q.children[0].position.x -= 1.1; g.add(q); g.scale.setScalar(1.9); root.add(g); return g; });
  return { root, light: { p: [-7, 12, 15], t: [0, 0, -2], i: 3, box: 10, r: 6 },
    update(p, k) { const t = k.t, tall = k.asp < .8, s = es(p, .34, .66), r = es(p, .1, .9);
      K.forEach((g, i) => { const d = i ? 1 : -1; g.position.set(d * s * .5, (tall ? 1.35 : 1.7) * d * -s + Math.sin(t * .7 + i * 2) * .08, d * s * .5); g.rotation.set(lerp(.2, TAU + .25, r) * (i ? 1 : 1) + d * s * .16, Math.sin(t * .5 + i) * .12 + lerp(-.6, -.15, r), .5 - d * s * .32 + k.mx * .08); g.scale.setScalar(tall ? 1.35 : 1.75); });
      K[1].visible = s > .002; const D = fit(tall ? 17 : 10.5, tall ? 8.4 : 17, k); return { p: [k.mx * .8, k.my * -.5, D], l: [0, 0, 0], sx: tall ? 0 : .34, sy: tall ? .3 : 0 }; } };
}
