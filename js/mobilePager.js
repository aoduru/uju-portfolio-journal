/* ============================================================
   mobilePager — what a phone gets instead of the book

   A phone does not get the 3D book. It gets the ten page FACES laid end to
   end in reading order and slid through horizontally, the way Apple Books
   does in its slide mode. The faces are the same elements the book uses, not
   copies: the stylesheet re-lays them out at phone width and this file drives
   the track. Nothing is cloned, so every hook cardOverlay.js reaches for is
   still the one and only element with that slug.

   Why a slide and not a turn. A real page curl is a non-affine deformation --
   CSS maps planes to planes and cannot bend one, so a true curl needs a WebGL
   mesh, which means rendering text to a texture and losing selection, search
   and screen readers. A rigid 3D turn was the other option and it is what
   desktop does. On a phone the slide wins for a reason beyond taste: it uses
   no 3D at all, so none of WebKit's preserve-3d behaviour is in play.

   READING ORDER IS FREE. The faces in DOM order are
     leaf0 recto, leaf0 verso, leaf1 recto, leaf1 verso, ...
   which is cover, About left, About right, Case Studies left, ... — exactly
   the order you would read them. The book's own structure is the pager's
   running order; there is no second list to keep in step.

   STATES vs PANELS. The engine counts six states (a shut cover, four spreads,
   a shut back). The pager counts ten panels, because a phone shows one page
   where a desktop shows two. A spread's two panels share one route, so paging
   within a spread moves no history and paging across one does:

     panel 0      -> state 0         the cover
     panel 1..9   -> ceil(panel / 2) the spread that page belongs to
     state 0      -> panel 0
     state 1..5   -> panel 2s - 1    the left page of that spread
   ============================================================ */
