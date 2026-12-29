/* עמוד מקומות להפעלות: הצגה, סינון, מפה (עם חלופה בלי עקיפה), והוספת מקום.
   כל נתון מוצג עם textContent בלבד, ולא עם HTML. */
(function () {
  'use strict';
  var PL = window.PlacesLogic;
  var API = 'https://cmsusfmwjtpfewbydzpi.supabase.co/functions/v1/katz-course';
  var K = new URLSearchParams(location.search).get('k') || '';
  var DATA = { places: [] };
  var map = null, markers = null, mapFailed = false, tilesOk = 0, tilesBad = 0;
  var photos = [];
  var closedVisible = false;
  var activeRec = '';
  var RECS_ALL = [];
  var pageLimit = 0, lastFilterKey = '';
  var MORE_FILTERS = ['fType', 'fWater', 'fToilets', 'fPrice'];
  var FILTER_BY_QUERY = { region: 'fRegion', type: 'fType', group: 'fGroup', shade: 'fShade',
    water: 'fWater', toilets: 'fToilets', price: 'fPrice', q: 'fQ' };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeHttps(u) { return /^https:\/\/[^\s]+$/.test(String(u || '')); }

  /* ── טעינה ── */
  function boot() {
    var inline = null;
    try {
      var s = $('inline-data');
      var t = s ? s.textContent.trim() : '';
      inline = t ? JSON.parse(t) : null;
    } catch (e) { inline = null; }
    if (inline) return init(inline);
    fetch('places.json', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
      .then(init)
      .catch(function () { $('resultMsg').textContent = 'לא הצלחנו לטעון את רשימת המקומות. נסו לרענן את הדף.'; });
  }

  function init(data) {
    DATA = data || { places: [] };
    if (!Array.isArray(DATA.places)) DATA.places = [];
    var back = $('back');
    back.href = K ? 'index.html?k=' + encodeURIComponent(K) : 'index.html';
    fillSelects();
    applyQuery(location.search);
    ['fRegion', 'fType', 'fGroup', 'fShade', 'fWater', 'fToilets', 'fPrice'].forEach(function (id) {
      $(id).addEventListener('change', render);
    });
    $('fQ').addEventListener('input', render);
    $('fReset').addEventListener('click', function () {
      ['fRegion', 'fType', 'fGroup', 'fShade', 'fWater', 'fToilets', 'fPrice'].forEach(function (id) { $(id).value = ''; });
      $('fQ').value = '';
      activeRec = '';
      render();
    });
    $('shareBtn').addEventListener('click', share);
    $('morePlaces').addEventListener('click', function () {
      pageLimit += PL.PAGE_SIZE;
      render();
    });
    $('showClosed').addEventListener('click', function () {
      closedVisible = !closedVisible;
      render();
    });
    $('generated').textContent = DATA.generated_at ? 'הנתונים עודכנו: ' + (PL.fmtDate(DATA.generated_at) || DATA.generated_at) : '';
    setupForm();
    applyAddSwitch();
    RECS_ALL = PL.recommendations(DATA.places);
    initMap();
    render();
  }

  /* ── מתג הוספת מקום: כבוי = כפתור, סרגל תחתון וטופס מוסתרים, ו-#add לא פותח כלום ── */
  function applyAddSwitch() {
    var on = PL.ADD_ENABLED === true;
    $('add').hidden = !on;
    $('addBtn').hidden = !on;
    $('addBar').hidden = !on;
    if (on && location.hash === '#add') {
      $('addPlace').open = true;
      $('add').scrollIntoView();
    }
  }

  /* ── המלצות: רשת 2x2 של כפתורים עם סמל, שם ומונה. לחיצה מסננת, ולחיצה שנייה מבטלת.
     שורת ה"למה" מופיעה רק אחרי בחירה ── */
  var REC_ICONS = {
    summer: [['circle', null, [24, 24, 8]], ['path', 'M24 6 V12 M24 36 V42 M6 24 H12 M36 24 H42 M11 11 L15 15 M33 33 L37 37 M37 11 L33 15 M15 33 L11 37']],
    big: [['circle', null, [16, 18, 6]], ['circle', null, [32, 18, 6]], ['path', 'M6 40 C6 30 26 30 26 40 M22 40 C22 30 42 30 42 40']],
    free: [['path', 'M6 16 H42 V22 A4 4 0 0 0 42 30 V34 H6 V30 A4 4 0 0 0 6 22 Z'], ['path', 'M30 16 V34']],
    indoor: [['path', 'M6 42 V20 L24 8 L42 20 V42 Z'], ['path', 'M6 42 H42'], ['rect', null, [18, 28, 12, 14]]]
  };
  function renderRecs() {
    var box = $('recs');
    var list = $('recList');
    list.textContent = '';
    box.hidden = RECS_ALL.length === 0;
    RECS_ALL.forEach(function (r) {
      var b = el('button', 'rec');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(activeRec === r.id));
      b.appendChild(svgIcon(REC_ICONS[r.id] || [], 'rec-icon'));
      b.appendChild(el('span', 'rec-name', r.title));
      b.appendChild(el('span', 'rec-count', String(r.count)));
      b.addEventListener('click', function () {
        activeRec = activeRec === r.id ? '' : r.id;
        render();
      });
      list.appendChild(b);
    });
    var rec = activeRecord();
    var why = $('recWhy');
    why.textContent = rec ? rec.why : '';
    why.hidden = !rec;
  }

  function activeRecord() {
    for (var i = 0; i < RECS_ALL.length; i++) if (RECS_ALL[i].id === activeRec) return RECS_ALL[i];
    return null;
  }

  /* ── אייקונים לסוגי מקום: ציור בקוד בלבד (בלי אנשים ובלי תמונות מהרשת) ── */
  var NS = 'http://www.w3.org/2000/svg';
  var TYPE_ICON_SHAPES = {
    'בית הארחה': [['path', 'M6 40 V22 L24 10 L42 22 V40 Z'], ['path', 'M19 40 V30 H29 V40'], ['rect', null, [11, 24, 6, 6]]],
    'אולם קטן': [['path', 'M8 20 L24 10 L40 20 Z'], ['path', 'M12 22 V38 M20 22 V38 M28 22 V38 M36 22 V38'], ['path', 'M8 40 H40']],
    'פארק': [['circle', null, [24, 18, 10]], ['path', 'M24 28 V40'], ['path', 'M18 40 H30']],
    'יער או חניון': [['path', 'M14 36 L8 20 L13 20 L6 8 L24 8 L17 20 L22 20 Z'], ['path', 'M30 40 L24 26 L29 26 L22 14 L38 14 L31 26 L36 26 Z']],
    'מקום פתוח': [['circle', null, [34, 14, 6]], ['path', 'M4 40 C12 26 22 26 28 34 C32 28 38 28 44 38 V40 Z']],
    'חוות פעילות': [['path', 'M24 40 V22'], ['path', 'M24 24 C24 14 16 10 10 12 C12 20 16 24 24 24 Z'], ['path', 'M24 22 C24 12 32 8 38 10 C36 18 32 22 24 22 Z']]
  };
  /* סמלים נבנים עם createElementNS מתוך צורות קבועות בקוד, בלי HTML ובלי תמונות מהרשת */
  function svgIcon(shapes, cls) {
    var span = el('span', cls || 'ptype-icon');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.setAttribute('width', '32');
    svg.setAttribute('height', '32');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    shapes.forEach(function (sh) {
      var n = document.createElementNS(NS, sh[0]);
      if (sh[1]) n.setAttribute('d', sh[1]);
      if (sh[2]) {
        var v = sh[2];
        if (sh[0] === 'circle') { n.setAttribute('cx', v[0]); n.setAttribute('cy', v[1]); n.setAttribute('r', v[2]); }
        else { n.setAttribute('x', v[0]); n.setAttribute('y', v[1]); n.setAttribute('width', v[2]); n.setAttribute('height', v[3]); }
      }
      svg.appendChild(n);
    });
    span.appendChild(svg);
    return span;
  }
  function typeIcon(type) {
    return svgIcon(TYPE_ICON_SHAPES[type] || [['circle', null, [24, 24, 12]]], 'ptype-icon');
  }
  function cardTone(p) {
    if (p.status === 'closed') return 's-closed';
    var v = p.fields && p.fields.shade ? p.fields.shade.value : 'unknown';
    if (v === 'yes') return 's-yes';
    if (v === 'partial') return 's-partial';
    if (v === 'no') return 's-no';
    return '';
  }

  function option(sel, value, label) {
    var o = el('option', '', label);
    o.value = value;
    sel.appendChild(o);
  }

  function fillSelects() {
    var r = $('fRegion'), t = $('fType'), g = $('fGroup');
    option(r, '', 'כל האזורים');
    PL.REGIONS.forEach(function (x) { option(r, x, x); });
    option(t, '', 'כל הסוגים');
    PL.TYPES.forEach(function (x) { option(t, x, x); });
    PL.REGIONS.forEach(function (x) { option($('pRegion'), x, x); });
    PL.TYPES.forEach(function (x) { option($('pType'), x, x); });
    option(g, '', 'כל הגדלים');
    PL.GROUP_SIZES.forEach(function (x) { option(g, x, 'קבוצה של עד ' + x); });
    option($('fShade'), '', 'צל: הכול');
    option($('fShade'), 'pos', 'יש צל (כולל חלקי)');
    option($('fWater'), '', 'מים: הכול');
    option($('fWater'), 'pos', 'יש מים (כולל חלקי)');
    option($('fToilets'), '', 'שירותים: הכול');
    option($('fToilets'), 'pos', 'יש שירותים (כולל חלקי)');
    option($('fPrice'), '', 'מחיר: הכול');
    option($('fPrice'), 'free', 'חינם');
    option($('fPrice'), 'paid', 'בתשלום');
    option($('fPrice'), 'unknown', 'לא ידוע');
  }

  /* סינון מקישור שיתוף: מגדיר את הבקרות, ופותח "עוד סינונים" אם יש שם ערך */
  function applyQuery(search) {
    var q = PL.filtersFromQuery(search);
    Object.keys(FILTER_BY_QUERY).forEach(function (k) {
      if (q[k] === undefined) return;
      $(FILTER_BY_QUERY[k]).value = q[k];
    });
    var more = $('moreFilters');
    more.open = MORE_FILTERS.some(function (id) { return $(id).value !== ''; }) || $('fQ').value !== '';
  }

  function currentFilters() {
    return {
      region: $('fRegion').value, type: $('fType').value, group: $('fGroup').value,
      shade: $('fShade').value, water: $('fWater').value, toilets: $('fToilets').value,
      price: $('fPrice').value, q: $('fQ').value
    };
  }

  /* קישור שיתוף לסינון הנוכחי. לא כולל את המפתח k */
  function share() {
    var qs = PL.filtersToQuery(currentFilters());
    var url = location.origin + location.pathname + (qs ? '?' + qs : '');
    var box = $('shareLink');
    box.value = url;
    box.hidden = false;
    box.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { $('shareMsg').textContent = 'הקישור הועתק.'; },
        function () { $('shareMsg').textContent = 'הקישור מוכן לשיתוף. אפשר להעתיק אותו מהשדה.'; });
    } else {
      $('shareMsg').textContent = 'הקישור מוכן לשיתוף. אפשר להעתיק אותו מהשדה.';
    }
  }

  /* ── הודעת תוצאה, כולל כמה הוסתרו ── */
  var HIDE_UNKNOWN = { shade: 'צל', water: 'מים', toilets: 'שירותים', group: 'מקום לגודל הקבוצה', price: 'מחיר' };
  var HIDE_NO = { shade: 'צל', water: 'מים', toilets: 'שירותים', group: 'מקום לגודל הקבוצה', price: 'מחיר שבחרתם' };

  function resultText(res, shownCount) {
    if (!DATA.places.length) return 'עדיין אין מקומות מאומתים במאגר.';
    var text = 'מוצגים ' + shownCount + ' מתוך ' + res.total + '.';
    var h = res.hidden;
    var hiddenCount = h.unknown + h.no;
    if (!hiddenCount) return text;
    var parts = [];
    Object.keys(h.unknownBy).forEach(function (k) {
      parts.push(h.unknownBy[k] + ' בלי מידע על ' + HIDE_UNKNOWN[k]);
    });
    Object.keys(h.noBy).forEach(function (k) {
      parts.push(h.noBy[k] + ' שאין בהם ' + HIDE_NO[k]);
    });
    return text + ' הוסתרו ' + hiddenCount + ' מקומות' +
      (h.unknown ? ' (מתוכם ' + h.unknown + ' כי המידע לא ידוע)' : '') +
      ': ' + parts.join(', ') + '. לא נמחקו, רק לא מוצגים בסינון הזה.';
  }

  /* ── רשימה ── */
  function closedToggleText(n) {
    if (closedVisible) return 'להסתיר את המקומות הסגורים';
    if (n === 1) return 'מקום סגור אחד מוסתר, להציג';
    return n + ' מקומות סגורים מוסתרים, להציג';
  }

  /* מפתח של כל מה שמשנה את התוצאה. שינוי כלשהו מחזיר את הרשימה לעמוד הראשון */
  function filterKey(f, rec) {
    return JSON.stringify([f, rec ? rec.id : '', closedVisible]);
  }

  function render() {
    var f = currentFilters();
    var res = PL.filterPlaces(DATA.places, f);
    var rec = activeRecord();
    if (rec) {
      var ids = {};
      rec.places.forEach(function (p) { ids[p.id] = true; });
      res.shown = res.shown.filter(function (p) { return ids[p.id]; });
    }
    renderRecs();
    var key = filterKey(f, rec);
    if (key !== lastFilterKey) { pageLimit = PL.PAGE_SIZE; lastFilterKey = key; }
    var open = PL.sortPlaces(res.shown.filter(function (p) { return p.status !== 'closed'; }));
    var closedList = PL.sortPlaces(res.shown.filter(function (p) { return p.status === 'closed'; }));
    // כל התאמות לסינון: הן למונה ולמפה. הרשימה מציגה רק עמוד אחד בכל פעם
    var all = open.concat(closedVisible ? closedList : []);
    var list = $('plist');
    list.textContent = '';
    var visible = all.slice(0, pageLimit);
    visible.forEach(function (p) { list.appendChild(card(p)); });
    var text = (rec ? 'המלצה: ' + rec.title + '. ' : '') + resultText(res, all.length);
    if (all.length > visible.length) text += ' מוצגים ברשימה ' + visible.length + '.';
    $('resultMsg').textContent = text;
    if (DATA.places.length && !all.length) {
      list.appendChild(el('p', 'note', 'אין מקום שמתאים לסינון הזה. אפשר לאפס את הסינון.'));
    }
    var more = $('morePlaces');
    var left = all.length - visible.length;
    more.hidden = left <= 0;
    more.textContent = 'עוד מקומות (נותרו ' + left + ')';
    var btn = $('showClosed');
    btn.hidden = closedList.length === 0;
    btn.textContent = closedToggleText(closedList.length);
    updateMap(all);
  }

  function card(p) {
    var c = el('article', 'pcard');
    var tone = cardTone(p);
    if (tone) c.classList.add(tone);
    var top = el('div', 'pcard-top');
    top.appendChild(typeIcon(p.type));
    var info = PL.shadeInfo(p.fields && p.fields.shade ? p.fields.shade.value : 'unknown');
    top.appendChild(el('span', 'shade-badge ' + info.tone, info.label));
    top.appendChild(el('span', 'type-badge', p.type || ''));
    if (p.status === 'closed') {
      top.appendChild(el('span', 'status-closed', 'סגור כרגע, נבדק ' + PL.fmtDate(p.status_checked)));
    } else if (p.status === 'partial_closure') {
      top.appendChild(el('span', 'status-part', 'סגירה חלקית: ' + (p.status_text || '') +
        (p.status_checked ? ' (נבדק ' + PL.fmtDate(p.status_checked) + ')' : '')));
    }
    c.appendChild(top);
    c.appendChild(el('h3', '', p.name || ''));
    c.appendChild(el('p', 'pmeta', [p.town, p.region].filter(Boolean).join(' · ')));
    var chips = el('p', 'pchips');
    PL.groupChips(p).forEach(function (ch) {
      chips.appendChild(el('span', 'chip ' + ch.tone, ch.text));
    });
    c.appendChild(chips);
    // קיבולת שמגיעה מחלל חיצוני (מרפסת, חצר) מוצגת כבר על הכרטיס, כדי שלא תיראה כקיבולת מקורה
    if (/חיצונ|מרפסת/.test(p.groups_basis || '')) c.appendChild(el('p', 'pmissing note', p.groups_basis));
    c.appendChild(el('p', 'psum', p.summary || ''));

    var actions = el('p', 'pactions');
    if (safeHttps(p.map_url)) {
      var nav = el('a', 'btn small', 'ניווט');
      nav.href = p.map_url; nav.target = '_blank'; nav.rel = 'noopener noreferrer';
      actions.appendChild(nav);
    }
    var dial = String(p.phone || '').replace(/[^0-9+]/g, '');
    if (dial) {
      var tel = el('a', 'btn small ghost', 'חיוג');
      tel.href = 'tel:' + dial;
      actions.appendChild(tel);
    }
    if (actions.childNodes.length) c.appendChild(actions);

    var btn = el('button', 'btn ghost pdetails-toggle', 'פרטים מלאים');
    btn.type = 'button';
    var box = details(p);
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () {
      box.hidden = !box.hidden;
      btn.textContent = box.hidden ? 'פרטים מלאים' : 'סגירת הפרטים';
      btn.setAttribute('aria-expanded', String(!box.hidden));
    });
    c.appendChild(btn);
    c.appendChild(box);
    return c;
  }

  function fieldRow(p, k) {
    var f = (p.fields && p.fields[k]) || { value: 'unknown', level: 'unknown' };
    var row = el('div', 'prow');
    row.appendChild(el('dt', '', PL.FIELD_NAMES[k] || k));
    var dd = el('dd', '');
    var label = PL.fieldValueLabel(k, f.value);
    // מחיר שהמקור כתב שהוא משוער, מסומן כך בתצוגה
    if (k === 'price' && f.text && f.text.indexOf('מחיר משוער') !== -1) label += ' (מחיר משוער)';
    dd.appendChild(el('div', 'pval', label));
    if (f.text) dd.appendChild(el('div', 'ptext', f.text));
    dd.appendChild(el('span', 'src src-' + (f.level || 'unknown'), PL.sourceLabel(f.level)));
    if (f.date) dd.appendChild(el('span', 'pdate', 'נבדק ' + PL.fmtDate(f.date)));
    if (safeHttps(f.source)) {
      dd.appendChild(document.createTextNode(' '));
      var a = el('a', '', 'למקור');
      a.href = f.source; a.target = '_blank'; a.rel = 'noopener noreferrer';
      dd.appendChild(a);
    } else if (f.source && f.level === 'place') {
      dd.appendChild(el('span', 'psrc', 'תשובת המקום: ' + f.source));
    }
    row.appendChild(dd);
    return row;
  }

  function details(p) {
    var d = el('div', 'pdetails');
    d.hidden = true;
    var plan = PL.detailPlan(p);
    var dl = el('dl', 'pfields');
    plan.known.forEach(function (k) { dl.appendChild(fieldRow(p, k)); });
    plan.withText.forEach(function (k) { dl.appendChild(fieldRow(p, k)); });
    d.appendChild(dl);
    var missing = PL.missingLine(plan.missing);
    if (missing) d.appendChild(el('p', 'pmissing note', missing));

    var g = el('div', 'pblock');
    g.appendChild(el('h4', '', 'גודל קבוצה'));
    var unknownSizes = [];
    PL.GROUP_SIZES.forEach(function (s) {
      var v = (p.groups && p.groups[s]) || 'unknown';
      if (v === 'unknown') { unknownSizes.push(s); return; }
      g.appendChild(el('div', 'prow1', s + ': ' + (v === 'yes' ? 'פורסם שמתאים' : 'פורסם שלא מתאים')));
    });
    if (unknownSizes.length) g.appendChild(el('div', 'prow1', 'לא ידוע: ' + unknownSizes.join(', ')));
    if (p.groups_basis) g.appendChild(el('div', 'ptext', 'על מה מבוסס: ' + p.groups_basis));
    d.appendChild(g);

    if (p.suitable_for) d.appendChild(el('p', 'pline', 'מתאים במיוחד ל: ' + p.suitable_for));
    if (p.season) d.appendChild(el('p', 'pline', 'עונה: ' + p.season));
    if (p.updated) d.appendChild(el('p', 'pline note', 'עודכן לאחרונה: ' + PL.fmtDate(p.updated)));

    var contact = el('div', 'pblock');
    contact.appendChild(el('h4', '', 'יצירת קשר במקום'));
    if (p.phone) {
      var tel = el('a', '', p.phone);
      tel.href = 'tel:' + String(p.phone).replace(/[^0-9+]/g, '');
      contact.appendChild(el('div', '', 'טלפון: ')).appendChild(tel);
    }
    if (p.email) {
      var mail = el('a', '', p.email);
      mail.href = 'mailto:' + p.email;
      contact.appendChild(el('div', '', 'מייל: ')).appendChild(mail);
    }
    if (safeHttps(p.website)) {
      var web = el('a', '', 'לאתר המקום');
      web.href = p.website; web.target = '_blank'; web.rel = 'noopener noreferrer';
      contact.appendChild(el('div', '', 'אתר: ')).appendChild(web);
    }
    if (!p.phone && !p.email && !safeHttps(p.website)) contact.appendChild(el('div', 'note', 'לא פורסם פרט קשר במאגר.'));
    d.appendChild(contact);

    (p.images || []).forEach(function (im) {
      if (!safeHttps(im.url) || !im.credit || !im.license || im.no_people !== true) return;
      var fig = el('figure', 'pfig');
      var img = el('img', '');
      img.src = im.url; img.alt = p.name || ''; img.loading = 'lazy';
      fig.appendChild(img);
      var cap = el('figcaption', 'note', 'צילום: ' + im.credit + ' · רישיון: ' + im.license);
      fig.appendChild(cap);
      d.appendChild(fig);
    });
    return d;
  }

  /* ── מפה: רק אם יש כתובת אריחים מאושרת (PL.mapTileConfig). אחרת מציגים רשימת ניווט בלבד ── */
  function initMap() {
    $('mapBox').addEventListener('toggle', function () {
      if (this.open && map) map.invalidateSize();
    });
    var cfg = PL.mapTileConfig || {};
    if (!cfg.url || !window.L) return showMapFallback();
    try {
      map = L.map($('map'), { scrollWheelZoom: false }).setView([31.9, 35.0], 8);
      markers = L.layerGroup().addTo(map);
      var tiles = L.tileLayer(cfg.url, { maxZoom: 18, attribution: cfg.attribution || '' });
      tiles.on('tileload', function () { tilesOk++; });
      tiles.on('tileerror', function () {
        tilesBad++;
        if (tilesOk === 0 && tilesBad >= 3) showMapFallback();
      });
      tiles.addTo(map);
      setTimeout(function () { if (tilesOk === 0) showMapFallback(); }, 10000);
    } catch (e) {
      showMapFallback();
    }
  }

  var lastShown = [];
  function updateMap(shown) {
    lastShown = shown;
    if (mapFailed || !map) return renderFallback(shown);
    if (!markers) return;
    markers.clearLayers();
    var pts = [];
    shown.forEach(function (p) {
      if (typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
      var box = el('div', '', p.name || '');
      box.appendChild(el('div', 'note', p.town || ''));
      var m = L.marker([p.lat, p.lng]);
      m.bindPopup(box);
      m.addTo(markers);
      pts.push([p.lat, p.lng]);
    });
    if (pts.length) map.fitBounds(pts, { padding: [24, 24], maxZoom: 12 });
  }

  function showMapFallback() {
    if (mapFailed) return;
    mapFailed = true;
    $('map').hidden = true;
    $('mapFallback').hidden = false;
    $('mapNote').textContent = 'המפה לא זמינה כרגע. הניווט לכל מקום נמצא בכרטיס שלו.';
    renderFallback(lastShown);
  }

  function renderFallback(shown) {
    var ul = $('mapList');
    ul.textContent = '';
    shown.forEach(function (p) {
      var li = el('li', '');
      if (safeHttps(p.map_url)) {
        var a = el('a', '', (p.name || '') + ' · ' + (p.town || ''));
        a.href = p.map_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        li.appendChild(a);
      } else {
        li.appendChild(el('span', 'note', (p.name || '') + ' · אין קישור ניווט במאגר'));
      }
      ul.appendChild(li);
    });
  }

  /* ── הוספת מקום ── */
  function setMsg(text, cls) {
    var m = $('submitMsg');
    m.textContent = '';
    if (Array.isArray(text)) {
      var ul = el('ul', 'errlist');
      text.forEach(function (t) { ul.appendChild(el('li', '', t)); });
      m.appendChild(ul);
    } else {
      m.textContent = text || '';
    }
    m.className = cls || '';
  }

  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        reject(new Error('אפשר להעלות רק תמונות מסוג JPEG, PNG או WEBP'));
        return;
      }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var t = PL.targetSize(img.naturalWidth, img.naturalHeight, 1280);
        var c = document.createElement('canvas');
        c.width = t.w; c.height = t.h;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, t.w, t.h);
        ctx.drawImage(img, 0, 0, t.w, t.h);
        URL.revokeObjectURL(url);
        // ציור מחדש בקנבס לא מעתיק נתוני מיקום (EXIF). לכן התמונה שנשלחת נקייה מהם.
        var qualities = [0.8, 0.6, 0.45];
        for (var i = 0; i < qualities.length; i++) {
          var out = c.toDataURL('image/jpeg', qualities[i]);
          if (out.length - out.indexOf(',') - 1 <= PL.MAX_B64) return resolve(out);
        }
        reject(new Error('התמונה גדולה מדי גם אחרי הקטנה. נסו תמונה אחרת'));
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('לא הצלחנו לקרוא את אחת התמונות'));
      };
      img.src = url;
    });
  }

  function setupForm() {
    $('pPhotos').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files || []);
      photos = [];
      if (files.length > PL.MAX_PHOTOS) {
        this.value = '';
        $('pPhotoMsg').textContent = 'אפשר להעלות עד ' + PL.MAX_PHOTOS + ' תמונות.';
        return;
      }
      $('pPhotoMsg').textContent = files.length ? 'מכינים את התמונות...' : '';
      files.reduce(function (chain, file) {
        return chain.then(function () {
          return shrinkImage(file).then(function (d) { photos.push(d); });
        });
      }, Promise.resolve()).then(function () {
        $('pPhotoMsg').textContent = photos.length ? 'מוכנות לשליחה: ' + photos.length : '';
      }).catch(function (e) {
        photos = [];
        $('pPhotos').value = '';
        $('pPhotoMsg').textContent = e.message;
      });
    });
    $('submitPlace').addEventListener('click', submit);
  }

  function collect() {
    return {
      name: $('pName').value, region: $('pRegion').value, type: $('pType').value,
      town: $('pTown').value, summary: $('pSummary').value,
      phone: $('pPhone').value, email: $('pEmail').value, website: $('pWebsite').value,
      map_url: $('pMap').value, lat: $('pLat').value, lng: $('pLng').value,
      groups: { '30': $('pG30').value, '100': $('pG100').value, '200': $('pG200').value, '300': $('pG300').value },
      shade: $('pShade').value, water: $('pWater').value, toilets: $('pToilets').value, price: $('pPrice').value,
      note: $('pNote').value, submitter: $('pSubmitter').value,
      confirm: $('pConsent').checked === true, images: photos.slice()
    };
  }

  function submit() {
    setMsg('', '');
    if (!K) {
      setMsg('הקישור לא שלם. בקשו מיוסף קישור חדש כדי להוסיף מקום.', 'err');
      return;
    }
    var f = collect();
    var r = PL.validateSubmission(f);
    if (r.errors.length) {
      setMsg(r.errors.map(function (e) { return e.msg; }), 'err');
      return;
    }
    var btn = $('submitPlace');
    btn.disabled = true;
    fetch(API + '?k=' + encodeURIComponent(K) + '&a=place_submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ place: r.payload, photos_ok: true, images: f.images })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) { return { ok: res.ok, data: j }; });
    }).then(function (res) {
      btn.disabled = false;
      if (!res.ok) { setMsg(res.data.message || 'השמירה נכשלה, נסו שוב', 'err'); return; }
      setMsg('התקבל. המקום יופיע באתר אחרי שיוסף יאשר אותו.', 'ok');
      resetForm();
    }).catch(function () {
      btn.disabled = false;
      setMsg('אין חיבור לשרת, נסו שוב', 'err');
    });
  }

  function resetForm() {
    ['pName', 'pTown', 'pSummary', 'pPhone', 'pEmail', 'pWebsite', 'pMap', 'pLat', 'pLng', 'pNote', 'pSubmitter'].forEach(function (id) {
      $(id).value = '';
    });
    ['pRegion', 'pType'].forEach(function (id) { $(id).value = ''; });
    $('pConsent').checked = false;
    $('pPhotos').value = '';
    photos = [];
    $('pPhotoMsg').textContent = '';
  }

  boot();
})();
