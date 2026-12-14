# Comparable games: how 15 strategy / colony / logistics games teach the first 15 minutes

> **Read this first — evidence quality.** Page fetching was blocked in this research session (factorio.com, forums.factorio.com, rimworldwiki.com, hoodedhorse.com, pcgamer.com, techradar.com, en.wikipedia.org, toucharcade.com, indiegamereviewer.com and others did not resolve). Every cited finding below therefore rests on **search-result extracts of the linked page, not on a full read of the page**. Quotes are as returned by the search tool and may be truncated or lightly paraphrased. Anything I know only from memory of playing/reading about these games is kept out of "Cited Findings" and listed under "Gaps" as **UNVERIFIED (memory)**. Coverage is uneven: strong for Factorio, RimWorld, Surviving Mars, Against the Storm; thin for Islanders, Dorfromantik, FTL, Frostpunk, Dyson Sphere Program, Into the Breach.

## 1. Per game: how do the first 15 minutes teach the basics (modal vs contextual vs none, clock, highlighting)?

### Takeaway
The sample splits into four families: (a) near-wordless "play a real level with one animated hint" (Mini Metro, Islanders); (b) short optional scripted tutorial separate from the real game (FTL, Dorfromantik, RimWorld tutorial mode, Surviving Mars post-patch, Against the Storm, Factorio "First Steps"); (c) the first real scenario *is* the tutorial, with tip popups appearing as concepts come up (Frostpunk "A New Home", Anno 1800 campaign, Timberborn, Oxygen Not Included, Dyson Sphere Program); (d) a persistent adaptive side panel that reacts to what the player has not yet done (RimWorld Learning Helper). The best-documented failures are at the two extremes: shipping with no tutorial (Surviving Mars) and an over-scripted tutorial that teaches how to solve the tutorial rather than the game (Factorio NPE).

### Cited Findings

