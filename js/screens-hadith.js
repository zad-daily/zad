/* ===== صلوات — شاشتا الاستماع والحديث ===== */

/* ---------- الاستماع ---------- */
function renderAudio(){
  var v = $('#view');
  var favR = store.get('fav_reciters', []);
  var cur = store.get('reciter', 'alafasy');
  v.innerHTML =
    '<div class="screen-head"><h1>القرآن المسموع</h1><p>تلاوات كاملة — تحتاج إنترنت للتشغيل</p></div>' +
    '<div class="chips" id="r-chips"></div>' +
    '<div class="search">'+ICONS.search+'<input id="sr" type="text" placeholder="ابحث عن سورة…"></div>' +
    '<div id="audio-list"><div class="empty-note">جارٍ التحميل…</div></div>';

  function drawChips(){
    $('#r-chips').innerHTML = RECITERS.map(function(r){
      var fav = favR.indexOf(r.id)>-1;
      return '<span class="chip'+(r.id===cur?' on':'')+'" data-r="'+r.id+'">'+esc(r.name)+(fav?' ★':'')+'</span>';
    }).join('');
    $$('#r-chips .chip').forEach(function(c){
      c.onclick = function(){ cur = c.dataset.r; store.set('reciter', cur); drawChips(); drawList($('#sr').value); };
      c.ondblclick = function(){
        var i = favR.indexOf(c.dataset.r);
        if (i>-1) favR.splice(i,1); else favR.push(c.dataset.r);
        store.set('fav_reciters', favR); drawChips();
      };
    });
  }
  function drawList(filter){
    var r = RECITERS.find(function(x){return x.id===cur;});
    loadJSON('data/quran-hafs.json').then(function(d){
      $('#audio-list').innerHTML =
        '<div class="muted" style="font-size:12px;margin:6px 2px;">'+esc(r.name)+' · '+esc(r.riwaya)+(r.all?'':' · '+r.surahs.length+' سورة متاحة')+'</div>' +
        '<div class="card flat">' + d.surahs.filter(function(s){
          return reciterHas(r, s.n) && (!filter || arNorm(s.name).indexOf(arNorm(filter))>-1 || String(s.n)===filter.trim());
        }).map(function(s){
          return '<div class="row" data-s="'+s.n+'"><span class="num">'+s.n+'</span>' +
            '<div class="grow"><div class="t">سورة '+esc(s.name)+'</div><div class="s">'+s.type+' · '+s.ayahs.length+' آية</div></div>' +
            '<span style="color:var(--gold)">'+ICONS.play+'</span></div>';
        }).join('') + '</div>';
      $$('#audio-list .row').forEach(function(row){
        row.onclick = function(){
          var n = parseInt(row.dataset.s,10);
          Player.playSurah(cur, n, 'سورة ' + d.surahs[n-1].name);
        };
      });
    });
  }
  drawChips(); drawList('');
  $('#sr').oninput = function(){ drawList(this.value); };
}

/* ---------- الحديث ---------- */
var HBOOKS = [
  {id:'bukhari', file:'data/hadith-bukhari.json', name:'صحيح البخاري', author:'الإمام محمد بن إسماعيل البخاري', desc:'أصح كتاب بعد كتاب الله', chapters:true},
  {id:'muslim', file:'data/hadith-muslim.json', name:'صحيح مسلم', author:'الإمام مسلم بن الحجاج النيسابوري', desc:'ثاني الصحيحين', chapters:true},
  {id:'nawawi', file:'data/hadith-nawawi.json', name:'الأربعون النووية', author:'الإمام يحيى بن شرف النووي', desc:'اثنان وأربعون حديثًا جامعة', chapters:false},
  {id:'qudsi', file:'data/hadith-qudsi.json', name:'الأحاديث القدسية', author:'من كلام الله على لسان رسوله ﷺ', desc:'أربعون حديثًا قدسيًا', chapters:false}
];
var _hb = {};
function hbook(id){
  var b = HBOOKS.find(function(x){return x.id===id;});
  if (!b) return Promise.reject();
  if (_hb[id]) return Promise.resolve(_hb[id]);
  return loadJSON(b.file).then(function(d){ _hb[id]=d; return d; });
}
function hfavGet(){ return store.get('fav_hadith', {}); }
function hfavToggle(book, n){
  var f = hfavGet(); f[book] = f[book] || [];
  var i = f[book].indexOf(n);
  if (i>-1){ f[book].splice(i,1); } else { f[book].push(n); }
  store.set('fav_hadith', f);
  return i===-1;
}

