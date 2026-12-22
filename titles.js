/* Scroll-driven section titles: the section name appears huge in the middle of the screen,
   then shrinks into the corner as a label, and the heading + details fade in after it. */
(function(){
  var heads = [].slice.call(document.querySelectorAll('main > section .sh'));
  if (!heads.length) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = heads.map(function(sh){
    sh.classList.remove('rv'); sh.classList.add('stage');
    var tag = sh.querySelector('.tag');
    return tag ? {sh: sh, tag: tag, w: 0, h: 0, S: 1} : null;
  }).filter(Boolean);
  var vw = innerWidth, vh = innerHeight, ticking = false;
  var ease = function(t){ return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2; };
  var clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };

  function measure(){
    vw = innerWidth; vh = innerHeight;
    items.forEach(function(it){
      it.tag.style.transform = 'none';
      it.w = it.tag.offsetWidth; it.h = it.tag.offsetHeight;
      it.S = Math.max(1, Math.min(vw * (vw < 700 ? .8 : .6) / it.w, 24));
    });
    update();
  }
  function update(){
    ticking = false;
    items.forEach(function(it){
      var r = it.sh.getBoundingClientRect();
      if (r.top > vh * 1.3 || r.bottom < -vh * .3) { it.tag.style.opacity = r.top > 0 ? 0 : 1; return; }
      var u = still ? 1 : clamp((vh * .94 - r.top) / (vh * .94 - vh * .13));
      var fade = clamp(u / .1);                       // appears
      var e = ease(clamp((u - .42) / .43));           // holds big, then shrinks to the corner
      var d = clamp((u - .72) / .28);                 // details come last
      var S = it.S + (1 - it.S) * e;
      var sx = (vw - it.w * it.S) / 2, sy = (vh - it.h * it.S) / 2;
      var ex = ease(clamp((u - .4) / .36));   // slides left a little ahead of the shrink
      var tx = (1 - ex) * (sx - r.left), ty = (1 - e) * (sy - r.top);
      var big = e < .98;
      it.tag.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + S.toFixed(3) + ')';
      it.tag.style.opacity = (u >= 1 || e >= 1) ? 1 : fade.toFixed(2);
      it.tag.classList.toggle('big', big);
      it.sh.style.setProperty('--d', (d).toFixed(3));
    });
  }
  function req(){ if (!ticking){ ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', req, {passive:true});
  addEventListener('resize', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();

  /* service cards: float gently, tilt toward the pointer, light up purple on hover */
  var cards = document.querySelectorAll('.sv');
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  cards.forEach(function(c, i){
    c.style.setProperty('--fd', (i * -.9) + 's');
    if (!fine || still) return;
    c.addEventListener('pointermove', function(e){
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      c.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 14).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 16).toFixed(2) + 'deg) translateY(-6px) scale(1.02)';
    });
    c.addEventListener('pointerleave', function(){ c.style.transform = ''; });
  });
})();
