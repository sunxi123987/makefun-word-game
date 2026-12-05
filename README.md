[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sunxi123987/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/sunxi123987/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# SPELLFALL — catch the rain, spell the words

A small, original word game for the make.fun bounty
**Build a Word Game People Want to Play** (`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

Built for the [make.fun word game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

Letters rain into a tray, one at a time, faster every level. You don't type
a word — you catch one: click touching letters (neighbours in any direction)
to spell a real word from the wordbook, then bank it.

- **7×8 tray, 1,581-word book.** Spell any real word of 3 letters or more
  from the letters on the tray — the path must hop from each letter to one
  touching it.
- **Bank to breathe:** banked tiles clear and the tiles above fall, so a
  long word buys the most room. Gold letters score triple.
- **Combo scoring:** words in a row multiply your points, up to ×5. A word
  that isn't in the book shakes the tray, breaks your combo and costs you
  the path.
- **The rain never stops:** every 5 banked words the rain falls faster.
  When no empty cell is left anywhere, the tray overflows and the game ends.

## Controls

Mouse: click tiles to spell, click BANK WORD (or press **Enter**) to bank,
**Esc** clears the path. **R** restarts from the end screen. The next three
letters to rain are previewed, so you can plan your next word while the
current one falls.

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
Chrome (`?shot=title|play|late|over` stages each scene through the real
rules: a solver reads the real tray, finds a real word on it, and the
autopilot clicks that path and banks it): the how-to-play screen with a
worked example, an early game with a word on the path, a deep game at
level 2 with a full banked list, and the end screen.

## v2 notes

v1 (WORD FORGE) placed 3,313th of 9,678 in round 2: its answer was the two
roots on screen joined together, so it played as a spelling quiz, not a
game. v2 replaces it with a real-time game — falling letters, spatial
word-hunting, risk against the clock — with a 1,581-word book instead of
32 fixed words.
