/* ===== صلوات — شاشتا القرآن والرئيسية ===== */

var AYAH_DAY = [
  {t:'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', r:'سورة الرعد · الآية ٢٨', s:13, a:28},
  {t:'وَمَنْ يَتَّقِ اللَّهَ يَجْعَلْ لَهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ', r:'سورة الطلاق · ٢-٣', s:65, a:2},
  {t:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا إِنَّ مَعَ الْعُسْرِ يُسْرًا', r:'سورة الشرح · ٥-٦', s:94, a:5},
  {t:'وَقُلْ رَبِّ زِدْنِي عِلْمًا', r:'سورة طه · الآية ١١٤', s:20, a:114},
  {t:'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ', r:'سورة البقرة · الآية ١٥٣', s:2, a:153},
  {t:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', r:'سورة البقرة · الآية ٢٠١', s:2, a:201},
  {t:'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ', r:'سورة البقرة · الآية ١٨٦', s:2, a:186},
  {t:'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', r:'سورة البقرة · الآية ٢٨٦', s:2, a:286},
  {t:'وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَرِيدِ', r:'سورة ق · الآية ١٦', s:50, a:16},
  {t:'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَى أَنْفُسِهِمْ لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ', r:'سورة الزمر · الآية ٥٣', s:39, a:53},
  {t:'وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ', r:'سورة الفرقان · الآية ٥٨', s:25, a:58},
  {t:'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُمْ بِغَيْرِ حِسَابٍ', r:'سورة الزمر · الآية ١٠', s:39, a:10},
  {t:'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ', r:'سورة البقرة · الآية ١٥٢', s:2, a:152},
  {t:'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ', r:'سورة هود · الآية ٨٨', s:11, a:88},
  {t:'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', r:'سورة طه · ٢٥-٢٦', s:20, a:25},
];

function dayOfYear(){
  try {
    var dtf = new Intl.DateTimeFormat('en-US', {timeZone: ZAD_TZ, year:'numeric', month:'numeric', day:'numeric'});
    var p = {};
    dtf.formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return Math.floor((Date.UTC(+p.year, +p.month - 1, +p.day) - Date.UTC(+p.year, 0, 0)) / 86400000);
  } catch(e){ var n=new Date(); var s=new Date(n.getFullYear(),0,0); return Math.floor((n-s)/86400000); }
}
/* الساعة الحالية بتوقيت المدينة */
function cityHour(){
  try { return parseInt(new Intl.DateTimeFormat('en-US', {timeZone: ZAD_TZ, hour:'numeric', hour12:false}).format(new Date()), 10) % 24; }
  catch(e){ return new Date().getHours(); }
}

/* ---------- الرئيسية ---------- */
var homeTimer = null;
function renderHome(){
  var v = $('#view');
  var now = new Date();
  var hh = cityHour();
  var greet = hh < 12 ? 'صباح الخير' : (hh < 18 ? 'مساء النور' : 'مساء الخير');
  var city = getCity();
  var times = todayTimes();
  var np = nextPrayer(times);

  var PIC = {fajr:'moon', sunrise:'sun', dhuhr:'sun', asr:'sun', maghrib:'moon', isha:'moon'};
  var cells = ZAD_PRAYERS.map(function(p){
    var cls = 'prow';
    if (times[p.k] < now) cls += ' done';
    if (p.k === np.k && !np.tomorrow) cls += ' now';
    var f = fmtTimeTZ(times[p.k]);
    var bell = p.k === 'sunrise' ? '<span class="pbell none"></span>' :
      '<button class="pbell'+(prayerOn(p.k)?' on':'')+'" data-k="'+p.k+'" aria-label="تنبيه '+p.n+'">'+(prayerOn(p.k)?ICONS.bell:ICONS.bellOff)+'</button>';
    return '<div class="'+cls+'">'+bell+'<span class="ptime">'+f.t+' '+f.ap+'</span><span class="pname">'+p.n+'</span></div>';
  }).join('');

  var ay = AYAH_DAY[dayOfYear() % AYAH_DAY.length];

  v.innerHTML =
    '<div class="screen-head"><h1>' + greet + '</h1><p>' + esc(gregStr(now)) + '</p></div>' +
    '<div class="hero">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<span class="hijri">' + esc(hijriStr(now)) + '</span>' +
        '<span class="city" id="city-chip">' + ICONS.pin + ' ' + esc(city.name) + '</span>' +
      '</div>' +
      '<div class="np-label" style="margin-top:14px;">' + (np.tomorrow ? 'الصلاة القادمة غدًا' : 'الصلاة القادمة') + '</div>' +
      '<div class="np-name">' + np.n + ' <span style="font-size:18px;color:#cfd8e8;">' + fmtTimeTZ(np.at).t + ' ' + fmtTimeTZ(np.at).ap + '</span></div>' +
      '<div class="count" id="countdown"></div>' +
    '</div>' +
    '<div class="card ptimes">' + cells + '</div>' +
    '<div class="card tap" id="daily-card"><div class="daily">﴿ ' + ay.t + ' ﴾</div><div class="daily-src">' + ay.r + '</div></div>' +
    (function(){ var w = Wird.today(); return '<div class="card tap" id="wird-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
        '<div><div style="font-size:12px;color:var(--gold);font-weight:700;margin-bottom:6px;">وردك اليوم</div>' +
        '<div style="font-size:15px;font-weight:700;">' + w.pages + ' / ' + w.target + ' صفحة</div>' +
        '<div class="muted" style="font-size:12px;margin-top:4px;">سلسلة ' + w.streak + ' يوم · أفضل ' + w.best + ' يوم</div></div>' +
        '<span class="count-pill">' + (w.pages >= w.target ? 'تم' : (w.target - w.pages) + ' متبقية') + '</span>' +
      '</div></div>'; })() +
    '<div class="card tap" id="hadith-day"><div style="font-size:12px;color:var(--gold);margin-bottom:8px;font-weight:700;">حديث اليوم</div><div class="htext" style="font-size:16px;" id="hadith-day-t">…</div></div>' +
    '<div class="qgrid" style="margin-top:14px;">' +
      qtile('quran','المصحف','#/quran') + qtile('star','رواية ورش','#/warsh') + qtile('audio','الاستماع','#/audio') + qtile('beads','المسبحة','#/tasbih') +
      qtile('compass','القبلة','#/qibla') + qtile('moon','الأذكار','#/adhkar') + qtile('dua','الأدعية','#/duas') +
      qtile('story','قصص الأنبياء','#/stories') + qtile('khatma','الختمة','#/khatma') + qtile('log','سجل الصلوات','#/prayerlog') +
    '</div>';

  $('#city-chip').onclick = cityPicker;
  var wc = $('#wird-card'); if (wc) wc.onclick = function(){ location.hash = '#/khatma'; };
  var dc = $('#daily-card'); if (dc) dc.onclick = function(){ if (ay.s) openAyahSheet(ay.s, ay.a, 'hafs'); };
  $$('.pbell[data-k]').forEach(function(b){
    b.onclick = function(){
      var k = b.dataset.k, nm = (ZAD_PRAYERS.filter(function(p){return p.k===k;})[0]||{}).n;
      if (!store.get('notif', true)){ toast('التنبيهات مغلقة من الإعدادات'); return; }
      var o = store.get('pray_off', {}); var on = !o[k] ;
      if (on) o[k] = true; else delete o[k];
      store.set('pray_off', o);
      b.className = 'pbell' + (prayerOn(k)?' on':'');
      b.innerHTML = prayerOn(k) ? ICONS.bell : ICONS.bellOff;
      toast(prayerOn(k) ? 'تنبيه ' + nm + ' مفعّل' : 'تم إيقاف تنبيه ' + nm);
    };
  });

  function tick(){
    var d = np.at - new Date();
    if (d < 0){ renderHome(); return; }
    var h = Math.floor(d/3600000), m = Math.floor(d%3600000/60000), s = Math.floor(d%60000/1000);
    var el = $('#countdown');
    if (el) el.innerHTML =
      '<div><b>'+pad2(s)+'</b><span>ثانية</span></div>' +
      '<div><b>'+pad2(m)+'</b><span>دقيقة</span></div>' +
      '<div><b>'+pad2(h)+'</b><span>ساعة</span></div>';
  }
  clearInterval(homeTimer); homeTimer = setInterval(tick, 1000); tick();

  loadJSON('data/hadith-nawawi.json').then(function(d){
    var h = d.hadiths[dayOfYear() % d.hadiths.length];
    var el = $('#hadith-day-t');
    if (el) el.textContent = h.t.length > 260 ? h.t.slice(0,260) + '…' : h.t;
    $('#hadith-day').onclick = function(){ location.hash = '#/hadith/nawawi/view/' + h.n; };
  }).catch(function(){ var e=$('#hadith-day'); if(e) e.remove(); });
}

function qtile(ic, label, href){
  return '<div class="qtile" onclick="location.hash=\''+href+'\'"><div class="qi">'+ICONS[ic]+'</div><span>'+label+'</span></div>';
}

function cityPicker(){
  var html = '<h3>اختر مدينتك</h3>';
  ZAD_CITIES.forEach(function(c){
    html += '<button class="sheet-act" data-city="'+c.id+'">' + ICONS.pin + esc(c.name) + '</button>';
  });
  openSheet(html);
  $$('#sheet [data-city]').forEach(function(b){
    b.onclick = function(){
      var c = ZAD_CITIES.find(function(x){return x.id===b.dataset.city;});
      if (c.id === 'auto'){
        toast('جارٍ تحديد أقرب مدينة…');
        autoLocate(function(ok){
          if (!ok) toast('تعذر تحديد الموقع — اختر مدينتك يدويًا');
          closeSheet(); renderHome();
        });
        return;
      }
      store.set('city', c); store.set('city_chosen', true); closeSheet(); renderHome();
    };
  });
}

/* ---------- القرآن: مصحف المدينة (حفص) + رواية ورش ---------- */
var _quran = {hafs:null, warsh:null};
function quranData(){
  if (_quran.hafs) return Promise.resolve(_quran.hafs);
  return loadJSON('data/quran-hafs.json').then(function(d){
    _quran.hafs = d; window.SURAH_NAMES=[];
    d.surahs.forEach(function(s){ window.SURAH_NAMES[s.n] = 'سورة ' + s.name; });
    return d;
  });
}
function warshData(){
  if (_quran.warsh) return Promise.resolve(_quran.warsh);
  return loadJSON('data/quran-warsh.json').then(function(d){ _quran.warsh = d; return d; });
}

/* ---------- رواية ورش — مدخل مستقل ---------- */
function renderWarsh(){
  var v = $('#view');
  v.innerHTML = '<div class="screen-head"><h1>رواية ورش</h1><p>مصحف برواية ورش عن نافع — قراءة المغرب</p></div>' +
    '<div class="search">'+ICONS.search+'<input id="sq" type="text" placeholder="ابحث عن سورة…"></div>' +
    '<div id="surah-list"><div class="empty-note">جارٍ تحميل المصحف…</div></div>';
  warshData().then(function(d){
    var list = $('#surah-list');
    function draw(filter){
      list.innerHTML = '<div class="card flat">' + d.surahs.filter(function(s){
        return !filter || arNorm(s.name).indexOf(arNorm(filter))>-1 || String(s.n)===String(filter).trim();
      }).map(function(s){
        return '<div class="row" onclick="location.hash=\'#/warsh/'+s.n+'\'">' +
          '<span class="num">'+s.n+'</span>' +
          '<div class="grow"><div class="t">سورة '+esc(s.name)+'</div><div class="s">'+s.type+' · '+s.ayahs.length+' آية</div></div>' +
          '<span class="chev">'+ICONS.chev+'</span></div>';
      }).join('') + '</div>';
    }
    draw('');
    $('#sq').oninput = function(){ draw(this.value); };
  }).catch(function(){
    $('#surah-list').innerHTML = '<div class="empty-note">تعذر التحميل. افتح التطبيق مرة واحدة بالإنترنت ليُحفظ.</div>';
  });
}

function renderWarshText(n){
  n = parseInt(n, 10) || 1;
  var v = $('#view');
  v.innerHTML = '<div class="empty-note">جارٍ التحميل…</div>';
  warshData().then(function(d){
    var s = d.surahs[n - 1];
    if (!s){ v.innerHTML = '<div class="empty-note">سورة غير موجودة</div>'; return; }
    var html = '<div class="row" style="border:none;padding:4px 0;">' +
      '<span class="chev" id="wt-back" style="cursor:pointer;color:var(--gold)">' + ICONS.back + '</span>' +
      '<div class="grow center"><div class="surah-head" style="padding:0;"><div class="ar">سورة ' + esc(s.name) + '</div>' +
      '<div class="meta">رواية ورش · ' + s.type + ' · ' + s.ayahs.length + ' آية</div></div></div><span style="width:24px;"></span></div>';
    if (n !== 9) html += '<div class="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
    html += '<div class="card"><div class="ayah-wrap">' + s.ayahs.map(function(t, i){
      return '<span class="ayah" data-a="' + (i + 1) + '">' + t + ' <span class="an">' + (i + 1) + '</span></span>';
    }).join(' ') + '</div></div>';
    html += '<div class="btnrow" style="justify-content:center;">' +
      (n > 1 ? '<button class="btn ghost small" onclick="location.hash=\'#/warsh/' + (n - 1) + '\'">السورة السابقة</button>' : '') +
      (n < 114 ? '<button class="btn ghost small" onclick="location.hash=\'#/warsh/' + (n + 1) + '\'">السورة التالية</button>' : '') +
      '</div>';
    v.innerHTML = html;
    $('#wt-back').onclick = function(){ location.hash = '#/warsh'; };
    $$('.ayah', v).forEach(function(el){
      el.onclick = function(){ openAyahSheet(n, parseInt(el.dataset.a, 10), 'warsh'); };
    });
  });
}

/* ---------- المصحف: صفحات مصحف المدينة النبوية (٦٠٤ صفحة) ---------- */
var MUSHAF_TOTAL = 604;
var MUSHAF_CDN = 'https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@main/kfgqpc/hafs-wasat/';
var mushafMapCache = null;

function mushafMapData(){
  if (!mushafMapCache) mushafMapCache = loadJSON('data/mushaf.json');
  return mushafMapCache;
}
// داخل تطبيق الأندرويد: الصفحات مضمّنة في التطبيق (mushaf/<n>.webp) وتعمل من أول تشغيل بدون إنترنت
var MUSHAF_LOCAL = (function(){ try { return !!window.ZadNative; } catch(e){ return false; } })();
var MUSHAF_PAGES = 'https://zad-daily.github.io/quran-hd/';
function mushafNetUrl(p){ return MUSHAF_PAGES + 'b/' + p + '.webp'; }
// داخل التطبيق: الصفحة المضمّنة تظهر فورًا (لا فراغ أثناء انتظار الشبكة)، ثم تُرقّى للنسخة الأوضح
function mushafUrl(p){ return MUSHAF_LOCAL ? ('mushaf/' + p + '.webp') : mushafNetUrl(p); }
// نسخة عالية الدقة (٢٢٠٠px) تُحمّل عند التكبير أو عند السكون، بنفس خط المصحف
function mushafHdUrl(p){ return MUSHAF_PAGES + 'h/' + p + '.webp'; }
function mushafImgError(img){
  if (!img) return;
  var page = img.closest('.m-page');
  if (!page) return;
  var n = page.dataset.p, step = img.dataset.fb || '0';
  // داخل التطبيق: الصفحات المضمّنة (تعمل بلا إنترنت) ثم نسخة الشبكة القديمة
  if (step === '0' && MUSHAF_LOCAL){ img.dataset.fb = '1'; img.src = 'mushaf/' + n + '.webp'; return; }
  if (step !== '2'){ img.dataset.fb = '2'; img.src = MUSHAF_CDN + n + '.jpg'; }
}

// نسبة ارتفاع صفحة المصحف (عرض/ارتفاع = 2600/4206) — تُحجز بارتفاع وهمي حتى تعمل في كل إصدارات WebView
var MUSHAF_RATIO = '161.77%';
function mushafPageHtml(p, eager){
  if (p < 1 || p > MUSHAF_TOTAL) return '';
  return '<div class="m-page" data-p="' + p + '" style="padding-top:' + MUSHAF_RATIO + '">' +
    '<img class="m-img" src="' + mushafUrl(p) + '" alt="صفحة ' + p + '" ' +
      (eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"') +
      ' decoding="async" onerror="mushafImgError(this)">' +
    '<img class="m-hd" alt="" aria-hidden="true" decoding="async">' +
    '<span class="m-num">' + p + '</span></div>';
}

function renderQuranReader(n, page){
  var v = $('#view');
  n = parseInt(n, 10) || 0;
  page = parseInt(page, 10) || 0;
  v.innerHTML = '<div class="empty-note">جارٍ تحميل المصحف…</div>';
  mushafMapData().then(function(m){
    var start = page >= 1 ? Math.min(page, MUSHAF_TOTAL)
      : (n >= 1 && n <= 114 ? m.surahPages[n - 1] : (store.get('mushafPage', 1) || 1));
    drawMushaf(m, start);
  }).catch(function(){
    v.innerHTML = '<div class="empty-note">تعذر تحميل المصحف. تأكد من الاتصال بالإنترنت مرة واحدة.</div>';
  });
}

/* قارئ المصحف: تمرير عمودي سلس + صور عالية الدقة عند التكبير
   - بلا scroll-snap وبلا قراءة تخطيط عند كل حدث تمرير (IntersectionObserver بدلًا منه)
   - ارتفاع الصفحة محجوز مسبقًا بنسبة الصورة، فلا إعادة تخطيط أثناء التمرير
   - طبقة صورة عالية الدقة للصفحة المعروضة عند التكبير أو عند السكون */
function drawMushaf(m, start){
  if (window.__mushafCleanup) { try { window.__mushafCleanup(); } catch(e){} }
  var v = $('#view');
  document.body.classList.add('immersive');
  document.documentElement.classList.remove('m-snap');

  var lo = Math.max(1, start - 1), hi = Math.min(MUSHAF_TOTAL, start + 1);
  var html = '';
  for (var p = lo; p <= hi; p++) html += mushafPageHtml(p, p === start);

  v.innerHTML =
    '<div class="mushaf-head" id="m-head">' +
      '<span class="chev" id="mq-back">' + ICONS.back + '</span>' +
      '<div class="grow" style="min-width:0">' +
        '<div class="mh-name" id="mq-name">المصحف</div>' +
        '<div class="mh-sub" id="mq-sub">صفحة ' + start + ' من ' + MUSHAF_TOTAL + '</div>' +
      '</div>' +
      '<button class="btn ghost small" id="mq-index">فهرس السور</button>' +
    '</div>' +
    '<div class="mushaf" id="mushaf">' +
      '<div class="m-sentinel" id="m-top"></div>' + html +
      '<div class="m-sentinel" id="m-bot"></div>' +
    '</div>' +
    '<div class="mushaf-bar" id="m-bar">' +
      '<button class="mbtn" id="mq-next">التالية ›</button>' +
      '<button class="mpos" id="mq-pos">' + start + ' / ' + MUSHAF_TOTAL + '</button>' +
      '<button class="mbtn" id="mq-prev">‹ السابقة</button>' +
    '</div>' +
    '<div class="m-float" id="m-float">' + start + ' / ' + MUSHAF_TOTAL + '</div>';

  var box = $('#mushaf');
  var cur = start;
  var names = null;
  var ratios = new Map();
  var hdDone = {}, hdBusy = {};
  var hdTimer = null;
  var disposed = false;
  var pageIO = null, edgeIO = null;

  function header(){
    var sub = $('#mq-sub'), pos = $('#mq-pos'), fl = $('#m-float');
    if (sub) sub.textContent = 'صفحة ' + cur + ' من ' + MUSHAF_TOTAL;
    if (pos) pos.textContent = cur + ' / ' + MUSHAF_TOTAL;
    if (fl) fl.textContent = cur + ' / ' + MUSHAF_TOTAL;
    store.set('mushafPage', cur);
    if (typeof Wird !== 'undefined') Wird.touchPage(cur);
    if (names){
      var sn = (m.startPage && m.startPage[cur - 1]) || m.pageSurah[cur - 1] || 1;
      var nm = $('#mq-name'); if (nm) nm.textContent = 'سورة ' + names[sn - 1];
      store.set('mushafSurah', sn);
    }
  }
  header();
  quranData().then(function(d){ names = d.surahs.map(function(s){ return s.name; }); header(); }).catch(function(){});

  function pageEl(p){ return $('.m-page[data-p="' + p + '"]', box); }

  /* ---------- الصور عالية الدقة ---------- */
  function loadLayer(p, url, done){
    var el = pageEl(p);
    if (!el) return;
    var layer = el.querySelector('.m-hd');
    if (!layer) return;
    var im = new Image();
    im.onload = function(){
      if (disposed || !document.body.contains(el)) return;
      layer.src = im.src;
      requestAnimationFrame(function(){ layer.classList.add('on'); });
      if (done) done();
    };
    im.onerror = function(){ if (done) done(); };
    im.src = url;
  }
  function wantHd(p){
    if (!p || p < 1 || p > MUSHAF_TOTAL) return;
    if (hdDone[p] || hdBusy[p]) return;
    var el = pageEl(p);
    if (!el) return;
    hdBusy[p] = 1;
    if (MUSHAF_LOCAL){
      // التطبيق: أولًا النسخة المتوسطة من الشبكة، ثم النسخة الحادة عند التكبير
      loadLayer(p, mushafNetUrl(p), function(){
        hdBusy[p] = 0; hdDone[p] = 1;
        if (zoomNow() > 1.08) wantSharp(p);
      });
    } else {
      loadLayer(p, mushafHdUrl(p), function(){ hdBusy[p] = 0; hdDone[p] = 1; });
    }
  }
  function wantSharp(p){
    if (!MUSHAF_LOCAL || !p) return;
    var el = pageEl(p);
    if (!el || el.dataset.sharp === '1') return;
    el.dataset.sharp = '1';
    loadLayer(p, mushafHdUrl(p));
  }
  function zoomNow(){
    var vv = window.visualViewport;
    return (vv && vv.scale) || 1;
  }
  function scheduleHd(){
    clearTimeout(hdTimer);
    hdTimer = setTimeout(function(){
      if (disposed) return;
      wantHd(cur); wantHd(cur + 1); wantHd(cur - 1);
    }, 650);
  }
  function onZoom(){
    if (disposed) return;
    if (zoomNow() > 1.08){
      wantHd(cur); wantHd(cur + 1); wantHd(cur - 1);
      if (MUSHAF_LOCAL){ wantSharp(cur); wantSharp(cur + 1); wantSharp(cur - 1); }
    }
  }

  /* ---------- الصفحة الحالية بلا قراءة تخطيط عند كل تمرير ---------- */
  if ('IntersectionObserver' in window){
    pageIO = new IntersectionObserver(function(entries){
      if (disposed) return;
      entries.forEach(function(e){ ratios.set(e.target, e.isIntersecting ? e.intersectionRatio : 0); });
      var best = null, bestR = 0;
      ratios.forEach(function(r, el){ if (r > bestR){ bestR = r; best = el; } });
      if (best && best.dataset.p){
        var p = parseInt(best.dataset.p, 10);
        if (p && p !== cur){ cur = p; header(); scheduleHd(); }
      }
    }, { threshold: [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1] });
  }
  function watchPage(el){ if (el && pageIO) pageIO.observe(el); }
  $$('.m-page', box).forEach(watchPage);

  /* ---------- تحميل الصفحات التالية/السابقة عند الاقتراب من الحافة ---------- */
  function preload(p){ if (p >= 1 && p <= MUSHAF_TOTAL){ var i = new Image(); i.src = mushafUrl(p); } }

  function extendDown(){
    if (disposed || hi >= MUSHAF_TOTAL) return;
    var p = hi + 1;
    var bot = $('#m-bot'); if (!bot) return;
    bot.insertAdjacentHTML('beforebegin', mushafPageHtml(p));
    hi = p;
    watchPage(pageEl(p));
    preload(hi + 1);
  }
  function extendUp(){
    if (disposed || lo <= 1) return;
    var q = lo - 1;
    var top = $('#m-top'); if (!top) return;
    var before = document.documentElement.scrollHeight;
    top.insertAdjacentHTML('afterend', mushafPageHtml(q));
    lo = q;
    watchPage(pageEl(q));
    var after = document.documentElement.scrollHeight;
    if (after !== before) window.scrollBy(0, after - before);
    preload(lo - 1);
  }

  // اتجاه التمرير يُقرأ من scrollY فقط (بلا قراءة تخطيط) حتى لا يُضاف ما فوق الصفحة أثناء النزول
  var lastY = window.scrollY, goingUp = false, upLock = 0;
  function onScrollDir(){
    if (disposed) return;
    var y = window.scrollY;
    goingUp = y < lastY - 2;
    lastY = y;
  }
  window.addEventListener('scroll', onScrollDir, { passive: true });

  if ('IntersectionObserver' in window){
    edgeIO = new IntersectionObserver(function(entries){
      if (disposed) return;
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        if (e.target.id === 'm-bot') extendDown();
        else if (goingUp && Date.now() - upLock > 300){ upLock = Date.now(); extendUp(); }
      });
    }, { rootMargin: '1200px 0px 0px 0px' });
    edgeIO.observe($('#m-bot'));
    edgeIO.observe($('#m-top'));
  }

  /* ---------- تنقّل ---------- */
  function goTo(p){
    p = Math.max(1, Math.min(MUSHAF_TOTAL, p));
    var el = pageEl(p);
    if (!el){
      var h = '';
      for (var q = Math.max(1, p - 1); q <= Math.min(MUSHAF_TOTAL, p + 1); q++) h += mushafPageHtml(q, q === p);
      box.innerHTML = '<div class="m-sentinel" id="m-top"></div>' + h + '<div class="m-sentinel" id="m-bot"></div>';
      lo = Math.max(1, p - 1); hi = Math.min(MUSHAF_TOTAL, p + 1);
      if (pageIO) pageIO.disconnect();
      $$('.m-page', box).forEach(watchPage);
      if (edgeIO){ edgeIO.disconnect(); edgeIO.observe($('#m-bot')); edgeIO.observe($('#m-top')); }
      el = pageEl(p);
    }
    if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY));
    cur = p; header(); scheduleHd();
  }

  $('#mq-next').onclick = function(){ goTo(cur + 1); };
  $('#mq-prev').onclick = function(){ goTo(cur - 1); };
  $('#mq-back').onclick = function(){ location.hash = '#/home'; };
  $('#mq-pos').onclick = function(){
    openSheet('<h3>انتقل إلى صفحة</h3><div class="sheet-body">' +
      '<div style="display:flex;gap:8px;align-items:center;">' +
      '<input id="mpg" type="number" inputmode="numeric" min="1" max="' + MUSHAF_TOTAL + '" placeholder="١ - ' + MUSHAF_TOTAL + '" ' +
      'style="flex:1;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-family:Tajawal;font-size:16px;text-align:center">' +
      '<button class="btn small" id="mpg-go">انتقال</button></div></div>');
    $('#mpg-go').onclick = function(){
      var p = parseInt($('#mpg').value, 10);
      closeSheet();
      if (p >= 1 && p <= MUSHAF_TOTAL) goTo(p);
      else toast('رقم صفحة غير صحيح');
    };
  };
  $('#mq-index').onclick = function(){
    quranData().then(function(d){
      openSheet('<h3>فهرس السور</h3><div class="sheet-body" style="max-height:60vh;overflow:auto;">' +
        '<div class="card flat" style="margin:0;">' + d.surahs.map(function(s){
          return '<div class="row" data-goto="' + s.n + '"><span class="num">' + s.n + '</span>' +
            '<div class="grow"><div class="t">سورة ' + esc(s.name) + '</div>' +
            '<div class="s">صفحة ' + (m.surahPages[s.n - 1] || 1) + '</div></div></div>';
        }).join('') + '</div></div>');
      $$('#sheet [data-goto]').forEach(function(r){
        r.onclick = function(){
          var n = parseInt(r.dataset.goto, 10);
          closeSheet(); goTo(m.surahPages[n - 1] || 1);
        };
      });
    });
  };

  /* نقرة واحدة على الصفحة تُظهر/تُخفي الواجهة */
  var t0 = 0, x0 = 0, y0 = 0;
  box.addEventListener('pointerdown', function(e){ t0 = Date.now(); x0 = e.clientX; y0 = e.clientY; });
  box.addEventListener('pointerup', function(e){
    if (!t0) return;
    var dt = Date.now() - t0, dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
    t0 = 0;
    if (dt < 350 && dx < 12 && dy < 12) document.body.classList.toggle('chrome-on');
  });

  if (window.visualViewport){
    window.visualViewport.addEventListener('resize', onZoom);
    window.visualViewport.addEventListener('scroll', onZoom);
  }

  window.__mushafCleanup = function(){
    disposed = true;
    clearTimeout(hdTimer);
    if (pageIO) pageIO.disconnect();
    if (edgeIO) edgeIO.disconnect();
    if (window.visualViewport){
      window.visualViewport.removeEventListener('resize', onZoom);
      window.visualViewport.removeEventListener('scroll', onZoom);
    }
    window.removeEventListener('scroll', onScrollDir);
  };

  var firstEl = pageEl(start);
  var autoPosUntil = Date.now() + 1600;
  function positionToStart(){
    if (disposed || !firstEl || !document.body.contains(firstEl)) return;
    if (Date.now() > autoPosUntil) return;
    window.scrollTo(0, Math.max(0, firstEl.getBoundingClientRect().top + window.scrollY));
  }
  positionToStart();
  requestAnimationFrame(positionToStart);
  setTimeout(positionToStart, 120);
  setTimeout(positionToStart, 400);
  setTimeout(positionToStart, 900);
  window.addEventListener('load', positionToStart, { once: true });
  ['wheel', 'touchstart', 'pointerdown'].forEach(function(ev){
    window.addEventListener(ev, function(){ autoPosUntil = 0; }, { once: true, passive: true });
  });
  var startImg = firstEl && firstEl.querySelector('.m-img');
  if (startImg && !startImg.complete) startImg.addEventListener('load', positionToStart, { once: true });
  scheduleHd();
}

