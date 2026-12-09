// Shared class strings for the service / pay / receipt demos.
// Full static strings so Tailwind v4 can see them.

/** Focus ring for a <label> wrapping a visually hidden radio or checkbox. */
export const FOCUS_RING_WITHIN =
  'has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tomato-500'

/** Tiny uppercase label used for sub-headings inside the phone screens. */
export const MINI_LABEL = 'font-mono text-[10px] font-bold tracking-[0.14em] text-ink-500 uppercase'

/** Small pill buttons inside the mock-ups. */
export const PILL_SOLID_BASIL =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-basil-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-basil-700 active:scale-[0.98]'
export const PILL_OUTLINE =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-ink-900 ring-1 ring-line-strong transition hover:bg-paper-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'

/** Status chips. */
export const CHIP_PAID = 'chip bg-basil-50 px-2 py-0.5 text-[10px] text-basil-700 ring-1 ring-basil-200'
export const CHIP_UNPAID = 'chip chip-neutral px-2 py-0.5 text-[10px]'
