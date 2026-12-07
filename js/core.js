/* ===== صلوات — النواة: أدوات، تخزين، أيقونات، مشغل ===== */
function $(s, r){ return (r||document).querySelector(s); }
function $$(s, r){ return Array.from((r||document).querySelectorAll(s)); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

var store = {
  key: 'zad.v1',
  data: null,
  load: function(){
    if (this.data) return this.data;
    try { this.data = JSON.parse(localStorage.getItem(this.key) || '{}'); }
    catch(e){ this.data = {}; }
    return this.data;
  },
  get: function(k, dflt){ var v = this.load()[k]; return v === undefined ? dflt : v; },
  set: function(k, v){ this.load()[k] = v; try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch(e){} }
};

var ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/></svg>',
  quran: '<svg viewBox="0 0 24 24"><path d="M12 5c-2-1.5-5-2-8-2v16c3 0 6 .5 8 2 2-1.5 5-2 8-2V3c-3 0-6 .5-8 2z"/><path d="M12 5v16"/></svg>',
  audio: '<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/></svg>',
  hadith: '<svg viewBox="0 0 24 24"><path d="M6 3h9a3 3 0 0 1 3 3v13a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2z"/><path d="M6 3a2 2 0 0 0-2 2v13"/><path d="M9 8h6M9 12h6"/></svg>',
  more: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3H9.8L9.4 5.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4.4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/></svg>',
  compass: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  beads: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4" r="2"/><circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="4.5" cy="12.5" r="2"/><circle cx="19.5" cy="12.5" r="2"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><circle cx="12" cy="20" r="2"/></svg>',
  khatma: '<svg viewBox="0 0 24 24"><path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z"/><path d="M9 12l2 2 4-4"/></svg>',
  dua: '<svg viewBox="0 0 24 24"><path d="M7 11V6a5 5 0 0 1 10 0v5"/><path d="M5 11h14v3a7 7 0 0 1-14 0z"/></svg>',
  story: '<svg viewBox="0 0 24 24"><path d="M4 19V6a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v12"/><path d="M4 19a2 2 0 0 0 2 2h13"/><path d="M8 9h8M8 13h5"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M6 5v14l9-7z"/><rect x="16" y="5" width="2.5" height="14"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M18 5v14l-9-7z"/><rect x="5.5" y="5" width="2.5" height="14"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="m8.2 10.8 6.6-3.6M8.2 13.2l6.6 3.6"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  tafsir: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  log: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>'
};
function ico(name){ return '<span class="nav-ico">' + (ICONS[name]||'') + '</span>'; }

function toast(msg){
  var t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.add('hidden'); }, 2200);
}

function openSheet(html){
  $('#sheet').innerHTML = html; $('#sheet').classList.remove('hidden');
  $('#sheet-backdrop').classList.remove('hidden');
}
function closeSheet(){
  $('#sheet').classList.add('hidden'); $('#sheet-backdrop').classList.add('hidden');
}
document.addEventListener('click', function(e){
  if (e.target.id === 'sheet-backdrop') closeSheet();
});

/* ===== تحميل البيانات ===== */
var _cache = {};
function loadJSON(path){
  if (_cache[path]) return _cache[path];
  _cache[path] = fetch(path).then(function(r){
    if (!r.ok) throw new Error('fetch ' + path);
    return r.json();
  });
  return _cache[path];
}

/* ===== أرقام ووقت ===== */
function fmtTime(dt){
  var h = dt.getHours(), m = dt.getMinutes();
  var h12 = h % 12 || 12;
  var ap = h < 12 ? 'ص' : 'م';
  return { t: h12 + ':' + String(m).padStart(2,'0'), ap: ap };
}
/* تنسيق وقت بتوقيت المدينة (وليس توقيت المتصفح) */
function fmtTimeTZ(dt, tzName){
  try {
    var dtf = new Intl.DateTimeFormat('ar-u-nu-latn', {timeZone: tzName || ZAD_TZ, hour:'numeric', minute:'2-digit', hour12:true});
    var p = {h:'', m:'', ap:''};
    dtf.formatToParts(dt).forEach(function(x){
      if (x.type === 'hour') p.h = x.value;
      else if (x.type === 'minute') p.m = x.value;
      else if (x.type === 'dayPeriod') p.ap = x.value;
    });
    return { t: p.h + ':' + p.m, ap: p.ap };
  } catch(e){ return fmtTime(dt); }
}
function pad2(n){ return String(n).padStart(2,'0'); }

