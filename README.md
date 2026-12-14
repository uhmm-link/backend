# uhmm.link backend

Express API + web UI for uhmm.link. Stores projects, stacks, cards, and scores. Serves the creator dashboard, review flow, and scores pages.

**Production URL plan (apex human links, `/api` on same host):** [docs/PRODUCTION-ROUTING.md](../docs/PRODUCTION-ROUTING.md)

**Full spec:** [docs/TECHNICAL-OUTLINE.md](docs/TECHNICAL-OUTLINE.md)

## Quick start

```bash
npm install
npm run env:init    # optional: create backend/.env from .env.example (first time)
npm run dev         # http://localhost:3000
```

## Configuration (`.env`)

Config lives in **`backend/.env`** (next to `package.json`). It is gitignored — the repo ships **`.env.example`** instead.

1. **First time:** `npm run env:init` (copies `.env.example` → `.env` only if `.env` is missing), or run `cp .env.example .env` yourself. The example leaves `DATABASE_URL` commented out, so **you are already on JSON file storage** — no `env:storage:*` command is required unless you want Postgres or are switching back from Postgres.
2. **Restart** the server after any `.env` change.

### Storage

- **JSON (default)** if `DATABASE_URL` is **unset or empty:** data in `data/uhmm.json`. Override directory with `DATA_DIR`.
- **PostgreSQL** if `DATABASE_URL` is set, e.g. `postgresql://USER:PASSWORD@localhost:5432/uhmm`.

Optional — switch modes without hand-editing (then restart). You only need these when changing storage, not after a fresh `env:init`:

```bash
npm run env:storage:json       # remove DATABASE_URL from .env
npm run env:storage:postgres  # add a DATABASE_URL placeholder if missing (edit credentials)
```

If `.env` does not exist yet, run `npm run env:init` first (or create `.env` manually).

## Reset to demo

With JSON storage (no `DATABASE_URL`):

```bash
curl -X POST http://localhost:3000/api/admin/reset-demo
```

Or use the CLI: `uhmm reset-demo` (from uhmm-link-cli).

## Exposing your local backend (ngrok)

To use the mobile app or receive webhooks while running locally, expose your backend with ngrok.

### One-time setup

1. Create an account at [ngrok.com](https://ngrok.com)
2. Install ngrok: `brew install ngrok` (or [download](https://ngrok.com/download) from ngrok.com)
3. Add your auth token: `ngrok config add-authtoken <your-token>` (get the token from your [ngrok dashboard](https://dashboard.ngrok.com))

### Each session

1. Start the backend: `uhmm start`
2. In another terminal, run: `ngrok http 3000`
3. Copy the HTTPS URL ngrok shows (e.g. `https://abc123.ngrok-free.app`)
4. Add that URL in the mobile app settings (API URL / base URL)

On the free tier, the ngrok URL changes each time. With a paid plan you can reserve a stable subdomain.

## Repos

- **uhmm-link-mobile** — Expo app (iOS, Android)
- **uhmm-link-cli** — Dev tools (seed, send-deck, load-folder, etc.)
