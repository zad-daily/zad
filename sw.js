/* صلوات — service worker: عمل كامل بدون إنترنت */
var SHELL = 'zad-shell-v27';
var DATA = 'zad-data-v7';
var MEDIA = 'zad-media-v7';
var MUSHAF = 'zad-mushaf-v1';
var MUSHAF_HD = 'zad-mushaf-hd-v1';
var OFFLINE = 'zad-offline-v1';
var DATA_FILES = ['data/quran-hafs.json','data/quran-warsh.json','data/tafsir-muyassar.json','data/hadith-bukhari.json','data/hadith-muslim.json','data/hadith-nawawi.json','data/hadith-qudsi.json'];

var SHELL_FILES = [
  './', 'index.html', 'css/style.css',
  'js/prayer.js', 'js/core.js', 'js/screens-quran.js', 'js/screens-hadith.js',
  'js/screens-tools.js', 'js/screens-more.js', 'js/app.js',
  'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'assets/adhan1.mp3', 'assets/adhan2.mp3', 'assets/adhan3.mp3', 'assets/adhan4.mp3', 'assets/adhan5.mp3', 'assets/adhan6.mp3',
  'fonts/tajawal-400.woff2', 'fonts/tajawal-500.woff2', 'fonts/tajawal-700.woff2', 'fonts/tajawal-800.woff2',
  'fonts/tajawal-400-latin.woff2', 'fonts/tajawal-500-latin.woff2', 'fonts/tajawal-700-latin.woff2', 'fonts/tajawal-800-latin.woff2',
  'fonts/amiri-400.woff2', 'fonts/amiri-700.woff2', 'fonts/amiri-400-latin.woff2', 'fonts/amiri-700-latin.woff2',
  'data/adhkar.json', 'data/duas.json', 'data/stories.json', 'data/mushaf.json'
];

self.addEventListener('install', function(e){
  // تُجلب ملفات الواجهة من الشبكة متجاوزةً ذاكرة المتصفح، حتى لا يبقى إصدار قديم بعد كل تحديث
  e.waitUntil(caches.open(SHELL).then(function(c){
      return Promise.all(SHELL_FILES.map(function(f){
        return fetch(f, { cache: 'reload' }).then(function(r){ if (r && r.ok) return c.put(f, r); }).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
    .then(function(){
      // المصحف والحديث والتفسير: تُحفظ كلها للعمل بدون إنترنت (لا يفشل التثبيت إن تعذّر أحدها)
      return caches.open(DATA).then(function(c){
        return Promise.all(DATA_FILES.map(function(f){
          return c.match(f).then(function(h){ return h || fetch(f).then(function(r){ if (r.ok) return c.put(f, r); }); }).catch(function(){});
        }));
      });
    }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return [SHELL,DATA,MEDIA,OFFLINE,MUSHAF,MUSHAF_HD].indexOf(k)===-1; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
     // بعد تحديث نسخة الموقع: أعد تحميل أي نافذة مفتوحة حتى تنتقل إلى القارئ الجديد فورًا
     .then(function(){ return self.clients.matchAll({ type: 'window' }); })
     .then(function(cs){ cs.forEach(function(c){ try { c.navigate(c.url); } catch(e){} }); })
  );
});
self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // الصوتيات الخارجية (القرّاء): لا يعالجها الـ SW، التحميل يتم من التطبيق نفسه
  if (url.origin !== location.origin && /\.(mp3|ogg|wav)$/.test(url.pathname)) return;

  // صفحات المصحف المضمّنة في تطبيق الأندرويد: لا يتدخل الـ SW، يخدمها التطبيق من assets
  if (/\/mushaf\/[0-9]{1,3}\.webp$/.test(url.pathname)) return;
  // فتح التطبيق: من الشبكة أولًا حتى يصل أي تحديث، ومع انقطاع النت من الذاكرة
  if (e.request.mode === 'navigate'){
    e.respondWith(
      fetch(e.request).then(function(r){
        if (r && r.ok){ var cl = r.clone(); caches.open(SHELL).then(function(c){ c.put('index.html', cl); }); }
        return r;
      }).catch(function(){ return caches.match('index.html').then(function(h){ return h || caches.match('./'); }); })
    );
    return;
  }
  // data JSON: cache-first (تعمل بدون نت بعد أول زيارة)
  if (url.pathname.indexOf('/data/') > -1){
    e.respondWith(
      caches.open(DATA).then(function(c){
        return c.match(e.request).then(function(hit){
          var net = fetch(e.request).then(function(r){ if (r.ok) c.put(e.request, r.clone()); return r; }).catch(function(){ return hit; });
          return hit || net;
        });
      })
    );
    return;
  }
  // صفحات المصحف عالية الدقة (quran-hd): تُحفظ عند القراءة بحد أقصى ١٥٠ صورة
  if (/\/quran-hd\//.test(url.pathname)){
    e.respondWith(
      caches.open(MUSHAF_HD).then(function(c){
        return c.match(e.request).then(function(hit){
          if (hit) return hit;
          return fetch(e.request).then(function(r){
            if (r && r.ok){
              c.put(e.request, r.clone()).then(function(){ return c.keys(); }).then(function(ks){
                if (ks.length > 150) return c.delete(ks[0]);
              }).catch(function(){});
            }
            return r;
          });
        });
      })
    );
    return;
  }
  // صفحات المصحف من الشبكة الخارجية: تُحفظ عند القراءة (بحد أقصى ٨٠ صفحة) لتعمل بدون إنترنت
  if (/quran-pages-images/.test(url.hostname + url.pathname)){
    e.respondWith(
      caches.open(MUSHAF).then(function(c){
        return c.match(e.request).then(function(hit){
          if (hit) return hit;
          return fetch(e.request).then(function(r){
            if (r && r.ok){
              c.put(e.request, r.clone()).then(function(){ return c.keys(); }).then(function(ks){
                if (ks.length > 80) return c.delete(ks[0]);
              }).catch(function(){});
            }
            return r;
          });
        });
      })
    );
    return;
  }
  // الصوتيات: تُحفظ عند الاستماع
  if (/\.(mp3|ogg|wav)$/.test(url.pathname)){
    e.respondWith(
      caches.open(MEDIA).then(function(c){
        return c.match(e.request).then(function(hit){
          if (hit) return hit;
          return fetch(e.request).then(function(r){
            if (r.ok && (r.status === 200)) c.put(e.request, r.clone());
            return r;
          });
        });
      })
    );
    return;
  }
  // باقي الملفات: cache-first مع تحديث
  e.respondWith(
    caches.match(e.request).then(function(hit){
      return hit || fetch(e.request).then(function(r){
        if (r.ok && url.origin === location.origin){
          var cl = r.clone();
          caches.open(SHELL).then(function(c){ c.put(e.request, cl); });
        }
        return r;
      }).catch(function(){ return hit; });
    })
  );
});
