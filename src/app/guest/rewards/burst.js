// Confetti pieces for the "points added" burst (adapted from the landing page).
// Full static class strings so Tailwind sees them. Pieces fan out left, up and
// down (95°–285°) so nothing pushes past the right edge of a 360px phone.

const COLORS = ['bg-tomato-500', 'bg-saffron-400', 'bg-basil-500', 'bg-ocean-500', 'bg-plum-500']
const SHAPES = ['size-2 rounded-full', 'h-2.5 w-1.5 rounded-sm', 'size-2 rotate-45 rounded-[2px]']
const FROM = (95 * Math.PI) / 180
const SPAN = (190 * Math.PI) / 180

export const BURST = Array.from({ length: 16 }, (_, i) => {
  const angle = FROM + (i / 15) * SPAN
  const dist = i % 2 ? 56 : 84
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    rot: (i % 3) * 140 - 140,
    delay: (i % 4) * 30,
    cls: `${SHAPES[i % SHAPES.length]} ${COLORS[i % COLORS.length]}`,
  }
})
