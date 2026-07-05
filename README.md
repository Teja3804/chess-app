# ♞ Chess

A full-featured chess app: play against the computer or pass-and-play locally,
then review the game with an engine-powered post-game analysis and a coaching
chatbot that explains whether each move was right or wrong.

## Features

- **Full rules** — legal move generation, castling, en passant, promotion,
  check/checkmate/stalemate, threefold repetition, fifty-move rule,
  insufficient material (via [chess.js](https://github.com/jhlywa/chess.js)).
- **Play vs computer** — Stockfish 18 runs entirely in the browser (WASM, in a
  Web Worker), with 5 difficulty presets from ~600 to full-strength Elo.
- **1 vs 1 local** — pass-and-play on one device, board auto-flips to face
  whoever is on move.
- **Clocks** (optional), captured-piece tracking, drag-and-drop or
  click-to-move, resign/draw, rematch.
- **Post-game analysis** — every move is re-evaluated by Stockfish and
  classified (Best / Excellent / Good / Inaccuracy / Mistake / Blunder), with
  an evaluation graph, best-move arrows on the board, and per-side accuracy.
- **Coach chatbot** — ask "was this the best move?", "was it right or wrong?",
  "what should I have played instead?", or "how did I do overall?" and get an
  answer generated from the actual engine evaluation of that position — no
  external API key required.

## Stack

React + TypeScript + Vite, `chess.js` for rules, `react-chessboard` for the
board UI, and the `stockfish` npm package (single-threaded WASM build) for
both the computer opponent and the analysis engine. Everything runs
client-side — there is no backend and no API key to configure.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview   # serve the production build locally
```

## Deploying

This is a static site (no server, no environment variables). Any static host
works:

- **Vercel**: import the repo, framework preset "Vite", defaults are fine.
- **Netlify**: build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: run `npm run build` and publish the `dist` folder (e.g.
  via the `gh-pages` package or a GitHub Actions workflow).

Note: the Stockfish WASM engine (`public/engine/stockfish.{js,wasm}`, ~7 MB)
is served as a static asset and requires no special HTTP headers — it's the
single-threaded build, so it doesn't need `SharedArrayBuffer`/COOP/COEP.
