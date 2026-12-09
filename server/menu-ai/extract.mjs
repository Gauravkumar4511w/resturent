// EmberTable — AI menu extraction (server side only; never imported from src/).
//
//   extractMenu({ images: [{ data, mediaType }], sample, categories }, env) → { items, provider, model, notes }
//
// Provider (from env — see .env.example):
//   claude     ANTHROPIC_API_KEY set, or MENU_AI_PROVIDER=anthropic (or claude). Model: MENU_AI_MODEL (default claude-opus-5-5).
//   custom     MENU_AI_PROVIDER=custom + MENU_AI_ENDPOINT (+ optional MENU_AI_KEY). Any AI API you bring.
//   demo       nothing configured: realistic sample dishes after ~1.2 s, clearly labelled.

import Anthropic from '@anthropic-ai/sdk'
import { normalizeItems, ALLERGEN_IDS } from '../../src/android/menu-scan/normalize.js'
import { DEMO_PAGE, sampleMenuItems } from '../../src/android/menu-scan/demoMenus.js'

export const DEFAULT_MODEL = 'claude-opus-5-5'

/** An error whose message is safe and friendly enough to show the restaurant owner. */
export class MenuAiError extends Error {
  constructor(message, { status = 502, code = 'upstream' } = {}) {
    super(message)
    this.name = 'MenuAiError'
    this.status = status
    this.code = code
  }
}

/** Which provider the env selects: 'claude' | 'custom' | 'demo'. Never includes the key itself. */
export function resolveProvider(env = process.env) {
  const forced = String(env.MENU_AI_PROVIDER ?? '').trim().toLowerCase()
  if (forced === 'custom') return { provider: 'custom', model: env.MENU_AI_MODEL || 'custom', configured: !!env.MENU_AI_ENDPOINT }
  if (forced !== 'demo' && (forced === 'anthropic' || forced === 'claude' || env.ANTHROPIC_API_KEY)) {
    return { provider: 'claude', model: env.MENU_AI_MODEL || DEFAULT_MODEL, configured: !!env.ANTHROPIC_API_KEY }
  }
  return { provider: 'demo', model: 'sample-data', configured: false }
}

export async function extractMenu({ images = [], sample = false, categories = [] } = {}, env = process.env) {
  const { provider, model } = resolveProvider(env)
  if (provider === 'claude') return extractWithClaude({ images, categories, model }, env)
  if (provider === 'custom') return extractWithCustom({ images, categories, model }, env)
  return extractDemo({ sample })
}

/* ------------------------------------------------------------------ demo */

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function extractDemo({ sample }) {
  await wait(1200)
  return {
    items: normalizeItems(sample ? sampleMenuItems() : DEMO_PAGE.items),
    provider: 'demo',
    model: 'sample-data',
    notes: sample
      ? 'Demo mode: these are the dishes printed on the sample menu photo. Add an AI key to read your own menus.'
      : 'Demo mode: no AI key is set up, so these are sample dishes — your photo was not read. Add a key to read real menus.',
  }
}

/* ------------------------------------------------------------- anthropic */

const ITEM_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'price', 'category', 'description', 'veg', 'spicy', 'allergens', 'half_price', 'confidence'],
  properties: {
    name: { type: 'string', description: 'Dish name exactly as printed' },
    price: { type: 'number', description: 'Full-portion price in the menu currency; 0 if no price is printed' },
    category: { type: 'string', description: 'The printed section heading the dish sits under' },
    description: { type: 'string', description: 'The printed description, or an empty string' },
    veg: { type: 'boolean' },
    spicy: { type: 'boolean' },
    allergens: { type: 'array', items: { type: 'string', enum: ALLERGEN_IDS } },
    half_price: { type: 'number', description: 'Half-portion price, 0 if none' },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
  },
}

export const MENU_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['restaurant_name', 'currency', 'items'],
  properties: {
    restaurant_name: { type: 'string' },
    currency: { type: 'string' },
    items: { type: 'array', items: ITEM_SCHEMA },
  },
}

function buildPrompt(pageCount, categories) {
  const known = categories.length ? `\nFor reference, the restaurant's app already has these sections: ${categories.join(', ')}. Still report each dish's heading as printed.` : ''
  return `These ${pageCount > 1 ? `${pageCount} photos are pages` : 'photo is a page'} of a restaurant's printed menu. A restaurant owner will review what you extract before it goes on their live digital menu.

Extract every dish exactly as printed:
- name: the dish name as printed (keep the menu's spelling).
- price: the full-portion price as a plain number in the menu's currency (no symbols). If a half and a full price are printed, put the full price here and the half price in half_price; otherwise half_price is 0. If no price is printed, use 0.
- category: the section heading the dish appears under, as printed.
- description: the printed description, or an empty string.
- veg, spicy, allergens: infer from the name and description, conservatively — if a dish could contain meat, egg or fish, set veg to false; mark spicy only when the menu or the dish clearly is; list an allergen (dairy, nuts, gluten, egg, fish, soy) when the dish usually contains it.
- confidence: "low" when the name or price is hard to read (blur, glare, folds, stains, handwriting), "medium" when you had to guess part of it, otherwise "high".

Ignore anything that is not a dish: addresses, phone numbers, opening hours, taxes and service-charge notes, slogans, page numbers.
restaurant_name is the restaurant's name if printed (else an empty string); currency is its ISO code, e.g. INR.${known}`
}

