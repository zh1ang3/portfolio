# Zi Yang Zhang — Portfolio (Terminal edition)

A monochrome "operator console" portfolio: hairline HUD windows, a live clock, a 3D lily that blooms on a loading screen and then lives in the home console, and a butterfly that roams around it.

Plain HTML, CSS and JavaScript. No build step, no framework.

## Run it

Open `index.html` in a browser, or serve the folder so the videos and 3D load reliably:

```
npx serve .
# or
python3 -m http.server 8000
```

Then visit the address it prints (for the Python server, http://localhost:8000).

To publish it, upload the whole folder to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages). `index.html` is the entry point.

## What's in the folder

```
index.html            page structure: top bar, loading screen, home console, portfolio, case study, placeholder pages
css/styles.css        all styling: colour and type tokens at the top, then each part of the page
js/main.js            all behaviour (see below)
vendor/three.min.js   three.js r128, which draws the lily and butterfly (MIT licence in three-LICENSE.txt)
assets/               logo, thumbnails, case-study images, and the two project videos with their posters
```

## Where things live in `js/main.js`

- **PROJECTS** (top of the file): titles, videos, posters and the short text under each work. The GENTLE MONSTER text is still a placeholder.
- **Router**: the `#home`, `#portfolio`, `#panty-stocking`, `#about`, `#b-sides`, `#resume` and `#contact` pages. The last four are "coming soon" placeholders set in `STUBS`.
- **Portfolio window**: the welcome window growing into the portfolio, cards opening into a full-screen player, and the case-study link.
- **Typewriter ticker**: the "Hi, I'm …" lines. Edit the `words` list to change them.
- **Console furniture**: the live clock, and the loading-screen boot log and progress.
- **Home: a lit 3D lily**: the flower, its lighting, the butterfly, the tracking overlay and all the interactions (drag to turn, tap a petal, tap the centre for pollen, tap the butterfly, scroll to zoom, the bloom slider and Rebloom).
- **Rulers**: the tick marks beside your name, which ripple like a sound wave under the cursor.

## Fonts

Cinzel (titles), IBM Plex Mono (interface) and IBM Plex Sans (case-study text) load from Google Fonts, so they need an internet connection. Without one, the page falls back to similar system fonts.

## Accessibility

If a visitor's device is set to reduce motion, the loading screen simply fades in, and the flower and butterfly are shown at rest.
