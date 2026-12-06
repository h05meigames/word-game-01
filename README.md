# LAST-LETTER LEAGUE

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/h05meigames/word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/h05meigames/word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game built for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Guess the word from its absurd definition — then the **last letter** of the word you just solved becomes the **first letter** of the next one. Ten words, one chain, three lives. It plays offline in a desktop browser from its own files — no libraries, no external assets, no network requests.

![LAST-LETTER LEAGUE title screen](screenshots/1-start.png)

## The twist

Most word games hand you a fresh word every round. Here the words are chained: solve `LEMON` and the next word must start with `N` — so the game deals you `NOODLE`, and after that something starting with `E`. The chain is the strategy: a long word is worth more than a short one, because its last letter decides what comes next. Every definition is original and deliberately absurd ("A yellow boomerang you can peel and eat" — BANANA), and the chain banner always tells you exactly which letter the next word starts with.

And a streak is worth protecting: solve **5 words in a row** and the next word is a ⭐ **BONUS WORD** that pays **double points** — the gold banner tells you when one is live, and the end screen counts how many you banked. There is at most one bonus word per game, so the streak that earns it has to be real.

## How to play

Open `game/index.html` in a desktop browser, or serve the folder locally:

```sh
node serve.ts --port 8080
# then open http://localhost:8080/
```

Click **START THE LEAGUE** and read the definition.

| Key | Action |
| --- | --- |
| Type letters / click tiles | Build the word in the slots |
| `Enter` or CHECK | Submit the word |
| `Backspace` / click a filled slot | Take a letter back |
| `H` | Hint — reveals one letter for 25 pts, once you have 25 pts banked |
| `⏭ SKIP` button | Skip the word — no life lost, but the streak resets and the word counts as missed |
| `M` | Mute |
| Mouse | Everything above works by clicking too |

## Scoring

- Correct word: **+100 pts**, plus **2 pts per second** left on the 45-second clock, plus **25 pts per word** in your current streak.
- **Bonus word:** solve 5 in a row and the next word pays **double** — same formula, ×2. At most one bonus word per game.
- **Skip:** stuck on a word? Skipping costs no life, but the streak resets, the word counts as missed, and a bonus word is forfeited if you skip it. Failing the tenth word — by a wrong guess, a timeout, or a skip — ends the game as a loss, not a win.
- Wrong guess or timeout: one life gone, streak reset, and the word is revealed before the chain moves on.
- Solve all 10 words to win; lose all 3 lives and the league is over.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The three screens: title, play, end |
| `game/style.css` | The whole look: warm paper, dark ink, one amber accent |
| `game/src/words.js` | The word list: ~100 original words with absurd definitions |
| `game/src/random.js` | Seeded RNG, so screenshot stages are reproducible |
| `game/src/engine.js` | Pure game logic: chain, scoring, lives, timer |
| `game/src/render.js` | DOM rendering from the engine state |
| `game/src/input.js` | Keyboard + mouse controls |
| `game/src/sound.js` | Synthesized WebAudio blips, no audio files |
| `game/src/shots.js` | Screenshot staging + headless win/loss proof |
| `game/src/main.js` | Boot: wires engine, renderer, input and clock |
| `main.ts` | Hand-in program: proves the game plays, writes the dossier |
| `serve.ts` | Tiny static server for local play |

## Play it

Try it here: https://make.fun/r/0ene8b3q
