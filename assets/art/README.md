# Art pipeline

Originals go in `_originals/` (on disk, **not committed** — keep your own backups
in Procreate or wherever you drew them). Everything the site serves is generated:

```
_originals/   what you drop in, any size
display/      1600px max, JPEG q82 — what a viewer opens
thumb/        600px max, JPEG q78 — the envelopes
manifest.json the list the gallery reads
```

26 pieces. The site serves about 7.6MB of display images and 0.9MB of thumbnails.

## Adding new pieces

Drop them in `_originals/` and re-run the pipeline. It reads every png/jpeg
there, honours phone rotation from EXIF, and rewrites `manifest.json`.

## Titles and mediums

Every entry in `manifest.json` has a `title` and a `medium` (Digital, Oil,
Watercolor or Marker). Titles become the captions and the alt text; the medium
decides which envelope a piece lives in on the Art page.
