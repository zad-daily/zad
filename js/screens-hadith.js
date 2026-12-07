/* ===== صلوات — شاشتا الاستماع والحديث ===== */

/* ---------- الاستماع ---------- */
function renderAudio(){
  var v = $('#view');
  var favR = store.get('fav_reciters', []);
  var cur = store.get('reciter', 'alafasy');
  var onlyDl = false, surahData = null, prog = {};
  v.innerHTML =
    '<div class="screen-head"><h1>القرآن المسموع</h1><p>حمّل السور لتسمعها بدون إنترنت</p></div>' +
    '<div class="chips" id="r-chips"></div>' +
    '<div class="card flat" id="off-panel"></div>' +
    '<div class="search">'+ICONS.search+'<input id="sr" type="text" placeholder="ابحث عن سورة…"></div>' +
    '<div id="audio-list"><div class="empty-note">جارٍ التحميل…</div></div>';

  function R(){ return RECITERS.find(function(x){return x.id===cur;}); }
  function nums(){ var r=R(), o=[]; for (var i=1;i<=114;i++) if (reciterHas(r,i)) o.push(i); return o; }
  function urlOf(n){ return surahUrl(R(), n); }
  function alive(){ return !!document.getElementById('off-panel'); }
  var DLI = '<svg viewBox="0 0 24 24"><path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/></svg>';
  var OKI = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

  function sheetBox(title, body, acts){
    openSheet('<h3>'+title+'</h3><div class="sheet-body" style="font-size:15px;line-height:1.9;font-family:inherit">'+body+'</div>' +
      acts.map(function(a,i){ return '<button class="sheet-act" data-a="'+i+'">'+a.t+'</button>'; }).join(''));
    $$('#sheet .sheet-act').forEach(function(b){ b.onclick = function(){ var a=acts[+b.dataset.a]; closeSheet(); if (a.f) a.f(); }; });
  }
  function freeTxt(){
    if (!(navigator.storage && navigator.storage.estimate)) return Promise.resolve('');
    return navigator.storage.estimate().then(function(e){
      if (!e.quota) return '';
      return '<br>المساحة المتاحة للتطبيق: ' + Offline.fmt(Math.max(0, e.quota - (e.usage||0)));
    }).catch(function(){ return ''; });
  }

  function paintRow(n){
    var row = $('#audio-list .row[data-s="'+n+'"]'); if (!row) return;
    var b = row.querySelector('.dl'), u = urlOf(n), pg = prog[u];
    var st = Offline.has(u) ? 'ok' : (Offline.active[u] ? 'busy' : '');
    b.className = 'dl ' + st;
    b.innerHTML = st==='ok' ? OKI : (st==='busy' ? '<span>'+(pg!=null?pg+'%':'…')+'</span>' : DLI);
    b.title = st==='ok' ? 'محمّلة — اضغط للحذف' : (st==='busy' ? 'إيقاف' : 'تحميل للاستماع بدون إنترنت');
  }
  function paintPanel(){
    var el = $('#off-panel'); if (!el) return;
    var all = nums(), urls = all.map(urlOf);
    var have = urls.filter(function(u){ return Offline.has(u); }).length;
    var bk = Offline.bulk, running = bk && bk.running && bk.rid===cur;
    var h = '<div style="padding:12px 14px">';
    if (!Offline.ok){
      h += '<div class="muted" style="font-size:13px">التحميل غير مدعوم في هذا المتصفح.</div></div>'; el.innerHTML = h; return;
    }
    h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>للاستماع بدون إنترنت</b>' +
         '<span class="muted" style="font-size:12px">'+have+' من '+all.length+' سورة · '+Offline.fmt(Offline.usedBytes(urls))+'</span></div>';
    if (running){
      var pc = bk.total ? Math.round(bk.done*100/bk.total) : 0;
      h += '<div class="dlbar"><i style="width:'+pc+'%"></i></div>' +
           '<div class="muted" style="font-size:12px;margin:6px 0">جارٍ التحميل: '+bk.done+' / '+bk.total+' · '+Offline.fmt(bk.bytes)+(bk.failed?' · تعذّر '+bk.failed:'')+'</div>' +
           '<button class="btn-s" id="off-stop">إيقاف التحميل</button>';
    } else {
      h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
        (have<all.length ? '<button class="btn-s gold" id="off-all">تحميل كل السور</button>' : '') +
        (have ? '<button class="btn-s" id="off-del">حذف تحميلات القارئ</button>' : '') +
        '<button class="btn-s'+(onlyDl?' gold':'')+'" id="off-only">المحمّل فقط</button></div>';
      if (bk && bk.rid===cur && bk.msg) h += '<div class="muted" style="font-size:12px;margin-top:8px">'+bk.msg+'</div>';
    }
    h += '</div>';
    el.innerHTML = h;
    var q = function(i){ return document.getElementById(i); };
    if (q('off-stop')) q('off-stop').onclick = function(){ Offline.cancelFlag = true; Object.keys(Offline.active).forEach(function(u){ Offline.active[u].abort && Offline.active[u].abort(); }); };
    if (q('off-only')) q('off-only').onclick = function(){ onlyDl = !onlyDl; paintPanel(); drawList($('#sr').value); };
    if (q('off-del')) q('off-del').onclick = function(){
      var rec = R(), us = urls.filter(function(u){ return Offline.has(u); });
      sheetBox('حذف تحميلات '+esc(rec.name), 'سيتم حذف '+us.length+' سورة ('+Offline.fmt(Offline.usedBytes(us))+') من هذا الجهاز. يمكنك تحميلها مجددًا لاحقًا.',
        [{t:'حذف', f:function(){ Offline.removeMany(us).then(function(){ paintPanel(); drawList($('#sr').value); toast('تم الحذف'); }); }}, {t:'إلغاء'}]);
    };
    if (q('off-all')) q('off-all').onclick = function(){
      var rec = R(), rid = cur, miss = all.filter(function(n){ return !Offline.has(urlOf(n)); });
      sheetBox('تحميل كل سور '+esc(rec.name), 'جارٍ حساب الحجم…', [{t:'إلغاء'}]);
      var tot = 0, idx = 0, unk = 0;
      function worker(){
        if (idx >= miss.length) return Promise.resolve();
        var n = miss[idx++];
        return Offline.size(surahUrl(rec, n)).then(function(z){ if (z) tot += z; else unk++; return worker(); });
      }
      Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]).then(freeTxt.bind(null)).then(function(fr){
        if (!document.querySelector('#sheet:not(.hidden)')) return;
        sheetBox('تحميل كل سور '+esc(rec.name),
          miss.length+' سورة · الحجم الإجمالي ≈ '+Offline.fmt(tot)+(unk?' (+ '+unk+' غير معروفة)':'')+fr+
          '<br>يُفضّل استخدام الواي فاي. يمكنك إيقاف التحميل في أي وقت.',
          [{t:'ابدأ التحميل', f:function(){ startBulk(rid, miss); }}, {t:'إلغاء'}]);
      });
    };
  }
  function startBulk(rid, miss){
    var rec = RECITERS.find(function(x){return x.id===rid;});
    var bk = Offline.bulk = {rid:rid, running:true, done:0, total:miss.length, bytes:0, failed:0, msg:''};
    Offline.cancelFlag = false; var i = 0;
    function one(){
      if (Offline.cancelFlag || i >= miss.length) return Promise.resolve();
      var n = miss[i++], u = surahUrl(rec, n);
      return Offline.save(u, function(g,t){ prog[u] = t ? Math.round(g*100/t) : null; }).then(function(){
        bk.done++; bk.bytes += Offline.sizes[u]||0;
      }, function(){ if (!Offline.cancelFlag){ bk.failed++; } bk.done++; })
      .then(function(){ delete prog[u]; if (alive()){ if (cur===rid){ paintRow(n); paintPanel(); } } return one(); });
    }
    paintPanel();
    Promise.all([one(), one()]).then(function(){
      bk.running = false;
      bk.msg = Offline.cancelFlag ? 'تم الإيقاف.' : (bk.failed ? 'اكتمل مع تعذّر '+bk.failed+' سورة — أعد المحاولة.' : 'اكتمل التحميل ✓');
      if (alive()){ paintPanel(); drawList($('#sr').value); }
    });
  }
  function rowTap(n, name){
    var rec = R(), u = urlOf(n);
    if (Offline.has(u)){
      sheetBox('سورة '+esc(name), 'محمّلة على الجهاز ('+Offline.fmt(Offline.sizes[u])+').',
        [{t:'حذف التحميل', f:function(){ Offline.remove(u).then(function(){ paintRow(n); paintPanel(); if (onlyDl) drawList($('#sr').value); }); }}, {t:'إلغاء'}]);
      return;
    }
    if (Offline.active[u]){ Offline.active[u].abort && Offline.active[u].abort(); return; }
    sheetBox('تحميل سورة '+esc(name), 'جارٍ حساب الحجم…', [{t:'إلغاء'}]);
    Promise.all([Offline.size(u), freeTxt()]).then(function(r){
      if (!document.querySelector('#sheet:not(.hidden)')) return;
      sheetBox('تحميل سورة '+esc(name), esc(rec.name)+' · الحجم ≈ '+(r[0]?Offline.fmt(r[0]):'غير معروف')+r[1],
        [{t:'تحميل', f:function(){
          prog[u] = 0; var p = Offline.save(u, function(g,t){ var x = t?Math.round(g*100/t):null; if (x!==prog[u]){ prog[u]=x; if (alive()) paintRow(n); } });
          paintRow(n);
          p.then(function(){ delete prog[u]; if (alive()){ paintRow(n); paintPanel(); } toast('تم التحميل ✓'); },
                 function(){ delete prog[u]; if (alive()) paintRow(n); toast('تعذر التحميل — تحقق من الإنترنت'); });
        }}, {t:'إلغاء'}]);
    });
  }

  function drawChips(){
    $('#r-chips').innerHTML = RECITERS.map(function(r){
      var fav = favR.indexOf(r.id)>-1;
      return '<span class="chip'+(r.id===cur?' on':'')+'" data-r="'+r.id+'">'+esc(r.name)+(fav?' ★':'')+'</span>';
    }).join('');
    $$('#r-chips .chip').forEach(function(c){
      c.onclick = function(){ cur = c.dataset.r; store.set('reciter', cur); drawChips(); paintPanel(); drawList($('#sr').value); };
      c.ondblclick = function(){
        var i = favR.indexOf(c.dataset.r);
        if (i>-1) favR.splice(i,1); else favR.push(c.dataset.r);
        store.set('fav_reciters', favR); drawChips();
      };
    });
  }
  function drawList(filter){
    var r = R();
    Promise.all([loadJSON('data/quran-hafs.json'), Offline.init()]).then(function(x){
      var d = x[0]; surahData = d;
      var list = d.surahs.filter(function(s){
        return reciterHas(r, s.n) && (!filter || arNorm(s.name).indexOf(arNorm(filter))>-1 || String(s.n)===filter.trim()) &&
               (!onlyDl || Offline.has(urlOf(s.n)));
      });
      $('#audio-list').innerHTML =
        '<div class="muted" style="font-size:12px;margin:6px 2px;">'+esc(r.name)+' · '+esc(r.riwaya)+(r.all?'':' · '+r.surahs.length+' سورة متاحة')+'</div>' +
        '<div class="card flat">' + (list.length ? list.map(function(s){
          return '<div class="row" data-s="'+s.n+'"><span class="num">'+s.n+'</span>' +
            '<div class="grow"><div class="t">سورة '+esc(s.name)+'</div><div class="s">'+s.type+' · '+s.ayahs.length+' آية</div></div>' +
            '<button class="dl" aria-label="تحميل"></button>' +
            '<span style="color:var(--gold)">'+ICONS.play+'</span></div>';
        }).join('') : '<div class="empty-note">'+(onlyDl?'لا توجد سور محمّلة لهذا القارئ بعد.':'لا نتائج')+'</div>') + '</div>';
      $$('#audio-list .row').forEach(function(row){
        var n = parseInt(row.dataset.s,10), nm = d.surahs[n-1].name;
        paintRow(n);
        row.onclick = function(){ Player.playSurah(cur, n, 'سورة ' + nm); };
        row.querySelector('.dl').onclick = function(ev){ ev.stopPropagation(); rowTap(n, nm); };
      });
    });
  }
  drawChips(); drawList('');
  Offline.init().then(function(){ if (alive()){ paintPanel(); drawList($('#sr').value); } });
  paintPanel();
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
