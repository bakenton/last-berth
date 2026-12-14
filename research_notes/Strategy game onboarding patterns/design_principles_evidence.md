# Tutorial and onboarding design principles, and the evidence behind them

Access note for the report writer. Direct page fetches were blocked in this session (gamedeveloper.com, grail.cs.washington.edu, amara.org, gmtk.substack.com did not resolve). Everything under "Cited Findings" comes from web-search result excerpts of the linked pages, not from reading the full pages. Quotes are as returned by search and should be re-checked against the source before being printed verbatim. Anything I only know from memory is in "Gaps" and marked unverified.

Evidence labels used below:
- [DATA] = controlled experiment or telemetry
- [PLAYTEST] = developer-reported playtest observation (qualitative, no numbers)
- [OPINION] = designer or critic argument without reported data
- [THEORY] = learning-science claim, evidence mostly from outside games

## George Fan, "How I Got My Mom to Play Through Plants vs. Zombies" (GDC 2012): what are his tutorial rules?

### Takeaway
Fan gave ten tips; the ones confirmed from sources are: blend the tutorial into the game, have the player do rather than read, spread the teaching out, use fewer words (about eight on screen at once), message passively without stopping play, show hints only to players who are doing the wrong thing, let the visuals carry function, and lean on what players already know. All of it is designer practice from one very successful game, backed by informal playtesting (his mother), not by published data.

