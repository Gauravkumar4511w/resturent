// Tint class maps for the Android UI kit. Tailwind only generates classes it can see as full
// strings — pick from these maps, never build class names dynamically.

export { TINT3 } from '../../landing/ui/tints.js'

/* ------------------------------------------------------------------ tints */

/** Soft pill / badge per tint. */
export const PILL = {
  neutral: 'bg-canvas-2 text-ink-700 ring-1 ring-line',
  tomato: 'bg-tomato-50 text-tomato-700 ring-1 ring-tomato-200',
  saffron: 'bg-saffron-50 text-saffron-700 ring-1 ring-saffron-200',
  basil: 'bg-basil-50 text-basil-700 ring-1 ring-basil-200',
  ocean: 'bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200',
  plum: 'bg-plum-50 text-plum-700 ring-1 ring-plum-200',
  ink: 'bg-ink-900 text-white',
}
/** Small raised icon tile per tint. */
export const TILE = {
  neutral: 'bg-linear-to-b from-white to-canvas-2 text-ink-700 shadow-[inset_0_1px_0_#fff,0_0_0_1px_var(--color-line),0_3px_0_var(--color-line-strong)]',
  tomato: 'bg-linear-to-b from-tomato-500 to-tomato-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800)]',
  saffron: 'bg-linear-to-b from-saffron-300 to-saffron-400 text-ink-900 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_3px_0_var(--color-saffron-500)]',
  basil: 'bg-linear-to-b from-basil-500 to-basil-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#134a2a]',
  ocean: 'bg-linear-to-b from-ocean-500 to-ocean-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#123a66]',
  plum: 'bg-linear-to-b from-plum-500 to-plum-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#3b2570]',
}
/** Pale card wash per tint (for highlighted cards). */
export const WASH = {
  neutral: 'bg-white',
  tomato: 'bg-linear-to-br from-[#fff5ef] to-[#ffe4d8]',
  saffron: 'bg-linear-to-br from-[#fffaec] to-[#ffefc2]',
  basil: 'bg-linear-to-br from-[#f2faf3] to-[#dcf0e0]',
  ocean: 'bg-linear-to-br from-[#f1f7fe] to-[#dbeafb]',
  plum: 'bg-linear-to-br from-[#f7f4fe] to-[#e6ddfb]',
}
/** Solid progress / dot colour per tint. */
export const DOT = {
  neutral: 'bg-ink-400',
  tomato: 'bg-tomato-500',
  saffron: 'bg-saffron-400',
  basil: 'bg-basil-500',
  ocean: 'bg-ocean-500',
  plum: 'bg-plum-500',
}
/** AA text colour per tint. */
export const TEXT = {
  neutral: 'text-ink-700',
  tomato: 'text-tomato-700',
  saffron: 'text-saffron-700',
  basil: 'text-basil-700',
  ocean: 'text-ocean-700',
  plum: 'text-plum-700',
}

/** Join class names, skipping falsy ones. */
export const cx = (...a) => a.filter(Boolean).join(' ')

export const AVATAR_TINTS = ['ocean', 'plum', 'basil', 'saffron', 'tomato']
export const tintFor = (id = '') => AVATAR_TINTS[[...String(id)].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_TINTS.length]
