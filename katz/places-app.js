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
      render();
    });
    $('shareBtn').addEventListener('click', share);
    $('showClosed').addEventListener('click', function () {
      closedVisible = !closedVisible;
      render();
    });
    $('generated').textContent = DATA.generated_at ? 'הנתונים עודכנו: ' + (PL.fmtDate(DATA.generated_at) || DATA.generated_at) : '';
    setupForm();
    initMap();
    render();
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

  function render() {
    var f = currentFilters();
    var res = PL.filterPlaces(DATA.places, f);
    var open = PL.sortPlaces(res.shown.filter(function (p) { return p.status !== 'closed'; }));
    var closedList = PL.sortPlaces(res.shown.filter(function (p) { return p.status === 'closed'; }));
    var list = $('plist');
    list.textContent = '';
    open.forEach(function (p) { list.appendChild(card(p)); });
    if (closedVisible) closedList.forEach(function (p) { list.appendChild(card(p)); });
    var shownCount = open.length + (closedVisible ? closedList.length : 0);
    $('resultMsg').textContent = resultText(res, shownCount);
    if (DATA.places.length && !shownCount) {
      list.appendChild(el('p', 'note', 'אין מקום שמתאים לסינון הזה. אפשר לאפס את הסינון.'));
    }
    var btn = $('showClosed');
    btn.hidden = closedList.length === 0;
    btn.textContent = closedToggleText(closedList.length);
    updateMap(open.concat(closedVisible ? closedList : []));
  }

  function card(p) {
    var c = el('article', 'pcard');
    var top = el('div', 'pcard-top');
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
    dd.appendChild(el('div', 'pval', PL.fieldValueLabel(k, f.value)));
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
