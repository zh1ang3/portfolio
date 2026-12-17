# Zi Yang Zhang — portfolio (Terminal)

Plain HTML, CSS and JavaScript. No build step.

```
index.html          the page (home, portfolio, case study, about, placeholder pages)
css/styles.css      all styles
js/main.js          lily, butterfly, router, portfolio, about page
vendor/three.min.js three.js r128 (MIT, see vendor/three.LICENSE)
assets/             logo, thumbnails, posters, reference images, videos
```

## Run it locally
Videos and the hash router need a local server rather than double-clicking the file:

```
python3 -m http.server 8000
```
then open http://localhost:8000

## Videos
`assets/video/` needs three files:
- `creative-collision-gravity.mp4` (included)
- `panty-stocking.mp4` and `gentle-monster.mp4`: copy these in from your earlier download
  or your own exports. They're unchanged.

## About page
- Portrait: `assets/portrait.jpg` (swap in another photo with the same name to change it;
  if the file is missing the frame shows the logo instead)
  shown in black and white, turning to colour on hover.
- Bio text, details and "What I do": edit the `<!-- ABOUT -->` section in `index.html`.

## Contact page
- Your email and links live at the top of the Contact section in `js/main.js`, in `CONTACT`.
  Put your real address in `email`, and add links like `['Instagram', 'https://…']`
  (the "Elsewhere" list stays hidden while it's empty).
- The form doesn't send mail by itself: on Transmit it puts the message together so the
  visitor can copy it or open it in their mail app.

## Publish on GitHub Pages
1. Create a repository and upload everything in this folder (index.html at the top level).
2. Settings → Pages → Deploy from a branch → `main` / root → Save.
3. The site goes live at `https://<your-username>.github.io/<repo-name>/` within a minute or two.
