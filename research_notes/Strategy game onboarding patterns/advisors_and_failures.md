# Advisor/companion characters and known tutorial failure modes (strategy, management, incremental games)

> **Method caveat (read first).** In this session page fetching was blocked for every host tried (gamedeveloper.com, kotaku.com, pocketgamer.biz, paradoxinteractive.com, pcgamer.com, en.wikipedia.org, nngroup.com — all outside the session's network allowlist). Everything below therefore comes from **web-search result summaries/snippets, not from pages I read in full**. Quotes are as rendered by the search tool and may be slightly off; treat every direct quote as "verify before publishing". Items I could not source at all are in **Gaps**, not in Cited Findings. No claim here is from memory unless explicitly labelled "from memory, unverified".

## 1. Advisor characters in strategy/management games: delivery, frequency, off-switch, player reaction

### Takeaway
The best-documented reaction to strategy-game advisors is players looking for the off switch: Civilization threads across four games and a multi-year run of Dyson Sphere Program threads ask how to silence the advisor, and DSP players wrote mods to do it. The closest precedent to LAST BERTH's plan (a voiced advisor that cannot be dismissed) is DSP, and it is a negative one.

### Cited Findings
**Dyson Sphere Program (advisor voice + tip popups) — closest precedent to "no dismiss button"**
- Steam forum threads asking to disable the advisor run across years, with titles: "Pop up tips", "Disable Tutorial Tips", "Suggestion - Add Option of no advisor tipps", "Please allow the adviser to be disabled", and "Years later and still have these annoying popups that cant be disabled" — [Steam 1](https://steamcommunity.com/app/1366540/discussions/0/3110269213848870903/); [Steam 2](https://steamcommunity.com/app/1366540/discussions/0/3053987537834301044/); [Steam 3](https://steamcommunity.com/app/1366540/discussions/0/3105766884439402232/); [Steam 4](https://steamcommunity.com/app/1366540/discussions/0/6192985336598799537); [Steam 5](https://steamcommunity.com/app/1366540/discussions/0/4040355933308579092/)
- Players report that the tip-level setting (all / important / necessary) made no practical difference — "all tips are still played"; some say an "Advisor Tips" checkbox exists under Settings → Miscellaneous, others say only "necessary tips" is offered. (User reports, 2021–2023; options may have changed.) — [Steam](https://steamcommunity.com/app/1366540/discussions/0/3105766884439402232/)
- The community fix was mods: "No_Advisor" (Thunderstore) and "HideTips" — [Steam](https://steamcommunity.com/app/1366540/discussions/0/6192985336598799537)
- Skipping behaves perversely: players warn that double-clicking a tip to skip it can make it repeat, whereas letting the advisor finish means "you will never hear from the advisor again" — [Steam](https://steamcommunity.com/app/1366540/discussions/0/3110269213848870903/)
- A separate complaint targets a centre-screen "research complete" window; workaround for its voice is setting System Broadcast Volume to zero — [Steam](https://steamcommunity.com/app/1366540/discussions/0/599648251203945999/)

**Civilization IV–VII (advisor popups and "Recommended" markers)**
- Civ IV has an Options checkbox "Advisor Pop-Ups" and a separate "Sid's Tips"; a player who unchecked both still got the research-recommendation window every time — [GOG forum](https://www.gog.com/forum/sid_meiers_civilization_series/civ_iv_is_there_any_way_to_stop_the_research_recommendation_window)
- "Minimize Popups" only moves popups to end of turn rather than removing them — [CivFanatics](https://forums.civfanatics.com/threads/how-to-disable-popups.366271)
- Disabling advisor popups stopped the "You're ready to expand, build a settler" prompt but not the "Recommended" build suggestions; players went as far as editing `PLAYEROPTION_ADVISOR_POPUPS` in the XML — [CivFanatics: remove build advisors](https://forums.civfanatics.com/threads/trying-to-remove-build-advisors.139252); [CivFanatics: possible to turn off building advice](https://forums.civfanatics.com/threads/possible-to-turn-off-building-advice.138601); [CivFanatics: "You're ready to expand"](https://forums.civfanatics.com/threads/youre-ready-to-expand-build-a-settler.144204)
- Civ V/VI: recommendations called generic/context-blind (e.g. suggesting Barracks or Aqueduct in a brand-new city); a poster warns repeated recommendations mislead newcomers about what matters — [CivFanatics "Playing With The Advisor"](https://forums.civfanatics.com/threads/playing-with-the-advisor.457683/); [Steam Civ VI](https://steamcommunity.com/app/289070/discussions/0/3033725780705254601/)
- Civ VI tutorial: "good at explaining how to click, but doesn't really help you develop a winning strategy" (player) — [Steam Civ VI](https://steamcommunity.com/app/289070/discussions/0/4762082044190814748/)
- Civ VII (2025): thread "Am I doing something wrong or are the advisors useless?" — advisors mostly send the player to Civilopedia entry pages, or say the player is failing without explaining; in May 2025 the developers solicited feedback specifically on "Advisor Warnings", and players asked for a way to skip advisor notifications — [Steam Civ VII](https://steamcommunity.com/app/1295660/discussions/0/418424007826776560/); [CivFanatics, Advisor Warnings feedback thread](https://forums.civfanatics.com/threads/happening-this-thursday-may-15-we-want-to-hear-your-thoughts-on-advisor-warnings.698158/page-5)

**Victoria 3 / Crusader Kings 3 (advice as an objective list rather than a character)** — see section 5.

### Inferences
- Two distinct complaints recur and should not be conflated: (a) *delivery* — the advisor takes the screen or the audio channel and cannot be silenced (DSP, Civ IV); (b) *content* — the advice is generic and ignores game state, so players learn to distrust it (Civ V/VI/VII). A companion that only speaks once per new capability avoids (b) only if each line is tied to the state the player is actually in.
- DSP shows the specific risk of "no dismiss + not paused": players who try to hurry it get punished (repeat), and the absence of an off switch becomes a standing grievance that outlives the tutorial phase. If LAST BERTH keeps "no dismiss button", the evidence argues for a global off/quiet setting and for lines that end on their own quickly.
- All evidence here is forum self-selection (people who are annoyed post); it shows that the failure mode exists and is durable, not how many players are affected.

### Gaps
- No sources retrieved for **Anno 1800** characters, **SimCity** advisors, **Surviving Mars** hints, **Two Point Hospital/Campus** assistant, **Tropico's Penultimo**, **Frostpunk** messages. The one combined search returned only DSP. Nothing on these should be asserted in the report without a new search.
- No quantitative data (share of players disabling advisors) found for any game.
- Civ VII: I could not open the Firaxis "Advisor Warnings" thread, so what Firaxis changed afterwards is unknown.

## 2. Infamous over-helpful helpers (Navi, Fi, Clippy, Omochao): what annoyed, what designers concluded

### Takeaway
The documented annoyances are the same three every time: the helper interrupts what the player is doing, says what the player already knows, and repeats. Nintendo and Microsoft both ended up making the helper opt-in (Fi's help optional in Skyward Sword HD, 2021; Clippy off by default in Office XP, 2001).

### Cited Findings
**Navi (Ocarina of Time, 1998)**
- Criticised for repeatedly shouting "Hey!" / "Listen!" in a high-pitched voice when the player strays from the designated path — [Zelda Wiki](https://zelda.fandom.com/wiki/Navi)
- In a 1999 strategy-guide interview (translated by Shmuplations, surfaced by Eurogamer), Miyamoto called the Navi advice system "the biggest weak point of Ocarina of Time", said the team deliberately left her at a "stupid" level, and that he wanted to remove the system but that would have been even more unfriendly; its purpose was players who return after a month and need reminding what to do — [Nintendo Life](https://www.nintendolife.com/news/2022/01/even-miyamoto-doesnt-like-stupid-navi-in-zelda-ocarina-of-time); [GamesRadar](https://www.gamesradar.com/hey-listen-shigeru-miyamoto-didnt-like-navi-from-ocarina-of-time-either/)
- **Conflict:** the same Nintendo Life piece is reported as quoting Miyamoto saying "I never found Navi annoying, in fact I would frequently forget she was there". I could not open the article to see how the two statements relate (possibly different speakers or contexts) — [Nintendo Life](https://www.nintendolife.com/news/2022/01/even-miyamoto-doesnt-like-stupid-navi-in-zelda-ocarina-of-time)

**Fi (Skyward Sword, 2011; HD 2021)**
- Fan complaints: constant interruptions, "analysing and stating the obvious", and a low-health alert that kept firing all game including the final boss — [Zelda Universe forum](https://zeldauniverse.net/forums/Thread/181198-Annoying-things-in-Skyward-Sword/)
- One outlet counts 162 Fi interruptions in the original game (figure from a search summary; originating outlet not confirmed — unverified) — [Game Rant](https://gamerant.com/legend-of-zelda-skyward-sword-hd-fi-optional-good/)
- Aonuma, October 2013 (Polygon interview, as relayed): "we kind of have a bad habit of hand-holding, trying to make things easier for everyone"; a game with too many hints "actually isn't that fun" — [My Nintendo News](https://mynintendonews.com/2013/10/12/aonuma-hand-holding-in-games-isnt-that-fun-u-s-fans-are-more-passionate-than-in-japan/); [Nintendo Life 2014](https://www.nintendolife.com/news/2014/06/eiji_aonuma_vows_to_reduce_hand_holding_in_future_zelda_installments)
- Skyward Sword HD (2021) quality-of-life list made Fi's help optional; press framed it as "puts Fi on mute" / "less annoying" — [Engadget](https://www.engadget.com/zelda-skyward-sword-hd-quality-of-life-trailer-161256789.html); [Kotaku](https://kotaku.com/nintendo-wants-to-make-skyward-sword-hd-less-annoying-1847221788); [Nintendo World Report](https://www.nintendoworldreport.com/news/57718/quality-of-life-updates-announced-for-skyward-sword)
- Not a full fix: Nintendo World Report notes it was unclear whether Fi can be turned off entirely; Zelda Dungeon says she still "pops out" in many instances; NPR says the Fi fix does not resolve the pacing problems — [Zelda Dungeon](https://www.zeldadungeon.net/daily-debate-was-there-still-too-much-hand-holding-in-skyward-sword-hd/); [NPR](https://www.npr.org/2021/07/22/1018944791/nintendo-skyward-sword-hd-review)

**Clippy (Office Assistant, Office 97–2003) as the UX precedent**
- Described as "one of the most reviled Microsoft features ever" because it would interrupt tasks — [Tom's Hardware](https://www.tomshardware.com/software/windows/clippy-microsofts-hapless-office-assistant-was-retired-25-years-ago-today-its-irritating-spirit-lives-on-in-100-copilots)
- Microsoft announced on 11 April 2001 that Clippy would be off by default in Office XP (launched 31 May 2001) and ran an anti-Clippy promotional site; product manager Lisa Gurry: "Office XP is so easy to use that Clippy is no longer necessary, or useful" — [Wikipedia: Office Assistant](https://en.wikipedia.org/wiki/Office_Assistant)
- Alan Cooper called Clippy a "tragic misunderstanding"/"misinterpretation" of Stanford research by Clifford Nass and Byron Reeves (people treat computers socially, so a social agent must also be polite) — [The New Stack](https://thenewstack.io/humanity-vs-clippy-lessons-from-microsofts-failed-virtual-assistant/); [Wikipedia](https://en.wikipedia.org/wiki/Office_Assistant)
- A 2019 Microsoft Research analysis of 1,148 Clippy memes is reported as concluding he lacked interpersonal intelligence — he got between users and their work — [Office Watch](https://office-watch.com/2026/microsoft-clippy-history-copilot/) (secondary; paper not seen)
- Academic source on the topic: "Why People Hate the Paperclip: Labels, Appearance, Behavior, and Social Responses to User Interface Agents" (title only; contents not read) — [Jerz blog pointer](https://jerz.setonhill.edu/?p=1399)

### Inferences
- Miyamoto's stated purpose for Navi (remind a player returning after a month) is a *pull* need — the player wants it when lost — that was implemented as a *push* (she calls out on her own). That mismatch, not the character, is the design error. For Alexandra: "explains each new thing once" covers first exposure; the returning-player need is better served by something the player can ask.
- Fi's low-health alert is the cleanest example of the worst category: a recurring, state-triggered line with no memory that the player has already heard it. "Once per thing" by construction avoids this — provided warnings (low food, etc.) are not also routed through the companion on a repeat.
- Both Nintendo and Microsoft resolved the problem by making help optional rather than by improving the helper's judgement. That is weak evidence that judgement is hard to get right and an off switch is the cheap insurance.

### Gaps
- **Omochao** (Sonic Adventure 2 etc.): no source retrieved.
- Iwata Asks: search tied Iwata Asks (OoT 3D) only to Navi's origin as the Z-targeting marker, not to criticism; not read.
- The original Polygon (2013) Aonuma interview and Kotaku's 2021 piece were not opened; quotes are via secondary relays.
- No Nintendo statement explaining *why* Fi was changed in HD was found — only the feature list.

## 3. Reactive, non-blocking commentary done well: rules that keep it from becoming noise

### Takeaway
Supergiant's own stated rules for Bastion are: keep lines very short because the narrator cannot talk much during play, never let a line repeat, and react to what the player did without becoming a commentator. Hades scales the same idea with condition-gated, priority-ranked lines that each play once, backed by a very large script.

### Cited Findings
**Bastion (2011)**
- Kasavin (own blog, "Writing Bastion"): the narrator is "a man of few words" partly to support "a design constraint that the game can't have him talking a lot during gameplay"; he must be very concise to keep up with the pace; the post contains a "Five Rules for Writing Bastion" list including "Keep it short" — [Kasavin blog](http://kasavin.blogspot.com/2010/10/writing-bastion.html)
- Same post: "the moment any line repeated itself — for example, our narrator has different things to say if the player falls off a ledge — immersion is broken" — [Kasavin blog](http://kasavin.blogspot.com/2010/10/writing-bastion.html)
- PC Gamer on Kasavin's process: the narrator must not be too aware or wink at the player, and must be a storyteller, "not just being like a sports commentator"; timing and avoiding repeated lines were the other key pieces — [PC Gamer](https://www.pcgamer.com/supergiants-greg-kasavin-explains-the-process-behind-bastions-narration/)
- Critical narration is triggered by reaching points in a level, written so the pauses between lines never feel awkward — [Waltorious Writes About Games](https://waltoriouswritesaboutgames.com/2011/11/23/technically-not-indie-time-bastion-part-2/) (third-party analysis)
- Developer interview exists but was not read: "Interview: Storytelling Through Narration In Bastion" — [Game Developer](https://www.gamedeveloper.com/design/interview-storytelling-through-narration-in-i-bastion-i-)

**Hades (2020)**
- Dialogue chunks are tagged with priority levels and unlock conditions; e.g. after first beating Megaera, the next talk with Achilles skips low-priority small talk for an eligible higher-priority line — [Film Stories](https://filmstories.co.uk/?p=83138) (third-party description, not Supergiant)
- Players observe that a specific line cannot be guaranteed, and that dialogue does not always react immediately to an action — [Steam discussion](https://steamcommunity.com/app/1145360/discussions/0/2987539784417139179)
- Scale that makes non-repetition possible: about 21,020 voice lines (Zagreus ~8,500, Hades ~1,600) per Supergiant's infographic; script over 300,000 words; Hades II reported at ~30,000 lines / 400,000+ words — [Screen Rant](https://screenrant.com/hades-dev-script-voice-lines-huge-massive/); [Nintendo Wire](https://nintendowire.com/news/2020/12/30/hades-has-over-300000-words-of-voiced-dialogue-heres-a-handy-breakdown-of-who-speaks-most-and-least/); [GamesRadar](https://www.gamesradar.com/games/hades/hades-2-has-an-epic-script-of-over-400-000-words-and-30-000-voice-lines-around-50-percent-more-than-the-original-roguelike)
- Supergiant's aim, per Game Developer's write-up of Kasavin's RPS interview: many moments where the game seems to notice what you are doing — [Game Developer](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)
- Community reverse-engineering describes one-shot unique lines plus a pool of repeating filler; the same source says trigger internals are not publicly documented (unverified) — [saschb2b notes](https://saschb2b.github.io/game-mechanics/games/hades/lessons)

**Timing of text vs. player load (Celia Hodent, ex-Epic UX)**
- Fortnite example of a failure: a tutorial text about health regeneration appeared while the player was busy fighting enemies — it popped up when the player was obviously occupied; guideline: don't explain more than three things, and lead with the why (goal) rather than the how/what — [Celia Hodent, GDC16 write-up](https://celiahodent.com/gamers-brain-ux-onboarding/)

### Inferences
- Rules that can be lifted directly for a non-pausing companion: (1) one short line, sized to be read while the clock runs; (2) each line fires once, ever; (3) the trigger is a player action or a state the player just caused, not a timer; (4) when several lines are eligible, a priority order picks one and the rest wait — never a queue that plays back-to-back; (5) do not speak while the player is mid-task (Hodent's Fortnite case). Rules 1–3 are sourced to Supergiant; 4 is sourced only via third-party description of Hades; 5 is Hodent.
- Bastion/Hades commentary is *flavour that happens to be reactive*; missing a line costs the player nothing. A companion that carries *instruction* without pausing has a harder job: a missed line is a missed lesson. The praised examples therefore support the tone and rate-limiting of Alexandra, not the claim that unpaused, undismissable text is a reliable teaching channel. Instruction needs a place where it persists (log, objective list — see Victoria 3 in section 5).
- Hades' "does not always react immediately" is accepted by players for flavour; for tutorial lines a delay would break the action–explanation link.

### Gaps
- **Portal/GLaDOS, Firewatch, FTL event text**: no sources retrieved.
- The Rock Paper Shotgun Kasavin interview and any GDC talk describing Hades' priority system first-hand were not retrieved; the mechanism is described only by third parties.
- No source found for explicit numeric rate limits (minimum seconds between barks) in any of these games.

## 4. Incremental and puzzle-strategy games that teach by unlocking one thing at a time

### Takeaway
George Fan's GDC 2012 tutorial talk for Plants vs. Zombies is the best first-hand statement of the method: blend the tutorial into play, introduce systems very slowly (currency after about ten levels), let the player do rather than read, and keep on-screen text to roughly eight words. A 45,000-player study supports the incremental-game premise that mechanics discoverable by experimentation need little or no tutorial, while tutorials do pay off in complex games.

### Cited Findings
**Plants vs. Zombies (George Fan, GDC 2012, "10 tutorial tips")**
- Blend the tutorial invisibly into the game so players are not bored before the action starts — [Game Developer](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan); [GameZone](https://gamezone.com/news/plants-vs-zombies-creator-trusts-in-good-tutorials/amp)
- Spread out the teaching: money does not appear until about 10 levels in — [Game Developer](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- Money was introduced by dropping a coin on the field with a giant arrow over it; players understand an action once they see its result — [Game Developer](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- Visual design should carry function (Screen-Door Zombie's shield, Coffee Bean) — [Game Developer](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- Keep on-screen text to about eight words at most, in the plainest wording (from a Chinese-language summary of the talk) — [GamerBoom](https://gamerboom.com/archives/49128)
- Last tip: leverage what players already know — [Filament Games summary](https://filamentgames.com/blog/10-tips-designing-game-tutorial)

**A Dark Room (Michael Townsend, 2013; iOS port Amir Rajan)**
- Rajan: "A Dark Room is all about slow reveals - it lets the player form a world in the mind's eye"; Townsend designed around potentially distracted users, to capture their attention before the first big reveal — [PocketGamer.biz, "Shedding light: the making of A Dark Room"](https://www.pocketgamer.biz/shedding-light-the-making-of-a-dark-room) (via search summary)
- Interface analysis exists, not read: "Interface Lessons from A Dark Room" — [InformIT](https://informit.com/articles/article.aspx?p=2228802)

**Universal Paperclips (Frank Lantz, 2017)**
- Starts with a single button to make one paperclip; interface is text and numbers — [Wikipedia](https://en.wikipedia.org/wiki/Universal_Paperclips)
- Vice describes interface panels that "blossomed across the screen as my power grew" and later "sequentially vanished" — [Vice](https://www.vice.com/en/article/universal-paperclips-depth-desire/)
- Lantz to GamesBeat: he played Kittens Game and wanted "lots of complex overlapping systems, only smaller and more focused" — [GamesBeat](https://gamesbeat.com/this-clicker-game-lets-you-take-over-the-world-with-paper-clips/)

**Kittens Game (bloodrizer)**
- Designed for long, semi-idle play; developed over years mainly from player feedback — [Steam store page](https://store.steampowered.com/app/1097410/Kittens_Game/)
- An academic close reading identifies "phases" that shift the player from overt action to long-term planning — [CMU ETC Press paper](https://press4.etc.cmu.edu/file/download/2466/b7342d8f-5c31-489f-b697-42e5370df76c) (not read)

**Mini Metro (Dinosaur Polo Club)**
- First launch goes straight into a tutorial subway that plays like a normal level with a few visual guides — [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/MiniMetro)
- Counter-evidence: a 2016 TouchArcade thread has players saying it "really seems to need at least some kind of basic tutorial" and "absolutely no idea what I'm doing beyond trying to link stations with lines" — [TouchArcade](https://toucharcade.com/community/threads/mini-metro-by-dinosaur-polo-club.295652/)

**Evidence on when tutorials matter at all**
- Andersen et al., CHI 2012: eight tutorial designs, three games (Refraction, Hello Worlds, Foldit), 45,000+ players. Tutorials increased play time by up to 29% in the most complex game and did not significantly improve engagement in the two simpler ones; "investment in tutorials may not be justified for games with mechanics that can be discovered through experimentation" — [UW project page](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/); [PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)

### Inferences
- The incremental pattern works because each unlock arrives when the screen is otherwise empty and the player's only possible action is the new one — experimentation is cheap and cannot go wrong. That is exactly Andersen's "discoverable through experimentation" condition. A logistics/colony game with a running clock and failure states is closer to Andersen's complex case (Foldit), where tutorials did help. So one-capability-at-a-time gating is supported, but "the gating alone teaches, no text needed" is supported only for the steps where a wrong click is free.
- Fan's "money after ~10 levels" is a concrete calibration point: secondary systems can wait far longer than designers expect.
- Mini Metro shows the cost side of near-zero instruction: some players do not find the core verb. An ~8-word line at the unlock moment (Fan) is the cheap hedge.

### Gaps
- **Cookie Clicker**: nothing retrieved.
- No first-hand designer statement found from bloodrizer (Kittens Game) or Dinosaur Polo Club on onboarding; the Mini Metro postmortem on Game Developer exists ([link](https://www.gamedeveloper.com/audio/postmortem-dinosaur-polo-club-s-i-mini-metro-i-)) but was not read.
- No Lantz quote specifically about the one-button start or panel reveals was found; the description above is from press, not the designer.
- The full list of Fan's ten tips was not retrieved (the "adaptive messaging — only tell players who are doing it wrong" tip is commonly attributed to this talk — from memory, unverified).
- Andersen's result on the context-sensitive vs. out-of-context hypothesis was not visible in snippets.

## 5. Documented tutorial failures in strategy games, and reworks

### Takeaway
The best-sourced rework cases are Paradox's: CK2's tutorial was called "basically useless" and CK3 replaced menu-driven lessons with a guided tutorial plus contextual hints; Victoria 3 moved teaching into an optional, non-linear journal objective and added "Tell me why" after testing showed that knowing how was not enough. Paradox's own telemetry is a caution, though — it reportedly showed that finishing the CK3 tutorial was not a major factor in whether players kept playing.

### Cited Findings
**Crusader Kings 2 → 3**
- CK2's built-in tutorial described by a PCWorld writer as "basically useless", pushing players to outside guides — [PCWorld](https://www.pcworld.com/article/399170/crusader-kings-iii-hands-on-i-defeated-my-son-in-a-duel-and-he-probably-died-of-embarrassment.html)
- CK3 shipped a fully guided tutorial (as opposed to the menu-driven tutorials of earlier Paradox games) plus context-driven hints; set in Ireland, where little threatens the player; condensed to nearly 20 minutes — [GamingOnLinux](https://gamingonlinux.com/2020/03/paradox-to-give-players-a-lot-more-guidance-in-crusader-kings-3-new-overview-video); [Gaming Nexus](https://gamingnexus.com/News/44950/Crusader-Kings-III-might-be-the-best-one-yet2c-and-maybe-all-it-took-were-bigger-menus-and-a-better-tutorial)
- Highlighted text in tutorials links to an encyclopedia (the nested-tooltip mechanism is reported under this headline; article not read) — [GameWatcher](https://www.gamewatcher.com/crusader-kings-3-tutorials-highlighted-text-encyclopedia)
- Paradox UX "Deep Dive" on refreshing the CK3 tutorial (Game Developer; authors are two Paradox UX designers; methods listed: telemetry, progressive disclosure, playtesting). As summarised: telemetry suggested the tutorial matters for retention, **but** completing the tutorial was not a major factor in whether players kept playing; the old longer tutorial was left in the game so the two can be compared via telemetry — [Game Developer](https://www.gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux); [daily.dev summary](https://daily.dev/posts/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux-j2kg4weay). **Note:** the two telemetry statements pull in different directions and I could not read the article to reconcile them.

**Victoria 3 (2022)**
- The tutorial is a player objective, "Learn the Game"; after the opening steps the reactive Journal system handles most of it — [Paradox dev diary #51](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-51-tutorials)
- Each tutorial journal entry has up to two popup lessons, "Tell me How" (step-by-step) and "Tell me Why" (longer, context) — [Paradox dev diary #51](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-51-tutorials)
- Origin, per the developer (Andersson): "Originally we only had a 'Tell Me How' option, which testing showed was quite appreciated … But a repeat concern was that players felt they now understood how to do it, but lacked context for why" — [GameWatcher preview](https://gamewatcher.com/news/victoria-3-preview-new-players)
- Lessons are optional and can be triggered in any order; challenges are not strictly linear but spawn in a logical sequence — [Paradox forum, DD #51](https://admin-forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-51-tutorial.1532719)
- Reception: NME — "might just have the best tutorial I've ever seen in a strategy game"; dissent on Steam — there is no "Tell Me What" (what should I be watching or optimising?); a 2022 bug report of a tutorial journal entry not recognising completed objectives — [NME](https://www.nme.com/features/victoria-3s-staggering-complexity-is-only-matched-by-its-excellent-accessibility-3300672); [Steam](https://steamcommunity.com/app/529340/discussions/0/3549427890058849535)

**Dwarf Fortress (Steam release, December 2022)**
- First tutorial after 16 years; covers basics (camera, mining, building a shelter); implemented as on-screen prompts triggered by conditions; goal was accessibility and less wiki dependence, not an easier game; playtested with Zach Adams's wife, who had never played — [PC Gamer](https://www.pcgamer.com/the-pcs-most-infamously-complex-game-gets-a-tutorial-after-16-years); [Game World Observer](https://gameworldobserver.com/2022/10/14/dwarf-fortress-tutorial-zach-adams-bay-12-games)
- Reception: PC Gamer's review called the release a success but the tutorial was where it had its strongest reservations; Gamepur wanted more tutorials or contextual tooltips for deeper mechanics — [PC Gamer review](https://www.pcgamer.com/dwarf-fortress-review/); [Gamepur](https://gamepur.com/?p=447476)

**General UX evidence on up-front tutorials**
- NN/g mobile study (70 users, four simple unfamiliar apps): users who skipped tutorials had 94% task success vs 91% for those who read them; readers rated tasks as harder and showed no advantage in success or time; same effect for coach marks and instructional overlays — [NN/g, mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/)
- NN/g: tutorials are frequently skipped; up-front instructions cost attention and reduce usability, and even skipping costs a tap — [NN/g, onboarding tutorials](https://www.nngroup.com/articles/onboarding-tutorials/); [NN/g, mobile app onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/); [NN/g video "Onboarding: Skip it When Possible"](https://www.nngroup.com/videos/onboarding-skip-it-when-possible/)
- Hodent: players may forget roughly 70% of early material after two weeks, and game systems usually do not account for that — [UXpod interview](https://uxpod.com/episodes/competence-autonomy-relatedness-celia-hodent-on-games-design.html) (figure via search summary; unverified)
- Civ VI tutorial teaches clicking, not strategy (player report, see section 1) — [Steam](https://steamcommunity.com/app/289070/discussions/0/4762082044190814748/)

### Inferences
- Victoria 3's test finding ("I know how, not why") and the Civ VI complaint ("explains how to click, not how to win") are the same failure seen from two sides: procedure-only teaching. Alexandra's once-only line should carry the purpose of the new capability, not just where to click; the control itself can be shown by a highlight.
- Victoria 3 also shows the structural answer to "what if the player missed the line": teaching lives in a persistent, player-opened list, so nothing has to be dismissed and nothing is lost. This is compatible with "no dismiss button, clock keeps running" and covers its main weakness.
- Paradox's telemetry result and NN/g's 94/91 figures both say: do not expect tutorial completion to drive retention or competence by itself. Combined with Andersen (section 4), the defensible position is "tutorials help in complex games, but only the parts tied to what the player is doing right now".
- NN/g's study used simple mobile apps; transferring its numbers to a strategy game is an extrapolation.

### Gaps
- No postmortem or patch notes retrieved for specific "text wall / unskippable / modal chain" failures in other Paradox titles (EU4, HoI4, Stellaris, Imperator) or Civilization; the general reputation is widely asserted but I have no source in hand.
- CK3 "tooltips-in-tooltips": I found no first-hand Paradox description in the results, only the GameWatcher headline about highlighted text and encyclopedia; PC Gamer's "working hard to make the game easier to learn" article likely covers it ([link](https://www.pcgamer.com/the-crusader-kings-3-team-is-working-hard-to-make-the-game-easier-to-learn/)) but was not read.
- The CK3 Deep Dive's concrete before/after changes and numbers were not readable.
- No source on tutorials separated from the real game (standalone tutorial scenarios) and their drop-off.

## 6. UI attention cues: pulsing/highlighting the next control, spotlight overlays, ghost hands

### Takeaway
I found very little direct evidence on this question. What exists: Fan's coin-with-a-giant-arrow as a successful one-off pointer, NN/g's finding that coach marks and instructional overlays did not improve task performance, and Hodent's rule that a cue shown while the player is busy is not processed.

### Cited Findings
- PvZ introduced money by dropping a coin on the field with a giant arrow over it — a single, in-world pointer at the moment the object first matters — [Game Developer](https://gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- NN/g: the no-benefit result for tutorials "was also observed with coach marks and instructional overlays in mobile apps" — [NN/g, mobile tutorials](https://www.nngroup.com/articles/mobile-tutorials/)
- NN/g classifies contextual help as "pull revelations", ranging from hover tooltips and coach marks to step-by-step wizards — [NN/g, onboarding tutorials](https://www.nngroup.com/articles/onboarding-tutorials/)
- Hodent: a prompt shown while the player is occupied (Fortnite health-regen text during combat) fails; limit to three things — [Celia Hodent](https://celiahodent.com/gamers-brain-ux-onboarding/)
- Dwarf Fortress's Steam tutorial uses condition-triggered on-screen prompts rather than a locked sequence — [PC Gamer](https://www.pcgamer.com/the-pcs-most-infamously-complex-game-gets-a-tutorial-after-16-years)
- Design-reference advice (not NN/g, low authority): use coach marks only for genuinely non-obvious interaction points — [reference file](https://cdn.jsdelivr.net/npm/@hegemonart/get-design-done@1.60.4/reference/onboarding-progressive-disclosure.md)

### Inferences
- With one-capability-at-a-time gating, the newly unlocked control is by definition the only new thing on screen; a brief pulse on it does the pointing job of Fan's arrow without an overlay that blocks everything else. A spotlight overlay that disables the rest of the UI would contradict "does not pause the clock" — the player would be locked out while the simulation runs.
- "Railroaded" as a player feeling is not evidenced in anything I retrieved; the claim that forced highlights make players feel railroaded is plausible and commonly stated, but here it is an assumption, not a finding.

### Gaps
- No studies or practice notes found on pulsing/glow highlights specifically, on spotlight/dim overlays in games, or on ghost-hand demonstrations (common in mobile games). No evidence either way on players feeling railroaded.
- NN/g's "progressive disclosure" article could not be opened; no quotable definition retrieved.
- The search aimed at strategy-specific "click here" / forced-highlight criticism returned nothing relevant.
