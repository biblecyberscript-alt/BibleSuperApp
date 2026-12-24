// Кадры 3D-сцены: прокрутка управляет камерой
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// матрица, которая кладёт прямоугольник w×h на четырёхугольник экрана
export function quad(w, h, [p0, p1, p2, p3]) { // TL TR BR BL
  const [x0, y0] = p0, [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const q = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / q, k = (dx1 * sy - sx * dy1) / q;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(8)).join(',')})`;
}
export class Film {
  constructor(cv, name, n) { this.cv = cv; this.x = cv.getContext('2d', { alpha: false }); this.name = name; this.n = n; this.im = []; this.want = 0; this.q = null; this.on = false; this.last = -1; }
  load() { if (this.on) return; this.on = true;
    fetch(`seq/${this.name}.json`).then(r => r.json()).then(j => { this.q = j; this.last = -1; this.redraw?.(); });
    const order = []; for (const s of [this.n, 8, 4, 2, 1]) for (let i = 0; i < this.n; i += s) if (!order.includes(i)) order.push(i);
    if (!order.includes(this.n - 1)) order.splice(1, 0, this.n - 1);
    let k = 0; const next = () => { if (k >= order.length) return; const i = order[k++], m = new Image(); m.decoding = 'async'; m.src = `seq/${this.name}${String(i).padStart(2, '0')}.webp`; const ok = () => { this.im[i] = m; if (Math.abs(i - this.want) < 9) { this.last = -1; this.redraw?.(); } next(); }; m.decode().then(ok, () => next()); }; for (let i = 0; i < 4; i++) next(); }
  near(i) { for (let d = 0; d < this.n; d++) { if (this.im[i - d]) return i - d; if (this.im[i + d]) return i + d; } return -1; }
  // f — дробный номер кадра. Между кадрами картинка масштабируется так, чтобы экран устройства двигался непрерывно
  draw(f, box, dpr) { const W = innerWidth, H = this.cv.clientHeight, k = Math.min(dpr, 1.5), cw = Math.round(W * k), ch = Math.round(H * k); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; this.last = -1; }
    this.want = Math.round(f); const i = Math.min(this.n - 1, Math.floor(f)), t = f - i, key = [f.toFixed(3), box.x.toFixed(1), box.w.toFixed(1)].join('|'); if (key === this.last || !this.q) return; const a = this.im[i] ? i : this.near(i); if (a < 0) return; this.last = key;
    const j = Math.min(this.n - 1, i + 1), Q = this.cur = this.q[i].map((p, n) => p.map((v, m) => v + (this.q[j][n][m] - v) * t)), c = this.x; c.globalAlpha = 1; c.fillStyle = '#0b1114'; c.fillRect(0, 0, cw, ch);
    const put = (n, al) => { const q = this.q[n], mid = z => [(z[0][0] + z[2][0]) / 2, 1 - (z[0][1] + z[2][1]) / 2], s = Math.hypot(Q[3][0] - Q[2][0], Q[3][1] - Q[2][1]) / Math.hypot(q[3][0] - q[2][0], q[3][1] - q[2][1]), [mx, my] = mid(Q), [nx, ny] = mid(q); c.globalAlpha = al; c.drawImage(this.im[n], (box.x + (mx - nx * s) * box.w) * k, (box.y + (my - ny * s) * box.h) * k, box.w * s * k, box.h * s * k); };
    put(a, 1); if (a === i && t > .4 && this.im[j]) { const u = (t - .4) / .6; put(j, u * u * (3 - 2 * u)); } }
  // экран устройства в пикселях окна: TL TR BR BL
  screen(box) { if (!this.cur) return null; const [bl, br, tr, tl] = this.cur; return [tl, tr, br, bl].map(([x, y]) => [box.x + x * box.w, box.y + (1 - y) * box.h]); }
}
export const cover = (W, H, k = 1, ay = .5, ax = .5) => { const s = Math.max(W / 16, H * k / 9) * 1.03, w = s * 16, h = s * 9; return { x: (W - w) * ax, y: (H - h) * ay, w, h }; };