/* ---------- بطاقة الآية: تفسير، ترجمة، نسخ، مشاركة، استماع ---------- */
function openAyahSheet(n, a, riwaya){
  var isW = riwaya === 'warsh';
  (isW ? warshData : quranData)().then(function(d){
    var s = d.surahs[n - 1]; if (!s) return;
    var start = d.surahs.slice(0, n - 1).reduce(function(x, y){ return x + y.ayahs.length; }, 0);
    var txt = s.ayahs[a - 1] || '';
    openSheet(
      '<h3>سورة ' + esc(s.name) + ' · الآية ' + a + '</h3>' +
      '<div class="sheet-body" style="font-size:18px;line-height:2;margin-bottom:12px;">' + esc(txt) + '</div>' +
      '<button class="sheet-act" data-x="play">' + ICONS.play + ' استماع' + (isW ? ' (ورش — القزابري)' : ' (العفاسي)') + '</button>' +
      '<button class="sheet-act" data-x="tafsir">' + ICONS.tafsir + ' التفسير الميسر</button>' +
      '<button class="sheet-act" data-x="trans">' + ICONS.tafsir + ' الترجمة (فرنسية / إنجليزية)</button>' +
      '<button class="sheet-act" data-x="copy">' + ICONS.copy + ' نسخ الآية</button>' +
      '<button class="sheet-act" data-x="share">' + ICONS.share + ' مشاركة</button>' +
      '<button class="sheet-act" data-x="img">' + ICONS.share + ' مشاركة كصورة</button>' +
      '<button class="sheet-act" data-x="bm">' + ICONS.bookmark + ' حفظ علامة قراءة هنا</button>'
    );
    $$('#sheet [data-x]').forEach(function(b){
      b.onclick = function(){
        var x = b.dataset.x;
        var full = txt + ' ﴿' + a + '﴾ سورة ' + s.name;
        if (x === 'play'){
          if (isW) Player.playSurah('kazabri', n, 'سورة ' + s.name);
          else Player.playAyah(start + a, 'سورة ' + s.name + ' · الآية ' + a);
          closeSheet();
        }
        else if (x === 'copy'){ navigator.clipboard.writeText(full).then(function(){ toast('نُسخت الآية'); }); closeSheet(); }
        else if (x === 'share'){
          if (navigator.share) navigator.share({ text: full }).catch(function(){});
          else navigator.clipboard.writeText(full).then(function(){ toast('نُسخت الآية للمشاركة'); });
          closeSheet();
        }
        else if (x === 'img'){ closeSheet(); shareAyahImage(txt, 'سورة ' + s.name + ' · الآية ' + a); }
        else if (x === 'bm'){ store.set('bookmark', { s: n, a: a }); toast('حُفظت العلامة'); closeSheet(); }
        else if (x === 'trans'){
          openSheet('<h3>الترجمة</h3><div class="sheet-body">جارٍ التحميل…</div>');
          translationFor(n, a).then(function(h){
            var bb = $('#sheet .sheet-body'); if (!bb) return;
            bb.innerHTML = '<div style="color:var(--gold2);margin-bottom:14px;">' + esc(txt) + '</div>' + h;
          }).catch(function(){
            var bb = $('#sheet .sheet-body'); if (bb) bb.innerHTML = 'تعذر تحميل الترجمة. تحقق من الاتصال بالإنترنت.';
          });
        }
        else if (x === 'tafsir'){
          openSheet('<h3>التفسير الميسر</h3><div class="sheet-body">جارٍ التحميل…</div>');
          loadJSON('data/tafsir-muyassar.json').then(function(tf){
            var t = tf[String(n)] && tf[String(n)][String(a)];
            var bb = $('#sheet .sheet-body'); if (!bb) return;
            bb.innerHTML = '<div style="color:var(--gold2);margin-bottom:12px;">' + esc(txt) + '</div>' +
              esc(t || 'لا يوجد تفسير لهذه الآية.');
          });
        }
      };
    });
  });
}

