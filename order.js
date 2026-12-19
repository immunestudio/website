(function(){
  var $ = function(id){ return document.getElementById(id); };
  var of = $('of'), cf = $('cf'), ctc = $('ctc');
  if (!of || !cf || !ctc) return;
  var tabs = document.querySelectorAll('.ctabs button');
  var radios = of.querySelectorAll('input[name="pkg"]');
  var PKG = {
    starter: ['2 Professional Reels','4 Social Media Poster Designs','4 Captions & Hashtag Sets','Basic Content Planning','Monthly Performance Overview'],
    pro: ['4 Professional Reels','8 Social Media Poster Designs','8 Captions & Hashtag Sets','Monthly Content Calendar','Creative Direction & Content Strategy','Basic Page Management','Monthly Performance Report'],
    premium: ['8 Professional Reels','12 Social Media Poster Designs','12 Captions & Hashtag Sets','Monthly Content Strategy','Creative Campaign Planning','Professional Video Editing & Motion Graphics','Social Media Page Management','Audience Engagement Monitoring','Monthly Analytics & Growth Report']
  };
  var REV = {starter:2, pro:2, premium:3};
  var lastAuto = '';

  function fmt(n){ return Math.round(n).toLocaleString('en-US') + ' BDT'; }
  function iso(d){ var m = d.getMonth()+1, day = d.getDate(); return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(day<10?'0':'')+day; }
  function show(which){
    var fin = which === 'fin';
    of.hidden = !fin; cf.hidden = fin;
    ctc.classList.toggle('fin', fin);
    tabs.forEach(function(t){ var on = t.dataset.t === which; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
  }
  tabs.forEach(function(t){ t.addEventListener('click', function(){ show(t.dataset.t); }); });

  // terms copied from the pricing section so they stay identical
  var src = document.querySelectorAll('#terms ol li'), tb = $('o-terms');
  src.forEach(function(li){ var c = li.cloneNode(true); tb.appendChild(c); });

  // defaults
  var today = iso(new Date());
  $('o-ad').value = today; $('o-sdt').value = today; $('o-sd').value = today;

  function selected(){ for (var i=0;i<radios.length;i++) if (radios[i].checked) return radios[i]; return null; }

  function calc(){
    var r = selected(), months = +$('o-du').value, out = $('o-loc').value === 'out';
    // end date
    var sd = $('o-sd').value;
    if (sd) { var d = new Date(sd + 'T00:00:00'); d.setMonth(d.getMonth() + months); d.setDate(d.getDate() - 1); $('o-ed').value = iso(d); }
    if (!r) { $('o-tot').textContent = 'Select a package'; $('o-calc').textContent = 'Including any applicable surcharge'; ['o-p1','o-p2','o-p3'].forEach(function(k){ $(k).textContent = '–'; }); return null; }
    var base = +r.dataset.fee * months, total = base * (out ? 1.3 : 1);
    $('o-tot').textContent = fmt(total);
    $('o-calc').textContent = r.dataset.name + ': ' + (+r.dataset.fee).toLocaleString('en-US') + ' × ' + months + (months>1?' months':' month') + (out ? ' + 30% outside-Dhaka surcharge' : '');
    $('o-p1').textContent = fmt(total*.3); $('o-p2').textContent = fmt(total*.2); $('o-p3').textContent = fmt(total*.5);
    return {total: total, name: r.dataset.name, key: r.value, months: months, out: out};
  }

  function scopeText(key){
    return PKG[key].map(function(x){ return '• ' + x; }).join('\n') + '\n• ' + REV[key] + ' free revisions (extra revisions BDT 500 each)';
  }
  function pick(key){
    radios.forEach(function(r){ r.checked = r.value === key; });
    var sc = $('o-sc'), next = scopeText(key);
    if (!sc.value.trim() || sc.value === lastAuto) { sc.value = next; lastAuto = next; }
    calc();
  }
  radios.forEach(function(r){ r.addEventListener('change', function(){ pick(r.value); }); });
  ['o-du','o-loc','o-sd'].forEach(function(k){ $(k).addEventListener('input', calc); });
  $('o-sg').addEventListener('input', function(){ $('o-sigp').textContent = this.value.trim() || 'Your signature'; $('o-sigp').classList.toggle('on', !!this.value.trim()); });

  // pricing buttons open the order form with that package chosen
  document.querySelectorAll('[data-order]').forEach(function(a){
    a.addEventListener('click', function(){ show('fin'); pick(a.dataset.order); });
  });
  if (location.hash === '#order') show('fin');

  function build(c){
    var pay = [].map.call(of.querySelectorAll('input[name="pay"]:checked'), function(x){ return x.value; });
    return [
      'CLIENT SERVICE AGREEMENT – Immune Studio',
      '',
      '01 CLIENT INFORMATION',
      'Client / business: ' + $('o-biz').value.trim(),
      'Authorized representative: ' + $('o-rep').value.trim(),
      'Phone: ' + $('o-ph').value.trim(),
      'Email: ' + $('o-em').value.trim(),
      'Agreement date: ' + $('o-ad').value,
      '',
      '02 PACKAGE',
      c.name,
      '',
      '03 SCOPE & CONTRACT PERIOD',
      $('o-sc').value.trim(),
      'Start: ' + $('o-sd').value + ' | End: ' + $('o-ed').value + ' (' + c.months + (c.months>1?' months':' month') + ')',
      'Shoot location: ' + (c.out ? 'Outside Dhaka (+30% surcharge)' : 'Inside Dhaka'),
      '',
      '04 PAYMENT (BDT)',
      'Total agreed fee: ' + $('o-tot').textContent,
      '30% advance (before the shoot): ' + $('o-p1').textContent,
      '20% second payment (shoot day): ' + $('o-p2').textContent,
      '50% final payment (after delivery): ' + $('o-p3').textContent,
      'Payment methods: ' + (pay.length ? pay.join(', ') : 'to be confirmed'),
      '',
      '05 TERMS & CONDITIONS: accepted',
      '',
      '06 SIGNED BY: ' + $('o-sg').value.trim() + ' on ' + $('o-sdt').value
    ].join('\n');
  }

  var via = 'wa';
  of.querySelectorAll('button[type="submit"]').forEach(function(b){ b.addEventListener('click', function(){ via = b.dataset.via; }); });
  of.addEventListener('submit', function(e){
    e.preventDefault();
    var err = $('o-err'), c = calc(), msg = '';
    var req = ['o-biz','o-rep','o-ph','o-em','o-ad','o-sc','o-sd','o-sg','o-sdt'];
    for (var i=0;i<req.length;i++){ if (!$(req[i]).value.trim()){ msg = 'Please fill in every field.'; $(req[i]).focus(); break; } }
    if (!msg && !/^\S+@\S+\.\S+$/.test($('o-em').value.trim())){ msg = 'Please enter a valid email address.'; $('o-em').focus(); }
    if (!msg && !c) msg = 'Please select a service package.';
    if (!msg && !$('o-ag').checked) msg = 'Please accept the terms & conditions to continue.';
    if (msg){ err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;
    var text = build(c);
    if (via === 'mail') location.href = 'mailto:immunestudio.info@gmail.com?subject=' + encodeURIComponent('Order: ' + c.name + ' – ' + $('o-biz').value.trim()) + '&body=' + encodeURIComponent(text);
    else window.open('https://wa.me/8801942319600?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  window.__order = {show: show, pick: pick};
})();
