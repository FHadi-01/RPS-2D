# RPS 2D

RPS 2D is a pixel-art Rock, Paper, Scissors trainer-battle game built with React and Vite. Challenge colourful trainers across changing biomes, listen to their taunts, and build a streak through three game modes.

**Play online:** [rps-2d.vercel.app](https://rps-2d.vercel.app/)

## At a glance

| | |
|---|---|
| Stack | React 19, Vite, local browser assets |
| Modes | Casual, Hardcore, Endless |
| Persistence | Browser-local statistics; no account or backend required |
| Build | Vite development server or a standalone `dist/index.html` |
| Deployment | Vercel-compatible static build |

RPS 2D is intentionally self-contained. The game does not require a server, remote database, login, or paid API key.

## Features

- Pixel-art trainers, creatures, battle effects, and biomes
- Casual, Hardcore, and Endless modes
- Six-second Rock, Paper, Scissors chant with keyboard shortcuts
- Optional skip-on-pick and adjustable chant and animation speeds up to 3×
- Music, sound effects, pause controls, and volume settings
- Trainer personalities with mode-specific dialogue
- Heart-based trainer battles and persistent browser statistics
- Standalone production build that can be opened without a local server

## Game modes

### Casual

Face a 50-trainer run with three hearts. Winning a round removes one heart from the trainer; losing removes one of yours. Defeating a trainer fully restores all three hearts and sends you to the next battle.

### Hardcore

Face 10 trainers with 10 hearts for the entire run. Each trainer has one heart. Your hearts do not refill between battles, so every round matters.

### Endless

Use the Casual heart rules in an ongoing run with no fixed trainer limit. The run ends when you lose all your hearts. Your longest run is recorded in Statistics.

## How to play

Choose Rock, Paper, or Scissors using the buttons or press **R**, **P**, or **S**. The six-second chant gives two seconds to each move, and Skip chant on pick can end it early.

The rules are:

- Rock beats Scissors
- Scissors beats Paper
- Paper beats Rock
- Matching moves draw

Casual uses 50 trainers and fully restores all three hearts after each trainer defeated. Hardcore uses 10 trainers and 10 hearts for the full run. Endless uses its own one-heart restoration rule with no fixed finish. Statistics distinguish individual RPS rounds from trainers defeated and are stored locally in the browser.

## Run locally

Install [Node.js](https://nodejs.org/) 18 or newer, then open a terminal in the project folder:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL shown by Vite. For a standalone build:

```powershell
npm.cmd run build
```

The build writes a self-contained page to `dist/index.html`, which can be opened directly. Run the build again after changing source files. The `.cmd` form works in PowerShell when Windows blocks `npm.ps1`.

## Project structure

```text
src/
  App.jsx       React game, menus, battle flow, and statistics
  PixelArt.jsx  Pixel-art sprite components
  audio.js      Local music and sound effects
  style.css     Pixel UI, animations, and biome styling
  trainers.js   Trainer, biome, and dialogue data
scripts/
  inline-build.mjs  Creates the standalone dist/index.html build
```

## Deployment

The project is configured for Vercel with Vite. The production build uses `dist` as its output directory and runs:

```text
npm run build
```

The generated `dist/index.html` is self-contained and can be opened directly for a local production check.

## Quality notes

- Game statistics are stored locally in the browser.
- The trainer dialogue, sprites, audio, and game rules ship with the app.
- The build is deterministic from the checked-in source and package lockfile.
- No player account or network service is required for the core game loop.

## License

RPS 2D is licensed under the MIT License. See [LICENSE](LICENSE) for details.
