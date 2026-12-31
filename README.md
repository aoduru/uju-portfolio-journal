# Uju Portfolio Journal

My portfolio, built as a side-bound hardcover journal. On a desktop the book
lies on a desk; click it and it opens, and each section (About, Case Studies,
Experience, Art, Contact) is its own sheet you turn to. On a phone there is no
book: the same pages stack into one scrolling page.

Live at <https://ujuduru.design>.

## Running it

Any static server from the project root:

```bash
python3 -m http.server 8940
```

Then open <http://localhost:8940>.

## How it is put together

Plain HTML, CSS and JavaScript. No framework and no build step.

| Path | Role |
|---|---|
| `index.html` | every page's content, the nav, and the hidden lists that deep links open |
| `css/journal.css` | the desk and 3D stage, the book, page content, the lifted card, the phone layout |
| `js/bookEngine.js` | turn geometry, the open/close approach, history, keyboard / wheel / touch input |
| `js/cardOverlay.js` | the card that case studies, art pieces and art envelopes open into |
| `js/figureViewer.js` | a case study's image shown large over its card, with Close, Escape and Back |
| `js/flatPage.js` | the phone layout: tabs that scroll instead of turn, deep links, the lit tab |
| `js/main.js` | starts the engine and the card and keeps the chrome in sync |
| `css/materiality.css`, `js/materiality.js` | a removable look layer: the leather cover and spine, the boards' overhang, paper-sticker stars, glossy prints |
| `assets/art/` | art pipeline and `manifest.json` (titles and mediums), see its README |
| `prototypes/` | the greybox the book's timing was tuned in, and the leather texture generator |

### Notes for future edits

- **Leaves rotate about the spine on `rotateY`.** Each leaf is hinged on its
  left edge at the book's centre: `rotateY(0)` rests it on the right,
  `rotateY(-180deg)` on the left. N leaves give N+1 states, because the shut
  book counts twice (front cover and back).
- **State 0 is the landing, not a section.** The route for state k comes from
  leaf k-1's `data-opens`, the section that turning that leaf reveals.
- **A leaf is a rigid sheet.** Paper turning about a side spine does not need
  to bend, so there is no band chain. A turning leaf rises on an arc clear of
  the stack, and leaves in a riffle get extra arc so they cannot z-fight.
- **Nothing inside the 3D scene may carry `filter`, `mix-blend-mode`,
  `opacity < 1`, `clip-path` or `overflow`.** Each forces `transform-style`
  back to `flat`. Clipping lives on `.face__flat`.
- **The lifted card lives outside the 3D scene.** It flies from the plate's
  box to its own, keeping the plate's tilt for the middle frame, so it reads as
  the same object peeling off the page. Every card has its own `#` address.
- **Timing is tunable from the URL** while dialling the feel:
  `?approach=620&standup=280&turn=620&stagger=120&lead=0&settle=200`.
- **Reduced motion** turns off the flying and fanning; sound is off until the
  visitor's own click.
