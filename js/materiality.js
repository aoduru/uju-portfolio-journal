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

  /* ---------- bookmark flags ----------
     One flag per tab, stuck to the page where that section begins: section
     k's right-hand page is leaf k's front, so its flag hangs off leaf k.
     Contact is the back cover, the far side of the last leaf. */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#tabs [data-goto]'));
  var leavesEl = Array.prototype.slice.call(book.querySelectorAll('.leaf'));
  var FLAG = [
    { c: '#DCE7D6', y: '10%', r: '-2deg' },
    { c: '#E8D49A', y: '27%', r: '1.5deg' },
    { c: '#C9B6D6', y: '44%', r: '-1deg' },
    { c: '#A9C6D9', y: '61%', r: '2deg' },
    { c: '#E7B9A6', y: '78%', r: '-1.5deg' }
  ];
  var flagEls = [];
  if (tabs.length && leavesEl.length) {
    tabs.forEach(function (t, k) {
      var leaf = leavesEl[Math.min(k + 1, leavesEl.length - 1)];
      var f = document.createElement('button');
      f.type = 'button';
      f.className = 'flag';
      f.dataset.flag = t.dataset.goto;
      var look = FLAG[k % FLAG.length];
      f.style.cssText = '--c:' + look.c + ';--y:' + look.y + ';--r:' + look.r;
      var label = t.textContent.trim();
      f.setAttribute('aria-label', label);
      f.innerHTML = '<span class="flag__f" aria-hidden="true"></span><span class="flag__b" aria-hidden="true"></span>';
      f.firstChild.textContent = label; f.lastChild.textContent = label;
      f.addEventListener('click', function (e) {
        e.stopPropagation();          // not a page turn, and not a click-away
        if (window.book) window.book.goToPage(t.dataset.goto);
      });
      leaf.appendChild(f);
      flagEls.push(f);
    });
    document.documentElement.classList.add('has-flags');
    book.addEventListener('book:change', function (e) {
      flagEls.forEach(function (f) {
        if (f.dataset.flag === e.detail.page) f.setAttribute('aria-current', 'page');
        else f.removeAttribute('aria-current');
      });
    });
    /* The tab column was what the book was fitted around; refit for flags. */
    if (window.book && window.book.layout) window.book.layout(false);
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
