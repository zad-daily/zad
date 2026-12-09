/* ===== صلوات — الأذكار، المسبحة، القبلة، القصص، الأدعية ===== */

/* ---------- الأذكار ---------- */
function adhkarProgress(){
  var today = new Date().toDateString();
  var p = store.get('adhkar_prog', null);
  if (!p || p.date !== today){ p = {date: today, cats: {}}; store.set('adhkar_prog', p); }
  return p;
}
function renderAdhkar(){
  var v = $('#view');
  v.innerHTML = '<div class="screen-head"><h1>الأذكار</h1><p>وردك اليومي — يتصفّر العد كل يوم</p></div><div id="ak-list"><div class="empty-note">…</div></div>';
  loadJSON('data/adhkar.json').then(function(d){
    var p = adhkarProgress();
    $('#ak-list').innerHTML = d.categories.map(function(c){
      var done = (p.cats[c.id]||[]).filter(function(x,i){ return x >= c.items[i].count; }).length;
      return '<div class="card tap" onclick="location.hash=\'#/adhkar/'+c.id+'\'">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div><div style="font-size:17px;font-weight:700;">'+esc(c.name)+'</div>' +
        '<div class="muted" style="font-size:12px;margin-top:3px;">'+esc(c.hint)+'</div></div>' +
        '<span class="count-pill">'+done+' / '+c.items.length+'</span></div></div>';
    }).join('');
  });
}
function renderAdhkarCat(catId){
  var v = $('#view');
  loadJSON('data/adhkar.json').then(function(d){
    var cat = d.categories.find(function(c){return c.id===catId;});
    if (!cat){ v.innerHTML = '<div class="empty-note">غير موجود</div>'; return; }
    var p = adhkarProgress();
    p.cats[catId] = p.cats[catId] || cat.items.map(function(){return 0;});
    function draw(){
      v.innerHTML = '<div class="row" style="border:none;"><span class="chev" onclick="history.back()" style="cursor:pointer;color:var(--gold)">'+ICONS.back+'</span>' +
        '<div class="grow"><div class="screen-head" style="margin:0;"><h1>'+esc(cat.name)+'</h1><p>اضغط على الذكر للعدّ</p></div></div>' +
        '<button class="btn ghost small" id="ak-reset">تصفير</button></div>' +
        cat.items.map(function(it, i){
          var c = p.cats[catId][i] || 0;
          var done = c >= it.count;
          return '<div class="card dhikr-card'+(done?' done':'')+'" data-i="'+i+'">' +
            '<div class="dt">'+esc(it.t)+'</div>' +
            (it.f ? '<div class="fadl">'+esc(it.f)+'</div>' : '') +
            '<div class="dhikr-meta"><small>'+esc(it.src||'')+'</small>' +
            '<span class="count-pill">'+c+' / '+it.count+'</span></div></div>';
        }).join('');
      $('#ak-reset').onclick = function(){ p.cats[catId] = cat.items.map(function(){return 0;}); store.set('adhkar_prog', p); draw(); };
      $$('#view .dhikr-card').forEach(function(card){
        card.onclick = function(){
          var i = parseInt(card.dataset.i,10);
          if ((p.cats[catId][i]||0) < cat.items[i].count){
            p.cats[catId][i] = (p.cats[catId][i]||0) + 1;
            store.set('adhkar_prog', p);
            if (navigator.vibrate && store.get('vibrate', true)) navigator.vibrate(12);
            draw();
          }
        };
      });
    }
    draw();
  });
}

