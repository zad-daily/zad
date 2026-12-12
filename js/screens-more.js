/* ===== صلوات — الختمة، سجل الصلوات، المزيد، الإعدادات، المصادر ===== */

/* ---------- الختمة ---------- */
function renderKhatma(){
  var v = $('#view');
  var k = store.get('khatma', {page: 1, days: 30});
  var total = 604;
  function draw(){
    var pct = Math.min(100, Math.round(k.page / total * 100));
    var left = total - k.page;
    var perDay = k.days > 0 ? Math.ceil(left / k.days) : left;
    var R = 34, C = 2 * Math.PI * R;
    v.innerHTML = '<div class="screen-head"><h1>ختمة القرآن</h1><p>تابع وردك حتى الختم بإذن الله</p></div>' +
      '<div class="card"><div class="ring-wrap">' +
        '<svg class="ring" width="86" height="86"><circle class="bg" cx="43" cy="43" r="'+R+'"/>' +
        '<circle class="fg" cx="43" cy="43" r="'+R+'" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-pct/100))+'"/></svg>' +
        '<div><div style="font-size:24px;font-weight:800;">'+pct+'٪</div>' +
        '<div class="muted" style="font-size:12.5px;line-height:2;">وصلت الصفحة '+k.page+' من '+total+'<br>بقي '+left+' صفحة · '+perDay+' صفحة/يوم للختم في '+k.days+' يوم</div></div>' +
      '</div></div>' +
      '<label class="lbl">وصلت إلى الصفحة</label>' +
      '<input type="number" id="kh-page" min="1" max="'+total+'" value="'+k.page+'">' +
      '<label class="lbl">أريد الختم خلال (أيام)</label>' +
      '<input type="number" id="kh-days" min="1" max="365" value="'+k.days+'">' +
      '<div class="btnrow"><button class="btn small" id="kh-save">حفظ</button></div>' +
      (function(){ var w = Wird.today(); return '<div class="card" style="margin-top:12px;">' +
        '<div style="font-size:12px;color:var(--gold);font-weight:700;margin-bottom:8px;">الورد اليومي</div>' +
        '<div class="muted" style="font-size:13px;line-height:2;">صفحات اليوم: ' + w.pages + ' / ' + w.target +
        '<br>سلسلة الأيام: ' + w.streak + ' · أفضل سلسلة: ' + w.best + '</div>' +
        '<label class="lbl">هدف الورد اليومي (صفحات)</label>' +
        '<input type="number" id="wd-target" min="1" max="604" value="' + w.target + '">' +
        '<div class="btnrow"><button class="btn small" id="wd-save">حفظ الهدف</button></div></div>'; })();
    var ws = $('#wd-save');
    if (ws) ws.onclick = function(){
      Wird.setTarget(parseInt($('#wd-target').value || '4', 10));
      toast('حُفظ هدف الورد'); draw();
    };
    $('#kh-save').onclick = function(){
      k.page = Math.max(1, Math.min(total, parseInt($('#kh-page').value||'1',10)));
      k.days = Math.max(1, Math.min(365, parseInt($('#kh-days').value||'30',10)));
      store.set('khatma', k); toast('حُفظ — تقبّل الله'); draw();
    };
  }
  draw();
}