### Cited Findings
- [OPINION] The talk is a GDC 2012 design session by George Fan (PopCap) on getting a non-gamer through a full strategy game without alienating hardcore players; he outlined 10 tips. — [GDC Vault](https://www.gdcvault.com/play/1015541/How-I-Got-My-Mom); [Game Developer write-up](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Blend the tutorial into the game: "We strive to make it not feel like a tutorial at all"; "I go out of my way to never call any sections of my game the tutorial…". — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Better to do than read: give players an active role rather than making them scroll through verbose text. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Spread out the teaching: in Plants vs. Zombies it takes 10 levels before the player finds out about the game's currency; money is introduced with a coin and an arrow. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Fewer words: "there should be a maximum of eight words on the screen at any given moment". The search surfaced this wording through secondary write-ups (one of them paraphrasing a Chinese-language article); a blog adds that the cap concerns tutorial text, not narrative text. Filament notes that Fan's own rule headings are all eight words or fewer. — [Filament Games](https://filamentgames.com/blog/10-tips-designing-game-tutorial); [gamerboom](https://gamerboom.com/archives/49128)
- [OPINION] Passive (unobtrusive) messaging: "Whenever I display a message in the middle of a game, I try to express it in a passive manner so the player doesn't have to stop what they're doing." — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Adaptive messaging: a system gave tips to players who were "doing the wrong thing", while other players saw no tips at all. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Use visuals to teach: each plant and zombie was drawn so that its look represents its function. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION] Leverage what people already know: rooted plants explain by themselves why "towers" cannot move. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [OPINION, third party] A secondary blog attributes to Fan's approach the claim that blinking lights and animated arrows are the most efficient way to communicate an action. The search summary itself flags this as the blog's attribution. — [UX Collective](https://uxdesign.cc/lessons-in-onboarding-from-plants-vs-zombies-d936d58c10c)

### Inferences
- Fan's rules map almost one-to-one onto the only large experiment available (Andersen et al., below): in-context instruction beat an up-front manual in the complex game. His rules are opinion, but they point the same way as the data.
- "Adaptive messaging" is the cheapest rule for a strategy game to adopt: a hint fires on a detected mistake state (for LAST BERTH: e.g. colony starving while a ship sits idle), so experienced players never see it.
- The eight-word cap applies to instructional prompts. It does not say a complex game can be explained in eight words; it says each prompt should carry one action.

### Gaps
- The exact list and wording of all ten tips was not confirmed. From memory (unverified): 1 Blend the tutorial into the game; 2 Better to have the player "do" than "read"; 3 Spread out the teaching of game mechanics; 4 Just get the player to do it once; 5 Use fewer words; 6 Use unobtrusive messaging if possible; 7 Use adaptive messaging; 8 Don't create noise; 9 Use visuals to teach; 10 Leverage what people already know. Tips 4 and 8 did not appear in any search excerpt.
- The primary source for the eight-word quote (the talk video itself) was not viewed; the number rests on secondary write-ups.
- No published metric exists for PvZ tutorial completion or retention that I could find.

## Celia Hodent (The Gamer's Brain; Fortnite UX): onboarding, cognitive load, attention, spacing

### Takeaway
Hodent's position: attention and working memory are scarce, learning something new costs extra attention, so teach little at a time, at a moment when the player is not busy, spread over time, and make as much as possible self-evident through affordances so it does not need teaching at all. Her practical method on Fortnite was an "onboarding plan": list everything the player must learn, then prioritise. This is cognitive-science-based expert practice with Fortnite playtest anecdotes, not published quantitative results.

### Cited Findings
- [OPINION/THEORY] Hodent was Director of UX at Epic Games on Fortnite from 2013 to late 2017 and holds a PhD in psychology. — [DigiPen](https://news.digipen.edu/industry/dr-celia-hodent-brings-ux-insight-from-fortnite-to-digipen/)
- [THEORY] Attention is limited, so designers must watch the load they put on players "especially when players are learning about something new, as this requires even more attention"; asking players to multitask while they are discovering the game can make them miss important information. — [UX Collective, "The psychology behind the success of Fortnite"](https://uxdesign.cc/the-psychology-behind-the-success-of-fortnite-15ad5d4bb6a4)
- [THEORY] Her GDC 2016 slides cite a working-memory span of about 3 "items" on average; learning is hindered when it needs more cognitive resources than working memory allows; remedies are spreading learning over time and using affordances, because what is intuitive does not need to be learned. — [GDC 2016 slides](https://media.gdcvault.com/gdc2016/Presentations/Hodent_Celia_TheGamersBrain.pdf); [celiahodent.com, "The Gamer's Brain, Part 2: UX of Onboarding and Player Engagement"](https://celiahodent.com/gamers-brain-ux-onboarding/)
- [OPINION, practice] Onboarding plan: she asked the designers to list all the things the player has to learn and to prioritise the most important, since the raw list is "massive". — [celiahodent.com](https://celiahodent.com/gamers-brain-ux-onboarding/)
- [PLAYTEST] Fortnite example of bad timing: a tutorial text about health regeneration popped up while the player was obviously busy fighting enemies. Her broader point: reduce memory load in the first place rather than rely on repeated reminders. — [celiahodent.com](https://celiahodent.com/gamers-brain-ux-onboarding/)
- [OPINION] Her course material covers why players can forget a mechanic minutes after a tutorial. — [Interaction Design Foundation course page](https://ixdf.org/courses/game-ux-design-ultimate-guide?ep=celia-hodent)
- [OPINION] "With UX, the earlier the better" (test onboarding early in development). — [DigiPen](https://news.digipen.edu/industry/dr-celia-hodent-brings-ux-insight-from-fortnite-to-digipen/)

### Inferences
- For a real-time-with-pause game the "do not teach while the player is busy" rule has a concrete form: prompts should arrive while the game is paused or in a quiet stretch, never during an alarm.
- The onboarding-plan method (list everything, rank, cut) is directly usable: it forces a decision about which systems are needed for the first session and which can wait.
- "About 3 items" argues for at most one new concept per prompt and a small number of concepts per session segment.

### Gaps
- I could not confirm from sources that Hodent uses the phrase "learning by doing", nor her specific statements on spacing (distributed practice) or on teaching in a meaningful context. From memory (unverified): the book argues for learning by doing in a meaningful context, for distributing learning over time, and for depth of processing (deeper processing gives better retention).
- No quantitative Fortnite onboarding data was found in public sources.
- The book itself was not consulted; everything is from talk pages and slides as excerpted by search.

## Valve's playtest-driven teaching (Half-Life 2 / Portal developer commentary)

### Takeaway
Valve's method is: introduce one mechanic in a safe space, let the player experiment and fail cheaply, watch playtesters, and when they stumble, add or reorder content until they do not. The evidence is repeated direct observation of playtesters (qualitative), reported by the developers themselves in commentary and GDC talks.

### Cited Findings
- [PLAYTEST] Portal's commentary describes the game as "effectively an extended player training exercise". — [Portal developer commentary, fan-maintained transcript](https://theportalwiki.com/wiki/Portal_developer_commentary)
- [PLAYTEST] Early Portal puzzles generally have just one correct solution, to make sure the intended concept is learned; playtesters still found shortcuts (standing on the button and shooting a portal through the open door, skipping the box). — [Portal developer commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- [PLAYTEST] When playtesting showed one puzzle introduced too many new concepts at once, the team inserted two test chambers before it to make the energy-ball redirection training more gradual. — [Portal developer commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- [PLAYTEST] Training does not always last: after getting the fully powered portal device, playtesters often forgot the fling manoeuvre. — [Portal developer commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- [PLAYTEST] Portal 2: testers were confused before the Wheatley fight, so the team trained the needed action (breaking glass paint pipes) one level earlier, without time pressure. — [Portal 2 developer commentary](https://theportalwiki.com/wiki/Portal_2_developer_commentary)
- [PLAYTEST] Portal 2 co-op: the team decided to train players in the ping tool before anything else. — [Portal 2 developer commentary](https://theportalwiki.com/wiki/Portal_2_developer_commentary)
- [PLAYTEST] A hub that let players pick another chamber when stuck "prevented us from doing sufficient training and limited the overall scope of the puzzles" — free ordering undercut training. — [Portal 2 developer commentary](https://theportalwiki.com/wiki/Portal_2_developer_commentary)
- [OPINION, weaker source] A fan wiki attributes to Tejeev Kohli that each Portal level was built around one single mechanic. — [Combine OverWiki](https://combineoverwiki.net/wiki/Developer_commentary/Portal)
- [PLAYTEST] Half-Life 2 (Jay Stelly, GDC 2006): the first areas with the gravity gun had weak enemies and many objects to encourage trying it out; Valve made it clear from the start that failing during training was fine. — [Game Developer, "Physical Gameplay in Half-Life 2"](https://gamedeveloper.com/game-platforms/feature-post-gdc-physical-gameplay-in-i-half-life-2-i-)
- [PLAYTEST, process] Valve's HL2 design process: build about 15 minutes of rough gameplay, playtest it, repeat; playtest results drive production. — [Valve GDC 2006 slides](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf)

### Inferences
- The Portal 2 hub remark is the strongest Valve evidence for gating: when order is not enforced, prerequisite training gets skipped. For LAST BERTH this supports unlocking systems in a fixed order during the first session rather than opening everything.
- "Teach it one step earlier, without time pressure" is the Valve analogue of Hodent's timing rule.
- The fling-forgetting observation supports re-testing an early lesson later, not assuming one exposure is enough.
- Verification at Valve is observation of real players, not an in-game check. A solo developer's equivalent is watching a tester's first session silently (or a recording) and counting where they stall.

### Gaps
- Commentary transcripts are on fan wikis; wording should be checked against the game files before quoting.
- No source found for an explicit Valve "checkpoint that verifies understanding before proceeding" beyond single-solution early puzzles.
- From memory (unverified): HL2 commentary describes teaching barnacles and Ravenholm saw blades by first showing the mechanic safely (a "show, then let the player try, then test under pressure" pattern). No source surfaced for this in the session.
- The GMTK article "Valve's 'Secret Weapon'" (https://gmtk.substack.com/p/valves-secret-weapon) was found but could not be opened.

## Game Maker's Toolkit / Extra Credits / other widely cited analyses

### Takeaway
The critic consensus is that front-loaded tutorials fail in complex strategy games, and the fix is to spread teaching across play, delay lessons until the player is invested, let the player control how fast interface complexity grows, and teach one concept at a time. These are arguments by analysis of examples, not data, except for the Crusader Kings III case, where Paradox reports that telemetry showed the tutorial materially affects retention.

### Cited Findings
- [OPINION] Mark Brown, "Can We Make Better Tutorials for Complex Games?": for RTS, grand strategy and city builders "the learning experience can be pretty miserable", and bad tutorials stop players reaching the fun. — [video transcript](https://amara.org/videos/JcxvgxWY0awb/en/3490473)
- [OPINION] Same video: simpler games can "slowly introduce game mechanics throughout the course of the adventure", whereas "complex games typically need to begin with everything turned on"; delaying lessons lets the game wait "until you're more invested". — [video transcript](https://amara.org/videos/JcxvgxWY0awb/en/3490473)
- [OPINION] Same video: one cited example lets players unlock interface complexity through play (buying a tool wheel in a shop), "meaning the player gets to set the pace in terms of how complex the game's UI is". He names Total War, Crusader Kings and Endless Space as hard-to-learn examples. — [video transcript](https://amara.org/videos/JcxvgxWY0awb/en/3490473)
- [OPINION] Madeline Jester (SUPERJUMP): the Civilization VI tutorial starts in a regular 1v1 game against an AI; she argues that introducing one concept at a time would work even for complicated games. — [SUPERJUMP, "Creating Better Tutorials"](https://medium.com/super-jump/making-tutorials-better-31116c02687b)
- [DATA, numbers not seen] Crusader Kings III: Paradox UX designers Valeska Martins and Ellinor Zetterman report that telemetry indicated the tutorial has a significant impact on retention, which made it a candidate for a redesign experiment. — [Game Developer deep dive](https://gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux)
- [PLAYTEST] CK3 dev diary 35: the most important pre-release user test was of the tutorial and in-game help; new players liked the visual cues that guided them through menus. — [Paradox forum dev diary](https://admin-forum.paradoxplaza.com/forum/developer-diary/ck3-dev-diary-35-user-testing-before-release.1408176/page-4)
- [OPINION, anecdote] After the console release, experienced players were advising newcomers that the CK3 tutorial was weaker than watching YouTube videos. — [Pure Xbox](https://www.purexbox.com/news/2022/04/xbox-players-are-getting-stuck-at-the-tutorial-in-crusader-kings-3)
- [OPINION] Filament Games, commenting on Fan: the most effective place to teach is the middle or later part of a game, after the player is engaged and invested. — [Filament Games](https://filamentgames.com/blog/10-tips-designing-game-tutorial)
- Extra Credits "Tutorials 101" aired 17 March 2011; its content was not retrievable. — [Class Central listing](https://www.classcentral.com/course/youtube-extra-credits-game-design-53239)

### Inferences
- The gap between "simple games can drip-feed" and "complex games start with everything on" is a design choice, not a law: a strategy game can drip-feed if its opening is built so that later systems are not yet needed.
- CK3 is the only strategy-game source found where a studio says telemetry tied the tutorial to retention; it supports spending effort on onboarding in this genre even though the numbers were not seen.

### Gaps
- Could not confirm what the GMTK video says about Civilization advisors, nested tooltips, or "half-tutorials"; the transcript could not be opened. Do not attribute those points to Brown without checking.
- CK3 figures (retention delta, completion rate) and the specific changes were not retrieved; the article is the place to look.
- Extra Credits' arguments are unverified. From memory (unverified): less text, do not front-load, make the tutorial fun and skippable, reinforce through play.

## Quantitative evidence (Andersen et al., CHI 2012, and other data)

### Takeaway
The one large controlled study says tutorials matter in proportion to complexity and unfamiliarity: in the most complex game they raised play time by up to 29% and progress by up to 75%, and in-context instruction beat an up-front manual; in two simpler, genre-conventional games tutorials did almost nothing and on-demand help even hurt in one. Beyond this paper, public quantitative data on tutorials is thin and mostly vendor marketing.

### Cited Findings
- [DATA] Andersen, O'Rourke, Liu, Snider, Lowdermilk, Truong, Cooper, Popović, "The Impact of Tutorials on Games of Varying Complexity", CHI 2012, pp. 59–68; eight tutorial designs across three games (Hello Worlds, Refraction, Foldit); over 45,000 players. — [project page](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/); [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA] "In Foldit, the most complex and least conventional game we studied, tutorials increased play time by as much as 29% and player progress by as much as 75%." — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA] "Tutorials had a surprisingly negligible effect on player engagement in Hello Worlds and Refraction, which are less complex and more similar to other games in their respective genres." — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA] Context-sensitivity: giving instructions as close as possible to when they were needed, rather than out of context in an up-front manual, increased play time by 16% and progress by 40% in Foldit, with no effect in the other two games. — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA] On-demand help improved engagement in Foldit, had no effect in Hello Worlds and negative effects in Refraction. — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA, authors' conclusion] "Investment in tutorials may not be justified for games with mechanics that can be discovered through experimentation." — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA, limitation] Engagement was measured as unique levels completed, total time played and (Foldit) restart counts; the authors acknowledge these are proxies, not engagement or learnability themselves. The search summary also mentions a tested "freedom" factor (restricting player freedom to focus attention on the target concept). — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [DATA, small] A thesis experiment (N=32) found players forced to discover mechanics by exploration had lower completion rates and longer completion times in the immediate test; retention of the knowledge a week later was similar between groups. — [DiVA thesis, "When and how to use tutorials in video games"](https://www.diva-portal.org/smash/get/diva2:1650050/FULLTEXT01.pdf)
- [VENDOR/UNSOURCED] One aggregator page claims A/B tests show a skip-tutorial option lifts Day-1 retention by 4–11% (relative), provided skipped information stays reachable later. No underlying tests were identified; treat as unverified. — [StatFacts](https://statfacts.net/insight/tutorial-skip-option-games_en)
- [VENDOR/UNSOURCED] Several blog pages cite 15–25% Day-1 retention gains for tested or simplified tutorials without naming studies. Not reliable. — [example: Wayline blog](https://www.wayline.io/blog/ux-game-tutorials-player-retention)

### Inferences
- LAST BERTH resembles Foldit on the axis that mattered (complex, unconventional, mechanics not discoverable by a few seconds of trial), not Refraction or Hello Worlds. The study therefore predicts that a tutorial is worth building and that it should be in-context, not an up-front manual.
- The Refraction result warns that a help button is not a substitute: on-demand help alone did nothing or hurt in simpler games, and helped only where the game was complex. A help reference is a complement, not the onboarding.
- All three games were free web/downloadable games with casual audiences and the metrics were short-horizon; transfer to a paid PC strategy game is plausible but not demonstrated.
- The N=32 thesis suggests pure discovery costs first-session success without buying better long-term retention of the knowledge; weak evidence, but it points the same way.

### Gaps
- Per-game sample sizes, exact conditions and significance values were not read (PDF blocked). The eight designs and the "freedom" result should be checked in the paper.
- No trustworthy public data found on: tutorial completion rates, forced versus optional tutorials, or Steam achievement drop-off at first steps. Steam global achievement percentages are public per game and could be collected directly for comparable titles; this was not done here.
- CK3 telemetry figures not retrieved (see previous section).

## Just-in-time/contextual information vs up-front instruction; visual cues

### Takeaway
Gee's widely cited principle is that good games give verbal information "on demand" and "just in time", because people use words badly when they get many of them out of context. Cognitive load theory supports small steps and guided examples for novices, with the caveat that guidance stops helping (or hurts) as skill grows. In-game evidence for worked examples is mixed; evidence for visual highlighting is developer playtest report only.

### Cited Findings
- [THEORY/OPINION] Gee: good games give information "on demand" and "just in time", not out of the contexts of actual use; "human beings are quite poor at using verbal information when given lots of it out of context and before they can see how it applies in actual situations". — [Gee, "Learning by Design: good video games as learning machines" (article copy)](https://blogs.ubc.ca/jenniferlazareck/files/2013/07/James-Gee-Article-learn-from-games-LIBE447B.pdf); [principles list](https://mason.gmu.edu/~lsmithg/jamespaulgee2print.html)
- [OPINION] Gee, paraphrased in coverage of a 2011 talk: no gamer reads the manual before playing. — [Edutopia](https://www.edutopia.org/blog/james-gee-video-game-project-based-learning/)
- [THEORY] Worked-example effect (cognitive load theory): studying worked examples improves learning compared with unguided problem solving and discovery learning; the benefit is for novices and can disappear or reverse with expertise (expertise reversal). — [Wikipedia, Worked-example effect](https://en.wikipedia.org/wiki/Worked-example_effect)
- [DATA, small] Serious-game study with 42 students: the worked-example group's scores were not significantly better, but they finished significantly faster than the control group. — [Reducing Cognitive Load through the Worked Example Effect within a Serious Game Environment](https://publications.immersivelrn.org/index.php/academic/article/view/951)
- [DATA, contrary] A physics-game study found the reverse: students in the base game showed significantly greater learning gains than those in the worked-example version. — [The Effectiveness of Worked Examples in a Game Based Learning Environment](https://www.academia.edu/70950253/The_Effectiveness_of_Worked_Examples_in_a_Game_Based_Learning_Environment)
- [DATA] In-context beats up-front in a complex game: +16% play time, +40% progress in Foldit (Andersen et al.). — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)
- [PLAYTEST] Visual cues: CK3 user testing found new players liked visual cues guiding them through menus. — [Paradox dev diary 35](https://admin-forum.paradoxplaza.com/forum/developer-diary/ck3-dev-diary-35-user-testing-before-release.1408176/page-4)
- [OPINION] Fan: a coin with an arrow, and character art that shows function, teach without text. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)

### Inferences
- Three independent lines agree on timing: Gee (theory), Fan and Hodent (practice), Andersen (data). "Tell the player when they need it, where they need it" is the best-supported single principle in this whole topic.
- Worked examples in games are not well supported as a learning aid; a scripted demonstration is safer as a speed-up for the first action than as the main teaching method.
- Expertise reversal is the theoretical basis for making hints adaptive and for letting returning players switch guidance off.

### Gaps
- No controlled study found on highlighting/arrows/pulsing UI for directing attention in games; the claim rests on designer practice and playtest reports.
- Cognitive load theory primary sources (Sweller) and the multimedia signaling principle (Mayer) were not retrieved. From memory (unverified): Mayer's signaling principle holds that cues highlighting essential material improve learning, with evidence from instructional multimedia, not games.
- Gee's principle is an argument from observation of good games, not an experiment.

## Gradual feature unlocking ("progressive disclosure") for complex games

### Takeaway
Progressive disclosure is an interface-design principle (show only what the current task needs, to keep cognitive load manageable) that designers and critics apply to games by unlocking systems and interface over time. Support is expert opinion plus Valve's playtest observation that unenforced ordering undermines training; I found no controlled game study that isolates feature unlocking.

### Cited Findings
- [OPINION/THEORY] Progressive disclosure comes from interface design: it keeps the user's cognitive load manageable by revealing only the features needed for the task at hand; applied to games it means revealing information as the player needs it, and is described as especially useful for games with complex systems. — [The Acagamic Tip Tuesday #11 (Lennart Nacke)](https://medium.com/the-acagamic-tip-tuesday/the-acagamic-tip-tuesday-11-progressive-disclosure-e3822dac00a)
- [OPINION] Brown: letting players unlock interface elements through play lets "the player set the pace in terms of how complex the game's UI is"; complex games usually start "with everything turned on", which is the problem. — [video transcript](https://amara.org/videos/JcxvgxWY0awb/en/3490473)
- [OPINION] Fan: PvZ withholds its currency for 10 levels. — [Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)
- [PLAYTEST] Valve: a free-choice hub "prevented us from doing sufficient training"; adding two intermediate chambers fixed a puzzle that introduced too many concepts at once. — [Portal 2 developer commentary](https://theportalwiki.com/wiki/Portal_2_developer_commentary); [Portal developer commentary](https://theportalwiki.com/wiki/Portal_developer_commentary)
- [THEORY] Hodent: spread learning over time because working memory holds about 3 items. — [GDC 2016 slides](https://media.gdcvault.com/gdc2016/Presentations/Hodent_Celia_TheGamersBrain.pdf)
- [DATA, indirect] Andersen et al. report a tested factor of restricting player freedom to focus attention on the target concept (result details not read). — [paper PDF](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/chi2012.pdf)

### Inferences
- Gradual unlocking is consistent with every source here and contradicted by none, but it is the least directly measured principle. Present it as strong expert consensus, not as proven.
- The known cost, by reasoning rather than from a source: experienced or returning players resent locked systems. The usual mitigation is a way to start with everything open, which LAST BERTH already has in test hooks (`LNtut.off()`), though not as a player-facing option as far as these notes know.

### Gaps
- No controlled or telemetry study found comparing gated versus fully open starts in a strategy game.
- Nielsen Norman Group's definition of progressive disclosure was not retrieved.
- No data found on how long gating can last before it harms retention of experienced players.
