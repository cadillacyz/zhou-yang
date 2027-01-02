/* Dot pictures for the blog: one canvas each, pushed by the cursor like the home page. The counts are the post's own numbers. */
{
  const INK = '#0a1020', RED = '#2b55ff', GOLD = '#ffffff', PALE = '#5b6b8699', DIM = '#ffffff59', FONT = '"Radio Canada Big", "Trebuchet MS", sans-serif';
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
  const pill = (t, w, h) => { t.beginPath(); t.roundRect(0, 0, w, h, h / 2); t.fill(); };
  // each picture: [x, y, radius, colour, hollow]
  const box = (W, H, ratio) => { const w = Math.min(W * 0.96, H * 0.96 / ratio), h = w * ratio; return [(W - w) / 2, (H - h) / 2, w, h]; };
  const part = (L, on, a, b) => L.at.sort((p, q) => q[1] - p[1] || p[0] - q[0]).map(([x, y], i) => [x, y, L.s * (i < on ? 0.45 : 0.30), i < on ? a : b, i >= on]);
  const arrow = (t, w, h) => { t.beginPath(); for (const [a, b] of [[0.27, 0], [0.73, 0], [0.73, 0.52], [1, 0.52], [0.5, 1], [0, 0.52], [0.27, 0.52]]) t.lineTo(w * a, h * b); t.fill(); };
  const bubble = (t, w, h) => { t.beginPath(); t.roundRect(0, 0, w, h * 0.74, h * 0.13); t.fill(); const [a, b, c] = t.canvas.flip ? [0.86, 0.86, 0.46] : [0.14, 0.14, 0.54]; t.beginPath(); t.moveTo(w * a, h * 0.7); t.lineTo(w * b, h); t.lineTo(w * c, h * 0.7); t.fill(); };
  const bubbleR = (t, w, h) => { t.canvas.flip = true; bubble(t, w, h); };
  const ribbon = (t, w, h) => { t.lineWidth = w * 0.25; t.beginPath(); t.moveTo(w * 0.86, h * 1.02); t.bezierCurveTo(w * 0.5, h * 0.62, w * 0.16, h * 0.42, w * 0.2, h * 0.24); t.bezierCurveTo(w * 0.24, h * 0.06, w * 0.76, h * 0.06, w * 0.8, h * 0.24); t.bezierCurveTo(w * 0.84, h * 0.42, w * 0.5, h * 0.62, w * 0.14, h * 1.02); t.stroke(); };
  const bottle = (t, w, h) => { t.beginPath(); t.roundRect(w * 0.12, 0, w * 0.76, h * 0.17, h * 0.03); t.fill(); t.fillRect(w * 0.26, h * 0.17, w * 0.48, h * 0.1); t.beginPath(); t.roundRect(0, h * 0.27, w, h * 0.69, h * 0.09); t.fill(); };
  const mic = (t, w, h) => { t.beginPath(); t.roundRect(w * 0.24, 0, w * 0.52, h * 0.60, w * 0.26); t.fill(); t.lineWidth = w * 0.13; t.beginPath(); t.arc(w / 2, h * 0.40, w * 0.43, 0.12, Math.PI - 0.12); t.stroke(); t.fillRect(w * 0.435, h * 0.72, w * 0.13, h * 0.16); t.fillRect(w * 0.2, h * 0.87, w * 0.6, h * 0.1); };
  const ticket = (t, w, h) => { t.beginPath(); t.roundRect(0, h * 0.03, w, h * 0.9, h * 0.08); t.fill(); t.globalCompositeOperation = 'destination-out'; for (const x of [0, w]) { t.beginPath(); t.arc(x, h / 2, h * 0.19, 0, 7); t.fill(); } t.globalCompositeOperation = 'source-over'; };
  const cross = (t, w, h) => { t.fillRect(w * 0.31, h * 0.02, w * 0.38, h * 0.93); t.fillRect(0, h * 0.31, w, h * 0.36); };
  const PICS = {
    cross: (W, H) => { const [x, y, w, h] = box(W, H, 1); return part(fill(100, x + w * 0.02, y, w * 0.96, h * 0.97, cross), 24, RED, PALE); },
    unsure: (W, H) => part(fill(100, ...box(W, H, 1.5), letters('?')), 11, RED, PALE),
    mic: (W, H) => part(fill(100, ...box(W, H, 1.42), mic), 6, RED, PALE),
    ticket: (W, H) => { const [x, y, w, h] = box(W, H, 0.5), L = fill(100, x + w * 0.03, y, w * 0.94, h, ticket); return L.at.sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(([a, c], i) => [a, c, L.s * (i < 47 ? 0.42 : 0.34), i < 47 ? RED : DIM, i >= 47]); },
    notes: (W, H) => part(fill(732, ...box(W, H, 1.22), sheet), 75, RED, PALE),
    down: (W, H) => { const L = fill(100, ...box(W, H, 1.02), arrow); return L.at.sort((p, q) => q[1] - p[1] || p[0] - q[0]).map(([x, y], i) => [x, y, L.s * (i < 94 ? 0.42 : 0.34), i < 94 ? RED : DIM, i >= 94]); },
    twice: (W, H) => { const w = Math.min(W * 0.42, H * 0.96 / 0.98), h = w * 0.98, y = (H - h) / 2, gap = W * 0.11; return [[W / 2 - w - gap / 2, 41, bubble], [W / 2 + gap / 2, 44, bubbleR]].flatMap(([x, n, ink]) => part(fill(100, x, y, w, h, ink), n, RED, PALE)); },
    ribbon: (W, H) => part(fill(200, ...box(W, H, 1.3), ribbon), 60, RED, PALE),
    visits: (W, H) => { const s = Math.min(W * 0.96 / 38, H * 0.96 / 19.6), out = []; for (let m = 0; m < 14; m++) for (const [x, y] of PERSON) out.push([W / 2 + ((m % 7 - 3) * 5.6 + x) * s, H / 2 + ((m < 7 ? -9 : 1.2) + y) * s, s * 0.44, m < 8 ? INK : RED]); return out; },
    bottle: (W, H) => part(fill(100, ...box(W, H, 1.3), bottle), 50, RED, DIM),
    picks: (W, H) => { const s = Math.min(W * 0.96 / 35, H * 0.96 / 22), out = []; for (let m = 0; m < 20; m++) { const on = m < 11, cx = W / 2 + (m % 5 - 2) * 7 * s, cy = H / 2 + (Math.floor(m / 5) - 1.5) * 5.4 * s; for (const [r, n] of [[-1, 4], [0, 5], [1, 4]]) for (let i = 0; i < n; i++) out.push([cx + (i - (n - 1) / 2) * 1.12 * s, cy + r * 1.0 * s, s * (on ? 0.46 : 0.38), on ? RED : INK, !on]); } return out; },
    // the Medicare forecast, small: bars of dots, longest first, and the two doubts pale
    ladder: (W, H) => { const R = [19, 19, 18, 15, 14, 11, 8], s = Math.min(W * 0.96 / 19, H * 0.96 / (R.length * 1.45)), out = []; R.forEach((n, k) => { for (let i = 0; i < n; i++) out.push([(W - 19 * s) / 2 + (i + 0.5) * s, H / 2 + (k - (R.length - 1) / 2) * 1.45 * s, s * 0.46, k < 5 ? RED : PALE]); }); return out; },
    // a thermometer: 100 dots filled to 60, and the line at 50
    gauge: (W, H) => {
      const [x, y, w, h] = box(W, H, 2.1), s = h / 21.4, cx = W / 2, out = []; let k = 0;
      for (let r = 0; r < 20; r++) for (let i = 0; i < 5; i++, k++) out.push([cx + (i - 2) * s * 1.05, y + h - (r + 0.9) * s * 1.05, s * (k < 60 ? 0.44 : 0.36), k < 60 ? RED : PALE, k >= 60]);
      const ly = y + h - 10.4 * s * 1.05; for (let a = -6; a <= 6; a += 0.55) if (Math.abs(a) > 2.75) out.push([cx + a * s * 1.05, ly, s * 0.16, INK]);
      return out;
    },
    pill: (W, H) => { const [x, y, w, h] = box(W, H, 0.44), L = fill(100, x, y, w, h, pill); return L.at.sort((p, q) => p[0] - q[0]).map(([a, c], i) => [a, c, L.s * (i < 10 ? 0.42 : 0.36), i < 10 ? RED : DIM, i >= 10]); },
    crowd: (W, H) => { const s = Math.min(W * 0.96 / 27, H * 0.96 / 19.6), out = []; for (let m = 0; m < 10; m++) for (const [x, y] of PERSON) out.push([W / 2 + ((m % 5 - 2) * 5.6 + x) * s, H / 2 + ((m < 5 ? -9 : 1.2) + y) * s, s * 0.44, m < 4 ? RED : PALE]); return out; },
    // two people shaking hands
    meet: (W, H) => {
      const [x, y, w, h] = box(W, H, 0.74), two = (t, w, h) => { const u = w / 100; t.lineCap = 'round'; t.lineJoin = 'round'; for (const e of [-1, 1]) { const X = a => (50 + e * a) * u;
        t.beginPath(); t.arc(X(31), 10 * u, 9.4 * u, 0, 7); t.fill(); t.beginPath(); t.roundRect(Math.min(X(20), X(42)), 22 * u, 22 * u, 31 * u, 8 * u); t.fill();
        t.lineWidth = 8.4 * u; for (const a of [25, 37]) { t.beginPath(); t.moveTo(X(a), 48 * u); t.lineTo(X(a), 69 * u); t.stroke(); }
        t.lineWidth = 6.6 * u; t.beginPath(); t.moveTo(X(23), 27 * u); t.lineTo(X(12), 39 * u); t.lineTo(X(1.5), 36 * u); t.stroke(); } };
      const L = fill(620, x, y, w, h, two); return L.at.map(([a, b]) => [a, b, L.s * 0.42, a < W / 2 ? INK : RED]);
    },
    scale: (W, H) => {
      const [x, y, w, h] = box(W, H, 0.78), out = [], u = w / 100, tilt = -0.09, cx0 = x + 50 * u, top = y + 12 * u;
      const put = (a, c, r, k) => out.push([a, c, r * u, k]);
      for (let i = -13; i <= 13; i++) put(cx0 + i * 2.7 * u * Math.cos(tilt), top - i * 2.7 * u * Math.sin(tilt), 1.1, INK);
      for (let i = 0; i < 23; i++) put(cx0, top + (i * 2.7) * u, 1.1, INK);
      for (let i = -7; i <= 7; i++) put(cx0 + i * 2.7 * u, top + 62 * u, 1.1, INK);
      for (const e of [-1, 1]) {
        const ex = cx0 + e * 35.1 * u * Math.cos(tilt), ey = top - e * 35.1 * u * Math.sin(tilt), py = ey + 34 * u;
        for (let i = 1; i < 10; i++) for (const k of [-1, 1]) put(ex + k * i * 1.45 * u, ey + i * 3.3 * u, 0.7, INK);
        for (let i = -5; i <= 5; i++) put(ex + i * 2.75 * u, py + (1 - (i / 5) ** 2) * 3.2 * u, 1.1, INK);
        if (e < 0) { for (const [n, c] of [[-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]]) { const a = ex + n * 7.6 * u, b = py - (4.2 + c * 6.6) * u; for (let q = 0; q < 8; q++) put(a + Math.cos(q / 4 * Math.PI) * 2.6 * u, b + Math.sin(q / 4 * Math.PI) * 2.6 * u, 0.85, INK); put(a, b, 0.95, INK); } }
        else { const L = fill(60, ex - 8.5 * u, py - 15.5 * u, 17 * u, 16 * u, heart); for (const [a, b] of L.at) out.push([a, b, L.s * 0.42, RED]); }
      }
      return out;
    },
    // three piles on one floor, 14 dots wide, and the line they have to reach
    piles: (W, H, cv) => {
      const [a, b, c, cost] = cv.dataset.n.split(',').map(Number), wide = 14, s = Math.min(W / 3 / 15.5, H / (a / wide + 2)), out = [], floor = H - s * 0.6;
      [a, b, c].forEach((n, k) => { const x0 = W * (k + 0.5) / 3 - (wide - 1) / 2 * s; for (let i = 0; i < n; i++) out.push([x0 + (i % wide) * s, floor - Math.floor(i / wide) * s, s * 0.4, k ? RED : '#a9bcff']); });
      const y = floor - (cost / wide - 0.5) * s; for (let x = s * 0.5; x < W; x += s * 0.62) out.push([x, y, s * 0.17, INK]); return out;
    },
    days: (W, H) => part(fill(70, ...box(W, H, 0.92), heart), 19, RED, PALE),
    cents: (W, H) => { const L = fill(1100, ...box(W, H, 0.56), letters('93¢')); return L.at.map(([x, y]) => [x, y, L.s * 0.42, RED]); },
    leaf: (W, H) => part(fill(1614, ...box(W, H, 1.03), leaf), 671, RED, PALE),
    face: (W, H) => { const [x, y, w] = box(W, H, window.PORTRAIT_TALL), R = w * 4.1 / 560; return window.PORTRAIT.map(([a, c, r]) => [x + a * w, y + c * w, Math.max(0.6, r * R), INK]); },
    quote: (W, H) => { const L = fill(460, ...box(W, H, 0.72), quotes); return L.at.map(([x, y]) => [x, y, L.s * 0.42, RED]); },
    study: (W, H) => { const L = fill(900, ...box(W, H, 1.22), study); return L.at.map(([x, y]) => [x, y, L.s * 0.42, INK]); },
    sheet: (W, H) => part(fill(216, ...box(W, H, 1.22), sheet), 53, RED, '#c8d5ff'),
    house: (W, H) => {
      const unit = fill(351, 0, 0, 100, 98, house), tall = 98 / unit.s + 2.2 + 8, wide = Math.max(100 / unit.s, 4 * 5.6), s = Math.min(W * 0.96 / wide, H * 0.96 / tall), hw = 100 * s / unit.s, top = (H - tall * s) / 2;
      const out = unit.at.map(([x, y]) => [W / 2 - hw / 2 + x * hw / 100, top + y * hw / 100, s * 0.42, GOLD]);
      for (let m = 0; m < 4; m++) for (const [x, y] of PERSON) out.push([W / 2 + ((m - 1.5) * 5.6 + x) * s, top + hw * 0.98 + (2.7 + y) * s, s * 0.42, RED]);
      return out;
    }
  };

  // one cloud, six shapes: the services page. Same dots every time, so each shape is made out of the last one.
  const SHAPES = {
    phone: [1.5, (t, w, h) => { t.beginPath(); t.roundRect(0, 0, w, h, w * 0.17); t.fill(); t.globalCompositeOperation = 'destination-out'; t.beginPath(); t.roundRect(w * 0.12, h * 0.1, w * 0.76, h * 0.8, w * 0.05); t.fill(); t.globalCompositeOperation = 'source-over'; spark(t, w * 0.5, h * 0.5, w * 0.36); }],
    lens: [1, (t, w, h) => { t.lineWidth = w * 0.13; t.beginPath(); t.arc(w * 0.4, h * 0.4, w * 0.325, 0, 7); t.stroke(); t.lineWidth = w * 0.17; t.lineCap = 'round'; t.beginPath(); t.moveTo(w * 0.68, h * 0.68); t.lineTo(w * 0.9, h * 0.9); t.stroke(); spark(t, w * 0.4, h * 0.4, w * 0.2); }],
    tick: [0.8, (t, w, h) => { t.lineWidth = w * 0.2; t.lineCap = t.lineJoin = 'round'; t.beginPath(); t.moveTo(w * 0.11, h * 0.56); t.lineTo(w * 0.38, h * 0.86); t.lineTo(w * 0.89, h * 0.14); t.stroke(); }],
    rise: [0.86, (t, w, h) => { [0.22, 0.4, 0.62].forEach((k, i) => t.fillRect(w * i * 0.25, h * (1 - k), w * 0.19, h * k)); t.beginPath(); for (const [a, b] of [[0.87, 0], [1.02, 0.3], [0.94, 0.3], [0.94, 1], [0.76, 1], [0.76, 0.3], [0.68, 0.3]]) t.lineTo(w * a * 0.98, h * b); t.fill(); }],
    dollar: [1.6, letters('$')],
    talk: [0.86, (t, w, h) => { t.beginPath(); t.roundRect(0, 0, w, h * 0.76, w * 0.14); t.fill(); t.beginPath(); t.moveTo(w * 0.16, h * 0.7); t.lineTo(w * 0.16, h); t.lineTo(w * 0.46, h * 0.72); t.fill(); t.globalCompositeOperation = 'destination-out'; for (const k of [0.25, 0.5, 0.75]) { t.beginPath(); t.arc(w * k, h * 0.38, w * 0.075, 0, 7); t.fill(); } t.globalCompositeOperation = 'source-over'; }]
  };
  const spark = (t, x, y, r) => { t.beginPath(); t.moveTo(x, y - r); t.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y); t.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r); t.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y); t.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r); t.fill(); };
  const morph = () => {
    const cv = document.getElementById('morph'); if (!cv) return;
    const rows = [...document.querySelectorAll('.verbs li')], N = 420, cx = cv.getContext('2d'), tint = getComputedStyle(cv).getPropertyValue('--accent').trim() || GOLD; let W = 0, H = 0, D = [], now = 0, busy = false, mx = -999, my = -999, auto = null, places = {};
    const lay = name => places[name] ||= (() => { const [ratio, ink] = SHAPES[name], L = fill(N, ...box(W, H, ratio), ink); return L.at.map(([a, b]) => [a, b, L.s * 0.42]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); })();
    const paint = () => { cx.clearRect(0, 0, W, H); cx.fillStyle = tint; for (const d of D) { cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.2832); cx.fill(); } };
    const step = () => {
      let e = 0; const reach = Math.min(90, W * 0.2);
      for (const d of D) { d.vx = (d.vx + (d.tx - d.x) * d.k) * 0.8; d.vy = (d.vy + (d.ty - d.y) * d.k) * 0.8; const dx = d.x - mx, dy = d.y - my, l = Math.hypot(dx, dy); if (l < reach && l > 0.1) { const f = (1 - l / reach) ** 2 * 8; d.vx += dx / l * f; d.vy += dy / l * f; } d.x += d.vx; d.y += d.vy; d.r += (d.tr - d.r) * 0.12; e += Math.abs(d.vx) + Math.abs(d.vy); }
      paint(); if (e > 1) requestAnimationFrame(step); else busy = false;
    };
    const wake = () => { if (!busy) { busy = true; requestAnimationFrame(step); } };
    const show = i => { now = i; rows.forEach((r, k) => { r.classList.toggle('on', k === i); r.firstElementChild.setAttribute('aria-pressed', k === i); }); const P = lay(rows[i].dataset.shape);
      if (!D.length) D = P.map(([x, y, r]) => ({ x, y, r, tx: x, ty: y, tr: r, vx: 0, vy: 0, k: 0.035 + Math.random() * 0.05 }));
      P.forEach(([x, y, r], n) => { const d = D[n]; d.tx = x; d.ty = y; d.tr = r; if (still) { d.x = x; d.y = y; d.r = r; } }); still ? paint() : wake(); };
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; const q = Math.min(2, devicePixelRatio || 1); cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0); places = {}; D = []; show(now); };
    const mine = i => { clearInterval(auto); auto = null; if (i !== now) show(i); };
    rows.forEach((r, i) => { r.addEventListener('pointerenter', () => mine(i)); r.addEventListener('focusin', () => mine(i)); r.addEventListener('click', () => mine(i)); });
    cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; if (!still) wake(); }); for (const t of ['pointerleave', 'pointerup', 'pointercancel']) cv.addEventListener(t, () => { mx = my = -999; if (!still) wake(); });
    new ResizeObserver(size).observe(cv); size(); let turns = 0; if (!still) auto = setInterval(() => { if (document.hidden) return; if (++turns >= rows.length) { clearInterval(auto); auto = null; } show((now + 1) % rows.length); }, 2400);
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
      D = PICS[cv.dataset.pic](W, H, cv).map(([x, y, r, c, hollow]) => ({ x, y, tx: x, ty: y, vx: 0, vy: 0, r, c, hollow })); paint();
    };
    cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; wake(); });
    for (const t of ['pointerleave', 'pointerup', 'pointercancel']) cv.addEventListener(t, () => { mx = my = -999; wake(); });
    const ro = new ResizeObserver(size); ro.observe(cv); size();
  };
  const go = () => { document.querySelectorAll('canvas[data-pic]').forEach(start); morph(); };
  Promise.race([document.fonts.load(`700 80px ${FONT}`, '93¢'), new Promise(r => setTimeout(r, 2500))]).then(go, go);
}
