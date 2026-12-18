# Aurora Post — Reindeer Courier Card Duel

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Zikri167/makefun-aurora-post-20261218-v3/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Zikri167/makefun-aurora-post-20261218-v3/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original offline card duel built for the
[make.fun "Make the best card game" competition](https://make.fun/c/best-card-game-20261218-0000).

You are a fox courier on the polar night shift. The polar-bear Postmaster
telegraphs his next card face-up. Deliver cards to three snowy routes whose
targets shift every round: finish under the target but above his total to win
the route, land exactly on it for a Perfect Delivery, and never go over —
that is a bust.

- Four suits (Stamp, Snow, Ribbon, Bell) plus six special parcels: fog,
  target shifts, bust saves, borrowed postage, express postage and shields.
- Combos: same-suit pairs add +2, three-suit sequences refund Postage, and an
  exact target with three suits doubles damage.
- Three difficulties, full mouse and keyboard control (1–6, Q/W/E, Space,
  Enter, R, M, P, H), synthesized WebAudio sound, zero network requests.

Open `game/index.html` in a desktop browser to play. `main.ts` (Node 22)
copies `game/` and `screenshots/` to the output directory and writes the
competition dossier via `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.
