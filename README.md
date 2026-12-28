# Youngmin Kim — Sky Garden

The live homepage is in `garden/`. Edit `garden/content.js` for research and profile data, and `garden/site.js` for the introduction and layout. Keep the CV and paper images in `public/`.

Run `npm run build`, then `python3 -m http.server 8000 --bind 127.0.0.1 --directory out` to preview the export. Pushes to main deploy this export through GitHub Pages.

The previous Next.js source is preserved in `src/`. Use `npm run dev` or `npm run build:legacy` for that version.

The build generates the default `index.html` and its alias `classic.html` from `classic.mjs` and the same profile data. Edit `garden/classic.css` for its styling. The static profile works without JavaScript. The robot view lives at `/interactive.html`. The older `/?view=interactive` and `/?view=3d` links still work.

## Bit chat

The interactive page sends free-form questions (up to 300 characters) and an optional paper index to the Cloudflare Worker. The checkbox disables these requests. No conversation history is sent. Local commands and quick replies work without AI. Errors and 12-second timeouts put the chat into local mode for one minute. Model replies are plain text and cannot run actions.

The Worker is deployed separately. From `worker/`, run `node prepare.mjs && node --test bit.test.mjs`. Use `npx wrangler@4 deploy` after updates to the public profile or papers. The deployment builds a fresh public context from `garden/content.js`. Keep the paper aliases in sync with the publication order. The Worker uses the AI binding, with no browser API token. Keep the account on Workers Free to avoid paid overages. The daily allowance is shared across the account. Rate limits are approximate per Cloudflare location, and the origin allowlist is not authentication.
