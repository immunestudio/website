/* service cards: float gently, tilt toward the pointer, light up purple on hover */
(function(){
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
