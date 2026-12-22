(function(){
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // marquee + year
  var words = ['Real estate','E-commerce','Restaurants','Showrooms','Agency','Resorts','Factories','Garments','Startups','SMEs'];
  var t = document.getElementById('track');
  t.innerHTML = words.concat(words).map(function(w){return '<span>'+w+'</span>';}).join('');
  document.getElementById('yr').textContent = new Date().getFullYear();

  // whatsapp form
  document.getElementById('cf').addEventListener('submit', function(e){
    e.preventDefault();
    var msg = 'Hello Immune Studio, I am ' + n.value + '.\nBusiness: ' + b.value + '\n' + (m.value || 'I would like to start a project.');
    window.open('https://wa.me/8801942319600?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  // scroll reveal
  var io = new IntersectionObserver(function(es){
    es.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target); } });
  }, {threshold:.12});
  document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });

  // section backdrop: whichever section crosses the middle of the screen sets <html data-sec>,
  // and the CSS blends the black backdrop to that section's red/black/white mood
  var secIo = new IntersectionObserver(function(es){
    es.forEach(function(x){ if (x.isIntersecting) document.documentElement.setAttribute('data-sec', x.target.id === 'home' ? 'home' : x.target.id); });
  }, {rootMargin:'-50% 0px -50% 0px'});
  document.querySelectorAll('#home, #intro, #services, #work, #results, #process, #pricing, #faq, #contact').forEach(function(s){ secIo.observe(s); });
  // the footer is short, so its top never reaches mid-screen: switch once half of it is visible
  var ft = document.getElementById('footer');
  if (ft) new IntersectionObserver(function(es){
    var cur = document.documentElement.getAttribute('data-sec');
    if (es[0].isIntersecting) document.documentElement.setAttribute('data-sec', 'footer');
    else if (cur === 'footer') document.documentElement.setAttribute('data-sec', 'contact');
  }, {threshold:.5}).observe(ft);

  // ---- page background: drifting dotted wave (reference 1) ----
  var bg = document.getElementById('bg'), bx = bg.getContext('2d'), BW, BH, mx = -999, my = -999;
  function sizeBg(){ BW = bg.width = innerWidth; BH = bg.height = innerHeight; }
  sizeBg(); addEventListener('resize', sizeBg);
  addEventListener('pointermove', function(e){ mx = e.clientX; my = e.clientY; });
  var PA = [41,0,68], PB = [65,4,69];   // #290044, #410445
  var DOT = {home:PA,intro:PA,services:PB,work:PA,results:PB,process:PA,pricing:PB,faq:PA,contact:PB,footer:PA}, dc = PA.slice();
  function wave(time){
    var s = 20, tt = time * 0.00022;
    // dot colour eases between two purples depending on the section on screen
    var sec = document.documentElement.getAttribute('data-sec'), tgt = DOT[sec] || DOT.home;
    for (var q = 0; q < 3; q++) dc[q] += (tgt[q] - dc[q]) * 0.05;
    bx.clearRect(0, 0, BW, BH);   // transparent: the .bgfx backdrop (changes per section) shows through
    for (var y = 0; y < BH + s; y += s) {
      for (var x = 0; x < BW + s; x += s) {
        var z = Math.sin(x * 0.007 + tt * 3) * Math.cos(y * 0.005 - tt * 2) + Math.sin((x + y) * 0.004 + tt);
        var k = (z + 2) / 4;                       // 0..1
        var dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy);
        var lift = d < 150 ? (1 - d / 150) : 0;     // dots swell near the pointer
        var r = 0.5 + k * 1.5 + lift * 1.6;
        bx.fillStyle = lift > 0.15 ? 'rgba(243,243,243,' + (0.3 + lift * 0.65) + ')' : 'rgba(' + dc[0].toFixed(0) + ',' + dc[1].toFixed(0) + ',' + dc[2].toFixed(0) + ',' + (0.35 + k * 0.65).toFixed(2) + ')';
        bx.beginPath(); bx.arc(x, y + (z - 1) * 7, r, 0, 6.283); bx.fill();
      }
    }
    if (!still) requestAnimationFrame(wave);
  }
  requestAnimationFrame(wave);

  // ---- header: moving constellation network, hover creates links (reference 2) ----
  var nc = document.getElementById('net'), nx = nc.getContext('2d'), W, H, pts = [], pm = {x:-999, y:-999, on:false};
  function sizeNet(){
    var r = nc.parentElement.getBoundingClientRect();
    W = nc.width = r.width; H = nc.height = r.height;
    var n = Math.min(110, Math.floor(W * H / 14000)); pts = [];
    for (var i = 0; i < n; i++) pts.push({x:Math.random()*W, y:Math.random()*H, vx:(Math.random()-.5)*.35, vy:(Math.random()-.5)*.35, r:Math.random()*1.6+.8});
  }
  sizeNet(); addEventListener('resize', sizeNet);
  nc.addEventListener('pointermove', function(e){ var r = nc.getBoundingClientRect(); pm.x = e.clientX - r.left; pm.y = e.clientY - r.top; pm.on = true; });
  nc.addEventListener('pointerleave', function(){ pm.on = false; });
  nc.addEventListener('click', function(){ for (var i = 0; i < 4; i++) pts.push({x:pm.x, y:pm.y, vx:(Math.random()-.5)*1.6, vy:(Math.random()-.5)*1.6, r:2}); if (pts.length > 150) pts.splice(0, 4); });
  function net(){
    nx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      var near = 0;
      if (pm.on) {
        var dx = pm.x - p.x, dy = pm.y - p.y, d = Math.sqrt(dx*dx + dy*dy);
        if (d < 190) { near = 1 - d / 190; p.x += dx * 0.004 * near; p.y += dy * 0.004 * near;
          nx.strokeStyle = 'rgba(255,255,255,' + near * .75 + ')'; nx.lineWidth = 1;
          nx.beginPath(); nx.moveTo(p.x, p.y); nx.lineTo(pm.x, pm.y); nx.stroke(); }
      }
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dd = ax*ax + ay*ay;
        if (dd < 17000) { nx.strokeStyle = 'rgba(255,255,255,' + (1 - dd / 17000) * (.28 + near * .5) + ')'; nx.lineWidth = .7;
          nx.beginPath(); nx.moveTo(p.x, p.y); nx.lineTo(q.x, q.y); nx.stroke(); }
      }
      nx.fillStyle = 'rgba(255,255,255,' + (.55 + near * .45) + ')';
      nx.shadowColor = '#fff'; nx.shadowBlur = near ? 12 : 4;
      nx.beginPath(); nx.arc(p.x, p.y, p.r + near * 2, 0, 6.283); nx.fill();
    }
    nx.shadowBlur = 0;
    if (!still) requestAnimationFrame(net);
  }
  net();

  // ---- 3D logo: stacked slices give real thickness; header hover tilts it ----
  var sp = document.querySelector('.logo3d .spin'), tl = document.querySelector('.logo3d .tilt');
  if (sp) {
    var f = sp.querySelector('img'), N = 30;
    for (var i = 0; i < N; i++) {
      var im = i ? f.cloneNode() : f, face = (i === 0 || i === N - 1);
      im.style.transform = 'translateZ(calc(var(--t) * ' + ((N / 2 - i) * 1.15).toFixed(2) + '))';
      if (i) { im.src = 'assets/immune-symbol-side.png'; im.style.filter = 'brightness(' + (face ? .8 : (.7 + .5 * (1 - i / N)).toFixed(2)) + ')'; }
      if (face && i) im.src = 'assets/immune-symbol-silver.png';
      if (i) sp.appendChild(im);
    }
    var hd = document.querySelector('.logo3d');
    hd.addEventListener('pointermove', function(e){
      var r = hd.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
      tl.style.transform = 'rotateX(' + (-ny * 16).toFixed(1) + 'deg) rotateY(' + (nx * 20).toFixed(1) + 'deg)';
    });
    hd.addEventListener('pointerleave', function(){ tl.style.transform = ''; });
  }

  // ---- our work: sticky category story + staggered posters ----
  var cats = [].slice.call(document.querySelectorAll('.sc-cat')), panels = [].slice.call(document.querySelectorAll('.sc-p')),
      navb = [].slice.call(document.querySelectorAll('.sc-nav button')), scn = document.getElementById('scn'), scb = document.getElementById('scb'),
      figs = [].slice.call(document.querySelectorAll('.sc-fig')), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setCat(k){
    panels.forEach(function(p, i){ p.classList.toggle('on', i === k); });
    navb.forEach(function(x, i){ x.classList.toggle('on', i === k); });
    if (scn) scn.textContent = ('0' + (k + 1)).slice(-2);
    if (scb) scb.style.width = ((k + 1) / cats.length * 100) + '%';
  }
  if (cats.length) {
    setCat(0);
    var cio = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting) setCat(+x.target.getAttribute('data-k')); }); }, {rootMargin: '-40% 0px -45% 0px'});
    cats.forEach(function(c){ cio.observe(c); });
    navb.forEach(function(b){ b.addEventListener('click', function(){ cats[+b.getAttribute('data-k')].scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}); }); });
    var rio = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting) { x.target.classList.add('in'); rio.unobserve(x.target); } }); }, {threshold: .12, rootMargin: '0px 0px -6% 0px'});
    figs.forEach(function(f){ rio.observe(f); });
    // gentle parallax between posters + thread progress
    var ticking = false, thread = document.querySelector('.thread');
    function frame(){
      ticking = false; var vh = innerHeight;
      if (!reduce && innerWidth > 640) figs.forEach(function(f){
        var r = f.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        f.style.setProperty('--py', ((vh / 2 - (r.top + r.height / 2)) * parseFloat(f.getAttribute('data-s') || .06) * .5).toFixed(1) + 'px');
      });
      if (thread) { var t = thread.getBoundingClientRect(); thread.style.setProperty('--p', Math.max(0, Math.min(1, (vh * .55 - t.top) / t.height)).toFixed(3)); }
    }
    addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, {passive: true});
    addEventListener('resize', frame); frame();
    document.querySelectorAll('.sc-cat.mdl').forEach(function(row){
      row.addEventListener('pointermove', function(e){
        var c = e.target.closest('.ph'); if (!c) return;
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 10).toFixed(1) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 8).toFixed(1) + 'deg');
        c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      });
      row.addEventListener('pointerout', function(e){ var c = e.target.closest('.ph'); if (c) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
    });
  }
  var lb = document.getElementById('lb'), lbi = lb.querySelector('img');
  document.getElementById('work').addEventListener('click', function(e){
    var c = e.target.closest('.sc-fig'); if (!c) return;
    var im = c.querySelector('img'); lbi.src = im.currentSrc || im.src; lbi.alt = im.alt; lb.hidden = false;
  });
  lb.addEventListener('click', function(){ lb.hidden = true; });
  addEventListener('keydown', function(e){ if (e.key === 'Escape') lb.hidden = true; });
})();
