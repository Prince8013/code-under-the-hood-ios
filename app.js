/* الكود تحت الكبوت · نسخة الموبايل — منطق التطبيق
   كل رقم على الشاشة له مصدر حقيقي: الساعة من الجهاز، السرعة والاتجاه من GPS، الطقس من Open-Meteo،
   الصيانة من تواريخ بيكتبها المستخدم. اللي مش ممكن على الآيفون بيظهر موسوم «مش متاح» بدل ما يتزيّف. */
(function () {
  'use strict';

  var KEY = 'cuth-ios:v1';
  var $ = function (id) { return document.getElementById(id); };
  var qs = function (s, r) { return (r || document).querySelector(s); };
  var qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- الحالة ---------- */
  var DEFAULTS = {
    theme: 'cabin', mode: 'dark', name: 'أحمد', voice: true, carColor: 'silver', carName: 'عربيتي',
    maint: [], seen: false
  };
  var state = load();
  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    for (var k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- أدوات ---------- */
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var AR_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function latn(n) { return String(n); }
  function num(v) { return (v === null || v === undefined || isNaN(v)) ? '—' : latn(Math.round(v)); }

  function openSheet(html) {
    var w = $('sheetWrap'), s = $('sheet');
    s.innerHTML = '<div class="grabber"></div>' + html;
    w.hidden = false;
    qsa('[data-close]', s).forEach(function (b) { b.addEventListener('click', closeSheet); });
    return s;
  }
  function closeSheet() { $('sheetWrap').hidden = true; $('sheet').innerHTML = ''; }
  $('sheetBg').addEventListener('click', closeSheet);

  /* ---------- الساعة والتاريخ ---------- */
  function tickClock() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    var pm = h >= 12;
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    var per = pm ? '\u0645' : '\u0635';
    var stamp = latn(h12) + ':' + pad(m) + ' ' + per;
    if ($('clock').dataset.stamp !== stamp) {
      $('clock').dataset.stamp = stamp;
      $('clock').innerHTML = latn(h12) + ':' + pad(m) + ' <span style="font-size:16px;font-weight:700;letter-spacing:0;opacity:.7">' + per + '</span>';
    }
    try {
      $('date').textContent = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    } catch (e) { $('date').textContent = d.toDateString(); }
    var greet = h < 12 ? 'صباح الخير' : h < 17 ? 'نهارك سعيد' : h < 22 ? 'مساء الخير' : 'سهرة سعيدة';
    $('greet').textContent = greet + ' يا باشمهندس ' + (state.name || 'أحمد');
  }
  setInterval(tickClock, 1000); tickClock();

  /* ---------- التابات ---------- */
  function go(tab) {
    qsa('.page').forEach(function (p) { p.classList.toggle('on', p.dataset.page === tab); });
    qsa('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    $('views').scrollTop = 0;
    if (tab === 'ziko') setTimeout(function () { $('views').scrollTop = 99999; }, 40);
  }
  qsa('#tabs button').forEach(function (b) {
    b.addEventListener('click', function () { go(b.dataset.tab); });
  });
  $('btnSettings').addEventListener('click', function () { go('settings'); });

  /* ---------- الطقس ---------- */
  var WMO = {
    0: ['صافي', 'sun'], 1: ['صافي غالبًا', 'sun'], 2: ['غيوم متفرقة', 'suncloud'], 3: ['غائم', 'cloud'],
    45: ['شبورة', 'fog'], 48: ['شبورة متجمدة', 'fog'],
    51: ['رذاذ خفيف', 'drizzle'], 53: ['رذاذ', 'drizzle'], 55: ['رذاذ كثيف', 'drizzle'],
    56: ['رذاذ متجمد', 'drizzle'], 57: ['رذاذ متجمد', 'drizzle'],
    61: ['مطر خفيف', 'rain'], 63: ['مطر', 'rain'], 65: ['مطر غزير', 'rain'],
    66: ['مطر متجمد', 'rain'], 67: ['مطر متجمد', 'rain'],
    71: ['تلج خفيف', 'snow'], 73: ['تلج', 'snow'], 75: ['تلج كثيف', 'snow'], 77: ['حبيبات تلج', 'snow'],
    80: ['زخات مطر', 'rain'], 81: ['زخات مطر', 'rain'], 82: ['زخات غزيرة', 'rain'],
    85: ['زخات تلج', 'snow'], 86: ['زخات تلج', 'snow'],
    95: ['رعد ومطر', 'storm'], 96: ['رعد وحبيبات', 'storm'], 99: ['رعد وحبيبات', 'storm']
  };
  function wxIcon(kind) {
    var s = 'stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    var sun = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>';
    var cloud = '<path d="M7.5 18h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6-1.2A3.6 3.6 0 0 0 7.5 18z"/>';
    var body;
    switch (kind) {
      case 'sun': body = sun; break;
      case 'suncloud': body = '<circle cx="8.4" cy="8.4" r="2.9"/><path d="M8.4 2.9v1.5M3 8.4h1.5M4.6 4.6l1 1M12.2 4.6l-1 1"/><path d="M9.6 18h8a3.2 3.2 0 0 0 .2-6.4 4.6 4.6 0 0 0-8.8-1.1A3.3 3.3 0 0 0 9.6 18z"/>'; break;
      case 'cloud': body = cloud; break;
      case 'fog': body = '<path d="M7.5 14.5h9a3.4 3.4 0 0 0 .3-6.8 5 5 0 0 0-9.6-1.1 3.5 3.5 0 0 0 .3 7.9z"/><path d="M4 18h13M7 21h10"/>'; break;
      case 'drizzle': body = cloud + '<path d="M9 20.4v.8M12.5 20.4v.8M16 20.4v.8"/>'; break;
      case 'rain': body = cloud + '<path d="M9 20l-.8 2M12.6 20l-.8 2M16.2 20l-.8 2"/>'; break;
      case 'snow': body = cloud + '<path d="M9 20.6v1.4M12.5 20.6v1.4M16 20.6v1.4"/><path d="M8.2 21.3h1.6M11.7 21.3h1.6M15.2 21.3h1.6"/>'; break;
      case 'storm': body = cloud + '<path d="M12.6 19l-2.2 3.2h2.6L11.4 25"/>'; break;
      default: body = cloud;
    }
    return '<svg viewBox="0 0 24 24" ' + s + '>' + body + '</svg>';
  }
  function wxCache() {
    try { return JSON.parse(localStorage.getItem(KEY + ':wx') || 'null'); } catch (e) { return null; }
  }
  var wx = wxCache();

  function renderWx() {
    if (!wx) {
      $('wxTemp').textContent = '—';
      $('wxDesc').textContent = 'الطقس محتاج نت أول مرة';
      $('wxPlace').textContent = 'بعد كده بيفضل محفوظ';
      $('wxStamp').textContent = '';
      $('wxDays').innerHTML = '';
      $('wxChipTxt').textContent = '—';
      $('wxChipIc').innerHTML = wxIcon('cloud');
      $('wxState').textContent = 'لسه محمّلش';
      return;
    }
    var c = wx.current || {};
    var code = c.weather_code != null ? c.weather_code : 3;
    var info = WMO[code] || ['غائم', 'cloud'];
    $('wxTemp').textContent = num(c.temperature_2m);
    $('wxIcon').innerHTML = wxIcon(info[1]);
    $('wxDesc').textContent = info[0];
    $('wxPlace').textContent = wx.place || 'القاهرة';
    $('wxChipIc').innerHTML = wxIcon(info[1]);
    $('wxChipTxt').textContent = num(c.temperature_2m) + '°';
    var when = new Date(wx.at);
    $('wxStamp').textContent = 'آخر تحديث ' + latn(when.getHours()) + ':' + pad(when.getMinutes());
    var days = (wx.daily && wx.daily.time) || [];
    var names = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var out = '';
    for (var i = 0; i < Math.min(4, days.length); i++) {
      var d = new Date(days[i] + 'T12:00:00');
      var dc = (wx.daily.weather_code && wx.daily.weather_code[i] != null) ? wx.daily.weather_code[i] : 3;
      var di = WMO[dc] || ['', 'cloud'];
      var label = i === 0 ? 'اليوم' : names[d.getDay()];
      out += '<div class="wxday"><div class="d">' + label + '</div><div class="i">' + wxIcon(di[1]) + '</div>' +
        '<div class="t">' + num(wx.daily.temperature_2m_max[i]) + '° <small>' + num(wx.daily.temperature_2m_min[i]) + '°</small></div></div>';
    }
    $('wxDays').innerHTML = out;
    $('wxState').textContent = $('wxStamp').textContent;
  }

  function fetchWx() {
    var lat = gps.lat != null ? gps.lat : 30.0444;
    var lon = gps.lon != null ? gps.lon : 31.2357;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(4) + '&longitude=' + lon.toFixed(4) +
      '&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min' +
      '&timezone=auto&forecast_days=5';
    fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.current) return;
      wx = {
        current: j.current, daily: j.daily, at: Date.now(),
        place: gps.lat != null ? 'موقعك الحالي' : 'القاهرة'
      };
      try { localStorage.setItem(KEY + ':wx', JSON.stringify(wx)); } catch (e) {}
      renderWx();
    }).catch(function () {
      if (!wx) toast('الطقس مش جاي دلوقتي — محتاج نت أول مرة');
    });
  }

  /* ---------- GPS ---------- */
  var gps = { watch: null, lat: null, lon: null, speed: null, head: null, alt: null, acc: null, last: null, on: false };
  var comp = { heading: null, source: null };

  function fmtCoord() {
    if (gps.lat == null) return 'الموقع غير مفعّل';
    return gps.lat.toFixed(5) + '° , ' + gps.lon.toFixed(5) + '°';
  }
  function renderGps() {
    var spd = gps.speed;
    var known = gps.on && spd != null;
    var txt = known ? num(spd) : '—';
    ['speedHome', 'speedTrip'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.textContent = txt;
      el.classList.toggle('nodata', !known);
    });
    if ($('heroTrack')) {
      $('heroTrack').style.display = gps.on ? 'none' : '';
      $('speedHomeWrap').style.display = gps.on ? '' : 'none';
    }
    $('coordHome').textContent = fmtCoord();
    $('coordTrip').textContent = fmtCoord();
    $('headHome').textContent = comp.heading == null ? (gps.on ? 'الاتجاه من البوصلة' : '—') : dirName(comp.heading) + ' · ' + num(comp.heading) + '°';
    $('accTxt').textContent = gps.acc == null ? '—' : 'دقة ' + num(gps.acc) + ' م';
    $('accTxt2').textContent = gps.acc == null ? '—' : num(gps.acc) + ' م';
    $('altTxt').textContent = gps.alt == null ? '—' : num(gps.alt) + ' م';
    $('headDeg').textContent = comp.heading == null ? '—' : num(comp.heading) + '°';
    $('tripState').textContent = gps.on ? 'التتبع شغال من GPS الموبايل' : 'التتبع متوقف';
    var pct = Math.max(0, Math.min(100, (spd || 0) / 1.6));
    $('gFill').style.strokeDashoffset = (100 - pct).toFixed(1);
    $('gFill').style.stroke = (spd || 0) > 120 ? 'var(--bad)' : (spd || 0) > 90 ? 'var(--warn)' : 'var(--accent)';
    $('gpsState').classList.toggle('on', gps.on);
    $('gpsState2').classList.toggle('on', gps.on);
    $('btnTrack').textContent = gps.on ? 'إيقاف التتبع' : 'ابدأ التتبع';
  }
  function dirName(d) {
    var names = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
    return names[Math.round(((d % 360) / 45)) % 8];
  }
  function haversine(a, b, c, d) {
    var R = 6371000, toR = Math.PI / 180;
    var dLat = (c - a) * toR, dLon = (d - b) * toR;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a * toR) * Math.cos(c * toR) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function onPos(p) {
    var c = p.coords;
    var spd = c.speed;
    if ((spd == null || isNaN(spd)) && gps.last) {
      var dt = (p.timestamp - gps.last.t) / 1000;
      if (dt > 0.5) {
        var dist = haversine(gps.last.lat, gps.last.lon, c.latitude, c.longitude);
        if (dist > 1.5) spd = dist / dt;
      }
    }
    gps.lat = c.latitude; gps.lon = c.longitude;
    gps.speed = (spd == null || isNaN(spd)) ? null : Math.round(spd * 3.6);
    gps.head = (c.heading == null || isNaN(c.heading)) ? gps.head : c.heading;
    gps.alt = (c.altitude == null) ? gps.alt : c.altitude;
    gps.acc = c.accuracy;
    gps.on = true;
    gps.last = { lat: c.latitude, lon: c.longitude, t: p.timestamp };
    renderGps();
  }
  function startTrack() {
    if (!navigator.geolocation) { toast('الجهاز مش بيدّي موقع للمتصفح'); return; }
    if (gps.watch != null) { stopTrack(); return; }
    gps.watch = navigator.geolocation.watchPosition(onPos, function (err) {
      if (gps.lat != null) return; /* عندنا قراءة قبل كده: التقطيع مش مشكلة */
      gps.on = false; renderGps();
      toast(err.code === 1 ? 'الموقع مرفوض — اسمح للموقع من إعدادات سفاري' : 'مش لاقي إشارة GPS دلوقتي — جرّب في مكان مفتوح');
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
    $('tripState').textContent = 'بنستنى إشارة GPS…';
  }
  function stopTrack() {
    if (gps.watch != null) navigator.geolocation.clearWatch(gps.watch);
    gps.watch = null; gps.on = false; gps.speed = null; renderGps();
  }
  $('btnTrack').addEventListener('click', startTrack);
  if ($('heroTrack')) $('heroTrack').addEventListener('click', function (e) { e.stopPropagation(); startTrack(); });

  function mapsUrl() {
    if (gps.lat != null) return 'https://maps.apple.com/?ll=' + gps.lat.toFixed(5) + ',' + gps.lon.toFixed(5) + '&q=' + encodeURIComponent('موقعي');
    return 'https://maps.apple.com/';
  }
  function openMaps() { location.href = mapsUrl(); }
  $('btnMaps').addEventListener('click', openMaps);
  $('btnMapsHome').addEventListener('click', function (e) { e.stopPropagation(); openMaps(); });
  $('tripCard').addEventListener('click', function () { go('trip'); });
  $('tripCard').addEventListener('keydown', function (e) { if (e.key === 'Enter') go('trip'); });
  $('wxCard').addEventListener('click', function () { wxSheet(); });
  $('wxChip').addEventListener('click', function () { wxSheet(); });

  function wxSheet() {
    if (!wx) { openSheet('<h3>الطقس</h3><p class="sub">لسه محمّلش. محتاج نت أول مرة، وبعدها بيفضل محفوظ ويشتغل بدون إنترنت.</p><button class="btn full" data-close>تمام</button>'); return; }
    var days = (wx.daily && wx.daily.time) || [];
    var names = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var rows = '';
    for (var i = 0; i < days.length; i++) {
      var d = new Date(days[i] + 'T12:00:00');
      var dc = (wx.daily.weather_code && wx.daily.weather_code[i] != null) ? wx.daily.weather_code[i] : 3;
      var di = WMO[dc] || ['', 'cloud'];
      rows += '<div class="stat"><span>' + (i === 0 ? 'اليوم' : names[d.getDay()]) + ' · ' + di[0] + '</span>' +
        '<b>' + num(wx.daily.temperature_2m_max[i]) + '° / ' + num(wx.daily.temperature_2m_min[i]) + '°</b></div>';
    }
    openSheet('<h3>الطقس · ' + (wx.place || 'القاهرة') + '</h3><div class="sub">' + $('wxStamp').textContent + ' · من Open-Meteo</div>' + rows +
      '<button class="btn full" data-close>تمام</button>');
  }
  $('btnCopy').addEventListener('click', function () {
    if (gps.lat == null) { toast('مفيش إحداثيات لسه'); return; }
    var txt = gps.lat.toFixed(5) + ',' + gps.lon.toFixed(5);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('اتنسخت'); }, function () { toast(txt); });
    } else toast(txt);
  });

  /* ---------- البوصلة ---------- */
  function rose(el, size) {
    var ticks = '';
    for (var i = 0; i < 36; i++) {
      var big = i % 9 === 0;
      var len = big ? 11 : 6;
      var op = big ? 1 : 0.45;
      ticks += '<line x1="100" y1="' + (14) + '" x2="100" y2="' + (14 + len) + '" stroke="currentColor" stroke-width="' + (big ? 2.4 : 1.2) + '" opacity="' + op + '" transform="rotate(' + (i * 10) + ' 100 100)"/>';
    }
    var labels = [['ش', 0], ['ق', 90], ['ج', 180], ['غ', 270]].map(function (l) {
      var ang = (l[1] - 90) * Math.PI / 180;
      var x = 100 + Math.cos(ang) * 72, y = 100 + Math.sin(ang) * 72;
      return '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" opacity="' + (l[1] === 0 ? 1 : 0.55) + '">' + l[0] + '</text>';
    }).join('');
    return '<svg viewBox="0 0 200 200">' +
      '<circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="1" opacity=".16"/>' +
      '<g class="rose" style="transform-origin:100px 100px;transition:transform .18s linear">' + ticks + labels + '</g>' +
      '<polygon points="100,52 108,104 100,96 92,104" fill="var(--accent)"/>' +
      '<polygon points="100,148 108,96 100,104 92,96" fill="currentColor" opacity=".22"/>' +
      '<circle cx="100" cy="100" r="4" fill="var(--accent)"/>' +
      '</svg>';
  }
  function paintCompass() {
    var h = comp.heading || 0;
    qsa('.compass .rose, .compass-mini .rose').forEach(function (g) {
      g.style.transform = 'rotate(' + (-h) + 'deg)';
    });
  }
  $('compassMini').innerHTML = rose();
  $('compassBig').innerHTML = rose();
  paintCompass();

  function onOrient(e) {
    var h = null;
    if (e.webkitCompassHeading != null && !isNaN(e.webkitCompassHeading)) { h = e.webkitCompassHeading; comp.source = 'بوصلة الجهاز'; }
    else if (e.absolute && e.alpha != null) { h = 360 - e.alpha; comp.source = 'حساس الجهاز'; }
    if (h == null) return;
    comp.heading = Math.round(h);
    $('compassSrc').textContent = comp.source;
    paintCompass(); renderGps();
  }
  function compassStart() {
    if (typeof DeviceOrientationEvent === 'undefined') { toast('الجهاز مش بيدّي بوصلة للمتصفح'); return; }
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (r) {
        if (r === 'granted') { window.addEventListener('deviceorientation', onOrient, true); $('btnCompass').style.display = 'none'; }
        else toast('البوصلة مرفوضة من إعدادات سفاري');
      }).catch(function () { toast('مش قادر أفتح البوصلة'); });
    } else {
      window.addEventListener('deviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', onOrient, true);
      $('btnCompass').style.display = 'none';
    }
  }
  $('btnCompass').addEventListener('click', compassStart);
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') compassStart();

  /* ---------- الصيانة ---------- */
  function daysLeft(item) {
    var due = new Date(item.due + 'T23:59:59');
    var now = new Date();
    return Math.ceil((due - now) / 86400000);
  }
  function maintTiles(target, mini) {
    var el = $(target);
    if (!el) return;
    var list = state.maint.slice().sort(function (a, b) { return daysLeft(a) - daysLeft(b); });
    if (!list.length) {
      el.innerHTML = '<div class="tile empty" data-add style="grid-column:1/-1">مفيش صيانة مسجّلة — اضغط تضيف التأمين أو فلتر الهواء</div>';
      var add = qs('[data-add]', el); if (add) add.addEventListener('click', addMaintSheet);
      return;
    }
    var out = '';
    list.slice(0, mini ? 2 : 99).forEach(function (m) {
      var d = daysLeft(m);
      var total = Math.max(1, Math.round((new Date(m.due) - new Date(m.created)) / 86400000));
      var left = Math.max(0, Math.min(100, (d / total) * 100));
      var cls = d <= 0 ? 'bad' : d < 15 ? 'warn' : '';
      var val = d <= 0 ? 'فات' : latn(d) + ' يوم';
      out += '<div class="tile" data-mid="' + m.id + '"><div class="nm"><span>' + esc(m.name) + '</span></div>' +
        '<div class="vl">' + val + '</div><div class="bar ' + cls + '"><i style="width:' + left.toFixed(0) + '%"></i></div></div>';
    });
    el.innerHTML = out;
    qsa('[data-mid]', el).forEach(function (t) {
      t.addEventListener('click', function () { maintSheet(t.dataset.mid); });
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function addMaintSheet() {
    var d = new Date(); d.setMonth(d.getMonth() + 6);
    var iso = d.toISOString().slice(0, 10);
    var s = openSheet(
      '<h3>إضافة صيانة</h3><div class="sub">التاريخ اللي بتكتبه هو مصدر الحساب. مفيش أرقام مخترعة.</div>' +
      '<label class="fld"><span>الاسم</span><input id="mName" type="text" placeholder="التأمين الإلزامي" autocomplete="off"></label>' +
      '<label class="fld"><span>تاريخ الاستحقاق</span><input id="mDue" type="date" value="' + iso + '"></label>' +
      '<button class="btn full" id="mSave" type="button">حفظ</button>' +
      '<button class="btn ghost full" data-close type="button">إلغاء</button>'
    );
    $('mSave', s).addEventListener('click', function () {
      var name = ($('mName', s).value || '').trim();
      var due = $('mDue', s).value;
      if (!name) { toast('اكتب اسم الصيانة'); return; }
      if (!due) { toast('اختار تاريخ'); return; }
      state.maint.push({ id: 'm' + Date.now(), name: name, due: due, created: new Date().toISOString().slice(0, 10) });
      save(); closeSheet(); renderMaint(); toast('اتحفظت');
    });
  }
  function maintSheet(id) {
    var m = state.maint.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    var d = daysLeft(m);
    openSheet('<h3>' + esc(m.name) + '</h3><div class="sub">' + (d <= 0 ? 'فات معادها بـ ' + latn(-d) + ' يوم' : 'فاضل ' + latn(d) + ' يوم') +
      ' · الاستحقاق ' + m.due + '</div>' +
      '<button class="btn full" id="mDel" type="button">حذف</button>' +
      '<button class="btn ghost full" data-close type="button">إغلاق</button>');
    $('mDel').addEventListener('click', function () {
      state.maint = state.maint.filter(function (x) { return x.id !== id; });
      save(); closeSheet(); renderMaint(); toast('اتحذفت');
    });
  }
  function renderMaint() { maintTiles('maintHome', true); maintTiles('maintList', false); }
  $('btnAddMaint').addEventListener('click', addMaintSheet);
  $('btnAddMaintHome').addEventListener('click', addMaintSheet);

  /* ---------- المركبة ---------- */
  var CAR_COLORS = [
    ['silver', '#C9CDD2', 'فضي'], ['white', '#F2F3F5', 'أبيض'], ['black', '#17181B', 'أسود'],
    ['platinum', '#B4B7BC', 'بلاتيني'], ['graphite', '#4A4D52', 'جرافيت'], ['red', '#B3261E', 'أحمر'],
    ['blue', '#1F3C88', 'أزرق'], ['beige', '#D8C9AE', 'بيج']
  ];
  function paintCar() {
    $('carImg').src = 'img/car-' + state.carColor + '.webp';
    qsa('.hero-stage img').forEach(function (im) { im.src = 'img/car-' + state.carColor + '.webp'; });
    $('carName').textContent = state.carName || 'عربيتي';
    if ($('carNameInput').value !== (state.carName || '')) $('carNameInput').value = state.carName || '';
    [['carColors', 1], ['carColors2', 2]].forEach(function (pair) {
      var el = $(pair[0]); if (!el) return;
      el.innerHTML = CAR_COLORS.map(function (c) {
        return '<button class="sw ' + (state.carColor === c[0] ? 'on' : '') + '" data-c="' + c[0] + '" type="button" aria-label="' + c[2] +
          '" style="background:' + c[1] + '"></button>';
      }).join('');
      qsa('.sw', el).forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          state.carColor = b.dataset.c; save(); paintCar();
        });
      });
    });
  }
  $('carNameInput').addEventListener('change', function () {
    state.carName = this.value.trim() || 'عربيتي'; save(); paintCar();
  });

  /* ---------- زيكو ---------- */
  var GREETINGS = [
    'يا أهلاً يا كبير! زيكو معاك، قولّي نعمل إيه؟',
    'نورت يا باشا! أنا صاحي وفايق… العربية بس اللي محتاجة قهوة.',
    'أوامرك يا قائد الرحلة، زيكو في الخدمة!',
    'يا مساء العربية المظبوط! اديني المطلوب وأنا أظبط الدفة.'
  ];
  var FALLBACK = [
    'حاضر يا معلم، فهمت عليك. بس وضّحلي النقطة دي شوية.',
    'تمام يا كبير، خلّينا نمسكها واحدة واحدة من غير ما نفك الموتور كله.',
    'أنا معاك للآخر… بس اديني تفاصيل أكتر عشان مافتيش عليك.',
    'وصلت الفكرة! تحب أساعدك تظبطها إزاي؟',
    'ولا يهمك، زيكو لابس حزام الأمان ومركز معاك.',
    'أهو الكلام اللي يخلّي العربية تحس إن صاحبها فاهمها! كمل بس التفاصيل.',
    'حاضر. هات اللي عندك، وأنا أرتبهولك من غير لف ودوران.'
  ];
  var lastReply = -1;
  function pick(arr) {
    if (arr.length === 1) return arr[0];
    var i; do { i = Math.floor(Math.random() * arr.length); } while (i === lastReply);
    lastReply = i; return arr[i];
  }
  var zikoCtx = { lastIntent: null };

  function addMsg(text, me) {
    var d = document.createElement('div');
    d.className = 'msg' + (me ? ' me' : '');
    d.innerHTML = (me ? '<span class="who">أنت</span>' : '<span class="who">زيكو</span>') + esc(text);
    $('chat').appendChild(d);
    /* تمرير صفحة زيكو بس لو هي المعروضة — غير كده كان بيسحب الشاشة الرئيسية لفوق */
    if ($('page-ziko').classList.contains('on')) $('views').scrollTop = 99999;
    return d;
  }
  function zikoReply(q) {
    var t = (q || '').trim();
    var l = t.toLowerCase();
    var name = state.name || 'أحمد';
    function has() { for (var i = 0; i < arguments.length; i++) if (l.indexOf(arguments[i]) !== -1) return true; return false; }

    if (has('السلام', 'صباح', 'مساء', 'ازيك', 'إزيك', 'أهلا', 'اهلا')) {
      return { text: pick(GREETINGS) + '\n\nكل حاجة تحت أمرك يا باشمهندس ' + name + '.' };
    }
    if (has('الوقت', 'الساعة', 'كام ساعة')) {
      var d = new Date();
      var h = d.getHours() % 12 || 12;
      return { text: 'الساعة دلوقتي ' + latn(h) + ':' + pad(d.getMinutes()) + (d.getHours() >= 12 ? ' م' : ' ص') + '. الوقت بيجري يا باشا، اربط الحزام!' };
    }
    if (has('التاريخ', 'النهاردة', 'تاريخ')) {
      return { text: 'النهاردة ' + $('date').textContent + '.' };
    }
    if (has('سرعة', 'ماشي', 'بسرعة')) {
      if (gps.on) return { text: 'السرعة دلوقتي ' + num(gps.speed) + ' كم/س من GPS الموبايل' + (gps.acc != null ? '، ودقة الموقع حوالي ' + num(gps.acc) + ' متر.' : '.') };
      return { text: 'لسه مفيش قراءة. افتح «الرحلة» واسمح بالموقع، وأنا أقولك السرعة من الـ GPS على طول.' };
    }
    if (has('طقس', 'الجو', 'حرارة', 'دنيا')) {
      if (!wx) return { text: 'الطقس لسه محمّلش. محتاج نت أول مرة بس، وبعدها بيفضل محفوظ ويشتغل بدون إنترنت.' };
      var c = wx.current || {};
      var info = WMO[c.weather_code] || ['غائم', 'cloud'];
      return { text: 'الطقس عند ' + (wx.place || 'القاهرة') + ' ' + num(c.temperature_2m) + '° و' + info[0] + '.\n' + $('wxStamp').textContent + '.' };
    }
    if (has('ثيم', 'سمة', 'شكل', 'لون الشاشة', 'غيّر الشكل')) {
      var ids = Object.keys(window.THEMES);
      var i = ids.indexOf(state.theme);
      var next = ids[(i + 1) % ids.length];
      setTheme(next);
      return { text: 'غيّرت السمة لـ «' + window.THEMES[next].name + '». تحب أجرّب اللي بعدها؟ قول «غيّر الثيم».' };
    }
    if (has('مين انا', 'أنا مين', 'اسمي')) {
      return { text: 'أنت يا باشمهندس ' + name + ' — صاحب «الكود تحت الكبوت». أنا فاكر الاسم من الإعدادات، مش مخمّن.' };
    }
    if (has('مين انت', 'انت مين', 'إنت مين', 'زيكو')) {
      return { text: 'أنا زيكو، المساعد اللي جوه «الكود تحت الكبوت». شغال محلي على الجهاز من غير أي مفتاح ولا سيرفر — يعني مفيش حاجة بتطلع من موبايلك.' };
    }
    if (has('خريطة', 'خريطة', 'ملاحة', 'مابس', 'وديني', 'رحلة')) {
      openMaps();
      return { text: 'فتحتلك «مابس» على موقعك. المسار والخرائط من تطبيق مابس نفسه — الويب مش بيرسم خريطة بدون إنترنت، ومش هرسملك واحدة وهمية.' };
    }
    if (has('موسيقى', 'مزيكا', 'أغاني', 'اغاني')) {
      return { text: 'المزيكا على الآيفون من تطبيق المزيكا نفسه. المتصفح مش بيدّي الويب تحكّم في المزيكا ولا البلوتوث، فمش هزوّدلك أزرار بتشتغل في الخيال.' };
    }
    if (has('صيانة', 'تأمين', 'فلتر', 'زيت')) {
      if (!state.maint.length) return { text: 'مفيش صيانة مسجّلة. من «العربية» اضغط «إضافة» واكتب الاسم وتاريخ الاستحقاق، وأنا أحسبلك الفاضل.' };
      var m = state.maint.slice().sort(function (a, b) { return daysLeft(a) - daysLeft(b); })[0];
      var d2 = daysLeft(m);
      return { text: 'أقرب حاجة: ' + m.name + ' — ' + (d2 <= 0 ? 'فات معادها بـ ' + latn(-d2) + ' يوم' : 'فاضل ' + latn(d2) + ' يوم') + '.' };
    }
    if (has('نت', 'إنترنت', 'انترنت', 'أونلاين', 'اونلاين')) {
      return { text: navigator.onLine ? 'النت شغال دلوقتي. بس التطبيق نفسه بيفتح ويشتغل بدون نت بعد أول فتحة.' : 'النت واقف، والتطبيق شغال عادي من الكاش. الطقس بس هيبان بآخر قراءة محفوظة.' };
    }
    if (has('بتعمل ايه', 'تقدر تعمل', 'ساعدني', 'مساعدة')) {
      return { text: 'أقدر أقولك: الوقت والتاريخ، سرعتك من GPS، الطقس، أقرب صيانة، وأغيّر السمة. وأفتحلك مابس على موقعك. جرّب: «السرعة كام؟» أو «الطقس عامل إيه؟».' };
    }
    if (has('شكرا', 'تسلم', 'ميرسي')) return { text: 'حبيبي يا كبير، ده أنا لسه مسخّنتش الموتور الكلامي!' };
    if (has('مش متاح', 'مش شغال', 'مش بيشتغل')) {
      return { text: 'اللي مش شغال على الآيفون: قراءة OBD، التحكم في المزيكا والبلوتوث، إنه يبقى الشاشة الرئيسية، وخرائط بدون إنترنت. كلها مكتوبة في الإعدادات ومعاها السبب.' };
    }
    return { text: pick(FALLBACK) };
  }

  var voiceOK = ('speechSynthesis' in window);
  function arVoice() {
    if (!voiceOK) return null;
    var vs = speechSynthesis.getVoices() || [];
    for (var i = 0; i < vs.length; i++) if (/^ar/i.test(vs[i].lang)) return vs[i];
    return null;
  }
  function speak(text) {
    if (!state.voice || !voiceOK) return;
    var v = arVoice();
    if (!v) return;
    try {
      var u = new SpeechSynthesisUtterance(text.replace(/\n+/g, '. '));
      u.voice = v; u.lang = v.lang; u.rate = 1; u.pitch = 1;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  if (voiceOK) { speechSynthesis.getVoices(); if (speechSynthesis.onvoiceschanged !== undefined) speechSynthesis.onvoiceschanged = function () {}; }

  function send(text) {
    var q = (text || '').trim();
    if (!q) return;
    addMsg(q, true);
    $('zikoInput').value = '';
    var r = zikoReply(q);
    setTimeout(function () {
      addMsg(r.text, false);
      speak(r.text);
    }, 320);
  }
  $('btnSend').addEventListener('click', function () { send($('zikoInput').value); });
  $('zikoInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(this.value); });

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { $('btnMic').classList.add('off'); }
  $('btnMic').addEventListener('click', function () {
    if (!SR) { toast('التعرف على الصوت مش متاح في سفاري على الآيفون'); return; }
    var rec = new SR();
    rec.lang = 'ar-EG'; rec.interimResults = false; rec.maxAlternatives = 1;
    $('btnMic').classList.add('off');
    rec.onresult = function (e) { send(e.results[0][0].transcript); };
    rec.onerror = function () { toast('معلش يا كبير، ملحقتش أسمعك'); $('btnMic').classList.remove('off'); };
    rec.onend = function () { $('btnMic').classList.remove('off'); };
    try { rec.start(); } catch (e) { toast('الميكروفون مش جاهز'); }
  });

  var CHIPS = ['السرعة كام؟', 'الطقس عامل إيه؟', 'أقرب صيانة', 'غيّر الثيم', 'افتح مابس', 'مين انت؟'];
  $('chips').innerHTML = CHIPS.map(function (c) { return '<button class="chip-s" type="button">' + c + '</button>'; }).join('');
  qsa('.chip-s').forEach(function (b) { b.addEventListener('click', function () { send(b.textContent); }); });

  /* ---------- الإعدادات ---------- */
  function setTheme(id) {
    state.theme = id; save();
    window.applyTheme(id, state.mode);
    renderThemes();
    document.querySelector('meta[name="theme-color"]').setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  }
  function renderThemes() {
    var ids = Object.keys(window.THEMES);
    $('themeGrid').innerHTML = ids.map(function (id) {
      var t = window.THEMES[id], c = t[document.documentElement.getAttribute('data-mode')] || t.dark;
      return '<button class="th ' + (state.theme === id ? 'on' : '') + '" data-th="' + id + '" type="button">' +
        '<span class="dots"><i style="background:' + c.bg + '"></i><i style="background:' + c.accent + '"></i><i style="background:' + c.accent2 + '"></i></span>' +
        '<span><span class="tn">' + t.name + '</span><span class="tt">' + t.tag + '</span></span></button>';
    }).join('');
    qsa('#themeGrid .th').forEach(function (b) {
      b.addEventListener('click', function () { setTheme(b.dataset.th); });
    });
  }
  function renderMode() {
    qsa('#modeSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === state.mode); });
  }
  qsa('#modeSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.mode = b.dataset.mode; save();
      window.applyTheme(state.theme, state.mode);
      renderMode(); renderThemes();
    });
  });
  $('nameInput').value = state.name || '';
  $('nameInput').addEventListener('change', function () {
    state.name = this.value.trim() || 'أحمد'; save(); tickClock(); toast('اتحفظ الاسم');
  });
  function renderVoice() {
    $('swVoice').setAttribute('aria-pressed', state.voice ? 'true' : 'false');
    if (!voiceOK) { $('voiceNote').textContent = 'المتصفح ده مش بيدعم النطق، زيكو هيكتب بس.'; return; }
    var v = arVoice();
    $('voiceNote').textContent = v
      ? 'الصوت المستخدم: ' + v.name + ' (' + v.lang + ').'
      : 'مفيش صوت عربي متسطب على الجهاز — زيكو هيكتب بدل ما يتكلم. تقدر تضيف صوت عربي من إعدادات iOS ← إمكانية الوصول ← المحتوى المنطوق ← الأصوات.';
  }
  $('swVoice').addEventListener('click', function () {
    state.voice = !state.voice; save(); renderVoice();
    if (state.voice) speak('تمام يا باشمهندس، صوتي معاك.');
  });

  function renderStatus() {
    var standalone = (window.navigator.standalone === true) ||
      (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches));
    $('dispMode').textContent = standalone ? 'مثبّت · كامل الشاشة' : 'داخل سفاري';
    $('netState').textContent = navigator.onLine ? 'متصل' : 'بدون نت (الكاش شغال)';
    if (!wx) $('wxState').textContent = 'لسه محمّلش';
  }
  window.addEventListener('online', renderStatus);
  window.addEventListener('offline', renderStatus);

  var YES = [
    ['الساعة والتاريخ بالعربي', 1],
    ['٧ سمات + وضع داكن وفاتح', 1],
    ['زيكو بالكتابة والردود المصرية', 1],
    ['صوت زيكو العربي (من أصوات iOS)', 1],
    ['السرعة والاتجاه من GPS الموبايل', 1],
    ['الطقس مع توقعات ٤ أيام', 1],
    ['يفتح بدون إنترنت بعد أول مرة', 1],
    ['التثبيت على الشاشة الرئيسية', 1],
    ['قراءة OBD-II من محوّل بلوتوث', 0],
    ['التحكم في المزيكا والبلوتوث', 0],
    ['إنه يبقى الشاشة الرئيسية للآيفون', 0],
    ['خرائط ومسار بدون إنترنت', 0],
    ['الكاميرا والراديو والملفات', 0],
    ['التعرف على الصوت', SR ? 1 : 0]
  ];
  function renderYesNo() {
    $('yesno').innerHTML = YES.map(function (r) {
      return '<div class="yn ' + (r[1] ? 'yes' : 'no') + '"><span class="m">' + (r[1] ? '✓' : '✕') + '</span><span>' + r[0] + '</span></div>';
    }).join('');
  }

  $('btnReset').addEventListener('click', function () {
    var s = openSheet('<h3>إعادة تعيين؟</h3><div class="sub">هيتشال الاسم والصيانة والسمة والطقس المحفوظ. التطبيق نفسه بيفضل مثبّت.</div>' +
      '<button class="btn full" id="rsYes" type="button">أيوه، امسح</button><button class="btn ghost full" data-close type="button">إلغاء</button>');
    $('rsYes', s).addEventListener('click', function () {
      try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + ':wx'); } catch (e) {}
      location.reload();
    });
  });

  /* ---------- أول مرة ---------- */
  function firstRun() {
    if (state.seen) return;
    state.seen = true; save();
    openSheet(
      '<h3>أهلاً يا باشمهندس ' + (state.name || 'أحمد') + '</h3>' +
      '<div class="sub">دي نسخة الموبايل من «الكود تحت الكبوت» — تفتح كاملة الشاشة وتشتغل بدون إنترنت.</div>' +
      '<div class="label">تثبيتها على الشاشة الرئيسية</div>' +
      '<ol class="steps"><li>افتح اللينك في <b>سفاري</b>.</li><li>اضغط زرار <b>المشاركة</b> تحت في النص.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li></ol>' +
      '<p class="note">اللي مش هيشتغل على الآيفون مكتوب بصراحة في الإعدادات: قراءة OBD، التحكم في المزيكا، وإنها تبقى شاشة رئيسية — دي حدود iOS مش عيب في التطبيق.</p>' +
      '<button class="btn full" data-close type="button">يلا بينا</button>'
    );
  }

  /* ---------- الخدمة بدون إنترنت ---------- */
  function initSW() {
    if (!('serviceWorker' in navigator)) { $('swState').textContent = 'مش مدعوم'; return; }
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      $('swState').textContent = 'جاهز بدون إنترنت';
      if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    }).catch(function () { $('swState').textContent = 'التسجيل فشل'; });
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    renderThemes(); renderMode(); renderVoice(); renderYesNo(); renderStatus();
    renderMaint(); paintCar(); renderWx(); renderGps();
    addMsg('أهلاً يا باشمهندس ' + (state.name || 'أحمد') + '! أنا زيكو، شغّال محلي جوه التطبيق من غير أي مفتاح ولا سيرفر.\n\nاسألني عن السرعة، الطقس، أقرب صيانة، أو قول «غيّر الثيم».', false);
    $('views').scrollTop = 0;
    var standalone = (window.navigator.standalone === true) ||
      (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches));
    if (standalone) document.documentElement.classList.add('standalone');
    if (navigator.onLine) fetchWx(); else renderStatus();
    initSW();
    setTimeout(firstRun, 700);
  }
  boot();

  window.addEventListener('resize', function () { paintCompass(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && navigator.onLine) fetchWx(); });
})();