/* ---------- سجل الصلوات ---------- */
function renderPrayerLog(){
  var v = $('#view');
  var log = store.get('prayerlog', {});
  var today = new Date().toDateString();
  var prayers = ZAD_PRAYERS.filter(function(p){return p.k!=='sunrise';});
  function streak(){
    var s = 0; var d = new Date();
    for (var i=0;i<365;i++){
      var key = d.toDateString();
      var row = log[key];
      if (row && prayers.every(function(p){return row[p.k];})) s++;
      else if (i>0) break;
      d.setDate(d.getDate()-1);
    }
    return s;
  }
  function draw(){
    var row = log[today] || {};
    v.innerHTML = '<div class="screen-head"><h1>سجل الصلوات</h1><p>علّم صلواتك المؤداة — سلسلة الأيام الكاملة: <b style="color:var(--gold)">'+streak()+'</b></p></div>' +
      '<div class="card">' + prayers.map(function(p){
        var on = !!row[p.k];
        return '<div class="tgl-row"><div><div class="tt">'+p.n+'</div></div>' +
          '<label class="switch"><input type="checkbox" data-k="'+p.k+'"'+(on?' checked':'')+'><i></i></label></div>';
      }).join('') + '</div>' +
      '<div class="muted center" style="font-size:12.5px;">«حافظوا على الصلوات والصلاة الوسطى»</div>';
    $$('#view input[data-k]').forEach(function(cb){
      cb.onchange = function(){
        log[today] = log[today] || {};
        log[today][cb.dataset.k] = cb.checked;
        store.set('prayerlog', log);
        if (prayers.every(function(p){return log[today][p.k];})) toast('يوم كامل — تقبّل الله');
        draw();
      };
    });
  }
  draw();
}

/* ---------- المزيد ---------- */
function renderMore(){
  var v = $('#view');
  v.innerHTML = '<div class="screen-head"><h1>المزيد</h1><p>أدواتك اليومية كلها هنا</p></div>' +
    '<div class="qgrid">' +
      qtile('beads','المسبحة','#/tasbih') + qtile('compass','القبلة','#/qibla') + qtile('moon','الأذكار','#/adhkar') +
      qtile('dua','الأدعية','#/duas') + qtile('story','قصص الأنبياء','#/stories') + qtile('khatma','الختمة','#/khatma') +
      qtile('log','سجل الصلوات','#/prayerlog') + qtile('bell','التنبيهات','#/settings') + qtile('gear','الإعدادات','#/settings') +
    '</div>' +
    '<div class="card tap" style="margin-top:14px;" onclick="location.hash=\'#/sources\'">' +
      '<div style="display:flex;align-items:center;gap:10px;"><span style="color:var(--gold)">'+ICONS.bookmark+'</span>' +
      '<div><b>المصادر والتراخيص</b><div class="muted" style="font-size:12px;margin-top:2px;">شفافية كاملة عن مصادر النصوص والصوتيات</div></div></div></div>';
}

