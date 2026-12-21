# Taste loop site

The website and docs: `index.html` (landing), `docs.html` (documentation), `site.css` + `site.js` (shared).
Plain HTML, no build. `.github/workflows/pages.yml` publishes this folder to GitHub Pages on every push to `main`,
adding `demo/taste-loop-demo.html` as `demo.html` (the live round 1 embedded on the landing page).

Preview locally: `{ echo '<!DOCTYPE html><meta charset="utf-8">'; cat demo/taste-loop-demo.html; } > site/demo.html && python3 -m http.server -d site` (don't commit the copy).
Sample content is Halden, the made-up trading app from `examples/`. Keep it that way: no one's real taste here.