function renderHadith(){
  var v = $('#view');
  v.innerHTML =
    '<div class="screen-head"><h1>الحديث الشريف</h1><p>دواوين صحيحة بمصادر موثوقة — تعمل بدون إنترنت</p></div>' +
    '<div class="qgrid" style="grid-template-columns:1fr 1fr;margin-bottom:12px;">' +
      '<div class="qtile" onclick="location.hash=\'#/hadith/search\'"><div class="qi">'+ICONS.search+'</div><span>بحث في الحديث</span></div>' +
      '<div class="qtile" onclick="location.hash=\'#/hadith/favs\'"><div class="qi">'+ICONS.star+'</div><span>المفضلة</span></div>' +
    '</div>' +
    HBOOKS.map(function(b){
      return '<div class="card tap" onclick="location.hash=\'#/hadith/'+b.id+'\'">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div><div style="font-family:\'Amiri\';font-size:21px;font-weight:700;">'+b.name+'</div>' +
        '<div class="muted" style="font-size:12.5px;margin-top:3px;">'+esc(b.author)+'</div></div>' +
        '<span class="chev">'+ICONS.chev+'</span></div>' +
        '<div class="tag" style="margin-top:10px;display:inline-block;">'+b.desc+'</div></div>';
    }).join('');
}

function renderHadithBook(id){
  var v = $('#view');
  var b = HBOOKS.find(function(x){return x.id===id;});
  v.innerHTML = '<div class="empty-note">جارٍ تحميل '+esc(b.name)+'… (أول مرة تحتاج إنترنت، ثم يعمل بدونه)</div>';
  hbook(id).then(function(d){
    var html = '<div class="row" style="border:none;"><span class="chev" onclick="history.back()" style="cursor:pointer;color:var(--gold)">'+ICONS.back+'</span>' +
      '<div class="grow"><div class="screen-head" style="margin:0;"><h1>'+b.name+'</h1><p>'+esc(b.author)+' · '+d.hadiths.length+' حديثًا</p></div></div></div>';
    if (b.chapters){
      var counts = {};
      d.hadiths.forEach(function(h){ counts[h.c]=(counts[h.c]||0)+1; });
      html += '<div class="card flat">' + d.chapters.map(function(c){
        if (!counts[c.id]) return '';
        return '<div class="row" onclick="location.hash=\'#/hadith/'+id+'/'+c.id+'\'"><span class="num">'+c.id+'</span>' +
          '<div class="grow"><div class="t">'+esc(c.name)+'</div><div class="s">'+counts[c.id]+' حديثًا</div></div>' +
          '<span class="chev">'+ICONS.chev+'</span></div>';
      }).join('') + '</div>';
    } else {
      html += '<div class="card flat">' + d.hadiths.map(function(h){
        return '<div class="row" onclick="location.hash=\'#/hadith/'+id+'/view/'+h.n+'\'"><span class="num">'+h.n+'</span>' +
          '<div class="grow"><div class="t" style="font-family:\'Amiri\';font-weight:400;font-size:15px;line-height:1.8;">'+esc(h.t.slice(0,90))+'…</div></div>' +
          '<span class="chev">'+ICONS.chev+'</span></div>';
      }).join('') + '</div>';
    }
    v.innerHTML = html;
  }).catch(function(){ v.innerHTML = '<div class="empty-note">تعذر التحميل — تحتاج إنترنت في أول مرة.</div>'; });
}

