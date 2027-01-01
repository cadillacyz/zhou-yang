/* Toronto is 16,360 dots, one per 200 people; the later pictures use 3,272 of them and the rest fold into those. Seven arrangements. Counts are real except in 'whose side', which says so on
   the page. engine.js (the scribe calculator's engine, unchanged) does the doctor's money. Dots are pulled to their places by springs and pushed away by the pointer. */
{
  const $ = id => document.getElementById(id);
  const N = 3272, T = 16360, C = window.CALC, mixed = L => { let s = 23; for (let i = L.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }, FACE = mixed(window.PORTRAIT.slice());
  const CITY = (([x, y, r, k]) => {   // unpack the skyline, then shuffle it, so that the 3,272 dots the other pictures use come from all over the city
    let a = 0, b = 0, c = 0; return mixed(x.map((v, i) => [(a += v) / 2000, (b += y[i]) / 2000, r[i] / 20, c += k[i]]));
  })(window.SKYLINE);
  const cv = $('dots'), cx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = [10, 16, 32], RED = [43, 85, 255], PINK = [200, 213, 255], GOLD = [255, 255, 255], SLATE = [91, 107, 134];
  const SKY = '#eef2f7', sky = [1, 3, 5].map(i => parseInt(SKY.slice(i, i + 2), 16)), blend = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), MID = blend(SLATE, sky, 0.48), FAR = blend(SLATE, sky, 0.70),
    DEEP = '#0a1240', deep = [1, 3, 5].map(i => parseInt(DEEP.slice(i, i + 2), 16)), PALE = blend(SLATE, sky, 0.42), DIM = blend(PINK, deep, 0.44), REDP = blend(RED, sky, 0.66), LINE = blend(INK, SLATE, 0.35);   // pale: what should step back
  const FONT = '"Radio Canada Big", "Trebuchet MS", sans-serif';
  const parts = [...document.querySelectorAll('.scene')];
  let W = 0, H = 0, thin = false, scene = 0, marks = [], ready = false, used = N;

  // small seeded random, so that every visit gets the same drawing
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const order = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = N; i < T; i++) order.push(i);
  const D = order.map(face => ({ face, x: 0, y: 0, r: 0, vx: 0, vy: 0, c: INK.slice(), h: 0, tx: 0, ty: 0, tr: 0, tc: INK, th: 0, wait: 0, k: 0.05 + rnd() * 0.045, j: rnd(), a: rnd() * 6.283, s: -9 }));

  /* ---- arrangements: each gives a dot its place, size, colour and whether it is hollow ---- */
  const put = (d, x, y, r, c = INK, h = 0) => { d.tx = x; d.ty = y; d.tr = r; d.tc = c; d.th = h; };
  const away = d => { const R = Math.hypot(W, H) * 0.62; put(d, W / 2 + Math.cos(d.a) * R, H / 2 + Math.sin(d.a) * R, 0, d.tc, d.th); };
  const G = Math.PI * (3 - Math.sqrt(5));
  const seedAt = (i, s) => { const q = 0.565 * s * Math.sqrt(i + 0.5), a = i * G; return [q * Math.cos(a), q * Math.sin(a)]; };
  const fill = (n, x, y, w, h, ink) => {   // n places inside whatever ink() draws on a 900-wide sheet
    const o = document.createElement('canvas'), ow = o.width = 900, oh = o.height = Math.max(60, Math.round(900 * h / w)), t = o.getContext('2d', { willReadFrequently: true });
    ink(t, ow, oh); const px = t.getImageData(0, 0, ow, oh).data;
    const grid = (s, u = 0.5, v = 0.5) => { const p = []; let row = 0; for (let b = s * v; b < oh; b += s * 0.866, row++) for (let a = s * (row % 2 ? u + 0.5 : u) % s; a < ow; a += s) if (px[(Math.floor(b) * ow + Math.floor(a)) * 4 + 3] > 128) p.push([a, b]); return p; };
    let lo = 3, hi = 260; for (let i = 0; i < 22; i++) { const s = (lo + hi) / 2; grid(s).length >= n ? lo = s : hi = s; }
    let p = null, s = lo;
    hunt: for (let k = 0; k < 26; k++) for (const u of [0.5, 0.25, 0, 0.75]) for (const v of [0.5, 0.3, 0.7]) { const t = lo * (1.05 - 0.005 * k), q = grid(t, u, v); if (q.length === n) { p = q; s = t; break hunt; } }
    if (!p) { p = grid(lo); p.length = n; }
    const off = (a, b) => a < 0 || b < 0 || a >= ow || b >= oh || px[(Math.floor(b) * ow + Math.floor(a)) * 4 + 3] < 128, edge = ([a, b]) => [0, 1, 2, 3, 4, 5, 6, 7].some(k => off(a + Math.cos(k * 0.7854) * s * 1.15, b + Math.sin(k * 0.7854) * s * 1.15));
    return { at: p.map(q => [x + q[0] * w / ow, y + q[1] * w / ow, edge(q)]), s: s * w / ow };
  };
  const letters = text => (t, ow, oh) => {
    let fs = oh * 1.32; t.font = `700 ${fs}px ${FONT}`; let m = t.measureText(text);
    const tall = () => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, wide = () => m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    fs *= Math.min(ow / wide(), oh / tall()) * 0.97; t.font = `700 ${fs}px ${FONT}`; m = t.measureText(text);
    t.fillText(text, (ow - wide()) / 2 + m.actualBoundingBoxLeft, (oh - tall()) / 2 + m.actualBoundingBoxAscent);
  };
  const heart = (t, w, h) => { t.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 60 * Math.PI; t.lineTo(w / 2 + 16 * Math.sin(a) ** 3 * w / 33, h * 0.40 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * w / 33); } t.fill(); };
  const envelope = (t, w, h) => { t.beginPath(); t.roundRect(0, 0, w, h, w * 0.03); t.fill(); t.globalCompositeOperation = 'destination-out'; t.lineWidth = w * 0.028; t.beginPath(); t.moveTo(-5, h * 0.02); t.lineTo(w / 2, h * 0.60); t.lineTo(w + 5, h * 0.02); t.stroke(); t.globalCompositeOperation = 'source-over'; };
  const house = (t, w, h) => { t.beginPath(); t.moveTo(w * 0.5, 0); t.lineTo(w, h * 0.46); t.lineTo(w * 0.88, h * 0.46); t.lineTo(w * 0.88, h); t.lineTo(w * 0.60, h); t.lineTo(w * 0.60, h * 0.66); t.lineTo(w * 0.40, h * 0.66); t.lineTo(w * 0.40, h); t.lineTo(w * 0.12, h); t.lineTo(w * 0.12, h * 0.46); t.lineTo(0, h * 0.46); t.fill(); };
  const robot = (t, w, h) => {
    t.fillRect(w * 0.485, h * 0.07, w * 0.03, h * 0.14); t.beginPath(); t.arc(w / 2, h * 0.055, w * 0.05, 0, 7); t.fill();
    t.beginPath(); t.roundRect(w * 0.08, h * 0.19, w * 0.84, h * 0.81, w * 0.15); t.fill();
    t.beginPath(); t.roundRect(0, h * 0.44, w * 0.055, h * 0.28, w * 0.02); t.roundRect(w * 0.945, h * 0.44, w * 0.055, h * 0.28, w * 0.02); t.fill();
    t.globalCompositeOperation = 'destination-out'; for (const x of [0.315, 0.685]) { t.beginPath(); t.arc(w * x, h * 0.435, w * 0.135, 0, 7); t.fill(); } t.beginPath(); t.roundRect(w * 0.27, h * 0.77, w * 0.46, h * 0.075, h * 0.03); t.fill(); t.globalCompositeOperation = 'source-over';
  };
  const tower = (t, w, h) => { t.fillRect(w * 0.08, h * 0.02, w * 0.84, h * 0.98); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) t.clearRect(w * (0.20 + c * 0.235), h * (0.10 + r * 0.145), w * 0.13, h * 0.078); t.clearRect(w * 0.40, h * 0.84, w * 0.20, h * 0.16); };
  const person = (t, w, h) => { t.beginPath(); t.arc(w / 2, h * 0.20, w * 0.235, 0, 7); t.fill(); t.beginPath(); t.moveTo(w * 0.06, h); t.lineTo(w * 0.06, h * 0.68); t.quadraticCurveTo(w * 0.06, h * 0.45, w * 0.32, h * 0.45); t.lineTo(w * 0.68, h * 0.45); t.quadraticCurveTo(w * 0.94, h * 0.45, w * 0.94, h * 0.68); t.lineTo(w * 0.94, h); t.fill(); t.globalCompositeOperation = 'destination-out'; t.save(); t.translate(w * 0.51, h * 0.60); heart(t, w * 0.31, w * 0.285); t.restore(); t.globalCompositeOperation = 'source-over'; };
  const PERSON = [[-0.5, 0], [0.5, 0], [-0.5, 0.95], [0.5, 0.95], [-1.5, 2.2], [-0.5, 2.2], [0.5, 2.2], [1.5, 2.2], [-1.7, 3.2], [-0.5, 3.2], [0.5, 3.2], [1.7, 3.2], [-0.5, 4.2], [0.5, 4.2], [-0.6, 5.2], [0.6, 5.2], [-0.7, 6.2], [0.7, 6.2], [-0.8, 7.2], [0.8, 7.2]];
  let eyes = [], look = null;
  // the picture's note goes right under it: beside the words on a wide screen, above them on a phone
  const words = () => parts[scene].querySelector('.copy').getBoundingClientRect(), cap = () => parts[scene].querySelector('.cap');
  const seat = () => { const c = cap(); if (c) c.style.cssText = thin ? `left:18px;right:18px;bottom:${H - words().top + 12}px` : `left:${W * 0.5}px;width:${Math.min(W * 0.46, 620)}px;bottom:24px`; };
  const tuck = () => {   // then lift the note to just below the picture's last row
    const c = cap(); if (!c || scene === 0) return; let low = 0;
    for (const d of D) if (d.tr > 0.5 && d.ty < H) low = Math.max(low, d.ty + d.tr);
    for (const m of marks) low = Math.max(low, m.y + 4);
    if (low + 20 < c.getBoundingClientRect().top) { c.style.bottom = 'auto'; c.style.top = low + 20 + 'px'; }
  };
  const foot = () => cap() ? cap().getBoundingClientRect().top - (thin ? 8 : 16) : thin ? words().top - 12 : H - 28;
  const room = () => thin ? [14, 56, W - 28, foot() - 56] : [W * 0.49, 76, W * 0.48, foot() - 76];

  const SCENES = [
    () => {   // Toronto: a heartbeat runs along the shore and up the CN Tower; the sun is a coin
      const u = thin ? Math.min(W * 0.74, (foot() - 70) / 1.24) : Math.min(H * 0.70, W * 0.40), x = thin ? W * 0.36 : W * 0.50, y = thin ? foot() - u * 0.20 : H * 0.845, R = 0.0081 * 0.43 * u;
      for (const d of D) {
        const [a, b, r, k] = CITY[d.face], sun = k === 2 && thin;
        put(d, x + (a - (sun ? 0.33 : 0)) * u, y - (b + (sun ? 0.06 : 0)) * u, Math.max(0.42, r * R), k === 2 ? RED : k === 5 ? FAR : k === 6 ? MID : INK);
        if (d.ty > foot() + (thin ? -4 : 5) && (thin || d.tx > W * 0.49)) d.tr = 0;   // no water behind the note
        d.s = k === 1 ? a : k === 4 ? b * 0.9 + 0.02 : k !== 3 && k !== 2 && b < 0.016 && a < 0 ? a : -9;      // where the beat passes, along the shore and then up
      }
    },
    () => {   // Joe
      const a = room(), w = Math.min(a[2] * 0.94, a[3] / window.PORTRAIT_TALL), box = { w, top: a[1] + (a[3] - w * window.PORTRAIT_TALL) / 2 }, x = a[0] + (a[2] - w) / 2, R = w * 4.1 / 560;
      used = FACE.length; for (let i = 0; i < used; i++) { const f = FACE[i]; put(D[i], x + f[0] * box.w, box.top + f[1] * box.w, Math.max(0.6, f[2] * R), INK); }
    },
    () => {   // a heart is a year: red days are the ones the treatment has to give
      const days = need(), n = Math.max(1, Math.min(4, Math.ceil(days / 365))), a = room();
      const cols = n === 1 ? 1 : thin && a[2] > a[3] * 1.5 ? n : 2, rows = Math.ceil(n / cols), w = Math.min(a[2] / cols, a[3] / rows / 0.92) * 0.95, h = w * 0.92;
      let i = 0;
      for (let q = 0; q < n; q++) {
        const inRow = Math.min(cols, n - Math.floor(q / cols) * cols), cx0 = a[0] + a[2] / 2 + (q % cols - (inRow - 1) / 2) * w * 1.04, cy0 = a[1] + a[3] / 2 + (Math.floor(q / cols) - (rows - 1) / 2) * h * 1.04;
        const L = fill(365, cx0 - w / 2, cy0 - h / 2, w, h, heart); L.at.sort((p, o) => o[1] - p[1] || p[0] - o[0]);
        for (const [px, py] of L.at) { const on = i < days; put(D[i++], px, py, L.s * (on ? 0.44 : 0.27), on ? RED : PALE, on ? 0 : 1); }
      }
      for (; i < N; i++) away(D[i]);
    },
    () => {   // 1,400 dots spell what was asked for; most fall away and the rest spell what was paid
      const a = room();
      if (!paid) { const L = fill(3000, a[0], a[1], a[2], a[3], letters('$1.4M')); L.at.forEach(([x, y, e], i) => put(D[i], x, y, L.s * (e ? 0.47 : 0.40), RED)); for (let i = 3000; i < N; i++) away(D[i]); return; }
      const g = a[3] * 0.20, L = fill(1900, a[0], a[1] + g * 1.25, a[2], a[3] - g * 1.25, letters('93¢')), top = L.at.reduce((m, q) => Math.min(m, q[1]), H), gw = Math.min(a[2], g * 3.4), G2 = fill(1100, a[0] + (a[2] - gw) / 2, Math.max(a[1], top - g * 1.35), gw, g, letters('$1.4M'));
      L.at.forEach(([x, y, e], i) => put(D[i], x, y, L.s * (e ? 0.47 : 0.40), RED));
      G2.at.forEach(([x, y], i) => put(D[1900 + i], x, y, G2.s * 0.33, PALE));      // what they asked for, faded
      for (let i = 3000; i < N; i++) away(D[i]);
    },
    () => {   // one dot a minute: the house is time at home, each small person a 20-minute visit; the next outline waits to be clicked
      const o = money(), a = room();
      const home = Math.round(o.hoursHome * 60), hs = fill(home, 0, 0, 100, 98, house), per = 5, lines = 2, big = fill(431, 0, 0, 100, 98, house);
      let side = false;
      const wide = s => side ? 100 * s / big.s + 2 * s + per * 5 * s : Math.max(100 * s / big.s, per * 6.4 * s), tall = s => side ? Math.max(98 * s / big.s, lines * 9.2 * s) : 98 * s / big.s + 3 * s + lines * 9.2 * s;
      const best = () => { let q = 26; while (q > 2 && (wide(q) > a[2] || tall(q) > a[3])) q -= 0.2; return q; };
      let s = best(); if (thin) { side = true; const t = best(); if (t > s) s = t; else side = false; }
      const bw = 100 * s / big.s, bh = bw * 0.98, hw = 100 * s / hs.s, r = s * 0.42, top = a[1] + (a[3] - tall(s)) / 2, left = a[0] + (a[2] - wide(s)) / 2, fw = (side ? 5 : 6.4) * s, fh = 9.2 * s;
      const hx = (side ? left + bw / 2 : a[0] + a[2] / 2) - hw / 2, hy = top + bh - hw * 0.98; let i = 0;
      for (const [x, y] of hs.at) put(D[i++], hx + x * hw / 100, hy + y * hw / 100, r, GOLD);
      const nx = side ? left + bw + 2 * s : a[0] + (a[2] - per * fw) / 2, ny = side ? top : top + bh + 3 * s, hit = $('hits').children;
      for (let m = 0; m < MOST; m++) {
        const x = nx + (m % per + 0.5) * fw, y = ny + Math.floor(m / per) * fh, on = m < st.seen;
        for (const [gx, gy] of PERSON) put(D[i++], x + gx * s, y + (gy + 0.6) * s, on ? r * 1.06 : r * 0.62, on ? RED : DIM, on ? 0 : 1);
        hit[m].style.cssText = `left:${x - fw / 2}px;top:${y - 0.4 * s}px;width:${fw}px;height:${fh - 0.2 * s}px`; hit[m].setAttribute('aria-label', on ? `Take back visit ${m + 1}` : `Give time to patient ${m + 1}`);
      }
      for (; i < N; i++) away(D[i]);
    },
    () => {   // an AI face between an insurer and a patient; its eyes follow whoever is there
      const q0 = room(), a = [q0[0], q0[1], q0[2], q0[3] - (thin ? 24 : 34)];
      const hw = Math.min(a[2] * 0.40, a[3] / 0.98), hh = hw * 0.98, mx = a[0] + a[2] / 2, base = a[1] + (a[3] + hh) / 2, sw = Math.min(a[2] * 0.22, hw * 0.72), gap = thin ? a[2] * 0.035 : Math.min(a[2] * 0.07, hw * 0.4);
      const R = fill(2800, mx - hw / 2, base - hh, hw, hh, robot), eye = hw * 0.062; let i = 0;
      for (const [x, y, e] of R.at) put(D[i++], x, y, R.s * (e ? 0.48 : 0.34), e ? LINE : PALE);   // neither side's colour
      eyes = [];
      for (const q of [-1, 1]) { const ex = mx + q * hw * 0.185, ey = base - hh * 0.565; for (let k = 0; k < 170; k++) { const [px, py] = seedAt(k, eye / (0.565 * Math.sqrt(170))); put(D[i], ex + px, ey + py, eye * 0.066, INK); eyes.push([D[i++], ex + px, ey + py]); } }
      look = { x: mx, y: base - hh * 0.565, far: hw * 0.052 };
      const B = fill(900, mx - hw / 2 - gap - sw, base - sw * 1.25, sw, sw * 1.25, tower), P = fill(900, mx + hw / 2 + gap, base - sw * 1.25, sw, sw * 1.25, person);
      for (const [x, y, e] of B.at) put(D[i++], x, y, B.s * (e ? 0.48 : 0.34), e ? INK : PALE);
      for (const [x, y, e] of P.at) put(D[i++], x, y, P.s * (e ? 0.48 : 0.36), e ? RED : REDP);
      used = i;
      for (; i < N; i++) away(D[i]);
      const f = thin ? 14 : 18; marks.push({ t: 'the insurer', x: mx - hw / 2 - gap - sw / 2, y: base + f + 6, s: f, al: 'center' }, { t: 'the AI', x: mx, y: base + f + 6, s: f, al: 'center' }, { t: 'the patient', x: mx + hw / 2 + gap + sw / 2, y: base + f + 6, s: f, al: 'center' });
    }
  ];

  /* ---- the sentence ---- */
  const WAYS = { bc: ['bc', 'hourly'], ffs: ['on', 'ffs'] }, MOST = 10;
  const START = { cost: 75000, worth: 50000, way: 'bc', seen: 4 };
  const RANGE = { cost: [0, 200000, 1000, 350], worth: [50000, 200000, 5000, 350] }, BIG = ['cost', 'worth'];
  let st = { ...START }, paid = false, turn = 0;
  const need = () => Math.ceil(st.cost / st.worth * 365 - 1e-9);
  const money = () => {
    const [prov, pay] = WAYS[st.way], i = { prov, pay, payer: 'you', licence: C.DEFAULT_LICENCE, minDay: C.DEFAULT_MIN, visits: Math.min(C.BOUND, st.seen / 3 / C.hoursPerMonth(C.DEFAULT_MIN)) };
    i.bill = pay === 'ffs' ? 0 : C.defaultBill(i); return C.evaluate(i);
  };
  const cad = v => 'CAD\u00a0' + Math.abs(Math.round(v)).toLocaleString('en-CA');
  const write = () => {
    for (const k of BIG) { const e = $(k); e.textContent = st[k].toLocaleString('en-CA'); e.setAttribute('aria-valuemin', RANGE[k][0]); e.setAttribute('aria-valuemax', RANGE[k][1]); e.setAttribute('aria-valuenow', st[k]); }
    const g = need(); $('days').textContent = g ? `Then it must give you ${g.toLocaleString('en-CA')} extra good day${g === 1 ? '' : 's'}.` : 'Then it has nothing to prove.';
    const o = money(), v = Math.round(o.physician), hour = st.way === 'bc';
    $('end').textContent = `${Math.round(o.hoursHome)} hours at home, ${st.seen || 'no'} more patient${st.seen === 1 ? '' : 's'}.`;
    $('pay').textContent = v < 0 ? `${cad(v)} worse off` : v > 0 ? `${cad(v)} better off` : 'no better or worse off';
    $('pay-bc').setAttribute('aria-pressed', hour); $('pay-ffs').setAttribute('aria-pressed', !hour);
    const other = Math.round(o.hoursOther * 60 / 10) * 10;
    $('other').textContent = other ? `Another ${other} minutes go to other work. ` : '';
    $('why').textContent = hour ? 'Why? By the hour (British Columbia), doctors stop being paid for notes they no longer write. They also pay CAD\u00a0115 for the software.' : 'Why? By the visit (Ontario), only extra patients bring in money, and the software costs CAD\u00a0115.';
    $('asked').setAttribute('aria-pressed', !paid); $('got').setAttribute('aria-pressed', paid);
  };
  const change = () => { write(); if (scene === 2 || scene === 4) arrange(0); };
  $('hits').innerHTML = '<button type="button" class="hit"></button>'.repeat(MOST);
  [...$('hits').children].forEach((e, m) => e.addEventListener('click', () => { st.seen = m < st.seen ? st.seen - 1 : st.seen + 1; change(); }));
  for (const k of ['bc', 'ffs']) $('pay-' + k).addEventListener('click', () => { st.way = k; change(); });
  const settle = to => { clearTimeout(turn); paid = to; write(); if (scene === 3) arrange(0.45); };
  $('asked').addEventListener('click', () => settle(false)); $('got').addEventListener('click', () => settle(true));
  for (const e of document.querySelectorAll('.step button')) e.addEventListener('click', () => { const k = e.dataset.k, [lo, hi] = RANGE[k]; st[k] = Math.max(lo, Math.min(hi, st[k] + e.dataset.d * (k === 'cost' ? 5000 : 10000))); change(); });
  for (const k of BIG) {
    const e = $(k), [lo, hi, step, rate] = RANGE[k], set = v => { st[k] = Math.max(lo, Math.min(hi, Math.round(v / step) * step)); change(); };
    let from = null;
    e.addEventListener('pointerdown', p => { from = [p.clientX, st[k]]; e.setPointerCapture(p.pointerId); e.classList.add('held'); });
    e.addEventListener('pointermove', p => { if (from) set(from[1] + (p.clientX - from[0]) * rate); });
    for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, () => { from = null; e.classList.remove('held'); });
    e.addEventListener('keydown', p => { const m = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 5, PageDown: -step * 5 }[p.key]; if (m) { p.preventDefault(); set(st[k] + m); } else if (p.key === 'Home' || p.key === 'End') { p.preventDefault(); set(p.key === 'Home' ? lo : hi); } });
  }


  /* ---- motion ---- */
  const mouse = { x: -999, y: -999, on: 0 };
  const alive = () => !still && !document.hidden && (scene === 0 || scene === 5) && scrollY < innerHeight * 12;
  const beatAt = () => -2.3 + ((clock * 0.62) % 3.9);
  let last = 0, awake = false, clock = 0, shown = 0, rest = null, pulse = [];   // rest: the still dots, drawn once
  const arrange = spread => {
    marks = []; used = N; seat(); SCENES[scene]();
    if (scene) for (let i = Math.max(N, used); i < T; i++) { const q = D[i % N]; put(D[i], q.tx, q.ty, 0, q.tc, q.th); D[i].s = -9; }   // the extra dots slip under the others
    tuck(); rest = null;
    D.forEach((d, i) => { d.wait = clock + (still ? 0 : spread * (0.55 * d.j + 0.45 * (i % N) / N)); });
    shown = clock + (still ? 0 : spread * 0.7);
    if (still) for (const d of D) { d.x = d.tx; d.y = d.ty; d.r = d.tr; d.c = d.tc.slice(); d.h = d.th; }
    wake();
  };
  const step = () => {
    clock += 1 / 60; if (rest) return 0; let e = 0; const reach = thin ? 58 : 96;
    if (scene === 5 && look && clock > shown) {   // look at the pointer, or from one to the other
      const idle = !mouse.on, dx = idle ? Math.sin(clock * 0.9) * 400 : mouse.x - look.x, dy = idle ? 60 : mouse.y - look.y, l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / 120) * look.far;
      for (const [d, x, y] of eyes) { d.tx = x + dx / l * m; d.ty = y + dy / l * m; }
    }
    for (let i = 0; i < T; i++) {
      const d = D[i]; if (scene && i >= N && d.r < 0.05 && d.tr < 0.05) { d.x = d.tx; d.y = d.ty; d.vx = d.vy = 0; continue; }
      if (clock >= d.wait) {
        d.vx += (d.tx - d.x) * d.k; d.vy += (d.ty - d.y) * d.k; d.r += (d.tr - d.r) * 0.1; d.h += (d.th - d.h) * 0.1;
        for (let q = 0; q < 3; q++) d.c[q] += (d.tc[q] - d.c[q]) * 0.1;
      }
      const dx = d.x - mouse.x, dy = d.y - mouse.y, m = dx * dx + dy * dy;
      if (mouse.on && scene < 4 && m < reach * reach && m > 0.01) { const l = Math.sqrt(m), f = (1 - l / reach) ** 2 * 9; d.vx += dx / l * f; d.vy += dy / l * f; }
      d.vx *= 0.76; d.vy *= 0.76; d.x += d.vx; d.y += d.vy;
      e += Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(d.tr - d.r) + (clock < d.wait ? 1 : 0);
    }
    return e;
  };
  const flat = (t, all) => {   // every dot the heartbeat doesn't touch (or all of them), grouped by colour so that 16,000 of them draw quickly
    const by = new Map();
    for (const d of D) if ((all || d.s < -8) && d.r >= 0.2 && d.h < 0.05) { const k = (d.c[0] >> 3) << 10 | (d.c[1] >> 3) << 5 | d.c[2] >> 3; let g = by.get(k); if (!g) by.set(k, g = []); g.push(d); }
    for (const g of by.values()) {
      const c = g[0].c; t.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      for (let i = 0; i < g.length; i += 300) { t.beginPath(); for (const d of g.slice(i, i + 300)) { t.moveTo(d.x + d.r, d.y); t.arc(d.x, d.y, d.r, 0, 6.2832); } t.fill(); }
    }
  };
  const settleDown = () => {   // once nothing moves, keep the still dots as one picture
    for (const d of D) { d.x = d.tx; d.y = d.ty; d.r = d.tr; d.vx = d.vy = 0; d.c = d.tc.slice(); }
    rest = document.createElement('canvas'); rest.width = cv.width; rest.height = cv.height; const t = rest.getContext('2d'); t.setTransform(...['a', 'b', 'c', 'd', 'e', 'f'].map(k => cx.getTransform()[k])); flat(t, true); pulse = D.filter(d => d.s > -9);
  };
  const paint = () => {
    cx.clearRect(0, 0, W, H);
    for (const m of marks) if (m.line) { cx.strokeStyle = '#ffffff'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(W * 0.04, m.line); cx.lineTo(W * 0.96, m.line); cx.stroke(); }
    const p = scene === 0 && !still ? beatAt() : -99;
    if (rest) { cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(rest, 0, 0); cx.restore(); } else flat(cx);
    for (const d of rest ? pulse : D) {
      if (d.r < 0.2 || (d.s < -8 && d.h < 0.05)) continue;
      const g = p > -9 && d.s > -9 ? Math.exp(-(((d.s - p) / (d.s > p ? 0.02 : 0.16)) ** 2)) : 0; if (rest && g < 0.02) continue;   // only the dots the beat is passing
      const mix = q => (d.c[q] + (RED[q] - d.c[q]) * g) | 0;
      const col = `rgb(${mix(0)},${mix(1)},${mix(2)})`, R = d.r * (1 + 0.55 * g), ring = d.h * d.r * 0.36;
      cx.beginPath(); cx.arc(d.x, d.y, R - ring / 2, 0, 6.2832);
      if (d.h < 0.5) { cx.fillStyle = col; cx.fill(); } else { cx.strokeStyle = col; cx.lineWidth = Math.max(1, ring); cx.stroke(); }
    }
    cx.fillStyle = scene === 4 ? '#ffffff' : 'rgb(10,16,32)'; cx.globalAlpha = Math.max(0, Math.min(1, (clock - shown) * 2.5));
    for (const m of marks) { cx.font = `${m.b ? 600 : 400} ${m.s}px ${FONT}`; cx.textAlign = m.al; const w = cx.measureText(m.t).width, l = m.al === 'center' ? w / 2 : m.al === 'right' ? w : 0; cx.fillText(m.t, Math.max(l + 10, Math.min(W - 10 - w + l, m.x)), m.y); }
    cx.globalAlpha = 1;
  };
  const frame = now => {
    let e = 0, n = Math.min(4, Math.max(1, Math.round((now - last) / 16.7))); last = now;
    if (still) clock += 1; else while (n--) e = step();
    if (scene === 0 && !rest && !mouse.on && e < 60 && clock > shown + 1.2 && D.every(d => clock >= d.wait)) settleDown();
    paint();
    if (e > 6 || clock < shown + 0.5 || alive()) requestAnimationFrame(frame); else awake = false;
  };
  const wake = () => { if (!awake && ready) { awake = true; last = performance.now(); requestAnimationFrame(frame); } };

  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = !still; if (mouse.on) rest = null; wake(); }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, e => { if (t === 'blur' || e.pointerType !== 'mouse') { mouse.on = 0; wake(); } });
  document.documentElement.addEventListener('pointerleave', () => { mouse.on = 0; wake(); });

  /* ---- scrolling picks the scene ---- */
  const pick = force => {
    let s = 0; parts.forEach((p, i) => { if (p.getBoundingClientRect().top < H * 0.55) s = i; });
    if (s === scene && !force) return;
    scene = s; document.body.dataset.scene = s;
    parts.forEach((p, i) => { p.firstElementChild.classList.toggle('on', i === s); p.classList.toggle('now', i === s); });
    clearTimeout(turn); paid = still; write();
    if (s === 3 && !still) turn = setTimeout(() => { if (scene === 3) settle(true); }, 2600);
    arrange(force === 'still' ? 0 : 0.7);
  };
  const size = () => {
    const w = innerWidth, h = innerHeight; if (w === W && Math.abs(h - H) < 90 && H) return;   // a phone's address bar coming and going is not a resize
    W = w; H = h; thin = W <= 820; const q = Math.min(2, devicePixelRatio || 1);
    cv.width = W * q; cv.height = H * q; cv.style.height = H + 'px'; cx.setTransform(q, 0, 0, q, 0, 0);
    if (ready) { write(); arrange(0); }
  };
  addEventListener('scroll', () => pick(), { passive: true });
  document.addEventListener('visibilitychange', () => wake());
  addEventListener('resize', size);

  const hot = window.claude?.hot; hot?.snapshot(() => st);
  const boot = async d => {
    if (d && WAYS[d.way] && d.seen >= 0) st = { ...START, ...d };
    try { await Promise.race([document.fonts.load(`700 80px ${FONT}`, '93¢'), new Promise(r => setTimeout(r, 2500))]); } catch { /* fallback letters still work */ }
    size(); write();
    for (const d of D) { d.x = W * d.j; d.y = -20 - H * 0.7 * ((d.a / 6.283 + d.j) % 1); d.r = 2; }
    ready = true; pick(true);
  };
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
