# No Night: the ark program (v5.51)

Nikita, 21.12.2026 (verbatim):
- «remove all nights mentions in game. We changed design. Now player just develope empire. And while at 3th ring see message - "your empire big enough. Need to go to the next galaxy. Build ark". Like this i think. Open arc icon in menu and player could build arc. But at 7th ring all change, doomsday and need to diassemble all empire and escape in next galaxy»
- On the player choosing when doom starts: «Before open ring 7 player see message like "after this step будут необратимые последствия" (= this cannot be undone). But player cant go further without arc. If player forgot he receive basic level of arc but not nothing. He could go to stage 2»
- Countdown: «after final stage about 500 years for unbuild»
- Story word: «change to arc program»
- Choices: «yes bad play could go further, my opinion / also launch in 500 but player could launch early if he want»
- On point 9 (ark drive, doomsday, last flight were silent): «alexandra need to explain game mechanics»
- Scope confirmed: «Yes, build it».

## What is already in the game (v5.41, Nikita 16–17.11)
Ark opens at ring 3 (or year 1000). Ring 7 is the last. After it — the door; the player opens it when ready; the end comes DOOR_YEARS = 500 later; rings go dark from the edge in (DOOR_DARK). The unknown-date Night (`revealNight`, `NIGHT_YEARS`) is no longer called. So the Night today is mostly a word and a display.

## Scope (agreed 21.12)
1. No «Night» in anything the player sees: top bar, texts, terminal, Alexandra, journal. Internal names (`G.night`, `endNight`) stay — not visible, renaming is risk for nothing.
2. Top bar: nothing about the end at the start; from ring 3 «ARK PROGRAM» with the ark level; after the door «LAUNCH IN {n}».
3. Ring 3 message: «Your empire is big enough. Go to the next galaxy. Build the ark.»
4. Before the door: «This cannot be undone.»
5. Early launch any time after the door. If people stay on colonies or in flight — warning with their number, hold to confirm; they are lost.
6. End with no ready ark: a basic ark at the lowest level, not a loss. Earth starving stays a loss.
7. Alexandra explains once each: the ark program (ring 3), the door, the countdown, rings going dark, the launch. She says once why: the galaxy is dying.
8. Bots: new rule — idle and greedy must leave with the fewest people; real styles carry clearly more. New baseline shown to Nikita before writing.
9. Dead Night code removed, scenarios fixed.

## Objection recorded
With a free basic ark there is no loss at the end; the stake is how much you carry (people, cargo for stage 2). Until stage 2 exists it is only the end score. Accepted by Claude because it fits Nikita's stage 1 → stage 2 plan.
