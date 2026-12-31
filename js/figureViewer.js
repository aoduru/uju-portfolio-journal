/* ============================================================
   figureViewer — a case study's image, large, on top of its card
   The figures used to link to the raw PNG in a new tab, which has no way
   back: no close button, and Escape does nothing there. Now the link opens
   in a <dialog> over the card. The href stays as the no-JS fallback, and a
   Cmd/Ctrl/middle click still opens the file itself.
   ============================================================ */
(function (global) {
  'use strict';
  var LINKS = '#insert .case-figure a';
  if (!global.HTMLDialogElement) return;   // old browser: the plain link still works

  var dlg = document.createElement('dialog');
  dlg.className = 'figview';
  dlg.innerHTML =
    '<div class="figview__bar">' +
      '<button type="button" class="figview__btn" data-act="zoom" aria-pressed="false">Actual size</button>' +
      '<button type="button" class="figview__btn" data-act="close">Close</button>' +
    '</div>' +
    '<div class="figview__pan" tabindex="0" role="group" aria-label="Image"><img class="figview__img" alt=""></div>' +
    '<p class="figview__cap" id="figviewCap"></p>';
  document.body.appendChild(dlg);
  dlg.setAttribute('aria-labelledby', 'figviewCap');

  var img  = dlg.querySelector('img');
  var pan  = dlg.querySelector('.figview__pan');
  var cap  = dlg.querySelector('.figview__cap');
  var zoom = dlg.querySelector('[data-act="zoom"]');
  var from = null;                         // the link to give focus back to

  function setZoom(on) {
    dlg.classList.toggle('is-actual', on);
    zoom.setAttribute('aria-pressed', on);
  }
  function show(link, push) {
    var thumb = link.querySelector('img'), fig = link.closest('figure');
    var text = fig && fig.querySelector('figcaption');
    img.src = link.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = text ? text.textContent : img.alt;
    from = link;
    setZoom(false);
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('[data-act="close"]').focus();
    /* Its own history entry, at the card's address, so Back closes the image
       and leaves the case study open. */
    if (push) history.pushState({ card: history.state && history.state.card, figure: link.getAttribute('href') }, '');
  }
  function hide() {
    if (!dlg.open) return;
    dlg.close();
    if (from && from.isConnected) from.focus({ preventScroll: true });
    from = null;
  }
  /* A close the visitor asked for also takes the image's entry back out. */
  function dismiss() {
    var had = history.state && history.state.figure;
    hide();
    if (had) history.back();
  }
  function find(href) {
    return Array.prototype.filter.call(document.querySelectorAll(LINKS), function (a) {
      return a.getAttribute('href') === href;
    })[0];
  }
  /* Back or Forward: match what the entry says. */
  function sync() {
    var href = history.state && history.state.figure;
    var link = href && find(href);
    if (link) show(link, false); else hide();
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest(LINKS);
    if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(link, true);
  });
  dlg.addEventListener('click', function (e) {
    var act = e.target.dataset && e.target.dataset.act;
    if (act === 'zoom' || e.target === img) setZoom(!dlg.classList.contains('is-actual'));
    else if (act === 'close' || e.target === pan || e.target === dlg) dismiss();
  });
  /* Escape must close the image only. The card and the book both listen on
     document, so nothing typed in here is allowed to reach them. */
  dlg.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
  });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); dismiss(); });
  global.addEventListener('popstate', sync);
  sync();                                  // a reload with an image open
}(window));
