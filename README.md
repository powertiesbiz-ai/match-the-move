# Match the Move

A free daily scenario game from PowerTies Consulting Group. Live at
https://match-the-move.vercel.app and on the apps hub at
https://powerties-apps.vercel.app/games/match-the-move.

## The game

Leads are not luck. They come from the Six Moves of Keith's More
Leads course, worked in order: call every past customer, team up
with referral partners, be where the asking happens, answer with
demonstration, ads only when the first four moves are working, and
collections handled with integrity. Each day brings one round of
three scenarios. Read the situation, match it to the move it calls
for, and see what the moment needed.

Three stages unlock as you play (Keith's longevity design: plain
matching exhausts in weeks, so the problems graduate):

- **Stage 1, Clean call** (plays 1 to 7): one situation, one right
  move. Pick it.
- **Stage 2, First things first** (from play 8): two moves would
  help; the lesson is the order. Pick the move that comes first.
- **Stage 3, Real problem check** (from play 15): some situations
  are misdiagnosed on purpose. The real problem is not a leads
  problem at all, and the right pick is "None of these. Wrong
  diagnosis." Genuine hard calls are mixed in, so always picking
  the trap fails too.

Each day is dealt Easy, Standard, or Hard by a date-seeded schedule
(about 30/45/25 across the year, never three Hard days in a row),
and the round draws only scenarios of that tier. One scored round
per day; the next round unlocks at the later of the next local
midnight and twelve hours after you finished. A completed round
counts toward your streak whatever the score. The habit is the
play.

The results screen keeps a per-move record: every scenario counted
against the move it turned on, so a player can watch which move
fools them most. The game's door is the More Leads course; the
game's ceiling is that door working as intended.

No sign-in, no accounts, no database. Everything (streak, per-move
record, history, a half-finished round) lives in your browser's
local storage.

## The scenario bank

`src/lib/bank.ts` is the content: the Six Moves (names and
definitions from the course build spec in
`~/workspace/courses-build/more-leads/`) and 60 scenarios, 24 Clean
/ 20 Sequencing / 16 Real problem check, sized across Easy,
Standard, and Hard. Keith's review copy is generated from the bank
(Match-the-Move-Scenario-Bank.docx in the workspace). Scenarios
derived later from published posts, or from Keith's reviewed
holding file, join by data-only edits with `availableFrom` set 28
days after their source, so a scenario never runs at the same time
as the material it came from. The holding file's drafts are never
in the live bank until Keith reviews them.

## Develop

```sh
npm install
npm run dev     # local play
npm test        # the full suite (bank, dealing, streak, storage)
npm run build   # typecheck + production build
```