function renderHadithChapter(id, ch){
  var v = $('#view');
  ch = parseInt(ch,10);
  v.innerHTML = '<div class="empty-note">جارٍ التحميل…</div>';
  hbook(id).then(function(d){
    var chap = d.chapters.find(function(c){return c.id===ch;});
    var list = d.hadiths.filter(function(h){return h.c===ch;});
    v.innerHTML = '<div class="row" style="border:none;"><span class="chev" onclick="history.back()" style="cursor:pointer;color:var(--gold)">'+ICONS.back+'</span>' +
      '<div class="grow"><div class="screen-head" style="margin:0;"><h1 style="font-size:21px;">'+esc(chap?chap.name:'')+'</h1><p>'+list.length+' حديثًا</p></div></div></div>' +
      '<div class="card flat">' + list.map(function(h){
        return '<div class="row" onclick="location.hash=\'#/hadith/'+id+'/view/'+h.n+'\'"><span class="num">'+h.n+'</span>' +
          '<div class="grow"><div class="t" style="font-family:\'Amiri\';font-weight:400;font-size:15px;line-height:1.8;">'+esc(h.t.slice(0,90))+'…</div></div>' +
          '<span class="chev">'+ICONS.chev+'</span></div>';
      }).join('') + '</div>';
  });
}

function renderHadithView(id, n){
  var v = $('#view');
  n = parseInt(n,10);
  v.innerHTML = '<div class="empty-note">جارٍ التحميل…</div>';
  hbook(id).then(function(d){
    var b = HBOOKS.find(function(x){return x.id===id;});
    var h = d.hadiths.find(function(x){return x.n===n;});
    if (!h){ v.innerHTML = '<div class="empty-note">حديث غير موجود</div>'; return; }
    var chap = h.c ? d.chapters.find(function(c){return c.id===h.c;}) : null;
    var favs = hfavGet()[id] || [];
    var isFav = favs.indexOf(n)>-1;
    v.innerHTML = '<div class="row" style="border:none;"><span class="chev" onclick="history.back()" style="cursor:pointer;color:var(--gold)">'+ICONS.back+'</span>' +
      '<div class="grow center"><b>'+b.name+'</b><div class="muted" style="font-size:12px;">حديث رقم '+n+'</div></div><span style="width:24px;"></span></div>' +
      '<div class="card"><div class="htext">'+esc(h.t)+'</div>' +
      '<div class="hmeta">' + (chap?'<span class="tag">'+esc(chap.name)+'</span>':'') + (h.g?'<span class="tag">'+esc(h.g)+'</span>':'') + '</div></div>' +
      '<div class="btnrow">' +
        '<button class="btn small" id="h-copy">'+ICONS.copy+' نسخ</button>' +
        '<button class="btn small ghost" id="h-share">'+ICONS.share+' مشاركة</button>' +
        '<button class="btn small ghost" id="h-fav">'+ICONS.star+' '+(isFav?'في المفضلة':'مفضلة')+'</button>' +
      '</div>';
    $('#h-copy').onclick = function(){ navigator.clipboard.writeText(h.t + ' — ' + b.name + ' رقم ' + n).then(function(){toast('نُسخ الحديث');}); };
    $('#h-share').onclick = function(){
      var txt = h.t + '\n— ' + b.name + ' رقم ' + n;
      if (navigator.share) navigator.share({text:txt}).catch(function(){});
      else navigator.clipboard.writeText(txt).then(function(){toast('نُسخ للمشاركة');});
    };
    $('#h-fav').onclick = function(){
      var on = hfavToggle(id, n);
      this.innerHTML = ICONS.star + ' ' + (on?'في المفضلة':'مفضلة');
      toast(on?'أُضيف للمفضلة':'أُزيل من المفضلة');
    };
  });
}