/* ---------- الإعدادات ---------- */
function renderSettings(){
  var v = $('#view');
  var city = getCity();
  var method = getMethod();
  var adhan = store.get('adhan', '6');
  var vib = store.get('vibrate', true);
  var notif = store.get('notif', true);
  v.innerHTML = '<div class="screen-head"><h1>الإعدادات</h1></div>' +
    '<div class="card">' +
      '<label class="lbl">المدينة (لمواقيت الصلاة والقبلة)</label>' +
      '<select id="st-city">' + ZAD_CITIES.map(function(c){
        return '<option value="'+c.id+'"'+(c.id===city.id?' selected':'')+'>'+esc(c.name)+'</option>';}).join('') + '</select>' +
      '<label class="lbl">طريقة الحساب</label>' +
      '<select id="st-method">' + Object.keys(PrayTime.methods).map(function(k){
        return '<option value="'+k+'"'+(k===method?' selected':'')+'>'+esc(PrayTime.methods[k].name)+'</option>';}).join('') + '</select>' +
    '</div>' +
    '<div class="card">' +
      '<div class="tgl-row"><div><div class="tt">صوت الأذان</div></div>' +
        '<select id="st-adhan" style="width:auto;">' +
          '<option value="6"'+(adhan==='6'?' selected':'')+'>أذان صوت مميز (الأذان الافتراضي)</option>' +
          '<option value="1"'+(adhan==='1'?' selected':'')+'>أذان عام</option>' +
          '<option value="2"'+(adhan==='2'?' selected':'')+'>أذان مسجد الحسن الثاني</option>' +
          '<option value="3"'+(adhan==='3'?' selected':'')+'>أذان المسجد النبوي</option>' +
          '<option value="4"'+(adhan==='4'?' selected':'')+'>أذان عاقب عزيز</option>' +
          '<option value="5"'+(adhan==='5'?' selected':'')+'>أذان المسجد الحرام (مكة)</option>' +
        '</select></div>' +
      '<div class="btnrow"><button class="btn ghost small" id="st-preview">▶ استماع للأذان</button></div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="tgl-row"><div><div class="tt">تنبيهات الصلاة</div><div class="ts">تعمل والتطبيق مفتوح أو مثبّت</div></div>' +
        '<label class="switch"><input type="checkbox" id="st-notif"'+(notif?' checked':'')+'><i></i></label></div>' +
      (window.ZadNative && window.ZadNative.hasRemind ? '<div class="tgl-row"><div><div class="tt">تذكير بالتسبيح قبل الأذان</div><div class="ts">إشعار قبل كل أذان بـ 5 دقائق</div></div>' +
        '<label class="switch"><input type="checkbox" id="st-remind"'+(store.get('remind', true)?' checked':'')+'><i></i></label></div>' : '') +
      '<div class="tgl-row"><div><div class="tt">الاهتزاز</div><div class="ts">في المسبحة والأذكار</div></div>' +
        '<label class="switch"><input type="checkbox" id="st-vib"'+(vib?' checked':'')+'><i></i></label></div>' +
    '</div>' +
    '<div class="card tap" onclick="location.hash=\'#/sources\'"><b>المصادر والتراخيص</b></div>';
  $('#st-city').onchange = function(){
    var c = ZAD_CITIES.find(function(x){return x.id===this.value;}, this);
    if (c.id==='auto'){
      autoLocate(function(ok){ toast(ok ? 'حُدّد موقعك' : 'تعذر تحديد الموقع'); route(); });
    } else { store.set('city', c); toast('حُفظت المدينة'); }
  };
  $('#st-method').onchange = function(){ store.set('method', this.value); toast('حُفظت'); };
  $('#st-adhan').onchange = function(){ store.set('adhan', this.value); };
  var prevBtn = $('#st-preview');
  prevBtn.onclick = function(){
    if (window._adhanPrev){
      window._adhanPrev.pause(); window._adhanPrev.currentTime = 0; window._adhanPrev = null;
      prevBtn.textContent = '▶ استماع للأذان';
      return;
    }
    if (window._adhanPrev){ window._adhanPrev.pause(); window._adhanPrev.currentTime = 0; }
    window._adhanPrev = new Audio('assets/adhan' + store.get('adhan','6') + '.mp3');
    window._adhanPrev.onended = function(){ window._adhanPrev = null; prevBtn.textContent = '▶ استماع للأذان'; };
    window._adhanPrev.play().then(function(){
      prevBtn.textContent = '⏹ إيقاف';
    }).catch(function(){
      window._adhanPrev = null;
      toast('تعذر التشغيل');
    });
  };
  $('#st-notif').onchange = function(){
    var on = this.checked;
    if (on && 'Notification' in window){
      Notification.requestPermission().then(function(r){
        if (r==='granted'){ store.set('notif', true); toast('التنبيهات مفعّلة'); }
        else { store.set('notif', false); toast('رُفض إذن التنبيهات'); renderSettings(); }
      });
    } else { store.set('notif', on); }
    if (!on && window._adhanPrev){ try{window._adhanPrev.pause();}catch(e){} window._adhanPrev=null; }
  };
  if ($('#st-remind')) $('#st-remind').onchange = function(){ store.set('remind', this.checked); toast(this.checked ? 'تذكير التسبيح مفعّل' : 'تذكير التسبيح متوقف'); };
  $('#st-vib').onchange = function(){ store.set('vibrate', this.checked); };
}

