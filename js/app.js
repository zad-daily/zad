/* ===== صلوات — الموجّه والإقلاع ===== */

function applyTheme(){
  var t = store.get('theme', 'light');
  document.body.classList.toggle('light', t === 'light');
  $('#theme-btn').innerHTML = t === 'light' ? ICONS.moon : ICONS.sun;
}

function route(){
  var h = location.hash || '#/home';
  var parts = h.replace(/^#\//, '').split('/');
  var s = parts[0] || 'home';
  $$('.nav-btn').forEach(function(b){
    var k = b.dataset.nav;
    b.classList.toggle('on', k === s || (s==='warsh' && k==='quran') || (s==='tasbih'||s==='qibla'||s==='adhkar'||s==='duas'||s==='stories'||s==='khatma'||s==='prayerlog'||s==='settings'||s==='sources') && k==='more');
  });
  clearInterval(homeTimer);
  if (qiblaHandler){ window.removeEventListener('deviceorientation', qiblaHandler); window.removeEventListener('deviceorientationabsolute', qiblaHandler); qiblaHandler = null; }
  window.scrollTo(0,0);
  document.body.classList.remove('immersive','chrome-on');
  document.documentElement.classList.remove('m-snap');
  switch (s){
    case 'home': renderHome(); break;
    case 'quran':
      if (parts[1] === 'p' && parts[2]) renderQuranReader(0, parts[2]);
      else if (parts[1]) renderQuranReader(parts[1]);
      else renderQuranReader(0);
      break;
    case 'warsh': parts[1] ? renderWarshText(parts[1]) : renderWarsh(); break;
    case 'quran-text': location.replace('#/quran'); break;
    case 'audio': renderAudio(); break;
    case 'hadith':
      if (parts[1]==='search') renderHadithSearch();
      else if (parts[1]==='favs') renderHadithFavs();
      else if (parts[1] && parts[2]==='view') renderHadithView(parts[1], parts[3]);
      else if (parts[1] && parts[2]) renderHadithChapter(parts[1], parts[2]);
      else if (parts[1]) renderHadithBook(parts[1]);
      else renderHadith();
      break;
    case 'adhkar': parts[1] ? renderAdhkarCat(parts[1]) : renderAdhkar(); break;
    case 'tasbih': renderTasbih(); break;
    case 'qibla': renderQibla(); break;
    case 'stories': parts[1] ? renderStory(parts[1]) : renderStories(); break;
    case 'duas': renderDuas(); break;
    case 'khatma': renderKhatma(); break;
    case 'prayerlog': renderPrayerLog(); break;
    case 'more': renderMore(); break;
    case 'settings': renderSettings(); break;
    case 'sources': renderSources(); break;
    default: renderHome();
  }
}

/* تنبيهات الصلاة أثناء فتح التطبيق */
var lastNotified = null;
setInterval(function(){
  if (!store.get('notif', true)) return;
  try {
    var times = todayTimes();
    var now = new Date();
    ZAD_PRAYERS.forEach(function(p){
      if (p.k === 'sunrise' || !prayerOn(p.k)) return;
      var t = times[p.k];
      var key = p.k + t.toDateString();
      if (Math.abs(now - t) < 45000 && lastNotified !== key){
        lastNotified = key;
        if (!window.ZadNative && 'Notification' in window && Notification.permission === 'granted'){
          new Notification('حان الآن وقت صلاة ' + p.n, {body: 'تقبّل الله طاعتكم', icon: 'icons/icon-192.png'});
        }
        if (!window.ZadNative && store.get('adhan_play', true)){
          var a = new Audio('assets/adhan' + store.get('adhan','6') + '.mp3');
          a.play().catch(function(){});
        }
      }
    });
  } catch(e){}
}, 30000);

window.addEventListener('hashchange', route);

document.addEventListener('DOMContentLoaded', function(){
  // ترقية لمرة واحدة (schema 2): حذف الثيم الداكن المحفوظ من النسخة القديمة ليصبح الفاتح هو الافتراضي،
  // وإعادة عرض تحديد أقرب مدينة تلقائيًا. الاختيارات اليدوية اللاحقة تُحفظ ولا تُمسّ.
  if (store.get('schema', 1) < 2){
    var d0 = store.load();
    delete d0.theme;
    delete d0.city_chosen;
    delete d0.city;
    store.set('schema', 2);
  }
  $('#theme-btn').onclick = function(){
    store.set('theme', store.get('theme','light') === 'dark' ? 'light' : 'dark');
    applyTheme();
  };
  $('#settings-btn').onclick = function(){ location.hash = '#/settings'; };
  $('#theme-btn').innerHTML = ICONS.sun; $('#settings-btn').innerHTML = ICONS.gear;
  $$('[data-ico]').forEach(function(el){ el.innerHTML = ICONS[el.dataset.ico] || ''; });
  $$('.nav-btn').forEach(function(b){ b.onclick = function(){ location.hash = '#/' + b.dataset.nav; }; });
  applyTheme();
  // أول تشغيل: اختر أقرب مدينة تلقائيًا من موقع الهاتف، مع بقاء الاختيار اليدوي متاحًا
  if (!store.get('city_chosen')){
    autoLocate(function(){ route(); });
  }
  route();
  if ('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(function(){});
    var swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if (!swReloaded){ swReloaded = true; location.reload(); }
    });
  }
});