/* ---------- مشاركة الآية كصورة ---------- */
function shareAyahImage(text, ref){
  var W = 1080, H = 1350;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var x = cv.getContext('2d');
  function draw(){
    x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#a9862a'; x.lineWidth = 10; x.strokeRect(46, 46, W - 92, H - 92);
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#22304a';
    x.font = '700 46px Amiri, serif';
    var words = String(text).split(' '), lines = [], line = '';
    for (var i = 0; i < words.length; i++){
      var t = line ? line + ' ' + words[i] : words[i];
      if (x.measureText(t).width > W - 220 && line){ lines.push(line); line = words[i]; } else line = t;
    }
    if (line) lines.push(line);
    var lh = 82, top = H/2 - (lines.length - 1) * lh / 2 - 40;
    x.font = '700 46px Amiri, serif';
    lines.forEach(function(l, i){ x.fillText(l, W/2, top + i*lh); });
    x.fillStyle = '#a9862a'; x.font = '600 34px Tajawal, sans-serif';
    x.fillText(ref || '', W/2, top + lines.length*lh + 30);
    x.fillStyle = '#6b7688'; x.font = '600 30px Tajawal, sans-serif';
    x.fillText('صَلَوَات — رفيقك اليومي', W/2, H - 110);
    cv.toBlob(function(blob){
      if (!blob){ toast('تعذر إنشاء الصورة'); return; }
      var file = new File([blob], 'ayah.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })){
        navigator.share({ files: [file], text: ref }).catch(function(){});
      } else {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'ayah.png';
        document.body.appendChild(a); a.click(); a.remove();
        toast('حُفظت الصورة');
      }
    }, 'image/png');
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw).catch(draw); else draw();
}


