/* Dot pictures for the health care designs. One cloud re-forms for each question; the cursor pushes the dots. */
const FONT = '"Radio Canada Big", "Trebuchet MS", sans-serif', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fill = (n, x, y, w, h, ink) => {
  const o = document.createElement('canvas'), ow = o.width = 500, oh = o.height = Math.round(500 * h / w), t = o.getContext('2d', { willReadFrequently: true }); ink(t, ow, oh); const px = t.getImageData(0, 0, ow, oh).data;
  const grid = s => { const p = []; let row = 0; for (let b = s / 2; b < oh; b += s * 0.866, row++) for (let a = s * (row % 2 ? 1 : 0.5); a < ow; a += s) if (px[(Math.floor(b) * ow + Math.floor(a)) * 4 + 3] > 128) p.push([a, b]); return p; };
  let lo = 2, hi = 200; for (let i = 0; i < 22; i++) { const s = (lo + hi) / 2; grid(s).length >= n ? lo = s : hi = s; } const p = grid(lo); p.length = n; return { at: p.map(([a, b]) => [x + a * w / ow, y + b * w / ow]), s: lo * w / ow };
};
const cut = (t, f) => { t.globalCompositeOperation = 'destination-out'; f(); t.globalCompositeOperation = 'source-over'; };
const bar = (t, x, y, w, h) => { t.beginPath(); t.roundRect(x, y, w, h, h / 2); t.fill(); };
const SHAPES = {
  paper: [1.05, (t, w, h) => { t.beginPath(); t.roundRect(w * 0.12, 0, w * 0.76, h, w * 0.06); t.fill(); cut(t, () => { for (let i = 0; i < 4; i++) bar(t, w * 0.25, h * (0.14 + i * 0.2), w * (i === 3 ? 0.28 : 0.5), h * 0.085); }); }],
  tool: [1.5, (t, w, h) => { t.beginPath(); t.roundRect(0, 0, w, h, w * 0.17); t.fill(); cut(t, () => { t.beginPath(); t.roundRect(w * 0.12, h * 0.1, w * 0.76, h * 0.8, w * 0.05); t.fill(); }); t.font = `700 ${h * 0.5}px ${FONT}`; t.textAlign = 'center'; t.fillText('?', w / 2, h * 0.68); }],
  heart: [0.92, (t, w, h) => { t.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 60 * Math.PI; t.lineTo(w / 2 + 16 * Math.sin(a) ** 3 * w / 33, h * 0.40 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * w / 33); } t.fill(); }],
  people: [0.72, (t, w, h) => { for (const [x, y, k] of [[0.17, 0.16, 0.8], [0.83, 0.16, 0.8], [0.5, 0, 1.12]]) { const r = w * 0.13 * k; cut(t, () => { t.beginPath(); t.arc(w * x, h * y + r, r * 1.3, 0, 7); t.fill(); t.beginPath(); t.roundRect(w * x - r * 2, h * y + r * 2.05, r * 4, h, r * 1.3); t.fill(); }); t.beginPath(); t.arc(w * x, h * y + r, r, 0, 7); t.fill(); t.beginPath(); t.roundRect(w * x - r * 1.6, h * y + r * 2.4, r * 3.2, h, r * 1.3); t.fill(); } }],
  coin: [1, (t, w, h) => { t.beginPath(); t.arc(w / 2, h / 2, w / 2, 0, 7); t.fill(); cut(t, () => { t.font = `700 ${h * 0.74}px ${FONT}`; t.textAlign = 'center'; t.fillText('$', w / 2, h * 0.76); }); }],
  chart: [0.86, (t, w, h) => { [0.34, 0.55, 0.42, 0.95].forEach((k, i) => { t.beginPath(); t.roundRect(w * (0.02 + i * 0.255), h * (0.98 - k), w * 0.2, h * k, w * 0.03); t.fill(); }); }]
};
const lay = (name, W, H, n) => { const [ratio, ink] = SHAPES[name], w = Math.min(W * 0.94, H * 0.94 / ratio), h = w * ratio, L = fill(n, (W - w) / 2, (H - h) / 2, w, h, ink); return L.at.map(([x, y]) => [x, y, L.s * 0.42]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); };
const FACE = (W, H) => { const k = window.PORTRAIT_TALL, w = Math.min(W * 0.96, H * 0.96 / k), x = (W - w) / 2, y = (H - w * k) / 2; return window.PORTRAIT.map(([a, c, r]) => [x + a * w, y + c * w, Math.max(0.6, r * w * 4.1 / 560)]); };
const cloud = (cv, name, n = 420) => {
  const cx = cv.getContext('2d'); let W = 0, H = 0, D = [], busy = false, mx = -999, my = -999, tint;
  const paint = () => { cx.clearRect(0, 0, W, H); cx.fillStyle = tint; for (const d of D) { cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.2832); cx.fill(); } };
  const step = () => { let e = 0; const reach = Math.min(90, W * 0.2); for (const d of D) { d.vx = (d.vx + (d.tx - d.x) * d.k) * 0.8; d.vy = (d.vy + (d.ty - d.y) * d.k) * 0.8; const dx = d.x - mx, dy = d.y - my, l = Math.hypot(dx, dy); if (l < reach && l > 0.1) { const f = (1 - l / reach) ** 2 * 8; d.vx += dx / l * f; d.vy += dy / l * f; } d.x += d.vx; d.y += d.vy; d.r += (d.tr - d.r) * 0.12; e += Math.abs(d.vx) + Math.abs(d.vy); } paint(); if (e > 1) requestAnimationFrame(step); else busy = false; };
  const wake = () => { if (!busy && !still) { busy = true; requestAnimationFrame(step); } };
  const to = s => { name = s; tint = getComputedStyle(cv).color; if (!W) return; const P = s === 'face' ? FACE(W, H) : lay(s, W, H, n); if (!D.length) D = P.map(([x, y, r]) => ({ x, y, r, vx: 0, vy: 0, k: 0.035 + Math.random() * 0.05 })); P.forEach(([x, y, r], i) => { Object.assign(D[i], { tx: x, ty: y, tr: r }); if (still) Object.assign(D[i], { x, y, r }); }); paint(); wake(); };
  new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; const q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0); D = []; to(name); }).observe(cv);
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; wake(); }); for (const k of ['pointerleave', 'pointerup', 'pointercancel']) cv.addEventListener(k, () => { mx = my = -999; wake(); });
  return { to, tint: () => { tint = getComputedStyle(cv).color; paint(); } };
};
const ready = Promise.race([document.fonts.load(`700 80px ${FONT}`, '$?'), new Promise(r => setTimeout(r, 2500))]);
