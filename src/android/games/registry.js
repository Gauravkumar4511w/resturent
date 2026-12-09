// The five multiplayer games. Pure logic only (safe for the store and node tests).
// UI boards are lazy-loaded separately from boards.js.

import quiz from './quiz/logic.js'
import tap from './tap/logic.js'
import emoji from './emoji/logic.js'
import memory from './memory/logic.js'
import boxes from './boxes/logic.js'

/** Picker order. */
export const GAMES = [quiz, tap, emoji, memory, boxes]
export const GAME_LOGIC = Object.fromEntries(GAMES.map((g) => [g.id, g]))
export const gameTitle = (id) => GAME_LOGIC[id]?.title ?? 'a game'

/** Both ways to play every game. */
export const MODES = {
  table: { id: 'table', label: 'With my table', short: 'Table', blurb: 'Play against the people at your own table.' },
  versus: { id: 'versus', label: 'Table vs table', short: 'Versus', blurb: 'Team up with your table and take on another table.' },
}
