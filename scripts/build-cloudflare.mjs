/**
 * Production build for Cloudflare Workers: `npm run build:cloudflare`.
 *
 * The settings that make a build safe to publish are fixed here, so a local .env meant for
 * development (Copilot on, another SITE_URL) can't end up on the live site. Analytics and
 * other PUBLIC_* values still come from .env or the build variables in Cloudflare.
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const env = {
  ...process.env,
  DEPLOY_TARGET: 'cloudflare',
  SITE_URL: 'https://tokyolounge-tiel.nl',
  SITE_ENV: 'production',
  ENABLE_AI_COPILOT: 'false',
};

const astro = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
const { status } = spawnSync(process.execPath, [astro, 'build'], { stdio: 'inherit', env });
process.exit(status ?? 1);