/* ---------- المسبحة ---------- */
var DHIKRS = ['سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','لَا إِلَهَ إِلَّا اللَّهُ','أَسْتَغْفِرُ اللَّهَ','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ'];
function renderTasbih(){
  var v = $('#view');
  var st = store.get('tasbih', {dhikr:0, count:0, rounds:0, target:33, today:{date:'', n:0}});
  var today = new Date().toDateString();
  if (st.today.date !== today){ st.today = {date: today, n: 0}; }
  function draw(){
    v.innerHTML = '<div class="screen-head"><h1>المسبحة</h1><p>سَبِّح من غير ما تفقد العد</p></div>' +
      '<div class="tasbih-wrap">' +
      '<div class="chips" style="justify-content:flex-start;" id="tb-dhikrs">' +
        DHIKRS.map(function(dk,i){return '<span class="chip'+(i===st.dhikr?' on':'')+'" data-i="'+i+'">'+dk+'</span>';}).join('') +
      '</div>' +
      '<div class="tasbih-dhikr">'+DHIKRS[st.dhikr]+'</div>' +
      '<div class="tasbih-count">'+st.count+'</div>' +
      '<div class="tasbih-target">من '+st.target+'</div>' +
      '<div class="tasbih-btn" id="tb-btn">سَبِّح</div>' +
      '<div class="tasbih-stats"><span>الدورات: <b>'+st.rounds+'</b></span><span>إجمالي اليوم: <b>'+st.today.n+'</b></span></div>' +
      '<div class="btnrow" style="justify-content:center;">' +
        '<button class="btn ghost small" id="tb-target">الهدف: '+st.target+'</button>' +
        '<button class="btn ghost small" id="tb-reset">تصفير</button>' +
      '</div></div>';
    $$('#tb-dhikrs .chip').forEach(function(c){
      c.onclick = function(){ st.dhikr = parseInt(c.dataset.i,10); save(); draw(); };
    });
    $('#tb-btn').onclick = function(){
      st.count++; st.today.n++;
      if (navigator.vibrate && store.get('vibrate', true)) navigator.vibrate(st.count>=st.target ? [30,40,30] : 12);
      if (st.count >= st.target){ st.rounds++; st.count = 0; toast('تمّت الدورة — تقبّل الله'); }
      save(); draw();
    };
    $('#tb-target').onclick = function(){
      openSheet('<h3>هدف التسبيح</h3>' + [33,100,1000].map(function(t){
        return '<button class="sheet-act" data-t="'+t+'">'+t+'</button>';}).join(''));
      $$('#sheet [data-t]').forEach(function(b){
        b.onclick = function(){ st.target = parseInt(b.dataset.t,10); save(); closeSheet(); draw(); };
      });
    };
    $('#tb-reset').onclick = function(){ st.count=0; st.rounds=0; save(); draw(); };
  }
  function save(){ store.set('tasbih', st); }
  draw();
}

/* ---------- القبلة ---------- */
var qiblaHandler = null;
function renderQibla(){
  var v = $('#view');
  var c = getCity();
  var KAABA = {lat: 21.4225, lng: 39.8262};
  var la = c.lat*Math.PI/180, lo = c.lng*Math.PI/180, kl = KAABA.lng*Math.PI/180;
  var y = Math.sin(kl - lo);
  var x = Math.cos(la)*Math.tan(KAABA.lat*Math.PI/180) - Math.sin(la)*Math.cos(kl - lo);
  var q = (Math.atan2(y, x)*180/Math.PI + 360) % 360;
  v.innerHTML = '<div class="screen-head"><h1>اتجاه القبلة</h1><p>من '+esc(c.name)+' — الكعبة المشرفة</p></div>' +
    '<div class="qibla-wrap">' +
    '<div style="font-size:15px;">زاوية القبلة من الشمال: <b style="color:var(--gold);">'+Math.round(q)+'°</b></div>' +
    '<div class="compass"><div class="needle" id="needle" style="transform:rotate('+q+'deg);"></div><div class="kaaba"></div></div>' +
    '<div class="muted" style="font-size:12px;">الشمال أعلى الدائرة · الكعبة عند السهم الذهبي</div>' +
    '<div class="muted" id="qibla-note" style="font-size:12.5px;padding:0 30px;line-height:2;">وجّه هاتفك نحو الشمال الجغرافي ثم در باتجاه السهم الذهبي.<br>مع مستشعر البوصلة يدور السهم تلقائيًا.</div>' +
    '<button class="btn small mt" id="qibla-enable">تفعيل البوصلة الحية</button></div>';
  function onOrient(e){
    var heading = (e.webkitCompassHeading != null) ? e.webkitCompassHeading : (e.alpha != null ? 360 - e.alpha : null);
    if (heading == null) return;
    var n = $('#needle'); if (n) n.style.transform = 'rotate(' + (q - heading) + 'deg)';
  }
  var gotHeading = false;
  var origOrient = onOrient;
  function onOrientTracked(e){ if (e && (e.alpha != null || e.webkitCompassHeading != null)) gotHeading = true; origOrient(e); }
  function startCompass(){
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function'){
      DeviceOrientationEvent.requestPermission().then(function(r){
        if (r === 'granted'){ window.addEventListener('deviceorientation', qiblaHandler = onOrientTracked); toast('البوصلة مفعّلة'); }
        else toast('رُفض الإذن — استعمل الزاوية أعلاه');
      }).catch(function(){ toast('تعذر تفعيل البوصلة'); });
    } else if (window.DeviceOrientationEvent){
      window.addEventListener('deviceorientationabsolute', qiblaHandler = onOrientTracked, true);
      window.addEventListener('deviceorientation', qiblaHandler = onOrientTracked);
      toast('البوصلة مفعّلة');
    } else {
      toast('هذا الجهاز لا يدعم البوصلة');
    }
    setTimeout(function(){
      var note = $('#qibla-note');
      if (!gotHeading && note){
        note.innerHTML = 'لا يوجد مستشعر بوصلة متاح في هذا الجهاز.<br>وجّه الهاتف نحو الشمال ثم دُر بمقدار <b style="color:var(--gold)">' + Math.round(q) + '°</b> لبلوغ القبلة.';
        var b = $('#qibla-enable'); if (b) b.textContent = 'إعادة محاولة البوصلة';
      }
    }, 2500);
  }
  $('#qibla-enable').onclick = startCompass;
}

