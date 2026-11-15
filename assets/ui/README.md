# Drawing brief — the 3D journal

Everything Uju draws for the book, what each piece is for, and how to hand it
over. Companion to `assets/art/README.md`, which covers the gallery pieces
rather than the interface.

**The principle:** anything that can be drawn, is drawn. Code supplies
structure, motion, state and layout. Her hand supplies every surface.

---

## The cover, in short

Added 2026-11-15, because the rest of this file answers it in four places.

**What I need from you:** two PNGs, `cover-front.png` and `cover-back.png`,
**1710 × 2310**, opaque, painted to all four edges, square corners, sRGB.
Dropped in `~/Desktop/journal-assets-inbox/`.

**What "baked" means:** one flat image with the leather already in it. Not a
transparent overlay, not a separate texture file. Your strokes let the grain
show through them, and that only survives if it was there when you painted.

**In Procreate:** flat `#C4472B` → grain layer above it → set that layer to
**Clipping Mask**, blend mode **Overlay** (Soft Light if Overlay reads harsh),
opacity **18–30%** → scribbles and lettering ABOVE the grain. Same tile, same
scale, same opacity on the back cover.

**Two things to settle before you paint:**

1. **Where the leather came from.** If it was downloaded, it probably cannot
   ship — see *Open — where the leather came from*.
2. **Whether the title is painted or live text.** Changes what you draw — see
   *One thing the sketch does not answer*. Recommendation: paint the white box
   empty and let the name and role sit inside it as live text.

**Not needed:** a spine, a fore-edge, or a separate leather tile.

---

## How to deliver — read once, applies to everything

**Format.** PNG. Transparent background unless the table says "opaque".

**Colour profile: export sRGB, not Display P3.** Procreate defaults to P3 on
newer iPads. A P3 export looks right on the iPad and then renders oversaturated
and shifted in the browser. In Procreate: *Share → PNG* uses the canvas profile,
so set the canvas to sRGB when you create it, or convert before exporting. This
is the single most likely thing to cause a "why does it look different on the
site" moment.

**Don't bake drop shadows.** Tape, stars and stickers all get rotated by code —
a shadow drawn into the file rotates with the art, which puts the light source
in a different place on every piece. Shadows are added in CSS so the light stays
consistent. Draw the white die-cut border *into* the art; leave the shadow out.

**Draw things straight and centred.** Tape goes on horizontal, stars go on
upright. Code does the rotation, and it varies each one so nothing repeats.
Leave a little empty margin around the edge so rotation doesn't clip a corner.

**The page aspect ratio is 37 : 50.** Anything that fills a whole page — the
covers, the page stock — must be drawn at that ratio or it will stretch. The
sizes in the table already are.

**Naming.** Lowercase, hyphens, two-digit numbers for variants:
`tape-01.png`, `star-03.png`, `heading-case-studies.png`.

**Where to put them.** `~/Desktop/journal-assets-inbox/` — just drop PNGs in and
say the word. They get compressed and moved into `assets/ui/` from there. Keep
the `.procreate` files wherever you like; they never go in the repo, same rule
as `assets/art/_originals/`.

**Sizes are ~2–3× display size** so they stay sharp on a retina screen and can
be downscaled. Bigger than needed is fine; smaller can't be fixed.

---

## Batch 1 — start here

Small, repeatable, no text, and certain regardless of how any page lays out.
Nothing in the build is waiting on a layout decision for these.

| Asset | Size | How many | Notes |
|---|---|---|---|
| `tape-NN.png` | 600 × 200 | 6–8 | Washi strips. **Draw horizontal.** Ragged or torn ends, not clean rectangles — the torn end is what makes it read as tape. Vary colour and pattern across the set; include 2–3 plain and 2–3 patterned. Draw the translucency you actually want, since what you export is what lands on the page. |
| `star-NN.png` | 300 × 300 | 5–6 | The yellow foam stars. **Draw upright.** Give them thickness — a darker edge on one side reads as foam rather than a flat shape. Vary the point lengths so they're visibly siblings, not copies. |
| `mark-NN.png` | 600 × 600 | 10–15 | The annotation layer: arrows, underlines, circles, swirls, hearts, asterisks, little squiggles. Draw in final palette colours — these can't be recoloured in code. This is the batch that makes the site feel drawn rather than laid out, so it's worth more than its size suggests. |

---

## Batch 2 — lettering

Fixed content, fixed size, no layout dependency. Also safe to start now.

| Asset | Size | How many | Notes |
|---|---|---|---|
| `heading-*.png` | 1200 × 400 | 6 | `about-me`, `case-studies`, `experience`, `skills`, `art`, `contact`. **Draw all six on the same canvas size with the same letter height** — roughly 55–65% of the canvas — so they come out as a consistent set without me rescaling them. Dark ink. |
| `wordmark.png` | 900 × 300 | 1 | "Uju Duru" for the top bar. Replaces the Rock Salt webfont the site uses now. |
| `tab-*.png` | 400 × 160 | 5 | The fore-edge bookmarks — see the open question below before drawing these. |

---

## Batch 3 — the big surfaces

