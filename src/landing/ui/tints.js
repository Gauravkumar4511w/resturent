// v3 tint map. Tailwind only generates classes it can see as full strings, so
// always pick from these maps instead of building class names dynamically.
// For the plain v2 tints (soft, ring, icon, text, solid, dot, border) use TINTS
// from src/lib/tints.js — re-exported here for convenience.

export { TINTS } from '../../lib/tints.js'

/**
 *   stage  – background of a big .stage panel (pastel gradient)
 *   grid   – colour of the stage's perspective floor grid (CSS colour, set as --grid)
 *   tile   – raised clay icon tile (gradient + matching edge shadow + AA-safe icon colour)
 *   text   – AA-safe tinted text on white / canvas / stage
 *   chip   – small pill on a stage or white
 *   halo   – soft blurred glow behind objects
 *   depth  – three shades for .text-3d extrusion ({ '--d1', '--d2', '--d3' } style object)
 *   hex    – solid brand colour (for three.js / SVG)
 *   pastel – pastel clay colour (for three.js pedestals)
 */
export const TINT3 = {
  tomato: {
    stage: 'bg-linear-to-br from-[#fff5ef] via-[#ffebe2] to-[#ffd8c8]',
    grid: 'rgb(211 64 26 / 0.13)',
    tile: 'bg-linear-to-b from-tomato-500 to-tomato-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_3px_0_var(--color-tomato-800),0_10px_18px_-8px_rgb(211_64_26/0.6)]',
    text: 'text-tomato-700',
    chip: 'bg-white/85 text-tomato-700 ring-1 ring-tomato-200',
    halo: 'bg-tomato-200/60',
    depth: { '--d1': '#f9c9b4', '--d2': '#f1ad91', '--d3': '#e48f6d' },
    hex: '#ee5228',
    pastel: '#ffcdb6',
  },
  saffron: {
    stage: 'bg-linear-to-br from-[#fffaec] via-[#fff2cc] to-[#ffe39a]',
    grid: 'rgb(138 90 0 / 0.13)',
    tile: 'bg-linear-to-b from-saffron-300 to-saffron-400 text-ink-900 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_3px_0_var(--color-saffron-500),0_10px_18px_-8px_rgb(229_154_11/0.6)]',
    text: 'text-saffron-700',
    chip: 'bg-white/85 text-saffron-700 ring-1 ring-saffron-200',
    halo: 'bg-saffron-200/70',
    depth: { '--d1': '#ffe6a3', '--d2': '#ffd877', '--d3': '#f2c04c' },
    hex: '#f7b32b',
    pastel: '#ffe08a',
  },
  basil: {
    stage: 'bg-linear-to-br from-[#f2faf3] via-[#e3f3e6] to-[#c8e7cf]',
    grid: 'rgb(27 98 57 / 0.13)',
    tile: 'bg-linear-to-b from-basil-500 to-basil-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#134a2a,0_10px_18px_-8px_rgb(35_130_74/0.6)]',
    text: 'text-basil-700',
    chip: 'bg-white/85 text-basil-700 ring-1 ring-basil-200',
    halo: 'bg-basil-200/60',
    depth: { '--d1': '#c6e6cc', '--d2': '#a7d6b1', '--d3': '#86c493' },
    hex: '#2f9e5a',
    pastel: '#b3dcba',
  },
  ocean: {
    stage: 'bg-linear-to-br from-[#f1f7fe] via-[#e2effc] to-[#c8e0f8]',
    grid: 'rgb(27 79 138 / 0.13)',
    tile: 'bg-linear-to-b from-ocean-500 to-ocean-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#123a66,0_10px_18px_-8px_rgb(34_103_181/0.6)]',
    text: 'text-ocean-700',
    chip: 'bg-white/85 text-ocean-700 ring-1 ring-ocean-200',
    halo: 'bg-ocean-200/60',
    depth: { '--d1': '#c7def7', '--d2': '#a9cbf2', '--d3': '#88b6eb' },
    hex: '#2f7fd8',
    pastel: '#b0d3f5',
  },
  plum: {
    stage: 'bg-linear-to-br from-[#f7f4fe] via-[#ede6fc] to-[#dcd0f8]',
    grid: 'rgb(82 53 153 / 0.13)',
    tile: 'bg-linear-to-b from-plum-500 to-plum-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_3px_0_#3b2570,0_10px_18px_-8px_rgb(104_69_199/0.6)]',
    text: 'text-plum-700',
    chip: 'bg-white/85 text-plum-700 ring-1 ring-plum-200',
    halo: 'bg-plum-200/60',
    depth: { '--d1': '#ded3fa', '--d2': '#cbbaf5', '--d3': '#b49def' },
    hex: '#7c5ce0',
    pastel: '#d3c4f7',
  },
}