(function (global) {
  'use strict';

  var SNAP = 320;          /* ms for a released drag to finish or spring back */
  var EASE = 'cubic-bezier(.22,.61,.36,1)';
  var TAKE = 0.22;         /* fraction of a screen that commits the turn */
  var FLICK = 0.45;        /* px/ms that commits it regardless of distance */

  function MobilePager(engine, opts) {
    this.engine = engine;
    this.opts   = opts || {};
    this.stage  = engine.stage;
    this.track  = engine.root;                 // #book, the strip itself
    this.faces  = Array.prototype.slice.call(this.track.querySelectorAll('.face'));
    this.N      = this.faces.length;
    this.panel  = 0;
    this.active = false;
    this.w      = 0;

    this._syncing = false;
    this._bind();
  }

  MobilePager.panelToState = function (p) { return p === 0 ? 0 : Math.ceil(p / 2); };
  MobilePager.stateToPanel = function (s) { return s === 0 ? 0 : s * 2 - 1; };

  /* ---------- turning it on and off ---------- */
  MobilePager.prototype.setActive = function (on) {
    if (on === this.active) return;
    this.active = on;
    this.engine.setEnabled(!on);
    document.documentElement.classList.toggle('is-pager', on);

    if (!on) {
      this.track.style.transform = '';
      this.track.style.transition = '';
      if (this.counter) this.counter.hidden = true;
      return;
    }
    this.measure();
    /* Land on whatever spread the book was already showing, so switching
       orientation or resizing a window does not throw the reader back to the
       cover. */
    this.panel = MobilePager.stateToPanel(this.engine.index);
    this.go(this.panel, false);
    if (this.counter) this.counter.hidden = false;
  };

  MobilePager.prototype.measure = function () {
    this.w = this.stage.clientWidth || global.innerWidth;
  };

  /* ---------- moving ---------- */
  MobilePager.prototype._place = function (x, animate) {
    this.track.style.transition = animate
      ? 'transform ' + SNAP + 'ms ' + EASE
      : 'none';
    this.track.style.transform = 'translate3d(' + x + 'px,0,0)';
  };

  MobilePager.prototype.go = function (p, animate) {
    p = Math.max(0, Math.min(p, this.N - 1));
    this.panel = p;
    this._place(-p * this.w, animate !== false);
    this._report();

    /* Tell the engine where we are so routes, history and the tab highlight
       keep working. Paging inside a spread resolves to the same state, and
       goTo() no-ops on an unchanged index, so no history entry is spent. */
    var state = MobilePager.panelToState(p);
    if (state !== this.engine.index) {
      this._syncing = true;
      this.engine.goTo(state);
      this._syncing = false;
    }
  };

  MobilePager.prototype.next = function () { this.go(this.panel + 1); };
  MobilePager.prototype.prev = function () { this.go(this.panel - 1); };

  MobilePager.prototype._report = function () {
    if (!this.counter) return;
    this.counter.textContent = (this.panel + 1) + ' / ' + this.N;
  };

  /* ---------- the drag ----------
     Direction is decided once, on the first few pixels of movement, and then
     held for the rest of the gesture. Without that lock a mostly-vertical
     scroll with a little sideways wobble keeps stealing the page, and a
     mostly-horizontal drag keeps scrolling the text under your thumb.

     A page can be taller than the screen and scroll, which is why the vertical
     case has to be given back to the browser untouched: touch-action is pan-y
     in the stylesheet, so the only thing this file ever prevents is a drag it
     has already claimed as horizontal. */
  MobilePager.prototype._bind = function () {
    var self = this;
    var x0 = 0, y0 = 0, t0 = 0, dx = 0, axis = null, down = false;
    var tapGuard = 0;       /* when a horizontal drag last ended */

    this.stage.addEventListener('touchstart', function (e) {
      if (!self.active || e.touches.length !== 1) return;
      if (self.opts.blocked && self.opts.blocked()) return;
      down = true; axis = null; dx = 0;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      t0 = Date.now();
      self.measure();
    }, { passive: true });

    this.stage.addEventListener('touchmove', function (e) {
      if (!down) return;
      var mx = e.touches[0].clientX - x0;
      var my = e.touches[0].clientY - y0;

      if (axis === null) {
        if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
        axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
        if (axis === 'y') { down = false; return; }
      }

      e.preventDefault();
      dx = mx;
      /* Resistance at the two ends, so the first and last page feel like ends
         of a book rather than a broken control. */
      if ((self.panel === 0 && dx > 0) ||
          (self.panel === self.N - 1 && dx < 0)) dx *= 0.32;
      self._place(-self.panel * self.w + dx, false);
    }, { passive: false });

    function release() {
      if (!down && axis !== 'x') { down = false; return; }
      down = false;
      if (axis !== 'x') return;
      /* A finger that just dragged is still resting on the glass, and lifting
         it can fire a click wherever it happens to land -- often inside one of
         the edge-tap zones, which would page straight back over the turn the
         drag just made. WebKit usually suppresses the click after a
         preventDefault'd touchmove, but "usually" is not testable here, so the
         guard is explicit instead. */
      tapGuard = Date.now();
      var speed = Math.abs(dx) / Math.max(1, Date.now() - t0);
      var far   = Math.abs(dx) > self.w * TAKE;
      if ((far || speed > FLICK) && dx < 0) self.next();
      else if ((far || speed > FLICK) && dx > 0) self.prev();
      else self.go(self.panel);
      axis = null; dx = 0;
    }
    this.stage.addEventListener('touchend', release, { passive: true });
    this.stage.addEventListener('touchcancel', release, { passive: true });

    /* A tap on the right or left edge pages too -- the same affordance Books
       gives, and the only one available to someone who cannot drag. */
    this.stage.addEventListener('click', function (e) {
      if (!self.active) return;
      if (self.opts.blocked && self.opts.blocked()) return;
      if (Date.now() - tapGuard < 400) return;
      if (e.target.closest('a, button, [tabindex], input, select, textarea')) return;
      var x = e.clientX - self.stage.getBoundingClientRect().left;
      if (x > self.w * 0.75) self.next();
      else if (x < self.w * 0.25) self.prev();
    });

    /* A tab or a deep link moves the ENGINE; the pager follows it here. The
       guard stops the round trip, since the pager is what moved the engine in
       the first place when the reader is dragging. */
    this.engine.root.addEventListener('book:change', function (e) {
      if (!self.active || self._syncing) return;
      var want = MobilePager.stateToPanel(e.detail.index);
      if (MobilePager.panelToState(self.panel) === e.detail.index) return;
      self.go(want);
    });

    global.addEventListener('resize', function () {
      if (!self.active) return;
      self.measure();
      self._place(-self.panel * self.w, false);
    });
  };

  MobilePager.prototype.attachCounter = function (el) {
    this.counter = el;
    this._report();
  };

  global.MobilePager = MobilePager;
}(window));