These are the hero pieces. More work each, but all five are certain.

| Asset | Size | Opaque? | Notes |
|---|---|---|---|
| `cover-front.png` | 1710 × 2310 | opaque | **The hero.** Your sketch is already the design. Full bleed — paint to all four edges, **square corners**; the rounding is CSS and it will clip your art for you. Keep anything important out of the outer ~6%: that is where the corner, the edge and the sheen sit. See the title question below before painting any lettering. |
| `cover-back.png` | 1710 × 2310 | opaque | Carries Contact. Same leather, same scale, same opacity as the front, or the book looks made of two materials. **Leave a clear area in the lower half** for the email / LinkedIn / GitHub links, which are live text and must stay selectable and clickable. |
| `page-NN.png` | 1710 × 2310 | opaque | 2–3 cream paper variants so facing pages don't look identical. **Keep these very low contrast** — text sits directly on them, and a busy paper makes the whole site unreadable. Grain and a faint tone shift, nothing more. |

**1710 × 2310 is exactly 3× the 570 × 770 page**, and supersedes the 1600 × 2160
written here before. The book scales to the window and stops at 1.45×, so on a
retina screen the cover can be asked for 1653 device pixels across — 1600 was
fractionally short of its own worst case.

**`spine.png` and `fore-edge.png` are not needed.** They were in the plan; the
port did not build either surface. The block under each half is CSS, and there
is no spine element at all. Don't draw them — if they get built, they will be
specced then, against real measurements.

---

## Settled — the cover is textured, and you bake the texture in

Decided 2026-11-14 from the cover sketch. Two earlier assumptions in this file
were wrong and are corrected here.

**The ground is terracotta, not oxblood.** The leather reference that started
this was deep burgundy; the actual cover is warm vermilion `#C4472B`, and the
marks on it are sage, tan, teal and mauve — all *lighter* than the ground. So
the "dark ink disappears on a dark cover" problem does not arise, and the
cream paper plate that was recommended to dodge it is not needed. The white
patch behind the title already does that job, as paint rather than paper.

**Bake the grain into the artwork in Procreate — do not ship a separate
leather tile.** The reason, corrected 2026-11-15 after actually testing it:

The original reasoning said CSS could not composite grain at all, because
`mix-blend-mode` forces `transform-style` back to flat and collapses the book.
That is true of `mix-blend-mode` — but `background-blend-mode` is a different
property and is *not* on the flattening list. Measured: the grain renders over
the cover colour and the book keeps `preserve-3d`. So a leather cover can be
done live in CSS, and if a plain textured board is ever wanted, that is how.

What has not changed is the answer for YOUR cover, for a simpler reason. Your
marks let the grain show *through* them — the strokes have tooth. A CSS
background can only put leather *under* the artwork, and your artwork arrives
as one opaque PNG that covers it. The tooth inside the strokes only exists if
it was there when you painted them. So it still gets baked.

In Procreate it is a texture layer and a blend mode: one step, visible as you
work, and you control how much. The only thing given up is recolouring the
cover from code, which is moot now the scheme is settled.

**Use the same texture source on every bound surface** — front, back, spine
and fore-edge — or the book looks assembled from different materials.

So the Batch 3 covers stay exactly as first written: **opaque, full bleed, the
whole design.** No `leather.png`, no transparent overlay, no `cover-plate.png`.

### Palette, confirmed against the sketch

| | | |
|---|---|---|
| ground | `#8DA6B3` | the surface the book sits on |
| cover | `#C4472B` | |
| page | `#FBF7F0` | |
| sage | `#8FB98C` | |
| tan | `#B99E7C` | |
| teal | `#9CCAC6` | |
| mauve | `#B07BA6` | |

### One thing the sketch does not answer

The cover reads **"UJU'S JOURNAL"**, which is the title, not your name and
role. The plan asks the cover to do real work — someone should know whose site
this is and what you do before they click anything, since it is the only thing
on screen until they open it. "UJU'S JOURNAL" gives a first name.

The 2026-11-15 mockup adds a third way, and it is the best of them: the title
sits in a **painted white box**. Draw that box EMPTY and the name and role go
inside it as live text. You get the hand-painted container — which is the part
that has to be drawn — and the words stay real text: selectable, searchable,
and rewordable without a repaint. That matters while the
UX-Engineer-vs-software-engineering question is still open.

The other two, for the record: paint the lettering in and accept that the name
and role become pixels; or let the top bar carry name and role and keep the
cover purely as an object, which is most honest to the sketch but asks the bar
to be more present than a quiet wordmark.

**Recommended: the empty painted box.** Decide before painting — it changes
what you draw.

Note the cover title and `wordmark.png` are different assets. The title is
painted into `cover-front.png`; the wordmark is the bar, and currently says
"Uju Duru".

---

## Batch 4 — hold until the layouts exist

Don't draw these yet. They need real measurements, and drawing them to guessed
sizes means drawing them twice.

