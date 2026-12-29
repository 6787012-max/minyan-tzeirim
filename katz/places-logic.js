/* לוגיקה טהורה של עמוד המקומות: תוויות, סינון, קישורי מפה, בדיקת טופס והקטנת תמונה.
   בלי DOM כאן, כדי שאפשר יהיה לבדוק בנפרד (tests/places_logic.test.mjs). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PlacesLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var REGIONS = ['דרום', 'מרכז וגוש דן', 'ירושלים והסביבה', 'חיפה והכרמל', 'טבריה והעמקים', 'גליל', 'גולן'];
  var TYPES = ['בית הארחה', 'אולם קטן', 'פארק', 'יער או חניון', 'מקום פתוח', 'חוות פעילות'];
  var GROUP_SIZES = ['30', '100', '200', '300'];
  var FIELD_ORDER = ['water', 'shade', 'toilets', 'price', 'accessibility', 'bus', 'parking', 'permit',
    'fire', 'power', 'lodging', 'kitchen_kashrut', 'indoor_space', 'open_space'];
  var FIELD_NAMES = {
    water: 'מים', shade: 'צל', toilets: 'שירותים', price: 'מחיר', accessibility: 'נגישות',
    bus: 'תחבורה ציבורית', parking: 'חניה', permit: 'היתר לקבוצה', fire: 'מדורה או מנגל',
    power: 'חשמל', lodging: 'לינה', kitchen_kashrut: 'מטבח וכשרות', indoor_space: 'מקום מקורה',
    open_space: 'שטח פתוח'
  };
  var SOURCE_LABELS = { place: 'אומת מול המקום', official: 'מאתר רשמי', other: 'ממקור אחר', member: 'ממנחה בקבוצה', unknown: 'לא ידוע' };
  var YN_LABELS = { yes: 'יש', no: 'אין', partial: 'חלקי', unknown: 'לא ידוע' };
  var PRICE_LABELS = { yes: 'בתשלום', no: 'חינם', partial: 'בתשלום בחלקו', unknown: 'לא ידוע' };
  var SHADE_INFO = {
    yes: { label: 'יש צל', tone: 'shade-yes' },
    partial: { label: 'צל חלקי', tone: 'shade-part' },
    no: { label: 'אין צל', tone: 'shade-no' },
    unknown: { label: 'צל: לא ידוע', tone: 'shade-unk' }
  };
  var STATUS_YN = ['yes', 'no', 'partial', 'unknown'];
  var MAX_PHOTOS = 3;
  var MAX_B64 = 280000; // כ-210KB בבינארי, כמו בשרת
  var ISRAEL = { latMin: 29.4, latMax: 33.4, lngMin: 34.2, lngMax: 35.9 };
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  var PHONE_RE = /^[0-9+\-\s()]{7,20}$/;
  var PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
  var MARKUP_RE = /[<>]|javascript:|\bon\w+\s*=/i;

  function sourceLabel(level) {
    return Object.prototype.hasOwnProperty.call(SOURCE_LABELS, level) ? SOURCE_LABELS[level] : 'לא ידוע';
  }

  function shadeInfo(v) {
    return SHADE_INFO[v] || SHADE_INFO.unknown;
  }

  function fieldValueLabel(name, value) {
    if (value === undefined || value === null || value === '' || value === 'unknown') return 'לא ידוע';
    if (name === 'price') return PRICE_LABELS[value] || String(value);
    if (STATUS_YN.indexOf(value) >= 0) return YN_LABELS[value];
    return String(value);
  }

  function fieldValue(p, key) {
    var f = p && p.fields && p.fields[key];
    return f && typeof f.value === 'string' ? f.value : 'unknown';
  }

  /* קישור ניווט: רק מה שהמקום פרסם (map_url). בלי קישור OSM שנבנה מקואורדינטות. */
  function mapLink(p) {
    return p.map_url || '';
  }

  function containsMarkup(s) {
    return MARKUP_RE.test(String(s || ''));
  }

  /* בדיקה של שדה סינון אחד. מחזיר null אם עבר או לא פעיל, ואחרת 'unknown' או 'no'. */
  function check(p, key, f) {
    if (key === 'group') {
      if (!f.group) return null;
      var g = (p.groups && p.groups[f.group]) || 'unknown';
      if (g === 'yes') return null;
      return g === 'unknown' ? 'unknown' : 'no';
    }
    if (key === 'price') {
      if (!f.price) return null;
      var pv = fieldValue(p, 'price');
      var ok = f.price === 'free' ? pv === 'no'
        : f.price === 'paid' ? (pv === 'yes' || pv === 'partial')
        : pv === 'unknown';
      if (ok) return null;
      return pv === 'unknown' ? 'unknown' : 'no';
    }
    // מים, שירותים, צל: "יש" = yes או partial
    if (!f[key] || f[key] !== 'pos') return null;
    var v = fieldValue(p, key);
    if (v === 'yes' || v === 'partial') return null;
    return v === 'unknown' ? 'unknown' : 'no';
  }

  var POSITIVE_FILTERS = ['shade', 'water', 'toilets', 'group', 'price'];

  function matchesQuery(p, q) {
    var needle = String(q).trim().toLowerCase();
    if (!needle) return true;
    var hay = [p.name, p.town, p.summary, p.suitable_for, p.season, p.region, p.type]
      .map(function (x) { return String(x || '').toLowerCase(); }).join(' | ');
    return hay.indexOf(needle) >= 0;
  }

  /* סינון. מחזיר shown, total (אחרי אזור/סוג/חיפוש) ו-hidden:
     hidden.unknown = כמה הוסתרו כי חסר מידע, hidden.no = כמה הוסתרו כי אין,
     ופירוט לפי שדה (unknownBy / noBy). */
  function filterPlaces(places, f) {
    f = f || {};
    var shown = [];
    var total = 0;
    var hidden = { unknown: 0, no: 0, unknownBy: {}, noBy: {} };
    (places || []).forEach(function (p) {
      if (f.region && p.region !== f.region) return;
      if (f.type && p.type !== f.type) return;
      if (f.q && !matchesQuery(p, f.q)) return;
      total++;
      var fails = [];
      POSITIVE_FILTERS.forEach(function (key) {
        var r = check(p, key, f);
        if (r) fails.push({ key: key, kind: r });
      });
      if (!fails.length) { shown.push(p); return; }
      var anyUnknown = fails.some(function (x) { return x.kind === 'unknown'; });
      if (anyUnknown) hidden.unknown++; else hidden.no++;
      fails.forEach(function (x) {
        var bucket = x.kind === 'unknown' ? hidden.unknownBy : hidden.noBy;
        bucket[x.key] = (bucket[x.key] || 0) + 1;
      });
    });
    return { shown: shown, total: total, hidden: hidden };
  }

  /* גודל יעד להקטנה, שומר יחס ולא מגדיל */
  function targetSize(w, h, max) {
    if (w <= max && h <= max) return { w: w, h: h };
    var s = max / Math.max(w, h);
    return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
  }

  function isHttps(u) {
    return /^https:\/\/[^\s]+$/.test(String(u || ''));
  }

  /* בדיקת טופס בדפדפן. מחזיר {errors:[{field,msg}], payload}. השרת בודק שוב. */
  function validateSubmission(f) {
    var errors = [];
    var err = function (field, msg) { errors.push({ field: field, msg: msg }); };
    var text = function (v) { return String(v == null ? '' : v).trim(); };

    var name = text(f.name);
    if (name.length < 2 || name.length > 80) err('name', 'צריך לכתוב שם למקום, בין 2 ל-80 תווים');
    if (REGIONS.indexOf(f.region) < 0) err('region', 'צריך לבחור אזור מהרשימה');
    if (TYPES.indexOf(f.type) < 0) err('type', 'צריך לבחור סוג מקום מהרשימה');
    var town = text(f.town);
    if (!town || town.length > 40) err('town', 'צריך לכתוב יישוב או מקום קרוב, עד 40 תווים');
    var summary = text(f.summary);
    if (summary.length < 10 || summary.length > 400) err('summary', 'תיאור קצר: בין 10 ל-400 תווים');
    var phone = text(f.phone);
    if (phone && !PHONE_RE.test(phone)) err('phone', 'הטלפון לא נראה תקין');
    var email = text(f.email);
    if (email && !EMAIL_RE.test(email)) err('email', 'כתובת המייל לא נראית תקינה');
    var website = text(f.website);
    if (website && !isHttps(website)) err('website', 'האתר חייב להתחיל ב-https://');
    var mapUrl = text(f.map_url);
    if (mapUrl && !isHttps(mapUrl)) err('map_url', 'קישור למפה חייב להתחיל ב-https://');
    var lat = text(f.lat), lng = text(f.lng);
    var latN = null, lngN = null;
    if (lat || lng) {
      latN = Number(lat); lngN = Number(lng);
      if (!lat || !lng || isNaN(latN) || isNaN(lngN) ||
        latN < ISRAEL.latMin || latN > ISRAEL.latMax || lngN < ISRAEL.lngMin || lngN > ISRAEL.lngMax) {
        err('lat', 'המיקום לא נראה נכון. אפשר להשאיר את שני השדות ריקים');
        latN = null; lngN = null;
      }
    }
    var groups = {};
    GROUP_SIZES.forEach(function (g) {
      var v = (f.groups && f.groups[g]) || 'unknown';
      if (v !== 'yes' && v !== 'no' && v !== 'unknown') err('groups', 'בדיקת גודל קבוצה לא תקינה');
      groups[g] = v;
    });
    var st = { shade: f.shade, water: f.water, toilets: f.toilets, price: f.price };
    Object.keys(st).forEach(function (k) {
      if (STATUS_YN.indexOf(st[k] || 'unknown') < 0) err(k, 'ערך לא תקין');
    });
    var note = text(f.note);
    if (note.length > 500) err('note', 'ההערה ארוכה מדי, עד 500 תווים');
    var submitter = text(f.submitter);
    if (submitter.length > 40) err('submitter', 'השם ארוך מדי, עד 40 תווים');
    var images = Array.isArray(f.images) ? f.images : [];
    if (images.length > MAX_PHOTOS) err('images', 'אפשר עד ' + MAX_PHOTOS + ' תמונות');
    images.forEach(function (im) {
      if (!PHOTO_RE.test(im) || im.length - im.indexOf(',') - 1 > MAX_B64) err('images', 'אחת התמונות לא תקינה או גדולה מדי');
    });
    if (f.confirm !== true) err('confirm', 'צריך לאשר שאין אנשים בתמונות ושהתמונות שלכם או מותרות לפרסום');

    [['name', name], ['town', town], ['summary', summary], ['phone', phone], ['email', email],
      ['website', website], ['map_url', mapUrl], ['note', note], ['submitter', submitter]].forEach(function (pair) {
      if (containsMarkup(pair[1])) err(pair[0], 'אי אפשר לכתוב תגיות או קוד בטקסט, רק מילים');
    });

    var payload = {
      name: name, region: f.region, type: f.type, town: town, summary: summary,
      phone: phone, email: email, website: website, map_url: mapUrl,
      lat: latN, lng: lngN, groups: groups,
      shade: st.shade || 'unknown', water: st.water || 'unknown', toilets: st.toilets || 'unknown', price: st.price || 'unknown',
      note: note, submitter: submitter
    };
    return { errors: errors, payload: payload };
  }


  /* ── סבב תיקונים: סדר, תגיות כמות, פירוט, תאריך, שיתוף ── */
  var SHADE_RANK = { yes: 0, partial: 1, unknown: 2, no: 3 };
  var QUERY_KEYS = ['region', 'type', 'group', 'shade', 'water', 'toilets', 'price', 'q'];

  function knownCount(p) {
    return FIELD_ORDER.filter(function (k) { return fieldValue(p, k) !== 'unknown'; }).length;
  }

  /* סדר ברירת מחדל: צל מלא, חלקי, לא ידוע, אין צל. בתוך קבוצה: לפי מספר השדות הידועים */
  function sortPlaces(list) {
    function rank(p) {
      var r = SHADE_RANK[fieldValue(p, 'shade')];
      return r === undefined ? 2 : r;
    }
    return (list || []).slice().sort(function (a, b) {
      var ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      var ka = knownCount(a), kb = knownCount(b);
      if (ka !== kb) return kb - ka;
      return String(a.name || '').localeCompare(String(b.name || ''), 'he');
    });
  }

  /* תגיות הגדלים בכרטיס. כולם לא ידועים = תגית אחת. ידוע חלקית = רק מה שידוע */
  function groupChips(p) {
    var known = GROUP_SIZES.filter(function (g) { return ((p.groups && p.groups[g]) || 'unknown') !== 'unknown'; });
    if (!known.length) return [{ text: 'כמות: לא פורסמה', tone: 'unk' }];
    return known.map(function (g) {
      var v = p.groups[g];
      return { text: g + ': ' + (v === 'yes' ? 'כן' : 'לא'), tone: v === 'yes' ? 'yes' : 'no' };
    });
  }

  /* פירוט שדות: ידועים (בסדר קבוע), לא ידועים עם טקסט, ולא ידועים בלי טקסט */
  function detailPlan(p) {
    var known = [], withText = [], missing = [];
    FIELD_ORDER.forEach(function (k) {
      var f = (p.fields && p.fields[k]) || { value: 'unknown' };
      if (f.value && f.value !== 'unknown') known.push(k);
      else if (f.text) withText.push(k);
      else missing.push(k);
    });
    return { known: known, withText: withText, missing: missing };
  }

  function missingLine(keys) {
    if (!keys || !keys.length) return '';
    return 'לא נמצא מידע על: ' + keys.map(function (k) { return FIELD_NAMES[k] || k; }).join(', ');
  }

  function fmtDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? m[3] + '.' + m[2] + '.' + m[1] : '';
  }

  /* קישור שיתוף לסינון. לא כולל את המפתח k, בשום מצב */
  function filtersToQuery(f) {
    var params = new URLSearchParams();
    QUERY_KEYS.forEach(function (k) {
      var v = f && f[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') params.set(k, String(v));
    });
    return params.toString();
  }

  function filtersFromQuery(search) {
    var params = new URLSearchParams(search || '');
    var out = {};
    QUERY_KEYS.forEach(function (k) { if (params.has(k)) out[k] = params.get(k); });
    return out;
  }

  /* שכבת אריחים. בלי כתובת מאושרת (כתובת + תנאי שימוש + קרדיט) אין אריחים בכלל. */
  var mapTileConfig = { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', name: 'OpenStreetMap',
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' };

  /* ── מתג הוספת מקום: כבוי = הכפתור והטופס מוסתרים לגמרי, וגם #add לא פותח כלום ── */
  var ADD_ENABLED = false;

  /* ── המלצות: רק מנתון ידוע. unknown לעולם לא מתאים. מקום סגור לא מומלץ ── */
  var PAGE_SIZE = 30;
  var RECS = [
    { id: 'summer', title: 'הכי מתאים בקיץ', why: 'יש צל וגם מים, לפי מה שפורסם',
      match: function (p) { return fieldValue(p, 'shade') === 'yes' && fieldValue(p, 'water') === 'yes'; } },
    { id: 'big', title: 'לקבוצה גדולה', why: 'פורסם שהמקום מתאים ל-200 או 300 איש',
      match: function (p) { return (p.groups || {})['200'] === 'yes' || (p.groups || {})['300'] === 'yes'; } },
    { id: 'free', title: 'כניסה חינם', why: 'אין תשלום לכניסה, לפי מה שפורסם. מקום שקבוצות משלמות בו לא נכלל',
      match: function (p) { return fieldValue(p, 'price') === 'no'; } },
    { id: 'indoor', title: 'מקום מקורה', why: 'פורסם שיש מקום מקורה',
      match: function (p) { return fieldValue(p, 'indoor_space') === 'yes'; } }
  ];

  /* מחזיר רק המלצות שיש להן לפחות מקום אחד. מקום סגור לא נכלל */
  function recommendations(places) {
    var open = (places || []).filter(function (p) { return p.status !== 'closed'; });
    return RECS.map(function (r) {
      var list = open.filter(r.match);
      return { id: r.id, title: r.title, why: r.why, count: list.length, places: list };
    }).filter(function (r) { return r.count > 0; });
  }

  return {
    REGIONS: REGIONS, TYPES: TYPES, GROUP_SIZES: GROUP_SIZES, FIELD_ORDER: FIELD_ORDER, FIELD_NAMES: FIELD_NAMES,
    MAX_PHOTOS: MAX_PHOTOS, MAX_B64: MAX_B64,
    sourceLabel: sourceLabel, shadeInfo: shadeInfo, fieldValueLabel: fieldValueLabel,
    mapLink: mapLink, filterPlaces: filterPlaces, targetSize: targetSize,
    validateSubmission: validateSubmission, containsMarkup: containsMarkup,
    sortPlaces: sortPlaces, groupChips: groupChips, detailPlan: detailPlan, missingLine: missingLine,
    fmtDate: fmtDate, filtersToQuery: filtersToQuery, filtersFromQuery: filtersFromQuery, mapTileConfig: mapTileConfig,
    ADD_ENABLED: ADD_ENABLED, PAGE_SIZE: PAGE_SIZE, RECS: RECS, recommendations: recommendations
  };
});
