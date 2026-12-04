[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sunxi123987/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sunxi123987/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORD FORGE — melt two roots, forge one word

A small, original word game for the make.fun bounty
**Build a Word Game People Want to Play** (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

Built for the [make.fun word game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

Each round shows **two word-roots and a clue** — melt them into the one word
they forge. `FIRE + FLY` → `FIREFLY`. `GRASS + HOPPER` → `GRASSHOPPER`.

- **5 rounds, 90 seconds.** Forge all five words before the furnace cools.
- **Readable feedback on every guess:** each letter lights up green when it
  sits in the right place, amber when the word holds it elsewhere, grey when
  it is not in the word at all.
- **Combo scoring:** a correct word is worth 100 points, and each correct
  word in a row adds 50 more. Forging all five earns a time bonus of 2
  points per second left.
- **Deterministic:** a fixed 32-word bank and a fixed seed deal the same
  five rounds in the same order every game, so a playthrough can be replayed
  exactly.

## Controls

Type letters, **Enter** to forge, **Backspace** to erase, **S** to skip a
round. Mouse: click START FORGING, FORGE AGAIN, or SKIP. The end screen shows
total score, words forged, best combo, best forge and time bonus.

## Play it

Static files, no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this code in headless
Chrome (`?shot=start|play|end` stages each scene through the real rules):
the how-to-play screen, a round in progress with a guess and its feedback,
and the end screen.