| Asset | Size | How many | Notes |
|---|---|---|---|
| `panel-NN.png` | 800 × 800 | 4–6 | Patterned-paper panels — your gingham / stripe / plaid equivalents in your palette. Used at panel size, so they don't need to tile seamlessly. |
| `frame-*.png` | 900 × 900 | 3–4 | The white die-cut border look. Must be drawn as **separable pieces** (left end, middle, right end) so the middle can stretch — a frame drawn to fit "Case Studies" distorts the moment it holds "Experience & Skills". |
| `spot-NN.png` | 1000 × 1000 | 3–5 | Spot illustrations for Experience, per the "emojis or drawing related" note on your sketch. |

---

## Two costs of drawing everything

1. **Lettering is an image, so every heading needs a hidden real-text twin**
   (`sr-only`) for screen readers and search, and can't be restyled or
   translated without redrawing. Worth it for six headings and a wordmark; it
   is why body copy stays live text.
2. **Weight.** Each file is small; forty of them are not. They get compressed
   through the same `sips` pipeline as `assets/art/`, and the total is checked
   before launch.

---

## Settled — five tabs, and About has its own spread

Decided 2026-11-14.

**Five tabs**, not three: About · Case Studies · Experience · Art · Contact.
Every section one click from anywhere, which is what "easy to navigate" means
in practice. So five `tab-*.png`.

**About outgrew the cover.** There is not room on a cover for a real About Me
once it also carries a title and a role line — and About wants a self-portrait,
notes and marginalia, in the manner of the reference photos. So About is a
spread of its own and the cover becomes the *landing state* rather than a
section: it has no tab and no route, and opening the book goes to About.

That makes the book **five leaves, six states**:

| State | Route | Pages |
|---|---|---|
| shut, front up | *(none)* | the cover — title, role band, a short note |
| spread 1 | `#about` | cover verso ∥ leaf 1 recto — portrait ∥ notes |
| spread 2 | `#case-studies` | 4 taped cards |
| spread 3 | `#experience` | timeline ∥ Skills |
| spread 4 | `#art` | the grid |
| shut, back up | `#contact` | the back cover |

Built and verified in `prototypes/book-greybox.html`. Supersedes the five-state
table in the plan.

**The role line goes in a clear band on the cover**, as live text — so the
UX-Engineer-vs-software-engineering question can be settled later without
repainting a cover. Leave that band genuinely clear.

**The cover also carries a short note**, one or two lines. It is the landing
state now, so it has to stand on its own: a visitor who leaves after five
seconds should still have learned something. Title and role alone make it a
splash screen.

### Getting back to the cover

The cover has no tab, so without this it is reachable only by Back or the left
arrow — and it is the best-looking thing on the site. Two ways in:

- **The wordmark in the bar** returns to the cover from anywhere.
- **Clicking the surface around the book** shuts it. The book sits on a desk;
  clicking the desk puts it down. It means getting out never requires finding
  a control.

### New drawn asset

| Asset | Size | Opaque? | Notes |
|---|---|---|---|
| `portrait.png` | 1200 × 1500 | transparent | You, for the About spread. A picture rather than a container, so it does not need layout to exist — drawable whenever. The notes and marginalia around it wait for real sizes. |

---

## Open — where the leather came from

Raised 2026-11-15, when the first cover mockup arrived built on a downloaded
texture. **This is the one thing that can stop the cover shipping**, so settle
it before painting the real one.

A leather photo from Pinterest, a stock site, or a texture pack carries a
licence, and this site is public. Three outcomes:

- **You made or photographed it** — fine, ship it.
- **It is explicitly CC0 or public domain** (ambientCG, Poly Haven, and the
  like) — fine, and note the source here.
- **Anything else, or you are not sure** — use
  `prototypes/leather/leather-grain-1024.png` instead. It is generated, so
  there is nothing to license, and it is tunable: pebble size, crease depth
  and contrast are numbers in `generate.py`. Same workflow, one layer swapped.

Same question, same reasons, as the page-turn sounds below.

---

## Open — paper texture on the pages

Raised 2026-11-14. Same solution as the cover leather: a seamless grayscale
bump map, applied in Procreate, baked into `page-NN.png` before export. The
generator in `prototypes/leather/` makes paper as readily as hide — different
parameters, same machinery.

**The constraint that matters: text sits on these.** The brief already says
keep page stock very low contrast, and that binds harder than it does on the
cover. A page texture that looks great empty can make a paragraph unreadable.
Draft it against real copy, not against a blank page.

---

## Open — page-turn sounds

Raised 2026-11-14; files exist from the other portfolio site.

**Where did they come from?** Same question as the leather texture, and it
matters for the same reason: a sound effect lifted from a template or a stock
library carries a licence, and this is a public site. If they were bought, or
came from a CC0 source like freesound's public-domain pool, fine. If they came
with a template, check what that template's licence actually permits.

**Default them OFF.** The risk is specific and real: a recruiter opens the site
in an open-plan office and the page makes a noise. That is a worse first
impression than no sound is a missed one. An obvious, inviting toggle near the
book gets the delight without the ambush.

Two notes for when it is built: the turn is a user gesture, so autoplay policy
is not a problem; and it needs **three or four samples chosen at random**, or
repeated turns sound like a loop rather than paper — the same reason the tape
is rotated to a different angle every time.
