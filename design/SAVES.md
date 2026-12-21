# Saves menu — agreed scope, parked (21.12.2026)

Nikita: "also wanna add saving data mechanic. I can open saves menu and load any which i want" → scope "Yes this scope" → build as v5.52: "Not now" → "saves with godot. But godot certainly need" (21.12): the saves menu is built in the Godot port, not in the HTML build.

## Now in the game
One autosave in localStorage (`lb.save`, every 20 years, overwritten); "Continue" in the start menu; ≡ → Save writes a .json file; the start menu loads a file.

## Agreed scope (not built)
- ≡ → SAVES: 3 rotating autosaves (every 100 years) + 5 manual slots.
- Row: year, ring, people, real date/time, build version. Buttons: Save here / Load / Delete.
- Before loading: "Progress since year X will be lost." Old-version save loads with a warning.
- Start menu: Continue = newest; Load = the same list. File save/load stays.
- Gzip (CompressionStream) — required, see numbers. Full storage → a visible error.
- Scenario pw89. Not included: cloud saves, Ironman.

## Measured (serial bot, seed 11; G+SECTORS+PLANETS+HULLS, without the U part)
year 500: 174 KB · 1500: 506 KB · 3000+: 762 KB raw → gzip 103 KB → base64 137 KB.
9 raw saves ≈ 7 MB > ~5 MB localStorage per origin (all file:// builds share it).

## In Godot
Files in `user://` instead of localStorage: the ~5 MB limit and the gzip workaround go away (FileAccess.open_compressed). The scope above (slots, rotation, version label, warning) stays.

## Godot port — Nikita's decision, timing open
"godot certainly need". Claude's advice: start when stage 1 is frozen (mechanics table approved, intro rebuilt), so design changes are not done twice. The mechanics table = the port spec; core.js (no DOM) = the reference: same seed → same numbers in Godot.