/* ===== تطبيع عربي للبحث ===== */
function arNorm(s){
  return String(s||'')
    .replace(/[ً-ْٰـ]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[ئؤ]/g,'ء')
    .replace(/\s+/g,' ').trim();
}

/* ===== التاريخ الهجري ===== */
function hijriStr(date){
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {timeZone: ZAD_TZ, day:'numeric', month:'long', year:'numeric'}).format(date);
  } catch(e){ return ''; }
}
function gregStr(date){
  try {
    return new Intl.DateTimeFormat('ar-MA', {timeZone: ZAD_TZ, weekday:'long', day:'numeric', month:'long'}).format(date);
  } catch(e){ return ''; }
}

/* ===== الموقع والمواقيت ===== */
function getCity(){
  var c = store.get('city', {id:'marrakech', name:'مراكش', lat:31.6295, lng:-7.9811});
  return c;
}
/* أقرب مدينة من القائمة إلى إحداثيات معيّنة (هافرسين) */
function nearestCity(lat, lng){
  var best = null, bd = 1e9;
  ZAD_CITIES.forEach(function(c){
    if (c.lat === undefined) return;
    var dLat = (c.lat - lat) * Math.PI / 180, dLng = (c.lng - lng) * Math.PI / 180;
    var a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat * Math.PI / 180) * Math.cos(c.lat * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
    var d = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (d < bd){ bd = d; best = c; }
  });
  return best;
}
/* تحديد المدينة تلقائيًا من موقع الهاتف: المواقيت تُحسب من إحداثيات GPS الدقيقة،
   ويُعرض اسم أقرب مدينة من القائمة؛ عند الرفض تبقى الافتراضية والاختيار اليدوي متاح */
function autoLocate(done){
  if (!navigator.geolocation){ store.set('city_chosen', true); if (done) done(false); return; }
  navigator.geolocation.getCurrentPosition(function(pos){
    var lat = pos.coords.latitude, lng = pos.coords.longitude;
    var c = nearestCity(lat, lng);
    store.set('city', { id: 'auto', name: c ? c.name : 'موقعي الحالي', lat: lat, lng: lng });
    store.set('city_chosen', true);
    if (done) done(true);
  }, function(){
    store.set('city_chosen', true);
    if (done) done(false);
  }, {timeout: 8000});
}
function getMethod(){ return store.get('method', 'morocco'); }
function todayTimes(){
  var c = getCity();
  return PrayTime.dayTimes(new Date(), c.lat, c.lng, getMethod());
}
function nextPrayer(times){
  var now = new Date();
  for (var i=0;i<ZAD_PRAYERS.length;i++){
    var p = ZAD_PRAYERS[i];
    if (times[p.k] > now) return {k:p.k, n:p.n, at:times[p.k]};
  }
  var c = getCity();
  var tm = new Date(Date.now() + 86400000);
  var t2 = PrayTime.dayTimes(tm, c.lat, c.lng, getMethod());
  return {k:'fajr', n:'الفجر', at:t2.fajr, tomorrow:true};
}

