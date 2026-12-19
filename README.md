# fondazzjonitaklula.mt

Static site (HTML, CSS, JavaScript), deployed by Cloudflare Pages from this repository.

## Updating content

Most updates only need one of these three files, edited directly on GitHub:

- `events.json`: upcoming events. Past dates disappear from the site automatically.
  - `poster`: path to the poster image (upload it to `images/` first). Leave as "" for a generated card.
  - `register`: Google Form link. Set `"registration_closed": true` to show "Reġistrazzjonijiet Magħluqa" instead.
  - `partners`: optional logos strip, `{ "img": "images/....png", "alt": "names" }`.
- `activities.json`: the "Matul is-sena" cards on the homepage. Add `"status": "planned"` to an activity to show a "New" tag.
- `past-events.json`: the photo galleries. `photos` lists the files inside `folder`; the first one is the cover.

## Structure

- `index.html`, `about.html`, `events.html`, `contact.html`: pages
- `css/klula.css`: all styles
- `js/klula.js`: events, activities, galleries, event panel, contact form
- `images/`: all images

Event details can be linked directly, e.g. `events.html#evt-004`.

## Updating the stylesheet or script

Every page loads `css/klula.css?v=VERSION` and `js/klula.js?v=VERSION`. When you change either file, change the value after `?v=` (for example the date) on all pages (search and replace across the .html files) so visitors' browsers fetch the new copy instead of reusing an old one. Editing the .json files needs no change: the site always fetches fresh copies of those.

## Past events

When an event in `events.json` passes its date, it leaves the upcoming list and appears under past events automatically, showing its poster. Do not delete past events from `events.json`.

To add photos later, put them in a folder under `images/past-events/` and add two fields to the event in `events.json`:

    "folder": "images/past-events/20261218kuncert",
    "photos": ["cover.jpg", "1.jpg", "2.jpg"]

The first photo is the cover. You can also add a short write-up of how the event went, `"recap_mt"` in Maltese and `"recap"` in English; both show under the photos, Maltese first. Older events kept in `past-events.json` still work as before; an entry there with `"event": "evt-005"` (or the same date) takes the place of the automatic card.