/* ---------- الترجمة (تُجلب مرة واحدة لكل سورة وتُخزَّن) ---------- */
var TRANS_EDITIONS = [
  { id: 'fr.hamidullah', label: 'الفرنسية — Hamidullah', dir: 'ltr' },
  { id: 'en.sahih', label: 'الإنجليزية — Saheeh International', dir: 'ltr' }
];
function translationFor(n, a){
  return Promise.all(TRANS_EDITIONS.map(function(ed){
    var key = 'tr_' + ed.id + '_' + n, cached = store.get(key, null);
    if (cached) return Promise.resolve({ ed: ed, txt: cached[a - 1] || '' });
    return fetch('https://api.alquran.cloud/v1/surah/' + n + '/' + ed.id)
      .then(function(r){ return r.json(); })
      .then(function(j){
        var arr = (j.data && j.data.ayahs || []).map(function(x){ return x.text; });
        try { store.set(key, arr); } catch (e) {}
        return { ed: ed, txt: arr[a - 1] || '' };
      })
      .catch(function(){ return { ed: ed, txt: '' }; });
  })).then(function(list){
    return list.map(function(o){
      return '<div style="font-size:12px;color:var(--gold);font-weight:700;margin-bottom:6px;">' + o.ed.label + '</div>' +
             '<div dir="' + o.ed.dir + '" style="margin-bottom:18px;line-height:1.8;font-size:15px;">' +
             esc(o.txt || '—') + '</div>';
    }).join('');
  });
}
