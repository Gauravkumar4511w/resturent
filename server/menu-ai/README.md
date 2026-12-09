# EmberTable — AI menu scan server

A restaurant owner photographs their printed menu in the app (**Menu → Scan menu with AI**). The
photos come here, an AI reads every dish and price, and the app shows them for review before
anything is published to the live menu.

The app never holds an AI key. Keys live in `.env.local` and are read only by this server code.

| File | What it does |
|---|---|
| `extract.mjs` | `extractMenu({ images, sample, categories }, env)` — picks the provider and returns `{ items, provider, model, notes }` |
| `http.mjs` | The two endpoints, request limits and friendly errors (shared by both servers below) |
| `vite-plugin.mjs` | Serves the endpoints from `npm run dev` **and** `npm run preview` |
| `standalone.mjs` | Same endpoints as a tiny Node server with CORS — for the Android APK |

Item clean-up (category names, prices, kitchen station, emoji, duplicates) is shared with the app in
`src/android/menu-scan/normalize.js`.

## 1. Demo mode (nothing to set up)

Run `npm run dev` and open the owner app. With no key configured the scanner is in **demo mode**:
the app says so on the scan screen and in **Settings → AI menu scanner**, and every scan returns a
realistic sample page ("Chef's Specials") after about a second. **Use a sample menu photo** draws a
printed menu on the phone and returns exactly the dishes on it. Review, duplicates and publishing
all work for real.

## 2. Use Claude (Anthropic)

1. Copy `.env.example` to `.env.local` in the project root.
2. Add your key:
   ```
   ANTHROPIC_API_KEY=your-anthropic-api-key
   ```
3. Restart `npm run dev`. The terminal prints `AI menu scan: claude · claude-opus-5-5`, and
   **Settings → AI menu scanner → Test connection** shows *Connected — Claude*.

Optional: `MENU_AI_MODEL=…` to choose another Claude model (default `claude-opus-5-5`).

How it calls Claude: the official `@anthropic-ai/sdk` (`client.beta.messages.create`) with the
photos as image blocks, a strict JSON schema (`output_config.format`), and server-side refusal
fallback turned on (`fallbacks: 'default'`). Refusals, cut-off answers, a rejected key, rate
limits and outages all come back to the app as plain-English messages.

## 3. Plug in any other AI API

```
MENU_AI_PROVIDER=custom
MENU_AI_ENDPOINT=https://your-ai-service.example.com/read-menu
MENU_AI_KEY=your-custom-api-key      # optional, sent as "Authorization: Bearer …"
```

Your endpoint receives `POST` JSON:

```json
{ "images": [{ "data": "<base64 JPEG, no data: prefix>", "mediaType": "image/jpeg" }], "categories": ["Starters", "Mains"] }
```

and must answer `200` with:

```json
{
  "items": [
    { "name": "Masala Dosa", "price": 160, "category": "South Indian", "description": "Crisp rice crêpe",
      "veg": true, "spicy": false, "allergens": ["dairy"], "half_price": 0, "confidence": "high" }
  ],
  "model": "optional label", "notes": "optional text shown to the owner"
}
```

Only `name` and `price` are required; allergens use `dairy, nuts, gluten, egg, fish, soy`;
`confidence` is `high | medium | low`. Return `401/403` for a bad key and `429` when busy.

## 4. The Android APK

The APK has no Vite server, so run the standalone server somewhere the phone can reach:

```
node --env-file=.env.local server/menu-ai/standalone.mjs     # PORT=8787 by default
```

Then build the app pointing at it:

```
VITE_MENU_AI_ENDPOINT=https://your-server.example.com/api/menu-scan npx vite build
```

(`VITE_MENU_AI_ENDPOINT` is public — it is only an address, never a key.) If an APK is built
without it and finds no scan server, scans fall back to the built-in demo, labelled as such.

## Endpoints

| | |
|---|---|
| `GET /api/menu-scan/status` | `{ provider: "claude" \| "custom" \| "demo", model, configured }` — never the key |
| `POST /api/menu-scan` | body `{ images, sample?, categories? }` → `{ items, provider, model, notes }` |

Limits: 1–5 images, JPEG / PNG / WebP only (checked against the file's first bytes), 10 MB body.
Errors are `{ error, code }` with status `400` (bad input), `413` (too large), `415`, `429`,
`502/503` (AI service problem) or `500`. The app compresses each page to ≤ 1600 px JPEG first.

Quick check with no key (demo mode):

```
node server/menu-ai/standalone.mjs &
curl http://localhost:8787/api/menu-scan/status
```

## Security notes

- Keep keys in `.env.local` (git-ignored by `*.local`). Never use a `VITE_` prefix for a key — Vite
  copies `VITE_` variables into the JavaScript every visitor downloads.
- The status endpoint reports only the provider, model and whether it is configured.
- `@anthropic-ai/sdk` is imported only under `server/`; nothing in `src/` imports it, so it never
  ships in the app bundle.
- On a public server, set `MENU_AI_ALLOW_ORIGIN` to your app's origin instead of `*`, put it
  behind HTTPS, and add your own sign-in or rate limiting — anyone who can reach
  `/api/menu-scan` can spend your AI credits.
- Photos are sent to the AI provider to be read and are not stored by this server.