**Mini Metro**
- On first launch the game briefly shows the title screen and then goes straight into a "tutorial subway" which, "aside from a few visual guides on how to play, plays out just like a standard level" — [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/MiniMetro)
- The hint is animated, not written: a circle station and a square station appear, then "a circle drawn by a dashed line appears and moves from the circle to the square", guiding the player to draw the first line; the author calls it "probably the most intuitive tutorial I have seen" — [Beizhen Hu, "Learning From Mini Metro"](https://beizhenhu.wordpress.com/2017/03/23/mini-metro/)
- Counter-view: TouchArcade's review calls it "an essentially wordless tutorial, but it doesn't amount to much if it doesn't tell you everything you need to know about basic functions" — [TouchArcade review](https://toucharcade.com/2016/12/30/mini-metro-review-train-braining/)
- Players in an early forum thread: "It really seems to need at least some kind of basic tutorial"; an App Store review reads "really fun but no tutorial" — [TouchArcade forum thread](https://toucharcade.com/community/threads/mini-metro-by-dinosaur-polo-club.295652/); [App Store listing](https://apps.apple.com/ca/app/mini-metro/id837860959?uo=2)
- A recurring player question is how to do non-obvious edits such as removing a station from a line (a Steam thread exists on exactly this) — [Steam discussion](https://steamcommunity.com/app/287980/discussions/0/1727575977591009174/)

**Slipways**
- "A comprehensive tutorial is available to read in-game, and this takes all of five minutes" — [Indie Game Reviewer](https://indiegamereviewer.com/slipways-review-outer-space-grand-strategy-at-its-most-simplified/)
- Wireframe's review praised "a tutorial system to ease in new players"; a review in the same result set says the first run removes pre-game choices and launches a basic scenario (attribution between the two reviews not confirmed) — [Film Stories / Wireframe review](https://filmstories.co.uk/reviews/slipways-review-4x-the-fun/)
- The developer also maintains an out-of-game text "Quickstart Guide" covering the same basics (probes, colonizing, slipways, planets upgrading when needs are met) — [slipways.net quickstart](https://slipways.net/quickstart/)
- For the PICO-8 original, a player comment says reading the quickstart guide is "obligatory for the most fun" — [itch.io Slipways Classic comments](https://krajzeg.itch.io/slipways/comments?before=16)
- Reviews describe the whole core loop as three actions: find planets with probes, choose each planet's industry, link planets with slipways — [Indie Game Reviewer](https://indiegamereviewer.com/slipways-review-outer-space-grand-strategy-at-its-most-simplified/)

**Frostpunk (1)**
- The first scenario doubles as the tutorial: "the New Home scenario pretty much is the tutorial. Then when a new feature is introduced in the other scenarios, you'll get a fast introduction course on it in the form of game tips" — [Steam discussion](https://steamcommunity.com/app/323190/discussions/0/4304949218856289332)
- Players describe a pop-up tutorial panel that "tells you what you can do, but it doesn't tell you how"; more tutorial screens unlock as new concepts are encountered — [Steam discussion](https://steamcommunity.com/app/323190/discussions/0/3960307437817838136)
- The tutorial prompts the player to switch the generator on during day 1 (players put it "some time before 20:00 on the first day") — [Steam discussion](https://steamcommunity.com/app/323190/discussions/0/1696048426813481734)
- A user review complains the tutorial was "small bits of text that popped up on the screen during play" and that early defeats came from not knowing certain things had to be deployed — [GameSpot user review](https://gamespot.com/frostpunk/user-reviews/2200-12796874/)
- The second law book (Purpose: order/faith) is not available at the start; it arrives later in the scenario "in an effort to give the people hope" — [Twinfinite review](https://twinfinite.net/pc/frostpunk-review)

**Against the Storm**
- Structure: two tutorial settlements followed by a World Map tutorial; skipping the first starts the second, skipping the second starts the World Map tutorial — [Steam discussion](https://steamcommunity.com/app/1336490/discussions/0/3487502140247176379/)
- Phase one covers building a settlement, exploring, lore and mechanics; phase two covers keeping villagers happy; then one more guided settlement before the world opens — [The Fandomentals](https://thefandomentals.com/against-the-storm-simple-and-achievable)
- Choice is removed while teaching: "during the tutorial, you don't have any choices; the tutorial tells you which Blueprint you get next" — [Hooded Horse wiki, Tutorial Walkthrough](https://hoodedhorse.com/wiki/Against_the_Storm/Tutorial_Walkthrough)
- Skippable per mission via Esc → "skip tutorial"; replayable later from a "Tutorials" panel on the left of the World Map HUD — [Steam discussion](https://steamcommunity.com/app/1336490/discussions/0/4624727169571027136/); [Steam discussion](https://steamcommunity.com/app/1336490/discussions/0/598517277775632615/)
- Tutorial tasks are non-binding: a developer reply to a bug report said tutorial orders are "only general suggestions" and that winning a tutorial mission without completing them is intended — [Steam bug-report thread](https://steamcommunity.com/app/1336490/discussions/4/4039231510649527967/?l=english)

**Factorio** (see also Q5 for the redesign history)
- Pre-0.17 and current: "First Steps", "a series of three levels which used to make up the demo and tutorial in 0.16 and earlier", reinstated in 2020 "both as the full game tutorial and the demo" — [FFF #342](https://www.factorio.com/blog/post/fff-342)
- 0.17 (2019) interlude: the "NPE/Introduction" scenario with the Compilatron robot giving hints and objectives — [FFF #342](https://www.factorio.com/blog/post/fff-342); [forum feedback thread](https://forums.factorio.com/viewtopic.php?t=66807)
- Later the team gained "the capability to show real game simulations in the Tips and tricks" (in-game animated demonstrations instead of static text) — [Factorio blog index](https://factorio.com/blog/5)

**Dyson Sphere Program**
- Has an "advisor" that issues prompts/"guidelines"; patch 0.6.15.5651 added "2 new guidelines from the advisor" — [DSP wiki patch notes](https://dsp-wiki.com/Patch_Notes)
- Advisor prompts became switchable in June 2021 (0.7.18.7063): "Now you can turn on/off the advisor's prompts in the [Settings - Miscellaneous] option" — [developer patch notes on Reddit mirror](https://redlib.hbubli.cc/r/Dyson_Sphere_Program/comments/nrkm65/june_3rd_dyson_sphere_program_patch_notes_07187063)
- Advisor pop-ups and tutorial pop-ups are distinct things (0.8.22.9331 added separate sound FX for "advisor pop-ups, tutorial pop-ups"); 0.10.28.20729 "fully remade English Localization and Advisor voiceovers" — i.e. the advisor is voiced — [DSP wiki patch notes](https://dsp-wiki.com/Patch_Notes)

**Anno 1800**
- The campaign functions as the tutorial: "pretty much a tutorial for a while as it gives you goals which are the logical progression you would follow" — [Steam discussion](https://steamcommunity.com/app/916440/discussions/0/3803903008593546682)
- A character guides the first city in the campaign ("your sister will guide you through setting up a new city") — [Shacknews review](https://www.shacknews.com/article/111267/anno-1800-review-revolutionize-and-synergize)
- Players choose a level of guidance and a lenient or harder start, in both campaign and sandbox — [Shacknews review](https://www.shacknews.com/article/111267/anno-1800-review-revolutionize-and-synergize)
- One review found the advisor "appears from time to time and lists some basic rules in three steps" and cannot be asked questions — [GameWatcher review](https://www.gamewatcher.com/anno-1800/review)
- The campaign "prepares you for the basics" but leaves trade routes and production chains mostly for players to work out — [New Game Network review](https://www.newgamenetwork.com/article/2104/anno-1800-review)

**Surviving Mars**
- Shipped (March 2018) with no tutorial, only "a few suggestive text-based hints" — "the threadbare tutorial offering little help" — [Push Square review](https://www.pushsquare.com/reviews/ps4/surviving_mars)
- The free Curiosity update (May 2018) added "a comprehensive tutorial separated into five thematic sections, introducing the core gameplay concepts in the different stages" — [Paradox dev diary #10](https://forum.paradoxplaza.com/forum/developer-diary/dev-diary-10-curiosity-by-boian-spasov-from-haemimont-games.1100568/)
- Players also lacked guidance on pre-game choices (sponsor, landing site) — [Steam discussion](https://steamcommunity.com/app/464920/discussions/0/1696048879948083319)

**Oxygen Not Included**
- No separate tutorial level; teaching is done "in menus, mouse-over tips, and unobtrusive tutorial notifications" — [PC Gamer](https://www.pcgamer.com/au/oxygen-not-included-is-a-deep-and-complex-sim-thats-also-easy-to-jump-into)
- Defenders on Steam say the game is "designed with the tutorial built in" (tooltips plus in-game encyclopedia) — [Steam discussion](https://steamcommunity.com/app/457140/discussions/0/4299319979686414707)
- A 2018 Klei-forum new player asked for an optional guided tutorial; another user argued against a full tutorial in favour of hint cards — [Klei forums](https://forums.kleientertainment.com/forums/topic/94609-tutorials/)

**RimWorld**
- Alpha 15 (Aug 2016) added two things: a scripted tutorial and the Learning Helper. The tutorial teaches "setting up a game, building a small self-sustaining colony, and defeating the first raider" and "locks out irrelevant controls and highlights relevant controls" — [Ludeon blog, Alpha 15](https://ludeon.com/blog/2016/08/alpha-15-tutorial-and-drugs-released/)
- Learning Helper sits in the top right; "If something happens relating to a concept the player hasn't learned, that lesson will be activated and shown on the learning helper" — [RimWorld wiki](https://rimworldwiki.com/wiki/Learning_helper)
- Lessons are "shown as needed by circumstance, or on a slow timer"; they are auto-marked learned when the player performs the interaction, or can be ticked off manually; the helper "can be expanded and searched for any lesson"; it replaced older yellow pop-up messages and learning alerts — [Ludeon blog, Alpha 15](https://ludeon.com/blog/2016/08/alpha-15-tutorial-and-drugs-released/)
- Learning progress persists across saved games — [Double Eleven, console patch 1.11](https://rimworld.double11.com/news/patch-111)
- Can be switched off in Options → gameplay — [Steam discussion](https://steamcommunity.com/app/294100/discussions/0/591762405949789491)

**Timberborn**
- Oct 2021 update: "Added additional tips to the tutorial. Icons related to the currently active tip will now blink." — [Player.One patch summary](https://www.player.one/timberborn-update-2021-10-07-tutorial-improvements-and-bug-fixes-142959)
- A later patch replaced it with a new tutorial that "can highlight buildings and UI buttons during certain steps"; in-progress saves were reset to step one of the new tutorial — [SteamDB patch notes](https://steamdb.info/patchnotes/12110815)
- Update 5 tuned the order of steps ("Build the Inventor's Hut" moved before "Build Lodges") and softened the first hazard: the first badtide on easy/normal "always lasts only a day", to give new players a taste before full force — [SteamDB patch notes](https://steamdb.info/patchnotes/12110815)
- Player suggestion board still carries "Further Expand and Improve tutorial – how to place pump, connect roads, build dams" — [Timberborn Feature Upvote](https://timberborn.featureupvote.com/suggestions/224186/further-expand-tutorial)

**Islanders**
- Teaching is done by placement preview: a pale blue radius appears around the building being placed and a number on the piece shows the points it would earn — [Hardcore Gamer review](https://hardcoregamer.com/reviews/review-islanders/328413/)
- Difficulty ramps by itself: the score needed for the next pack "is fairly low at the start, but the requirements increase as more buildings and combos are added" — [Hardcore Gamer review](https://hardcoregamer.com/reviews/review-islanders/328413/)
- The 2025 sequel Islanders: New Shores "starts teaching you how to play before you even get to the main menu" (camera move, zoom) — [GameGrin review](https://www.gamegrin.com/reviews/islanders-new-shores-review/)

**Dorfromantik**
- "A quick tutorial introduces you to the concept of 'tile placement'"; completing it the first time awards a new tile — [TheXboxHub review](https://www.thexboxhub.com/dorfromantik-review/)
- The tutorial "can be replayed at any time", but the reviewer felt the best way to learn is "to jump in and start playing and experimenting" — [Shacknews review](https://www.shacknews.com/article/130138/dorfromantik-review-peaceful-puzzler-that-makes-you-feel-right-at-home)
- "Hard to explain on paper, but after playing the brief tutorial and a few rounds of the main mode, it will begin to click" — [New Game Network](https://www.newgamenetwork.com/?p=120749)

**FTL**
- The game asks whether you want to play the tutorial on first launch; afterwards it is a menu option — [Digital Trends guide](https://www.digitaltrends.com/gaming/ftl-faster-than-light-advanced-edition-guide/)
- About five minutes long — [TechRaptor review](https://techraptor.net/content/ftl-review-captain-ship)
- It is a scripted fight teaching crew control, ship systems and power, including having you target enemy shields with a missile — [Space Sector review](https://www.spacesector.com/blog/2012/09/ftl-faster-than-light-review/)
- It covers the most critical mechanics and leaves "some of the less important ones … to discover on your own" — [GameSpot review](https://www.gamespot.com/reviews/ftl-faster-than-light-review/1900-6396645/)

**Into the Breach**
- Design rule from Justin Ma: "As a game design principle, we would sacrifice cool ideas for the sake of clarity every time"; testers were observed re-reading a weapon description several times and still not understanding it, and such content was cut or reworked — [Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Telegraphing is "the big point": enemies queue attacks that resolve after the player acts, so the board itself states what will happen next — [Shacknews preview](https://www.shacknews.com/article/99108/into-the-breach-preview-ftls-creators-pit-mechs-against-aliens-in-post-apocalyptic-warfare)
- PC Gamer praised it for teaching with little text because it "tells you what's going to happen next turn" — [PC Gamer via PressReader](https://www.pressreader.com/usa/pc-gamer-us/20190101/282389810553787)

### Inferences
- Summary table (C = cited above, M = my memory, unverified):

| Game | Main teaching vehicle | Separate tutorial? | Skippable | Highlight/pulse of UI | Clock during teaching |
|---|---|---|---|---|---|
| Mini Metro | one animated ghost gesture in a real level (C) | no, first level (C) | n/a | animated dashed line (C) | runs; game has pause (M) |
| Slipways | short in-game read-through + simplified first run (C) | partly (C) | yes (M) | unknown | turn-like, no time pressure per action (M) |
| Frostpunk | tip popups inside first scenario (C) | no (C) | popups dismissible (M) | unknown | popups pause (M) |
| Against the Storm | 2 guided settlements + map tutorial (C) | yes (C) | yes, per mission (C) | yes (M) | pausable RTwP (M) |
| Factorio | 3-level First Steps + tips-and-tricks simulations (C) | yes (C) | yes (M) | objective arrows (M) | real time |
| Dyson Sphere Program | voiced advisor prompts + tutorial popups in the real game (C) | no (M) | advisor can be turned off (C) | unknown | real time (M) |
| Anno 1800 | campaign quests + advisor character (C) | campaign = tutorial (C) | play sandbox instead (C) | unknown | real time |
| Surviving Mars | 5-part tutorial added post-launch; hints (C) | yes (C) | yes (M) | unknown | pausable (M) |
| Oxygen Not Included | tooltips + notifications + encyclopedia (C) | no (C) | n/a | unknown | pausable (M) |
| RimWorld | scripted tutorial + adaptive side panel (C) | yes, optional (C) | yes; helper can be disabled (C) | yes, and irrelevant controls locked (C) | pausable (M) |
| Timberborn | step list in the real game, blinking icons/highlights (C) | no, in first settlement (C) | yes (M) | yes (C) | pausable (M) |
| Islanders | placement preview with score numbers (C) | no (M) | n/a | radius + numbers (C) | no clock |
| Dorfromantik | brief replayable tutorial (C) | yes (C) | yes (M) | unknown | no clock |
| FTL | ~5 min scripted fight (C) | yes, offered on first launch (C) | yes (C) | arrows (M) | scripted pauses (M) |
| Into the Breach | the board telegraphs everything; tooltips (C) | optional short one (M) | yes (M) | attack previews (C) | turn-based |

- Closest structural matches to LAST BERTH (single screen, real time with pause, lines between nodes, a deadline): Mini Metro (lines between nodes, single screen), Slipways (space, links between planets, short session), Frostpunk (looming deadline, first scenario as tutorial), Against the Storm (RTwP, timer pressure, guided first settlements).
- The games that teach with the least text (Mini Metro, Islanders, Into the Breach) all have a very small verb set (Slipways' reviewers count three actions; Mini Metro's first hint is one drag) and a UI that shows the consequence before commitment (score preview, telegraphed attack). The low-text approach looks like a property of the rules, not just of the tutorial.

### Gaps
- **Clock behaviour during teaching** is not confirmed by any source found for any of the 15 games. UNVERIFIED (memory): Frostpunk tutorial popups pause the game; FTL's tutorial stops at scripted steps; RimWorld's Learning Helper never pauses; Against the Storm/ONI/Timberborn/Surviving Mars allow free pausing while reading.
- **Mini Metro:** no developer statement found on why the tutorial is wordless or how it was tested; GDC/NZGDC talks by Peter Curry surfaced only as titles. UNVERIFIED (memory): later upgrades (carriages, tunnels, interchanges) are explained only by an icon plus one line at the weekly reward choice.
- **Slipways:** conflicting descriptions (read-through text vs "tutorial system"); could not confirm whether the Steam version's tutorial is interactive with highlights. UNVERIFIED (memory): the Steam release has a guided first game with step prompts, plus an in-game manual. No developer devlog on onboarding found.
- **Frostpunk:** no critic review or 11 bit post describing the exact popup sequence found; the GameSpot user-review attribution is from a search extract and should be re-checked.
- **Dyson Sphere Program:** no source describes what the advisor says in the first 15 minutes, whether prompts are blocking, or whether the 2021 toggle still exists in the current build. UNVERIFIED (memory): advisor is an ambient voiced AI with top-of-screen text, non-blocking; a mission/guide list on the side tells you the next research.
- **Islanders:** no source confirms presence/absence of an explicit tutorial in the 2019 game. UNVERIFIED (memory): none beyond tooltips on building cards.
- **Into the Breach:** existence, length and optional status of its tutorial not confirmed by a source.
- **Dorfromantik, FTL:** no information on highlighting or blocking.
- **Factorio 2.0 / Space Age (2024):** could not confirm current state of tutorial triggers or "trigger technologies" teaching role. UNVERIFIED (memory): tips-and-tricks entries are unlocked by player actions and shown as a non-blocking notification; 2.0 added technologies unlocked by doing an action (e.g. crafting an item) rather than by science.

## 2. Which games gate features one at a time, and how strictly?

### Takeaway
Hard gating during teaching is documented for RimWorld's tutorial (controls locked out), Against the Storm's tutorial settlements (no blueprint choice), Factorio's level-based First Steps and — to a degree that the lead designer judged harmful — Factorio's NPE. The lighter variant, where nothing is locked but new explanations appear only when the concept first shows up, is documented for Frostpunk, RimWorld's Learning Helper and Timberborn's step list.

### Cited Findings
- RimWorld tutorial "locks out irrelevant controls and highlights relevant controls" — [Ludeon blog, Alpha 15](https://ludeon.com/blog/2016/08/alpha-15-tutorial-and-drugs-released/)
- Against the Storm: "during the tutorial, you don't have any choices; the tutorial tells you which Blueprint you get next" — [Hooded Horse wiki](https://hoodedhorse.com/wiki/Against_the_Storm/Tutorial_Walkthrough)
- Against the Storm reviewers credit this with letting the player "learn all the basics without spoiling too much of the game's true complexity right out of the gate" — [Game8 review](https://game8.co/articles/reviews/against-the-storm-review)
- Factorio's own critique of over-gating (old campaign, 2018): player actions are so constrained that the player "learns just how to solve the tutorial rather than learning the concepts" — [FFF #241](https://factorio.com/blog/post/fff-241)
- Factorio's opposite failure (NPE, 2019): it "forced players to use assembling machines early, which breaks the progression, which is one of the cornerstones of Factorio game design" — [FFF #327 (Steam mirror)](https://steamcommunity.com/games/427520/announcements/detail/1693848448219612435)
- Frostpunk: tutorial screens "unlock as you run across new concepts"; later scenarios introduce each new feature with a short tip — [Steam discussion](https://steamcommunity.com/app/323190/discussions/0/3960307437817838136); [Steam discussion](https://steamcommunity.com/app/323190/discussions/0/4304949218856289332)
- Frostpunk's second law book is withheld until later in the scenario — [Twinfinite review](https://twinfinite.net/pc/frostpunk-review)
- Timberborn softens the first hazard instead of hiding it: first badtide on easy/normal lasts one day — [SteamDB patch notes](https://steamdb.info/patchnotes/12110815)
- Islanders gates content by score: a filled gauge grants the next building pack, with the threshold rising over time — [Hardcore Gamer review](https://hardcoregamer.com/reviews/review-islanders/328413/)
- Slipways' first run strips pre-game choices and starts a basic scenario — [Film Stories / Wireframe review](https://filmstories.co.uk/reviews/slipways-review-4x-the-fun/)
- Dorfromantik rewards finishing the tutorial with a new tile (unlock as reward, not as restriction) — [TheXboxHub review](https://www.thexboxhub.com/dorfromantik-review/)

### Inferences
- Rough strictness ranking from the evidence: RimWorld tutorial mode and Against the Storm tutorial settlements (hard lock) > Factorio First Steps (level-scoped tech) > Frostpunk / Islanders / Anno (systemic unlocks that exist for all players, doubling as pacing) > Timberborn / ONI / DSP (everything reachable, guidance only) > Mini Metro (nothing locked, almost nothing to lock).
- Factorio's two critiques point in opposite directions and together define the trap: gate too hard and the player solves the tutorial, not the game; rearrange the real progression to make the tutorial lively and the tutorial stops representing the game. The safe pattern in the sample is gating that is *the game's own progression* (Frostpunk law books, Islanders packs), not a tutorial-only overlay.
- Softening the first instance of a threat (Timberborn's one-day badtide) is a gating technique applied to danger instead of features — directly relevant to a deadline mechanic like the Night.

### Gaps
- UNVERIFIED (memory), no source found in this session: Anno 1800 unlocks buildings by population tier and count (the strongest systemic gating in the sample); Against the Storm unlocks whole mechanics (trade, further species, cornerstones depth) through meta-progression over the first several settlements; Mini Metro starts with 3 stations and 3 lines and adds one asset per in-game week; ONI and Surviving Mars gate buildings behind research; Frostpunk hides the tech tree until a Workshop is built.
- No source quantifies how many buttons/options are visible at minute 0 in any of these games.

## 3. Which use a named character / advisor voice, and is it blocking or ambient?

### Takeaway
Three games in the sample have a documented guide persona: Factorio's Compilatron (2019, later dropped with the NPE), Dyson Sphere Program's voiced advisor (still present, switchable off since 2021) and Anno 1800's campaign sister/advisor. The clearest evidence on how such a character should behave comes from Factorio playtests: players liked the character's presence and disliked it acting for them or making them wait.

### Cited Findings
- Factorio playtest finding: "People like Compilatron to be there. People don't like it when Compilatron does anything for them." — [FFF #329 (devtrackers mirror)](https://devtrackers.gg/factorio/p/302a88a2-friday-facts-329-campaign-reassessment)
- Player complaint about pacing by the character: waiting "a dozen seconds or so at a time" for Compilatron to give the next hint felt frustrating — [Factorio forum, 0.17.3 campaign feedback](https://forums.factorio.com/viewtopic.php?t=66807)
- Forum critique of tutorial-only devices: "Mechanisms that are there only for the needs of tutorial, but not in the game later on", naming Compilatron — [Factorio forum, FFF #327 thread](https://forums.factorio.com/viewtopic.php?t=79394&start=40)
- When the NPE was removed, Wube said "We might leave some assets in if they are significant enough (for instance the Compilatron)" — [FFF #342](https://www.factorio.com/blog/post/fff-342)
- Dyson Sphere Program: advisor prompts are a setting that can be turned off; advisor has voiceovers that were fully re-recorded for English in 0.10.28 — [DSP wiki patch notes](https://dsp-wiki.com/Patch_Notes)
- Anno 1800: the player's sister guides city setup in the campaign; an advisor "appears from time to time" with three-step rule lists and cannot be queried — [Shacknews](https://www.shacknews.com/article/111267/anno-1800-review-revolutionize-and-synergize); [GameWatcher](https://www.gamewatcher.com/anno-1800/review)
- RimWorld deliberately has no character: the Learning Helper is a plain searchable panel in the top right — [RimWorld wiki](https://rimworldwiki.com/wiki/Learning_helper)

### Inferences
- The Factorio data argues for an advisor that is ambient and never the bottleneck: present, commenting, pointing — but not performing actions and not gating the next step on its own speech timer.
- DSP adding an off switch within five months of early-access launch suggests that an always-talking advisor irritates returning/experienced players; any advisor needs a mute from day one.
- No game in the sample is documented as using a *blocking* named character (click-to-dismiss dialogue) as its main teaching tool in the current version; the one that leaned furthest that way (Factorio NPE) removed it.

### Gaps
- Whether any of these advisors block input (modal dialogue requiring a click) is not stated in any source found.
- UNVERIFIED (memory): Frostpunk has no advisor character (anonymous popups); Against the Storm frames the tutorial through the Queen's Envoy/viceroy fiction with text panels; Surviving Mars has an unnamed mission-control style hint voice; FTL, Mini Metro, Islanders, Dorfromantik, Into the Breach, ONI, Timberborn have none (Into the Breach's pilots bark flavour lines but do not teach).

## 4. Which rely on objectives / quest lists as the main teaching tool?

### Takeaway
Objective lists carry most of the teaching in Anno 1800's campaign, Against the Storm's tutorial settlements, Timberborn's step list, Factorio's First Steps/NPE and Frostpunk's scenario goals; Against the Storm's developers explicitly treat tutorial orders as suggestions that can be ignored. Mini Metro, Islanders, Into the Breach, ONI and RimWorld's Learning Helper do not use an objective list for teaching.

### Cited Findings
- Anno 1800 campaign "gives you goals which are the logical progression you would follow" — [Steam discussion](https://steamcommunity.com/app/916440/discussions/0/3803903008593546682)
- Against the Storm: tutorial orders are "only general suggestions on what you may want to focus on"; finishing a tutorial without them is intended — [Steam bug-report thread](https://steamcommunity.com/app/1336490/discussions/4/4039231510649527967/?l=english)
- Timberborn's tutorial is a sequence of named steps ("Build the Inventor's Hut", "Build Lodges") whose order the developers tune; icons for the active tip blink — [SteamDB patch notes](https://steamdb.info/patchnotes/12110815); [Player.One](https://www.player.one/timberborn-update-2021-10-07-tutorial-improvements-and-bug-fixes-142959)
- Factorio NPE had objectives culminating in a biter-wave defence that killed some new players unexpectedly — [Factorio forum, new-player experiences](https://forums.factorio.com/viewtopic.php?t=66853)
- Frostpunk's tutorial "tells you what you can do, but it doesn't tell you how" — [Steam discussion](https://steamcommunity.com/app/323190/discussions/0/3960307437817838136)
- RimWorld's helper is driven by events and a slow timer, not by a checklist the player must finish — [Ludeon blog, Alpha 15](https://ludeon.com/blog/2016/08/alpha-15-tutorial-and-drugs-released/)
- Surviving Mars' post-launch tutorial is organised as five thematic sections by game stage — [Paradox dev diary #10](https://forum.paradoxplaza.com/forum/developer-diary/dev-diary-10-curiosity-by-boian-spasov-from-haemimont-games.1100568/)

### Inferences
- Two different uses of a list appear: a *script* (Timberborn, Factorio First Steps: do step N to see step N+1) and a *compass* (Against the Storm orders, Anno quests: here is what is sensible next, ignore at will). The "compass" form survives into the real game in Against the Storm (orders) and Anno (quests), so the teaching device is not thrown away after the tutorial — the opposite of the "tutorial-only mechanism" criticised on the Factorio forum.
- The Frostpunk complaint ("what, not how") is the typical weakness of objective-only teaching: a goal names an outcome; it needs a pointer to the control that achieves it (Timberborn's blinking icon, RimWorld's control highlight).

### Gaps
- UNVERIFIED (memory): Frostpunk shows scenario objectives in a top-left list from minute one ("gather coal", "turn on the generator", "build tents") and this list is effectively the tutorial script; DSP has a guide/mission checklist; Dorfromantik's "quests" are per-tile numeric goals, a scoring mechanic, not a tutorial; Slipways' council tasks are score goals, not teaching.
- No source found comparing completion rates of list-driven vs. contextual teaching.

## 5. What do reviews, developer posts, patch notes and community threads say about these tutorials working or failing?

### Takeaway
The best-documented lessons are developer admissions: Haemimont called shipping Surviving Mars without a tutorial "a straight honest to god mistake" and patched one in within two months; Wube spent roughly two years on a new Factorio introduction, concluded "the fundament on which it was built was wrong", and reverted to the old three-level tutorial. Against the Storm's and RimWorld's approaches are received well, with "slow first hours" the main complaint about the former; wordless or tooltip-only approaches (Mini Metro, ONI) draw consistently split reactions.

### Cited Findings

**Factorio — redesign history**
- May 2018, FFF #241: the old first level "gives the impression of being a Minecraft clone" (manual mining, hand-crafting); assemblers and electricity come too late; the campaign constrains the player so much they learn "how to solve the tutorial rather than learning the concepts" — [FFF #241](https://factorio.com/blog/post/fff-241)
- Goal of the NPE: "to widen the audience of Factorio"; "it takes new players a long time to get into the game and many stop playing before 'getting it'"; the approach was to show new players more of the mid game early — [FFF #342](https://www.factorio.com/blog/post/fff-342)
- 2019 focus tests (FFF #306): new players "had very little trouble understanding how to place structures, even without assistance", but "brand new players can't tell the difference between ghosts and real structures" — [Factorio forum, FFF #306 thread](https://forums.factorio.com/viewtopic.php?t=73979&start=120)
- The team noted "in-house focus testing starts to be less useful than large scale community testing" — [Factorio forum, new-player experiences](https://forums.factorio.com/viewtopic.php?t=66853)
- Dec 2019, FFF #327 (kovarex): the new tutorial forces assemblers early and "breaks the progression"; "we found something very close to a local maximum"; "there was no way of just tweaking the new tutorials, the fundament on which it was built was wrong" — [FFF #327 (Steam mirror)](https://steamcommunity.com/games/427520/announcements/detail/1693848448219612435)
- Jan 2020, FFF #329 playtest notes: "players dislike being told that they must restart, yet players (ironically) don't have regrets after they restart"; "new players (< 30 hours) benefit from rebuilding 1-3 times" — [FFF #329 (devtrackers mirror)](https://devtrackers.gg/factorio/p/302a88a2-friday-facts-329-campaign-reassessment)
- Apr 2020, FFF #342: "Very soon the NPE/Introduction will be removed and the First Steps campaign will be reinstated, both as the full game tutorial and the demo"; after finishing the scenario Kovarex "realised that the experience was not in line with his vision for the game"; the cost was judged too high — [FFF #342](https://www.factorio.com/blog/post/fff-342)
- Community feedback on the NPE: inconsistent messaging (electricity appearing without explanation), waiting on Compilatron, dying to the final biter wave — [Factorio forum, 0.17.3 campaign feedback](https://forums.factorio.com/viewtopic.php?t=66807); [Factorio forum, new-player experiences](https://forums.factorio.com/viewtopic.php?t=66853)

**Surviving Mars**
- CEO Gabriel Dobrev: "Before launch, we thought to ourselves: nobody wants to play a tutorial"; he called the omission "a straight honest to god mistake" — [PC Gamer](https://www.pcgamer.com/surviving-mars-dev-made-a-straight-honest-to-god-mistake-by-overlooking-tutorials)
- Dev diary: the team "learned the lesson the hard way"; new-player feedback summarised as "How do I play this game?" — [Paradox dev diary #10](https://forum.paradoxplaza.com/forum/developer-diary/dev-diary-10-curiosity-by-boian-spasov-from-haemimont-games.1100568/)

**Against the Storm**
- Praise: tutorial cities are "well thought out"; it "explains the mechanics … so that newcomers to the city builder genre can pick up the game without getting overwhelmed" — [Game8](https://game8.co/articles/reviews/against-the-storm-review); [TechRaptor](https://techraptor.net/gaming/reviews/against-storm-ambient-roguelite-city-builder)
- Criticism: "fit for purpose, if a little by the numbers", time-consuming, "first few hours can drag" — [TechRadar review](https://www.techradar.com/gaming/consoles-pc/against-the-storm-review)
- The publisher's wiki added a walkthrough "in response to recent posts on social media expressing confusion during the tutorial" — [Hooded Horse wiki](https://hoodedhorse.com/wiki/Against_the_Storm/Tutorial_Walkthrough)
- Players asked for a single skip covering all tutorials instead of one per mission, and noted skipping forfeits the experience those missions grant — [Steam discussion](https://steamcommunity.com/app/1336490/discussions/0/3487502140247176379/)

**RimWorld**
- Ludeon's own framing: "an adaptive teaching system that watches your actions to figure out which parts of the game you understand, and teaches the parts you're missing" — [RimWorld wiki, About](https://rimworldwiki.com/wiki/RimWorld)
- The design was retained essentially unchanged from Alpha 15 (2016) through the console port (2022), where it is described as accessible "at any time" to "explore any concept at your own pace" — [Double Eleven patch 1.11](https://rimworld.double11.com/news/patch-111)
- An "adaptive tutor system" already existed in an internal build in January 2014 — [RimWorld wiki, internal version 0.0.325](https://mail.rimworldwiki.com/wiki/Internal_version/0.0.325)

**Others**
- Slipways: split — "comprehensive", five minutes ([Indie Game Reviewer](https://indiegamereviewer.com/slipways-review-outer-space-grand-strategy-at-its-most-simplified/)) vs. an aggregator summary calling the tutorial "insufficient, providing minimal guidance on gameplay mechanics and strategies" ([GameBrain](https://gamebrain.co/game/slipways-classic) — low-authority source, and it refers to Slipways Classic)
- Mini Metro: split — "most intuitive tutorial I have seen" ([Beizhen Hu](https://beizhenhu.wordpress.com/2017/03/23/mini-metro/)) vs. "doesn't amount to much if it doesn't tell you everything you need to know about basic functions" ([TouchArcade](https://toucharcade.com/2016/12/30/mini-metro-review-train-braining/))
- Oxygen Not Included: PC Gamer found it "easy to jump into" ([PC Gamer](https://www.pcgamer.com/au/oxygen-not-included-is-a-deep-and-complex-sim-thats-also-easy-to-jump-into)); a 2024 Steam thread calls the UX "completely overwhelming for a fresh game" ([Steam](https://steamcommunity.com/app/457140/discussions/0/4299319979686414707)); an aggregator of Steam reviews reports players commonly need outside resources ([Vaporlens](https://vaporlens.app/app/457140/oxygen_not_included) — low authority)
- Anno 1800: PC World lists "a lackluster tutorial and so-so campaign" among cons ([PCWorld](https://www.pcworld.com/article/403544/anno-1800-review.html)); CGMagazine: the preferred way to learn the game is to have played it before ([CGMagazine](https://www.cgmagonline.com/review/anno-1800-review/))
- Timberborn: early feedback was split between "too hand-holding" and "newcomers need more" ([GOG forum](https://gog.com/forum/timberborn/hi_everyone)); the developers rebuilt the tutorial at least twice during early access ([Player.One](https://www.player.one/timberborn-update-2021-10-07-tutorial-improvements-and-bug-fixes-142959); [SteamDB](https://steamdb.info/patchnotes/12110815))
- Frostpunk: tutorial judged too thin by some players ("what you can do, but … not how") ([Steam](https://steamcommunity.com/app/323190/discussions/0/3960307437817838136))
- Into the Breach: clarity-first UI credited with making the game self-teaching ([Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-))
- Against the Storm, more broadly: "the tutorial itself will not be enough for you to master everything" — guides advise not trying to focus on everything in the first games ([TechRaptor guide](https://techraptor.net/gaming/guides/against-storm-beginner-guide))

### Inferences
- "Nobody wants to play a tutorial" was tested in the market and lost (Surviving Mars). But "make the tutorial an exciting curated slice of mid-game" also lost (Factorio NPE). What held up: a short, skippable, honest slice of the real early game (Factorio First Steps, FTL's five minutes, Against the Storm's two settlements) plus a reference layer available forever (RimWorld helper, Factorio tips and tricks, ONI encyclopedia).
- Factorio's restart finding ("dislike being told to restart; no regrets after") supports a throwaway first run: a short first game that is expected to be lost or abandoned, so long as the game does not *order* the restart. Relevant to a deadline game where the first Night will probably kill the colony.
- Every game here that tried a tutorial during early access rebuilt it at least once (Factorio three times, Timberborn twice, Surviving Mars once, RimWorld from yellow popups to helper). Budgeting for a second version is the norm.
- Split reception of wordless onboarding (Mini Metro) centres on *secondary* verbs (editing/removing lines), not on the primary one; the first gesture is learned from the animation, the rest is not discoverable.

### Gaps
- No retention or completion numbers were found for any tutorial (Wube says many players stop before "getting it" but the extracts give no figure).
- FFF #241/#327/#329/#342 could not be read in full; exact wording should be re-checked against factorio.com before quoting in a final report. Specifically unconfirmed: the precise list of NPE design principles in FFF #241, and what FFF #342 said about future mini-tutorials.
- No developer postmortem on onboarding found for Mini Metro, Slipways, Frostpunk, Islanders, Dorfromantik, FTL, DSP or ONI.
- No critic assessment of Surviving Mars' tutorial after the Curiosity patch was found.
- A search extract stated Surviving Mars launched in 2016; that is wrong (released March 2018, Curiosity update May 2018 — the dev diary and patch dates in the cited sources are 2018). Flagged so the error is not propagated.
- Current (2026) state of each tutorial was not verifiable; most sources date from 2016–2024. Factorio's wiki news lists Friday Facts through #447 (Sep 2026) but none of the extracts concern the tutorial.
