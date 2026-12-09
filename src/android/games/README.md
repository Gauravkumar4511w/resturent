# Games — contract

Five multiplayer games. Every game works in two modes (`games/registry.js` → `MODES`):

- **table** — free-for-all between everyone at one table (real phones + demo companions).
- **versus** — two tables, each a team; teammates' points add up; the winning table gets a bonus.

## A game = pure logic + a board

```
games/<id>/logic.js   pure rules (imported by the store — NO React, DOM, Date.now or Math.random)
games/<id>/Board.jsx  the UI (lazy-loaded via games/boards.js)
games/<id>/*.test.js  node tests for the logic (npm run test:android)
```

**Read `games/quiz/logic.js` first — it is the reference implementation.**

### logic.js — default export

```js
{
  id, title, emoji, tint /* tomato|saffron|basil|ocean|plum */, tagline, duration, howTo: [string],
  kind: 'realtime' | 'turns', minPlayers: 2, maxPlayers,
  init(ctx) → state                         // JSON-serialisable
  move(state, playerId, action, ctx) → state | null   // null = invalid / ignored (validate everything!)
  tick(state, ctx) → state | null           // time-based phase changes; null = unchanged
  bot(state, playerId, ctx) → action | null // what a demo player does now; null = wait
  isOver(state) → boolean
  scores(state) → { [playerId]: points }    // final points (also shown live)
}
```

`ctx = { now, room: { id, mode, teams, players: [{ id, name, table, team, bot }], seed }, rand(salt), rng }`

- `ctx.now` is the acting phone's clock. Timers: store `phaseEndsAt` timestamps in state and let
  `tick` advance phases; boards derive countdowns from `now`.
- `ctx.rand('some:salt')` → deterministic float [0,1) for this room+salt. Use it for bot delays and
  choices (salt with playerId + round) so every phone computes the same thing. `ctx.rng` is a
  seeded generator for `init` (e.g. `shuffle(arr, ctx.rng)` from engine.js).
- In versus mode `player.team` is the table id and `ctx.room.teams = ['T5','T3']`. Turn-based games
  should alternate teams: `turnOrder(players, teams)` from engine.js.
- Bots must act at a human pace (1–3 s per turn; realtime reactions 300 ms–2 s with misses) so a
  real player can win. Bots replace real players who leave mid-game (`p.bot` flips to true).
- Points: keep a full match roughly 20–100 points per player.
- A player can only ever affect their own move; `move` must reject out-of-turn / repeated /
  out-of-phase actions.

The store (`store/games.js`) handles rooms: `createRoom`, `joinRoom`, `leaveRoom`, `startRoom`,
`roomMove(roomId, playerId, action)`, `rematch`, `cancelRoom`, `respondChallenge`, selectors
`myRooms`, `joinableRooms`, `incomingChallenges`, `rivalTables`. `tickGames()` (run by the sim 4×/s)
calls `tick` and `bot`, fills lobbies with demo players, and awards points when `isOver`.
Room: `{ id, gameId, mode, status: lobby|playing|finished|cancelled, hostId, hostTable, teams,
players, state, results: { ranking, teamTotals, winnerTeam, winners, draw, bonus }, ... }`.

### Board.jsx — default export

```jsx
export default function Board({ room, state, me, move, now }) { … }
```

- `state` = `room.state`; `me` = this phone's player entry (`{ id, name, table, team }`);
  `move(action)` sends an action (returns true if accepted); `now` updates ~5×/s.
- Render the playing area only (the room screen around it shows the title, live scoreboard, food
  countdown and leave button). Fit 360–412 px wide; big touch targets; clear "your turn" / "waiting
  for others" states; show who answered / moved; reveal results per round. Theme: see ../README.md.