/* ---------- القصص ---------- */
function renderStories(){
  var v = $('#view');
  v.innerHTML = '<div class="screen-head"><h1>قصص الأنبياء</h1><p>خمسة وعشرون نبيًا ورسولًا — ملخص أو قصة كاملة</p></div><div id="st-list"><div class="empty-note">…</div></div>';
  loadJSON('data/stories.json').then(function(d){
    $('#st-list').innerHTML = d.stories.map(function(s, i){
      return '<div class="card tap" onclick="location.hash=\'#/stories/'+s.id+'\'">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<div><div style="font-family:\'Amiri\';font-size:19px;font-weight:700;">'+esc(s.name)+'</div>' +
        '<div class="muted" style="font-size:12px;margin-top:2px;">'+esc(s.title)+'</div></div>' +
        '<span class="num">'+(i+1)+'</span></div>' +
        '<div class="muted" style="font-size:13px;line-height:1.9;margin-top:8px;">'+esc(s.s)+'</div></div>';
    }).join('');
  });
}
function renderStory(id){
  var v = $('#view');
  loadJSON('data/stories.json').then(function(d){
    var s = d.stories.find(function(x){return x.id===id;});
    if (!s){ v.innerHTML = '<div class="empty-note">غير موجود</div>'; return; }
    v.innerHTML = '<div class="row" style="border:none;"><span class="chev" onclick="history.back()" style="cursor:pointer;color:var(--gold)">'+ICONS.back+'</span>' +
      '<div class="grow"><div class="screen-head" style="margin:0;"><h1>'+esc(s.name)+'</h1><p>'+esc(s.title)+'</p></div></div></div>' +
      '<div class="card"><div class="htext">'+esc(s.f)+'</div></div>';
  });
}

/* ---------- الأدعية ---------- */
function renderDuas(){
  var v = $('#view');
  v.innerHTML = '<div class="screen-head"><h1>الأدعية</h1><p>من القرآن الكريم والسنة الصحيحة</p></div><div id="du-list"><div class="empty-note">…</div></div>';
  loadJSON('data/duas.json').then(function(d){
    $('#du-list').innerHTML = d.categories.map(function(c){
      return '<div class="muted" style="font-size:13px;margin:12px 2px;font-weight:700;color:var(--gold);">'+esc(c.name)+'</div>' +
        c.items.map(function(it){
          return '<div class="card tap dua-card"><div class="htext" style="font-size:17px;">'+esc(it.t)+'</div>' +
            '<div class="muted" style="font-size:11.5px;margin-top:8px;">'+esc(it.src)+'</div></div>';
        }).join('');
    }).join('');
    $$('#du-list .dua-card').forEach(function(card){
      card.onclick = function(){
        navigator.clipboard.writeText($('.htext', card).textContent).then(function(){toast('نُسخ الدعاء');});
      };
    });
  });
}
