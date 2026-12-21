# Youngmin Kim — Sky Garden

The live homepage is in `garden/`. Edit `garden/content.js` for research and profile data, and `garden/site.js` for the introduction and layout. Keep the CV and paper images in `public/`.

Run `npm run build`, then `python3 -m http.server 8000 --bind 127.0.0.1 --directory out` to preview the export. Pushes to main deploy this export through GitHub Pages.

The previous Next.js source is preserved in `src/`. Use `npm run dev` or `npm run build:legacy` for that version.

The build generates the default `index.html` and its alias `classic.html` from `classic.mjs` and the same profile data. Edit `garden/classic.css` for its styling. The static profile works without JavaScript. The robot view lives at `/interactive.html`. The older `/?view=interactive` and `/?view=3d` links still work.