/* ===== المشغل الصوتي ===== */
var RECITERS = [
  {id:'alafasy', name:'مشاري العفاسي', riwaya:'حفص عن عاصم', base:'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/', all:true},
  {id:'abdulbasit', name:'عبد الباسط عبد الصمد', riwaya:'حفص عن عاصم', base:'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/', all:true},
  {id:'minshawi', name:'محمد صديق المنشاوي', riwaya:'حفص عن عاصم', base:'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/', all:true},
  {id:'husary', name:'محمود خليل الحصري', riwaya:'حفص عن عاصم', base:'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/', all:true},
  {id:'kazabri', name:'عمر القزابري', riwaya:'ورش عن نافع — مغربي', base:'https://cdn.mp3quran.net/audio/omar-kazabri/r1/', all:true},
  {id:'souilass', name:'يونس اسويلص', riwaya:'ورش عن نافع — مغربي', base:'https://cdn.mp3quran.net/audio/younes-souilass/r1/', all:false,
   surahs:[1,2,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,45,46,47,48,50,51,52,53,54,56,57,67,71,73,76,77,78,79,80,81,82,86,89,90,91,93,95,97,112]}
];
RECITERS.push(
  {id:'muaiqly', name:'ماهر المعيقلي', riwaya:'حفص عن عاصم', base:'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/', all:true},
  {id:'kouchi', name:'العيون الكوشي', riwaya:'ورش عن نافع — مغربي', base:'https://cdn.mp3quran.net/audio/laayoun-kouchi/r1/', all:true},
  {id:'jabery', name:'محمد الجابري الحياني', riwaya:'ورش عن نافع — مغربي', base:'https://archive.org/download/MohamedAljaberyAlhiani/', arch:true, all:true}
);
function reciterHas(r, n){ return r.all || r.surahs.indexOf(n) > -1; }
function surahUrl(r, n){ return r.arch ? r.base + 'sura_' + n + '_64kb.mp3' : r.base + String(n).padStart(3,'0') + '.mp3'; }

var Player = {
  audio: new Audio(),
  queue: null,
  playSurah: function(reciterId, surahN, surahName){
    var r = RECITERS.find(function(x){return x.id===reciterId;});
    if (!r) return;
    this.queue = {reciter: r, n: surahN, name: surahName};
    this.audio.src = surahUrl(r, surahN);
    this.audio.play().catch(function(){ toast('تعذر التشغيل — تحقق من الإنترنت'); });
    this.render();
  },
  playAyah: function(globalN, label){
    this.queue = {ayah: true, name: label};
    this.audio.src = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + globalN + '.mp3';
    this.audio.play().catch(function(){ toast('تعذر التشغيل — تحقق من الإنترنت'); });
    this.render();
  },
  step: function(dir){
    var q = this.queue;
    if (!q || q.ayah) return;
    var n = q.n + dir;
    if (n < 1 || n > 114) return;
    while (n >= 1 && n <= 114 && !reciterHas(q.reciter, n)) n += dir;
    if (n < 1 || n > 114) return;
    this.playSurah(q.reciter.id, n, (window.SURAH_NAMES||[])[n] || ('سورة ' + n));
  },
  toggle: function(){
    if (this.audio.paused) this.audio.play(); else this.audio.pause();
    this.render();
  },
  stop: function(){ this.audio.pause(); this.audio.removeAttribute('src'); this.queue = null; this.render(); },
  render: function(){
    var p = $('#player');
    if (!this.queue){ p.classList.add('hidden'); return; }
    p.classList.remove('hidden');
    var playing = !this.audio.paused;
    p.innerHTML =
      '<div class="pi"><b>' + esc(this.queue.name) + '</b>' +
      '<small>' + (this.queue.ayah ? 'مشاري العفاسي — آية' : esc(this.queue.reciter.name) + ' · ' + esc(this.queue.reciter.riwaya)) + '</small></div>' +
      '<div class="pbtns">' +
      (this.queue.ayah ? '' :
        '<button class="pbtn" data-p="prev">' + ICONS.prev + '</button>') +
      '<button class="pbtn main" data-p="toggle">' + (playing ? ICONS.pause : ICONS.play) + '</button>' +
      (this.queue.ayah ? '' : '<button class="pbtn" data-p="next">' + ICONS.next + '</button>') +
      '<button class="pbtn" data-p="stop">✕</button>' +
      '</div>';
    $$('#player .pbtn').forEach(function(b){
      b.onclick = function(){
        var a = b.dataset.p;
        if (a==='toggle') Player.toggle();
        else if (a==='next') Player.step(1);
        else if (a==='prev') Player.step(-1);
        else Player.stop();
      };
    });
  }
};
Player.audio.addEventListener('ended', function(){ if (Player.queue && !Player.queue.ayah) Player.step(1); else Player.render(); });
Player.audio.addEventListener('play', function(){ Player.render(); });
Player.audio.addEventListener('pause', function(){ Player.render(); });
