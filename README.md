# ironquill

A small, offline gym log that runs in the browser.

- Calendar with a blue dot on every day you trained
- Log exercises for any day: weight × reps for each set
- No timers, no stopwatch — just what you lifted
- Save a day as a routine, or repeat a past workout, so the next time you only fill in the numbers

Everything is stored in your browser (localStorage). Export/import a JSON backup from Settings.

**Open it:** https://levixon10.github.io/ironquill/ — on a phone, use "Add to Home Screen" and it works offline.

## How repeating works

1. Log a day: tap a date on the calendar → *Start empty workout* → *Add exercise* → enter kg and reps per set.
2. Next time, on the new day either pick a **routine** or **repeat a past workout**.
   The exercises, number of sets and weights are copied in; last time's reps show as grey hints.
3. Type the reps you did, or tap ✓ to say "same as last time". Change a weight if you went heavier.

Save any logged day as a routine with *Save as routine*, or build one in the Routines tab.

## Develop

No build step. Serve the folder (`python3 -m http.server`) and open it. `npm test` runs the unit tests.
Bump `CACHE` in `sw.js` when shipping changes.
