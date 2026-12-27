/* Dot pictures for the blog: one canvas each, pushed by the cursor like the home page. The counts are the post's own numbers. */
{
  const INK = '#2a0a16', RED = '#dc2f17', GOLD = '#f6d94c', FONT = '"Radio Canada Big", "Trebuchet MS", sans-serif';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // n places inside whatever ink() draws, on a sheet 700 wide
  const fill = (n, x, y, w, h, ink) => {
    const o = document.createElement('canvas'), ow = o.width = 700, oh = o.height = Math.round(700 * h / w), t = o.getContext('2d', { willReadFrequently: true });
    ink(t, ow, oh); const px = t.getImageData(0, 0, ow, oh).data;
    const grid = (s, u = 0.5, v = 0.5) => { const p = []; let row = 0; for (let b = s * v; b < oh; b += s * 0.866, row++) for (let a = s * (row % 2 ? u + 0.5 : u) % s; a < ow; a += s) if (px[(Math.floor(b) * ow + Math.floor(a)) * 4 + 3] > 128) p.push([a, b]); return p; };
    let lo = 2, hi = 260; for (let i = 0; i < 22; i++) { const s = (lo + hi) / 2; grid(s).length >= n ? lo = s : hi = s; }
    let p = null, s = lo;
    hunt: for (let k = 0; k < 26; k++) for (const u of [0.5, 0.25, 0, 0.75]) for (const v of [0.5, 0.3, 0.7]) { const e = lo * (1.05 - 0.005 * k), q = grid(e, u, v); if (q.length === n) { p = q; s = e; break hunt; } }
    if (!p) { p = grid(lo); p.length = n; }
    return { at: p.map(([a, b]) => [x + a * w / ow, y + b * w / ow]), s: s * w / ow };
  };
  const letters = text => (t, w, h) => {
    let f = h * 1.32; t.font = `700 ${f}px ${FONT}`; let m = t.measureText(text);
    const tall = () => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, wide = () => m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    f *= Math.min(w / wide(), h / tall()) * 0.97; t.font = `700 ${f}px ${FONT}`; m = t.measureText(text);
    t.fillText(text, (w - wide()) / 2 + m.actualBoundingBoxLeft, (h - tall()) / 2 + m.actualBoundingBoxAscent);
  };
  const heart = (t, w, h) => { t.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 60 * Math.PI; t.lineTo(w / 2 + 16 * Math.sin(a) ** 3 * w / 33, h * 0.40 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * w / 33); } t.fill(); };
  const house = (t, w, h) => { t.beginPath(); for (const [a, b] of [[0.5, 0], [1, 0.46], [0.88, 0.46], [0.88, 1], [0.6, 1], [0.6, 0.66], [0.4, 0.66], [0.4, 1], [0.12, 1], [0.12, 0.46], [0, 0.46]]) t.lineTo(w * a, h * b); t.fill(); };
  const LEAF = new Path2D('m-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z');
  const leaf = (t, w, h) => { t.save(); t.translate(w / 2, h / 2); const k = Math.min(w / 3930, h / 4060); t.scale(k, k); t.translate(0, -5); t.fill(LEAF); t.restore(); };
  const PERSON = [[-0.5, 0], [0.5, 0], [-0.5, 0.95], [0.5, 0.95], [-1.5, 2.2], [-0.5, 2.2], [0.5, 2.2], [1.5, 2.2], [-1.7, 3.2], [-0.5, 3.2], [0.5, 3.2], [1.7, 3.2], [-0.5, 4.2], [0.5, 4.2], [-0.6, 5.2], [0.6, 5.2], [-0.7, 6.2], [0.7, 6.2], [-0.8, 7.2], [0.8, 7.2]];

  const sheet = (t, w, h) => { t.beginPath(); t.moveTo(0, 0); t.lineTo(w * 0.68, 0); t.lineTo(w, h * 0.24); t.lineTo(w, h); t.lineTo(0, h); t.fill(); };
  const quotes = (t, w, h) => { for (const a of [0.24, 0.76]) { const r = w * 0.215, x = w * a, y = h - r; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill(); t.beginPath(); t.moveTo(x - r, y); t.quadraticCurveTo(x - r, h * 0.12, x + r * 0.75, 0); t.lineTo(x + r * 0.95, h * 0.13); t.quadraticCurveTo(x - r * 0.05, h * 0.26, x, y - r * 0.6); t.fill(); } };
  const study = (t, w, h) => { sheet(t, w, h); t.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[0.16, 0.16], [0.36, 0.30], [0.56, 0.44], [0.76, 0.58]]) t.fillRect(w * a, h * (0.88 - b * 0.9), w * 0.11, h * b * 0.9); t.fillRect(w * 0.14, h * 0.14, w * 0.40, h * 0.035); t.fillRect(w * 0.14, h * 0.22, w * 0.30, h * 0.035); t.globalCompositeOperation = 'source-over'; };
  // each picture: [x, y, radius, colour, hollow]
  const box = (W, H, ratio) => { const w = Math.min(W * 0.96, H * 0.96 / ratio), h = w * ratio; return [(W - w) / 2, (H - h) / 2, w, h]; };
  const part = (L, on, a, b) => L.at.sort((p, q) => q[1] - p[1] || p[0] - q[0]).map(([x, y], i) => [x, y, L.s * (i < on ? 0.42 : 0.33), i < on ? a : b, i >= on]);
  const PICS = {
    days: (W, H) => part(fill(70, ...box(W, H, 0.92), heart), 19, RED, INK),
    cents: (W, H) => { const L = fill(480, ...box(W, H, 0.56), letters('93¢')); return L.at.map(([x, y]) => [x, y, L.s * 0.42, RED]); },
    leaf: (W, H) => part(fill(1614, ...box(W, H, 1.03), leaf), 671, RED, INK),
    face: (W, H) => { const [x, y, w] = box(W, H, 1.182), R = w * 4.1 / 560; return window.PORTRAIT.map(([a, c, r]) => [x + a * w, y + c * w, Math.max(0.6, r * R), INK]); },
    quote: (W, H) => { const L = fill(460, ...box(W, H, 0.72), quotes); return L.at.map(([x, y]) => [x, y, L.s * 0.42, RED]); },
    study: (W, H) => { const L = fill(900, ...box(W, H, 1.22), study); return L.at.map(([x, y]) => [x, y, L.s * 0.42, INK]); },
    sheet: (W, H) => part(fill(216, ...box(W, H, 1.22), sheet), 53, RED, '#ffb5c8'),
    house: (W, H) => {
      const unit = fill(351, 0, 0, 100, 98, house), tall = 98 / unit.s + 2.2 + 8, wide = Math.max(100 / unit.s, 4 * 5.6), s = Math.min(W * 0.96 / wide, H * 0.96 / tall), hw = 100 * s / unit.s, top = (H - tall * s) / 2;
      const out = unit.at.map(([x, y]) => [W / 2 - hw / 2 + x * hw / 100, top + y * hw / 100, s * 0.42, GOLD]);
      for (let m = 0; m < 4; m++) for (const [x, y] of PERSON) out.push([W / 2 + ((m - 1.5) * 5.6 + x) * s, top + hw * 0.98 + (2.7 + y) * s, s * 0.42, RED]);
      return out;
    }
  };

  const start = cv => {
    const cx = cv.getContext('2d'); let D = [], W = 0, H = 0, busy = false, mx = -999, my = -999;
    const paint = () => {
      cx.clearRect(0, 0, W, H);
      for (const d of D) { cx.beginPath(); const r = d.hollow ? d.r * 0.84 : d.r; cx.arc(d.x, d.y, r, 0, 6.2832); if (d.hollow) { cx.strokeStyle = d.c; cx.lineWidth = Math.max(0.7, d.r * 0.32); cx.stroke(); } else { cx.fillStyle = d.c; cx.fill(); } }
    };
    const step = () => {
      let e = 0; const reach = Math.min(70, W * 0.16);
      for (const d of D) {
        d.vx = (d.vx + (d.tx - d.x) * 0.07) * 0.78; d.vy = (d.vy + (d.ty - d.y) * 0.07) * 0.78;
        const dx = d.x - mx, dy = d.y - my, l = Math.hypot(dx, dy); if (l < reach && l > 0.1) { const f = (1 - l / reach) ** 2 * 7; d.vx += dx / l * f; d.vy += dy / l * f; }
        d.x += d.vx; d.y += d.vy; e += Math.abs(d.vx) + Math.abs(d.vy);
      }
      paint(); if (e > 1) requestAnimationFrame(step); else busy = false;
    };
    const wake = () => { if (!busy && !still) { busy = true; requestAnimationFrame(step); } };
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === W && h === H)) return;
      W = w; H = h; const q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0);
      D = PICS[cv.dataset.pic](W, H).map(([x, y, r, c, hollow]) => ({ x, y, tx: x, ty: y, vx: 0, vy: 0, r, c, hollow })); paint();
    };
    cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; wake(); });
    for (const t of ['pointerleave', 'pointerup', 'pointercancel']) cv.addEventListener(t, () => { mx = my = -999; wake(); });
    const ro = new ResizeObserver(size); ro.observe(cv); size();
  };
  const go = () => document.querySelectorAll('canvas[data-pic]').forEach(start);
  Promise.race([document.fonts.load(`700 80px ${FONT}`, '93¢'), new Promise(r => setTimeout(r, 2500))]).then(go, go);
}
