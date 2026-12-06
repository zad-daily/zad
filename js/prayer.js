/* ===== زاد — حساب مواقيت الصلاة بدون إنترنت =====
   مبني على خوارزمية PrayTimes.org (ملكية عامة)
   المواقيت تُحسب بتوقيت المدينة المختارة وليس توقيت المتصفح */
var ZAD_TZ = 'Africa/Casablanca';
var PrayTime = (function () {
  var d = Math.PI / 180;

  // فارق التوقيت بالساعات لمنطقة زمنية عند لحظة معيّنة
  function tzOffsetHours(tzName, date){
    try {
      var dtf = new Intl.DateTimeFormat('en-US', {timeZone: tzName, hour12: false,
        year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit'});
      var p = {};
      dtf.formatToParts(date).forEach(function(x){ p[x.type] = x.value; });
      var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
      return (asUTC - date.getTime()) / 3600000;
    } catch(e){ return -date.getTimezoneOffset() / 60; }
  }
  // تاريخ اليوم (سنة/شهر/يوم) كما يظهر في المنطقة الزمنية للمدينة
  function wallDate(tzName, date){
    try {
      var dtf = new Intl.DateTimeFormat('en-US', {timeZone: tzName, year:'numeric', month:'numeric', day:'numeric'});
      var p = {};
      dtf.formatToParts(date).forEach(function(x){ p[x.type] = x.value; });
      return { y: +p.year, m: +p.month, d: +p.day };
    } catch(e){ return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() }; }
  }

  var methods = {
    morocco: { name: 'المغرب (وزارة الأوقاف)', fajr: 19, isha: 17 },
    mwl:     { name: 'رابطة العالم الإسلامي', fajr: 18, isha: 17 },
    egypt:   { name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5 },
    makkah:  { name: 'أم القرى', fajr: 18.5, isha: '90 min' },
    isna:    { name: 'أمريكا الشمالية (ISNA)', fajr: 15, isha: 15 }
  };

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * Math.sin(g * d) + 0.020 * Math.sin(2 * g * d));
    var e = 23.439 - 0.00000036 * D;
    var RA = Math.atan2(Math.cos(e * d) * Math.sin(L * d), Math.cos(L * d)) / d;
    return { declination: Math.asin(Math.sin(e * d) * Math.sin(L * d)) / d, equation: q / 15 - fixHour(RA / 15) };
  }
  function fixAngle(a) { a -= 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a -= 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  function midDay(jd, t) { return fixHour(12 - sunPosition(jd + t).equation); }
  function angleTime(angle, jd, t, lat, dir) {
    var decl = sunPosition(jd + t).declination;
    var cosH = (-Math.sin(angle * d) - Math.sin(decl * d) * Math.sin(lat * d)) /
               (Math.cos(decl * d) * Math.cos(lat * d));
    if (cosH > 1) cosH = 1; if (cosH < -1) cosH = -1;
    var h = Math.acos(cosH) / d;
    return midDay(jd, t) + (dir === 'ccw' ? -h : h) / 15;
  }
  function asrTime(factor, jd, t, lat) {
    var decl = sunPosition(jd + t).declination;
    var angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * d))) / d;
    return angleTime(angle, jd, t, lat);
  }

  // times in hours, city timezone (tz = offset in hours)
  function compute(y, mo, dd, lat, lng, methodKey, tz) {
    var m = methods[methodKey] || methods.morocco;
    var jd = julian(y, mo, dd) - lng / (15 * 24);

    var fajr = angleTime(m.fajr, jd, 5 / 24, lat, 'ccw');
    var sunrise = angleTime(0.833, jd, 6 / 24, lat, 'ccw');
    var dhuhr = midDay(jd, 12 / 24);
    var asr = asrTime(1, jd, 13 / 24, lat);
    var maghrib = angleTime(0.833, jd, 18 / 24, lat);
    var isha;
    if (typeof m.isha === 'string' && m.isha.indexOf('min') > -1)
      isha = maghrib + parseFloat(m.isha) / 60;
    else
      isha = angleTime(m.isha, jd, 18 / 24, lat);

    // adjust to timezone
    var times = { fajr: fajr, sunrise: sunrise, dhuhr: dhuhr, asr: asr, maghrib: maghrib, isha: isha };
    for (var k in times) times[k] = fixHour(times[k] + tz - lng / 15);
    return times;
  }

  function julian(y, m, dd) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dd + B - 1524.5;
  }

  return {
    methods: methods,
    // يعيد كائنات Date تمثّل اللحظة الفعلية لكل صلاة بتوقيت المدينة، مهما كان توقيت المتصفح
    dayTimes: function (date, lat, lng, methodKey, tzName) {
      tzName = tzName || ZAD_TZ;
      var wd = wallDate(tzName, date);
      var tz = tzOffsetHours(tzName, date);
      var t = compute(wd.y, wd.m, wd.d, lat, lng, methodKey, tz);
      var base = Date.UTC(wd.y, wd.m - 1, wd.d) - tz * 3600000;
      var out = {};
      for (var k in t) out[k] = new Date(base + t[k] * 3600000);
      return out;
    }
  };
})();

var ZAD_CITIES = [
  { id: 'auto', name: 'أقرب مدينة لموقعي (GPS)' },
  { id: 'casablanca', name: 'الدار البيضاء', lat: 33.5731, lng: -7.5898 },
  { id: 'rabat', name: 'الرباط', lat: 34.0209, lng: -6.8416 },
  { id: 'marrakech', name: 'مراكش', lat: 31.6295, lng: -7.9811 },
  { id: 'fes', name: 'فاس', lat: 34.0181, lng: -5.0078 },
  { id: 'meknes', name: 'مكناس', lat: 33.8935, lng: -5.5473 },
  { id: 'tanger', name: 'طنجة', lat: 35.7595, lng: -5.8340 },
  { id: 'agadir', name: 'أكادير', lat: 30.4278, lng: -9.5981 },
  { id: 'oujda', name: 'وجدة', lat: 34.6814, lng: -1.9086 },
  { id: 'tetouan', name: 'تطوان', lat: 35.5889, lng: -5.3626 },
  { id: 'kenitra', name: 'القنيطرة', lat: 34.2610, lng: -6.5802 },
  { id: 'safi', name: 'آسفي', lat: 32.2994, lng: -9.2372 },
  { id: 'essaouira', name: 'الصويرة', lat: 31.5125, lng: -9.7700 },
  { id: 'beni_mellal', name: 'بني ملال', lat: 32.3373, lng: -6.3498 },
  { id: 'nador', name: 'الناظور', lat: 35.1681, lng: -2.9287 },
  { id: 'errachidia', name: 'الرشيدية', lat: 31.9314, lng: -4.4247 },
  { id: 'ouarzazate', name: 'ورزازات', lat: 30.9335, lng: -6.9370 },
  { id: 'guelmim', name: 'كلميم', lat: 28.9870, lng: -10.0574 },
  { id: 'laayoune', name: 'العيون', lat: 27.1253, lng: -13.1625 },
  { id: 'dakhla', name: 'الداخلة', lat: 23.6848, lng: -15.9579 }
];

var ZAD_PRAYERS = [
  { k: 'fajr', n: 'الفجر' },
  { k: 'sunrise', n: 'الشروق' },
  { k: 'dhuhr', n: 'الظهر' },
  { k: 'asr', n: 'العصر' },
  { k: 'maghrib', n: 'المغرب' },
  { k: 'isha', n: 'العشاء' }
];
