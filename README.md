# RPS 2D

A local rock, paper, scissors trainer battle made with React.

## Run locally

Install [Node.js](https://nodejs.org/), then open a terminal in this folder and run:

```powershell
npm.cmd install
npm.cmd run build
```

Double-click `dist/index.html` to play. You do not need to leave a terminal or server running. Run `npm.cmd run build` again after changing the source code. The `.cmd` form works in PowerShell when it blocks `npm.ps1`.

Choose a move with the buttons or press **R**, **P**, or **S** during the chant. At 1× chant speed, each word lasts two seconds. The opponent chooses independently with an equal chance of each move.

The menu includes Casual, Hardcore, and Endless modes, instructions, statistics, and settings for music, sound effects, volume, animation speed, chant speed, and skipping the chant after you pick. Settings and statistics are saved in your browser. The pixel font, soundtrack, and effects are bundled or generated locally.

Casual Mode has 50 trainers. Each side has three hearts; defeating a trainer restores one of your hearts, up to three. Endless Mode uses the same heart rules and continues until you lose. Hardcore Mode has 10 trainers; you start with ten hearts that must last the whole run, while each opponent has one heart. Trainer Pu always appears at the dojo. Statistics count each individual RPS win as a round win and each trainer defeated as a battle win.
