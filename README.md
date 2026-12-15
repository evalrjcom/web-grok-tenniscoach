# Baseline v1.1.0 — Tennis coach

A browser tennis coach from the first rally to match play. A court-side figure demonstrates each stroke position. Beside it: checkpoints, a miss to avoid, and a paraphrased idea from a well-known player.

No build step. No accounts. Progress stays on the device.

**Live app:** https://evalrjcom.github.io/web-grok-tenniscoach/

The studio layout — positions, setup, drills, rhythm, faults, a plan, and a challenge — follows the shape of [web-claude-golfcoach](https://github.com/evalrjcom/web-claude-golfcoach). The tennis model, copy, and motion are original.

## Sections

| Tab | What it does |
|---|---|
| **01 Strokes** | Forehand, two-handed and one-handed backhand, serve, volley, slice, overhead, and return. Each position has a cue, checks, a miss, and a player note. |
| **02 Setup** | Grip follows the stroke. Each check is marked in, out, or watch against the figure. |
| **03 Drills** | Beginner through advanced, with a rep counter, a one-minute focus timer, and “show on court”. |
| **04 Rhythm** | The rally figure hops on the tone. The serve ritual is four beats. |
| **05 Faults** | Late preparation, arm-only swings, a toss that falls behind you, a wristy volley, and the rest. |
| **06 Plan** | Six weeks, from a countable rally to patterns and points, plus a practice log. |
| **07 Challenge** | Name the shape, a quiz, call the ball, contact window, and point patterns. |

Levels: Beginner, Intermediate, Advanced. Right- or left-handed. Cameras: side, face, behind, above. Drag to orbit.

Player notes (Federer, Nadal, Djokovic, Serena, Alcaraz, Sinner, Świątek, Graf, Sampras, Agassi, Navratilova, Venus, Barty, McEnroe, Wawrinka, Borg, Evert, King, Ashe, Seles, Gauff, Osaka, Murray) are paraphrases, not quotations.

## Run locally

```bash
python3 -m http.server 8000
```

## Test

```bash
node tests/tenniscoach_test_v1.1.0.mjs
```

## Deploy

Settings → Pages → Source: **GitHub Actions**. The workflow tests, then deploys `main`.

## Disclaimer

Virtual practice, not a substitute for a qualified coach. Stop if something hurts.
