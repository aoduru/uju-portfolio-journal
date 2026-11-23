/* ============================================================
   flatPage — what a phone gets instead of the book

   The stylesheet does nearly all of this. Its phone block collapses the 3D
   scaffold with display:contents, so the ten faces stop being leaves of a
   book and become ordinary blocks stacked down the page, in DOM order, which
   is already reading order. Nothing is cloned and nothing is reordered, so
   every hook cardOverlay.js reaches for is still the one and only element
   with that slug, and case studies open exactly as they do on a desktop.

   That leaves four things CSS cannot do, and they are the whole of this file:
   stop the book engine from fighting a layout it no longer drives, make the
   tabs scroll instead of turn pages, answer a deep link, and keep the current
   tab lit as you scroll.

   WHY NOT A PAGER. This replaced a working Apple-Books-style slide pager, so
   the reason is recorded next to the thing it replaced, in the CSS block.
   Short version: a fixed-size panel has to crop tall content or shrink the
   type, and a phone has eighteen art pieces to show.
   ============================================================ */
(function (global) {
  'use strict';

  /* The sticky tab row, with a little air. Kept in step with
     scroll-margin-top in the phone block -- a jump that lands a few pixels
     under the nav is a jump that looks broken. */
  var BAR = 62;

  function FlatPage(engine) {
    this.engine = engine;
    this.faces  = Array.prototype.slice.call(engine.root.querySelectorAll('.face'));
    this.links  = Array.prototype.slice.call(document.querySelectorAll('[data-goto]'));
    this.active = false;
    this._tick  = null;
    this._bind();
  }

  /* Link i is section i + 1, and a section begins on the LEFT page of its
     spread -- face 2i + 1. This is the book's own arithmetic rather than a
     second list of section names, so the two can never drift apart. */
  FlatPage.prototype.faceFor = function (page) {
    for (var i = 0; i < this.links.length; i++) {
      if (this.links[i].dataset.goto === page) return this.faces[2 * i + 1];
    }
    return this.faces[0];
  };

  /* The same mapping backwards, for the spy: faces 1-2 are section 0, faces
     3-4 section 1, and so on. Face 0 is the cover, which no tab owns. */
  FlatPage.prototype.sectionOf = function (faceIndex) {
    if (faceIndex < 1) return -1;
    return Math.min(this.links.length - 1, Math.floor((faceIndex - 1) / 2));
  };

  FlatPage.prototype.setActive = function (on) {
    if (on === this.active) return;
    this.active = on;
    /* The engine keeps its index and its routes -- it simply stops posing a
       book that is not on screen. Turning it back on re-lays it out. */
    this.engine.setEnabled(!on);
    document.documentElement.classList.toggle('is-flat', on);
    if (on) this._spy();
    else this._light(-1);
  };

  FlatPage.prototype.goToPage = function (page, smooth) {
    var el = this.faceFor(page);
    if (!el) return;
    el.scrollIntoView({
      behavior: smooth === false ? 'auto' : 'smooth',
      block: 'start'
    });
    /* Light the tab from the NAME, not from geometry. A smooth scroll has not
       moved anything yet at this point, so asking the spy would light
       whatever is still on screen -- the section being left. The press gets
       its answer immediately, and the spy corrects it later only if the
       reader scrolls away. */
    var n = -1;
    for (var i = 0; i < this.links.length; i++) {
      if (this.links[i].dataset.goto === page) n = i;
    }
    this._light(n);
  };

  FlatPage.prototype.toTop = function (smooth) {
    global.scrollTo({ top: 0, behavior: smooth === false ? 'auto' : 'smooth' });
  };

  /* Which section is under the top of the screen. This reads geometry every
     time rather than tracking scroll offsets, so a tab jump, a flick and a
     dragged scrollbar all end up agreeing without needing to be told apart. */
  FlatPage.prototype._spy = function () {
    if (!this.active) return;
    var best = 0, i, top;
    for (i = 0; i < this.faces.length; i++) {
      top = this.faces[i].getBoundingClientRect().top;
      if (top - BAR - 2 <= 0) best = i;
      else break;
    }
    /* The last section is shorter than a screen, so the document bottoms out
       while Contact is still halfway down it -- it would never reach the top
       of the viewport and so would never light. At the end of the page, the
       end is where you are. */
    var d = document.documentElement;
    if (global.innerHeight + global.scrollY >= d.scrollHeight - 2) {
      best = this.faces.length - 1;
    }

    this._light(this.sectionOf(best));
  };

  FlatPage.prototype._light = function (section) {
    this.links.forEach(function (a, n) {
      if (n === section) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  };

  /* Throttled on a timer rather than requestAnimationFrame. rAF is the usual
     choice and is wrong here twice over: it does not run in a backgrounded
     tab, so a scroll that starts there leaves _tick set and the spy wedged
     for good, and lighting a tab is not worth a 60fps budget anyway. A timer
     fires regardless and 8 updates a second is more than the eye asks of a
     highlight. */
  FlatPage.prototype._bind = function () {
    var self = this;
    global.addEventListener('scroll', function () {
      if (!self.active || self._tick) return;
      self._tick = global.setTimeout(function () {
        self._tick = null;
        self._spy();
      }, 120);
    }, { passive: true });
  };

  global.FlatPage = FlatPage;
}(window));
