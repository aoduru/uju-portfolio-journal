/* ============================================================
   materiality — paper stickers and glossy prints that answer one light.
   Pairs with css/materiality.css. Decorative only: everything it adds is
   aria-hidden and takes no clicks, so the book reads and works the same
   without it.
   ============================================================ */
(function () {
  'use strict';

  var book = document.getElementById('book');
  if (!book) return;
  /* ?thick=0 shows the book without the thickness layer, for comparing. */
  if (new URLSearchParams(location.search).get('thick') === '0') document.documentElement.classList.add('thin');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  function num(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isNaN(v) ? fallback : v;
  }
  function el(cls, parent) {
    var d = document.createElement('span');
    d.className = cls;
    d.setAttribute('aria-hidden', 'true');
    parent.appendChild(d);
    return d;
  }

  /* ---------- paper stickers and glossy prints ----------
     The light follows the pointer across the whole PAGE, not just the
     sticker: a star the size of a thumbnail would barely react if you had to
     hover on it. Each sticker reads where the pointer is relative to itself:
       --rx/--ry  how far it tilts toward the light (degrees, capped)
       --sx/--sy  where its shadow falls: away from the light (px)
     Pointer events are throttled to one write per animation frame. */
  function addSticker(host, cls) {
    var s = el('sticker ' + cls, host);
    el('sticker__art', s);
    return s;
  }
  var stickers = [];
  var ask = document.querySelector('.ask');
  var contact = document.querySelector('.contact-label');
  if (ask) stickers.push(addSticker(ask, 'sticker--ask'));
  if (contact) stickers.push(addSticker(contact, 'sticker--contact'));

  /* Glossy prints: the portrait and the art. Stars stay matte. */
  var portrait = document.querySelector('.portrait');
  if (portrait) el('photo-gloss', portrait);
  Array.prototype.forEach.call(document.querySelectorAll('.envelope__prints > img'), function (img) {
    var w = document.createElement('span');
    w.className = 'print';
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    el('photo-gloss', w);
  });
  /* The hidden lists are what an envelope's card clones, so a gloss added
     here travels into every card. */
  Array.prototype.forEach.call(document.querySelectorAll('.art-piece'), function (b) {
    el('photo-gloss', b);
  });
  /* The full-size piece is built when the card opens; wrap it as it lands. */
  var cardBody = document.getElementById('insertBody');
  if (cardBody && window.MutationObserver) {
    new MutationObserver(function () {
      var img = cardBody.querySelector('img.insert__art');
      if (!img || img.parentNode.classList.contains('insert__print')) return;
      var w = document.createElement('span');
      w.className = 'insert__print';
      img.parentNode.insertBefore(w, img);
      w.appendChild(img);
      el('photo-gloss', w);
    }).observe(cardBody, { childList: true });
  }
  var glosses = document.getElementsByClassName('photo-gloss');   // live: includes cards

  if (!finePointer || reduced) return;

  var pending = null;
  function track(e) {
    if (pending) { pending = e; return; }
    pending = e;
    requestAnimationFrame(function () {
      var ev = pending; pending = null;
      var tilt = num('--sticker-tilt', 14), reach = num('--sticker-shadow', 6);
      stickers.forEach(function (s) {
        var flat = s.closest('.face__flat');
        if (!flat || flat.closest('.face').getAttribute('aria-hidden') === 'true') return;
        var r = s.getBoundingClientRect();
        var nx = (ev.clientX - (r.left + r.width / 2)) / (window.innerWidth / 3);
        var ny = (ev.clientY - (r.top + r.height / 2)) / (window.innerHeight / 3);
        nx = Math.max(-1, Math.min(1, nx)); ny = Math.max(-1, Math.min(1, ny));
        s.classList.add('is-tracking');
        /* Tilt toward the lamp; shadow falls away from it. */
        s.style.setProperty('--ry', (nx * tilt).toFixed(2));
        s.style.setProperty('--rx', (-ny * tilt).toFixed(2));
        s.style.setProperty('--sx', (-nx * reach).toFixed(1) + 'px');
        s.style.setProperty('--sy', (2 - ny * reach).toFixed(1) + 'px');
      });
      /* One lamp for every glossy print on screen. Hidden ones (a turned
         page, a closed envelope's list) measure 0 wide and are skipped. */
      Array.prototype.forEach.call(glosses, function (g) {
        var r = g.getBoundingClientRect();
        if (!r.width) return;
        var f = g.closest('.face');
        if (f && f.getAttribute('aria-hidden') === 'true') return;
        var gx = (ev.clientX - r.left) / r.width, gy = (ev.clientY - r.top) / r.height;
        g.style.setProperty('--px', (Math.max(-.2, Math.min(1.2, gx)) * 100) + '%');
        g.style.setProperty('--py', (Math.max(-.2, Math.min(1.2, gy)) * 100) + '%');
      });
    });
  }
  function rest() {
    stickers.forEach(function (s) {
      s.classList.remove('is-tracking');
      s.style.setProperty('--rx', 0); s.style.setProperty('--ry', 0);
      s.style.removeProperty('--sx'); s.style.removeProperty('--sy');
    });
  }
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerleave', rest);
})();
