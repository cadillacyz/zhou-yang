/* The accounts of M1 (SSRN 7751819, v2.3; Ontario's reading from held v2.5.1). Pure functions, no page access.
   s = saved hours a physician-month; m = s/5; R = pay for five paid hours; A = per-visit pay for 15 added visits.
   Split form (clinic-hours charting billed, after-hours billed share b):  dY = m[aA - (r - f)R - b f R]
   One-share form (Ontario at or past the limit, or not sure):            dY = m[-r b R + aA + (1 - b) a R]
   Province's outlay change = dY + licence if the province pays it.  Physician's cash = dY - 5 x visits - licence if you pay. */
(function (root) {
  'use strict';
  var F = 116 / 205;            // after-hours share of the saving (WIHV 2026: 1.16 of 2.05 h a week)
  var U = 89 / 1025;            // share of saved time with no stated use
  var A_STATED = 178 / 1025;    // stated-uses visits share
  var BOUND = 1 - F;            // timing bound on the visits share
  var WEEKS = 46, DAYS = 5;     // working weeks a year, working days a week
  var SVC_COST = 5;             // stipulated cost per added visit, CAD
  var BC_FAC = 1.0275 * 1.01;   // BC 2025 memorandum of agreement, not yet printed
  var RATES = {
    bc: { hourly: { R: 650 * BC_FAC, A: 375 * BC_FAC, name: 'LFP' } },
    bcbase: { hourly: { R: 650, A: 375, name: 'LFP, printed rate' } },
    ab: { hourly: { R: 577.5, A: 413.4, name: 'PCPCM' } },
    on: { hourly: { R: 400, A: 15 * 0.30 * 44.55, name: 'FHO+' }, ffs: { R: 0, A: 15 * 44.55, name: 'fee-for-service' } }
  };
  var PRIORS = {               // author's judged billed shares (M1 Table E1; Ontario from held v2.5.1)
    bc: [0.60, 0.95], bcbase: [0.60, 0.95], ab: [0.70, 1.00],
    on_under: [0.65, 0.95], on_past: [0, 0], on_unsure: [1233 / 5125, 3486 / 5125]
  };
  function split(a) { var r = Math.max(F, 1 - U - a); return { r: r, a: a, d: 1 - r - a }; }
  function hoursPerMonth(minDay) { return minDay * DAYS * WEEKS / 12 / 60; }
  function form(inp) {
    if (inp.pay === 'fixed') return 'fixed';
    if (inp.pay === 'ffs') return 'ffs';
    if (inp.prov === 'on' && inp.limit && inp.limit !== 'under') return 'one';
    return 'split';
  }
  function priorKey(inp) { return inp.prov === 'on' ? 'on_' + (inp.limit || 'under') : inp.prov; }
  function defaultBill(inp) { var p = PRIORS[priorKey(inp)]; return (p[0] + p[1]) / 2; }
  function rates(inp) {
    var t = RATES[inp.prov]; if (!t) throw new Error('province');
    var k = inp.pay === 'ffs' ? 'ffs' : 'hourly';
    if (inp.pay === 'fixed') return { R: 0, A: 0 };
    if (!t[k]) throw new Error('pay model not covered');
    return t[k];
  }
  function dY(inp, a, s, b) {
    var f = form(inp), q = rates(inp), m = s / 5, sp = split(a);
    if (f === 'fixed') return 0;
    if (f === 'ffs') return m * a * q.A;
    if (f === 'one') return m * (-sp.r * b * q.R + a * q.A + (1 - b) * a * q.R);
    return m * (a * q.A - (sp.r - F) * q.R - b * F * q.R);
  }
  function evaluate(inp) {
    var a = inp.visits, L = inp.licence, s = hoursPerMonth(inp.minDay), b = inp.bill;
    if (!(a >= 0 && a <= BOUND + 1e-12)) throw new Error('visits share outside 0 to the timing bound');
    if (!(s >= 0) || !(L >= 0)) throw new Error('negative input');
    var f = form(inp), sp = split(a), q = rates(inp), m = s / 5;
    if (f === 'split' || f === 'one') { if (!(b >= 0 && b <= 1)) throw new Error('billed share outside 0 to 1'); } else b = 0;
    var visits = 3 * s * a;
    var y = dY(inp, a, s, b);
    var youPay = inp.payer !== 'province';
    var svc = f === 'fixed' ? 0 : SVC_COST * visits;
    var out = {
      form: f, s: s, r: sp.r, d: sp.d, visitsMonth: visits, hoursHome: sp.r * s, hoursOther: sp.d * s,
      dY: y, physician: y - svc - (youPay ? L : 0), province: y + (youPay ? 0 : L),
      physicianBeforeLicence: y - svc
    };
    // Break-even lines
    if (youPay) {
      out.beKind = 'you';
      out.maxLicence = y - svc;                                       // licence your cash covers
      out.costPerHour = out.hoursHome > 0 ? (L - (y - svc)) / out.hoursHome : null;
    } else if (f === 'split') {
      out.beKind = 'province_split';
      out.beBill = m > 0 ? (a * q.A + L / m - (sp.r - F) * q.R) / (F * q.R) : null;   // M1 equation (3)
    } else if (f === 'one') {
      out.beKind = 'province_one';
      out.beBill = m > 0 ? (a * (q.A + q.R) + L / m) / ((sp.r + a) * q.R) : null;
    } else {
      out.beKind = f === 'ffs' ? 'province_ffs' : 'province_fixed';
    }
    // Ranges: half and double the minutes; judged billing range where billing matters
    var bs = (f === 'split' || f === 'one') ? PRIORS[priorKey(inp)] : [b, b];
    var lo = Infinity, hi = -Infinity, plo = Infinity, phi = -Infinity;
    [0.5, 2].forEach(function (k) {
      bs.forEach(function (bb) {
        var ss = s * k, yy = dY(inp, a, ss, bb), sv = f === 'fixed' ? 0 : SVC_COST * 3 * ss * a;
        var c = yy - sv - (youPay ? L : 0), p = yy + (youPay ? 0 : L);
        lo = Math.min(lo, c); hi = Math.max(hi, c); plo = Math.min(plo, p); phi = Math.max(phi, p);
      });
    });
    out.range = { physician: [lo, hi], province: [plo, phi], bill: bs };
    return out;
  }
  function curve(inp, n) {
    var pts = [], s = hoursPerMonth(inp.minDay);
    for (var i = 0; i <= n; i++) {
      var a = BOUND * i / n, row = { a: a };
      [['mid', 1], ['half', 0.5], ['dbl', 2]].forEach(function (p) {
        var c = Object.assign({}, inp, { visits: a, minDay: inp.minDay * p[1] });
        row[p[0]] = evaluate(c).physician;
      });
      pts.push(row);
    }
    return pts;
  }
  root.CALC = { evaluate: evaluate, curve: curve, split: split, defaultBill: defaultBill, priorKey: priorKey, hoursPerMonth: hoursPerMonth,
    PRIORS: PRIORS, RATES: RATES, F: F, U: U, A_STATED: A_STATED, BOUND: BOUND, DEFAULT_MIN: 24.6, DEFAULT_LICENCE: 115 };
})(typeof window !== 'undefined' ? window : globalThis);
