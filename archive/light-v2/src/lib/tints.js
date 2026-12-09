// Tint families shared by every section (see ui.jsx for usage).

/**
 * Tint families. Tailwind only generates classes it can see as full strings,
 * so always pick from this map instead of building class names dynamically.
 *   soft   – pale background wash        ring   – matching hairline ring
 *   icon   – icon tile (bg + fg)         text   – AA-safe coloured text on white/paper/soft
 *   solid  – filled button/badge (bg + AA-safe fg)
 *   dot    – small solid dot / progress fill
 *   border – visible border colour
 */
export const TINTS = {
  tomato: {
    soft: 'bg-tomato-50',
    ring: 'ring-tomato-100',
    icon: 'bg-tomato-100 text-tomato-700',
    text: 'text-tomato-700',
    solid: 'bg-tomato-600 text-white',
    dot: 'bg-tomato-500',
    border: 'border-tomato-200',
  },
  saffron: {
    soft: 'bg-saffron-50',
    ring: 'ring-saffron-100',
    icon: 'bg-saffron-100 text-saffron-700',
    text: 'text-saffron-700',
    solid: 'bg-saffron-300 text-ink-900',
    dot: 'bg-saffron-400',
    border: 'border-saffron-200',
  },
  basil: {
    soft: 'bg-basil-50',
    ring: 'ring-basil-100',
    icon: 'bg-basil-100 text-basil-700',
    text: 'text-basil-700',
    solid: 'bg-basil-600 text-white',
    dot: 'bg-basil-500',
    border: 'border-basil-200',
  },
  ocean: {
    soft: 'bg-ocean-50',
    ring: 'ring-ocean-100',
    icon: 'bg-ocean-100 text-ocean-700',
    text: 'text-ocean-700',
    solid: 'bg-ocean-600 text-white',
    dot: 'bg-ocean-500',
    border: 'border-ocean-200',
  },
  plum: {
    soft: 'bg-plum-50',
    ring: 'ring-plum-100',
    icon: 'bg-plum-100 text-plum-700',
    text: 'text-plum-700',
    solid: 'bg-plum-600 text-white',
    dot: 'bg-plum-500',
    border: 'border-plum-200',
  },
}