function renderHadithSearch(){
  var v = $('#view');
  v.innerHTML = '<div class="screen-head"><h1>بحث في الحديث</h1><p>ابحث في نص الحديث أو رقمه عبر الكتب الأربعة</p></div>' +
    '<div class="search">'+ICONS.search+'<input id="hs" type="text" placeholder="مثال: إنما الأعمال بالنيات"></div>' +
    '<div class="chips" id="hs-chips"><span class="chip on" data-b="all">الكل</span>' +
    HBOOKS.map(function(b){return '<span class="chip" data-b="'+b.id+'">'+b.name+'</span>';}).join('') + '</div>' +
    '<div id="hs-res"></div>';
  var bookFilter = 'all';
  $$('#hs-chips .chip').forEach(function(c){
    c.onclick = function(){
      $$('#hs-chips .chip').forEach(function(x){x.classList.remove('on');});
      c.classList.add('on'); bookFilter = c.dataset.b; doSearch();
    };
  });
  var loaded = null;
  function ensure(cb){
    if (loaded) return cb();
    $('#hs-res').innerHTML = '<div class="empty-note">جارٍ تجهيز فهرس البحث (أول مرة تحتاج إنترنت)…</div>';
    Promise.all(HBOOKS.map(function(b){return hbook(b.id);})).then(function(){ loaded = true; cb(); })
      .catch(function(){ $('#hs-res').innerHTML = '<div class="empty-note">تعذر التحميل.</div>'; });
  }
  function doSearch(){
    var q = arNorm($('#hs').value);
    if (q.length < 2){ $('#hs-res').innerHTML=''; return; }
    ensure(function(){
      var out = [];
      HBOOKS.forEach(function(b){
        if (bookFilter!=='all' && bookFilter!==b.id) return;
        _hb[b.id].hadiths.forEach(function(h){
          if (out.length >= 60) return;
          if (String(h.n) === q.trim() || arNorm(h.t).indexOf(q) > -1)
            out.push({b:b, h:h});
        });
      });
      $('#hs-res').innerHTML = out.length ?
        '<div class="muted" style="font-size:12px;margin:6px 2px;">'+out.length+' نتيجة'+(out.length>=60?' (أول 60)':'')+'</div>' +
        '<div class="card flat">' + out.map(function(o){
          return '<div class="row" onclick="location.hash=\'#/hadith/'+o.b.id+'/view/'+o.h.n+'\'">' +
            '<div class="grow"><div class="s" style="color:var(--gold);">'+o.b.name+' · '+o.h.n+'</div>' +
            '<div class="t" style="font-family:\'Amiri\';font-weight:400;font-size:14.5px;line-height:1.8;">'+esc(o.h.t.slice(0,110))+'…</div></div></div>';
        }).join('') + '</div>'
        : '<div class="empty-note">لا نتائج لـ «'+esc($('#hs').value)+'»</div>';
    });
  }
  var deb;
  $('#hs').oninput = function(){ clearTimeout(deb); deb = setTimeout(doSearch, 350); };
}

function renderHadithFavs(){
  var v = $('#view');
  var favs = hfavGet();
  var books = Object.keys(favs).filter(function(k){return favs[k].length;});
  v.innerHTML = '<div class="screen-head"><h1>المفضلة</h1><p>أحاديثك المحفوظة</p></div><div id="fav-list"><div class="empty-note">…</div></div>';
  if (!books.length){ $('#fav-list').innerHTML = '<div class="empty-note">لا مفضلة بعد. افتح أي حديث واضغط «مفضلة».</div>'; return; }
  Promise.all(books.map(hbook)).then(function(){
    var html = '';
    books.forEach(function(bid){
      var b = HBOOKS.find(function(x){return x.id===bid;});
      var d = _hb[bid];
      html += '<div class="muted" style="font-size:12.5px;margin:10px 2px;">'+b.name+'</div><div class="card flat">' +
        favs[bid].map(function(n){
          var h = d.hadiths.find(function(x){return x.n===n;});
          if (!h) return '';
          return '<div class="row" onclick="location.hash=\'#/hadith/'+bid+'/view/'+n+'\'"><span class="num">'+n+'</span>' +
            '<div class="grow"><div class="t" style="font-family:\'Amiri\';font-weight:400;font-size:14.5px;line-height:1.8;">'+esc(h.t.slice(0,90))+'…</div></div>' +
            '<span class="chev">'+ICONS.chev+'</span></div>';
        }).join('') + '</div>';
    });
    $('#fav-list').innerHTML = html;
  });
}
