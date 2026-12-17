# RPS 2D

A local rock, paper, scissors trainer battle made with React.

## Run locally

Install [Node.js](https://nodejs.org/), then open a terminal in this folder and run:

```powershell
npm.cmd install
npm.cmd run build
```

Double-click `dist/index.html` to play. You do not need to leave a terminal or server running. Run `npm.cmd run build` again after changing the source code. The `.cmd` form works in PowerShell when it blocks `npm.ps1`.

Choose a move with the buttons or press **R**, **P**, or **S** during the six second callout. Each word lasts two seconds. Trainer Pu chooses independently with an equal chance of each move.

The menu includes Casual Mode, instructions, and settings for music, sound effects, volume, and animation speed (0.5×, 1×, 2×, 3×, or skip). Settings are saved in your browser. The soundtrack and effects are generated locally, so the standalone game needs no downloaded audio files.

Casual Mode has 50 distinct trainers across 10 biomes. Each side has three hearts. Winning three rounds advances to the next trainer and refills both sides' hearts; losing three rounds ends the run.
