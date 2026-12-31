# sf-marketing-landing

Marketing landing page (Vite + React + Tailwind), exported from GoHighLevel and hosted on Cloudflare Workers.

## Local development

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # production build -> dist/
```

## Deployment

Every push to `main` deploys automatically via Cloudflare's GitHub integration.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Config: `wrangler.jsonc` (serves `dist/` as a single-page app)

## One-time: move images off GHL

Images are still hosted on GHL's CDN. Run this once, then commit the result:

```bash
node scripts/localize-images.mjs
```

## The Werkroom brand quiz

`public/werkroom/` is a self-contained page served at `/werkroom/` (no build step). Edit questions, house styles and playbook sections in `content.js`; `app.js` runs them.

The AI steps (follow-up questions, strategic review, 20-page playbook) need a server that holds the Claude API key. Until then the quiz ends with a downloadable brand brief and a booking link. To connect it, set `window.WERKROOM_ASK` to a function that calls a signed-in server endpoint; see the comment at the top of `app.js`. Never put an API key in this folder.

Answers are recorded as Markdown. To have each submission saved to Google Drive as a Markdown file and a Google Doc, follow `integrations/werkroom-intake/README.md`.