/* ---------- المصادر ---------- */
function renderSources(){
  var v = $('#view');
  v.innerHTML = '<div class="row" style="border:none;"><span class="chev" onclick="history.back()" style="cursor:pointer;color:var(--gold)">'+ICONS.back+'</span>' +
    '<div class="grow"><div class="screen-head" style="margin:0;"><h1>المصادر والتراخيص</h1></div></div></div>' +
    '<ul class="src-page">' +
    '<li><b>نص القرآن (حفص وورش):</b> مصحف مجمع الملك فهد / Tanzil عبر quran-api (الملكية العامة Unlicense)، نص عثماني موثّق.</li>' +
    '<li><b>التفسير:</b> التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.</li>' +
    '<li><b>صحيح البخاري ومسلم:</b> نصوص الكتابين الصحيحين من قاعدة بيانات sunnah.com المفتوحة؛ المتون نصوص تراثية في الملكية العامة، والكتابان أصح كتب الحديث.</li>' +
    '<li><b>الأربعون النووية والأحاديث القدسية:</b> عبر hadith-api (الملكية العامة Unlicense) من مصادر sunnah.com.</li>' +
    '<li><b>التلاوات:</b> خدمة mp3quran.net المجانية — العفاسي وعبد الباسط والمنشاوي والحصري وماهر المعيقلي وعلي جابر (حفص)، وعمر القزابري ويونس اسويلص والعيون الكوشي وعبد المجيب بنكيران (ورش، المغرب). التشغيل يتطلب إنترنت، والتلاوات تُبثّ من خوادم mp3quran.net ولا تُضمَّن داخل التطبيق.</li>' +
    '<li><b>حقوق التلاوات:</b> موقع mp3quran.net يعلن في صفحة التواصل أن حقوق موقعه متاحة للجميع «حتى ولو كانت لإغراض تجارية»، ويسمح بنسخ أي مادة من الموقع أو استخدام روابطه.</li>' +
    '<li><b>تلاوة الآية الواحدة:</b> عند الاستماع لآية مفردة تُبثّ التلاوة من خدمة AlQuran Cloud (islamic.network) التي تسمح بالبث والتضمين للاستخدام الشخصي والتعليمي.</li>' +
    '<li><b>الأذان:</b> «أذان صوت مميز» (الافتراضي) — تسجيل «call to prayer» للمستخدم wshintani على FreeSound، رخصة CC0 (ملكية عامة، يمكن استخدامه بلا نسبة)؛ أُجريت عليه معالجة: إزالة الضجيج وضبط مستوى الصوت. «أذان عام» — تسجيل Beautiful adhan، رخصة CC0 (ملكية عامة، Wikimedia Commons، باسم Adam-synagda). «أذان مسجد الحسن الثاني» — تسجيل ميداني من الدار البيضاء، مرخّص برخصة المشاع الإبداعي CC BY-SA (Wikimedia Commons): يُستخدم مع النسبة إلى صاحبه Fraguando وليس في الملكية العامة. «أذان المسجد النبوي» — تسجيل من المدينة المنورة، مرخّص برخصة المشاع الإبداعي CC BY 3.0 (FreeSound/Wikimedia Commons، باسم ejaz215). «أذان عاقب عزيز» — مرخّص برخصة المشاع الإبداعي CC BY-SA 4.0 (Wikimedia Commons، باسم Atcovi). «أذان المسجد الحرام» — أذان المغرب من المسجد الحرام بمكة (فبراير 2012)، تسجيل 3omar Faruq، مرخّص برخصة المشاع الإبداعي CC BY 3.0 (Wikimedia Commons، تمت مراجعة الرخصة)؛ اقتُطع الأذان من التسجيل مع تخفيف الضجيج وضبط مستوى الصوت.</li>' +
    '<li><b>الأذكار والأدعية:</b> من حصن المسلم ونصوص القرآن والسنة الصحيحة.</li>' +
    '<li><b>مواقيت الصلاة:</b> تُحسب على جهازك بدون إنترنت (خوارزمية PrayTimes، ملكية عامة) بزوايا وزارة الأوقاف المغربية افتراضيًا.</li>' +
    '<li><b>الخطوط:</b> Amiri وTajawal — رخصة الخطوط المفتوحة OFL.</li>' +
    '</ul>' +
    '<div class="muted center" style="font-size:12px;margin-top:10px;">صلوات — صُنع بحب. «من دَلَّ على خيرٍ فله مثل أجر فاعله»</div>';
}
