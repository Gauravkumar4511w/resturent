// Lazy-loaded game boards (UI). Each board: default export function Board({ room, state, me, move, now }).
import { lazy } from 'react'

export const BOARDS = {
  quiz: lazy(() => import('./quiz/Board.jsx')),
  tap: lazy(() => import('./tap/Board.jsx')),
  emoji: lazy(() => import('./emoji/Board.jsx')),
  memory: lazy(() => import('./memory/Board.jsx')),
  boxes: lazy(() => import('./boxes/Board.jsx')),
}
