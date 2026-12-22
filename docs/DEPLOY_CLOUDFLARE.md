# Deploying to Cloudflare Workers

The live site is a Worker without server code: Cloudflare serves the built files in `dist/client`. Settings are in `wrangler.jsonc`.

| Command | What it does |
|---|---|
| `npm run preview:cloudflare` | Builds the live version and runs it locally in Cloudflare's runtime, at `http://localhost:8787` |
| `npm run deploy` | Builds the live version and publishes it |

`npm run build:cloudflare` fixes the settings of a live build (`scripts/build-cloudflare.mjs`): the domain, `SITE_ENV=production`, and the Copilot off. A local `.env` can't change those. If the domain changes, change it there and in `wrangler.jsonc`.

## What runs where

| Part | On Cloudflare |
|---|---|
| Pages, menu, opening hours, reservation dialog, order links | Yes |
| Security headers and CSP | Yes, from the generated `_headers` |
| Redirects from Keystatic | Yes, from the generated `_redirects` |
| CMS (`/keystatic`) | No. Edit with `npm run dev` on a computer, commit, and deploy |
| AI Copilot | No. It writes to files, and a Worker has no disk |

## 1. First deploy, on a test address

```bash
npx wrangler login
npm run deploy
```

The site is then on `https://tokyolounge-tiel.<account>.workers.dev`. That address tells search engines not to index it.

## 2. Put the domain on it

1. Add `tokyolounge-tiel.nl` to the Cloudflare account. **Compare every DNS record with the current host (zxcs) before switching nameservers.** The domain receives email through `mail.tokyolounge-tiel.nl`: copy the MX, SPF, DKIM and DMARC records, and keep the `mail` record on "DNS only".
2. Change the nameservers at the registrar and wait until Cloudflare shows the domain as active.
3. Delete the old `A`, `AAAA` or `CNAME` record of `tokyolounge-tiel.nl` itself. Turn on `routes` in `wrangler.jsonc` and run `npm run deploy`. From then on visitors see the new site.
4. Send `www` to the main address: Rules → Redirect Rules → "Redirect from WWW to root", with a proxied `www` record. The current site does this too.
5. Set `workers_dev` to `false` and deploy again, so only the real domain is left.

Leave **Rocket Loader** off, and don't let Cloudflare **Web Analytics** inject its script automatically. The CSP blocks scripts it doesn't know.

## 3. Deploy on every push (optional)

This needs a repository for this client. The current remote is the agency's starter.

Workers & Pages → `tokyolounge-tiel` → Settings → Build → connect the repository:

| Setting | Value |
|---|---|
| Production branch | `master` |
| Build command | `npm run build:cloudflare` |
| Deploy command | `npx wrangler deploy` |
| Build variables | `PUBLIC_GA_ID`, `PUBLIC_COOKIEYES_ID`, `PUBLIC_GSC_VERIFICATION`, when they are used |

## Undo a deploy

`npx wrangler rollback` puts the previous version back.

## The contact form is not connected yet

The form in `ContactSection.astro` checks the fields and then says that nothing was sent. The live site is static, so sending needs a Worker or an outside form service (`docs/SECURITY.md`), and a privacy statement, before the site goes live.

## Later: the CMS online

To let the client edit in the browser, run Keystatic in GitHub mode with its own login (`docs/SECURITY.md`). It needs a server: a separate staging site on Node, or `@astrojs/cloudflare`. That adapter needs a newer Astro and also changes the dev server, so test it on its own branch.