async function extractWithClaude({ images, categories, model }, env) {
  let response
  try {
    const client = new Anthropic(env.ANTHROPIC_API_KEY ? { apiKey: env.ANTHROPIC_API_KEY } : {})
    response = await client.beta.messages.create({
      model,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default', // refusal fallback, on by default
      output_config: { format: { type: 'json_schema', schema: MENU_SCHEMA } },
      messages: [
        {
          role: 'user',
          content: [
            ...images.map((i) => ({ type: 'image', source: { type: 'base64', media_type: i.mediaType, data: i.data } })),
            { type: 'text', text: buildPrompt(images.length, categories) },
          ],
        },
      ],
    })
  } catch (err) {
    throw friendlyAnthropicError(err, model)
  }

  if (response.stop_reason === 'refusal') {
    throw new MenuAiError("The AI declined to read this photo. Try a clearer photo of just the menu page, or add the dishes by hand.", { code: 'refusal' })
  }
  if (response.stop_reason === 'max_tokens') {
    throw new MenuAiError('This menu is too long to read in one go. Scan fewer pages at a time.', { code: 'truncated' })
  }
  const text = response.content.find((b) => b.type === 'text')?.text
  let parsed
  try {
    parsed = JSON.parse(text ?? '')
  } catch {
    throw new MenuAiError("The AI's answer couldn't be read. Please try again.", { code: 'bad_output' })
  }
  const items = normalizeItems(parsed.items)
  const where = parsed.restaurant_name ? ` from ${parsed.restaurant_name}` : ''
  const currency = parsed.currency && parsed.currency.toUpperCase() !== 'INR' ? ` Prices are in ${parsed.currency} — check them before publishing.` : ''
  return { items, provider: 'claude', model: response.model || model, notes: `Claude read ${items.length} dish${items.length === 1 ? '' : 'es'}${where}.${currency}` }
}

function friendlyAnthropicError(err, model) {
  if (err instanceof Anthropic.AuthenticationError) {
    return new MenuAiError('API key rejected. Check ANTHROPIC_API_KEY in .env.local and restart the server.', { code: 'auth' })
  }
  if (err instanceof Anthropic.CredentialsError) {
    return new MenuAiError('No Anthropic API key found. Add ANTHROPIC_API_KEY to .env.local and restart the server.', { code: 'auth' })
  }
  if (err instanceof Anthropic.PermissionDeniedError) {
    return new MenuAiError(`This API key isn't allowed to use ${model}. Check the key's workspace, or set MENU_AI_MODEL.`, { code: 'auth' })
  }
  if (err instanceof Anthropic.NotFoundError) {
    return new MenuAiError(`The AI model "${model}" wasn't found. Check MENU_AI_MODEL in .env.local.`, { code: 'config' })
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new MenuAiError('The AI is busy (rate limit reached). Wait a minute, then tap Retry.', { status: 429, code: 'rate' })
  }
  if (err instanceof Anthropic.BadRequestError) {
    const detail = String(err.error?.error?.message ?? '').slice(0, 160)
    return new MenuAiError(`The AI couldn't accept this request${detail ? ` (${detail})` : ''}. Retake the photo and try again.`, { status: 400, code: 'bad_photo' })
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new MenuAiError("The server couldn't reach the AI service. Check its internet connection and try again.", { code: 'network' })
  }
  if (err instanceof Anthropic.APIError) {
    const busy = err.status === 529 || err.status === 503
    return new MenuAiError(busy ? 'The AI service is overloaded right now. Try again in a minute.' : `The AI service returned an error (${err.status ?? 'unknown'}). Try again in a moment.`, { status: busy ? 503 : 502, code: busy ? 'rate' : 'upstream' })
  }
  return new MenuAiError('Something went wrong while reading the menu. Please try again.', { status: 500, code: 'internal' })
}

/* ---------------------------------------------------------------- custom */

async function extractWithCustom({ images, categories, model }, env) {
  if (!env.MENU_AI_ENDPOINT) {
    throw new MenuAiError('MENU_AI_PROVIDER is "custom" but MENU_AI_ENDPOINT is empty. Set it in .env.local.', { status: 500, code: 'config' })
  }
  let res
  try {
    res = await fetch(env.MENU_AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(env.MENU_AI_KEY ? { Authorization: `Bearer ${env.MENU_AI_KEY}` } : {}) },
      body: JSON.stringify({ images, categories }),
      signal: AbortSignal.timeout(Number(env.MENU_AI_TIMEOUT_MS) || 180_000),
    })
  } catch (err) {
    const timeout = err?.name === 'TimeoutError'
    throw new MenuAiError(timeout ? 'Your AI API took too long to answer. Try fewer pages.' : "The server couldn't reach your AI API (MENU_AI_ENDPOINT). Is it running?", { code: 'network' })
  }
  if (res.status === 401 || res.status === 403) throw new MenuAiError('Your AI API rejected the key. Check MENU_AI_KEY in .env.local.', { code: 'auth' })
  if (res.status === 429) throw new MenuAiError('Your AI API is busy (rate limit). Wait a minute, then tap Retry.', { status: 429, code: 'rate' })
  if (!res.ok) throw new MenuAiError(`Your AI API returned an error (${res.status}).`, { code: 'upstream' })
  const data = await res.json().catch(() => null)
  if (!data || !Array.isArray(data.items)) throw new MenuAiError('Your AI API answered without an "items" list.', { code: 'bad_output' })
  const items = normalizeItems(data.items)
  return { items, provider: 'custom', model: typeof data.model === 'string' ? data.model.slice(0, 60) : model, notes: typeof data.notes === 'string' ? data.notes.slice(0, 300) : `Read ${items.length} dishes.` }
}
