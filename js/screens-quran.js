/* ===== صلوات — شاشتا القرآن والرئيسية ===== */

var AYAH_DAY = [
  {t:'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', r:'سورة الرعد · الآية ٢٨'},
  {t:'وَمَنْ يَتَّقِ اللَّهَ يَجْعَلْ لَهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ', r:'سورة الطلاق · ٢-٣'},
  {t:'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا إِنَّ مَعَ الْعُسْرِ يُسْرًا', r:'سورة الشرح · ٥-٦'},
  {t:'وَقُلْ رَبِّ زِدْنِي عِلْمًا', r:'سورة طه · الآية ١١٤'},
  {t:'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ', r:'سورة البقرة · الآية ١٥٣'},
  {t:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', r:'سورة البقرة · الآية ٢٠١'},
  {t:'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ', r:'سورة البقرة · الآية ١٨٦'},
  {t:'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', r:'سورة البقرة · الآية ٢٨٦'},
  {t:'وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَرِيدِ', r:'سورة ق · الآية ١٦'},
  {t:'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَى أَنْفُسِهِمْ لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ', r:'سورة الزمر · الآية ٥٣'},
  {t:'وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ', r:'سورة الفرقان · الآية ٥٨'},
  {t:'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُمْ بِغَيْرِ حِسَابٍ', r:'سورة الزمر · الآية ١٠'},
  {t:'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ', r:'سورة البقرة · الآية ١٥٢'},
  {t:'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ', r:'سورة هود · الآية ٨٨'},
  {t:'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', r:'سورة طه · ٢٥-٢٦'}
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
    '<div class="card"><div class="daily">﴿ ' + ay.t + ' ﴾</div><div class="daily-src">' + ay.r + '</div></div>' +
    '<div class="card tap" id="hadith-day"><div style="font-size:12px;color:var(--gold);margin-bottom:8px;font-weight:700;">حديث اليوم</div><div class="htext" style="font-size:16px;" id="hadith-day-t">…</div></div>' +
    '<div class="qgrid" style="margin-top:14px;">' +
      qtile('quran','المصحف','#/quran') + qtile('audio','الاستماع','#/audio') + qtile('beads','المسبحة','#/tasbih') +
      qtile('compass','القبلة','#/qibla') + qtile('moon','الأذكار','#/adhkar') + qtile('dua','الأدعية','#/duas') +
      qtile('story','قصص الأنبياء','#/stories') + qtile('khatma','الختمة','#/khatma') + qtile('log','سجل الصلوات','#/prayerlog') +
    '</div>';

  $('#city-chip').onclick = cityPicker;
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

/* ---------- القرآن ---------- */
var _quran = {hafs:null, warsh:null};
function quranData(){
  var rw = store.get('riwaya','hafs');
  if (_quran[rw]) return Promise.resolve(_quran[rw]);
  return loadJSON('data/quran-' + rw + '.json').then(function(d){ _quran[rw]=d; window.SURAH_NAMES=[]; d.surahs.forEach(function(s){window.SURAH_NAMES[s.n]='سورة '+s.name;}); return d; });
}

function renderQuran(){
  var v = $('#view');
  var rw = store.get('riwaya','hafs');
  v.innerHTML =
    '<div class="screen-head"><h1>المصحف الشريف</h1><p>القراءة والتدبر مع حفظ آخر موضع</p></div>' +
    '<div class="chips">' +
      '<span class="chip'+(rw==='hafs'?' on':'')+'" data-rw="hafs">رواية حفص</span>' +
      '<span class="chip'+(rw==='warsh'?' on':'')+'" data-rw="warsh">رواية ورش (المغرب)</span>' +
    '</div>' +
    '<div id="bm-slot"></div>' +
    '<div class="search">'+ICONS.search+'<input id="sq" type="text" placeholder="ابحث عن سورة…"></div>' +
    '<div id="surah-list"><div class="empty-note">جارٍ تحميل المصحف…</div></div>';

  $$('#view [data-rw]').forEach(function(c){
    c.onclick = function(){ store.set('riwaya', c.dataset.rw); renderQuran(); };
  });

  quranData().then(function(d){
    var lpg = store.get('mushafPage', 1) || 1;
    var lsn = store.get('mushafSurah', 0) || 0;
    var ltxt = 'صفحة ' + lpg + (lsn ? ' · سورة ' + esc(d.surahs[lsn-1].name) : '');
    $('#bm-slot').innerHTML = '<div class="card tap" onclick="location.hash=\'#/quran/p/'+lpg+'\'">' +
      '<div style="display:flex;align-items:center;gap:10px;"><span style="color:var(--gold)">'+ICONS.bookmark+'</span>' +
      '<div><b>متابعة القراءة</b><div class="muted" style="font-size:12.5px;margin-top:2px;">'+ltxt+'</div></div></div></div>';
    var list = $('#surah-list');
    function draw(filter){
      list.innerHTML = '<div class="card flat">' + d.surahs.filter(function(s){
        return !filter || arNorm(s.name).indexOf(arNorm(filter))>-1 || String(s.n)===filter.trim();
      }).map(function(s){
        return '<div class="row" onclick="location.hash=\'#/quran/'+s.n+'\'">' +
          '<span class="num">'+s.n+'</span>' +
          '<div class="grow"><div class="t">سورة '+esc(s.name)+'</div><div class="s">'+s.type+' · '+s.ayahs.length+' آية</div></div>' +
          '<span class="chev">'+ICONS.chev+'</span></div>';
      }).join('') + '</div>';
    }
    draw('');
    $('#sq').oninput = function(){ draw(this.value); };
  }).catch(function(){ $('#surah-list').innerHTML = '<div class="empty-note">تعذر التحميل. افتح التطبيق مرة واحدة بالإنترنت ليُحفظ المصحف.</div>'; });
}

/* ---------- المصحف: صفحات مصحف المدينة النبوية (٦٠٤ صفحة) ---------- */
var MUSHAF_TOTAL = 604;
var MUSHAF_CDN = 'https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@main/kfgqpc/hafs-wasat/';
var mushafMapCache = null;

function mushafMapData(){
  if (!mushafMapCache) mushafMapCache = loadJSON('data/mushaf.json');
  return mushafMapCache;
}
function mushafUrl(p){ return MUSHAF_CDN + p + '.jpg'; }

function mushafPageHtml(p){
  if (p < 1 || p > MUSHAF_TOTAL) return '';
  return '<div class="m-page" data-p="' + p + '">' +
    '<img src="' + mushafUrl(p) + '" alt="صفحة ' + p + '" loading="lazy" decoding="async">' +
    '<span class="m-num">' + p + '</span></div>';
}

function renderQuranReader(n, page){
  var v = $('#view');
  n = parseInt(n, 10) || 0;
  page = parseInt(page, 10) || 0;

  if (store.get('riwaya', 'hafs') === 'warsh'){
    v.innerHTML = '<div class="card flat" style="font-size:12.5px;color:var(--muted);line-height:1.9">' +
      'صفحات مصحف المدينة متوفرة برواية حفص. اختر «رواية حفص» أعلاه لعرض المصحف صفحةً صفحة.</div>';
    renderQuranText(n || 1);
    return;
  }

  v.innerHTML = '<div class="empty-note">جارٍ تحميل المصحف…</div>';
  mushafMapData().then(function(m){
    var start = page >= 1 ? Math.min(page, MUSHAF_TOTAL)
      : (n >= 1 && n <= 114 ? m.surahPages[n - 1] : (store.get('mushafPage', 1) || 1));
    drawMushaf(m, start);
  }).catch(function(){
    v.innerHTML = '<div class="empty-note">تعذر تحميل المصحف. تأكد من الاتصال بالإنترنت مرة واحدة.</div>';
  });
}

function drawMushaf(m, start){
  var v = $('#view');
  var lo = Math.max(1, start - 1), hi = Math.min(MUSHAF_TOTAL, start + 1);
  var html = '';
  for (var p = lo; p <= hi; p++) html += mushafPageHtml(p);

  v.innerHTML =
    '<div class="mushaf-head">' +
      '<span class="chev" id="mq-back">' + ICONS.back + '</span>' +
      '<div class="grow" style="min-width:0">' +
        '<div class="mh-name" id="mq-name">المصحف</div>' +
        '<div class="mh-sub" id="mq-sub">صفحة ' + start + ' من ' + MUSHAF_TOTAL + '</div>' +
      '</div>' +
      '<button class="btn ghost small" id="mq-text">الآيات</button>' +
    '</div>' +
    '<div class="mushaf" id="mushaf">' + html + '</div>' +
    '<div class="mushaf-bar">' +
      '<button class="mbtn" id="mq-next">التالية ›</button>' +
      '<button class="mpos" id="mq-pos">' + start + ' / ' + MUSHAF_TOTAL + '</button>' +
      '<button class="mbtn" id="mq-prev">‹ السابقة</button>' +
    '</div>';

  var box = $('#mushaf');
  var cur = start;
  var names = null;

  function header(){
    $('#mq-sub').textContent = 'صفحة ' + cur + ' من ' + MUSHAF_TOTAL;
    $('#mq-pos').textContent = cur + ' / ' + MUSHAF_TOTAL;
    store.set('mushafPage', cur);
    if (names){
      var sn = m.pageSurah[cur - 1] || 1;
      var st = m.startPage && m.startPage[cur - 1];
      if (st) sn = st;
      $('#mq-name').textContent = 'سورة ' + names[sn - 1];
      store.set('mushafSurah', sn);
    }
  }
  header();
  quranData().then(function(d){ names = d.surahs.map(function(s){ return s.name; }); header(); }).catch(function(){});

  function goTo(p){
    p = Math.max(1, Math.min(MUSHAF_TOTAL, p));
    var el = $('.m-page[data-p="' + p + '"]', box);
    if (!el){
      var h = '';
      for (var q = Math.max(1, p - 1); q <= Math.min(MUSHAF_TOTAL, p + 1); q++) h += mushafPageHtml(q);
      box.innerHTML = h;
      lo = Math.max(1, p - 1); hi = Math.min(MUSHAF_TOTAL, p + 1);
      el = $('.m-page[data-p="' + p + '"]', box);
    }
    if (el){
      var y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo(0, Math.max(0, y));
    }
    cur = p; header();
  }

  function onScroll(){
    if (!document.body.contains(box)) { window.removeEventListener('scroll', onScroll); return; }
    var pages = $$('.m-page', box);
    var best = cur, bestD = 1e9;
    var vh = window.innerHeight;
    pages.forEach(function(el){
      var r = el.getBoundingClientRect();
      var d = Math.abs(r.top - 90);
      if (r.bottom < 0 || r.top > vh) d = 1e9;
      if (d < bestD){ bestD = d; best = parseInt(el.dataset.p, 10); }
    });
    if (best !== cur){ cur = best; header(); }
    var docH = document.documentElement.scrollHeight;
    if (window.scrollY + vh > docH - 900 && hi < MUSHAF_TOTAL){
      box.insertAdjacentHTML('beforeend', mushafPageHtml(hi + 1)); hi++;
    }
    if (window.scrollY < 900 && lo > 1){
      var h0 = document.documentElement.scrollHeight;
      box.insertAdjacentHTML('afterbegin', mushafPageHtml(lo - 1)); lo--;
      window.scrollBy(0, document.documentElement.scrollHeight - h0);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  $('#mq-next').onclick = function(){ goTo(cur + 1); };
  $('#mq-prev').onclick = function(){ goTo(cur - 1); };
  $('#mq-back').onclick = function(){ location.hash = '#/quran'; };
  $('#mq-text').onclick = function(){ location.hash = '#/quran-text/' + (m.pageSurah[cur - 1] || 1); };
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

  var firstEl = $('.m-page[data-p="' + start + '"]', box);
  if (firstEl){
    var y0 = firstEl.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo(0, Math.max(0, y0));
  }
}

/* ---------- عرض الآيات (نص السورة) ---------- */
function renderQuranText(n){
  n = parseInt(n, 10) || 1;
  var v = $('#view');
  v.innerHTML = '<div class="empty-note">جارٍ التحميل…</div>';
  quranData().then(function(d){
    var s = d.surahs[n - 1];
    if (!s){ v.innerHTML = '<div class="empty-note">سورة غير موجودة</div>'; return; }
    var start = d.surahs.slice(0, n - 1).reduce(function(a, x){ return a + x.ayahs.length; }, 0);
    var html = '<div class="row" style="border:none;padding:4px 0;">' +
      '<span class="chev" id="qt-back" style="cursor:pointer;color:var(--gold)">' + ICONS.back + '</span>' +
      '<div class="grow center"><div class="surah-head" style="padding:0;"><div class="ar">سورة ' + esc(s.name) + '</div>' +
      '<div class="meta">' + s.type + ' · ' + s.ayahs.length + ' آية</div></div></div><span style="width:24px;"></span></div>';
    if (n !== 9) html += '<div class="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
    html += '<div class="card"><div class="ayah-wrap">' + s.ayahs.map(function(t, i){
      return '<span class="ayah" data-a="' + (i + 1) + '">' + t + ' <span class="an">' + (i + 1) + '</span></span>';
    }).join(' ') + '</div></div>';
    html += '<div class="btnrow" style="justify-content:center;">' +
      (n > 1 ? '<button class="btn ghost small" onclick="location.hash=\'#/quran-text/' + (n - 1) + '\'">السورة السابقة</button>' : '') +
      (n < 114 ? '<button class="btn ghost small" onclick="location.hash=\'#/quran-text/' + (n + 1) + '\'">السورة التالية</button>' : '') +
      '</div>';
    v.innerHTML = html;
    $('#qt-back').onclick = function(){ location.hash = '#/quran/' + n; };
    $$('.ayah', v).forEach(function(el){
      el.onclick = function(){
        var a = parseInt(el.dataset.a, 10);
        openSheet(
          '<h3>سورة ' + esc(s.name) + ' · الآية ' + a + '</h3>' +
          '<button class="sheet-act" data-x="play">' + ICONS.play + ' استماع (العفاسي)</button>' +
          '<button class="sheet-act" data-x="tafsir">' + ICONS.tafsir + ' التفسير الميسر</button>' +
          '<button class="sheet-act" data-x="copy">' + ICONS.copy + ' نسخ الآية</button>' +
          '<button class="sheet-act" data-x="share">' + ICONS.share + ' مشاركة</button>' +
          '<button class="sheet-act" data-x="bm">' + ICONS.bookmark + ' حفظ علامة قراءة هنا</button>'
        );
        $$('#sheet [data-x]').forEach(function(b){
          b.onclick = function(){
            var x = b.dataset.x;
            var txt = s.ayahs[a - 1] + ' ﴿' + a + '﴾ سورة ' + s.name;
            if (x === 'play'){ Player.playAyah(start + a, 'سورة ' + s.name + ' · الآية ' + a); closeSheet(); }
            else if (x === 'copy'){ navigator.clipboard.writeText(txt).then(function(){ toast('نُسخت الآية'); }); closeSheet(); }
            else if (x === 'share'){
              if (navigator.share) navigator.share({ text: txt }).catch(function(){});
              else navigator.clipboard.writeText(txt).then(function(){ toast('نُسخت الآية للمشاركة'); });
              closeSheet();
            }
            else if (x === 'bm'){ store.set('bookmark', { s: n, a: a }); toast('حُفظت العلامة'); closeSheet(); }
            else if (x === 'tafsir'){
              openSheet('<h3>التفسير الميسر</h3><div class="sheet-body">جارٍ التحميل…</div>');
              loadJSON('data/tafsir-muyassar.json').then(function(tf){
                var t = tf[String(n)] && tf[String(n)][String(a)];
                $('#sheet .sheet-body').innerHTML =
                  '<div style="color:var(--gold2);margin-bottom:12px;">' + esc(s.ayahs[a - 1]) + '</div>' +
                  esc(t || 'لا يوجد تفسير لهذه الآية.');
              });
            }
          };
        });
      };
    });
  });
}
