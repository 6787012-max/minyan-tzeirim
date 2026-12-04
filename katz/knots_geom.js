/*
 * knots_geom.js: גאומטריה של משפחת קשרי השמונה (קשרי פיתול).
 * משותף לעמוד katz/knots.html ולשער הבדיקה tools/knots/verify_knots4.js.
 * הקו המרכזי (הציר) נבנה מהמתכון: n חצאי פיתול, עין, וקצה עובד שחוצה את העין.
 * בכפולים (לולאה, חיבור) כל חבל הוא היסט של הציר, וכל הקו מוגדל פי 1.6.
 */
(function (root) {
  'use strict';

  var PI = Math.PI;
  var WU1 = 0.2;       // רוחב החבל בקשר יחיד (יחידות ציור)
  var D1 = 0.14;       // היסט כל חבל בכפול, לפני ההגדלה
  var SC_MULTI = 1.6;  // הגדלת הכפולים
  var STEP_SEC = 6.5;  // שניות לכל שלב בסרט
  var TURNS = ['', 'חצי סיבוב אחד', 'שני חצאי סיבוב', 'שלושה חצאי סיבוב', 'ארבעה חצאי סיבוב'];

  var DEFS = [
    { id: 'simple', name: 'קשר פשוט', n: 1, form: 'single', purpose: 'הבסיס לכמעט כל הקשרים. נלמד ראשון, ומשמש בתוך קשרים אחרים.' },
    { id: 'eight', name: 'קשר שמונה', n: 2, form: 'single', purpose: 'קשר עוצר: מונע מהחבל להחליק מחור או ממכשיר. קל לזהות ולבדוק.' },
    { id: 'nine', name: 'קשר תשע', n: 3, form: 'single', purpose: 'שייך למשפחת קשרי השמונה שנלמדו בקורס.' },
    { id: 'ten', name: 'קשר עשר', n: 4, form: 'single', purpose: 'שייך למשפחת קשרי השמונה שנלמדו בקורס.' },
    { id: 'loop_simple', name: 'לולאת קשר פשוט', n: 1, form: 'loop', purpose: 'לולאה שנוצרת מכפל החבל. מוצגת כאן להבנת הצורה בלבד.' },
    { id: 'loop_eight', name: 'לולאת קשר שמונה', n: 2, form: 'loop', purpose: 'לולאה על כפל חבל, עם קשר שמונה. מוצגת להבנת הצורה בלבד.' },
    { id: 'loop_nine', name: 'לולאת קשר תשע', n: 3, form: 'loop', purpose: 'לולאה על כפל חבל, עם קשר תשע. מוצגת להבנת הצורה בלבד.' },
    { id: 'water', name: 'קשר מים', n: 1, form: 'join', purpose: 'חיבור של שני חבלים על ידי קשר פשוט. מוצג להבנה בלבד.' },
    { id: 'join_eight', name: 'חיבור שמונה', n: 2, form: 'join', purpose: 'חיבור של שני חבלים על ידי קשר שמונה. מוצג להבנה בלבד.' }
  ];

  // ציר הקשר: זנב, גדיל א', עין, גדיל ב', קצה עובד. מחזיר נקודות ואינדקסים לשלבים.
  function axisPath(n, sc) {
    var a = sc, p = 1.3 * sc, H = 2.2 * sc, T0 = 1.0 * sc, r = 0.5 * sc, rc = 0.35 * sc;
    var ye = p * n, yM = ye + H / 2;
    var xL = -a - 2 * r, xR = a + 0.9 * sc;
    var P = [], tag = [], idx = {}, i, s, ph, th, m = 24 * n, ph0, ph1;
    function add(x, y, t) { P.push({ x: x, y: y }); tag.push(t); }

    add(a, -T0, 'tail');
    add(a, 0, 'tail');
    for (i = 1; i <= m; i++) { s = n * i / m; add(a * Math.cos(PI * s), p * s, 'A'); }

    idx.eye0 = P.length;
    ph0 = (n % 2 === 0) ? 0 : PI;
    ph1 = PI - ph0;
    for (i = 1; i <= 40; i++) {
      ph = ph0 + (ph1 - ph0) * i / 40;
      add(a * Math.cos(ph), ye + H * Math.sin(ph), 'eye');
    }

    for (i = 1; i <= m; i++) { s = n * (1 - i / m); add(-a * Math.cos(PI * s), p * s, 'B'); }

    // קצה עובד: מתעגל החוצה (שמאלה), עולה, ואז חוצה את העין לרוחבה
    idx.work0 = P.length;
    for (i = 1; i <= 30; i++) { th = -PI * i / 30; add(-a - r + r * Math.cos(th), r * Math.sin(th), 'work'); }
    for (i = 1; i <= 20; i++) { add(xL, (yM - rc) * i / 20, 'work'); }
    for (i = 1; i <= 12; i++) {
      ph = PI - (PI / 2) * i / 12;
      add(xL + rc + rc * Math.cos(ph), (yM - rc) + rc * Math.sin(ph), 'work');
    }
    idx.horiz0 = P.length;
    var x0 = xL + rc;
    for (i = 1; i <= 80; i++) { add(x0 + (xR - x0) * i / 80, yM, 'work'); }

    return { pts: P, tags: tag, idx: idx, yM: yM, xR: xR, p: p };
  }

  function cumArc(pts) {
    var s = [0], i;
    for (i = 1; i < pts.length; i++) {
      s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    return s;
  }

  // היסט מקביל של הציר: sign=+1 או -1, לפי הנורמל השמאלי של כיוון הציר
  function offsetPts(P, D, sign) {
    var out = [], i, a, b, tx, ty, L;
    for (i = 0; i < P.length; i++) {
      a = P[Math.max(0, i - 1)];
      b = P[Math.min(P.length - 1, i + 1)];
      tx = b.x - a.x; ty = b.y - a.y;
      L = Math.hypot(tx, ty) || 1;
      tx /= L; ty /= L;
      out.push({ x: P[i].x + sign * D * (-ty), y: P[i].y + sign * D * tx });
    }
    return out;
  }

  // חיתוך שני קטעים: מחזיר t על הקטע הראשון ו-u על השני, או null
  function segInt(a, b, c, d) {
    var rx = b.x - a.x, ry = b.y - a.y, qx = d.x - c.x, qy = d.y - c.y;
    var den = rx * qy - ry * qx;
    if (Math.abs(den) < 1e-12) { return null; }
    var cax = c.x - a.x, cay = c.y - a.y;
    var t = (cax * qy - cay * qx) / den;
    var u = (cax * ry - cay * rx) / den;
    if (t < 0 || t > 1 || u < 0 || u > 1) { return null; }
    return { t: t, u: u };
  }

  // כל החיתוכים בין הקטעים של כל הקווים (לא שכנים בתוך אותו קו; קצוות משותפים לא נספרים)
  function findHits(polys) {
    var hits = [], pi, pj, i, j, A, B, r, x, y, k, e, near;
    for (pi = 0; pi < polys.length; pi++) {
      for (pj = pi; pj < polys.length; pj++) {
        A = polys[pi]; B = polys[pj];
        for (i = 0; i < A.pts.length - 1; i++) {
          for (j = (pi === pj ? i + 2 : 0); j < B.pts.length - 1; j++) {
            r = segInt(A.pts[i], A.pts[i + 1], B.pts[j], B.pts[j + 1]);
            if (!r) { continue; }
            x = A.pts[i].x + r.t * (A.pts[i + 1].x - A.pts[i].x);
            y = A.pts[i].y + r.t * (A.pts[i + 1].y - A.pts[i].y);
            near = false;
            e = [A.pts[0], A.pts[A.pts.length - 1], B.pts[0], B.pts[B.pts.length - 1]];
            for (k = 0; k < e.length; k++) {
              if (Math.hypot(x - e[k].x, y - e[k].y) < 1e-6) { near = true; }
            }
            if (near) { continue; }
            hits.push({
              x: x, y: y,
              a: { poly: pi, s: A.s[i] + r.t * (A.s[i + 1] - A.s[i]), ax: A.ax[i] + r.t * (A.ax[i + 1] - A.ax[i]) },
              b: { poly: pj, s: B.s[j] + r.u * (B.s[j + 1] - B.s[j]), ax: B.ax[j] + r.u * (B.ax[j + 1] - B.ax[j]) }
            });
          }
        }
      }
    }
    return hits;
  }

  function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  function build(def) {
    var multi = def.form !== 'single';
    var sc = multi ? SC_MULTI : 1;
    var WU = WU1 * sc;
    var D = multi ? D1 * sc : 0;
    var n = def.n;
    var geo = axisPath(n, sc);
    var AP = geo.pts, IDX = geo.idx, p = geo.p, yM = geo.yM, xR = geo.xR;
    var AS = cumArc(AP), Stot = AS[AS.length - 1];

    // חיתוכי הציר עצמו (הקו המקורי)
    var axisHits = findHits([{ pts: AP, s: AS, ax: AS }]);
    var AX = axisHits.map(function (h) {
      var lab = Math.abs(h.x) < 0.05 * sc ? 'T' + Math.round(h.y / p + 0.5) : (h.x > 0 ? 'E+' : 'E-');
      return { x: h.x, y: h.y, label: lab, va: h.a.ax, vb: h.b.ax };
    });

    // מעל/מתחת לפי המתכון: לאורך הקו, מעל, מתחת, מעל...
    var vis = [];
    AX.forEach(function (c, ci) { vis.push({ ax: c.va, c: ci }, { ax: c.vb, c: ci }); });
    vis.sort(function (u, v) { return u.ax - v.ax; });
    vis.forEach(function (v, i) { v.over = (i % 2 === 0); v.label = AX[v.c].label; });
    AX.forEach(function (c, ci) {
      var mine = vis.filter(function (v) { return v.c === ci; });
      var ov = mine.filter(function (v) { return v.over; });
      var un = mine.filter(function (v) { return !v.over; });
      c.nOver = ov.length; c.nUnder = un.length;
      c.overAx = ov.length ? ov[0].ax : NaN;
      c.underAx = un.length ? un[0].ax : NaN;
      c.firstAx = mine.length ? Math.min(mine[0].ax, mine[mine.length - 1].ax) : NaN;
      c.firstOver = mine.length ? mine.slice().sort(function (u, v) { return u.ax - v.ax; })[0].over : false;
    });
    var seq = vis.map(function (v) { return v.label; });

    // הקווים: יחיד = הציר. לולאה = שני היסטים + קשת בקצה. חיבור = שני חבלים מוארכים
    var polys, hits;
    if (!multi) {
      polys = [{ pts: AP, s: AS, ax: AS, color: '#c8843f' }];
      hits = axisHits;
    } else {
      var Lp = offsetPts(AP, D, 1), Lm = offsetPts(AP, D, -1), k, i2;
      if (def.form === 'loop') {
        var arc = [];
        for (k = 0; k <= 12; k++) {
          var phA = PI / 2 - PI * k / 12;
          arc.push({ x: xR + D * Math.cos(phA), y: yM + D * Math.sin(phA) });
        }
        var arcAx = arc.map(function () { return Stot; });
        polys = [
          { pts: Lp, s: null, ax: AS, color: '#c8843f' },
          { pts: Lm, s: null, ax: AS, color: '#c8843f' },
          { pts: arc, s: null, ax: arcAx, color: '#c8843f' }
        ];
      } else {
        var TL = 1.2 * sc, NE = 12;
        var y0 = Lp[0].y, x1 = Lp[0].x, ext1 = [], ext2 = [];
        for (k = 0; k < NE; k++) { ext1.push({ x: x1, y: y0 - TL + TL * k / NE }); }
        var xe = Lm[Lm.length - 1].x, ye2 = Lm[Lm.length - 1].y;
        for (k = 1; k <= NE; k++) { ext2.push({ x: xe + TL * k / NE, y: ye2 }); }
        var ax1 = ext1.map(function () { return 0; }), ax2 = ext2.map(function () { return Stot; });
        polys = [
          { pts: ext1.concat(Lp), s: null, ax: ax1.concat(AS), color: '#c8843f' },
          { pts: Lm.concat(ext2), s: null, ax: AS.concat(ax2), color: '#3f7fc8' }
        ];
      }
      polys.forEach(function (po) { po.s = cumArc(po.pts); });
      hits = findHits(polys);
    }
    if (!multi) { polys[0].s = AS; }

    // חיתוך כל חיתוך-תת לחיתוך הציר שלו, וקביעת מי מעל
    var tolSp = multi ? Math.max(0.25, 4 * D) : 0.25;
    var tolAx = multi ? 4 * D + 0.05 : 0.05;
    var subs = [], stray = 0, badAx = 0;
    hits.forEach(function (h) {
      var best = -1, bd = Infinity;
      AX.forEach(function (c, ci) {
        var d = Math.hypot(h.x - c.x, h.y - c.y);
        if (d < bd) { bd = d; best = ci; }
      });
      if (best < 0 || bd > tolSp) { stray++; return; }
      var c = AX[best];
      var da = Math.abs(h.a.ax - c.overAx), db = Math.abs(h.b.ax - c.overAx);
      var aOver = da <= db;
      var overD = aOver ? da : db;
      var underD = aOver ? Math.abs(h.b.ax - c.underAx) : Math.abs(h.a.ax - c.underAx);
      if (!(overD <= tolAx && underD <= tolAx)) { badAx++; }
      subs.push({
        c: best, x: h.x, y: h.y,
        vis: [
          { poly: h.a.poly, s: h.a.s, ax: h.a.ax, over: aOver },
          { poly: h.b.poly, s: h.b.s, ax: h.b.ax, over: !aOver }
        ]
      });
    });

    // רווחים בחבל התחתון: כל מעבר תחתון נחתך משני צידיו
    var gapH = 0.9 * WU;
    polys.forEach(function (po) { po.gaps = []; });
    subs.forEach(function (sb) {
      sb.vis.forEach(function (v) {
        if (!v.over) { polys[v.poly].gaps.push([v.s - gapH, v.s + gapH]); }
      });
    });

    // בדיקות השער
    var checks = [];
    function chk(name, ok, detail) { checks.push({ name: name, ok: !!ok, detail: detail || '' }); }

    chk('מספר חיתוכי הציר = n+2', AX.length === n + 2, AX.length + ' מתוך ' + (n + 2));

    var seqOK = seq.length === 2 * (n + 2);
    if (seqOK) {
      var isE = function (l) { return l === 'E+' || l === 'E-'; };
      var okA = true, i3;
      for (i3 = 0; i3 < n; i3++) { if (seq[i3] !== 'T' + (i3 + 1)) { okA = false; } }
      var E1 = seq.slice(n, n + 2), E2 = seq.slice(2 * n + 2, 2 * n + 4);
      var okE1 = isE(E1[0]) && isE(E1[1]) && E1[0] !== E1[1];
      var okE2 = isE(E2[0]) && isE(E2[1]) && E2[0] !== E2[1] && E1.indexOf(E2[0]) >= 0 && E1.indexOf(E2[1]) >= 0;
      var okB = true;
      for (i3 = 0; i3 < n; i3++) { if (seq[n + 2 + i3] !== 'T' + (n - i3)) { okB = false; } }
      seqOK = okA && okE1 && okB && okE2;
    }
    chk('רצף הביקורים: T1..Tn, שני חיתוכי עין, Tn..T1, שני חיתוכי עין', seqOK, seq.join(' '));

    var altOK = AX.length > 0 && AX.every(function (c) { return c.nOver === 1 && c.nUnder === 1; });
    chk('מעל ומתחת מתחלפים לאורך הקו, ובכל חיתוך ביקור אחד מעל ואחד מתחת', altOK);

    var minD = Infinity, i4, j4;
    for (i4 = 0; i4 < AX.length; i4++) {
      for (j4 = i4 + 1; j4 < AX.length; j4++) {
        minD = Math.min(minD, Math.hypot(AX[i4].x - AX[j4].x, AX[i4].y - AX[j4].y));
      }
    }
    var needD = (multi ? 4 : 2) * WU;
    chk('מרחק מינימלי בין חיתוכים גדול מ-' + (multi ? 'ארבע' : 'שתי') + ' פעמים רוחב החבל', minD > needD, minD.toFixed(2) + ' מול ' + needD.toFixed(2));

    if (multi) {
      var per = AX.map(function () { return 0; });
      subs.forEach(function (sb) { per[sb.c]++; });
      var clusterOK = per.length > 0 && per.every(function (v) { return v === 4; });
      chk('כל חיתוך של הציר מופיע בדיוק כ-4 חיתוכי חבלים (כפול על כפול)', clusterOK && stray === 0, per.join(','));
      chk('שני קווי ההיסט לא חותכים זה את זה מחוץ לחיתוכים', stray === 0, 'מחוץ: ' + stray);
      chk('הזוג שמעל עובר כולו מעל הזוג שמתחת', badAx === 0, 'חריגות: ' + badAx);
    } else {
      chk('הקו היחיד: כל חיתוך אחד בלבד', subs.length === AX.length && stray === 0, subs.length + ' מתוך ' + AX.length);
    }

    var ok = checks.every(function (c) { return c.ok; });

    // שלבי ההנפשה (לפי מיקום לאורך הציר)
    var eyeAx = AS[IDX.eye0], workAx = AS[IDX.work0], horAx = AS[IDX.horiz0];
    var rightWork = NaN;
    vis.forEach(function (v) {
      if (isNaN(rightWork) && v.label === 'E+' && v.ax > workAx) { rightWork = v.ax; }
    });
    if (isNaN(rightWork)) { rightWork = horAx; }
    var split = rightWork + 0.02;
    var stages = [
      { from: 0, to: eyeAx, text: 'עושים כפל ועין: מכופפים את החבל על עצמו.' },
      { from: eyeAx, to: workAx, text: 'מסובבים את העין: ' + TURNS[n] + '.' },
      { from: workAx, to: split, text: 'משחילים את הקצה בתוך העין: הוא חוצה אותה לרוחבה.' },
      { from: split, to: Stot, text: 'מהדקים: מושכים את שני הקצוות עד שהקשר נסגר.' }
    ];

    var bb = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
    polys.forEach(function (po) {
      po.pts.forEach(function (q) {
        bb.minX = Math.min(bb.minX, q.x); bb.maxX = Math.max(bb.maxX, q.x);
        bb.minY = Math.min(bb.minY, q.y); bb.maxY = Math.max(bb.maxY, q.y);
      });
    });

    return {
      id: def.id, name: def.name, purpose: def.purpose, n: n, form: def.form,
      sc: sc, WU: WU, D: D, polys: polys,
      axis: { pts: AP, ax: AS },
      Stot: Stot, stages: stages, AX: AX, subs: subs, checks: checks, ok: ok, bbox: bb,
      turns: TURNS[n]
    };
  }

  // ציר זמן לסרט: לכל קשר 3 שניות כותרת, 4 שלבים, 4 שניות סיכום (33 שניות)
  function timeline(list) {
    var t = 0, out = [];
    list.forEach(function (K) {
      var item = { id: K.id, name: K.name, purpose: K.purpose, start: t, titleEnd: t + 3, end: t + 33, total: K.Stot, steps: [] };
      K.stages.forEach(function (st, i) {
        item.steps.push({ idx: i + 1, from: st.from, to: st.to, text: st.text, start: t + 3 + i * STEP_SEC, end: t + 3 + (i + 1) * STEP_SEC });
      });
      out.push(item);
      t = item.end;
    });
    return out;
  }

  function stateAt(tl, sec) {
    var it = tl[tl.length - 1], i, st;
    for (i = 0; i < tl.length; i++) {
      if (sec >= tl[i].start && sec < tl[i].end) { it = tl[i]; break; }
    }
    if (sec < it.titleEnd) {
      return { item: it, cur: 0, mode: 'title', caption: it.name + '. ' + it.purpose };
    }
    for (i = 0; i < it.steps.length; i++) {
      st = it.steps[i];
      if (sec >= st.start && sec < st.end) {
        var u = (sec - st.start) / (st.end - st.start);
        return { item: it, cur: st.from + (st.to - st.from) * ease(u), mode: 'step', caption: st.text, step: st.idx };
      }
    }
    return { item: it, cur: it.total, mode: 'final', caption: 'זה הקשר המלא: ' + it.name + '.' };
  }

  var api = { DEFS: DEFS, build: build, timeline: timeline, stateAt: stateAt, ease: ease, STEP_SEC: STEP_SEC };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; } else { root.KnotGeom = api; }
})(typeof self !== 'undefined' ? self : this);
