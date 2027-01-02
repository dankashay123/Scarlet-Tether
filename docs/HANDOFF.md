# Handoff

Last updated 2027-01-02, after round 281 (build 281, live on `master`). Read this first, then `CLAUDE.md` (the rules for code and art, every test command).
Order here: right now, starting a session, shipping a round, where the game stands, the owner's preferences, then the older plans and the history.

## Right now

- **Open: the first raid (the owner's wish of 2027-01-02, agreed in a brainstorm).** What they want: raids like World of Warcraft's in spirit (our own names and ideas), where each boss's mechanics must be learned; never "walk in, kill everything and leave". Decided:
  - **Alone** (no companions in it), no Auto Play, opens once both last arms are won. Five bosses, next to nothing between them, kept after each boss; whoever dies starts that boss again, as often as they like.
  - **The first is THE LONG TABLE:** the family of the House Above sits down to eat and you are on the table. The Carver (cuts the table, pick the right piece), the Three Candles (must go out within seconds of each other), the Cupbearers (red and black, only your own colour is safe), the Empty Chair (an order of plates to remember), the Host (all of it).
  - **Three difficulties,** each adds mechanics, not only numbers: CANDLELIGHT, MOONLIGHT (one more a boss), NO LIGHT (a last phase, mistakes kill). A failed mechanic costs a share of the health whatever the gear, and no boss can be burst down.
  - **Nothing is explained;** the Codex only lists what has already killed you.
  - **Loot every two days** for each boss and difficulty; practice any time. Only things found nowhere else: a raid set a class, a new gear slot for RELICS (many, rare, powerful, each unlike anything else), a trophy a boss, a halo, portal, dash trail and title, one very rare pet; a seal a kill buys a missing piece.
- **Round 281 (build 281):** the last arms come sooner (first about Flight III, second with the Saint Above on V), nothing floats behind their bearer any more (their sign shows for a second as they strike, at most every 10 s), and light from a house's window ends at its wall.
- Build 280: all five suggestions of the report of build 279 (the owner wrote "All, especially gear pictures"), a new app icon, the save as a file or text in the settings, and a tidier Underfloor.
- **The five suggestions of this report** (numbers or "All" mean build 281):
  1. **The regions' camps and landmarks at night:** lamps, mist and ground light like the new Quiet Acre's.
  2. **The House's ten flights:** their rooms laid out as calmly as the Underfloor now is, with clear ways between the furniture.
  3. **The Muster's, Gaol's and hall's windows in Vael:** their pages beside the new entrances.
  4. **Ingredients, gems and keys:** their small pictures beside the new gear.
  5. **Chapters 2 to 5:** their first rooms and message rooms looked at again like the first half hour.

**Rules that hold now**
- **Polish only** (since build 243, the owner): nothing new is built or suggested until they say so. A wish they send themselves is done all the same.
- **No class, set or build balance** (since round 270) until they bring it up.
- **Hard is right** (round 264): mend only what is unfair, a blow that could not be seen or dodged.
- **Never ask or suggest anything about payments** (round 233). `STORE_PAY` is null, the pet shop charges nothing.
- **Auto Play's pay cut is off** (`AUTO_CUT = false`) at the owner's wish; remind them every few rounds. Last reminded in the report of round 277: next by about round 281.
- **Every reply that completes a prompt ends with what was done and 5 suggestions**, all five about things already built.
- The owner said no, for now, to a Summoner class and a sixth region above the orchard.
- **Not checked by ear:** all sound is judged by measurement. Ask which sounds are too loud, too quiet or wrong.

## Starting a new session

1. Read this file and `CLAUDE.md`. `docs/SETS.md`, `BUILDS.md`, `COMBAT.md` and `STORY.md` hold the details of their subjects.
2. Work on the branch the session names (each session has its own), and push every finished round to `master` too. GitHub Pages deploys from `master`. No pull requests.
3. Serve the repo: `nohup python3 -m http.server 8123 &`. It dies between sessions: a test that prints nothing or `ERR_CONNECTION_REFUSED` wants it again. Open `/?town` or `/?run`, with `?dev` for the dev menu.
4. Photograph or film first, then change. `round271.cjs`, `round244.cjs film`, `round224.cjs`, `places.cjs` and `round158.cjs` show foes, rites, rooms, regions and Warden deaths; `tools/tests/people.py` lays figures from the sheets side by side, `tools/tests/sheet.py` puts photos into one picture.
   Look at 667x375 (the smallest phone) as well as 844x390 and 932x430.
5. At most four browsers at once: with more, tests poke the page before it has loaded and fail. Run a failed test alone before looking for a bug.
6. After an edit made by a script check that the page still parses: take the longest `<script>` out of `index.html` and run `node --check` on it. A comment in the middle of a line must be `/* */`: `//` cuts off the code behind it (`swallow.mjs` finds it).
7. The game swallows errors so that it never stops: a test must print `HS.ERRS` too, not only page errors.
8. To compare with the shipped build, unpack `git archive HEAD` in the scratchpad and serve it on another port (`PORT=8124`, `ab.cjs`).
9. The sound packs' sources are not in the repo: `tools/sound/README.md` says how to fetch them. `build.py --swap <names>` builds single sounds.

## Shipping a round

1. Raise `BUILD` in `index.html` (near line 28) and add `CHANGES['<n>']`, plain lines for the player.
2. `node tools/sprites.mjs` (everything, about 2 minutes; a sheet nobody touched may change by tiny shades), `node tools/swallow.mjs` (prints nothing), `node tools/symcheck.mjs` (0 not mirrored), `node tools/floaters.mjs` (0).
3. `bash tools/tests/ship.sh <outDir> > ship.log 2>&1` in the background (about an hour; do not edit `index.html` meanwhile). Count the names in the log: 116 in all (and do not edit `ship.sh` either: bash reads it as it goes, and the tail of the run is lost). Nothing may report errors, `bad` or problems above 0, nor a line with `is not defined` or `HS.ERRS [{` (search the log after it has ended, not before). Then look at the photos.
4. `git checkout -- undefined` (a tracked photo folder the tests write into).
5. Docs: this file (date, "Right now" with the new five, a line under "Recent rounds", an entry in the history) and `CLAUDE.md` (the round's notes above the last round's, new tests under Commands).
6. Commit, fetch `master`, make sure it is an ancestor, push the branch and `master`, and wait for both deploy runs.

## Where the game stands

A complete action RPG for iPhone, always landscape (held upright the canvas turns a quarter), in one file (`index.html`, about 27,000 lines). Desktop works with keys. How each part works is in `CLAUDE.md` under the round named here; the notes of a later round win over an earlier one.

- **Look:** fine pixel art (one art pixel is one world pixel), a dark line round every figure, hard tones, whole-number scaling, a view 305 px tall. Everything is on the palette. Nobody has a face. Attacks have nine frames (round 220), Wardens a body for each phase (221).
- **Five classes** (`HEROES`; up to four characters, each its own save with a fixed class):

  | Class | id | How it fights |
  |---|---|---|
  | the Saint | `saint` | a floating crossbow that aims itself |
  | the Vesper | `mendicant` (old notes: the Mendicant) | two blades, every third attack a cross; two floating daggers spin as a storm |
  | the Anchoress | `anchoress` | crystal shards in a ring over her head |
  | the Bloodsmith (232) | `smith` | a greatsword that grows; pays for rites with its own health |
  | the Ossuarist (252) | `sling` | throws bones that leave slivers; stakes, lights and walls |

  Each has 18 rites and one more from the Red Orchard, five vestment sets with arms, a starter set and one orchard set, its own Wounds, Hallowed pieces, enchants and Calling. The Bloodsmith and the Ossuarist have 24 passives each of their own, the others share 24.
- **The descent:** Stations I to XXX in five Strata (the Undercroft, the Drowned Nave, the Ossuary Spire, the Hollow Below, the Red Orchard). A Stratum opens after 15 Stations of the one before (248). Maps are rooms or open ground, built from a seed; kills fill the Toll, then the Warden rises, in its own room if it was found.
  Thirteen Wardens, each with an entrance, two or three phases, a last stand from Station XX and its own death, and the Tallyman under the sixth grave. One to three special things a descent (`EV`, 226): rare rooms, prisoners who come along, the Leechwife, other Saints, Seams, two Saints quarrelling. Also vows, omen cards, the week's descent and the hunting Warden.
- **The story:** an opening in narrated pictures, ten chapters (the first five gate the Stations; the last ones come after the ending at Station XXX), side quests in Vael and the regions, the other Saints' and the companions' own stories.
- **Six regions** (Hollow Moor, Sallow Fen, Ashfields, Saltreach, Abbey Isle, Tarmouth), each with a camp, landmarks, lore, a hunt, a night procession, a strange place, a world boss, a cache a day, storms and seasons. They follow your Sanctity (253).
- **Vael:** a dense walled city most people have left; nine houses to enter, four seasons by the calendar, people at their own work, the white tree. Its places: the Forge, Enchanter, Altar, Canonry, Pell's stall, the Scrying Pool, Bounty Board, Vigil Roll, Offering Wall, needle table, Training Yard, Penitent Cells.
- **Other modes:** the Bleeding Vigil (to level 200), the Gaol, Those Before You, the Muster, the descent under the sixth grave. **Each pays its own kind of thing** and holds one Hallowed piece found nowhere else (`HOME`, 249).
- **Gear:** ten slots, five rarities, Graven and Beatified lines, reforging and tempering, 36 enchants (16 for all, ten rare ones, two for each class: ask `myEnch()`), 94 Hallowed pieces, gems, the Window of glass, grafts, Rubrics for rites, talents, Testaments, pets (28, numbers only, never fighting). The best whole build of each class is in `BEST` and `docs/BUILDS.md`.
- **Auto Play and Auto Wounds:** the pilot plays descents and trips and uses everything it finds (250). The pay cut is off.
- **The House Above (273), once all ten chapters are done:** a stair in Vael's burnt quarter leads to the Underfloor (a hub with four beings and 18 quests) and from there up ten flights with their own seven foes and three Wardens. Red threads buy the last arms: two pieces a class with ten ranks and lines nothing else has. Hidden everywhere until it is found.
- **The shop:** pets (dollar prices, nothing is charged), seven premium skins (265) and four grand ones (272), eight portal looks (266) and five grand ones (272), Indulgence packs (free for now).
- **Sound:** about 350 effects from CC0 recordings and synthesis (`tools/sound/`), all music written for the game, levelled for a phone's speaker (264).
- **Speed and memory:** sheets load when needed and are let go again (228, 244), effects are laid as one picture (262), effects thin out by themselves on slow phones (`autoFx`).
- **Dev menu:** `?dev`, fourteen tabs (FILMS plays every film and chapter scene, HOUSE opens everything of the House Above). BUILD puts on the strongest build whole or in parts, also cut to the character's own level, and never costs progress; QUESTS and EVENTS call up anything.

## Recent rounds, in short

"The owner has not played it yet" was true when each line was written. Wishes and bugs came back after rounds 250 to 255 and 260 and are done; since then the owner has mostly chosen from the suggestions, with two wishes: new premium skins (265, they no longer liked the old ones) and portal looks (266).

**Round 232 added the fourth class, the Bloodsmith** (id `smith`; design in `docs/BLOODSMITH.md`, code notes in `CLAUDE.md` under round 232). Everything in
its table is in. The owner has not played it yet: expect wishes about how it feels, its cost of health, and its strength against the other classes.
**Round 233** gave the Bloodsmith a story of three quests, levelled the full sets of all four classes and searched the best builds again, redrew the class with a greatsword and added a portal home on the pause screen. **The owner asked not to be
asked about payments** (what the pet shop is waiting for) until they bring them up: never put them among the suggestions.
**Round 234** drew the Saint, the Vesper and the Anchoress anew to the Bloodsmith's level (a `kit` for each class) and made the greatsword's swings bigger.
**Round 235** polished the Bloodsmith (helm, furnace, all rites), gave the Vesper and the Anchoress finishing hits and redrew the people of Vael and the prisoners. The owner put off a **Summoner class** until the Bloodsmith is polished: it may be offered again.
**Round 236** added the fifth Stratum, the Red Orchard, below the Hollow Below (five foes, two Wardens, its own ground, rooms, music, two omen cards).
**Round 237** gave it a rare room (the grafting shed), three quests (who planted it) and battle music, polished the Bloodsmith, levelled the classes again and reworked the last stands of the
Hollow Saint and the First Tree. Open there: Hallowed pieces or a set tied to the orchard. The owner has not played either round yet. The owner said no to a **Summoner class** for this round ("All except 5").
**Round 238** added the dev QUESTS tab (the owner wants to speed through a new character), mended the Burning Choir at deep Stations, gave the older rare rooms a choice each, four Hallowed pieces
only the orchard holds, and let the white tree in Vael grow and drop apples that change one descent. The owner has not played it yet.
**Round 239** (suggestions "2-5"): one vestment set a class that only the Red Orchard holds, a new attack for each of the first five Wardens, a second look at the Dusk Walker and the
Viper's Fang, and the Gardener moving to Vael with quests, errands and grafted apples. The owner has not played it yet.
**Round 240** ("All except 5"): one rite a class that only the Red Orchard holds, new attacks for the Wardens of the Nave and the Spire and the Doorkeeper, the Quiet Hive levelled at Station XII, and the
first hour played by a script (`first.cjs`) for all four classes. The owner said no for now to a **sixth region above the orchard**.
**Round 241:** the last three Wardens have their second-phase attack (a floor that burns by halves, walking shears, rings of roots), and the Bloodsmith was measured against the other classes from Station I to XX and evened out.
**Round 242** ("1-3"): the first forty minutes say less (opening, chapters 1 to 6, the people and plates in the regions, the sites of Vael), and two worries were measured and dropped: the Hollow Saint
is not harder for the Anchoress, and the Bloodsmith does not run ahead at Stations X to XVI.
**Round 243** ("All"): the Muster (every Warden back to back, before the empty church), a second Red Orchard story (the First Tree grew from Osanne's walking stick), four sets that were slow without
their own rites, the Vesper's near deaths deep down, and shorter texts in chapters 7 to 10. The owner has not played it yet.
**Round 244** (the first of the polish rounds; the owner took all eight ideas: "Ideally all of them"): done are the play-through of new characters, the deep Warden fights, the two weakest sets, memory, and the side-by-side look at the art, and the dev BUILD tab puts on single parts of a build (the owner's wish).
**Round 261** ("All"): foes begin an attack only when they see the Saint, beams end at walls, Auto Play no longer stands still or gives up too soon, the Bellwright's story fight is fairer, the Saint and the Anchoress hold out better without a set, everybody
met in a descent stands in plain view, and (the owner's report) taking a part of a dev build off no longer undoes what was done meanwhile.
**Round 262** ("All"): Stations V to XV were measured after the foes learned to come round walls (no harder for anyone), the first five chapters are kinder in weak gear, big crowds draw with far fewer calls, and no page of the dev menu
can take away or overwrite real progress any more.

**Round 281:** the last arms come halfway through the House and no longer draw a sign behind you; window light stays inside.

**Round 280** ("All, especially gear pictures"): every gear picture is new and plain pieces differ by class, a new app icon, the save can be taken out and loaded as a file or text, the Underfloor is tidied, Wardens fall and stand up again as strongly as they attack, moonlight and seasons reach into Vael's houses, the halls open on their walls and mark how far one has come, and the first night is fought in a real graveyard.

**Round 279** ("All"): premium skins act in attacks, rites, hits and deaths; the House's first seven foes fall each in their own way and three more of its rooms have furniture of their own; the lights of Vael reach the street in every season; the Codex shows landmarks as they are today; a sound for each hour of the House and for the roads of each region.

**Round 278** ("come up with 5 more things to polish and add to the new content"): the House Above has five kinds of room of its own, three more foes, an hour for each flight with its own light and happening, ten keepsakes to bring down, and an Underfloor that reacts to how the flight went.

**Round 277** ("All"): rares and elites fall each in their own way and sound, every way in and out has its own loading screen and is walked in, the regions' strange places, processions and hunts call from afar and look used afterwards, pets nod, stride and show their level in a scarf, and halos show on the shop's skins, which leave their own shape behind in a dash.

**Round 276** ("All of them"): every flight of the House has a room of its own, the Underfloor fills up as you climb, somebody new stands there on Sundays, there is a flight of the week, and the map, the light and your name can be taken away. Rares and elites strike in their own material, Wardens have eight new sounds, shrines and treasury chests are drawn anew and look used up, big numbers are short, and the seven older skins and eight older portals are much richer.

**Round 275** (the owner's wish): every Warden's attacks are drawn larger and in its own material, no Warden can be escaped by leaving the room or hiding in a corner, and the House's three Wardens have great spells of their own.

**Round 274** (the owner's report and wish): the stairs into the House, in it and back down are built anew from its own wood, thread and hands, with a climb of their own on the loading screen; words in capitals in quests and on talent cards are gone, and what HALF OF YOU takes begins with the flight and ends with it.
**Round 273** (the owner's wish, second half): a hub nobody knows of until the last chapter is told, with its own beings, lore, 18 long quests, ten flights, three Wardens, music, two films and a pair of legendary arms a class; hints of it all through the story.
**Round 272** (first half): each chapter ends with a film or a scene in the streets, quests give experience, seams are twice as long with a faster needle and a stronger Seamstress, all events are harder with elites among the foes, five grand portals and four grand skins, the way home after a Warden is the worn portal, prisoners have portraits, and a star over a door no longer looks like a quest.
**Round 271** ("All"): six foes that sank into their ground are lighter, loot keeps its colours under its light and hops out from behind things, health and Toll orbs have new pictures, each class has an ending of its own (sound, light, a moment before the card), nothing covers a falling Warden, and the play screen's buttons show clearly when they rest, when they are ready and how long a Reckoning still runs.

**Round 270** ("2-5"): every Warden has its own wind-up and casting sounds and heavier blows, the prisoners and two of the other Saints have outlines of their own, ten map marks and ten guide pictures are drawn anew, and the Husk, the Picker and the Red Wasp stand out from their ground.
**Round 269** ("All"): the strongest builds no longer rush Wardens at IX to XV and the step into XVI is even, the Anchoress without a set is within about 12% of the Saint against Wardens, foes sound like what they hold and no attack is silent, nine people of Vael got an outline of their own, and about thirty icons that read as faces or eyes are drawn anew. The owner has not seen it yet. Still polish only.
**Round 268** ("All but for 5 please remember things shouldn't be easy, especially at that level"): Wardens from XVI to XXX hold out longer and hit harder against the strongest builds, eleven people in the regions got bodies of their own, Wound cards keep their pictures at full size on small phones, and the rites of the older three classes got sounds that match how they look. The Bloodsmith without a set was measured on eight maps a Station: it is not behind (it leads), so nothing was changed. The owner has not seen it yet. Still polish only.
**Round 267** ("All"): pets redrawn (own cloth at levels 3 and 6, four new bodies), the Saint keeps full colour under light, run-time effects in hard pixels, the Drowned Font and the Last Ember lifted, the shop and stall gone over on the smallest phone.

**Round 266** ("All", and: "some cool Vael portal skins too"): eight portal looks, all set looks, halos, earned robes and dash trails drawn anew, the Saint shows through a crowd, seventeen rites easier to see, thirteen sets lifted deep down. The owner has not seen it yet. Still polish only.
**Round 265** ("All", and: redesign the premium skins "to make them way cooler and premium"): the seven premium skins drawn anew for all five classes, four best builds replaced, the Anvil's Iron Carapace worth taking, foes that appear beside the Saint wait before they strike,
eleven Reckonings show a ring while they last, battle music holds its level. The owner has not played it yet: expect wishes about the skins. Still polish only: nothing new until the owner says so.
**Round 264** ("All", and: hard is right): chapter 10 checked for unfair deaths, six rites easier to see, Vael's houses seen in their street, own rites of 13 sets lifted, sound on phones levelled.
**Round 263** ("All, and also do a graphics pass"): new title and loading pictures, bedrock drawn stone by stone and on past a map's edge, chapters 6 to 10 kinder in weak gear, nothing earned is ever lost by closing or leaving a run, Warden
fights clear on the smallest phone, fewer drawing calls in crowds, three of the Anchoress's rites made visible, three foes given detail. Still polish only: nothing new until the owner says so.

**Round 260** ("All"): a Warden's fans of shots are aimed before they are fired and shown on the floor, the Tide-Bishop's waves and the Charnel King's charges are fairer, chapters 2 to 5 start calmer, all five
classes are level without a set (measured, nothing to lift), and nobody in the regions stands behind a landmark's piece.

**Round 259** ("All"): the Bellwright's peals can be dodged from close by, the Bloodsmith without a set hovers less low, Auto Play leaves the mark of a slam, going back to a chapter's door is safe, the lodging house and the glazier's are tidied. The Ash Widow was left alone: her long fights came from a test that gave a set without its rites. Still polish only: nothing new until the owner says so.

**Round 258** ("All"): Wardens of Strata III to V hit evenly, a Vesper or Bloodsmith without a set is safer, the first rooms of chapter 1 are calmer, Odile's gifts have a mark in Vael, and the halls and the ground under the sixth grave are tidied. Set pieces were measured and left alone: with Odile's three gifts everybody has four at Station VI and six at IX. Still polish only: nothing new until the owner says so.

**Round 257** ("All"): Wardens of Stratum II hold out against strong builds and none falls in seconds, Nightblade and Nails die half as often in Stratum V, a gear card with everything on it turns its page, dungeon rooms are tidied, and the climb from Station VI to XV has even steps. The owner has not played it yet.
**Round 256** ("All"): quests have the same marks and tap-to-pick list inside descents as in the regions, Wardens of Stratum I hold out longer against strong builds, the seven sets that died most in Stratum V take less there, the forge, Enchanter, shop and stall fit the smallest phone, and season pieces no longer lie before use spots.
**Round 255** (all five suggestions and a wish: "objective markers on the map for quests in the different regions"): quests have marks on the regions' maps, minimaps and the travel map, the regions are tidied like Vael, slow sets are lifted in crowds and against the Wardens of the deeper Strata, and the
level-up, chapter and Muster cards fit the smallest phone. The owner has not played it yet.
**Round 254** (all five suggestions and two wishes sent meanwhile): each set's own rites are its best, Relic Swap is worth picking, the open world keeps up with the strongest characters, the rest of Vael is as tidy as the gate court, the dev BUILD page can fit a build to the
character's own level, and the card after the Gaol fits its text. The owner has not played it yet.
**Round 253** (the owner: "I want all classes to be more or less equal and balanced"): every set of all five classes measured from Station VI to XXX and in Stratum V and levelled, the best builds level, Wardens of the deeper Strata evened out for the
two who fight with a blade, the Ossuarist played to the ending, shorter set cards, the Saint visible in the biggest crowds. Polish only again. The owner has not played it yet.
**Round 252 added the fifth class, the Ossuarist** (id `sling`), from the owner's own document (`docs/OSSUARIST_SPEC.md`; how it was fitted to the game in `docs/OSSUARIST.md`, code notes in `CLAUDE.md` under round 252). That request lifted the
polish-only rule for this class alone. The owner has not played it yet: expect wishes about how the throw feels, how readable the bones are in a crowd, and its strength against the others. Its sounds were checked by measurement only.
**Round 251** (all five suggestions and a NEVER PICK list for Auto Wounds): calmer first rooms deep down, slow sets lifted in the deeper Strata, better stat rolls on deeper gear, every foe and Warden looked at facing left, dash poses. The owner has not played it yet.
**Round 250** (all five suggestions and seven wishes sent meanwhile): Auto Play uses everything it finds, gear cards show the damage and health a piece gives, end cards, charge warnings, the dev menu undoes builds fully and calls up any event, grafts are off the body, left-facing figures stand where they should. The owner has not played it yet.
**Round 249** (the owner: "not everything gives the same rewards"): each mode and event is the home of one kind of reward and holds one Hallowed piece found nowhere else; plain descents hand out the way into them. The owner has not played it yet.
**Round 248** (all five suggestions and three wishes of the owner): a stratum opens after 15 cleared Stations of the one before and each is harder and pays more; some foes are much faster than the Saint; the pause screen has a GUIDE; fewer damage numbers, slips of paper wait, late Wardens warn for longer, the slow sets are level in the last fight. The owner has not played it yet.
**Round 247** (all five suggestions): no blow or run of blows kills from full health any more, a dash gets through every mark, rares and elites stand out in a crowd, the Bellwright is level with the others, and a test finds text cut off on small phones. The owner has not played it yet.
**Round 246** (all five suggestions): each class played from Station XVIII to XXX, the ending and chapter 10; Wardens feel a saved-up ultimate less; late chapters play deeper; the Tide-Bishop's waves have a gap; a full Surge holds; crowds no longer burn out to white; the crossbow's bolts punch through.
**Round 245** finished the eight: the rites' shapes and glows, the menus' main button and small portraits, the mix on a phone's speaker, and careers of the other classes. The owner has not played either round yet.

**Round 229 made pets new** (bonuses only, found or bought, three rarities, levels, rings, pairs; the notes are in `CLAUDE.md`). Open: the owner wants pets sold for real money
($1.99, then $3 more for each copy of the same pet). The shop shows those prices but charges nothing: `STORE_PAY` is null until the owner picks a payment service.

**Build 206 (fixes the owner reported while round 207 was being made):** dry-stone walls and stones could close off parts of a region,
with landmarks behind them: `clearWays` in `makeRegion` now takes away what blocks a way (`tools/tests/ways.cjs` and `marks.cjs`, keep both
at 0). Once three landmarks are left the maps mark them (`marksHint`). `questInfo` handles region quests and the walk (their pages were
blank); `trackList` orders the tracker, a new quest first. Sheep, scarecrows, the bell and the strongbox start their owner's quest when used
(`rsideFind`) and lose their button when it no longer counts (`rsideWants`). `round206.cjs` checks all of it.

## The owner's preferences

- **REMIND THE OWNER (round 146): auto play's pay cut is OFF.** The owner asked for it off to farm without playing,
  and asked to be reminded every now and then to turn it back on. Mention it in a reply every few rounds. To restore
  it, set `AUTO_CUT = true` in `index.html` (drop 0.25, XP 0.5; every text reads `AUTO_CUT`, and the turn-on question
  comes back with it).
- **No hand holding (round 226):** "We don't need hand holding for everything." No new tips, advice or summaries of what was good; explain only what is really unclear.
- **No more Sanctity or chest work for now (round 143):** the owner asked for different ideas.
- **Maps should look decorated by a person (round 144):** the owner found statues, pews and torches placed at random
  ("looks very AI generated") and windows overlapping pilasters. Keep dressing planned and mirrored (`planRun`), not
  scattered tile by tile. Round 203, the same wish again, for every map: built with purpose, never "stickered on".
- **Set balance is done (round 141, the owner's word: within 20% is fine).** "15% is fine. They don't
  need to be 100% equal. It's fine if one set is better than the other." Then:
  "As long as they are within 20% of each other, it's fine." Do not
  run or suggest set re-measuring or tuning on your own; reopen it only when the
  owner says a set feels off in play, or a change clearly breaks one (a set far
  outside the 5-8 kills a second band at Station XII). Do not use balance
  re-checks to fill the "revisit" suggestions: pick polish, bugs or looks.
- **After every completed prompt, reply with (1) a short list of what was
  done and (2) 5 suggestions for what to do next.** Since build 243 all 5 go back over things already built; none about balance since round 270, none about payments.
- **Nobody has a face (round 193, the owner's words: "never have any of the saints faces be visible. I don't want to
  see actual eyes, or anything. Just darkness with faint glowing eyes ... Use variations of shapes for the lighted eyes
  for enemies, not just dots. Make things unsettling").** The rule and its story reason are in `docs/STORY.md`.
- **Not cartoony, not "a bunch of pieces slapped together at the joints" (round 193):** coherent figures in a cold,
  dirty palette with fine real detail (straps, seams, wire, rust), closest to the dark pixel screenshots they sent.
- Graphics matter most. The target is Otherworld Legends: chunky, crisp
  pixel art, nothing that looks AI-made. They check text layout on a phone
  closely: no overlapping or clipped text. Game text must be plain and
  short, only what the player needs (no flourishes).
- They play in iPhone Safari and send screenshots. Reported bugs come from
  a real phone: overlapping lines, chopped words ("RECKONIN"), a black band
  at the top. Check at 667x375 as well as 932x430.
- Text that reads as AI-made bothers them ("you slay it", lore asides in
  the UI, flourishes). Use KILL, not SLAY. Short, plain labels.
- HUD taste (round 29): slim bars, a centred "LEVEL N (P%)" label at the
  bottom, HP and Zeal top left, labels lined up under their bars.
- Systems borrow from Diablo 3 and Torchlight Infinite, always under our
  own names (never borrow names or terms from other games).
- They want the game hard: monsters punish mistakes, drops are rare,
  progress needs farming. Every hit must still be telegraphed. Round 264, their words: "it's fine that things are difficult. It's not meant to be easy. Dying a lot is ok". Mend only what is unfair.
- Auto play (rounds 108-116): they want it fast and hands-off, never
  walking about for loot or orbs, and always paying less (the cut must hold
  for the whole descent). Controls belong on the play screen as small
  icons, grey off and green on.
- Screens that "look bad" are cut, not polished: the dark screen after a
  death was removed (round 115). Prefer going straight on.
- Skins and looks: they supply reference screenshots from their other
  game (a golf game; ignore the club) and want "super cool" looks. Bolts,
  weapon and hero should all match.
- Each class should feel its own (rounds 118-124): the Vesper fast and
  mobile with blade movement you can see; skins with weapons of their own
  shape, not recolours; no two Hallowed powers alike; nothing of one class
  (shard upgrades) shown to another.
- Ship each finished round to `master`. Raise `BUILD` and add its lines
  to `CHANGES` every round (the owner sees them on their phone). Keep updates short, lead with the
  outcome, attach screenshots.

## Rounds 219 to 228: polish only (finished; the rule that holds now is under "Right now")

The owner, after round 218: "For the next 10 rounds, only suggest things that are polishing, updating or improving current content. No adding of new
things until the 10 rounds are up."

**How to follow it**
- It covers rounds 219 to 228. The five suggestions at the end of the replies for rounds 218 to 227 are all polish (the usual "at least 2 of 5" is 5 of 5
  for now). The reply that ends round 228 may suggest new things again; say then that the ten rounds are up.
- **Not allowed:** a new region, class, Warden, foe, attack, rite, set, item, currency, quest, story chapter, mode, page or system.
- **Allowed:** better art, animation, sound, text, layout, pace, balance and speed of what is there; repairs; joining or removing pages; more frames for a
  move that exists; redrawing or re-dressing a place that exists.
- If something can only be fixed by adding a thing, ask the owner first. If the owner asks for something new themselves, do it: the rule is for suggestions.
- Suggest the next round's five from the plan below. What the owner reports from play comes first; move the plan along and note here what changed.
- Tick a round off here when it ships (`done, build N`), with one line on what was left over.

The plan comes from a look at the game on 2026-12-26 (build 218: 39 menus, four regions with all their landmarks, seven fights, seven Wardens, both halls,
Tarmouth). What was seen is written as seen; what still has to be checked says so.

**Round 219: the regions** (done, build 219. Left over: the Abbey Isle's landmarks still use their old layouts, only their snow and name plates changed)
1. Snow: it is large flat pale patches in two or three tones, the camouflage look the owner dislikes, and it makes all regions look alike. Let it drift against
   walls, trees and roofs, thin out on open ground and be trodden down on the roads, so each region's own ground shows. Check the other three seasons the same way.
2. The Hollow Moor and the Sallow Fen up to Tarmouth's level: the same landmarks, laid out as places somebody built and used.
3. Landmarks that are hardly there: the Black Field, the Cairn Field, the Grey Tor, the Plague Pit and the Net Yard. Each should be known by sight before its name shows.
4. The name of a found landmark lies on a band across the whole screen, over the landmark and the Saint, with a hint, a person's name and LOOK crowded under it.
   Make it small and put it where it covers nothing (`renderBanner`).
5. The side quests of the moor, the fen, the Ashfields and the Saltreach: clearer steps, better words, pay that fits the walk.

**Round 220: movement in a fight** (done, build 220; the owner was reminded of `AUTO_CUT`. Left over: a few foes that hardly have arms, such as the Many-Mouthed, move little when they strike)
1. Rare and elite foes: every attack is 3 frames and every hit 2, beside walks of 8. Give the attacks a real wind-up, blow and recovery.
2. The same for the common foes, starting with the ones met first.
3. Packs of one kind stand in a tight lump in the same pose (seen in the test fights, which place them by hand: check real descents first). Vary pose, step and spacing.
4. The three classes: hit, dash and death are 3 to 4 frames beside 8 for idle and run.
5. Pets have 4 frames each: smoother walking and flying, and a proper idle.

**Round 221: the Wardens** (done, build 221. Left over: the Ash Widow, the Tide-Bishop and Our Lady of Nails still have their heads behind the bar part of the time, see `seen` in round221.cjs)
1. The Ash Widow, the Ossuarch and the Doorkeeper came up half hidden behind their own health bar. Keep every Warden whole and below the bar when it rises and in the fight.
2. The oldest Wardens' own attacks: more frames, better timing, clearer warnings. No new attacks.
3. A Warden has a big bar at the top and a small one over its head; THE WARDEN IS ENRAGED can lie across the fight. One bar, and a quieter message.
4. Phases you can see on the body: torn robes, broken armour, bleeding, for all twelve.
5. Length of the fights at Stations I to X (`autobench.cjs` FOCUS=1): none that drags, none that is over at once.

**Round 222: the last old windows** (done, build 222. Found on the way and fixed: robe colours did next to nothing on the Vesper and the Anchoress. Left over: a dye still changes only the red parts of a set's own look)
1. Martyrdom is a few lines on an empty page and is itself a promise made before a descent: move it onto the Vows page.
2. The Scrying Pool and the Vigil Roll: large empty areas, and halo stands that read as pale lumps. Dress them like the altar and the Rites page.
3. The Plush Stall and the shop: a bigger figure to try things on, looks shown as pictures and not as lines of text.
4. The Gaol and Those Before You: the list as cell doors and robes on hooks, in the style of their halls.
5. The altar's memory (locked powers are too dark to read), Settings and the pause screen.

**Round 223: fewer taps, less to read** (done, build 223, with two things the owner asked for: the flashing planter and the Ashen Altar's burning. Left over: the smallest phones have no room for the gear page's tiles)
1. The bag has ten tabs in one row: group them, and keep what is used most in reach of the thumb.
2. An advanced save has about 20 quests open at once (a tracker read "17 more in quests"): sort them by place, show what can be done here, and say what each pays.
3. The Descent panel shows about 25 numbers: first what matters for the choice, the rest behind one tap.
4. A pass over every text in the menus: short, plain, nothing said twice (WHERE TO FIND, Omen Cards, lists World Bosses in two rows that read alike).
5. Two messages at once: a parchment slip and a message lay over each other in Vael (`round210.cjs` photos `r210-gaol-town` and `past-town`), and a loot name over a hunt's
   dialogue in Tarmouth (`round218.cjs` part port, now and then).

**Round 224: the dungeons** (done, build 224)
1. The four strata's rooms: more difference between a chapel, a store, a crypt and a passage, from the pieces we have.
2. The halls of the Gaol and Those Before You stand on plain Undercroft floor with the same patches of bare earth: give each its own floor, walls and light.
3. The patches of broken floor look like brown spots laid on top: broken slabs with an edge, depth and rubble.
4. The minimap: a small map on a large empty sheet. Scale it to what has been found.
5. The ten story chapters' rooms and the rare rooms once more with today's furniture (`mapsurvey.cjs`).

**Round 225: Vael and the story** (done, build 225. Left over: chapters 6 to 10 play in the new scenes but keep their old lines; the snow in Vael was left as it is)
1. The first five chapters date from rounds 150 to 172: their people should stand, turn and act in the scenes, with fewer and better lines.
2. The walk through Vael and the narrated opening with today's art.
3. The people of Vael: smoother idles, each at a task of their own.
4. The Flood, the Candle Weeks and the Ashfall in Vael (seen only in tests; the Flood begins on 18 January).
5. The ending and Vael after it: the biggest moment of the story should feel like it.

**Round 226: pace and pay** (done, build 226, with ripples and splashes in water, which the owner asked for. Number 5, the tally, was turned down: "we don't need hand holding for everything")
1. How long a player waits between two finds that matter, from Station I to XXX, measured (`grind.cjs`, `keeps.cjs`, `glass.cjs`); fill the dry stretches.
2. Every currency (gold, Emberstones, tears, Chrism, keys, ingredients, Testaments): where it piles up or runs out, and the prices to match.
3. How often things turn up together: rare rooms, prisoners, the Leechwife, other Saints, quarrels, seams, hunting Wardens. No descent with nothing, none with five.
4. The things from rounds 213 to 218 that were only ever played by the pilot: vows, grafts, seams, last stands, the second count. Are they fair by hand? Ask the owner.
5. The end of a descent: the tally should show what was good about the run, and what to do with it.
Set balance stays closed (see the preferences).

**Round 227: sound and feel** (done, build 227, with five things the owner asked for while it was made. Left over: under steady fire a foe is still pale 16 to 23% of the time)
1. The mix in a full crowd: what must be heard (warnings, the Saint being hit) over what may be lost.
2. The weight of a blow for each class: sound, freeze, flash and shake together. Few white-outs: in the crowd photos the middle of the fight is a white blot.
3. The big moments: a Hallowed drop, a level, a Warden's fall, a full set.
4. The older sounds from round 205 that are heard most: steps, doors, menus, pickups. Pets and the buff chime stay very light.
5. Music: smoother changes between calm, fight, Warden and Vael.

**Round 228: speed, loading and the last pass** (done, build 228, with three things the owner asked for: scrolling, omens that are spent, ideas for pets)
1. The first screen loads about 10 to 18 MB before one can play: load what the first minutes need, the rest behind them.
2. An older iPhone: frame time in a crowd, memory after an hour, battery (`ab.cjs`, `perf.cjs`).
3. Art, sounds, code and texts nothing uses any more.
4. Tests that have gone stale: `town.cjs` crashes, `mapsurvey.cjs` gives up when a region loads slowly. Run every test once and repair or drop it.
5. A full pass for bugs, and a page of photos before and after the ten rounds for the owner.

**Kept for after round 228 (new things, do not suggest before):** a story chapter for Tarmouth with its own dungeon and Warden, a fourth class, new attacks for the oldest Wardens,
new arenas and a great fallen Saint every fifth wave in Those Before You, captives seen from the street, rare rooms in the regions.

## Next steps (older notes, round by round)

- **After round 229 (pets):** (1) real payments: a web page alone cannot check that somebody paid. It needs either the game wrapped as an iPhone app with Apple's in-app purchases (Apple requires that for things sold inside an app), or a payment service with a small server that confirms the payment and keeps what
  each account owns; six products, one for each step of the ladder. Until then the shop is a test. (2) Bought pets live in the browser's save: clearing the browser loses them, so accounts or a cloud save come with (1). (3) Finding a pet is one in 500 since round 230, at the owner's word. Ask whether 150,000 kills
  for a full pet without copies is slow enough. (4) Not taken by the owner: pets that act in a fight (refused outright), letting spare pets go for something.

- **After round 218:** (1) ask the owner how a brand new character's first hour feels: it was timed with the pilot and read, not played by hand; (2) ask whether the second count is fair (`TWO`: 35% more health, 12% more damage) and whether its calls can be read on a phone; (3) Tarmouth has no story chapter of its own (only its side quests and Bera's tenth robe); (4) quarrels come up in 6% of descents from IX: ask if that is too rare;
  (5) `AUTO_CUT` is still false at the owner's wish: reminded in round 217, remind again by round 220.
- **After round 217:** (1) ask the owner how often another Saint turns up (17% of descents from Station IV, `RIVAL.share`) and whether the race is close: the pilot ends within a few percent of them, first about two times in three; (2) ask whether the last stands from Station XX are fair (14 to 32 s, `laststand.cjs`); (3) the three other Saints have no story of their own yet
  beyond a look at trust 3; two of them could meet, or one could be found in Vael; (4) the pilot never talks to them (auto play treats them as a race and nothing is stolen); (5) `AUTO_CUT` is still false at the owner's wish: reminded in round 217, remind again by round 220.
- **After round 216:** (1) ask the owner how a seam feels by hand: the pilot reaches the workroom in 10 to 27 s with the needle at `SEAM.speed` 33 px a second, so a player who fights every pack has about 35; (2) ask whether the ten grafts' costs are felt
  (they are fixed, the powers grow by grade) and whether three at once is the right limit; (3) the Seamstress could have a quest or a word with the player: nobody in Vael speaks of her yet; (4) `BEST` builds do not wear grafts, and `mightParts` does not count them on purpose for the ones with a fight-only effect: check both;
  (5) `AUTO_CUT` is still false at the owner's wish: remind the owner in round 217 or 218.
- **After round 215:** (1) ask the owner whether the three hidden descents are worth the search, and whether the Empty House is frightening or only slow; (2) ask how often a hunting Warden turns up in real play (half of
  the later descents, `HUNTER.share`) and whether what it learned is felt; (3) the Empty House gives all its experience in five to seven steps, so the first candle opens several Wounds at once: look at it again;
  (4) the pilot does not play the Empty House (auto play is off there); (5) still open: Seams, Grafts. `AUTO_CUT` is still off: remind the owner by round 218.
- **After round 214:** (1) ask the owner whether the omen cards change a descent enough, and whether they come fast enough; (2) ask whether the Offering Wall fills at the right pace (about 10 descents to the
  first mark, 120 to fill it) and whether selling still feels worth it beside it; (3) the Vesper leans on one rite now the way the Saint did on the Hundredfold: Crippling Cut does about three quarters of the
  best build's crowd damage; (4) the rites were measured with `best.cjs` `matrix` only, against dummies that cannot die: ask which ones the owner uses now; (5) still open from the old list: Seams, Grafts.
  `AUTO_CUT` is still off: remind the owner by round 216.

- **After round 213:** (1) ask the owner how companions feel: whether they grow fast enough (bond 10 takes 5,000 kills, about 20 descents) and whether they hit hard enough late (2 to 3% of a strong set's damage
  at Station XII); (2) ask whether vows pay enough to be worth it; (3) the strange places come up about one trip in four: ask if that is too rare; (4) balance of the classes at the top was measured with
  `best.cjs` only: look at `docs/BUILDS.md` and play them with the dev BUILD tab; (5) still open from the old list: the Offering Wall, Seams, Grafts, the omen deck.
  `AUTO_CUT` is still off: the owner was reminded in round 212, remind again by round 216.

- **After round 212:** (1) ask the owner how the best builds play (dev menu, BUILD) and whether anything in them feels broken: they are far stronger than what the Stations ask for,
  most of it from wearing five pieces of one set and three of another with the Lesser Vow at the altar; (2) ask whether the week's descent is the right length (marks at 6 and 4 minutes);
  (3) look again at the Flood, the Candle Weeks and the Ashfall in the regions when each begins; (4) still open: the Offering Wall, Seams, Grafts, companions, the omen deck, Vows.
  `AUTO_CUT` is still off: remind the owner by round 213.

- **After round 211:** (1) ask the owner how the broken window feels to lay on a phone, and whether they have met a broken picture yet (10% of
  Wardens at VIII and deeper, more after dry spells); (2) ask whether the slips of paper that explain things come too often; (3) the Flood, the Candle Weeks
  and the Ashfall have only been seen in tests: look again when each begins (28 days each from 21 December); (4) the ideas still open from round 209's
  list: the Offering Wall, Seams, Grafts, companions, the omen deck, the weekly trial, Vows; (5) set balance was not measured again after the Reckonings'
  set bonuses were mended (they are small beside a full set's own numbers); measure only if the owner finds one class too strong; (6) the regions still have no rare rooms or worn floors.
  `AUTO_CUT` is still off: remind the owner by round 213.

- **After round 210:** (1) ask the owner how the Window, the Gaol and Those Before You feel, and how many waves they reach (the pilot with a full
  set at Station XII got 5 to 14); (2) the ideas from the list below that are still open: the Offering Wall, Seams, Grafts, companions, the omen deck,
  the weekly trial, Vows; (3) captives could be seen from the street through the Gaol's grilles; (4) the waves of Those Before You could end in one great
  Saint every fifth wave; (5) the regions still have no rare rooms or worn floors of their own.
  `AUTO_CUT` is still off: remind the owner by round 213.
- **After round 209 (gems, the level-up screen and ideas 1, 2, 4 below done in round 210):** (1) ask the owner how gems feel: how often they find one, and whether 32 stats are too many to read; (2) ask how the rare
  enchants feel now (`relics.cjs` holds the measured numbers; the damage ones were raised about 2.4 times, a chosen one takes about 18 Wardens at XIV
  and 12 at XX with trading); (3) the ideas from Diablo 3 and Torchlight Infinite given to the owner at the end of the round (in our own terms);
  (4) the regions have no rare rooms or worn floors of their own; (5) the errands' finds could show in the lodgers' rooms.
  `AUTO_CUT` is still off: remind the owner by round 211.
- **Ideas from Diablo 3 and Torchlight Infinite (round 209, given to the owner; 1, 2 and 4 built in round 210, all in our own terms, no borrowed names):**
  what we have already: burning a Hallowed piece for its power (the altar), gems, bounties, an endless trial, map curses (omens), rare rooms.
  (1) The Window: a stained window by the altar with a grid of leads; panes in different shapes drop from deep Wardens, are laid like a puzzle,
  and strengthen or copy the panes beside them (their divinity slates). (2) Those Before You: a sealed hall where Saints who fell come back with
  the player's own earlier builds, and foes come faster until the player falls; pays by how long it lasted (echoing nightmare). (3) The
  Offering Wall: about 24 niches in the cathedral, each opened by giving up things (gold, spare gems, a Hallowed piece), each with a lasting
  gift for every character (altar of rites). (4) The Gaol: elites killed below leave a name; in the cells the player sets the named ones against
  themselves, more and worse ones for a better reward (their prison season). (5) Seams: a crack in a region leads into a small piece of the
  Hollow Below, which may hold the next crack (visions). (6) Grafts: a part of a Warden sewn onto a piece of gear, strong, with a price, and seen on
  the Saint (their grafting season). (7) The freed prisoners as companions who come along when asked, with one item each (followers). (8) An omen
  deck the player builds; three are drawn each descent (confusion and trait cards). (9) A weekly trial: one map, one lent build, best time
  pays (challenge rifts). (10) Vows: each class takes one of three that change how its weapon works (hero traits).
- **After round 208 (all done in round 209):** (1) let the Enchanter trade spare ingredients for one the player picks (three of a kind for one, five common for one rare);
  (2) ask the owner how often they find rare ingredients (0.08 a Warden at XIV, 0.13 at XX, 0.25 at XXX) and which rare enchants they like;
  (3) the lodgers of the lodging house could give errands, and the house could fill further; (4) the insides of dungeon rooms at the
  regions' level: worn paths from door to door; (5) Pell's stall, the Bounty Board and the Canonry are the last windows in older dress beside the
  redrawn ones. The owner does NOT want a rest scene at the camp fires. `AUTO_CUT` is still off: the owner was reminded in round 210, next by round 213.
- **After round 207 (1, 2, 3, 4 done in round 208; 5 not wanted):** (1) ask the owner whether gold feels right now, and let the price of Emberstones grow with depth so gold keeps a use;
  (2) more houses: one that changes between visits, a second quest from what stayed in them; (3) a second look at the five regions' ground and
  camps at the level of Vael; (4) the remaining menus in the new iron, leather and parchment (talents, Rites, Codex); (5) a rest scene at the
  camps' fires. `AUTO_CUT` is still off: remind the owner.
- **After round 205:** (1) ask the owner what they hear: levels (footsteps, monster cries, far-off sounds above all) and any
  sound that does not fit; name it and change `mix` or the recipe. (2) The other music (Vael, the Undercroft, the Nave, the
  moor, the Ashfields, the Saltreach, the first Warden loop) is still the older CC0 tracks: `music.py` could replace them one
  by one, if the owner likes the three new pieces. (3) Each rite now has its own family of sound, but premium skins share
  the plain weapon sounds. (4) The town's people murmur; they could have a cough or a door of their own at night. The ideas after
  round 204 below still stand. The auto play pay cut is still OFF: remind the owner.

- **After round 204:** (1) ask the owner whether Vael feels like the city they meant (few people, many empty houses), and
  whether the walk between vendors is still short enough. (2) Rare rooms come in 14% of descents (`RARE_SHARE`): ask whether that is right; the
  regions have none yet. (3) Some of Vael's empty houses could be entered. (4) The Codex does not list the
  Leechwife, the prisoners or the rare rooms. (5) The bag, the forge and the Descent panel still have their older layout.
  The auto play pay cut is still OFF: remind the owner.
- **After round 203 (2, 3, 4 done in round 204):** (1) ask the owner how the shadows and the new floors look on the phone, and whether shadows should be
  lighter or darker (`CAST.a`). (2) Shadows that turn away from torches and rites near them. (3) Walls: more relief on
  back walls (niches, buttresses) in the same 3/4 view. (4) The insides of Vael's houses lit at night with people passing the
  windows. (5) Rebalance the two weakest regions' side quests. The auto play pay cut is still OFF: remind the owner.
- **After round 202 (1, 2, 3, 4 below done or asked):** (1) ask the owner how deep Stations feel now: from XII on fewer commons, more
  rare and elite packs (`DEEP_MAP`), and foes come round walls after them. (2) A prisoner is met in 15% of descents
  (`CAPTIVE_SHARE`): ask whether that is right and whether they do enough damage late in the game. (3) The Codex does not
  list the Leechwife, the thirsty ones or the prisoners yet. (4) The Descent panel, the bag and the forge still have
  their older layout beside the new maps, board and play screen. (5) `AUTO_CUT` is still off: remind the owner by round 204.
- **After round 201 (1, 2, 4 done or asked in round 202):** (1) ask the owner how the new font reads on the phone, at the small text size above all. (2) Deep
  Stations (about XIV and on) used to leave the later rooms empty; every room now has foes, but fewer each: ask whether the
  first rooms feel thin. (3) The Leechwife comes in 16% of descents (`TRADE_SHARE`): ask whether that is right and whether
  20% of maximum health is a fair price for a Hallowed piece. (4) The Bounty Board, the travel map
  and the scenes' text box still have their round 66 layout. (5) `AUTO_CUT` is still off (reminded in round 201).
- **After round 200 (1, 4 done in round 201):** (1) the Tallyman comes only under the sixth grave (`goUnder`): the grave can be gone down again at your deepest
  Station, but nothing there changes from visit to visit. (2) It takes the auto pilot about 50 to 60 s at XII in the Hundred Nails
  (the Ash Widow 47 s) and hurts about twice as much: ask the owner whether that is right for the last hunt. (3) Loot names
  show seven at most (`LABEL_MAX`); ask whether the hidden commons are missed. (4) The sixth descent uses the plain Undercroft's
  walls: its own look (earth, coffin ends, lamps) would set it apart. (5) `AUTO_CUT` is still off: remind the owner.
- **After round 199 (1, 4 done in round 200):** (1) the hunts (`HUNT`) end in Vael's Plush stall, but nothing in Vael speaks of them: the Crier and the
  travel map could. (2) Ask the owner whether a woken grave (34% of followed processions, `NIGHT.wakeShare`) is hard enough
  at their Station. (3) Eight stacked Sutures are worth about a third more damage against a Warden (it was 40 to 65% before
  the cut); fewer, much less. (4) The hunts' elites use their usual attacks with more health: a new one each at half health
  would set them apart. (5) `AUTO_CUT` is still off (reminded in round 198).
- **After round 198 (1, 4 done in round 199):** (1) the new shading is on monsters only: heroes, townsfolk and pets still have the flatter light
  (`setForm` in `sprites.mjs`). (2) Ask the owner whether night events come up often enough (`NIGHT.share`, 30% of trips) and
  whether the region elites hit too hard. (3) Speed was measured here in software; ask how an older iPhone runs with EFFECTS
  on AUTO. (4) Sutures are new numbers: check a full run's damage with several at once. (5) `AUTO_CUT` is still off: remind
  the owner.
- **After round 197 (2, 4 done in round 198):** (1) ask the owner whether the attack marks read well on the phone (13 materials; the red wash inside a
  circle always means danger) and whether the hidden packs' sounds are at the right level (`VOL`: knock, above, dig, breath).
  (2) Most common Wounds share the crossbow picture on their cards: give each its own. (3) `monkey.cjs` covers the menus;
  the front screens, the dev menu and the yard are not in its list yet. (4) A drag ends the same way for every body; the
  coffin could rattle for a while after. (5) `AUTO_CUT` is still off: remind the owner.
- **After round 196 (2, 3 done in round 197):** (1) ask the owner how often packs should lie in wait (`ARRIVE_SHARE`, 65%) and whether the room attacks
  hit too hard; (2) go through the other monsters once more against the no-faces rule (the Many-Mouthed was redrawn); (3) region packs could
  come out of the place itself: wells, reeds, haystacks, wrecks; (4) `AUTO_CUT` is still off: remind the owner.
- **After round 195:** (1) the entrances last 1 to 2 seconds; ask the owner whether they want them longer, or skippable
  for farming. (2) Story chapters keep their spoken entrance; the room's pieces could act there too. (3) The Station cards
  could name the Warden to come once its room is found. (4) `tools/sprites.mjs` still holds hand-drawn code the model sets
  override. (5) The sarcophagus lid and the talk icon still use dots. `AUTO_CUT` is still off (the owner's request):
  remind them.
- **After round 194 (1, 4 done in round 195):** (1) small skulls (belts, piles, the Charnel King's collar) can read as eyeballs at phone size: a
  bone ring round one dark hollow; give them a jaw or a crack. (2) Still foes are 7% of commons from Station II: watch
  whether that feels fair in a crowd. (3) Brightness was tuned from photos taken here, not from a phone; ask the owner. (4) The
  Warden's room shows only once found; a mark on the minimap could help. (5) Speed in the crowd test matches build 193
  (27 ms median in software here). `AUTO_CUT` is still off (the owner's request): remind them.
- **After round 193 (everything redrawn, nobody has a face):** (1) done in round 194. (2) The dead old code in `tools/sprites.mjs` (hand-drawn anims every
  model set now overrides) could go. (3) Watch the Saint and the three classes for frames that need more weight (dash, hit).
  (4) Region props that are still from `sdf.mjs` (street decals, some floor bits). (5) A second look at darkness: Stratum
  IV and the night regions on a real phone at low brightness. `AUTO_CUT` is still off (the owner's request): remind them.
- **After round 192 (the new look):** (1) the interface (`ui`, buttons, icons, panels) still has the softer finish: try it
  inked. (2) Run-time effects (blood, sparks, rain) are still 2x2 pixels over fine art: try finer ones. (3) The simpler
  common monsters (the Risen, the flagellant, the gravedigger) could get a second pass to match the Wardens. (4) Buildings
  and huts of the fen and the Saltreach are plain boxes beside the new woods. (5) Stratum IV's floor is very dark.
  `AUTO_CUT` is still off (the owner's request): remind them.
- **After round 191 (a full pass):** 45 older tests, three class soaks (5 min each) and `HS.ERRS` after auto play in four
  strata, three regions and Vael: all clean. Crowd draw calls per frame (perf.cjs, 45 foes): about 6,000 fillRect, 1,550
  glow drawImage, 845 main drawImage; most from pixel effects (`px2`) and glowing particles. Frame time on this machine
  did not move (about 22-24 ms median; it renders in software, so pixel fill dominates), but allocations dropped:
  glow textures 159 to 62 in 20 s (power-of-two sizes), no colour strings built per particle or per pixel (`glowRGB`,
  `rgbFill`), shadows in two batched fills, off-screen shots, pools, sparks and particles skipped. Next places to look
  on a real phone: the full-screen light and glow composites, and `drawGoreGround` (counted inside r:shadows).
- **After round 190:** the Hollow Below plays `music_hollow` (since round 207 from `tools/sound/pieces.py`; then from the Undercroft's loop
  and the choir backwards; a Warden there still plays `music_warden_ossuary`). `seamErupt` (called from `updateFloor`):
  in the Hollow Saint's last phase, every 3.2 s the seam nearest the Saint (within 200 px) bursts point by point
  (hazard circles, style `seam`, violet). Candlemass re-run (6 fights,
  two seeds): 39-61 s, about 53; no change. Menus clean at 932x430, 844x390, 667x375 and large text.
- **After round 189:** the Warden table, one run (FOCUS, Burning Choir at XII, 3 fights, average seconds): Bellwright 34,
  Charnel King 37, Ash Widow 36, Doorkeeper 39, Ossuarch 45, the Hollow Saint 47, Cardinal 50, Organist 56, Our Lady of
  Nails 57, Tide-Bishop 62, Candlemass 71. Single fights move a lot (Candlemass 58-92), so tune only on a repeated gap.
  The Hollow Below's floor and wall are now its own (cracks and trim drawn on the `_h` sheets in `tools/sprites.mjs`).
  The Ossuary at 667x375 with foes: they read clearly; no change.
- **After round 188:** Vael's ground and the Ashfields' stubble lost their per-cell random picks (smooth-noise clumps
  now); the Hollow Below has room decals `robe` (the Husk's last death frame, laid on the floor) and `vein` (2 px seams,
  `room.veins`, pulsing violet in `drawAmbientGlow`) in both map kinds (`hollowS` in `makeDungeon`). The Ossuary floor
  sits at `stone` 2/3 (round 187's 3/4 was murky in open maps). `mapsurvey.cjs ALLZ=1` photographs every room of every
  chapter (121 shots); all ten read cleanly. Our Lady of Nails 2000 health: 30-58 s at XII (was 63-68).
- **After round 187 (the owner: the maps should look polished; things blended into the ground, and the Saltreach's
  ground read as a weird pattern):** region grounds are calmer (one base tone with a close second, small tufts and
  flecks instead of big contrasting patches): the Saltreach and Abbey Isle (`salt` painter), the moor's heather (violet
  flecks in the grass) and the Ashfields' ash (grey, not black). The Ossuary's floor is a darker grey (`OSS_SHEET`
  floor and hall). `tools/tests/mapsurvey.cjs` photographs every region landmark and every chapter dungeon (`what` =
  regions or story; ONLY=salt,moor picks regions) for a look over the maps; use it after any ground or prop change.
  Fen water and the dungeon strata I-II looked fine. Warden table at XII (FOCUS, Choir, 3 fights): Bellwright 31 s,
  Doorkeeper 32, Ash Widow 45, Cardinal 48, Charnel King 48, Tide-Bishop 53, Ossuarch 53, Candlemass 58, Organist 61,
  Our Lady of Nails 65 (most health lost of the old ones), the Hollow Saint 71 after its cut (4 fights).
- **After round 186:** Stratum IV has its own foes and Warden, all on the Saint's body (`tools/models/hollow.mjs`;
  `HEROES.husk`, `HEROES.lostSaint`, `HEROES.hollowSaint` are bodies for `saintModel`, which now takes `noHalo` and
  `halo` from them). The Hollow Saint renders at model scale 2 (`MODEL_K.hollowSaint`); it is picked for about 40% of
  Stratum IV's Wardens. It has no voice of its own (the shared roar and fall). Regions now pass `regionclip.cjs` (0
  in 40 maps); its rule is `propClash`, which now reads each prop's own frame and flip.
- **After round 185:** ten chapters. Chapter 10 (THE HOLLOW BELOW, `STORY[9]`) goes through the door and ends on the
  Hollow Saint (`MON.hollowSaint`: the Void look's sheet `saint_void` at scale 2 with its own anim names, no model of
  its own; a sculpted model would read better). Finishing it opens Stratum IV, THE HOLLOW BELOW (`STRATA[4]`, sheets
  `_h` from the `HOLLOW` remap in `tools/sprites.mjs`, pools `COMMON_POOL4`/`RARE_POOL4` mixed from the others, every
  Warden in its list, music borrowed from the dungeon and the Ossuary). It has no Wardens or monsters of its own yet
  and pays like the other strata. Station Wardens cry at each phase (`PHASE_ROAR`). The dev menu's stratum picker
  still stops at III (its fourth entry is the moor).
- **Owner report in round 185 (fixed):** in chapter 6 the owner found every Saltreach landmark but could not finish
  FIND THE WRECK ON THE SHORE: that step counts only on LOOK at the wreck's lore spot, whose glint showed only while
  the lore was unread (they had read it on an earlier trip). Now `LORE_STEP` lists the lore that counts a step, and
  `loreStepSpots()` puts a quest ! over the spot and a minimap pin (`questTargets`, `lore: true`) while the step is
  open. FIND OSANNE'S BOOK is in the station past the chapel door, which opens after the region's steps. Clipping:
  tall things baked past the banks (sea stacks, stooks, burnt trees, gorse, boulders) went through `bake` with no
  checks; `bakeOut` now skips any whose picture covers a floor tile or another such picture.
- **After round 183:** Vael has a third state, after the door is shut (`doorShut()`: chapter 9 handed in): lines, barks,
  the Crier's news, the DOOR-SHUTTING title. The Doorkeeper returns as a Stratum III Warden at Station XX and deeper
  (`DOOR_FROM`) with its own halo (slate, the eleventh stand). `menus.cjs` now covers the story page, the Codex lore
  page, the travel map and the yard.
- **After round 182:** nine chapters. Chapter 9 (THE DOOR BELOW) closes the knocking: the Doorkeeper is a story-only
  Warden (`MON.doorkeeper.story`, never in a Station's list). Its voice is made from the game's own sounds
  (`tools/build-doorkeeper.sh`); give it a real recording if a fitting CC0 pack turns up. It has no halo (story runs
  are Station I, under `EARN_FROM`).
- **After round 181:** eight chapters; chapter 8 (THE LIT STAIR) ends on a door below Station XXX, "not locked from
  our side", and a knocking: the hook for whatever comes next. The GORE setting is in (FULL, LESS, OFF).
- **After round 180 (gore):** foes die eleven ways (`GORE_KINDS`). Open items: elites and rares still crumble
  (round 166) and only fall back to gore when ten crumbles are already moving; Wardens keep their own deaths. The
  pieces fade after about 2.5 s (only stains and settled gibs stay). `perf.cjs`: about +0.9 ms a frame in the dense
  crowd on the headless machine (gore update 0.2 ms, the rest in the actors pass); `GORE_CHUNKS` (360 live pieces)
  makes later deaths use bigger pieces. No gore setting yet (a GORE: FULL / LESS / OFF option would be easy:
  `goreStart` returning false falls back to the old burst).
- **After round 179:** all five regions and seven chapters are in (chapter 7, THE FLOODED UNDERCROFT, opens after the
  ending). Open items:
  - **The stair under the sea:** chapter 7 ends on a stair from the isle's undercroft toward the Wound, with Osanne's
    lamp lit at its foot. A later chapter (or the Abbey Isle's door after the story) could go down it.
  - **Weather:** draws after the darkness since round 179 and scales with screen area. Fog has no sound of its own
    (the fen's swamp loop and the isle's waves cover it); spray has none either.
  - **Auto play in regions:** since round 179 the pilot walks to the day's cache, then the nearest unfound landmark,
    when no foe is within 170 px. It still never reads lore or talks to people.
  - **The Abbey Isle's** world boss is the Ossuarch (68 s with a full set at XII).
  - **Numbers (round 178, full set at XII):** a HARD trip killed 65-196 a minute against 175-283 in a descent;
    world bosses take 49 s (Charnel King) and 68 s (Ossuarch). Re-run `autobench.cjs REGION=<id>` after any change
    to region density, `REGION_LOOT` or `WORLD_HP`.
  - **Older leftovers:** some older models use palette names past step 4 (`moss5`, `wood6`, `iron5`...), which fall
    back to `ink0` (dark accents; fix only with a look at each). `designer.cjs` taps the LAYOUT tile at a spot that
    moved; fix the test when the designer is next touched. AUTO_CUT is still off: remind the owner.
  - **Offered after round 179, not picked yet:** see the end of round 179's reply.
- **The owner on the Vesper (round 133):** "feels great" with 25% less damage
  taken and 15% more health. Leave it.
- **Deploys:** since round 133 the workflow retries a failed deploy once;
  rounds 133-135 all deployed first time. If the owner sends a failed-deploy
  email, check the run's job steps before changing anything (round 131's was
  a 504 on GitHub's side).
- **Offered after round 142, not picked yet:** see the end of round 142's reply.
  Not picked from round 141's list: a "Ready for Station N" moment in town.
- **All 15 sets at Station XII, run alone (round 141, seeds 300-303, 4 runs,
  the homing-shot pilot; median kills a second).** Saint: Confessor 7.8, Choir
  6.5, Stride 6.2, Nails 4.8, Font 4.8. Vesper: Nightblade 7.1, Dusk Walker 7.1,
  Bloodletter 6.2, Veil 5.9, Viper's Fang 5.5. Anchoress: Thorn 6.3, Lantern 6.0,
  Reliquary 5.6, Glass 5.4, Psalter 5.1 (the safest: 1.2 health lost a run).
  Plain Blessed gear with no set: Saint 0.73, Vesper 2.0, Anchoress 0.44 (died
  in 2 of 4). Nothing tuned: 4 runs are about 15% noise. Candidates for an
  8-run check: the Confessor (high), the Font and the Nails (low).
- **Sanctity against play (round 141).** The plain builds read about half a set
  build's Sanctity but played 3-10x worse, so `MIGHT.six` went 1.7 -> 2.6 and
  `NEED_EXP` 0.58 -> 0.73 (need factor 1 at I, 1.66 at VI, 4.0 at XII, 7.1 at
  XX). Among sets Sanctity ranks roughly with play (Nightblade high and fast,
  Font and Nails low and slow); the Psalter reads high for its defence.
- **Homing shots (round 141).** The pilot no longer sidesteps every homing shot
  (it kept moving and barely fought); it dashes sideways when one is within 40
  px. The Reliquary's stalled map went 1.95 -> 4.7 kills a second.
- **Sanctity with Might (round 140, the owner's request).** Measured Might (random
  rolls; seeds vary): plain Blessed gear 1.7-2.6, a six-piece set with arms
  2.95-4.2, plus enchants, passives and talents 3.8-5.1. Need factor
  `NEED_R^0.58`: 1 at I, 1.5 at VI, 3.0 at XII, 4.75 at XX, 6.2 at XXX. The
  Saint's random-roll set build at gear XII reads 867 against a need of 881.
  The `MIGHT` weights are guesses from earlier measurements (a full set x1.7,
  arms x1.1, each Hallowed power x1.04, enchants +4% a tier, passives x1.06,
  Rubrics +1% a tier, the Calling +0.8% a point, legendary talents x1.03); check
  them against autobench if the owner finds the number off for a build.
- **Benchmarks must run alone (round 139).** Three 8-run `autobench.cjs` jobs
  at Station XII at once starved the browsers: some runs stalled at 1-2 kills
  a second (the Reliquary on seed 304 read 1.4 in the batch, 9.4 alone), and
  the Reliquary and the Nails looked 35% weak when they are level. Run deep
  benches one at a time (about 2 minutes a run); compare sets per seed. Even
  alone, about 1 run in 8 stalls (moving all the time, low level, hurt by
  cherubs' homing shots): the pilot's dodging of homing shots is the next
  thing to fix there.
- **Station XII, run alone (round 139, seeds 300-307, medians in kills a
  second).** Psalter 5.8, Reliquary 5.5, Nails 5.3, Glass 3.6 before and 6.2
  after `SETK.six.glass` 2.1 (was 1.67) and `guard6.glass` 0.45 (was 0.55);
  `low6.glass` 0.8 keeps Station VI about where it was. The round 138 numbers
  for the other sets came from parallel runs: rerun them alone before tuning.
- **Aspersion (round 139):** a burst of holy water (a `still` nova, 80 px, 34
  damage) on top of the heal and pool. A version that pulled foes in made the
  Font slower (it dragged packs onto a ranged hero, who dashed away from his
  own pools). Same-load A/B at Station VI: 90 s (old) against 83 s.
- **Where kills come from (round 138, `killBy`/`dmgBy` in autobench, Station
  VI).** The Reckoning decides most of the gap between sets: the Choir's Rain
  of Reckoning gets 549-579 of about 620 kills; the Confessor's bolts deal about
  800k (bound foes take more); the Font's Great Font and the Stride's
  Pilgrimage of Fire barely registered, because the pilot kept foes outside the
  Font's following pool and never dashed during the Pilgrimage. The pilot now
  does both: Font 83-87 s -> 77, Stride 102-110 -> 85 (seeds 100-103). Aspersion
  (Font) is mostly a heal (1-9 kills a run). Bolts fired during a Reckoning count
  as `bolt`, so the Hundredfold and the Glass Martyr's Reckoning do not show yet
  (tag them with their rite to see them).
- **Station XII, all 15 sets through the pilot (round 138, seeds 200-203, 180 s,
  kills a second; few runs clear in time).** Saint: Choir 7.1, Confessor 6.7,
  Font 5.5, Stride 5.5, Nails 4.7 (3.2-6.7 across runs). Vesper: Nightblade 7.1,
  Bloodletter 6.3, Dusk Walker 6.0, Viper's Fang 5.4, Veil 5.2. Anchoress: Thorn
  5.5, Psalter 5.4, Lantern 5.3, Glass 4.9, Reliquary 4.6. One Glass run died
  at 25 s (pools burst faster than the bench's 30% refill). Single runs swing
  2x at XII, so nothing was tuned; run 8 seeds before tuning from these. The
  bench's cap is real time, so a loaded machine gives fewer game seconds:
  compare kills a second, not seconds, at XII.
- **All 15 sets through the pilot (round 137, Station VI, seeds 100-103, 4
  runs each, seconds to clear).** Saint: Confessor 58 (65 on a rerun), Choir
  65, Nails 73, Font 83-87, Stride 102-110. Vesper: Nightblade 50 (60 after
  `low6.iron` 0.8), Viper's Fang 60, Bloodletter 66, Veil 68, Dusk Walker 72.
  Anchoress: Lantern 66, Thorn 72, Reliquary 73, Psalter 77, Glass 85 (66
  after `low6.glass` 1, was 0.7). Noise on fixed seeds is about 10% (the
  Confessor 58 then 65). Open: the Stride and the Font. Neither moved with
  more low-Station damage (Stride ×1.3, Font 1.45 tried and taken back), and a
  pilot that dashed to renew the Stride's window was no faster and lost more
  health (taken back). Next guess: their rites (Stride: Ember Step, Martyr's
  Ward, the Pilgrim's Reckoning; Font: Holy Water, Baptism, the Great Font):
  count each rite's kills, or try the sets on the starter rites.
- **The Psalter and pools (round 137).** Its set bonus is about rite casts
  (every shard fires on a cast), not pools, so the Font's pool problem does not
  apply; the pilot already casts every rite as soon as it is ready.
- **The Drowned Font and the pilot (round 136).** Why the pilot was slow with
  it: the Font hurts foes standing in its pools, and while fighting only about
  3 foes stood in its 8-9 pools at a time (kills a second while engaged 7.5-8.5
  against the Choir's 13-18). setbal's bot stands still, so foes walk into its
  pools, and at Station VI every set is at the crowd's ceiling there (Font 22,
  Nails 20, Choir 18 kills a second): setbal cannot see this. Shipped:
  `SETK.low6.font` 1.3 (was 0.78) and the pilot holds ground in its own pool
  with Font 4+ (`autoFontPool`). Pilot, Station VI, seeds 100-107 (`SEED=`):
  Font 99 s before (seeds 100-103), 88 after; Nails 84, Choir about 60 on the
  same seeds. Real players move like the pilot, so trust it over setbal for
  pool sets at low Stations.
- **Pilot spread (round 136).** `autobench.cjs SEED=n` puts trial k on map
  seed n + k. The map is most of the spread: seed 105 cleared in 55-62 s and
  107 in 103-118 s for every set. Compare sets on the same seeds, in pairs.
- **Pilot, 5 runs each (round 135, Station VI; seconds to clear and kills a
  second).** Before the nudges: Choir 49 / 12.8, Viper's Fang 66 / 9.5, Glass
  90 / 6.8, Stride 92 / 6.7, Nails 100 / 4.0 (70-119, with `low6.nails` 1.2),
  Font 103 / 5.6. Shipped `SETK.low6` choir 0.68 (was 0.75), font 0.78 (was
  0.7), nails 1.3 (was 1.4, briefly 1.2); after: Choir 56 / 11.7, Nails 76 /
  8.9, Thorn 86 / 7.4, Font 100 / 6.0. setbal VI with nails 1.2: Nails 15.7,
  Nails 4 + Font 2 15.9.
- **Pilot with each set's own rites (round 134, Station VI, 3 runs; seconds
  to clear and kills a second).** Until round 134 `autobench.cjs SET=` ran
  every set on the starter rites, so earlier pilot numbers (rounds 130-133)
  are off for every set whose rites differ. Saint: Choir 52 / 11.7,
  Confessor 67 / 9.4, Nails 71 / 8.9, Font 94 / 6.2, Stride 95 / 5.8. Vesper:
  Veil 64 / 8.6, Dusk 66 / 9.4, Bloodletter 67 / 9.4, Nightblade 79 / 7.2,
  Viper 93 / 6.7. Anchoress: Lantern 66 / 9.7, Psalter 80 / 7.6, Reliquary 84
  / 7.8, Thorn 91 / 6.7, Glass 93 / 5.3. Nothing tuned from these.
- **Measured in round 133.** Pilot (Anchoress, Station VI, 3 runs) with the
  closer range: Psalter 91 s / 5.0 kills a second (was 106 / 3.5), Glass 110 /
  4.4 (was 112 / 3.9), Lantern 84 / 7.4 (was 77 / 7.7, within noise).
- **Measured in round 132.** Pilot (autobench, Station VI gear and Station,
  3 runs; seconds to clear and kills a second): Vesper Viper's Fang 50 / 11.2,
  Nightblade 63 / 9.3, Dusk Walker 66 / 8.9, Veil 74 / 8.8, Bloodletter 74 /
  9.0; Anchoress Lantern 77 / 7.7, Reliquary 92 / 7.2, Thorn 103 / 5.0,
  Psalter 106 / 3.5, Glass 112 / 3.9 (Psalter and Glass lost almost no
  health: the pilot likely keeps her too far off for them). The Saint's
  (rounds 130-131): Choir 53, Stride 72, Confessor 83, Nails 83, Font 95.
- **Measured in round 131.** `SETK.low6.nails` 1.4: the pilot at Station VI
  clears in 71-95 s (was 100-111), 6.3-7.9 kills a second, level with the
  Confessor; setbal VI Nails 16.3, Nails 4 + Font 2 15.7. Glass 4 + Psalter
  2 on Candlemass after `boss.glass` 2.8: 57 s (3 of 3 killed; was 71).
- **Measured in round 130.** Pilot (autobench, Saint, Station VI gear and
  Station, 3 runs): seconds to clear and kills a second: Choir 53 s / 11.2,
  Stride 72 / 8.4, Confessor 83 / 8.2, Font 95 / 6.6, Nails 107 / 5.6. The
  Stride is strong once it dashes (setbal's bot rarely does), so its
  `SETK.low`/`low6` entries were taken out. setbal at Station IX (half the
  low factor): sets 10.3-14.7, mixes 8.3-11.2 for all three classes; at III
  (crowd-capped): sets 13-22, mixes 10.5-21. Candlemass recheck: Nails 4 +
  Font 2 45 s, Glass 50, Reliquary 4 + Thorn 2 37; Glass 4 + Psalter 2 71
  (nudged).
- **Low Stations and Strata II-III Wardens (round 129).** Station VI (4
  seeds, 20 s) before: 9-22 kills a second. `SETK.low`/`low6`: full at VI
  and below, fading to nothing by XII. After: Saint sets 12-17, mixes
  11-16; Vesper sets 14-17, mixes 14-17; Anchoress sets 14-17.5, mixes
  13-17.5. The Stride stays near 12 (it hits hard after a dash and the
  setbal bot rarely dashes; ×2.5 barely moved it, so it was put back to
  ×1.7). Wardens of Strata II and III (`STRATUM=` in setbal; the
  Tide-Bishop, the Organist, the Ossuarch, the Ash Widow; Station XII, 2
  seeds): averages 36-61 s per build (overall about 46, like Stratum I);
  Nails 4 + Font 2 (91 s on the Organist, one kill in two), Glass 4 +
  Psalter 2 (78 s) and Reliquary 4 + Thorn 2 were the slow ones; after the
  nudges, on the Organist: 56, 46 and 34 s. Round 128's last three nudges
  rechecked on Candlemass and Our Lady: Choir 4 + Stride 2 about 50 s,
  Viper's Fang 42-54, the Shattered Reliquary 41-49.
- **Wardens across Stratum I (round 128).** setbal WARDEN= for Mother
  Candlemass, the Hollow Cardinal, the Charnel King and Our Lady of Nails
  (Station XII, 2 seeds, 120 s cap; every try killed it), on top of round
  127's Bellwright. Before tuning, averages over the four ran 36-75 s (the
  Saint's Confessor 4 + Nails 2 at 75, the Anchoress's Reliquary 4 + Thorn 2
  and Thorn 4 + Lantern 2 at 64). `SETK.boss6` now replaces `SETK.boss` at
  six pieces, so mixes and full sets tune apart: boss font 3.3 (six 6.5),
  confessor 5 (six 3.4), choir 2.3 (six 1.6), stride 1.1, iron 2.05 (six
  1.7), alms 3.4 (six 4.2), lantern 1.8, psalter 1.65 (six 1.3), thorn 1.55
  (six 1.05), reliquary 1.35 (six 1.2). Rechecked on Candlemass and Our
  Lady (2 seeds): every changed build 38-63 s (Choir 4 + Stride 2 the slow
  end, nudged after). Station VI (4 seeds): sets 12-22, mixes 9-15 for all
  three classes (the crowd caps near 20).
- **Balance across the board (round 127).** Station XII, 4 seeds, 20 s,
  kills a second: Saint sets 6.8-8.0, mixes 5.9-7.3 (Stride 4 + Confessor 2
  6.9 after `fourBy.stride` 140); Vesper sets 6.6-7.9, mixes 6.1-6.9;
  Anchoress sets 6.7-7.6, mixes 6.1-7.1 (Reliquary 4 + Thorn 2 after
  `fourBy.reliquary` 270). The Veiled Lantern was 11.2: its six-piece death
  burst handed the whole burn on to 8 foes, so the fire ran through the
  crowd; now `SETK.lampHop` 0.35 to at most 5 foes and `lampK6` 80 (7.7).
  Psalter `psalK6` 2.4 (was 3); Saint Font `six` 1.7 (was 1.5); `fourBy`
  font 450, alms 140, road 230, bell 230, thorn 160. Wardens (the
  Bellwright, Station XII, 3 seeds, every try killed it) after the new
  `SETK.boss` (font 5.5, alms 3.4, bell 3.4, gaol 3.2, confessor 3.2,
  nails 2, stride 1.35, choir 1.6, glass 2, lantern 1.6, psalter 1.4,
  thorn 1.15): Saint 36-60 s (Font 4 + Choir 2 27), Vesper 32-47, Anchoress
  38-56 (they were 12-86). **Vesper defence:** `MELEE.guard` 0.75 (was
  0.9) and `MELEE.hpK` 1.15; autobench (Nightblade gear, Station XII, 4 x
  120 s) health lost 0.5-1.6 max health a run (was 2.2-2.6); the Saint
  2.4-6.4 and the Anchoress 0.7-3.9 in the same test.
- **Measured in round 126.** Vesper Station VI: sets 12.3-18.9, mixes
  13.3-17.8 kills a second (the others' range there; the crowd caps near
  20). Vesper Warden (the Bellwright, Station XII, 3 seeds, 120 s cap; every
  try killed it): the Nightblade took 11.9 s, so `SETK.boss.iron` 4.6 -> 1.7
  (now 32 s); the Dusk Walker took 69 s, so `SETK.boss.road` 1.6 is new (now
  45 s); Viper 40, Bloodletter 26, Veil 29; mixes 27-51. The 15 round 124
  Hallowed pieces, one at a time on each class's base set (Station XII, 4
  seeds, `ALTAR=` in setbal): all inside the noise except the Ricochet
  Arbalest (+34% alone over 8 seeds), whose bounce now deals half damage
  (+12%). Defensive ones barely show in crowd damage taken (the Still Cloak
  about -24% for the Saint).
- **Vesper balance (round 125, Station XII, 4 seeds, 20 s).** Shipped: storm
  hits `VDAG.k` 0.1 (was 0.14), `fourBy` iron 150, road 190, alms 170, bell
  180, gaol 35 (were 300, 300, 320, 330, 140), `SETK.six.alms` 1.05 (was
  1.25), `fetK6` 10 (was 35), the Bloodletter's vein burst x`SETK.veinK` 2
  in 50 px (was x3 in 60). Result: sets 6.5-8.2 (Nightblade 7.6, Dusk 6.5,
  Viper 8.2, Bloodletter 8.2, Veil 7.5), mixes 5.6-6.8, no gear 2.45 (was
  3.06; the Saint's is 0.53). Saint for reference on the same machine:
  6.8-8.6. He still takes about half the damage the Saint does. Not
  remeasured: Station VI, Warden times (the mixes' four-piece cut makes
  them slower against Wardens), the 15 round 124 Hallowed pieces.
  Lesson: `fourOf` counts only at 4-5 pieces; at six it is `SETK.four6`
  (+25%), so raising `SETK.six` to make up for a `fourBy` cut is a pure buff.
- **The Vesper (rounds 118-124).** Still open: Steel Chime uses the old
  stun rings; Rubric and Codex art for his rites; his class pets' battle
  cues; Warden photos with his new poses. The 15 new Hallowed pieces were
  checked one by one in `round124.cjs` but not balanced; zealCrit, dashCrit,
  ricochet and the Pulsing Heart are the ones to watch. Ask the owner how
  his speed, reach and lunge feel on the phone.
- **Parked by the owner (round 116, "come back to those later").** Suggestions
  they did not pick yet: a short label or hold tip under the two auto icons;
  a size setting (small, normal, large) for the right-hand button cluster;
  skipping the death summary too, with a toast of what was lost; drawing
  health orbs in when the pilot is under half health; Sister Odile's "Back
  again" moved to when the player talks to her after a death.
- **Premium skins (rounds 117 and 123).** Not done: bolt shapes per skin,
  busts for the Vesper and the Anchoress in a skin, skinned rite and
  Reckoning effects (they still use the set's colours), a showcase on the
  character select or a close-up of the weapon in the shop. The owner's references have larger ground discs and
  orbiting attendants; ours is a small ring aura. Prices (1,500) are a
  guess; packs are still free.
- **Auto play (rounds 108-116).** Measured with `autobench.cjs` (six
  pieces of one set and its arms at Station XII gear, Saint level 60, no
  passives, talents, enchants or pets, `NOREFILL=1`, so it can die):
  - Station X, 150 s: Saint (Nails) 4 of 4 survived, 531-746 kills;
    Mendicant (Iron) 4 of 4, 610-802; Anchoress (Reliquary) 4 of 4,
    796-963, every run finishing the descent.
  - Strata II and III (3 runs a class): all 18 survived, 627-958 kills.
  - On the gear's own Station (XII) the Saint died in 3 of 4 runs (round
    110, before the corner and travel-dash changes; not remeasured).
  - What hurts it most: homing shots (cherubs), acolyte shots, pools.
  - Ask the owner how the 75% / 50% cuts feel, and whether run XP (levels
    within a run) should be cut too: only Saint XP is.
  - Ideas: a retreat when low (it ignores orbs on purpose), warning more
    clearly on the Descent panel, measuring the Warden fights per class.
- **Wounds page (round 109).** Ask the owner whether 8 ranks is the right
  price there.
- **Warden times per set (rounds 106-107).** Remeasured in round 107 after
  the `SETK.boss` nudge (the Bellwright, Station XII, 3 seeds, 120 s cap):
  every six-piece set killed it every time. Seconds: Saint nails 53, stride
  48, font 53, confessor 52, choir 64; Mendicant iron 43, road 60, alms 68,
  gaol 38, bell 51; Anchoress reliquary 41, glass 68, thorn 45, psalter 41,
  lantern 66. Left as is (38 to 68 s). Not measured: the other Wardens and
  the 4+2 mixes (which have no Warden bonus).
- **Station VI spread (round 106):** 8.3 (the Gaol) to 20.5 (the Font)
  kills a second. XII is even; if VI should be even too it needs a
  Station-scaled term, not new set numbers.
- **Measured in round 105 (Station XII, 4 seeds, about 15% noise).** A
  20-point Calling: Saint x1.17, Mendicant x1.14, Anchoress x1.01. Both
  class enchants at tier II: Saint x1.01, Mendicant x1.20, Anchoress
  x1.07. Nothing tuned. Pets are not measured yet.
- **Rubrics (round 99).** Every rite's damage now carries its rite (a probe
  that logged untagged hits while each rite of all three classes was cast
  in a crowd came back empty). Drops: about 0.28 a run at Station VI and
  0.33 at XII (one per 3 runs: the Warden's 20%, plus elites and rares); a
  tier III of one chosen kind for one rite is about 550 runs. Left as is
  (the owner wants them rare); ask whether that feels right.
- **Hold tips (rounds 99-100).** Used on REFORGE stat rows (with a hint),
  level-up cards and Rubric picker rows. The Canonry needs none (a tap opens
  the card). Other candidates: passive picker rows, the altar's sockets.
- **Executions are gone (rounds 100-101).** Sound, recipe and dagger art
  removed; the talent EXECUTIONER (`execute`, bonus damage to foes below
  35%) stays, as it never needed the execute.
- **Set balance (rounds 101 and 104).** Six pieces: every set at about
  6.1-7.7 kills a second at Station XII. 4+2 mixes: 5.4-7.2 (round 104;
  were 3.2-8.2). Mixes answer to damage weakly (kills grow with about the
  0.35-0.7 power of damage), so their `fourBy` numbers are large (Font
  +550%, Psalter +450%). Damage taken still differs about 3x between
  builds at six pieces; at four pieces `SETK.guard4` (round 105) brought
  the mixes to 705-1398 a second (was 686-2283). At Station VI the crowd
  caps kills.
- **Mythic Wounds.** All three classes are measured with full sets
  (rounds 82-84). At Station XII the Mendicant's and Anchoress's sit at
  about x1.3-1.6; the Saint's at x1.1-1.3 (round 84), and so does the shared
  Halo on him (x1.12 against the Mendicant's x1.32), so the gap is the
  Saint's sets being nearer the kill ceiling, not his own two mythics.
  Nothing was changed for him. Those Saint runs shared the machine with
  other tests: rerun alone before tuning from them.
- **Wound follow-ups.** The held strip on the pause screen too; ask the owner how the sacrifice sound
  and the 1.5x reroll step feel.
- **Set balance, where it stands.** Mendicant (round 74, 3 seeds): Alms 12.0
  and Gaol 10.2 at VI, Bell 13.8 at VI and 5.2 at XII; the Beggar King's
  Iron is his lowest deep (4.9 at XII). Anchoress (round 76, 4 seeds):
  reliquary 17.7 / 7.5, glass 18.1 / 6.1, psalter 15.0 / 5.8, thorn 13.1 /
  6.9 (after round 77's wider ring), lantern about 6.8 at XII (VI / XII).
- **More art.** Set looks have busts for the Saint only
  (`portrait_<set>`); the class busts show only on the pause panel. The
  non-rite HUD buttons could get the relief look too.
- **Sounds.** The owner said the sounds are good (round 84), so the
  round 77 attack sounds, the chime and the sacrifice need no change. The
  round 31 Ossuary sounds were not asked about separately.
- **Codex follow-ups.** Bigger tiles on tall phones (the
  grid leaves room below it); monster cards could list attacks.
- **Whole-game review leftovers (round 74).** A longer hero dash (3
  frames), a hint card in the bag's empty right third on wide phones, the
  Descent panel's tight rows. A brow gem for the Shattered Reliquary was
  tried and dropped (it vanishes on the 2x2 grid).
- **Set polish.** Some 6-piece texts run to three lines on small cards
  (the Wanderer's Road); the new sets' Penitent Cells reuse old monster
  mixes; the Iron and Thorn crowns have no halo. One Hallowed piece per
  new set that bends its mechanic.
- **Affix tuning.** Watch how fast Reliquary Tears come (`TEAR`) and the
  Graven drop rate (`GRAVEN_DROP`) in play.
0. **Town from the owner's own layout.** If the owner sends a `VAEL1:` code
   from the designer, build `makeTown` from it (keep buildings as props with
   base footprints and run `HS.townOverlaps()`).
1. **Town polish.** Round 47 redid the hedges and flower beds; the
   bushes and oaks could get the same 3/4 tilt, and the square's empty
   cobbles south of the fountain could take a market cart or two.
2. **Talent follow-ups (round 87).** Ask the owner how the webs feel: the
   column thresholds (`TAL_NEED`), whether a full chain should be needed
   for a legendary talent, and the legendary numbers (set by eye). The Cull
   and Sanctuary measured inside the noise in a crowd (round 89); Sanctuary
   takes about 14% off Warden damage (round 90). Nine icons were redrawn in
   round 90; ask the owner if any others read poorly on the phone.
2. **Rites panel.** The 35-40 gap is the last long one (Iron Brand 35, the
   Great Penance 40). (The Saint-level toast names the next rite since round 74.)
3. **Round 42 follow-ups.** Ask the owner how the talent numbers and the
   level curve feel (`lvNeed`, `TALENT_TREES`) and whether rite levels
   (`RITE_LV`) open too slowly for the Font and Confessor sets.
4. **Tune enchants and reforge odds from play.** Enchant strengths are set
   by eye (`enchKill`, `passK`, `damagePlayer`); try them at Stations X to
   XV and in the Training Yard.
5. **Tune Stratum III from play.** Round 32 gave both Wardens a fifth
   attack; ask the owner how the fights at Stations VII to XV feel.
6. **Balance, what is left (round 57 data, both heroes, 4 seeds).**
   Station XII full sets now 6.6-9.1 kills a second (Saint: Stride 8.7,
   Confessor 8.8, Nails 6.8, Choir 6.7, Font 6.6). Station VI full sets
   11.6-22 (the Saint's Choir about 20-22 and Font 19 are the top; the
   Mendicant's 11.6-19). Weakest mixes: Font 4 + Confessor 2 (4.7 at XII,
   7.8 for the Mendicant at VI) and Choir 4 + Stride 2 deep (5.3-6.1).
   Why sets differ deep: flat multipliers (Stride x7 after a dash, the
   Confessor on bound foes, now the Choir in Reckoning) pay off where foes
   are tough; shares of health barely help. Runs move about 20% between
   tries: use 4 seeds.
7. **Warden blows.** Round 49 caps one Warden blow at 40% of health
   (`WARDEN_BLOW`); `balance.cjs` now shows 2.5 blows to die from Station XI
   on. Ask whether the deep Stations still feel hard enough.
8. **More ambience.** The Undercroft's draught could carry a few leaves or
   ash flakes. (Foes wading in the Nave ripple since round 74.)
9. **The pool's crowd.** Let the crowd at the Scrying Pool cheer or jeer
   when a wager settles in Vael, and show past wagers (won and lost).
10. **A fourth class.** Done for three (round 71 added the Anchoress). A
   new class needs: `HEROES` (game and `base.mjs`), a model file, 18 rites
   with glyphs, Wounds, `RITE_MORE`/`TWIST`/`RITE_LV`, five sets and a
   starter (see "Sets per class" in `CLAUDE.md`), Hallowed pieces with
   icons, `heroText` lines and a create-screen card.
11. **Art pass on small icons.** Review every sheet with `CHUNKY=2`: the
   Chrism vial on the ground, weed mats.
12. **Tune from play.** Wager odds (`WAGER_MARKS`, `wagerOdds`), the
   vow's doubling, `balance.cjs`, `perf.cjs`.
14. **Animation follow-ups (rounds 60-63).** Sprite-sheet effects for the
   biggest moments (a Reckoning cast, a Warden's fall) drawn in `vfx.mjs`;
   hand-sculpted wind-up poses for the Wardens in place of `rear()`'s lean;
   per-rite unique hit sparks and cast sounds (nails, water, chains); a LOW effects check on
   an older phone.
13. **Feature ideas (round 57).** (a) Relic Hunts: a weekly chase for one
   named Hallowed piece, with clues on the Bounty Board and a marked room in
   a random descent. (b) Pilgrim companions: hire a townsfolk acolyte who
   follows you down and casts one weak rite; levels with use. (c) A Station
   leaderboard and a daily seeded descent (same map and omens for everyone,
   scored by time and Toll). (d) Cathedral rebuilding: spend gold and
   Emberstones to restore parts of Vael (a bell tower, a scriptorium), each
   unlocking a small perk or vendor. (e) Warden trophies: done in round 84 as
   a Codex section and a button on the Vigil Roll; a hall to walk into is
   still open.
   (f) Done in round 84 (the Codex). (g) Weekly mutators on the Vigil (fast foes, double
   elites, no dashing) with their own leaderboard.

## History by round

- **Round 280 (build 280), the five suggestions of the report of build 279 and three wishes of the owner:** new files `gearset.mjs`, `gearlooks.mjs`, `gearlooks2.mjs`, `underroom.mjs`, test `round280.cjs`. Found on the way: the golden shaft at a Warden's fall covered the body; its loot and the portal lay over it; the region's cache kept its button once it was empty (one line of text, a hundred times over in Auto Play); the Quiet Acre's note explained a camp that is not there and its count stood over the name at the end; two lodgers and a doll had two dots for eyes; the message of the first quest lay over the Saint's head.
- **Round 279 (build 279), the five suggestions of the report of build 278:** new files `mood.mjs`, `abovedie.mjs`, test `round279.cjs`. (1) Skins: `acting` wraps each class's animations so that `mood(F, t)` tells a skin what the body is doing; wings beat and spread in a blow, suns flare at a cast, swords scatter at a hit, everything goes out or lies down at a death. Looked at as strips of every class; two lit moons side by side (the Unmade with its door open) and the void's squares staying lit at a death were mended.
  (2) The House: refectory, dormitory and gallery are gone up there; `supperroom`, `bedroom` and `pictureroom` took their place (sheet `hroom`, pictures hang in `frames` bays). The four common foes have six death frames of their own and lie for a while (`OWN_END`), the three larger ones three. (3) Vael: until now a lit window lit nothing but itself. Its light lies on the street with the bars and the shadow of whoever passes behind it; lamplight shows moths, snow, rain or ash; every second walker has a lantern; breath in the snow.
  (4) Codex: pictures come from the game's own sheets, so nothing was old there but the lore pages: ten of them still showed the small pieces from before round 219, and things that hang on moving parts (the gibbet's cage, the abbey's bells, nets) were missing altogether. Landmarks have a plate on their card now. Three foes of the House showed an empty corner in their small cell. "might be" was written "Might be", as if it were the stat. (5) Sounds: 15 new ones, built from the libraries and from nothing (`world.py`, `above.py`), levelled through 350 Hz. Regions shared one list of five far-off sounds before; now each has seven, and those that belong to a landmark come from its direction.
- **Round 278 (build 278), the House Above, five additions of my own choice at the owner's wish:** new files `houseroom.mjs`, `abovemore.mjs`, test `round278.cjs`. (1) Rooms: linen, coats, clocks, stairs, baths (`USES[6]`). (2) Foes: the Errand (common, throws what it carries), What Was Played (rare, a harp), the Perambulator (elite). (3) Hours (`HOUSE_HOURS`): striking (foes stand still, then hurry), washing (sheets hold whoever they fall on), dinner (covered dishes: health, or somebody), asleep (everything is drawn along); overlay light a hour. (4) Keepsakes (`KEEPS`). (5) `HUB_BACK`, the footman, the last arms by the loom.
  Found on the way: `seeIn` in `enterUnderfloor` had stood inside a comment since round 277 (the view did not open there); the hurry after the clocks went on into the next flight; a coloured rim floods every gap in a figure; cupboards side by side look back at you (two knobs each), so none stand in the linen room. `still.cjs` now knows the shrines of round 276. **Build 277 went live with a fault:** `crLand` had been taken out with a block round it, so a body that falls into a heap (common foes of the bone family raised to a rare or elite) stopped halfway; the run had said `bad 15` in two jobs and the log was not searched again once it had ended. Search the whole finished log before pushing to `master`. `swallow.mjs` finds such a call now. The ship run of 277 lost its last two jobs because `ship.sh` was edited while it ran; they were run alone.
- **Round 277 (build 277), "All" (the five polish items offered after build 276):** new files `ends.mjs`, `ways.mjs`, test `round277.cjs`. Found on the way: only the ring over a pet's head nodded and cut through the head; a worn halo vanished on all eleven premium skins, also one earned from a Warden; whole pictures of wings and wheels over each other in a dash were noise; the Bloodsmith's sword lay across the pet; in the bag a tall skin stood over the page tabs; and four things on the skins looked like faces or eyes (the Void's shards and censer, Demonic's closed horns, the Unmade's moon behind the Bloodsmith's furnace door, the Bloodsmith's barred visor).
- **Round 276 (build 276), "All of them" (the ten things offered after build 275):** new files `hroom.mjs`, `fellow.mjs`, `trove.mjs`, `premium3.mjs`, `portals3.mjs`, test `round276.cjs`. Found on the way: an elite without a seam angle broke every attack's numbers (`e.sgA`), two of the Lantern Shade's pictures read as an eye and a face (redrawn), candles round a used shrine went on burning, Auto Play threw an error every frame in a flight because it did not know the new rooms (`AUTO_RARE` needs a step for each), words of a tall speaker hung over the edge of the screen, and the reliquary's place check compared with a picture that had no anchor of its own (a comparison with nothing is always false, so it let everything through). Drawing costs the same as before (`speed.cjs`). The full run found that the larger chest pushed a region's daily cache onto a landmark's LOOK button (mended in `makeRegion`) and that the Reliquary could hide a prisoner's button (`relicClear` moves it once everybody stands; `run.relicAt` keeps the place for a resumed run).
- **Round 275 (build 275), the owner's wish ("more intense visually", "you can't just run to a corner or a different room", "beautiful attack spells" for the new Wardens):** the block "the Wardens' attacks, in full", `wardHunt`, `houseSpell`; `round275.cjs`. Measured: fights last as long as before (15 to 23 s at IV and X in a set, 44 to 62 s in the House with the best build) and cost about the same health; drawing an attack costs 1 to 2 times a quiet room. The corner strike finds its way out by itself; where there is none (a dead end) the Warden comes. One new sound (`tick`, the Housekeeper's clock).
- **Round 274 (build 274), the owner's report and wish:** `steps.mjs` (stairs, hole, newel, tread), `ascend`, `stairLean`, `drawWayUp`, the films' stairs in the same wood. `SHOUTS` in `textCut` finds capitals left in a cased line; it found the tracker's two lines and the Calling's AT RANK 1. The new test part `stairs` found that HALF OF YOU began only at the first level-up and stayed on in the Underfloor, and that the stairs stood still in play (`MOVES` goes by the picture's name). Then the owner wrote that the lamp could not be set on Osanne's chair (WHAT OSANNE LEFT): it had been set, but nothing showed it. Now a lamp burns on a chair of its own, with a bar and a counting quest line; an elite's curses no longer end in a loose comma. (Their half health was a piece of their own gear, not the flight.)
- **Round 273 (build 273), the owner's wish, second half:** the Underfloor and the House Above. Built in this order: the figures (`above.mjs`, `joist.mjs`; the owner sent back the first Usher, whose arms bent the wrong way, so `palm.mjs` draws hands with every finger and sleeves with an elbow), seven foes, three Wardens in three phases with entrances, acts, last stands and deaths, ten flights (`goAbove`), eight things to have taken away for more pay, the hub and its four people, 18 quests, the last arms (ten lines nothing else has, one joint power a class), pages for flights and loom, three pieces of music and 20 sounds, two films, Codex, guide, dev tab HOUSE, hints in the older story. Checked: every quest from offer to pay, the chair, Nobody's walk and a reload in between (it was a dead end: mended), a flight resumed, a first visit without anything loaded, every attack for its numbers and sound, blows in gear at 12 to 58% of the need (all to be seen 0.6 s or more; shots and chains of two elites closer).
- **Round 272 (build 272, never published alone), first half:** chapter films and scenes (`chapterEnd`), quest experience (`QXP`), seams (`SEAM`), events with elites, grand portals and skins (`portals2.mjs`, `premium2.mjs`), the way home as the worn portal, portraits of the prisoners, the star over a door, the dev FILMS tab.
- **Round 271 (build 271):** (1), (2) Foes photographed in rows on their own ground in Strata III to V and all seven regions with their seasons (`round271.cjs foes`): rares and elites are clear by their rims; Bog Hound, Risen, Silt Wretch, Nave Eel, Lost Saint and the Tied were redrawn lighter or in another colour; the Waystone's two dots (they read as eyes) are a stair of light. (3) Loot (`round271.cjs loot`): glows were so strong that gems, cards and vials were white: a third of it now where they cross the thing; the health orb a drop with a white cross, the Toll orb a bell (it was a yellow square); what lands behind a prop hops out. (4) Deaths: the light fell beside the body, the censer hung in the air, the card covered the body at once and all classes had one sound; all mended. Wardens' ends were fine themselves, but loot, messages and slips lay over them: held until the body rests, and the Waystone takes along what is still on the floor (some could be lost before). `round158.cjs` works again (since round 257 its blow no longer killed) and lists the sounds. (5) Buttons: see `CLAUDE.md`. All suites clean.
- **Round 270 (build 270):** (1) Sounds: 29 new recipes (74 takes) in `far.pack`; all fourteen Wardens heard in a fight; warnings in a crowd stay 6 dB or less under the noise. (2) Odo carries half the stocks, Merrin a sheaf of tapers, Tamsin two grave markers, Corvin a pack with bolts, Bera a boathook and a float; the Leechwife's two embers read as eyes and are one line now. (3) Map marks redrawn: shrine, start, seam, letter, the three prisoners, hood, landmark, lost place; guide pictures: blighted, shackling, sentencing, orb, sleep, coin, horde, omen, jar, mortar. (4) Crowds of Strata III to V photographed: III was fine, the Husk (grey on grey), the Picker (brown on brown) and the Red Wasp were not.
- **Round 269 (build 269):** (1) Seconds a Warden with no set at XII: Saint 88, Anchoress 108 before, 101 after (`setFoeK`: exponent 0.6 for her). (2) Icons: all sheets gone through at 24 to 40 px; the mirroring made two gleams of one (`mir` mends that for all), the Anchoress's 36 shard cases had brows, three pieces of the Tallyman's had teeth, the Scrying Pool's badge was an eye. (3) Of 270 kinds of attack, pulls, beams, sweeps, rolling rings, cones, blinks, summons and burrows had only the common cast or nothing: eleven new sounds; foes' shots are 3 dB louder in a crowd (drowned warnings 36% to 28%, `round227.cjs` crowd passes). (4) Finished builds at X, XIII, XV, XVII, XIX: Saint 21, 30, 39, 39, 48 s (before 18, 18, 18, 17, 23). (5) Nine of Vael's people redrawn (`BACK`, `TOP`), quest marks hang clear of heads.
- **Round 268 (build 268):** (1) No set, eight maps, kills a second at XII and XX: Saint 4.0 and 1.9, Vesper 4.5 and 2.4, Anchoress 3.0 and 1.8, Bloodsmith 4.9 and 3.2, Ossuarist 3.8 and 2.3; the earlier worry came from too few maps. The Anchoress without a set is slowest against Wardens (about 200 s at XII, others 100 to 125). (2) Region people: `roadfolk.mjs`. (3) Level-up cards: even lines, `S.tight`, four new pictures (Crescent of Grace, Cutpurse's Luck, the split heart, Eye of Heaven). (4) Ten new sounds in `rites.py`, `RITE_SND`. (5) `LATE`: finished builds took 26 to 34 s a Warden at XXX and never came near death; now 40 to 60 s with great blows of 13 to 22%; matched sets 60 to 100 s; the First Tree has 2200 health (2700).
- **Round 267 (build 267):** (1) Drowned Font and Last Ember deep down (`docs/SETS.md`), enchants that suit them (`docs/BUILDS.md`). (2) Pets: `CLOTH`, `LIVE`, a floating ring, new Glass Moth, Rose Moth, Votive Wisp and Stone Cherub; they stand clear of their owner. (3) Reckonings and orchard rites filmed again; the figure keeps its colours. (4) Pools, waves, circles, lightning, wards and aim marks redrawn in hard pixels; foes' marks and Warden attacks looked at beside them and kept. (5) Shop, stall and character pages at 667x375: thousands always with a comma, blades, shards and bones named as such.
- **Round 266 (build 266):** (1) Eight looks for the portal home (`portals.mjs`, the shop's PORTALS tab): a fallen moon, open stitches, a blown window, a burnt page, a standing coffin, a ring of rooks, a standing tide, twin trees; each comes up, stands and leads back in its own way, with its own light, sparks and sounds.
  (2) Set looks of all five classes got a part of their own (`setlooks.mjs`), earned robes a woven pattern, the 22 halos were drawn one by one (`halos.mjs`; they had been one ring in 22 colours) and now sit right over every crown and hood. (3) Premium skins were looked at on every stratum's and region's ground: Dread and Demonic got a lit edge. (4) Dash trails are figures in one colour, spaced out.
  (5) First and second rites filmed in a crowd of 34 at 667x375: seventeen that drowned got a hard shape at the cast, and the Saint shows through whoever stands in front. (6) Runner-up builds compared: thirteen sets that fell behind from Station XX on were lifted (`SETK.late6`; table in `docs/BUILDS.md`).
- **Round 265 (build 265):** (1) Premium skins: `tools/models/premium.mjs` draws each of the seven on all three body kinds, with an outline of its own (wings, sun, floating swords, thorns), weapons, busts, a mark on the ground, motes and pale pictures behind a dash; the shop shows them at the largest whole scale that fits.
  (2) Best builds searched again (`HPK=40 bestplay.cjs`): Saint 16 to 24 kills a second, Vesper 19.5 to 24, Bloodsmith 12.5 (with near deaths) to 20, Ossuarist 20 to 22; Anchoress 22 as before. Details in `docs/BUILDS.md`.
  (3) Iron Carapace bursts as it closes too (six pieces of the Anvil): strangers in its place now reach 0.79 to 1.10 of it (`own.cjs`), the set stays level (8.4 at XII, 8.7 at XX).
  (4) Unfair moments, all Strata, Saint walking and in weak gear (`sudden.cjs`, new list `quick`): wisps struck within 0.45 s of blinking, chains between CHAINED foes came up across the Saint, aimed shots left from a new place. All three mended; the Doorkeeper's ring was fair (1.4 s to be seen).
  (5) All 30 Reckonings filmed in a crowd of 34 at 667x375: eleven could not be told from none after the cast; they have a ring now (`ULT_BAND`).
  (6) Music against blows, live and through 350 Hz: it lay 11 to 20 dB under them, because every blow taken and every cry pushed it down again before it was back; now 2 to 11 dB. The pieces themselves are level.
- **Round 264 (build 264):** (0) The owner: hard is right, dying a lot is fine. Only unfair deaths are mended from now on.
  (1) Chapter 10 in weak gear (11 of 40 runs died): `sudden.cjs` can play a chapter now (`CH=`, `UNDER=`). No blow took over 18%, none came without warning, no bursts: hard, not unfair. One thing mended: a blinking Censer Titan's censers hit in the moment it arrived.
  (2) Rites that lay under a crowd or hugged the body: Knife Belt, Iron Carapace, Boiling Stride, Rattlebone Spurs, the Open Box, the Sinew Knot.
  (3) Vael's nine houses are seen cut open in their own street (`homeStreet`), in every season; site marks no longer show inside.
  (4) Every set with every other rite of its class (`own.cjs`, 3 seeds): in 13 sets a stranger beat an own rite by 13 to 60%. Own rites lifted (`RITE_OWN`, `RITE_K` for spurs, carapace, wellspring); left: carapace under the Saws and the Lance (it also guards). In play the sets are where they were, but the Last Confessor (slowest at XX) went from 5.0 to 7.9 kills a second there. Best builds (`ONLYB=1 HPK=40 bestplay.cjs - 200 18`, 8 seeds): Anchoress 21, Vesper 20, Ossuarist 20, Bloodsmith 17, Saint 15: the Saint's is the one to look at next.
  (5) Sound: every take measured through 350 Hz. The crossbow was 6 to 10 dB under the other weapons there; it, the premium shots, tap, deny, close, thunk and pain were built anew (`--swap`). Whole fights of the five classes now lie within 1 dB.
- **Round 263 (build 263):** (1) Speed: calls a frame in the Ossuarist's biggest crowd 3,050 to 2,030; timed stage by stage with a flush no part stands out any more, and a kept minimap picture was tried and dropped (no gain).
  (2) Chapters 6 to 10, all classes. One Station under the need with four set pieces: 34 of 80 runs died before; after thinner first rooms, fewer foes and the softer story blows chapter 6 0 of 35, 7 4 of 35, 8 3 of 30, 9 1 of 30, 10 8 of 35. One level above the need: none of 60.
  (3) Without a set at XII the Saint was the slowest (2.6 kills a second, the others 3.6 to 5.5): now 3.9. Four pieces still give 5.2 to 8.1.
  (4) Gold and finds: every kind of run closed by a real reload (`round263.cjs`); regions, the Vigil, cells, halls and seams used to lose finds or the floor.
  (5) Wardens at 667x375: 4 to 10% of the ground round the Saint was hidden, now mostly 4 to 7%: the map, gold and level bar slide away, the view may look past a map's edge.
  (6) Graphics pass: title, loading screens, bedrock, halo stands' shadows, Ember Relic, Votive Shards, Shard Ward, the Nave Eel, the rat, the Last Sweep, Tarmouth's row in the Codex. All foes, Wardens, people, pets and 32 menus were looked at side by side.
- **Round 262 (build 262):** (1) Stations V to XV, build 260 against 261, five classes, with and without a set, five to eight maps each: health lost and deaths the same within luck; nothing changed. (2) Chapters 1 to 4 in gear of item level 1, played by the pilot 24 to 72 times a class:
  chapters 1 and 2 never killed; in chapter 3 the Tide-Bishop killed the Bloodsmith in 15% and the Anchoress in 13% of the runs, chapter 4 the Anchoress in 10 to 15%. Now 0 to 8% (`earlyStory`, `storyEase`). (3) The Hollow Saint "two minutes long for the Ossuarist" was a measuring mistake (a set name that does not exist, so no set at all): with its
  own set 49 s against the Saint's 41, in starter sets 161 to 197 s for everybody. (4) Drawing calls a frame in a dense crowd, before and after: Anchoress 18,000 to 3,100, Vesper 16,000 to 2,300, Bloodsmith 11,000 to 2,600, Ossuarist 8,000 to 3,200, Saint 4,500 to 2,200 (`pxOpen`); the picture is the same. (5) Dev menu: 209 buttons pressed on a rich
  save; about 30 lost or overwrote something before, none now (`round262.cjs`). Gold of a trip left for another was lost too, also outside the dev menu.
- **Round 261 (build 261):** (1) Foes and walls: about 500 shots a class went into stone in fourteen long descents, and beams and rings hit through it; now attacks need a clear view (`sightClear`, `wallLen`), foes that cannot see the Saint walk round (fliers too). (2) Auto Play: `round261.cjs` plays whole descents and trips and lists every place it stands still; giving up counted walking time (now only time without coming nearer), emptied regions, wind-ups behind walls. The Anchoress's shards asked every foe of the map three times a frame: 14.5 s of computing for 50 s of play, now 5.0. (3) Chapter 5 in weak gear without refills: 13 deaths in 70 runs, now 7 (`STORY_BLOW`). (4) No set at XII on 24 maps: the Anchoress kills as fast as the rest (3.0 a second) but died twice as often, like the Saint; `BARE_GUARD` 0.84 for both brings deaths from 0.5 to 0.26 a map; four pieces of any set are still better in kills and safety. (5) Prisoners, the Leechwife, the quarrelling Saints, chests, shrines and all buttons on 200 maps: only the quarrelling Saints could stand behind a piece (`duoSpot`). (6) The dev BUILD page keeps progress (`bestMerged`, `build261.cjs`). (7) Found by the long Auto Play runs: the Marrow Abbot's spikes and one barrage each of the Ossuarch, the Doorkeeper and the Hollow Saint had no delay, so their circles never struck and stayed; `numbers.cjs` lets every attack loose and finds such things. (8) Foes called up in play could stand inside a rock, out of everybody's reach (the pilot looked for them for minutes); `stepOut`.
- **Round 260 (build 260):** (1) Lady of Nails, Organist, Tide-Bishop and every other Warden with a `spread` or `volley`: the fan is aimed until `aimedBy(e)` and then stands, dashed lines on the floor turn red when it is set;
  later fans of a volley turn after the Saint by at most `FAN_TURN` a second. Lady of Nails against a Vesper without a set at IX: 16 shots taken a fight before, about 5 now. (2) Tide-Bishop: slows 0.9 s, gap 0.5, four
  pools of 4 s; a ring that slows spares the Saint the rest of its peal like one that holds. Ossuarch in chapter 4: 0.1 near deaths a fight or fewer. (3) Charnel King: 0.5 s between two charges, 0.32 s from the set line to the
  charge; 0.8 near deaths a fight before, 0.3 now. Strata III to V at XV: 0 to 0.2, left alone. (4) No set: on four maps the Vesper and the Bloodsmith seemed behind at XII, on ten maps all five classes kill 2.9 to 4.2 a second,
  so `BARE` stays as it was. (5) First 40 seconds of chapters 2 to 5 as the story starts them (own Stratum, map and seed): four deaths in 160 starts, most in chapter 4 under bone gleaners; the rooms beside the start hold a
  third fewer foes and no rare pack, leaps of common foes take turns below Station VI: one death in 160. (6) Regions: `round260.cjs` over 108 maps: Ansel behind a bell frame, a capstan before Jorun, a LOOK behind the
  dead house, all mended; the slip about the Toll no longer shows where there is none.
  (7) Foes no longer leap or swing through walls (`BY_HAND`): a playthrough of chapter 4 had hung for twenty minutes, moths leaping into the stone and Auto Play dodging them.
- **Round 259 (build 259):** (1) Ash Widow: `fights.cjs` has `OWN=1` now (the set's own rites and arms). With it every class takes 30 to 36 s at XV and 40 to 66 s at XXI, the Ossuarch 35 to 47 and 43 to 62. The two minutes of round 258 were the Choir and the Stakes without their rites; nothing was changed. (2) Bloodsmith: nearly all it loses in the first 30 s it pays itself (1.4 times its health; blows take 0.2). With Anvil, Vein and Red Chain its lowest is about half, Cinder lives low on purpose. Without a set it now gets up to 60% more from a swing below 70% health (`SMITH.bareHeal`): time under a quarter 5.4 s to 1.5 s at XVI, 4.1 to 0.1 at X, and 3.5 kills a second at XII instead of 2.4. (3) Bellwright: its plain peal sent three rings without a gap, which nobody beside it could dodge with two dashes; every peal of it and of the Organist leaves one now. Its bells fall a little later. The pilot had never stepped off a slam's mark (six hits a fight): it does now, for elites and Wardens. The Vesper without a set at IX and X: 1.2 near deaths a fight to 0.2; three classes need 60 to 73 s. (4) Chapters 2 to 5: 13 whole playthroughs from the title over five classes (a 14th stood still, see below), nobody died in the first 40 s of a station. Six before the change had nine deaths, all at the Wardens of chapters 3 to 5 (Vesper five, Bloodsmith two); seven after it had two, both the Anchoress's in chapter 4, and none for the Vesper and the Bloodsmith in two runs each. One sudden death was found on the way back: the trip starts at the region's door after a death, and packs beyond 190 px woke at once; they are cleared to 320 px. (5) Houses: `round259.cjs` checks all nine at every stage. In the lodging house four of eight people stood in the middle or behind each other and one could not be reached; they stand by the fire, beside the beds and along the walls now. The glazier's mirrors no longer cover the racks. `first.cjs` writes a `low` line for each place, and no longer pulls the Saint to and fro on the way to a chapter's message (that had looked like a stuck chapter 2).
- **Round 258 (build 258):** (1) How fast sets come: `pay.cjs` has the column "fullest set" now: 2 pieces after Station III, 4 after VI, 6 after IX for every player, thanks to Odile's gifts; drops add about 0.1 piece a descent. What was missing was a sign: Odile has a `!` in Vael while a gift waits. The long test career had never taken a gift; earlier findings about a slow Vesper and deaths from XII on were about characters without a set. `first.cjs` takes them now. (2) Deep Wardens at XV and XXI, five classes: shots of the Ossuarch and the Hollow Saint and the Pruner's lines had cost up to three times the health a fight; now nearly all cost 2 to 4% of the health a second. The Ash Widow was raised (0.5 to 2% before, 1 to 2.5% now). (3) First 40 s of a descent in weak gear at XII to XVIII: only the Bloodsmith died (6 of 30, now 1 of 30): `BARE_GUARD` and a pilot that pays less without a set. In chapter 1 two of five new characters had died within 25 s to an acolyte's shots or a rare pack beside the first room; both keep away from there now (15 starts, no death). (4) `round224.cjs` halls also shows `muster`, `seam` and `under`; `round257.cjs` counts the sixth grave as stratum 6. Under the grave and in the Red Orchard two lamps close together become one; the grave's side walls had been the blue stone of the last place (`isUnder()` asked before the run began); the Muster's bells hang clear of the stairs. (5) The Vesper from IX to XI: slow only without a set; it takes 22% less damage then. Also mended: Auto Play threw an error at the Leechwife inside a Seam.
- **Round 257 (build 257):** (1) `wardenFirm` 0.85 in Stratum II and `WARDEN.least` (at most 10% of its health a second) for every ordinary Warden: with a full set 12 to 25 s at VIII and 17 to 31 s at XII (before 9 to 20 and 10 to 24), with gear of Station XV at VI 15 to 18 s (before 5 to 6); plain gear as before. (2) `deepGuard` Nightblade 0.53, Nails 0.52: about 0.5 deaths a Warden fight in Stratum V (before 1.0 to 1.1).
  (3) Every gem, pane, picture, Rubric, ingredient and a fully loaded piece opened at 667x375 (`cuts.cjs` cards); the bag card turns its page. (4) Every kind of room photographed in all five Strata, both kinds of map: robes across walls, seams over furniture, bare paved clearings (one in ten), grave slabs outside their paving, broken corners of a court, another Saint on a shrine; `round257.cjs` checks it.
  (5) Five new characters played from the title on for 70 to 175 minutes with what they found: Station XI after 80 to 95 minutes, descents of 2 to 5 minutes, first deaths at XII and XIII. Found: foe health stepped by 56% a Station up to VI and by 90% at VII (now 76% a Station from VII to XV, the same at XV), the Lady of Nails took two to three times the health other Wardens take, the Cardinal half again as much, and the Putto's homing tears were the first cause of death from XII on; all three lowered.
  A finished career hardly wears sets: the script puts on one better piece at a time. Careers from XII on are harder than a player's.
- **Round 256 (build 256):** (1) `downGoals`: goals of quests on a descent's map, minimap edge and legend, for every kind of quest, seams, the Leechwife, other Saints and the chapters' dungeons; never for a hidden pack. (2) `wardenFirm`: with a full set, its rites and talents a Warden of Stratum I fell in 6 to 18 s at Station IX, 10 to 18 s at XII and 13 to 36 s at XVI; now 10 to 20 s at VIII, 18 to 31 s at XII and 38 to 57 s at XX.
  Plain gear is as slow as before (one to three minutes from IX on). (3) `SETK.deepGuard`: deaths a Warden fight in Stratum V fell from 1.8 to 1.0 (Nails), 0.8 (Bough) and 0.4 (Glass), from 1.5 to 0.8 (Confessor), 1.8 to 1.1 (Nightblade), 1.3 to 0.5 (Lights), 1.0 to 0.5 (Dice). (4) Service pages at 667x375, normal and large text. (5) All six regions photographed in the four seasons: calm; only season pieces before use spots had to go.
- **Round 255 (build 255):** (1) The owner: "please also add objective markers on the map for quests in the different regions": `regionGoals`, `regionQuests` (map, minimap edge, legend with a tap to pick one, travel map), checked by `round255.cjs` for every quest and chapter step. (2) Warden fights at XX in Strata III to V measured with own rites and talents: only a few sets were slow, those were lifted; the Wardens
  themselves are unchanged. (3) The slowest sets of each class lifted (`docs/SETS.md`). (4) Result screens at 667x375: the Saint level summary lists six rows, the chapter card is as tall as its text, the Muster's last line (what is found only there) had been left out, a Wound card that completes a Suture drew its rank marks over its text. (5) Regions: loose pieces before doors, people and use spots are taken away, Tarmouth's lamps and ropes thinned.
  Seen but left alone: with a full set and all talents a Warden of Stratum I falls in 10 to 20 s at Station XII.
- **Round 254 (build 254):** (1) `own.cjs` played every set with its own rites against every other rite of its class: about 40 own rites were weaker (some by half: Glass Fan, Ember Relic, Carapace, the chains, Holy Water beside the Wave). `RITE_K` and `RITE_OWN` lifted them; the Red Seed was the one stranger cut back, against great foes only (it tripled every bone).
  Five sets were set again in `SETK` (Nightblade, Dusk Walker, Nails, Ember and Chain up in Stratum V, the Anvil down at XX). (2) Relic Swap (`SLING.box`). (3) Auto Play as the Ossuarist: with a real set it dies no more often than the Saint (28 descents at XVI and XX in all Strata, no near death); standing farther off cost kills and saved nothing, so it stays at 92 px.
  The deaths seen before came with the starter set. Looking at the starters showed that the Habit and the Shroud made their wearers weaker (`BARE` ended at four pieces). (4) Regions with gear from III to the best build: elites and world bosses scale; past XXX they stopped growing (a world boss fell in one second). (5) Vael: about 28 things moved or taken away.
  (6) The owner: the dev builds AT MY LEVEL. (7) The owner: "the end summary screen had overflowing text on the right" after the Gaol: WHAT KILLED YOU hung out below its panel when the card beside it was short.
- **Round 253 (build 253), all classes level:** two tables carry the sets down (`SETK.deep6`, `late6`), `DEEP_BLADE` for Wardens from Stratum II, low Stations by `SETK.low6`; the Ossuarist throws every 0.7 s, 170 px far, with three bounces, its ribcage moves on, its Calling talents are stronger
- **Round 253, the best builds' rites:** the owner doubted Relic Swap in the Ossuarist's best build (rightly: 0% of its damage) and asked that rites fit the sets worn. All five builds now use only their sets' rites: the Ossuarist moved to the Loaded Hand (`bonedust`, `bolas`, `deadodds`; the first two raised in `RITE_K`), the Saint to Iron Brand, the Anchoress to Shrapnel and the Hundred Splinters, the Bloodsmith to Falling Sword. The pilot no longer swaps with the box each time.
  Also the owner's own finds: Vael (gate court, the black boxes behind houses, the holes in the East and West Gate, a wagon wheel without spokes), GO on the travel map 6 px wide (now `invButton` reports a button narrower than its label to `HS.textProblems()`), hauling chains that ended in mid air, a hunt's next quest that had to be asked for twice. Regions follow your Sanctity (`landDiff`): with gear of XII at Station VI the pilot lost nothing in the moor before, now about as much as in a descent of its own depth.
  (its saved best build had never learned three of the four); the Vesper's Hamstring 70 to 40% and Killer's Fervour 60 to 35%. Best builds 14 to 18 kills a second (were 7 to 23). Set cards a third shorter, SET BONUSES in the GUIDE. Glows blend with `screen` and thin over the Saint. Four runs with the
  Ossuarist from Station XV to the ending: one death in two of them, none in the other two, Wardens 7 to 63 s. Numbers in `docs/SETS.md` and `docs/BUILDS.md`.
- **Round 252 (build 252), the Ossuarist:** a whole class. A sling throws bones that bounce from foe to foe and off stakes; the last hit leaves slivers (+3% damage each), foes with slivers leave hood-lights,
  Tithe takes the place of Zeal. 19 rites (one of them the Red Orchard's), 24 passives of its own, five sets, a starter and an orchard set with arms and looks, 11 Hallowed pieces, 7 Wounds, 2 mythic ones and one a rite, a Calling, two enchants, two pets
  (Crypt Spider, Jackdaw: any class), premium looks, its own sounds, a pilot, an echo in Those Before You, a Mirror Warden, lines in Vael, a best build. Changed from the document: the name (Stratum III is already the Ossuary Spire), hood-lights and slivers for Vigil-Motes and Splinter-Marks, stakes slow
  instead of blocking, bounces off stakes are free, at most 36 bones in the air. Tests mended on the way: `dev.cjs` pressed the wrong tabs since round 250, `round205` checks all classes' packs and fights, `round229` counts 28 pets.
- **Round 251 (build 251):** (1) First rooms (`calm`). (2) Auto Play in Stratum V: it took crossbow Wounds although rites did the killing (`autoFits`), and twelve sets were slow there (`SETK.deep6`); a descent at XVI took 218 to 326 s for the Choir, now about 170 to 270 s for the three slowest Saint sets. (3) `ROLL_DEEP`. (4) `round251.cjs` both and die: only the swings' direction and the Ossuarch's heap were wrong. (5) Halo and daggers in a dash. (6) NEVER PICK.
- **Round 250 (build 250):** (1) Reward pace: Those Before You, the Muster and Seams changed (`HOME`, `SEAM`); the eight one-place pieces measured with `powers.cjs`. (2) End cards for everything that pays outside a plain descent (`endCard`). (3) Foes that run or charge show it (`runMarks`, sounds `rush`, `charge`). (4) GUIDE: GETTING THERE.
  (5) Auto Play plays rare rooms, strange places, processions, seams, prisoners, the Leechwife, other Saints, pets' cages and nests, the Reliquary, the sixth grave's rooms, chests, shrines and landmarks (`pilot.cjs`); a descent at XII still takes 80 to 160 s. In Stratum V with gear below the Station the Saint sometimes dies in the first seconds, with the older pilot too.
  (6) The owner's bugs: the dev BUILD undo left levels and Strata raised; COMPLETE saw only quests taken on; the Bloodsmith showed two swords facing left (a mirrored cropped frame was drawn from the wrong side, in `spr`, for every figure). Grafts no longer show on the body.
  Halos bought at the stall float above the Bloodsmith's crown (they were hidden behind it).
  (7) The owner asked why a piece with Sanctity 74,581 gives +8 Max HP: rolls were printed at Station I's worth and the card never said what Sanctity does. Cards now show damage and health, and health is exactly the sum of the cards. A save raised by an older undo can be lowered with the pickers in the dev HERO and TOWN tabs.
- **Round 249 (build 249):** (1) Pay by place: `HOME` in `index.html` lists eight homes: the Vigil (set pieces, Testaments), the Gaol (gems), Those Before You (Rubrics), the Muster (glass), the week's descent (Tears), Seams (two of three choices are grafts), world bosses (ingredients), rare rooms (Chrism).
  Around them: strange places and region caches pay ingredients, night processions Bloodrose Keys, other Saints omen cards, rooms under the sixth grave Emberstones, vows gold, Emberstones and gear. (2) Wardens and elites of plain descents drop far fewer gems, glass, Rubrics, grafts, Chrism and ingredients, and never the best grade. Strata feed the places: two candles a Warden in the Nave, more captives in the Spire, two keys in the Hollow Below.
  (3) Eight Hallowed pieces any class can wear, one a home: the Last Candle, the Turnkey's Belt, the Borrowed Hood, the Bronze Boots, the Seventh Day, the Stitched Mantle, the Seal of the Open Road, the Sexton's Gloves. (4) WHERE TO FIND has the page EACH PLACE, the pages of the modes name what they pay. Test: `round249.cjs`.
- **Round 248 (build 248):** (1) Strata: `STRAT` (numbers), `SAVE.strat` (Stations cleared in each, a bit each, and which are open), old saves keep what was open. In each more rooms, foes and affixes, a longer Toll, better gear (`df.il`), its own danger (tide, bones, seams, roots) and in the deepest two a pack that hunts the Saint. Wardens take only part of the extra health. (2) Fast foes: `GAIT`, `SPRINT`, `CHARGE`; 28 of 57 kinds outrun the Saint. (3) The GUIDE on the pause screen (29 sections, nothing about builds); the Codex lost its ninth section. (4) Damage numbers of common foes: nine at once, none over the Saint. (5) Slips of paper wait for a quiet second. (6) Marks of the late Wardens show for 0.82 s at least. (7) The last fight: the Anvil 69 s (108), the Shattered Reliquary 80 s (134), the Veiled Lantern sturdier; in late chapters a Warden forgives seldom, heavy blows (`wardenFeels`).

- **Round 247 (build 247), polish, part four:** (1) The Anchoress played chapters 7 to 10 and Station XXX without a death; the last fight was measured for all four classes with each of their sets and left as it is. (2) `sudden.cjs`: whole descents at XXII and XXX, played well and played badly. Before: single shots up to 51%, two or three things in half a second up to 79%. Now blows are
  capped by who strikes and how, a hard one buys more time, pools do not add up, and a dash is no longer held by chains and frost it passes through. (3) The Bellwright: less health, its deep peal leaves a gap, its bells and peals take turns, shorter holds. (4) Rares and elites: a broader rim, bars over the crowd with a crown or a stone, in front of the foes beside them. (5) `cuts.cjs` and `textCut`: the Rites page,
  Hallowed cards in the bag, the Enchanter, vows, the altar, companions, the Window's pictures and Those Before You lost lines or letters on the smallest phone; all mended, also at the large text size.
- **Round 246 (build 246), polish, part three:** (1) `first.cjs` with DEEP=18 took each class from Station XVIII to XXX, through the ending and chapters 7 to 10. Wardens at XVIII to XXV died in 1 to 5 s when an ultimate
  saved from the crowd met them as they rose: `wardenFeels` (14 to 64 s now). The late chapters played nine Stations under the deepest one at 2,000% of the Sanctity they ask; the Hollow Saint fell in 0 to 4 s, about 30 s now (`chDiff`). (2) A full Surge holds until it is used. (3) The Tide-Bishop's waves:
  one gap each, marked while it winds up; ring hits a fight at XVII went from 5.7 to 3.3 (Anchoress) and 11.7 to 5.0 (Vesper). The Bellwright: four rings, not five, one hit a peal. Found on the way: `player.ringT` was used twice, so the Bloodsmith's Heartwood set was immune to the Bellwright's rings.
  (4) The glare round a premium skin was mostly not the skin: about 50 sparks each with a yellow glow of its own, on every class. They share one light now. (5) `pfxPunch` for the crossbow. (6) Codex cards turn over where they lost their last lines (every Warden's on the narrowest phone).
- **Round 245 (build 245), polish, part two:** (1) Rites: `round244.cjs film` photographs every rite at eight moments. The flare of a cast was a white ball over the figure; it lies at the feet now and is a third as bright. The Vesper's rites had all been the same crossing smears: each has its own shape (crossed cuts, a wide cut, arcs closing in, a wire, two full rings, smoke, knives that circle the waist). The Anchoress: arcs, splinters, wires from shard to foe, a pixel ward. The Saint: the Iron Brand leaves a burning cross; every `nova` is drawn as three hard arcs, not a white disc. Every hit of every class also wore the crossbow's golden star: only the Saint keeps it, blades leave a thin cut, and ultimates open with three arcs round the caster in place of a burst on the body. (2) Menus: the main action is gold on every page, crimson is left for fights and for giving something up; GO on the travel map sits at the right like the others. `menus.cjs` had photographed WHERE TO FIND in place of the yard and the level-up cards. (3) `nicheFoe`: the Codex and the yard show heads at their own size (`HEAD_AT`), the half-size figures were smudges. (4) Sound: all loops and effects measured above 350 Hz. The tune of the Undercroft, the Hollow Below, the fen and the Nave lay 8 to 10 dB under its bass (`LOOP_EQ`), Vael's air was nine tenths rumble under 30 Hz, a fight peaked at 0.49 (now 0.7), and the heartbeat, the growl and the Void skin's weapon could not be heard on a phone (`speak`). Speed against build 244: the same. (5) `first.cjs CAREER=1` for the other three classes: from a new character to Stations XI (the Anchoress), XV (the Vesper) and XVIII (the Bloodsmith) in one to one and a half played hours past chapter 6, no errors, nowhere stuck; deaths come where Sanctity says they should. It showed that the two classes that shoot fell far behind without a set (at XII 1.8 and 1.2 kills a second against 3.7 and 4.1, level with full sets): `BARE`, now 2.6 and 2.7.
- **Round 244 (build 244), polish, part one:** (1) `first.cjs CAREER=1` plays on for hours. The Saint reaches Station XII after about 2:45 played hours with seven deaths. Found: chapters 3 to 5 were no fight at all (Sanctity three times the need), so they play at Stations II and III now; a chapter could be left by its Waystone with a goal undone (it asks now).
  (2) Deep Wardens (`fights.cjs FAIR=1`, all fourteen at XVII): hits that came too soon after they could be seen were shots fired close by (they start slower), fans and spirals without a gap (wider), the Cardinal's turning lines (marked longer, weaker). Mother Candlemass has less health, fewer and shorter fires and comes closer; the First Tree has a tenth less health.
  (3) The Thorned Crucible and the Whirling Veil at XVII: less damage taken and more dealt to Wardens at six pieces. Crucible 31 s a Warden (was 34 to 43) and 0.4 near deaths (was 1.0 to 1.3); Veil 49 to 57 s (was 68).
  (4) Memory (`memory.cjs`): Vael 335 to 249 MB, a descent about 455 to 285, the moor 464 to 350. (5) Every figure and building was laid side by side; the Risen (a coffin board on its back, bare ribs, a shackle), the Silt Wretch (a broken oar), the Votary (a mantle with candles) and the Organist (braid, an epaulette, a page of the score) were redrawn, the rest left alone.
  (6) The dev BUILD tab: fifteen buttons, one a part of the best build.
- **Round 243 (build 243), all five suggestions:** (1) Sets without their own rites: more damage to Wardens at six pieces for the Nails, the Stride, the Crucible, the Nightblade and the Whirling Veil. At Station XV the slowest fights
  went from 95 to 68 s (Nails), 111 to about 75 (Stride), 96 to 48 (Crucible), 80 to 67 (Nightblade); with rites and arms they stay among the others (23 to 45 s a Warden at XIV, 31 to 68 at XVII).
  The Stride, the Crucible, the Bloodletter, the Veil and the Dusk Walker had no line for damage taken at six pieces; they have one now. (2) The Vesper deep down: three things hit it, all of the Bellwright and the Charnel King: rings of the
  peal that held it and struck again while held, the second and third charge of a row, and circles while rooted. Whoever a ring holds is now spared by the next ones, and the pilot dodges rings and charges as a player would.
  Near deaths at XVII against the Bellwright fell from 2 to 3 a fight to about 1, against the Charnel King from 2 to 0.2. (3) Chapters 7 to 10, the Saltreach, the isle and Tarmouth say less; `storyplay.cjs` and `quests.cjs` found nothing missing.
  (4) The Muster: two rows of bells before the empty church, one a Warden killed; the hall calls them one after another, each among its own things, with a clock; best count and time for each class and Station; full pay once a day; all in one go gives the look BRASS BELLS.
  (5) What the First Tree grew from: three quests after the Gardener's (`docs/STORY.md`), the last a lantern that only burns while the Saint stays by it; the look A LIGHT LEFT ON leaves small lanterns behind. Also mended: two rows of the dev menu's HALLS tab ran off the screen.
- **Round 242 (build 242), suggestions 1 to 3:** (1) The Hollow Saint against the Anchoress, twelve fights each on builds 241 and 240: 46 s against 37 at Station XIV, 82 against 81 at XVIII, about one near death
  either way. The 92 s of round 241 came from three fights and was luck. For the Saint and the Vesper it takes about a tenth longer at XVIII. Nothing was changed. (2) The Bloodsmith against Wardens: `fights.cjs`
  had always worn a class's first set, and the Hundred Nails and the Nightblade are slow without their own rites. With every set (`KIT=<set>`) at XI and XV, and with rites and arms (`play.cjs`) at XIV and XVII, the Bloodsmith
  stands among the others: 28 to 34 s against 23 to 41 s, then 52 to 64 s against 34 to 66 s. Nothing was changed. (3) Shorter texts: 3,000 letters less in the opening, chapters 1 to 6, the people and plates of the moor, the fen and the Ashfields, the sites of Vael and two early quests. Played by `first.cjs`, the first eleven minutes hold 4:04 of reading instead of 5:28; the story tests found nothing missing.
- **Round 241 (build 241), suggestions 2 and 3 and the Bloodsmith's balance:** (1) Measured in the same fights: in plain gear the Bloodsmith is the fastest class against Wardens and loses the least health to them, yet it died early, because against one foe a swing gave back less than its rites cost. A swing that hits a Warden or an elite now heals 1.2% more: none of 24 early Warden fights was lost (3 before); half as many near deaths at Station VIII.
  New players also met every Warden at about half health (33 to 90%; other classes 95 to 100%), so on Stations I to III it is filled to 75% as the Warden rises. (2) With full sets it took 114 s a Warden at Station XX (Saint 76, Vesper 98, Anchoress 98); now about 80, and 22 at XII (others 21 to 24). The Last Ember was left alone. Crowd speed was level already; the Heartwood, the Red Chain and the Open Vein got a little more. Best builds: level with the others, unchanged.
  (3) New attacks: the Hollow Saint tears the floor in two and one half burns, then the other, with empty robes kneeling on the half that is next; the Pruner's shears walk after the Saint like a pair of compasses; the First Tree lays the rings of its trunk over the floor and roots come up in every other one. The pilot gets through all three unhurt. (4) `first.cjs` can leave a house again.
- **Round 240 (build 240), suggestions 1 to 4:** (1) `first.cjs` plays a new character from the title screen and keeps a diary. It takes about 28 to 32 played minutes to the end of the five chapters, a third of it reading.
  Found and mended: the first fight was over in ten seconds with half its lessons unread (more of the dead dig up now, and nobody can die there while the lessons run), its gold was paid out with YOUR LAST TRIP WAS CUT SHORT, and a death below a region meant crossing it again
  (the trip starts at the door now). (2) The Quiet Hive: fewer bees that sting harder and a lower `crowd6`; with its new rite 10.9 kills a second at XII and 5.6 at XX (without it 9.5 at XII; build 239: 10.5 and 5.5). (3) New attacks for the
  Tide-Bishop, the Organist, the Ossuarch, the Ash Widow and the Doorkeeper. Seconds a Warden and deaths as before. (4) The orchard rites: about 10 to 15% more kills for their own set than the rite each set played before; the Deep Roots
  kill a little less than the Lance but leave the Bloodsmith at 88% health instead of 60%. A Warden of the orchard drops one after 3.5 kills on average, at latest the ninth.
- **Round 239 (build 239), suggestions 2 to 5:** (2) the Vesper's two weakest sets at Station XX: the Dusk Walker keeps half its momentum and each stack cuts damage taken, its burst grows with what it
  spends; the Viper's Fang gains venom from tough foes and its wave poisons. (3) Four sets from the Red Orchard (`ORCH_SET`; numbers and measurements in `docs/SETS.md`): looks, arms, icons, powers. While testing them it came
  out that no apple of the white tree had done anything on a kill for a Saint without enchants (`enchKill` returned first); mended. (4) New attacks: the Bellwright's bell swings on its chain, Candlemass
  lays a trail of wax and lights it, the Cardinal walls the Saint in with red lines, the Charnel King's floor grasps, the Lady's nails circle her. Measured at Station XII against build 238: 22 s against 24 for the Choir, 27 against 28 for the
  Nightblade, deaths no more than before. (5) The Gardener (`docs/STORY.md`), the basket and grafted apples. Tests in `round239.cjs`.
- **Round 238 (build 238), quests in the dev menu, all five suggestions:** the owner asked for "an option to complete all held quests" in the dev menu and took all five.
  (1) Dev QUESTS tab: complete all held, only their goals, take and complete what is on offer, chapters one by one or all, the ending, the white tree's size and apple.
  (2) The Burning Choir: nothing of its six pieces grew with the Station. Its fire ring now widens and sings louder for 8 s of a Reckoning. Station XX, eight seeds: 4.3 to 6.4 kills a second.
  The Last Confessor was next to last there and got `crowd6` 1.35.
  Full sets measured with `play.cjs` (30 s, eight seeds, crowds only): 4.7 to 8.4 kills a second at XX, 5.8 to 9.6 at XII.
  (3) `round238.cjs dead` for the Vesper and the Anchoress: Hands of the Jailer did nothing for either; `holdMore()` now lengthens their own binds. Everything else works, some of it only with certain rites.
  Lines still reported SAME are what those fights cannot show (gold, a charge the test forces, healing at full health): Blood Meal was checked by itself.
  (4) The bell (ring again: better pay, worse guests), the library (strike your name, read, or write a name), the furnace (low or high fire), the robes (lay it down or put it on).
  (5) The Grafted Bow, the Pruner's Hands, the Beekeeper's Veil, Bark of the First Tree: 6% a Warden, 1.5% more after each miss (about eight kills).
  (6) The white tree: three sizes (0, 4 and 12 orchard Wardens), a look for each season, six apples, about one in three descents.
- **Round 237 (build 237), the orchard's story, a class tune:** the owner took four of five suggestions and asked for the Bloodsmith to be polished and all classes tuned.
  Bloodsmith: bleeds 20% (was less) and more on open foes, `RITE_MARK` lines, big pools, hot trails and long binds work for it, sparks, the Wound RUN THROUGH, two Sutures.
  Orchard: `RARE.shed`, `SIDE.orch0` to `orch2`, the white tree beside the cathedral, the look WHITE PETALS, `music_warden_orchard`, `music_orchard` written again (it was one level from start to end and its tune was lost on a phone).
  Last stands: they tire after 18 s (was 22); the Hollow Saint walks after the Saint and is hurt by the echo; the First Tree's roots and fruit come thicker.
  Measured with `play.cjs` (45 s, two seeds): six pieces at XII 5.5 to 10 kills a second and 13 to 40 s a Warden, at XX 3.2 to 8 and 53 to 160 s; the Vesper's iron leads at XII and the Choir trails at XX.
  Two seeds move a result by up to a third, so do not chase single numbers.
- **Round 236 (build 236), the Red Orchard:** Stratum V, a walled orchard planted in what is left of the Saints before. It was begun in another session that ran out and was
  drawn again from build 235. (1) Its own ground and furniture (sheet `orchard`), nine kinds of room, red trees that drop their leaves, amber lamps. (2) Pickers, windfalls, red
  wasps, beekeepers and the Tied. (3) The Pruner (shear cuts you step into once they have landed) and the First Tree (roots that run at you under the floor), each with a room, an
  entrance, an act at each phase, a body for each phase, a last stand, a death, a halo and a voice; music `music_orchard`. (4) Opens when a Warden falls in the Hollow Below; the
  Crier calls it out. (5) Cards: the Grafting Knife and the Red Leaf. Measured at Station XXI: the Pruner costs about as much health as the Ossuarch, the First Tree less.
  (6) Fixed on the way: iron scraps that read as eyes, the deck page and the Vigil Roll for more cards and halos.
- **Round 235 (build 235), the Bloodsmith polished, heavier blows, the people of Vael:** (1) The Bloodsmith: a bigger helm with a crest of nails and a barred door, a forged
  mantle, a cloak like coals; all 18 rites drawn anew (thorns, gouts, rivers and pools of blood, plates, the effigy) and recoloured for premium skins. (2) The Vesper's cuts leave
  wide crescents and every third attack is a cross of both blades; the Anchoress's shards trail ice and every tenth is a great one. Measured with `play.cjs`: within 10% of build 234.
  (3) The 16 people of Vael have mantles, capes, hood rims, pouches, boots; Odo, Merrin and Tamsin have cloaks, shoulder pieces and aprons, finer ones once their story is told.
  (4) Fixed: Old Barnaby stood hidden behind the Offering Wall; halos cut off on the New Character cards.
- **Round 234 (build 234), the classes level in looks:** (1) The Saint, the Vesper and the Anchoress drawn anew on the same body and the same
  frames: steel shoulders, knees and shins, a stole and a case of bolts; a leather spaulder, a laced cuirass, wound straps, a thigh knife and a
  scarf with two tails; a laced bodice, a collar, a circlet and a stitched hem. Every set has its own metal or leather. The near arm swings while they walk
  and takes part in every pose. (2) The greatsword's trail is a broad band of blood that breaks into drops, wider with each size; at the largest size every
  third swing is a heavy overhead blow that splits the floor. (3) The Bloodsmith's cloak is wider and gathered into a collar: since round 233 a robe
  colour hardly showed on the class. (4) The best builds searched to the end for all four classes (`BEST`, `docs/BUILDS.md`): 9 to 50% faster
  than the old ones when the auto pilot plays them. `bestplay.cjs` counted Red Hunger's frozen health as deaths; it no longer does.
  Notes in `CLAUDE.md`, round 234.
- **Round 233 (build 233), after the Bloodsmith:** (1) The class tuned by measuring: Surge fills more slowly, swings heal less, a grown weapon is felt
  (shake, a short freeze, cracked floor). (2) Full sets levelled with `play.cjs`: new `SETK.crowd6` (all but Wardens), so a set that is slow in a crowd is
  not twice as fast on Wardens; `docs/SETS.md` has the numbers before and after. (3) The best builds of all four classes searched again since pets, sets and
  the class itself had changed (`docs/BUILDS.md`). (4) NAILS THAT WALK, PAID IN FULL, THE LAST CHAIN: who the Bloodsmith was (`docs/STORY.md`), sheet `maker`,
  a corner by the forge, new lines in Vael, the look THE LAST ORDER. Test: `round233.cjs`. (5) At the owner's wish: the Bloodsmith redrawn (helm, shoulders,
  cloak, all poses) with a greatsword in place of the hammer, new icons and blade sounds. (6) At the owner's wish: a PORTAL tile on the pause screen that
  leads to Vael from any run; a descent waits behind it and can be taken up again (notes in `CLAUDE.md`, round 233).
- **Round 232 (build 232), the Bloodsmith:** a melee class that pays for rites with health. 18 rites, 24 passives of its own, Surge in place of
  Zeal, Iron over the health bar, a hammer in three sizes, six sets with looks and arms, nine Hallowed pieces, two enchants, Wounds, Sutures,
  a Calling, two pets, its own sounds (`smith.pack`), what Vael says to it, a best build and an auto pilot. The character screen
  holds four cards. Found on the way: halos bought for the Vesper only recoloured bits of the hood; they float over the head now.
- **Build 231:** the owner: a pet level that is paid for must be worth it. Level 6 gives three times the first numbers (it was 1.6 times), sainted
  rules grow with the level (`PET_RULE`), ring steps are worth half as much again, and the shop shows now, one more copy, and level 6.
- **Build 230:** the owner: finding a pet should be "extraordinarily rare": one descent or trip in 500 (it was one in 6). The Bloodsmith designed.
- **Round 229:** the owner: "I dont want pets to fight. I just want them as bonuses. Let's do 1,2 and 3 (leveling while they are with you should be a lot lot slower than getting duplicates from the shop.) ideally pets would be purchased from a RMT store" (with the ladder $1.99, $4.99, $7.99 and on) and "Do 5 as well" (read as idea 5, the pairs).
  (1) No pet acts in a fight any more: 24 pets (four new: Grave Hart, Red Adder, Lantern Bat, Sexton Beetle) give numbers, in three rarities; the seven sainted ones have one rule each that changes how you play. (2) Six levels, a ring of eight steps to choose five from, two new looks, twelve pairs. A copy is a level; without copies a full pet takes 150,000 kills.
  (3) Cages with keepers and nests to creep up on in descents from Station IV, trails of three tracks in the regions. (4) The bag's PETS page and the shop are new; the shop has dollar prices and is a test that charges nothing. Pets from before stay, at level 1. Test: `round229.cjs`.
- **Round 228:** the owner: "All" (the last of the ten polish rounds), then "fix scrolling in menus", "Omens shouldn't be infinitely useable" (with the numbers 50, 75 and 150% health) and "let's brainstorm ideas for a pet revamp".
  (1) Loading: the title needs 4.3 MB instead of 13.1, Vael the pictures and sounds of Vael, the rest comes while playing and stays on the phone for the next visit (a new build only fetches files that changed). On a phone-speed line: title after 5.0 s (18.6 before), Vael after 10.6 s (22.8 before).
  (2) Memory: canvases hold 33 MB on the title (373 before), 75 in Vael (415), 130 to 257 in descents (456 to 498). A crowd draws about 3% faster than build 227; menus nobody touches run at 30 frames a second. (3) White flashes: a foe under fire is pale 7 to 11% of the time (16 to 23% before).
  (4) Chapters 6 to 10 and the people of the regions say less and say it better. (5) Unused art, texts and old notes are gone; every test in `tools/tests` was run once and the stale ones repaired. (6) Scrolling: a finger that moves never picks what is under it, lists glide on, pages turn by a swipe.
  (7) Omen cards are spent when the descent begins; places open at Stations VIII and XVI; copies of one card laid together make it stronger; monsters gain health for every card. New tests: `round228.cjs`, `memory.cjs`. All tests were run once (about 330 runs): some 20 old ones were repaired (most had raced the page load or expected numbers of an older round), `story.cjs` was dropped (`storyplay.cjs` covers it). Few real faults came out: the Training Yard's title lay over the dummy's numbers, a snow heap lay in a tree.
- **Round 227:** the owner: "Yes make those changes, as well as all 5", then four reports from play. First the round 226 prices, which the owner found too kind ("This should be a grindy game not just hand outs"):
  tempering keeps its old prices to Station XV and then grows by 19% a Station; all 45 Testaments take about 450 descents again; the dry find is a chance of 35% and no longer sure.
  (1) The crowd has its own bus and sinks under warnings (`FRONT`, `yieldTo`): half of all warnings used to lie 15 dB or more under the noise, now 7. (2) `WEIGHT` and `blowFeel`: freeze, shake and a push of the view per class, on crits and great blows only; paler flashes; a hit taken
  weighs by its share of health. (3) `bigLanding`, the level's column, the great bell as a Warden's body settles, `setWhole`. (4) New steps (snow, boards, water), doors, stairs, small finds. (5) `MUSIC_TURN` and `A.mood`: pieces fade into each other, calm and fight differ in level and tone, silence after a Warden.
  From play: a tree with gloves hanging on nothing (`floaters.mjs`, `floats.cjs` look for such pieces everywhere); loot names out in the regions (a dialogue that never ended hid them); nothing on roads and paths (`roads.cjs`: 95 pieces in Vael and 29 to 64 on four maps of each region before, 0 now);
  ENTER at a region's door after its chapter only gave a line of text: it opens the Descent panel now; the drowned village's bell kept its ! and RING once rung. Found on the way: on some maps the dead house in Tarmouth was taken away because it closed a strip of dock, and Bera's errand could not be done.
- **Round 222:** the owner: "All" (the last old windows). (1) The Martyr's vow moved onto the Vows page: its own writ on red cloth with a wax seal beside the ten, a button at the foot on the smallest phone; its place in Vael opens that page, the old page is gone. (2) The Scrying Pool is a pool: three ledges, one a mark, the bet shown in the water, the stake as coins on the rim and in the water once it stands. The Vigil Roll: a scroll on its rods and a wall of 13 niches with redrawn halo stands (an upright ring on a forked post); a tap says how a halo is earned. (3) Plush Stall: tiles with pictures for all 77 looks, the figure at twice its size in the alcove, bolts and dashes shown moving; the shop's pets and skins the same way. (4) The Gaol: cell doors with the elite behind wide bars, lit from behind, the grille drawn up when picked; Those Before You: robes on hooks, a tap shows who wore it. (5) Altar's memory: grey stone copies of the powers not learned yet, names readable, text on parchment; Settings on plates with the notes on a slip; pause: the word on an iron plate, RESUME fills its row.
- **Round 225:** the owner: "All" (Vael and the story). (1) Scenes in Vael are staged (`stageOpen`): speakers walk up, turn to each other, move their hands, bow
  and go home; the HUD is gone while they speak; chapters 1 to 5, the Vestry and the walk have fewer, shorter lines. (2) The opening is eight moving pictures
  (`drawNarration`, sheet `opening`) with typed words below. (3) Sixteen people of Vael have idle, speaking, bowing and working frames (sheet `folk`, `TASK`), children
  eight running frames; barks no longer repeat or overlap. (4) The Flood is steel water with sky and lamplight in it instead of dark green stains; the Candle Weeks have
  candles in dark windows, on doorsteps and paper boats on the canal, and fewer name garlands. (5) The ending is six pictures; then Vael welcomes the Saint home once
  (`homecoming`), more windows are lit, more people walk, candles stand at the doors and people bow as the Saint goes by. A companion's goodbye keeps off a Warden's
  card, the quests and the HUD; a place's name fits between the quests and the map where it can.
- **Round 226:** the owner: "All except 5. We don't need hand holding for everything", then "make it so walking over water creates ripples or small splashes". Measured with the new `pay.cjs` (a whole career on paper).
  (1) Finds that matter: climbing, about every 2.7 minutes (3.1 before); staying at one Station, about every 5 (6 before), because a descent that has given nothing useful by 40% of its Toll now gives one thing (`dryFind`).
  (2) Prices: tempering a Hallowed piece three Stations up cost 629,000 gold at XXX (about 50 descents), now 12,200 (about one). All 45 Testaments took about 450 descents, now about 300. Spare Chrism and keys turn into Emberstones. Gold, tears and ingredients were fine.
  (3) What a descent holds is chosen at once (`EV`, `eventsPick`): before, 4 in 10 held nothing; now 70% hold one thing, 25% two, 5% three, never the last descent's again.
  (4) The hard extras, played by the pilot: last stands cost about as much as the fight before them, the second count less, seams leave most of the health. Changed: Candlemass's candle goes out sooner in the warning (1.4 s to reach the next one), blows in a last stand do not count against the vow of five blows, one vow alone pays a quarter more, EVERY ELITE is worth 2, the Spare Ribs work every 7, 5.5 or 4 s.
  (5) Water: rings and drops wherever there is water to walk in, in hard pixels, cut off at dry ground (`wadeTick`, `ripple`, `splash`).
- **Round 224:** the owner: "All" (the dungeons). (1) Every plain room is for something (`USE`): chapel, crypt, store, refectory, library, dorter, cells, cistern, charnel, robing room and more, each with its own floor, wall, light, shape and furniture (`rooms.mjs`); each stratum has its own list. (2) The Gaol stands on setts with drains and straw behind a rough wall; Those Before You on rings of dark stone round the nail, in violet light. (3) Broken floor is broken slabs with depth, shards and rubble. (4) The minimap is drawn larger while little has been walked and stays over the drawn part. (5) Each chapter's last room is laid for what is found in it (`STORY_USE`), nothing crowds the Warden's things any more, and the rare rooms have floors and walls of their own. Test: `round224.cjs`. `clearWays` now runs in dungeons too, so furniture cannot close off a corner. Speed against build 223: 0.86 to 0.98.
  Left over: `story.cjs` stops halfway (on build 223 as well; it no longer follows how a chapter is handed in; `storyplay.cjs` covers all ten chapters). Now and then a companion's or another Saint's goodbye lies over a Warden's name, a quest line or damage numbers (`round202.cjs` captive, `round217.cjs` rival).
- **Round 223:** the owner: "All" (fewer taps, less to read), and two of their own: a stone box flashing through different pictures, and a better animation of the Ashen Altar. (1) The stone planter had three pictures to choose from and the game played them as frames; now only what is listed in `MOVES` moves, and `still.cjs` watches every map for it. (2) The bag's ten tabs are four groups, each with a dot when something in it waits and opening the page last used; the empty card of the gear page holds tiles to the other pages. (3) The quest log is sorted by place, this one first, every quest says what it pays, and the tracker shows what can be done here. (4) The Descent panel shows three cards (the Warden, the foes, the pay); the old tables are behind DETAILS. (5) The altar: the piece is laid down, catches, chars and glows; then its power rises into its socket, or it falls to ash; grinding melts three into a vial; a tap runs ahead. (6) Vael's messages wait for each other and for the menu to close; no loot names under a talk. (7) Every line of 87 windows was read: `WHERE` rows shortened and doubled ones joined, five guide entries cut, the town map's list laid out again (its names were cut off on the smallest phone). `round223.cjs` part `words` finds cut-off text from now on.
  Found on the way: a dye looked for red on every class, so on the Vesper and the Anchoress it changed 6 to 29 pixels a frame; now it dyes their own cloth (`clothOf`). Test: `round222.cjs` (photos, taps, dyes, pause).
- **Round 221:** the owner: "All" (the Wardens), and while it was made: "When the warden appears and the toll is full, the toll bar should disappear and be replaced with the warden hp bar". (1) `fightLean` moves the view; the share of a Warden hidden behind its bar or off the screen went from 13-52% to 0-10% (`round221.cjs seen`). (2) Nine attack frames for all twelve; warnings run on one
  clock (`windOf`): from the second phase on the marks had been a fifth too slow. A bound Warden that broke loose struck while drawn standing still; repeated charges had no mark; the chain pull followed the Saint until 0.19 s before it struck. No new attacks. (3) One bar, in the Toll's place from the moment the Warden is called. (4) Torn bodies for phases two and three (`worn.mjs`, 24 small sheets loaded when needed).
  (5) Fight lengths measured, nothing changed: the middle Warden takes 28 s at Station I, 33 at IV, 46 at VII, 66 at VIII and 97 at X in plain gear with talents; with a full set 19 at VIII and 29 at X. `round158.cjs` had photographed no death since round 195 (it struck during the entrance) and now fails if one is missing. Speed against build 220: 0.99.
- **Round 220:** the owner: "All" (movement in a fight). (1) and (2) All 58 foes with attacks of their own have nine attack frames in place of three (wind-up, held, swing, blow, carried past, back) and four for a flinch; frame 5 shows exactly as the blow lands, however long the wind-up is. (3) Packs:
  real descents did show tight lumps in one pose. Foes scatter, then stand at odd distances, face different ways, breathe, shift their weight and come on in a loose line, each at its own pace; nobody starts inside a pillar any more. (4) The classes: dash 8 frames, flinch 6, death 10, and the beam of light no longer
  hides the fall. (5) All twenty pets have eight frames going and most eight at rest; birds land and peck, the hare and the toad hop. The monster sheets are packed tighter and coloured rims are made only when needed, so all this takes little more memory. New test: `round220.cjs`.
- **Round 219:** the plan's first five. (1) Snow and ash drift (against banks, along road edges, in long tongues drawn out by one wind) and the region's own ground shows between; the flood and the candles were checked. (2) and (3) The landmarks of the moor, the fen, the Ashfields and the Saltreach are laid out as places: each has its own ground (`SITE`) and its own pieces. New art for the Grey Tor, the Cairn Field, the barrows' spoil, the Choir's dam, the sunken chapel, the Black Field's ricks, the Plague Pit with its cart, the Net Yard and the wreck (`places.mjs`).
  (4) A found landmark's name is a small plate in the top band (`renderPlaceName`). (5) The errands name the place to go to, and pay about twice as much; past Station VI the pay grows with the deepest Station (`rsideGold`). New tests: `places.cjs`, `round219.cjs`. Seen on the way: two rows of pale wrapped bodies in an oval pit read as a mouth at phone size, so they lie lengthwise and half filled in.
- **Round 218:** the owner: "All" (round 217's five ideas). (1) Last stands: weaker gear could be stuck in one for a minute; they are closer in length and a Warden tires after 22 s. (2) The first hour: tabs, buttons, quests, sites and slips open one after another instead of all at once. (3) Stories for Corvin (his own name on the torn register), Ilse (the last pane) and Bera (the tenth robe), and a descent where two of them quarrel over a body and the player chooses.
  (4) Tarmouth, Bera's harbour: a sixth region with all that belongs to one. (5) The sixth grave: a writing room, a weighing room and a deep shaft, and the Tallyman counting twice, with five graves and called numbers as his last stand. New: `port.mjs`, `tarfolk.mjs`, `saga.mjs`, `count.mjs`, `round218.cjs`.
- **Round 217:** the owner: "All" (round 216's five ideas). (1) Grafts: all ten show on the body, their costs are felt and seen. (2) The best builds wear their best three grafts (`best.cjs` stage `graft`: +36% for the Saint, +23% the Vesper, +17% the Anchoress), also in the dev BUILD tab. (3) The Seamstress's story: Tack, her apprentice, at the needle table, three quests, the red thread as a look.
  (4) Last stands: from Station XX each of the twelve Wardens gets up once more with an attack of its own. (5) Another Saint: Corvin the Unsent, Bera of the Harbour and Ilse who keeps the glass come down too, fill their own Toll, and can be joined, robbed, fought or beaten to the bell; they remember it. New: `rival.mjs`, `round217.cjs`, `race.cjs`, `laststand.cjs`.
- **Round 216:** the owner: "All" (five suggestions). (1) Empty House: each candle's experience is paid over seconds (`runXp`), at most three levels a candle; the dust sheets change place while nobody looks, and what walks there gets up from under one. (2) Messages in menus find a free place (`noteSpot`).
  (3) Measured with `keeps.cjs`: the Offering Wall reaches its marks after about 17, 42, 75 and 116 descents, left as it was; omen cards ranked too slowly, so laid cards are favoured and ranks need 1, 3 and 5 copies (first rank II after 17 descents, first rank III after 49). (4) Grafts: ten pieces of elites, sewn on at the needle table in the north of Vael, each a power and a cost.
  (5) Seams: a sewn cut in the floor that tears open with the Toll; behind it a passage 90 tiles long that is sewn shut behind the Saint, the Seamstress at its end, one of three things to take, sometimes a deeper one behind it. Also: the death screen no longer says FROM ITS THE TIDE. Four sounds (`seam_*`).
- **Round 215:** the owner: "All. Also please fix stat numbers. Make it round to the nearest 10th please". (1) Every number in a text goes through `tidyNums` in `caseOf`: one decimal at most; set cards say what share more damage you deal.
  (2) The Veiled Lantern: `SETK.lampBurn` 150, its fire jumps (`lampHop`), six pieces 35% more: from half of the other sets' kills to level with them. (3) The Vesper: Crippling Cut opens a wound his own blades hit 1.8 times as hard
  (`RITE_MARK` `open`), Blood Hook and the Red Hour are stronger: the cut fell from 69 to 49% of the best build's crowd damage. (4) Wardens: the Bloodletter, the Confessor and the Glass Martyr's `boss` numbers moved; the Saint's lead
  over the Vesper against one foe is gone. (5) Three hidden omen cards (rare rooms, strange places, world bosses): the Looking Glass (the Warden is the player's own Saint), the Other Side (the ground's light turned round, the dead rise once as
  shadows), the Empty House (no foes, candles to light, one thing that walks). (6) A Warden that outlived a run hunts the Saint on later descents, changed by how it was fought. New: `tenant.mjs`, `round215.cjs`.
- **Round 214:** the owner: "All" (round 213's five ideas). (1) Companions: their blows follow the Saint's own damage (`ALLY_SHARE`), so beside a strong set they do 10 to 14% at Station XII, not 2 to 3%. (2) The
  Hundredfold did nine tenths of the best Saint's damage and ran 80 to 90% of the time: only its side bolts are the rite's now, it needs 6 s to charge, the other rites recharge twice as fast during it and the
  crossbow hits 25% harder; it does about half now. (3) Every rite in every set was measured (`matrix`): the ones that were last everywhere hit harder (`RITE_K`), more so with six pieces of their own set (`RITE_OWN`);
  rites can crit, and leave something behind (`RITE_MARK`: soaked, burning, linked). The stronger rites had doubled the Font and the Choir at Station XII;
  their six-piece factor is gone and the Last Confessor got one (1.4). Kills a second now: Nails 9 to 10, Stride 8.5, Font 11, Choir 11, Confessor 7 to 9 (build 213: 5, 6.4, 5.9, 2.9, 5.4). The Veiled Lantern stands at about 3 in this
  test in both builds, half of the Anchoress's other sets: worth a look. (4) The omen deck: cards from Wardens, three laid before a descent, readings for three of a kind. (5) The Offering Wall in the
  court by the Pilgrims' Gate. Told wrong in round 213: the Saint was 2.2 times the Vesper at the top, not 1.4 (one measurement was read as the other); now it is about 1.7 (`docs/BUILDS.md`).

- **Round 213:** the owner: "All" (round 212's five ideas). (1) The Lesser Vow was in every best build: it now adds a piece to one set only, and other altar powers were raised (Hallowed cards say how much). (2) The three
  classes at the top: with two sets at four pieces the stronger bonus counts in full and the other half, only the better Warden bonus counts, crowded shards add less, and the Vesper's Calling was reworked (Hamstring, Ever Ready,
  Killer's Fervour, Strong Arm, Heft). The best builds were searched again (`docs/BUILDS.md`). (3) A strange place in each region (`ODD`): the thirteenth sheep, the lamp in the fen, the last granary, the low tide, the four bells.
  (4) Vows before a descent (`VOWS`). (5) A companion (`KIN`) from the prisoners you freed, with a bond, six skills to pick three from, and a story in three parts each. Found on the way: `th` on a prop draws it as the censer;
  the reliquary and night graves could be laid where nobody could reach them or over other things.

- **Round 212:** the owner: "All" (round 211's five ideas), "please let me be able to run behind this building" (the clock tower), and "test and see what combination of everything is the best for each
  class ... and add an option for each saint to obtain/equip the entire set in the dev menu". (1) Vael's buildings are solid only at their foot; what hides the Saint turns to glass.
  (2) The best build of each class, searched by measuring one system at a time at Vigil 200 (`best.cjs`, `docs/BUILDS.md`), and the dev BUILD tab. (3) The Window over a long stretch of play (`glass.cjs`):
  the glass fills it after about 20 descents, the first whole picture came after 61 and now after 46; the Drowned Bell, the Black Sun and the Last Sheaf did almost nothing (4 to 8%) and now give 15 to 20%, or a sixth less
  damage taken. (4) Season elites hide and die in their own way. (5) The seasons reach the five regions. (6) The week's descent. (7) Vael talks about the last run. Fixed: THE RESTLESS added no foes from about Station XII. The foes of the Weeping Reliquary were
  invisible since round 208 (they carry `relic: true`, and the draw list used the same key for the enchants' figures: keep its keys unlike any a monster carries). Loot names keep off people's names
  (`NAMES_UP`). For the Vesper the fixed test and real play disagreed (Shadow Rush): check rites with `bestplay.cjs`.

- **Round 211:** the owner: "Can you make The Window pieces not the same shapes as torchlight? Like ideally broken pieces of stained glass", three of
  round 210's suggestions, "a pass on the whole game for bugs, code that's not used anymore, issues with anything gameplay related, polishing, etc.",
  and no more text on why a Wound was picked. (1) The Window is a cracked rose window of 54 uneven parts; the glass is shards. (2) Six broken
  pictures, four pieces each, that wake a power when whole. (3) Every mark, event, curse and pickup says once what it is (`GUIDE`). (4) Four seasons
  in Vael. (5) The pass: about 5,100 lines of art code nobody drew any more are gone (every picture compared, none changed; a full build takes half as long);
  messages made in a menu were never visible and have their own plate; the Wound Wider Heaven did nothing; the full-set bonus of four Reckonings and
  the two-piece bonus of about ten did nothing or said something else, most of them for the Vesper and the Anchoress (`round211.cjs sets` checks them
  all now); banners ran by the frame, not by the clock. Every Wound, Hallowed power, passive, Censer upgrade and legendary talent was read against
  its code. Still true: a bonus that names one rite kind must ask for the rite that runs, not for the Saint's.

- **Round 210:** the owner's "All" to five suggestions. (1) The Window: panes of stained glass from Wardens, laid like a puzzle on a page of the bag
  (24 stats, 15 shapes, 13 rules, four lights). (2) The Gaol: elites killed below are locked up in Vael with what they guard; up to five are fought at
  once. (3) Those Before You: a hall under the Quiet Acre where fallen Saints, some with the player's earlier builds, come in waves until the player
  falls. (4) Gems measured again: a plain rare set gives about 12% more kills, the best possible one about 50%, about one gem a descent, so no number
  changed; four set gems now circle the Saint. (5) The level-up screen marks the card Auto Wounds would take and why; a Wound can be marked ALWAYS or
  NEVER there, on the Wounds page and in the Codex.
  From the owner's play of build 209: the Warden's room now says what it is for (crown, Toll bar, message); foes were wedged on pews and
  other furniture (28% of a test group never arrived, now none; `nav.cjs`) and the Saint slides round corners; AUTO EQUIP marks what it put on.
  Checked with `pace.cjs`: the same health lost, a furnished map cleared faster since foes come to the Saint.
- **Round 209:** the owner's "All. Also can we add a gem system? 4 total gems, different colors, with rarities, and highest rarity has 5 stats.
  Unique stats that aren't in the game yet", then on the way a "where to find" button on every page of things to collect, names on the
  Enchanter's ingredients, a live bug (208.1: the Fallen Chapel's bell paid out every frame) and a check of all other rare events.
  (1) Gems: four stones, five rarities, 32 stats nothing else gives, a page in the bag, drops, fusing, recutting (`gems.mjs`).
  (2) WHERE TO FIND (`WHERE`). (3) The Enchanter trades spares. (4) Eight errands from the lodging house, which fills to eight lodgers, then a small
  one a day. (5) Dungeon floors worn from door to door, with footprints, soot, wax and drag marks. (6) Pell's stall, the Ashen Altar and the
  Training Yard redrawn. (7) Rare enchants measured for all three classes (`relics.cjs`): single damage ones gave 0 to 11%, about 1 to 5% of all
  damage, so their blows were raised about 2.4 times, Drawn Lots run 6 s of every 10 and rare ingredients drop about half again as often.
  (8) Rare events: the Reliquary, the imp and the robes survive a resumed descent, a second world boss waits its turn. (9) One seed gave different
  wall dressing (it was hashed with the last run's seed).
- **Round 208:** the owner's "1,2,3,4, no 5" plus a request on the way: "add like 10 more different enchants ... Make them fun, and with rarer
  ingredients. I would like it to be more obvious looking at a piece of gear that it is enchanted as well". (1) Emberstones cost more with depth.
  (2) Region grounds redrawn, roads found by a path search, way marks and signs, five lived-in camps (`camp.mjs`). (3) Rites, Talents, Censer,
  Codex, story and quest pages redrawn. (4) Four houses in Vael that change with the story: a mapmaker's map that draws itself, a lodging house that
  fills, a painter's canvas, and a door that comes through a wall. (5) Ten rare enchants, enchanted gear marked everywhere, the Enchanter's list
  sorted by what is worn. Also: a storm's message no longer covers the region's name.
- **Round 207:** the owner's "2-5" plus what they sent on the way. (1) All older music replaced by eleven pieces written for the game
  (`tools/sound/pieces.py`); each premium skin has its own weapon voice (`skins.py`, `skin.pack`). (2) Five of Vael's empty houses can be entered,
  with the lamplighter's quest NOBODY LIVES THERE. (3) The bag, forge and Descent panel redrawn. (4) Everything that burns, hangs or grows moves
  (`fire.mjs`, `SWAY`, one wind). (5) The people behind the windows are the town's own, doing things. (6) An anatomy pass on every figure.
  (7) The Crier has a fixed plate. (8) Gold about halved from Station VI on. (9) A deep bug pass, with two new audits that play every quest
  (`quests.cjs`) and press every button (`uses.cjs`). Found and fixed: chapters 9 and 10 could not be started; the Pilgrim Road quest could not be
  finished; rewards lost with a full bag; the Penitent Cells shut again; PLAY AGAIN on a region chapter ended at an empty door; gold lost at a
  region's station door, in the yard and when the phone closed the game; Wounds still to choose lost on resuming; chests refilled on resuming;
  the tracker sent region chapters to the cathedral; quests did not count during chapters; the cards after chapters 6 and 10.
  Speed against build 201 is even (`ab.cjs`, 27.5 ms both).
- **Round 205:** the owner: "find some free sound packs to add or replace what we have. I want the sound to be super quality. If
  nothing exists for certain things, please create them yourself as if you were a god like sound engineer". (A) A sound
  workshop (`tools/sound/`): six CC0 libraries from GitHub, instruments by note, synthesis, 180 recipes, about 700 takes;
  the 110 old effects and their scripts are gone. (B) A new engine (`AUDIO`): packs, takes that never repeat back to back, pan,
  distance, an echo per place, priorities, a limiter; two overlapping ducks used to leave the music quiet for good. (C) Sounds
  by material for blows, landings, shots, breakables and steps; cries, breaths before attacks, pain, a heartbeat, far-off
  sounds; a menu tap says whether a page opened, turned or closed. (D) Music by the recorded orchestra for the Sallow Fen,
  the Ossuary Spire and its Wardens, with a hand-over that leaves no gap; new rain and embers. (E) Sites whose robots.txt or
  terms keep automated tools out (OpenGameArt, Freesound, Pixabay, Mixkit, itch.io, Sonniss, Kenney) must be left alone;
  packs the owner downloads can be added by hand. `round205.cjs` checks names, takes, a recorded fight, menus and echoes.

- **Round 204:** the owner: "All including the undefined folder" (round 203's five) and "totally redesign Vael. Its looks super
  sparse and bare. I want it to be a lively city, not with tons of people, but a city that you can tell used to be populated
  but no longer. Less barren space". (A) Vael rebuilt from new pieces (`city.mjs`): terraced streets, a canal with three
  bridges, a market of stalls whose keepers left, a burnt and a fallen quarter, a church, a clock house, a granary; 21
  people, about 390 things. (B) Its nights (`townNight`): rooms light up and go dark, people pass the windows, a
  lamplighter goes round 34 lamps. (C) Shadows turn away from fires, candles and rites (`castLights`, `castDir`). (D) Back
  walls of big dressed stones with niches, wall graves, buttresses, a ledge (`wallwork.mjs`). (E) Prisoners cut from about 30%
  of the damage to 10 to 17%, each with one job. (F) A rare room a stratum (`RARE`, `rareroom.mjs`): the fallen chapel's bell, the
  flooded library's four pages, the bone furnace and the kneeling robes. (G) The stray `undefined/` folder (old test
  photos) deleted with the owner's yes. Test: `round204.cjs`.

- **Round 203:** the owner, with a screenshot of a pillar: "make everything look human placed ... improve shadows on everything
  ... Pillars are placed ontop of the ground, instead of being built into it ... Not stickered ontop of the environment. Not
  just pillars, everything". (A) A real cast shadow for everything that stands or walks, in one layer (`drawCasts`), cached a
  sprite; same speed as build 201 in `ab.cjs`. (B) Pillars, statues, altars, cairns and coffins redrawn with their tops
  showing (`masonry.mjs`), the outline under every prop taken off, stone settings and bands laid into the floor, kerbs round
  pools and round Vael's paving, worn earth and grass at the foot of things outdoors. (C) A placement pass over dungeons, the
  five regions, the Quiet Acre and Vael (paths from every door, graves in rows, planters out of the wall, the altar, the well
  and the Vigil Roll on paving). (D) Found: the same seed could build different maps (random sort comparators), so a resumed
  descent could change; fixed. `storyplay.cjs` had been broken at the region gates since round 175; fixed. Rounds 202 and 203
  shipped together.
- **Round 202:** the owner: "All" (round 201's five). (A) The minimap, the full map, Vael's map and the travel map are ink on
  parchment with mirrored pictures and a legend (`parchment`, `mapMarks`, `MAP_ICON`, `landInk`). (B) The dialogue box (iron
  frame, portrait niche, notes on paper), the Bounty Board (papers nailed to planks, wax seals) and the travel map (tap a
  place, read its card, GO) redrawn. (C) Deep Stations: fewer commons and more rare and elite packs from XII (`DEEP_MAP`),
  measured with the new `pace.cjs`: a Toll fills in about 2 minutes at XII and 5 at XXX. Bugs found with it: bolts went at foes
  behind walls, and foes in room maps never left their room; both fixed (`chooseTarget`, `foeField`). (D) The Leechwife's
  quest WHO SHE FEEDS (`SIDE.leech`, `fedBuild`): the Saint's own earlier bodies; it ends with a black robe that drips and lower
  blood prices. (E) Prisoners (`captive.mjs`, `CAPTIVE`): Odo, Merrin and Tamsin, chained up in some descents; freed, they fight
  beside the Saint until the Warden comes, leave a gift and move to Vael. Test: `round202.cjs`.
- **Round 201:** the owner: "All" (round 200's five), and asked for a cooler font and an update of the play screen (health,
  beams over loot). (A) The font: Grenze, with Grenze Gotisch for titles (`tools/build-font.py`), picked from candidates tried
  in the game. (B) The play screen: iron gauges (`foeBar` over rares and elites) with liquid that drains after a hit, a candle for Zeal, a bell for the
  Toll, hard-pixel clocks and plates, a new stick, and a beam of light per rarity, all drawn once and kept (`hudPic`,
  `beamPic`). (C) Under the sixth grave: earth walls, coffin ends, shoring and soul lamps (`grave.mjs`, `buildUnder`);
  another mix of the dead and a growing reward each visit (`UNDER_MIX`, `gravePay`). (D) Pews, chests, crates, urns, torch
  stands, candelabra and the column redrawn (`furnish.mjs`). (E) A Hallowed piece per class only the Tallyman drops.
  (F) The Leechwife (`trade.mjs`, `TRADE`): in some descents she trades for maximum health, Wound ranks or Emberstones. Bug: from about
  Station XIV the later rooms of a descent stood empty, since the first ones used up `MAX_FOES`. Test: `round201.cjs`.
- **Round 200:** the owner: "All" (round 199's five). (A) Each hunted elite learns one attack of its own at half health
  (`HUNT_ATK`, `huntAttack`): the Captain's dead rank fires chained shot, the Eel-Keeper's net closes in, Peder burns the
  field in rows, Lisbet's salt comes up as a wall and Amath's quill writes across the floor. (B) The Crier calls a finished
  hunt and one that is asked for; the travel map shows where each hunt stands (`huntState`, `huntPlate`). (C) Loot names
  (`drawDropLabels`): seven at most, never over the HUD (`hudZones`), each other or the damage numbers, and they keep
  their place while you walk. (D) Five graves in the Quiet Acre (`GRAVES`), empty until a hunt ends, then marked with the cage, the
  eel trap, the scarecrow, the salted veil or the book. (E) The sixth hunt: with all five done the Crier sends you to a chained
  slab; under it is a descent held by the five regions' dead and a new Warden, the Tallyman (`run.under`, `tally.mjs`),
  who sold the graves. It uses all five hunts' attacks and one of its own, four strokes and one across. Reward: the Caged
  Lights dash, the Tallyman's halo, 10 Emberstones. Also: Emberstones picked up together count up in one line. Test: `round200.cjs`.
- **Round 199:** the owner: "All" (round 198's five). (A) The rounded shading on heroes, skins, busts, the Hollow Saint,
  townsfolk and pets (`.soft()` on a `Fig`). (B) Sutures measured with eight held at once (`setbal.cjs`, `WOUNDS=`, new
  `NOSUT=1`): 3 to 20% more kills in a crowd, but 40 to 65% more damage against a Warden, so 13 were cut (now about a
  third); two new ones a class that only its weapon can use (`sutK`). (C) The windows: a robe with no one in it, a nailed
  heart, a bell, a chalice and a rose, mirrored along a wall; the Choir's sign in Vael is a ring with a nail through it.
  (D) The dead wake at some processions' graves (`nightWakes`, `wakeTick`): bearers dragged down, three waves and the
  region's elite, better pay. (E) A hunt per region (`HUNT`, `huntChain`, `hunt.mjs`): find three tracks, earn the bait, lay
  it and kill a named elite that calls the dead at half health; the looks Cage Rust, Eelskin, Stubble Fire, Lisbet's Blue and
  Loose Pages. Bug: a hunt spot beside a lore spot lost the button. Test: `round199.cjs`.
- **Round 198:** the owner: "All. Menus, wounds, talents, etc should get a revamp and improved too please", then mid-round:
  icons must be symmetrical, and better shading on monsters without lines or parted limbs. (A) A picture for every Wound
  (`wounds.mjs`), drawn per class where it is about the weapon. (B) The level-up screen, the Wounds page, the talent trees and
  the menus redrawn; Sutures (pairs of Wounds that add an effect); UNDO, LEARN several and TOTALS for talents. (C) Every icon
  mirrored (`glyphs.mjs`, `symcheck.mjs`: 874 icons, none uneven). (D) A coffin rattles and bleeds after it takes a body back;
  pits, wells, tombs, reeds and the rest have their own endings. (E) One elite per region (`wilds.mjs`). (F) Night events: a
  procession in each region to follow or attack (`night.mjs`). (G) Speed: one copy to the screen, a glow atlas, a smaller
  darkness layer, nothing drawn behind full-screen pages; mean frame 32.9 to 27.5 ms in `ab.cjs`. EFFECTS on AUTO. (H) Monster
  shading (`Fig.form`). Bugs: three Wounds (Swift Sandals, Zealous, Blood Meal) and the Rite Power talent did nothing because a
  comment cut their code off (`swallow.mjs` finds these); mirrored props were measured on the wrong side in the clip check.
  Test: `round198.cjs`.
- **Round 197:** the owner: "All" (round 196's five), and mid-round "Also do a full game pass for bugs, optimization and
  polish". (A) No-faces rule: eye shapes that could read as a face redrawn (`spider`, `odd`, `halves`, `moons`, new `twin`, `pipes`,
  `ash`, `broken`), skulls, jaws and eyespots taken off seven monsters. (B) Attack marks by material (`HZ`, sheet `hazard`).
  (C) Region packs come out of wells, tombs, reeds, haystacks and wrecks (`HIDE`). (D) Eight sounds (`tools/build-lurk.py`);
  hidden packs are heard first (`lurkCue`). (E) Rares and elites that die near where they came from are pulled back in
  (`dragStart`). (F) The full pass. Bugs: the forge's auto-roll did nothing (its `autoStep` was replaced by the pilot's); big
  Sanctity numbers ran into the Station on item cards at deep Stations; a long title ran off the pause panel; elite names in small
  letters on the nameplate; the bag's fill bar ran past the bag. Polish: packs stand apart (`packSpread`), the yards in Vael have worn
  edges, rings are hard pixels. Six dead functions, three dead tables and twenty duplicate exports removed. Speed level with build 196
  (6.2 ms of our code a frame against 6.1, `ab.cjs`, after ring shapes were cached: `hzRuns`). New test `monkey.cjs`. Tests: `round197.cjs`, `monkey.cjs`, `ab.cjs`.
- **Round 196:** the owner: "All" (round 195's five). (A) Rooms act in the story chapters while the Warden speaks: its own pieces
  stand round the message in all ten. A flash that never faded under dialogue (a grey wash) is fixed. (B) The Warden's name card is
  small and low, and the Toll toast became the Toll bar's label. (C) `ACT`: each Warden's room attacks at each phase, with a Codex
  line on how to avoid it. (D) A Warden you found and did not kill waits in that stratum's next descent; the Descent panel names it
  and opens its card. (E) About two in three rare and elite packs lie in wait: coffins, drops from the ceiling, digging up, mist
  (sheet `arrive`). (F) The Many-Mouthed redrawn: wired upright splits and nails, no grins or eyeballs. Test: `round196.cjs`.
- **Round 195:** the owner: "All" (round 194's five). (A) Every small skull, bone end and bone gib redrawn so none reads as an
  eyeball (`skullAt`, `skull` in `chapel.mjs`); the Charnel King's lights no longer curve into a grin; the training dummy's
  stitched face is a seam. (B) `bits.mjs`: the last ground, wall and shore pieces on the fine grid; 16 unused pieces and
  the `walldecor` sheets are gone. (C) `ENTER`: each Warden's room acts before it rises (bells swing, candles go out,
  somebody sits in the empty seats, the pyre lights, nails fly out, water runs in, the pipes play, ribs open and snap shut, veils
  tear off, chains fall and the doors open, the robes rise and drop). (D) Sounds (`build-room.py`) for still foes, statues
  and a hum near the Warden's room. (E) The room is marked on the maps once found, and a Warden killed in it drops 2 to 4
  more Emberstones. Test: `round195.cjs`.

- **Round 194:** the owner: "All" (round 193's five). (A) `arms.mjs`: every bolt, dagger, shard and censer redrawn in the
  new look, each premium skin its own shape; a shot no longer turns the crossbow solid white. (B) Dash, hit, cast and
  attack frames of the three classes re-posed with crouch, lean and a thrown head; dust and a skid on a dash. (C) Night
  regions and the Hollow Below lifted, foes show at the edge of the dark, a BRIGHTNESS setting. (D) Unease: lights that
  watch from the dark, go out and come back elsewhere; statues that turn their heads while the Saint faces away; still
  foes, stone while faced. (E) `arena.mjs`: each Warden has its own room and things, chosen from the run's seed, and they
  come up round it when it rises elsewhere. `round15.cjs` waits for the game to load. Test: `round194.cjs`.

- **Round 193:** the owner: more and finer detail on everything, no blob monsters, nothing cartoony; then: no faces on
  anyone, ever, only darkness or light with faint glowing shapes, a story reason for it, and better gore. (A) A new piece
  renderer (`tools/ink.mjs`, `kit.mjs`) and every figure redrawn with it: heroes and skins, 30 monsters, twelve Wardens,
  the Hollow Below's bodies, townsfolk, pets, busts, weapons. The sculpted bodies and `ossuary.mjs` are gone. (B)
  `faces.mjs`: heads are shells on darkness, each foe with its own glow shape; skulls are broken shells with one hollow.
  (C) The story: at the Fall every face went dark (a new card in the opening with the townsfolk's lights, the Vestry, the
  townsfolk's lines, lore, and chapter 10, where the Hollow Saint took them all looking for the Saint's). Text that showed
  faces, smiles or eyes was rewritten. (D) Gore: gibs, splats and pools redrawn, bodies tear into uneven wet pieces, blood
  falls in fine drops, Warden deaths on the full grid. (E) Places: a building kit (`build.mjs`); huts, houses, boats, rocks
  and trees in all five regions, all of Vael with its wall, dungeon furniture and street props redrawn; salt pans, fen fog,
  broken floor and the Nave's flood (smooth shores instead of tile squares). (F) Menus in stone and iron, every button icon, the
  level-up cards, the app icon, and all 370 gear pictures (`icons.mjs`: worn pieces, each set's emblem worked in).
  Rite effects (`energy.mjs`): blood, smoke, crystals, the Reckoning circle, a Warden's light. (G) The Hollow Below: a brighter floor, seams that branch and glow, violet light drifting
  over the floor. Test: `round193.cjs`.
- **Round 192:** the owner: massively improve the graphics of the entire game, close to the sprites they sent (their own
  Vesper sheet and two reference shots; the art stays original, nothing is copied). (A) Renderer: every sheet but `ui` on
  the fine 1 px grid with an ink finish (`setInk`), three new ramps, a build on worker threads and `ONLY=`. (B) Heroes and
  monsters: new bodies, stances, streaming capes and curved blades for the three classes; cloaks and belts on the robed
  monsters. (C) World: the `wild` sheet, woods past every bank, banks and shores that wander instead of stepping by tile,
  warm earth and olive grass, calmer Saltreach and Ashfields, light shafts, brighter regions with a deeper cool edge. (D)
  Dungeons: clean cracks, worn shades, broken slabs with growth; side walls in Stratum IV's own violet. (E) Vael: cobbles
  redrawn, buildings at full detail (they shipped one pixel a 2x2 block), soft mist in the Quiet Acre. A leftover pass
  (`chunkCanvas`) had been snapping all baked ground to 2x2; it is gone. Frame times in the crowd test match build 191.
  Tests wait for the game to load instead of a fixed time. Test: `round192.cjs`.
- **Round 191:** the owner: "All" (round 190's five) and a full pass for bugs, speed and polish. (A) Auto play and
  the seams: in two FOCUS fights the seam circles did 126 damage against 4,000-8,000 from shots (the pilot already
  steps out of circles). (B) `music_warden_hollow` (`tools/build-hollowmusic.sh`). (C) `ATK_EXTRA` gives a monster's
  Codex card a line past its attack list (the Hollow Saint's seams; Warden cards show it too). (D) The Undercroft:
  two floors photographed room by room (`rooms.cjs`); fine. (E) Soaks as the Vesper and the Anchoress: clean. The pass:
  see "After round 191"; one wording fix (the Hollow Saint's card no longer capitalises "Door Below" mid-sentence).
  Test: `round191.cjs`.
- **Round 190:** the owner: "All" (round 189's five). (A) The Hollow Below's own music. (B) The seams erupt in the
  Hollow Saint's last phase. (C) Candlemass re-run: fine. (D) The fen's reeds in clumps (smooth noise picks stretches of
  bank). (E) `menus.cjs` at all three phone sizes and large text: 0 text problems. Test: `round190.cjs`.
- **Round 189:** the owner: "All" (round 188's five). (A) The Hollow Below's own tiles: cracked dark glass on the floor
  (short jagged 2 px cracks with a violet fleck, about one tile in six) and a violet trim on the back wall's cap. (B)
  The Hollow Saint rises out of the seams (five new seams from under it, a ring and violet motes, seams near it flare
  for 3 s). (C) Shores: the fen's pools and grass and the moor's last per-cell picks moved to smooth noise; the salt and
  isle surf is a thin even foam line; fewer pebbles and marram on the isle and the Saltreach. Region props: a forced piece
  searches rings out to 5 tiles for clear ground, and the Weeping Reliquary keeps clear of a prop by its own width. (D) The Ossuary checked
  at the smallest phone with foes: fine. (E) The whole Warden table re-run (above). Test: `round189.cjs`.
- **Round 188:** the owner: "All" (round 187's five). (A) The Hollow Below's own floor dressing: glowing violet seams
  and empty robes. (B) Vael's ground pass (no speckle; tufts and pebbles in small clumps). (C) Our Lady of Nails 2000
  health. (D) The Ashfields' stubble from smooth noise. (E) Every room of all ten chapters photographed (`ALLZ=1`); the
  Ossuary floor lifted a step. Test: `round188.cjs`.
- **Round 187:** the owner: "All" (round 186's five) and polish the maps (the Saltreach's ground). (A) The Hollow
  Saint's voice (`tools/build-hollow.sh`: `roar_hollowSaint`, `fall_hollowSaint` from the game's own sounds). (B)
  Deaths of their own: `GORE_BY` (a monster's own death weights; the Husk falls to ash) and `CRUMBLE_BY.lostSaint`
  burn. (C) The whole Warden table re-run with FOCUS (see "After round 187"); the Hollow Saint was the outlier (one fight
  not won in 150 s), so 2300 health (2700) and keep 100 (120). (D) The dev WORLD tab's stratum picker reaches the Hollow
  Below (DEV.strat 4; the moor is 5). (E) `regionclip.cjs` builds HARD trips too (HARD=1) and checks every use spot is
  reachable from the camp; doors now pick a row with open ground in front (`dty` in `makeRegion`), and `spotReach`
  moves any walled-in spot (cache, wagons chest, bell, sheep) to the nearest reachable ground: 0 problems in 80 maps.
  (F) Map polish: calmer region grounds, a darker Ossuary floor (see above), `mapsurvey.cjs`. Test: `round187.cjs`.
- **Round 186:** the owner: "All" (round 185's five). (A) The Hollow Saint's own model (`hollow.mjs`, the Saint's
  body in ink with violet cracks, a violet halo, a dark shard in the back hand; `DEATH.hollowSaint` ash; `WDIE_FX`
  violet smoke). (B) Stratum IV's own foes: the Husk (common, an earlier Saint's grey robe, no halo, lunges; spirit
  family) and the Lost Saint (rare, rust-brown robe, dull halo, ember snipes and a ring; cleric family), in
  `COMMON_POOL4`/`RARE_POOL4`. The Hollow Saint is the stratum's Warden 40% of the time and earns THE HOLLOW SAINT'S
  HALO (`HALOS` id `ink`, ramp violet, cracked; stand frame 12; the `halostand` frames now follow `STAND_HALOS`).
  (C) Our Lady of Nails: 2200 health (was 2500), phase-2 volley 5 shots (6), ring 28 (36) every 5 s (4). FOCUS bench at
  XII with the Choir: 58 s and 50 s, health lost 2.1 and 1.8 (was 87/56 s, 7.7/6.0). (D) The tracker adds (LOOK) to a
  step counted by LOOK. (E) `regionclip.cjs`: forced pieces in `makeRegion`'s `put` step a tile or two aside when they
  would overlap; `put`'s picture box uses the frame's anchor and flip; people stand off a place's use spot; the stone
  circle is wider; the nets' boat goes down before its racks; the Weeping Reliquary keeps clear of props. Test:
  `round186.cjs`.
- **Round 185:** the owner: "All" (round 184's five). (A) `autobench.cjs FOCUS=1`: clears the crowd when the Warden
  spawns (and every tick after, its summons kept) and reports `wardenT` from the spawn. Full Burning Choir Saint at
  XII, 2 trials of 150 s each: Bellwright 33/30 s, Candlemass 60/44, Cardinal 30/57, Charnel King 33/77, Our Lady of
  Nails 87/56 (and the most health lost), Tide-Bishop 32/35, Organist 40/53, Ossuarch 44/44, Ash Widow 35/41,
  Doorkeeper 29/29. (B) Chapter 10 and Stratum IV (see "After round 185"). (C) The Doorkeeper re-checked at XX:
  setbal (WARDEN=, STRATUM=3, ONLY=choir, 60 s, 4 seeds, est): the Doorkeeper 221 s, the Ash Widow 217 s, the Ossuarch 309 s, so its 2600 health stays. (D) The Codex's world boss line adds LAST KILLED THERE (`agoText` from `SAVE.worldBossT`); the travel map lists every world boss of a
  region and, on the Saltreach card, the Abbey Isle's two (`ISLE: ...`, a short form when it does not fit). (E)
  `PHASE_ROAR`: every Warden says a short line at each phase outside the story (Stations, Vigils, world bosses, the
  yard), with its roar. Test: `round185.cjs`.
- **Round 184:** the owner: "All" (round 183's five). (A) The Doorkeeper as a world boss on the Abbey Isle at its door
  landmark (`WORLD_BOSSES` row `['door', 'isle', 'doorkeeper']`, only with `doorShut()`); its own call at half health
  (`WORLD_CALL_BY`: rings of shots; it calls risen and barrow-dead). (B) `WARDEN_MAT` bellwright rust, ladyOfNails iron
  (`GORE_COL`/`GORE_STAIN` rust and iron, splats `s_rust` on the brick ramp and `s_iron` dry filings). Hit spatter
  (`bleed`) now takes a material: a Warden's `WARDEN_MAT`, a foe's family's `GORE_MAT` (skeletons dust, spirits
  ectoplasm); the Saint still bleeds red. (C) The Codex's eighth section WORDS (`CODEX_SECS`, `codexList(7)`): one
  entry per chapter done, READ plays its message and its Warden's spawn and death lines and returns to the Codex; the
  rail's tab pitch shrinks to fit eight. (D) Stratum III's Wardens at Station XX against a full Burning Choir Saint at gear XX (`setbal.cjs` WARDEN=, 60 s, 2 seeds; est = seconds from the share of health removed; none died in 60 s): the Doorkeeper 397 s at 3000 health against the Ossuarch 273 s and the Ash Widow 280 s, so its health went to 2600 (2400 measured 238 s; runs move a lot). The auto pilot (`autobench.cjs` WARDEN=) fights the crowd first and is no use for this.
  (E) The yard's Warden tab shows a PHASE picker in place of DEATH (`game.yard.phase`): a Warden summoned at phase 2
  or 3 starts at 60% or 30% health with its later attacks (`wardenPhase`). Test: `round184.cjs`.
- **Round 183:** the owner: "All" (round 182's five). (A) After the door: `doorShut()`, `DOOR_BARKS` (most barks once
  shut), new first lines for Odile and Vane (`NPC_INFO.*.lines()`), the Crier's news (`crierEvents` field `d`), the
  title DOOR-SHUTTING in place of LANTERN-BEARING (`saintTitle`). (B) The Doorkeeper in `spawnWarden`'s list for Stratum
  III at Station XX and deeper once the door is shut (`DOOR_FROM`), titled WARDEN OF STATION N there; its halo
  (`HALOS` slate, THE DOORKEEPER'S HALO; `halostand` frame 11; the Vigil Roll's stands take a third row; Codex line).
  (C) `WARDEN_MAT` candlemass wax, cardinal gold: `GORE_COL`/`GORE_STAIN` wax and gold, splats `s_wax`/`s_gold` in
  `gore.mjs`, used by `wardenBleed` and `wardenMess` (gold is hidden by GORE OFF like blood). (D) The Saint's fall
  (`die`): a gold pillar, a blue ring on the floor, gold and blue motes rising, the body washing gold and a halo of
  pixels lifting away (`drawPlayer`), with `updateVparts` running in the dead state. No new screen. (E) `menus.cjs`
  photographs the story page, Codex lore, travel map and the yard (in the yard); all clean at 667x375 with large
  text. Test: `round183.cjs`.
- **Round 182:** the owner: "All" (round 181's five). (A) Chapter 9, THE DOOR BELOW (`STORY[8]`, `ending: true`, stratum
  III rooms, seed 31009, `FINALE[8]`, `STORY_HINT[8]`): from the cathedral, down to the door below the thirtieth
  Station. A new Warden, the Doorkeeper (`doorkeeper` in `tools/models/ossuary.mjs`: a stooped giant in a nailed
  robe, a small arched door for a face with an iron knocker ring and one gold light, stone fists; walk, three attack
  frames, `DEATH.doorkeeper` shatter): slam, crosses of blows at the Saint, a shockwave, risen called up; phases add a
  ring and then a spiral and barrage. `story: true` keeps it out of `spawnWarden`'s list; its title reads BELOW THE
  THIRTIETH STATION and its Codex card FOUND BELOW THE THIRTIETH STATION. `WDIE_FX` (gold light leaking), `WDIE_SETTLE`
  gold, `WARDEN_MAT` dust. (B) The old cheap death path (`dismember`, `splat`) draws the gore sheet's gibs, bursts and
  splats. (C) `wardenBleed`: a Warden drips on hits (at most every 0.3 s), leaves a splat for each tenth of its health
  and bursts at each phase. (D) The yard's DEATH picker (`game.yard.death`, `GORE_NAME`, `yardGeo().death`); the
  yard's foe grid sizes its rows to the longest tab (the sixth row of commons covered the notes). (E) Rain against
  the music, measured with `ebur128`: music_moor about -24 LUFS in game, rain was -29 and is now about -34 (`LOOPS`
  amb_rain 0.32), embers 0.42. A real phone check is still the owner's. Test: `round182.cjs`.
- **Round 181:** the owner: "All" (round 180's five). (A) The GORE setting (`opt('gore')`, `goreOpt()`, Graphics page):
  LESS keeps the deaths and body pieces but a third of the drops, half-strength wet splats and no gibs (bone gibs
  stay); OFF draws no blood, splats or gibs and every death becomes a dry `bones` collapse (spirits keep `ecto`,
  burning foes `ash`); `bleed` and the old `dismember` follow it. (B) Crumbles bleed (`crumbleMess`, called from
  `dismember`'s soft path): a melt spreads a pool (a `stain` gore entry), a burst throws blood and two splats, a heap or
  shatter bleeds a little, a burn scorches, a fade leaves violet; bone foes leave dust. (C) Chapter 8, THE LIT STAIR
  (`STORY[7]`, `ending: true`, stratum III open map, seed 31008, the Charnel King, `FINALE[7]`): Sister Hew has
  chapter lines (`REGION_NPC.hew.ch[7]`, goal `hew2`; any region person can take `ch: { chapter: { goal, lines } }`,
  read first in `regionTalk`, and its ! in `drawRegionMarks`), the newest grave (lore `i_graves` bumps `grave`), then
  the isle's door. The story list puts the state on the right when rows are short (eight rows on a small phone).
  (D) The Quiet Acre at 667x375 and 932x430: fine; its RISEN LEFT counter now skips illusions like its end check.
  (E) Wardens leave a mess when they settle (`wardenMess` from `wardenSettle`, `WARDEN_MAT`): blood Wardens a radial
  splat, splats, a spreading pool, spray and gibs; the Charnel King and the Ossuarch bones and dust; Candlemass and
  the Ash Widow scorch. Story and world-boss falls both get it. Test: `round181.cjs`.
- **Round 180:** the owner: "a revamp of the gore/blood... not just have every animation be the same with a skull
  flying out. Let's make like 10 different goresplosion animations and increase quality all throughout." Eleven
  deaths in `index.html` (`GORE_KINDS`, `goreStart`, `updateGore`, `drawGore`, `drawGoreGround`): burst (pieces of the
  body's own sprite fly out, `b_blood`), shred (small pieces and a cone of drops along the blow, a streak decal),
  cleave (cut on a slant: the top slides off, the legs fold, a jet from the cut), pop (the head flies, a jet from the
  neck), crush (squashed flat, radial splat), pool (falls, lies in a spreading pool, `s_pool` frames drawn live then
  baked), geyser (a jet from the neck while it falls), bones (skeletons: pieces heap and rattle, bone gibs, a skull
  half the time, dust), ash (burning kills: charred dark, then flakes rise and fall, scorch), ecto (spirits: the body
  rises in wobbling strips, violet splat) and bile (vermin: swells, then pops in green). `goreKind` weighs them by
  family (`GORE_W`, from `VOICE`) and the killing blow (`GORE_HIT`, set in `hurtEnemy`: crit, overkill, a blade, a
  burn, a non-bolt blow), and takes the last two picks less often. Body pieces are drawn straight from the sheet
  (`goreBody`, `goreChunks` on the grid of `crumbleCells`; mirrored and tinted copies are one canvas per sheet,
  `flipOf`, `tintKey`). Drops are 2x2 on the grid (`gush`, `p.g`), stretched when fast, most land close, and stain
  where they land (`p.st`; dust and ash leave none); hit spatter (`bleed`) is on the grid too. New sheet `gore`
  (`tools/models/gore.mjs`: gibs by material in four turns, splats, streaks, radial splats, pools, bile, ectoplasm,
  scorch, dust, burst animations; drawn at half size and doubled so it sits on the grid). Gibs tumble (`gibFrame`),
  stain on each bounce, and bake into the floor at 75%. The old path's head gib is gone (`dismember`). Sounds from
  `tools/build-gore.py`: `splat`, `clatter`, `pop`. `GORE_FORCE` (HS) forces one death. Test: `round180.cjs`.
  Found and fixed: the Quiet Acre (the opening's night fight, 76x58 tiles) failed to build about two times in three
  since its region code: `layoutOpen`'s 30-40 tile steps did not fit, a one-clearing path read `nodes[1]` and threw,
  and the game fell back to a descent map. Steps now scale with a small map (`sk`, 1 for descents and regions, so
  their maps are unchanged; `maps.cjs 40` clean). Past `GORE_CAP` live deaths no body pieces are made, and past
  twice that a death uses the old cheap burst.
- **Round 179:** the owner: "let's continue" (round 178's five). (A) Weather: it was drawn under the darkness layer, so
  at night it barely showed; `drawWeather` now runs after the glow pass, in screen space, and its count scales with
  the screen area (0.7x to 1.4x of 540x270). Ash is brighter (100 flakes, some two wide). (B) Weather sounds from
  `tools/build-weather.py` (synthesised, no pack): `amb_rain` follows `weatherK()` on the moor, `thunder` plays with
  each storm bolt (and far off when no foe is near), `amb_embers` during an Ashfields storm. `AUDIO.level` turns a
  levelled loop back on after a scene change (`A.set` had turned it off for good). (C) The pilot: `autoRegionGoal()`
  (the day's cache while full, then the nearest unfound landmark, never the door) when no foe is within 170 px.
  (D) The Codex lore page: regions in travel order (`loreRegions`), one row of six each with its count, and the
  summary lists LORE and PLACES per region (`SAVE.marksSeen`; regions not open read ???). (E) Chapter 7, THE FLOODED
  UNDERCROFT (`STORY[6]`, `ending: true`, `storyOpenN(k)`): offered by Odile once `SAVE.ending` is set; out on the
  isle talk to Sister Hew (`goal: 'hew'`), Brother Ansel (new, `REGION_NPC.ansel` at the fallen bells) and read the
  cloister's rule (lore `i_cloister` bumps `rule`); the flooded door leads to a Drowned Nave station (seed 31007,
  `FINALE[6]`), the Drowned Organist, the abbess's letters. The story page fits seven rows (row pitch from the
  panel's height) and a chapter that waits for the ending says so. Speaker names keep their capitals mid-line
  (`caseNames` adds `SPEAKER` names). Test: `round179.cjs`.
- **Round 178:** the owner: "All" (round 177's five). (A) Benchmarks: a full set at XII on HARD trips killed 170 (moor,
  48 s), 196 (fen), 81 (ash), 65 (salt, 24 s) against 175-283 in a descent; with `REGION_LOOT` 2x that is fair, so no
  change. (B) Storms: `stormOf()` picks one open region a day (the Crier calls it); its weather runs stronger and at
  `STORM.at` `stormTick` adds lightning on foes (moor), embers that burn foes (ash), a fog that closes the view (fen,
  isle) and full tide pools (salt, `tideK`); `room.stormK` forces one. Found and fixed: the mist and weather were drawn
  under the camera offset (only seen near the map's top-left); now in screen space. (C) Daily caches: `cacheKind(rg)`
  picks a landmark a day, a chest there (`room.cacheAt`, `openCache`, `SAVE.cacheDay`) pays gold and `CACHE_PAY.daily`
  of the region's daily; the landmark banner says when it is there. (D) Travel cards: `weatherGlyph` (2x pixels), STORM,
  a ! where a daily waits. (E) The Abbey Isle (`REGIONS.isle`, after the ending): SAIL from the Saltreach camp's boat
  (`sailIsle`, always HARD past Station V), coast ground (`salt` flag with `isle`), landmarks abbey, cloister, graves,
  bells, cells, needles and the flooded door, the new `salt/abbey` model (west front, arcade), Sister Hew, six lore
  pieces, the Ossuarch as world boss. World bosses at XII with a full set now take 49 s (Charnel King) and 68 s
  (Ossuarch). Found and fixed: the pilot used every interact spot but RETURN, so out in a region it talked to people,
  read lore and on the isle sailed home; it now skips people, lore, doors and the ferry. Test: `round178.cjs`.
- **Round 177:** the owner: "All" (round 176's five). (A) Region balance: `autobench.cjs` takes `REGION=` (a HARD trip
  at STATION; WARDEN= then summons a world boss). A full set at XII killed about 80 a minute in the Fen against 175-283
  in a descent, so region foes drop more (`REGION_LOOT`: 1.6x, 2x on a HARD trip); a world boss died in 20 s, so it has
  `WORLD_HP` (1.5x). (B) The opening at 667x375: the dialog box grows to fit its lines (`wrapW` by width, the whole line
  wrapped once), toasts move below the quest tracker (`game.trackR`), the Vestry is five lines, walk goals are short;
  the walk is about 2400 px (25-35 s). (C) Region dailies: the first of the three is `REGION_DAILY` (`rkill_`,
  `relite_`, `rmark_` + region; `REGION_SHORT`), counted in `killEnemy` and `regionTick`, shown on the travel map (TODAY);
  the day seed is hashed now (neighbouring days rolled alike). (D) `worldCall` at half health: region foes in a ring and
  `WORLD_CALL` attacks; the Codex Warden card says where a world boss walks (tag WORLD BOSS, `SAVE.worldBoss`).
  (E) `drawWeather` (`WEATHER`, `weatherK`, `room.weatherK` to force): rain, fog, ash, spray, coming and going over minutes.
  Region people's names no longer draw twice. Test: `round177.cjs`.
- **Round 176:** the owner: "All" (round 175's five). (A) The epilogue: with `SAVE.ending`, `EPILOGUE_BARKS` take most
  townsfolk barks, Odile and Vane have new lines, `saintTitle()` adds LANTERN-BEARING, and a slow `knell` rings in Vael
  every 38 s (`updateTown`). (B) HARD trips: from Station V cleared (`hardOpen`), the travel map's HARD button runs a
  region `REGION_HARD` (4) Stations past the best (`travelRegion(id, hard)`, `game.run.hard`, banner A HARD ROAD).
  Regions cap their density (`dens` at 1.6, pack size by Station VIII) so a deep region stays about 770 foes. (C) The
  travel map shows places found (`SAVE.marksSeen` per region, written in `regionTick`) and the world boss's state.
  (D) Tide pools: weed, crabs (critter kind `crab`, sprite `salt/crab`, sideways), and foes in a full pool move at 0.6
  (`tideFull`, `e.tideT` in `slowK`). (E) `drawWalkPointer`: during the walk an arrow on the screen's edge names the
  nearest person still to meet. Test: `round176.cjs`.
- **Round 175:** the owner: "All" (round 174's five). (A) The travel map: every gate's LEAVE VAEL opens state `travel`
  (`openTravel`, `renderTravel`, `travelTap`, `travelLayout`; `TRAVEL`, `TRAVEL_PIC`, `TRAVEL_CH`): four cards with
  the region's landmark, gate, lore found, YOUR CHAPTER IS HERE or OPENS WITH CHAPTER N, and GO. (B) The ending: the
  first time a Warden of Station XXX falls outside the Vigil and the story, `ENDING` plays (`SAVE.ending`). After THE
  LANTERN CHAPEL (`lanternLit()`) a lantern glow follows the Saint in descents. (C) Each belfry bell, when silenced,
  calls a Bell Ringer pack (THE BELL'S KEEPER). (D) The coast: `room.tides` (tide pools drawn by `drawTides`, filling
  and emptying over 40 s, `tideK()`; full ones join `room.water`), `room.lamp` (the chapel's lamp sweeps the cliff in
  the glow pass), gulls perched on boats, net racks and huts (the crows mechanism with `gull: true`). (E) Hares on the
  moor (`critters` kind `hare`, the pets sheet's hare). Test: `round175.cjs`.
- **Round 174:** the owner: "All" (round 173's five). (A) Region IV, the Saltreach (`REGIONS.salt`, sheet `salt` from
  `tools/models/salt.mjs`: chapel, hut, boat (upturned, wreck), netrack, stack, saltpan, marram; also bellframe,
  gatetower, frog, gull): a coast painter (sand track, salt crust, shingle, surf and grey sea), the salt-hut camp,
  landmarks (the salt huts, the wreck, the stacks, the salt pans, the Lantern Shore, the net yard, the Lantern Chapel
  as the door), `REGION_NPC` cass and keeper, six `REGION_LORE.salt` pieces, `RSIDE` gulls (30 dead on the beach,
  `questBump('saltdead')`), the Tide-Bishop as its world boss at the wreck. The West Gate (`gateOpen('salt')` once
  `storyN() >= 5`). (B) A sixth chapter, THE LANTERN CHAPEL (giver and turn Odile, region `salt`, steps cass, wreck,
  lanternfolk, Our Lady of Nails, Osanne's book). `STORY_MAIN` (5) is the story the Stations wait for: `storyDone`,
  the old-save upgrade in `storyN`, the recap's last line and its sound read it; `ensureQuests` offers chapters past
  it. (C) COUNT THE BELLS: three bell frames (`SILENCE`, goal `bells`) in the belfry's rooms (`storyPlace`, chapter
  4), gold marks on the minimap, a reminder after the Warden; Vane's outro tells the loop and Odile points to the
  coast. (D) Region music (`REGION_MUSIC`, loops `music_moor`, `music_fen`, `music_ash`, `music_salt`, `amb_wind`,
  `amb_swamp`, `amb_waves`, all CC0 from OpenGameArt, recipes in `tools/build-sfx.py`, credits in `docs/CREDITS.md`)
  and creatures (`room.critters` with `kind`: frogs, rats, gulls). (E) Gate towers by the South, East and West Gates.
  (F) The Codex lore page: a count per region and TAKE ME THERE on an unread page (in Vael, gate open). Tests:
  `round174.cjs`; `storyplay.cjs` silences the bells.
- **Round 173:** the owner: "All" (round 172's last five). (A) Region III, the Ashfields (`REGIONS.ash`, sheet `ash`
  from `tools/models/ash.mjs`: farm, mill (two sail frames), chartree, scarecrow, stook, furnace, cryptdoor, ashpatch,
  stubble): its own ground painter (dirt road, stubble rows, grey ash, burnt hedges), Ide's mill camp, landmarks (the
  burnt farms, the bell foundry, the abbey gallery (town2 `ruin`), the scarecrow rows with BURN, the plague pit with
  SEARCH, the black field, the abbey crypt door), `REGION_NPC` ide and collector, six `REGION_LORE.ash` pieces,
  `RSIDE` crows (burn 6) and tithe (the purse). Chapter 4 has `region: 'ash'`, steps ide, foundry, gallery (the last
  two are lore you read, `story: 3`). The East Gate in Vael (`gateOpen('ash')`, an opening cut in the east wall at
  `tk(720)`). (B) World bosses are a table (`WORLD_BOSSES`: Charnel King, Drowned Organist, Ash Widow), always drop
  a Hallowed piece (`rewardPiece(3, ...)`), and wait `WORLD_BOSS_WAIT` (20 min, `SAVE.worldBossT`, `worldBossWait`)
  before rising again. (C) A resting fire halfway along each region's track (REST heals fully). (D) Each chapter's
  last room is its stage (`FINALE` props and light round the message in `storyPlace`), and the story Warden rises
  in that room (`spawnWarden`). (E) The Toll bar shows the chapter's kills (`storyKills`). Tests: `round173.cjs`;
  `storyplay.cjs` knows the three gates and reads a chapter's story lore; it waits longer for the denser stations.
- **Round 172:** the owner: "All" (round 171's five) and, mid-round, a photo: "screen disappears when approaching this
  guy" (Sergeant Brask on the moor). (A) The bug: the interact label read `NPC_INFO[who].name`; region people are only
  in `SPEAKER`, so the frame threw and the HUD vanished. Fixed (falls back to `SPEAKER`) and pushed alone to master
  as a hotfix first. (B) Vael at true size: `TK = 2`. The town plan is written at the old size and doubled with
  `tk()`/`tkO()`/`tkPts()` (TOWN_SQ, STALLS, STALL_Y, roads, districts, walks, SITES); buildings and trees
  (house, tall, tavern, forge, cathedral, gate, mausoleum, tree, oak, fountain) render at model scale 2 through a new
  'lo' frame path: `R` in `models/town.mjs` renders at 2x on the 2x2 grid, hands back a frame one pixel a block so the
  hand-placed windows and roof courses keep their model coordinates (`dot`/`under` skip the scale on `fr.lo`), and
  `upFrame` in `sprites.mjs` blows it back up. People and small props keep their size, so offsets beside a stall or
  lamp stay as they were. Doors are now about the Saint's height (the cathedral's about three times). The town is
  2880x2176; `TOWN_RUN` (1.4) speeds the Saint up in Vael; the map copy is half size (`room.mapK`); more lamps,
  oaks, bushes, benches, carts and market clutter fill the bigger ground; walkers keep right and step apart
  (`wx/wy`, `lx/ly`, `sx/sy`). `?town` (tests) now starts past the opening (`&opening` to see it): many town tests
  had silently been sitting in the opening's dialog since round 171. The opening's city card is a far view; the title
  cathedral keeps its old size. (C) The Sallow Fen (`REGIONS.fen`, sheet `fen` from `tools/models/fen.mjs`:
  stilthouse, sunkhouse, belltower, sluice, reeds, willow, punt, post, lily, scum): a water-and-mud ground painter
  (boardwalk causeway, wadeable pools in `room.water` that splash, deep water beyond the banks), Old Tobe's punt-house
  camp, landmarks (the Choir's dam, the drowned village with a RING bell, the bell tower, reed beds, the causeway, the
  sunken chapel, the old sluice as the door), `REGION_NPC` tobe and marl (people take `sheet`/`npc` now), six
  `REGION_LORE.fen` pieces, `RSIDE` bell (ring the village bell) and eels (12 eel-men, `questBump('eel')` in
  killEnemy). Chapter 3 (THE DROWNED WAY) has `region: 'fen'`, steps tobe, dam, marl; Hollis sends you south. The
  South Gate in Vael opens onto the fen (`gateOpen('fen')`, chapter 3 on; `openTravel(id)`). (D) World bosses:
  `spawnWarden(id, { world: true })`: the Charnel King at the moor's barrows, the Drowned Organist at the fen's
  chapel (outside story runs); a world boss drops loot and Emberstones, opens no Station and raises no Waystone
  (`SAVE.worldBoss`). The moor's own commons: Barrow-Dead and Bog Hounds (`common.mjs`), region pools in
  `REGIONS[id].pool/rares`. (E) The opening is shorter, and characters after the first can SKIP THE OPENING
  (`SAVE.introSeen`, account-wide). (F) The Codex LORE page: a picture per piece (`pic`) and THE UNWRITTEN GOSPEL,
  N% WRITTEN. Test: `tools/tests/round172.cjs`.
  (G) The owner: "the campaign maps don't have enough mobs to complete the kill count". Measured: the stations held
  390-440 foes but the Warden comes at 90% of the Toll (elites weigh more), so chapters 4-5 (300 kills) could end
  short. Now a story station is 1.25x denser with more rare packs (`story` in `populate`), regions 0.6 (was 0.35),
  reading the message raises a horde (`storyHorde`, THE DEAD ANSWER), and after the Warden falls (`game.storyWardenDown`)
  `storyTick` raises waves near the Saint until the kill goal is met. Stations now hold 500-580 foes.
- **Round 171:** the owner: "make sure everything is proportional to the Saint; everything looks small and the Saint
  a giant", and "1-5" (approving `docs/STORY.md` as drafted; its open questions take the draft's defaults: keep the
  twist, Vane unaging, the names as written, the opening skippable). The owner chose: props and monsters now, Vael's
  buildings next round. (A) Scale: `tools/sdf.mjs` has a model scale (`setModelK`, `mk`): render() grows the scene
  and frame by MK (real detail, not stretched pixels), dot/pline/under take model units; `tools/sprites.mjs` sets it
  per anim from `MODEL_K` (person-sized commons: risen 1.5, crawler 1.4, acolyte 1.2, gravewarden 1.25, votary 1.3,
  silt wretch 1.4, gleaner 1.4 and others) and `PROP_K` ('sheet/anim': the moor's stones 1.6, barrows 1.7, gibbet
  1.45, tent, walls; the dungeon's organ 1.5, coffin 1.35, pews 1.25, sarcophagus, maiden, skull pillar). `MON_K` in
  index.html matches MODEL_K: r, hy, hr grow by k and melee reach by its square root. Anchors in common/ossuary go
  through `mk()`, props.mjs `put/has` scale too. New moor models: `wagon` (the convoy's, a broken wheel), `thorn`
  (wind-bent hawthorn), `sheep`. Rares (62-74 px) and elites were already in proportion. (B) The opening (new
  characters, `SAVE.walkStart`): `NARRATION` (seven pictures from the game's sprites, drawn by `drawNarration` under
  speaker `narr`, SKIP top right), `STORY_VESTRY`, the walk (`walk_vael` quest: Hollis, Pell, the Bookie, the Crier,
  `WALK_LINES`, `walkTalk`), the night (`WALK_NIGHT`, region `acre`: graves, a mausoleum, a pack of risen a
  clearing; it ends when they all lie still, `acreDone`), then Vane offers chapter 1; the tutorial's town steps
  follow the walk and its combat lessons run in the Acre. (C) The moor's chapter: chapter 2 (THE ODDS) has
  `region: 'moor'` and `steps` (camp, wagons, brask) before its station; Vane gives it; the Pilgrims' Gate (the
  road site's button, LEAVE VAEL, once chapter 1 is done: `gateOpen`, `travelRegion`) leads out; Wenna at the camp
  and Sergeant Brask by the barrows (`REGION_NPC`, `regionTalk`, marks in `drawRegionMarks`); six lore pieces
  (`REGION_LORE`, LOOK spots with a glint, `readLore`, `SAVE.lore`, the Codex's new LORE section); Wenna's flock
  (`RSIDE`, quest ids `rside_*`, counted only in that region); the barrow door (`regionDoorUse`) starts the station
  once the steps are done; the cathedral sends you to the gate instead. (D) The 1-5 list: crows on the gibbet and
  thorn trees, grazing sheep and seed fluff on the wind (`regionTick`, `drawRegionMarks`); the tally's own card for
  a region (BACK FROM THE HOLLOW MOOR, landmarks and lore found); the pilot opens a chest a chapter asks for
  (`AP.goal = 'chest'`); the dev menu's REGIONS tab (index 4; TOWN, PETS and DEBUG moved up one). Tests:
  `round171.cjs` (the whole opening and the moor chapter), story.cjs, storyplay.cjs and e2e.cjs follow the new flow.
- **Round 170:** "All" to round 169's list, plus the owner's new direction: a much deeper story told across an open
  world outside Vael (four outdoor regions, about twenty minutes each, each ending at a story station, with quests,
  side quests and lore). The owner chose: the world is the campaign (the five chapters become its stations; Stations
  I-XXX stay the endgame), one region a round, the story drafted by us and approved by the owner before it goes in,
  and all four regions (moors and barrows, drowned marsh, burnt farmland, salt cliffs). (A) `docs/STORY.md`: the
  draft for approval (the mystery of Osanne and the Saint, the order of regions and stations, the long prologue,
  each region's camp, main line, side quests, lore and world boss, the people, the build order and open questions).
  Nothing from it is in the game yet. (B) The Hollow Moor prototype, dev only (WORLD tab, stratum picker HOLLOW
  MOOR): `REGIONS`, `makeRegion` (called from `makeDungeon` when `game.buildRegion` is set by `newRun` from
  `game.nextRegion`): `layoutOpen` with a longer path (`o.mainN`, `o.pockets`) on a 196x148 map; moor ground painted
  in 2 px cells (grass, heather in whole patches, a mud track through the main clearings, the high moor shaded smooth
  from `dS`, a peat bank where it drops to walkable ground, a dark rim on every edge); baked tufts, heather, mud and
  out-of-reach gorse and stones; props (new sheet `moor` from `tools/models/moor.mjs`: standing stones, barrows with
  a stone doorway, cairns, gorse, boulders, dry-stone walls, a gibbet, a tent; plus town2 carts, campfire and dead
  trees); seven landmarks (`room.marks`, found within 120 px by `regionTick`: banner, chime, map icon; LANDMARKS n/7
  at the top of the HUD); the camp with a Waystone (RETURN: `finishDescent`, but a region clears no Station and counts
  no descent); the barrow door (sealed until the story is in); drifting mist (`drawRegionMist`); a third of the
  dungeon's monster clusters (`populate`); no Toll, no Warden, no suspend yet. (C) The five polish items: story
  play-throughs of chapters 2-5 (`storyplay.cjs`; found a done chapter re-offered when its old offer lingered, now
  guarded in `questTalk`/`questTargets`, and lower-cased one-word Warden names and chapter titles in objectives:
  `caseNames` adds quest titles and region names, one-word monster names join `CASE_TERMS`, and CAST, DASH, READ and
  others are sentence verbs); the town map's legend has PLACES and PEOPLE tabs (`game.mapTab`, `game.mapTabs`) with
  shorter unlock lines, so nothing is chopped at 667x375; the tracker drops IN VAEL in Vael; the Saint bar's hold tip
  in Vael names the next two things a level opens; a chapter recap card (state `recap`, `renderChRecap`,
  `chRecapTap`; time and kills from `game.chRecap`, set in `finishDescent`) replaces the banner, with TAKE ME THERE
  (stands the Saint where the next giver's TALK is the nearest button). A person with a ! or ? now wins the button
  over a place next to them (the interact picker).
- **Round 169:** "All" to round 168's list. (1) The town minimap draws today's dailies done (`dailyDone()`, "1/3")
  on a small plate by the Bounty Board's spot, with a bar under it; the town map's legend says DAILY QUESTS: N OF 3
  DONE for the board, and OPEN (not COMING SOON) for other open places. (2) The Saint level summary: `newRun` notes
  `game.lvStart` (not the yard); `enterTown` sets `game.lvUp` when the level rose and `update` opens state `saintlv`
  1.4 s into Vael (after the tutorial and NEWS). `saintLvRows` lists each level that opened a rite, a passive slot,
  a level gift or a title (rows in mixed case so names keep their capitals; three or four shown, then AND N MORE),
  then the talent points to spend or the next rite's level; TALENTS (when points wait), RITES (when a rite opened)
  and CLOSE. Toasts wait and the place card hides while it is open. (3) The locked stick has a dark rim (3 px,
  45%) so it shows on bright floors and a gold ring while held. (4) Elite packs: rare packs (every member is rare)
  and an elite pack's leader crumble; its minions are common types and die the old way, as they should. The old cap
  (six crumbles alive, and remains count for 8 s) made the last members of a big rare pack fall over: `crumbleRoom`
  now counts only moving crumbles (10) and fades the oldest resting one early past 14. (5) A story chapter played
  through by the pilot (`storyplay.cjs`: walk to the giver and press E, the doors, the fight, the message, the
  Warden, the Waystone, the tally, the summary, the ? and the closing scene) with every frame's text checked: no
  UNDEFINED/NULL/NAN. It found names lower-cased mid-sentence ("New quest: The waking.", "Equipped pendant of the
  fox", "Brother Ulm of the wax falls", "Talk to the bookie"): `named(tpl, ...names)` cases a sentence and puts each
  XNAMEAX/XNAMEBX back in title case (quest toasts, equip, buy, bounty, temper, enchant); elite banners use
  `titleWords`; BOOKIE, TOWN CRIER and PLUSH SELLER are case terms. The floating SAINT LEVEL N number over the Saint
  is gone (it covered the Toll; the bar's flash and the toast say it).
- **Round 168:** "All" to round 167's list. (1) `gainSaintXp` sets `game.saintUp`; `renderSaintBar` lights the track
  and swells a glow for 2.4 s, and in a descent writes SAINT LEVEL N! over it (above LEVEL UP! when that shows).
  (2) A locked stick draws a faint gold glow under its base (stronger while held). (3) Town audit: every still person
  against every place's use spot and every walker's route: only the pool's two villagers were close (22 px); they
  stand 36 px out now, and `townOverlaps` reports anyone still within r + 8 of a spot. (4) Messages: none wraps to
  three lines at the narrowest phone (the story hints reach two); chapter 1's hint no longer repeats the minimap line
  the find toast already gives. (5) Elite deaths in a real fight (`round168.cjs`: a golem pack with commons and the
  Saint shooting): the rubble read like another live golem, so a crumble starts with a white wash over its own
  colours (0.12 s) and its settled remains draw at 75%.
- **Round 167:** four reports from the owner. (1) Pell and the Plush seller stood 2 px from their stall's use spot,
  so TALK took the shop button: they and the Enchanter now stand 38 px aside, and the interact picker adds 12 px to a
  person's distance, so a place's button wins unless the person is clearly nearer (`round167.cjs` checks stall,
  plush, ench and forge from the front and beside the keeper). (2) UNDEFINED in story maps: `storyPlace` still
  toasted `C.goal`, gone since chapters became quests (round 151); it names the chapter's `read` goal now. Toasts
  wrap to three lines (`T0.lines`), and the sites toast says "N PLACES" past two. (3) The move stick: `opt('stick')`
  (`lock` by default, `follow`; STICK BASE in Settings, Controls): locked, a thumb within 64 px of the stick's spot
  starts there, anywhere else starts where it lands, and the base never follows; the knob stays on the ring.
  (4) `renderSaintBar`: in Vael a labelled gold bar where a descent's level bar goes; in a descent a narrower gold
  line one row under the level bar; both have hold tips (`BUFF_TIPS`). The Crier's plate stays above the HUD buttons.
- **Round 166:** two reports from the owner. (1) A story Warden was unseen through its opening lines: a spawning
  elite drew only a ring, and the dialogue holds the rise at 1.05 of its 1.1 s. `drawRising(e)` now draws any
  spawning `e.elite` (rares, elites, Wardens) sliding up through the floor line in 2 px steps, clipped at its feet,
  with dust (`vemit` 'dust'). (2) Elite deaths were the plain fall: now `bodyFalls` sends rares and elites (by kind
  or spawned tier; not Wardens or illusions; at most six at once) to a run-time crumble: `crumbleCells(e)` reads
  the standing frame once per look (cached in `CR_CELLS`) as 2x2 cells, and `updateCrumble` moves them by kind
  (`crumbleKind`: family from `VOICE` through `CRUMBLE_FAM`, overrides in `CRUMBLE_BY`): `heap` (bones fall and roll
  into a lumpy pile, `crLand`), `melt` (the body widens evenly while its columns sink into a lens of a pool),
  `fade` (motes rise, top first), `burst` (cells fly and bounce), `shatter` (8 px blocks fly and settle), `burn`
  (the body sinks into a band of fire, cells turn to embers, a little ash). Remains rest `CRUMBLE_REST` s and fade.
  `dismember(..., soft)` keeps the floor ring, cracks, soul and sound but drops gibs, the white burst and the gold
  beam (they hid the start). The level-up screen waits for a crumble too. `tools/tests/round166.cjs`.
- **Round 165:** "All" to round 164's list. (1) The Crier calls news once, the next
  time the Saint passes (`crierEvents(take)` against `SAVE.crierSeen`, noted quietly on
  the first town visit): a stratum opened, a deeper Station's Warden killed, a new Vigil
  record, with the character's name; the other townsfolk within 240 px hush while he
  calls. (2) `checkMark(x, y)` (7x6, outlined) ticks finished quests in the quest log,
  done goals in its detail, and done cells on the Bounty Board. (3) The crossbow ghost
  read as a white blur (the offset copies filled the bow); now the outline is cut out
  around the bow on one reused canvas (`GHOST_C`), the bow draws at 45% and its glow
  halves (`xb.hid`). (4) `wardenSettle(e)` on a Warden's last death frame: shake 3, a
  floor ring in its colour (`WDIE_SETTLE`), a low dust puff (FXR `dust`), `mslam`.
  (5) Town minimap at 667x375: pins are placed first and nudged apart, a site's dot
  hides under a pin on it, the Crier's bell steps aside from a pin.
  `tools/tests/round165.cjs` checks all of it. Running five test browsers at once got
  the container killed; run them one or two at a time.
- **Round 164:** "All" to round 163's list. (1) The Crier's calls draw on their
  own plate (`drawCrierPlates`, after the site and quest marks: navy, gold rim, a
  tail to him, kept on screen); his plain bark text is skipped while he calls.
  (2) `crierLine(q)` says DONE for a finished quest and C OF N for a started one;
  ALL DONE TODAY when every daily is done. (3) `crierNews()` puts a gold bell
  (`MAP_ICON.bell`) on the town minimap at the Crier while today's call is unmade.
  (4) The crossbow ghost (`drawFloatBowGhost`) adds a pale 1 px outline (tinted
  copies offset four ways) under the bow at 50%. (5) Walkers by the fountain were
  checked over 30 s: closest pair 8 px, one close pair in 1,260 samples, so the
  routes were left alone. `tools/tests/round164.cjs` checks all of it.
- **Round 163:** items 2-5 of round 162's list (the owner is fine with the
  Vesper's daggers: one is always in front, one behind). (1) After the actors
  draw, the crossbow is drawn again at 55% when a prop or foe in front of it
  (larger y) with a picture 34 px+ tall covers its middle. (2) Site markers sit
  `SITE_MARK` (54, was 42) px over the site's foot; the quest ! over a site moves
  with them. (3) Warden remains dim to 35% over a minute after they settle.
  (4) Once a day (`SAVE.crierDay` against `dayKey()`), the Town Crier stops when
  the Saint is within 150 px, rings and calls the day's quests and the weekly
  one as barks, 2.8 s each.
- **Round 162:** "All" to round 161's list, plus the crossbow. (1) `updateCrossbow`
  keeps the crossbow at least 32 px to the aimed side (38 px when level) and a
  little lower, so aiming up or down no longer parks it over the head; idle it
  sits 26 px behind. (2) After `checkBuild` reloads, `sessionStorage['hs-updated']`
  makes the town toast UPDATED TO BUILD N. (3) The Enchanter wears deep teal
  (`deepTeal`, `tealHood`), stands 26 px right of her stall's middle facing left
  (the stall marker covered her head), and her book has a flickering light and
  rising motes (in `update`). (4) A Warden's settled remains (`f.soul`) draw in
  the floor pass, without a shadow, so the Saint walks over them. (5)
  `townOverlaps` flags walker routes within 30 px of a standing townsperson; the
  market loop now runs along y 545 (was 500, along the stall fronts) and the west
  lane starts away from the gate guard.
- **Round 161:** "All" to round 160's list, plus the owner's ask to clear the
  Ashen Altar's front. (1) The fence across the altar yard's front is gone.
  (2) The Enchanter stands at her stall (`CAST.enchanter`, town2 `enchanter`,
  `NPC_INFO`, `NPC_BADGE`, `NPC_ROLE`; `SPEAKER.enchanter` has her sprite, so her
  lines get a portrait). (3) `townOverlaps()` also checks small props (same row
  or two tall ones overlapping); the two hay bales were the only clash.
  (4) Dialogue lines are always sentence case (`renderDialog` cases a line with
  a full stop added, then drops it). (5) Warden remains stay until the level is
  left (`WDIE` has no fade; the soul rises once after `hold`). (6) `checkBuild`
  runs every 4 minutes too; in a descent, a menu or a conversation it only sets
  `game.newBuild`, and `update` reloads once back to plain play in town.
- **Round 160:** the owner got stuck in an empty dialogue box at the Enchanter's
  stall (site quest). The screenshot showed the 34 px portrait box of builds
  154-156, where a speaker with no town sprite (the Enchanter) threw on
  `npc.npc.endsWith` after drawing the box, so no text drew; build 157+ no longer
  does that, but now `renderDialog` guards the portrait (try/catch, `logError`),
  reads a missing line as empty, the dialog tap closes a broken scene and
  survives a throwing `then`, and `update` drops back to play if the dialog is
  gone. `story.cjs` checks a no-portrait speaker, a missing line and a throwing
  scene end.
- **Round 159:** the owner sent a shrine standing on a block of wall (an open
  map's ring clearing has wall in its middle, and shrines and chests went to
  the zone's centre unchecked). Shrines and treasury chests now move to the
  nearest tile of their zone with a 5x4 clear area (3x3 at worst). `place()`
  in `makeDungeon` now refuses a prop whose tiles are already solid, or whose
  drawn sprite (`picRect`) would overlap another by more than 4 px on the same
  row, or two tall (40 px+) props overlapping by over 20% (`clips`); shrines
  and chests are exempt. `HS.propClash()` lists clips on the current map and
  `tools/tests/clip.cjs [maps]` runs it over both map kinds in all strata
  (150 maps: 0 before shipping; it was hundreds: pillars stacked on pillars,
  coffins and crates side by side, crates in torch stands).
- **Round 158:** the owner asked for each Warden to die its own way.
  `tools/deaths.mjs` builds 16 death frames per Warden from its standing frame:
  the frame is chunkified, read as 2x2 cells, and a small simulation moves the
  cells (`melt` with a pool and kept colours, `heap` of bone chunks dropped
  bottom-first onto a height map with a roll-outward rule, `ash`, `burn`
  (sinks into a climbing fire band), `shatter` (Voronoi pieces, cracks first),
  `sink`, `hollow`); frames carry `fine` so the chunky pass leaves them. Kinds:
  Candlemass melt into wax (live `flameTongue` candles on the pool gutter out
  at 66%), Tide-Bishop melt into seawater, Ossuarch heap, Ash Widow ash,
  Charnel King burn, Lady of Nails shatter (strong), Bellwright shatter (slump),
  Organist sink, Cardinal hollow (mitre kept). In the game `wardenDies(e)` marks
  the fall (`f.wd`): `WDIE` (0.15 s a frame, hold 1.6 s, fade 0.9 s), per-frame
  sounds and particles in `WDIE_FX`, no gibs. The level-up screen waits until
  the death has played; the death keeps playing under the Warden's last lines;
  the Waystone rises 64 px to the side. `round158.cjs` photographs each.
- **Round 157:** the owner wanted portraits with big pixels, like the figure in
  the bag, then said yes to round 156's items 2-5. (1) The sculpted busts are gone
  (`npcBust` removed): `renderDialog` draws each speaker's own sprite at 2x in a
  52 px box, centred on the head (`spriteBust(sheet, anim)`: `hx`, `hy` = 36 px
  over the feet, so tall hats crop off); Wardens stay 1x from the top of their
  frame (`monBust`). (2) The Warden's name banner waits in `bossIntro.banner`
  until its lines end. (3) A weekly quest (`WEEKLY_POOL`, `weekKey` from
  Monday, id `weekly_<monday>`, `WEEKLY_PAY` 2000 gold and 2 Tears) as a fourth
  cell on the Bounty Board, in the tracker and the log. (4) `STORY_HINT`: a
  toast per chapter at 3.8 s for its one new objective; plainer objective text
  (NAMED FOES, CAST YOUR RECKONING, FIND THE LEDGER). (5) `voice_lo/mid/hi`
  from `tools/build-voices.py` (synthesised murmurs) play quietly as each
  townsperson's line opens (`VOICE_OF`: register and pitch per speaker).
- **Round 156:** owner reports. (1) A story Warden's first lines played over an
  empty room: play is paused under the dialogue, so its `spawn` rise never ran.
  The entrance block in `update` now advances `e.t` (to 1.05) and `animT` in
  real time while the Warden speaks. (2) NPC busts were too smooth: `npcBust`
  now runs `chunkify` (the ui sheet is fine, so it is not done for it) and places
  eyes, brows and mouth as whole 2x2 cells.
- **Round 155:** the owner said "All" to round 154's list. (1) Wardens speak with
  a portrait: `monBust(id)` finds the top of the monster's first walk frame and
  its head's middle once (cached in `MON_BUST`) and `renderDialog` draws it at
  scale 1 in a 50 px crimson box. (2) The Bounty Board lists today's dailies
  under the bounties (`drawBoardDailies`, `dailyLeft()` to local midnight; the
  bounty rows are 40 apart now). (3) Busts: head left of centre, held props
  left out (`pose.noProp`), haloed townsfolk at 1.9x lower down, a second
  blink frame shown 0.13 s in every 3.7 s. (4) Minimap pins: the nearest four
  only, 4x7 px. (5) Chapter one: plainer objective text, the town tracker shows
  only WALK INTO THE CATHEDRAL and a count, and a toast points at the pink mark
  on the minimap 3.8 s into the first chapter.
- **Round 154:** the owner said "All" to round 153's list. (1) Quest pins on the
  town minimap (`questTargets()` feeds both the marks over heads and `questPin`).
  (2) A story Warden's entrance: `game.bossIntro` is set at spawn; while its
  lines play the view eases toward it (`game.camOff`, added in `camFollow`,
  eased in `update`) and the room darkens (dim 0.3, `layerBreak` first), then
  eases back. (3) Daily quests: `DAILY_POOL`, three a day picked from the date
  (`dayKey`, `game.dayKey` overrides it in tests), ids `daily_<day>_<i>`, the
  goal stored on the quest (`q.g`), offered by `ensureDailies` once the story is
  done and the bounty board is open, counted outside story runs, paid at once
  (`DAILY_PAY`: 400 gold, 3 Emberstones), yesterday's dropped; tracker (gold
  diamond, listed last) and quest log (listed first). (4) The ! over a
  townsperson rises 14 px while their name label shows. (5) NPC busts:
  `npcBust(id)` in `townfolk.mjs` rebuilds `person()`'s scene (`pose.raw`)
  scaled 2.3x about the head, 34x48, ui `bust_<id>` for ten townsfolk;
  `renderDialog` draws one when it exists (`SPEAKER.bust` maps Cinder to
  `priest`). `story.cjs` checks the entrance, dailies, pins and a bust shot.
- **Round 153:** the owner said "All" to round 152's list. (1) Side quests give
  a look (`reward.look`, a tag added to `looks().own`; dyes `iron` and `sand`,
  bolt trails `relic` and `ash`, dash trails `oldash` and `forge`, each with
  `earn: 'q:<quest>'`; the Plush stall says EARNED BY FINISHING A QUEST). (2)
  `questFanfare(big)`: a gold ring, sparks and a chime on each objective and
  quest done. (3) A second wave in `SIDE` (`wave: 2`: Hollis ten reforges,
  Brother Cinder five Wardens, the Plush Seller forty elites), offered once
  Station X is cleared; side quests now count anywhere but story runs. (4)
  `drawBossSay` keeps the plate inside the view and under the top band, its tail
  pointing at the Warden (up when the Warden is above it). (5) A tap on the
  tracker folds it to titles (`SAVE.trackFold`, `game.trackR`, `pointerDown`).

- **Round 152:** the owner said "All" to round 151's list. (1) The pause tile is
  QUESTS; the story page has a second tab, the quest log (`renderQuestLog`,
  `questLogTap`, `questInfo`), listing site and side quests with status, goals
  and READ. (2) A story Warden's phase line draws in a speech plate with a tail
  (`drawBossSay`) and plays a short cry. (3) Side quests (`SIDE`: Old Barnaby,
  Brother Pell, the Town Crier), offered by `ensureQuests` once the story is done,
  counted in any Station descent (`questBump` skips them in story runs and in
  town), handed in to the giver (`sideTurnIn`: gold, a piece at the best item
  level, Emberstones for Pell's). (4) `bannerSoon` holds a reward banner until the
  district card fades, and a district card starts after a showing banner. (5) While
  a Warden lives, the tracker shows only its row.

- **Round 151:** the owner asked for a deeper story, more Warden dialogue, quests
  given by NPCs (! and ?), objectives such as kills and rites, a tracker on the
  left (after a reference screenshot), rewards, no free hits before a Warden
  speaks, and guided quests for each town site as it opens. Done: quests in
  `SAVE.q` (`qOffer`, `qDef`, `questBump(key)`, `ensureQuests`, `questTalk`,
  `storyTurnIn`); story chapters have `giver`, `turn`, `goals` (`read`, `kills`,
  `rites`, `elites`, `chest`, `pen`, `dash`, `warden`; counted only in that
  chapter's own descents, kept between tries) and `reward` (gold and gear of
  rarity `ri`, rolled at Station I). The cathedral starts a chapter only once its
  giver has given it. Scenes are longer; each Warden has `spawn` lines (played at
  once in `spawnWarden`, so the scene starts before another blow), `phase` lines
  (`game.bossSay`, over its head, no pause) and `death` lines (`sceneSoon`, real
  time, waits for a free screen). Site quests (`QSITE`): a ! over a newly opened
  site; the first visit plays its guide, gives its gift (forge 6 Emberstones,
  Enchanter Emberwake's three ingredients, altar a Chrism, stall and pool gold)
  and asks for one use (`buy`, `talent`, `wager`, `reforge`, `enchant`, or a
  visit). Sites already open when a character first runs this build are skipped
  (`SAVE.siteMet`). Dialogue is cased as a whole line before it types out (the
  owner saw `There Is a Wall` turn into `There is a wall`). Tracker:
  `drawQuestTracker` under the HUD's left block; marks: `drawQuestMarks`.

- **Round 150:** the owner asked for a short campaign (about 30 minutes) that
  explains the story and must be finished before the Stations open. THE FIRST
  DESCENT: a prologue on waking (Odile, Vane) and five chapters (`STORY`):
  The Waking (Undercroft, Mother Candlemass), The Odds (Undercroft, the Hollow
  Cardinal), The Drowned Way (Drowned Nave, the Tide-Bishop), The Wall of Names
  (Ossuary Spire, the Ossuarch), Count the Bells (Undercroft, the Bellwright).
  The thread: the Choir rings the bells at each return to wipe the Saint's
  memory, because a Saint who remembers stops the crowds coming; the Saint finds
  messages in their own hand, a drowned earlier Saint, the wall of names and
  Vane's signed order; silencing the Bellwright opens the Stations. Each chapter
  is a Station I descent on a fixed seed with a scene in Vael before it
  (`beginStory`), a message in the far room (`storyPlace`, candles, a gold light,
  a rose minimap mark; the Toll's Warden waits until it is read), the chapter's
  own Warden with a line when it appears, no Station unlock (`wardenSlain`,
  `finishDescent`) and a closing scene back in Vael (`storyOutro`). Scenes are
  `playScene([[speaker, text], ...], then)` (`SPEAKER` for portraits, also in the
  Wound). The STORY page (`openStory`, pause tile STORY, and the cathedral doors
  until the story is done) lists the chapters with BEGIN/PLAY AGAIN and READ.
  `storyN()` treats any cleared Station as the story done, so older characters
  keep their Stations. Test: `story.cjs`. The story text is a first draft: the
  owner may want to change names, beats or lines.

- **Round 149:** the owner said "All" to round 148's list. Bats squeak once a
  flight (`chirp`, very quiet), are a size larger with a rim of light; rats run
  out of cracks at the foot of side walls and back (`crackRats`, drawn with the
  critters); embers rise off Undercroft torches (`drawAmbientGlow`); wall
  shadows on the rock are darker and shade the corner past a wall's end.

- **Round 148:** the owner said "All" to round 147's list. (1) Bats: `drawBats`
  (air pass, pixel art in 2 px cells, a flight of 1-3 every 14-32 s) and eyes that
  shine and blink from cracks in the rock (glow pass, hashed per 48 px cell).
  (2) The gravestone ring and the wayside altar carry a soft light. (3) The town
  was checked: its camera stops at the walls, so it has no dark edge to fill;
  nothing changed there. (4) Nave seams are longer and more common, and each
  drips at its foot (`room.seeps`, from `bakeRock`). (5) Walls cast a shadow
  onto the bedrock outside them (end of `bakeWallEdges`). Perf unchanged.

- **Round 147:** the owner said "All" to round 145's list. (1) Motes drift over
  the bedrock (`drawAmbientGlow`: one per hashed 32 px cell, no state; warm dust,
  sea spray or ash by stratum; fewer under `LOWFX`); `bakeRock` returns its
  distance map, kept as `room.rockD`. (2) The Nave's rock seeps water down a
  few seams; the Ossuary's holds faint skull heaps. (3) Set pieces `well` (prop
  `drywell`) and `graves` (six `gravestone` props round a candle, all or none).
  (4) The fallen column's broken ends are jagged, with more rubble. (5) South
  ledges show a short rock face instead of dropping to black. Perf unchanged.

- **Round 146:** at the owner's request auto play pays in full: `AUTO_CUT = false` sets `AUTO_PAY` to 1 and hides
  every line about the cut (Descent panel, icon tip, pause toast, tally, the turn-on question). Remind the owner now
  and then to turn it back on (see the preferences).

- **Round 145:** the owner said "All" to round 144's list. (1) Side walls: a
  room's long side wall (16+ tiles) gets two torch stands at its thirds, and
  open maps do the same; side walls have no face in this view, so the hanging
  chains (the unused `hangchain` art) went to the back wall, one either side of
  a banner in bays 6+ tiles wide. (2) Two set pieces for open clearings: plan
  `altar` (the altar, a candelabra either side, candles before it) and plan
  `fallen` (a standing pillar and its fallen twin, new prop `fallencol` in
  `props.mjs`; `drawProp` now honours `p.flip`). (3) Open-map walls vary
  (`planRun(..., vary)`): a one-bay wall is a window, a banner or a statue
  alcove with candles at its foot; longer walls may start on a statue. (4) Loose
  bones and weed gather at the foot of walls (`litter()` in rooms, the zone's
  rim tiles in open maps); one in four lies out on the floor. (5) Floor seals
  mark elite rooms, shrines, treasuries and bare halls (plans empty, grid4,
  pillars), no longer a 60% roll; in an empty clearing the seal lines up with
  the middle of the back wall when that is within 4 tiles.
  Then the owner sent a screenshot of the black space beside an open map and
  asked for something there: `bakeRock` stamps cracked bedrock over every solid
  tile that is not a wall face (three tiling patterns from `rockPattern`, cached
  in `ROCK_PAT`, dimmer with distance from the floor) and sets a few faint old
  bones in it (more in the Ossuary).

- **Round 144:** the owner asked for a graphics check on maps (stained glass
  clipping over pilasters; statues, pews and torches placed at random). Every
  straight back wall is now planned once (`planRun`, `wallRuns` in
  `makeDungeon`): pilasters evenly spaced about 6 tiles apart, and from the
  middle outward, mirrored, a stained-glass bay (a torch stand either side), a
  statue bay (the wall above bare, sometimes an urn either side), a banner bay,
  and so on; organs and bone shelves stand in statue bays in the Nave and the
  Ossuary. The bake draws pilasters and windows from the same plan, centred in
  each bay, so a window never touches a pilaster. Room maps split the wall at a
  north door (two knights still guard it); open maps split runs where the
  clearing changes and leave short stepped walls bare. Open maps: long side walls
  get one torch at their middle, crates sit only in real inside corners (not on
  the steps of a diagonal wall), and the pillars and ruins plans are mirrored.
  Pew rows are placed whole or not at all. New survey tool:
  `tools/tests/survey.cjs <outDir> [seed] [strata] [kinds]` photographs the
  middle and back wall of every room.

- **Round 143:** the owner sent a phone screenshot: the bolts were too big and
  blocky for the crossbow. On the 2x2 grid the thinnest shaft plus outline came
  out about 6 px tall, and the game rotates bolts, which made the blocks
  stair-step. Bolts now render on fine 1 px pixels (`fine()` in `vfx.mjs`,
  `f.fine` skipped by `sprites.mjs`'s chunky pass) with a 1.5 px shaft; premium
  bolts are 1.1x the plain one (was 1.35x).

- **Round 142:** the owner said "All except 5" to round 141's list. Pell's stall
  shows the Sanctity pill and colours its stock by it (`sanctPill`); ground
  labels, the pickup toast and auto sell compare Sanctity, not the item score;
  unopened chests and unused shrines pulse on the map and the minimap points to
  ones left behind; the Glass Moth, the Rose Moth and the Stone Cherub have
  front-facing models of their own. Test: `round142.cjs`.

- **Round 141:** the owner said "All" to round 140's list. The bag's BETTER/WORSE
  pill now comes from your Sanctity with and without the piece and shows both
  numbers (`sanctIfWorn`); wearing a piece toasts the change; the pilot dashes
  out of homing shots instead of stepping across each; all 15 sets and a plain
  build per class ran alone at Station XII (see Next steps) and the Sanctity
  weights moved to match play. The worker restarted mid-run once; the Anchoress
  runs were redone. Test: `round141.cjs`.

- **Round 140:** the owner asked for Sanctity to count everything that makes a
  hero stronger, not only item levels. Your Sanctity is now gear Sanctity times
  Might (`mightParts`), the Station's need is on the same scale (`stationNeed`),
  and tapping Sanctity in the bag shows the breakdown. Gear power, item
  Sanctity, drop Sanctity and temper costs are unchanged. Test: `round140.cjs`.

- **Round 139:** the owner said "All" to round 138's list. The Descent panel's
  footer shows the last run (`SAVE.lastRun`, `lastRunLine`); Reckonings that
  need a way of playing have a line in the Rites panel and on their Codex card
  (`PLAY_TIP`); Aspersion has a burst; bolts fired during the Hundredfold and
  the Hundred Splinters count as that Reckoning (Rubrics too); the pilot handles
  each class's pool and dash Reckonings by kind. Station XII alone, 8 seeds:
  only the Glass Martyr was behind; tuned (see Next steps). Test:
  `round139.cjs`.

- **Round 138:** the owner said "All except 5" to round 137's list and asked for
  very light sounds. The pet sounds and buff chime now sit about -40 dB (under a
  menu tap; `VOL` buff 0.06, chirp 0.06, bleat 0.08, puff 0.1) and the chirp is
  lower (2-3 kHz). A tally of damage and kills by source (`run.dmgBy`,
  `run.killBy`) found the Font's and Stride's Reckonings unused by the pilot; it
  now fights inside the Great Font and dashes through Pilgrimage of Fire. The
  minimap points to a Warden (then the Waystone) out of its view. All 15 sets
  through the pilot at Station XII (see Next steps). Test: `round138.cjs`.

- **Round 137:** the owner said "All" to round 136's list. All 15 sets through
  the pilot on fixed seeds (see Next steps): `low6.glass` 1 (was 0.7) and
  `low6.iron` 0.8 shipped; a card's low line reads NO EXTRA DAMAGE AT 6 PIECES
  for a factor of 1. Hold tips on the two auto icons; a deferred tap on the play
  screen was lost (the HUD's own buttons are handled in `pointerDown`), fixed with
  `hudIconTap` on release. Pet cues: the Finch's chirp, the Lamb's bleat and green
  ring, the Mouse's puff and embers, the Cherub's clink and grey ring (sounds from
  `tools/build-pets.py`). Damage numbers re-check their spot each frame and small
  ones take part, so a blade storm's numbers no longer stack (`round132.cjs` now
  0 text problems). `round129.cjs` and `round130.cjs` still expected round 135's
  Font 0.78; updated. Test: `round137.cjs`. An Anchoress soak run alongside other
  tests stuck on a dropped sheet load; alone it was clean.

- **Round 136:** the owner said "let's continue", so round 135's five suggestions
  were done: the Drowned Font's slow pilot runs explained and tuned (see Next
  steps), `SEED=` for `autobench.cjs`, a hold tip on the Toll bar, NEWS tabs
  for the last three builds (`newsBuilds`, the panel sized for the longest),
  and a soft synthesised chime as a buff icon appears (`buff`,
  `tools/build-buff.py`; pets' clocks and a buff back within 4 s stay quiet,
  `BUFF_SND`). The Anchoress and the Bell Crow keep their capitals in text.
  Test: `round136.cjs`. Every test, `menus.cjs` at three sizes (and
  `TEXT=large`) and a soak per class were clean (`round132.cjs` reports one
  text problem on the old build too).

- **Round 135:** the owner said "All" to round 134's list. The Nails, Choir and
  Font low-Station numbers nudged from 5-run pilot data (see Next steps); a
  hold tip on the Zeal bar; the stall's tap line in gold with an arrow; a NEWS
  tile on the pause screen that reopens this build's notes (WHAT'S NEW was
  chopped at 667x375, so the tile is NEWS). Test: `round135.cjs`. The Pages
  deploy (run 43798038952) passed on the first try with the Node 24 actions;
  the retry step was skipped. Every test, `menus.cjs` at 667x375 (and
  `TEXT=large`) and a soak per class were clean.

- **Round 134:** the owner said "All" to round 133's list. The Glass Martyr's
  slow pilot runs (and every earlier pilot set comparison) came from
  `autobench.cjs` never equipping a set's rites; it now does, and all 15
  sets were rerun (see Next steps). Also: the BUFF ICONS setting (Controls:
  all, no pets, off), pets on a disc of their colour in the buff row, and the
  title screen says UPDATED TO BUILD N after an update. Test: `round134.cjs`.

- **Round 133:** round 131's deploy failed with a 504 from GitHub's Pages API
  (round 132's deploy went through, so the site was current). The workflow
  now uses the Node 24 actions and retries a deploy once. The owner said the
  Vesper "feels great" and picked 1-5: the pilot fights closer as the
  Anchoress; the storm icon is two crossed blades (`stormGlyph`); a set
  piece's card in the stall opens its set; pet clocks for the Lamb, Wisp and
  Bell Crow. Test: `round133.cjs`.

- **Round 132:** the owner said "All" to round 131's list. Buff icons for
  Hunger, Bone Ward and the Still Cloak (held), the Long Descent's crits
  (held, with a count) and the Vesper's blade storm (timed); held icons
  have a full rim; new icons fade in with a pop; the streak plate has a hold
  tip. The pilot measured at Station VI for the Vesper and the Anchoress
  (see Next steps; nothing tuned). menus.cjs caught a Drowned Font card
  running off the screen in Pell's stall: the stall's cards and the item
  popup now pass `maxY`. Test: `round132.cjs`.

- **Round 131:** the owner said "All" to round 130's list. Nails low-Station
  factor at six pieces; the Glass mix on Candlemass rechecked; a shorter
  card line ("Station VI or lower: +60% damage (fades by XII)."); hold a buff
  icon for its name and text (tip under the icon, closes after 3 s in play);
  a knell and kill sound as a streak reaches 10. A script edit first matched
  `{ id: 'ward', ...}` in the rite tables instead of `BUFFS` and wrote into
  seven wrong objects; caught in the diff and redone inside the `BUFFS`
  block only. Test: `round131.cjs`.

- **Round 130:** the owner picked 1, 2, 3 and 5 from round 129's list and asked
  for buff icons in play with a clock-like countdown from colour to grey.
  **Buffs:** `BUFFS`/`drawBuffs` (see CLAUDE.md): the shrine, the
  Reckoning, Martyr's Ward, Shadow Cloak, Antidote, Mending, the shard ward,
  Splinter, the ember relic, the Stride's window and dodge guard, the
  Psalter's window, Blood Rush, Blood Frenzy and Cadence (with stacks),
  Aegis and Iron Vigil. **Cards:** the low-Station factor is written on the
  set cards ("At Station VI or lower: +60% damage, fading out by Station
  XII."). **Balance:** see Next steps. Test: `round130.cjs`.

- **Round 129:** the owner picked 1, 2 and 5 from round 128's list.
  **Station VI:** `SETK.low` and `SETK.low6`, a per-set damage factor at
  Station VI and below that fades out by XII (`setFoeK`); see Next steps.
  **Wardens of Strata II and III** measured for every build (setbal now
  takes `STRATUM=`), with small `SETK.boss`/`boss6` nudges for the slow
  mixes. **Nudges from round 128** rechecked and kept. Test: `round129.cjs`.

- **Round 128:** the owner picked 1, 2, 4 and 5 from round 127's list.
  **Warden mix number:** `SETK.boss6` (six pieces; `boss` keeps 4-5), its
  own card line ("... INSTEAD."); Font 4 + Choir 2 went from 27 s to about
  40. **Wardens:** see Next steps. **Streak:** the live kill streak moved
  into the plate under the Zeal bar (STREAK with n/10, CARNAGE n with its
  gold at 10, time left draining along the foot); the bar under the gold is
  gone. **Censers:** the Void has a gold rim round its orb, the Dread green
  flames over the skull; both glow brighter (`thGlow` alpha 0.6).
  Test: `round128.cjs`.

- **Round 127:** the owner asked for a full balance pass "as close as
  possible across the board", more base defence for the Vesper ("dies very
  easily"), and the kill-count banner (they called it RAMPAGE: it is the
  CARNAGE banner) moved under the Zeal bar as a small plate. **Carnage:**
  `game.carnageNote`, a plate as wide as the Zeal bar under it (and under the
  Vesper's pips) for 2.4 s; `game.banner` is no longer used for it.
  **Vesper:** 25% less damage taken, 15% more health; his class card says
  so (shortened to fit at 667x375). **Balance:** see Next steps. Also:
  `round70.cjs` waits for the old-save migration instead of 1.2 s (it
  failed on a busy machine). Test: `round127.cjs`.

- **Round 126:** the owner asked for premium skins to change the censer, and
  picked all five of round 125's suggestions. **Censers:** `PTHUR` in
  `vfx.mjs` (fx `thurible_<id>`): a violet glass orb in a gold cage with
  folded feathers and a halo, a black orb latticed in gold under a spiked
  crown with a rose ring, a bowl in running colour bands with a star, a
  skull with green eyes, a small sun with rays, a white bowl in a gold ring
  with teal stones, a charred bowl with molten cracks and horns; holes glow
  in 2x2 dots. Chain colours `TH_CHAIN`, glow `thGlow()`, the Censer panel
  and the shop's skin preview show it too. **Rites:** `RITE_FX_P` and
  `riteRamp` colour pools, glows, chains, rune circles, Reckoning rain and
  edge and `pfxSkill` effects in the skin's colours, with a `sigil_<id>`
  per skin (the Vesper's pools stay venom green; blazes stay fire).
  **Busts:** `PBUST` in `townfolk.mjs` (halo and wing tips, crown and rose
  rings, petals, a scythe, a sunburst, a face-on gold ring, horns; skin eye
  colours) for all three classes. **Steel Chime:** `chimeFx` (two blades
  crossing overhead, a ring of eight of his daggers flying out); the
  Vesper's stunned foes show three steel glints over the head, not the
  shackle ring. **Balance:** see Next steps. setbal takes `ALTAR=id,id`.
  A `//` comment mid-line cut off code again (caught by the parse check).
  Test: `round126.cjs`.

- **Round 125:** the owner said "let's continue", so round 124's five
  suggestions were done. **Vesper balance:** see Next steps (storm hits
  0.1, his four-piece numbers cut, the Viper's Fang and Bloodletter
  trimmed; three setbal passes). **Learned note:** a Hallowed card (bag and
  `drawItemCard`) says ALREADY LEARNED AT THE ALTAR when this class's altar
  knows the power. **Codex:** an unseen Hallowed piece shows its power, its
  slot and where Hallowed pieces drop (`hint` in `codexList` section 3).
  **Overlap at 667x375:** the forge's ALL LINES window measures its range
  and max columns and puts MAX in a column header (no chopped names); the
  hub tabs close up on narrow phones so CENSER clears the gold count
  (`hubTabs`). **Bolts:** each premium skin's crossbow bolt has its own
  shape (`PBOLT` in `vfx.mjs`, 37x18, built 1.35x so it survives the 2x2
  grid): feathered violet light, a barbed gold spearhead with a rose ring,
  a rainbow lightning bolt with a star, a bone shaft with ribs and a small
  scythe, a sun on a gold shaft, a white shaft through a gold ring with a
  teal point, a charred shaft with horn fletching and a molten point.

- **Round 124:** the owner asked for the Vesper's storm to move on when its
  pack is dead and last 3 s, a fix for him not attacking after a dash,
  duplicate Hallowed powers replaced, the altar to show only the class's
  pieces, and at least 15 new Hallowed pieces. **Storm:** 3 s (`vdTime`);
  an empty circle sends the daggers to `vdaggerNext` (an elite or Warden
  first, else the biggest pack within reach) with the time left. **Dash
  bug:** `chooseTarget` puts any elite in crossbow range first; when that
  one is out of his reach he now takes the nearest foe he can reach (he
  cut one 16 ms after a dash in the test). **Duplicates replaced:** the
  Long Descent (was +1 dash charge, as the Pilgrim's Sandals) now crits the
  3 hits after a dash; the Hood of Ash-Choir (was +1 pierce, as the Longway
  Arbalest) gives +20% to foes above 80% health; the Crown of Splinters
  (was +2 shards, beside two other shard pieces) gives shard bolts 15% crit.
  **Altar:** `legendMine`, `altarPickLegends` filter by class; sockets apply
  only this class's powers; the LEARNED count is per class. **New pieces
  (15):** see CLAUDE.md; icons appended to `LEGEND_ICONS`. A comment written
  after the hood in `POWERS` swallowed the mantle and rosary entries on the
  same line and shifted every icon by one; caught in the altar photo and
  fixed. Test: `round124.cjs`. Not rebalanced: the 3 s storm and the new
  pieces push the Vesper further above the others.
- **Round 123:** the owner picked 1-4 from round 122's list and asked for
  each premium skin's crossbow, daggers and shards to be its own shape,
  not a recolour. **Weapons:** `PXBOW` (`weapon.mjs`): Enlightened wings of
  feathers through a gold halo, the Void a gold lattice prod with rose rings
  and a crown of spikes, Psychedelic a rainbow prod and bead stock with a
  star, the Dread a bone stock and skull with rib limbs and a scythe, the
  Radiant a sunburst behind the prod, the Divine a great gold ring with
  teal stones, Demonic curled horns and a molten eye. `rotZ` bounds a part
  by its own size round the pivot, which clipped parts far from the centre:
  `pcrossbow` gives each part the whole frame. `PDAG`/`PCRY` (`vfx.mjs`,
  built along the heading by `axisF`): daggers (a feather blade with a
  halo guard, a wavy black kris edged in gold, a lightning bolt, a sickle, a
  sunburst dagger, a white blade through a gold ring, a serrated blade with
  horns) and shards (feathers, black spiked gems in gold rings, four-point
  stars, bone spikes with green tips, little suns, teal gems in gold rings,
  horns). **Vesper:** `flurry` (4 frames) during the Thousand Cuts,
  `drawRedHour` hourglasses over held foes, a spin then a throw as the
  daggers launch. **Pilot:** the densest pack not in a pool (`bestCluster`),
  fights from blade reach, dashes in at a pack 90-210 px away above 60%
  health with a dash to spare. autobench (Iron at Station X gear, Station X,
  NOREFILL, 150 s, 4 trials): first try 2 of 4 died (pools); with the pool
  checks 4 of 4 cleared the descent in 93-120 s, 749-891 kills (was
  610-802 in 150 s). **Balance:** XII before trims: sets 7.5-8.9, mixes
  6.9-7.8; VI sets 13.5-19.3, mixes 11.1-17.5. Shipped: cut 0.33 (was
  0.42), `SETK.six` Nightblade and Dusk Walker 1.75: XII sets 7.4-9.8 (no
  gear 2.2); VI sets 12.9-17.8, mixes 11.4-16.4. The cut barely moves kills
  (his set effects and the storm scale from `MELEE.k`); he stays 10-25%
  above the other classes at XII. Test: `round123.cjs`.
- **Round 122:** the owner asked for better Vesper attack animations
  (real arm and hand movement), better skills (the Whirlwind as a spin),
  faster movement, and the class improved overall. **Arms:** `fh`/`bh`
  hand targets with a two-bone `ik()` in `saintModel`; every pose of his
  rebuilt on them: a combat stance (front blade low, back blade reverse-grip
  across the chest), a run with the arms pumping, eight-frame cuts (cocked
  behind the head, across, low follow-through, backhand across the chest,
  high follow-through), `spin`, `throw`, `clash`, a cross-cut `cast`, flinch,
  death, dash. **Skills:** `vSpin`/`vPose`/`whirlFx`; the Whirlwind spins
  him the whole time with blades and wind round him; Cinder Whirl, Serpent's
  Coil, Wire Sweep, Shadow Rush's end, Blood Hook's cut and the Whirling
  Veil's whirls spin him; Fan of Knives and Blood Hook throw; Steel Chime
  clashes overhead; his pools are venom green with bubbles. **Mobility:**
  runs x1.25 (`MELEE.move`), dashes recharge in 75% of the time
  (`MELEE.dashK`), and a lunge carries him onto a foe up to 46 px past his
  reach. **Sound:** `tools/build-blades.py` makes `slash`, `shing`, `stab`,
  `whirl` (no samples). **Balance** (setbal Station XII, 4 seeds, kills per
  second): with the lunge the sets rose (Nightblade 9.0, Dusk 7.0, Viper
  10.9, Bloodletter 9.1, Veil 10.3; mixes 6.8-7.9). Shipped: each cut 0.42
  of a blow (was 0.5), `SETK.six` Nightblade 2.0, Dusk Walker 2.0, Viper
  1.25, Veil 1.2 (Bloodletter 1.05): no gear 2.7, Nightblade 8.1, Dusk 8.2,
  Viper 9.5, Bloodletter 8.8, Veil 7.9. A little above the other classes'
  6-8 (runs move about 20%); mixes and Station VI not remeasured. Test:
  `round122.cjs`.
- **Round 121:** the owner picked 1, 2, 3 and 5 from round 119's list.
  **Rites:** names and texts as an assassin's (ids kept): Venom Strike,
  Serpent's Coil, Fan of Knives, Shadow Rush, Crippling Cut, Cinder Whirl,
  Blood Hook, Wire Sweep, Steel Chime, Shadow Cloak, Knife Belt, Antidote,
  the Whirlwind, Blades From Above, Venom Flood, the Thousand Cuts,
  Duskfire, the Red Hour; their Wounds, twists and synergy lines too. New
  glyphs (`knife()`, `vdrop()` in `props.mjs`). `maceHit` lands as crossing
  slashes and a burst; thrown nails fly as his daggers; Blades From Above
  drops a great dagger. The Bloodletter's rite colours are red now
  (`RITE_FX.gaol`, `RITE_INK.gaol`, sigil). **Pips:** ten under the Zeal
  bar count attacks to the next storm (flash when ready, lit while the
  daggers are out). **Pets:** the Shadow Hound (grey, pointed ears, red
  eyes) and the Night Raven (no bell, a red cry). **Hallowed:** the
  Venom-Stained Gloves, the Whirler's Sash, Boots of the Shadow Rush, the
  Knife-Maker's Beads, Seal of the Shadow Cloak, the Serpent's Cord, the
  Seventh Falling Blade, with new icons. **Bug fixed on the way:** a
  comment placed mid-line cut off two closing braces (the page did not
  load; `node --check` on the extracted script finds this fast).
  **Measured (item 5):** setbal Station VI, 4 seeds, kills per second:
  no gear 6.0, Nightblade 16.7, Dusk Walker 13.6, Viper's Fang 12.6,
  Bloodletter 13.2, Whirling Veil 16.0; mixes 10.8-15.1 (the mace's range
  was 11.6-19). The Bellwright at Station XII, 3 seeds, 120 s cap: every
  set killed it every time; seconds: Nightblade 41, Dusk Walker 68, Viper's
  Fang 65, Bloodletter 43, Whirling Veil 48 (the mace's sets: 38-68).
  Nothing tuned. Test: `round121.cjs`.
- **Round 119:** the owner asked for two floating daggers that fly into
  the nearest pack every 10 attacks (elites and Wardens first) and make a
  blade storm hitting 10 times a second for 2 s; skins working for the
  Vesper; and his sets made for an assassin. **Daggers:** `player.vd`
  (`updateVDaggers`, `VDAG`): rest beside his head pointing at his target,
  `vdaggerCount` after each attack, `vdaggerLaunch` picks the nearest elite
  or Warden in `VDAG.range` (280), else `bestCluster`; fly at 560 px/s, then
  the storm follows its target: `vdaggerTick` 10 times a second, each foe
  within 54 takes `MELEE.k * VDAG.k` through `boltStrike` (`b.storm`, no
  knockback, never a blow for set counters), a smear each beat, faint copies
  whirling (`drawVDagger`), glow brighter as the next storm nears and
  trails (`drawVDaggerGlow`). Art: fx `vdagger` plus one per premium skin and
  per set of his (`DAGGERS` in `vfx.mjs`, `vdAnim()`). **Sets:** ids kept;
  the Nightblade (`iron`, black and silver, sheathed blades crossed on the
  back), the Dusk Walker (`road`, sand with a crimson scarf), the Viper's
  Fang (`alms`, Venom stacks, green vials, green wave), the Bloodletter
  (`gaol`, Bleeds, a bandolier of hooked knives, red), the Whirling Veil
  (`bell`, whirls: a spin of blades, a teal veil), the Vesper's Wraps
  (starter). New card text, arms names, set item marks, badges,
  `SET_SHORT`, his cuts take the set's colour at 4 pieces (`SHOT_RAMP`,
  `shotRamp` reads `G.skin` for him). Saved pieces keep their names in the
  save; `HERO_TEXT` says them as the new ones. Also Killer's Fervour (the
  Calling) and Cutpurse's Luck (a Wound). **Skins:** every premium skin's
  sheet and daggers checked on him (`round119.cjs`). **Balance**
  (setbal, Station XII, 4 seeds, kills a second): with the storm at 0.2 of
  a blow, sets rose to 7.0-9.5 and no gear to 2.85 (was 1.96); at 0.14
  (shipped) and Nightblade six x2.3 (was 2.6): no gear 2.27, Nightblade
  8.1, Dusk 6.9, Viper 8.6, Bloodletter 8.4, Veil 6.6; then Viper six x1.5
  (was 1.65), not remeasured. The 4+2 mixes were 6.8-7.4 at 0.2. Known:
  `round72.cjs` at 667x375 reports two overlapping lines in a list ("20-40%"
  over "Max 100%"); it was there before this round.
  Test: `round119.cjs`.
- **Round 118:** the owner asked to turn the melee class into an assassin
  with two blades: lower damage, fast attacks. **The Vesper** (shown name;
  id, saves, sets and rites unchanged). **Art:** `HEROES.mendicant` in
  `base.mjs` is a slim hooded figure in night-dark cloth with a scarf over
  the face, red eyes, a sash in the set's accent (`K.cross`) and a blade in
  each hand (`blade()`); `saintModel` takes `swing2` (back blade angle)
  and `back` (moves the back hand). `mendicant.mjs`: blades held low, a
  six-frame `swing` (front cut, back cut), new cast, hit, die and dash. Set
  and premium skins carry over. Bust (`portrait_m`) darker. Arms icons
  (loot `marms`, weapon `mace`) and the Giant's Blades mythic icon are
  crossed daggers. **Attack:** `MELEE` reach 44 (was 50), arc 0.8 (1.15),
  attack every 0.36 s (0.52), two cuts per attack, each `MELEE.cut` (0.5)
  of `MELEE.k`; set procs still count attacks and scale from `MELEE.k`.
  Cuts push foes 34 (blows 110) so they stay in reach. Thin quick arcs per
  cut (`drawSwingGlow`, `smear` takes `dir` and `th`), lighter sounds (a
  fast `swing`, `hit1`, `glass` on crits), no shockwave per cut. **Text:**
  `HERO_TEXT` says blades (old saved mace names too), Wound, Calling,
  enchant and pet lines reworded (Hamstring, Weighted Hilts, Long Edge,
  the Giant's Blades), starter set the Vesper's Wraps, arms renamed (the
  Beggar King's Knives and so on). **Balance** (setbal, Station XII, 4
  seeds, kills a second, mace then blades at first): iron 8.8 / 6.5, road
  6.3 / 6.2, alms 7.2 / 8.1, gaol 7.2 / 9.2, bell 6.5 / 7.7; the 4+2 mixes
  6.3 / 5.8 on average. Faster attacks feed the Gaoler's fetters and the
  Bell's rings and weaken Iron's crushes, so `SETK.six` moved: iron 2.14 to
  2.6, alms 1.76 to 1.65, bell 1.54 to 1.5, gaol 1.3 to 1.05. Remeasured:
  iron 8.3, alms 7.4, gaol 8.3, bell 6.0 (at 1.4; 1.5 ships), so every set
  sits at 6-8.3 again. Not remeasured at Station VI. **Bug fixed:** the
  Bell's ring and Cinder Slam passed palette ramp names (`teal`, `ember`)
  to `vemit`, which has no such `FXR` ramps; the particle draw threw that
  frame. `vemit` now maps them through `fxRamp`.
  Test: `round118.cjs`.
- **Round 117:** the owner asked for premium skins in the shop for the
  crossbow, the shards and the player, with bolts to match, and sent
  seven reference screens from their golf game: Enlightened (its
  reference was named Ascended), the Void, Psychedelic, the Dread, the
  Radiant, the Divine, Demonic. **Art:** `PREMIUM` in `base.mjs` (merged
  into `SKINS`, no `hero`, so `saint_<id>`, `mendicant_<id>` and
  `anchoress_<id>` are all built; 21 new sheets, 73 in all): materials
  plus one sculpted detail each (lilac wings and a violet halo; a gold
  lattice, crown and rose rings; bands of every colour and a petal ring;
  a scythe and green lights; a sunburst; a great gold ring with teal
  stones; horns and ember wings), eyes recoloured through `dots`.
  Crossbows in `XSKIN` (`orb`, `rainbow`), bolts in `BOLTS`, shards in
  `CRYSTALS` (`crystal_<id>`, `crystalbolt_<id>`). The Mendicant's mace is
  part of his sprite and keeps its iron. **Game:** `PSKINS` (name, price
  1,500 Indulgences, effect ramp, trail colours), owned skins in
  `SAVE.pskins` (account-wide, `CHAR_GLOBAL`), worn in `SAVE.pskin` per
  character, read with `pskin()`; `wskin()` picks the weapon and bolt
  look; `saintBase`, `boltFx`, `shotRamp`, the crossbow, bolt and crystal
  draws and the Saint's bust use them. Dyes and halos do not apply over a
  premium skin. An aura (`drawSkinAura`: a faint disc and two pixel rings)
  and rising motes (in `updatePets`) follow the hero; Psychedelic cycles
  ramps (`PSY_RAMPS`). **Shop:** a fourth tab, SKINS (`renderStoreSkins`,
  `storeSkinsTap`, `skinPreview`): the list, an animated preview with the
  class's weapon, BUY (asks, then wears it), WEAR, TAKE OFF. Test:
  `round117.cjs` (every sheet and anim for three classes, the shop flow,
  a photo of each skin on each class).
  **Loader (build 118):** with 73 sheets, three soaks at once made the
  local server drop a request and the game started without the floor
  sheet (`drawImage` errors in `makeTown`). `loadAssets` now asks again
  for a sheet that fails (four tries, 300 ms apart and longer). Build 117
  went to master before that soak was read; 118 followed at once.
- **Round 116:** the owner asked for the auto buttons as icons left of the
  minimap (grey off, green on), and for rewards to stay reduced for the
  whole descent once auto play was used. `autoIcons()` places two discs
  (`AUTO_ICON_R`) in a column left of the minimap: Auto Play (a play arrow
  in a loop) and Auto Wounds (a drop of blood); `topBand()` ends left of
  them. The old button above the level bar is gone. Tapping Auto Play in a
  descent of a cleared Station (not the Vigil, a cell or the yard) asks
  first, then sets `run.auto` for the rest of the descent; tapping again
  only pauses the pilot (`run.autoOff`), and the pay stays reduced since
  `autoK()`, `autoSkip()` and the XP cut read `run.auto`. In an auto run
  the Auto Wounds icon stays green (always on there). Test:
  `round116.cjs`.
- **Round 115:** the owner picked 1 (with a visual update for the HUD
  buttons), 3, 4, 5, asked to undo the pilot's walk back to far health
  orbs, and to drop the dark screen after a death. **Buttons:**
  `hudButton(size, glyph)` in `props.mjs` is a relief (cream `hud` ink in
  `RITE_INK`) inside a gold SDF bezel (`bezel(size)`); dash, pause, bag,
  talk, descend, use and lock use it (`HUD_OWN` in index.html). Rite icons
  in the HUD get `bezel40`/`bezel44` laid over them by `button()`; the old
  thin vector ring is gone for both. The pause tiles are all drawn the same
  way (navy disc, gold rim, a drawn glyph; `pauseIcon`). **Death:** the
  dark screen came from `talk('odile')` opening a dialog before the first
  camera update, so the town was never framed; the receipt's tap now goes
  straight to `enterTown(false)`, and `enterTown` snaps the camera
  (`camFollow`). **Pilot:** no orb goal at all (`loot` is empty).
  **Tally:** an auto run that sold anything adds AUTO SELL SOLD N PIECES
  FOR G GOLD (the card grows 13 px). `autobench.cjs` takes `STRATUM_K`.
  Test: `round115.cjs`.
- **Round 114:** the owner asked to move the sound switch off the play
  screen (the pause panel's SOUND tile already toggles it) and to make the
  pause and bag buttons the same, smaller size. `HUD.pause` and `HUD.bag`
  take `sz` (diameter, 18 x `WS`), drawn by `button()` with a smoothed
  downscale of the navy sprite; the bag sits under the pause button.
  `HUD.mute` is drawn and tapped on the title screen only. Tests: round34
  (with a fake notch), round30, round98 (tutorial targets), menus, e2e.
- **Round 113:** the owner picked 1, 2, 3, 5 and the bolt flag audit, and
  asked for the auto buttons on the play screen. **On screen:** one
  button above the level bar (`autoHudBtn`, `autoHudShown`): in an auto
  run it pauses and resumes the pilot; in any other descent it switches
  Auto Wounds on and off. **Auto Sell** (`autoW().sell`: OFF, COMMON,
  BLESSED AND BELOW, CONSECRATED AND BELOW; a picker in the AUTO window
  with a hold tip): in an auto run, gear of that rarity is sold as it is
  picked up (`autoSellPick`) unless its slot is empty or it beats the worn
  piece; with a full bag the weakest such piece is sold for a better one
  on the floor (`autoSellFor`). Hallowed, set pieces and arms are never
  sold. **Risky:** the Descent panel's line under the Station turns red
  when Sanctity is under the Station two deeper. **Caution:** under 40%
  health the pilot goes back for any health orb on the map. **Bolt flag
  audit:** every field read off a bolt (`crit`, `dmgK`, `ember`, `fire`,
  `bind`, `great`, `melee`, `shard`, `split`, `splitDone`, `nailSplit`,
  `splint`, `splinter`, `proc`, `rite`, `pierce`, `hit`, `life`, `z`) has
  one meaning. One gap closed: the Splinter enchant's bolts and
  Shatterpoint's splinters each guarded only against themselves, so each
  could set off the other; both now skip bolts of either kind. Test:
  `round113.cjs`; measurements above.
- **Round 112:** the owner sent a screenshot of auto play stuck in a
  corridor mouth, strafing at a pack round the corner, and asked for
  dashes while travelling and for gold to be absorbed as it drops.
  **Corners:** the pilot stands and fights only with a clear line to the
  nearest foe (`autoSees`: three rays 5 px apart over the tiles);
  otherwise it keeps to the path, and the stuck check counts that as
  wanting to move. **Travel dash:** on the path with no foe within 200
  px and health over half, it dashes along the way when the dash's line
  is clear (one charge kept while a foe is within 500 px). **Drops:** in
  an auto run every drop but health orbs is drawn in as it falls
  (`d.vac` set in `updateDrops`). Measured (`autobench.cjs`): bare at
  Station I, kills in a minute went from about 90 to about 165; gear of
  XII on Station X, 360 to 710 kills in about 130 s, 4 of 5 runs
  survived (it takes more damage than before: 1 to 1.9 health bars
  against 0.2 to 0.7, since it no longer waits behind corners).
- **Round 111:** the owner asked that auto play not go out of its way for
  gold or loot; what is left should be absorbed when the Warden dies. The
  pilot's loot goal is now health orbs only (when under 60% health). The
  Warden's fall already drew every drop to the player (`d.vac` in
  `wardenSlain`); in an auto run they now fly faster (twice the distance
  per second, at least 330) and the pilot stands at the Waystone until
  none is still coming (8 s at most; gear that cannot fit a full bag is
  not waited for). Checked with `round108.cjs` (`dropsLeft` at the tally).
- **Round 110:** the owner said "1,2,3,4,5". **A freeze fixed (old bug):**
  the Hundred Nails' two-piece split marked its halves `split: true`, but
  since round 75 `split` is the Anchoress's count of shards a bolt breaks
  into, so each half broke into a shard, which split again: in a dense
  crowd bolts doubled without end (37,000 in 6 s at Station XII) and the
  game froze. The halves now carry `nailSplit`. Nails measured after the
  fix: 9.5 kills a second against the Stride's 9.7 in the same run (4
  seeds, 90 s), so nothing retuned. **Auto Wounds:** two switches in the
  AUTO window. STOP FOR A STIGMA (`autoW().stop`) opens the level-up
  screen when a Stigma card is offered (never in an auto play run).
  REROLL A WEAK DRAW (`autoW().reroll`) pays for one reroll when no card
  is of a kind rated highest. Both have hold tips. **Pilot:** steps
  across and back from a foe winding up a swing, cone, charge or beam
  (dashes at the last moment from charges, Wardens, or when hurt), dashes
  through spreading rings, never dashes into a pool, and rites aim at
  the densest crowd while it steers (`AP.on`). `autobench.cjs` takes
  `SET`, `GEAR`, `GEARST`, `WARDEN`, `NOREFILL`. **Tally:** an auto run's
  receipt is headed AUTO PLAY RUN and says what the cut cost
  (`run.autoGold`, `run.autoGear`, kept in a suspended run). **Pause
  screen:** the HUD is not drawn behind it (nor behind the AUTO window and
  the Wounds page); held Wounds are tiles (`game.pauseWounds`), and a tap
  on one opens the Wounds page at that row. Test: `round110.cjs`; a whole
  auto descent, menus at three sizes and a soak per class clean.
- **Round 109:** the owner asked for a button to a screen of all held
  Wounds, so a sacrifice is still possible with Auto Wounds on. A WOUNDS
  pause tile (descents only, not the yard) opens the Wounds page (state
  `wounds`, `renderWounds`, `woundsTap`, `woundsLayout`, `woundsHeld`):
  every held Wound in two or three columns with its rank, the chosen
  row's text, and SACRIFICE. Here it takes `SAC_PAGE_N` (8) ranks and no
  level-up choice (`sacrificeWounds(N, pick)`); on the level-up screen it
  is still 7 ranks plus that level's choice, so the two cost the same.
  The same animation and mythic reveal play. Test: `round109.cjs` at
  844x390 and 667x375.
- **Round 108:** the owner asked for an auto-select button for Wounds
  (with player-set preferences, toggled in game) and auto play for cleared
  Stations (75% less gold and drops, 50% less XP, chosen on the Descent
  panel). **Auto Wounds:** `WOUND_KIND` sorts every Wound into damage
  (the default), defence or utility; `autoWoundScore` = weight first, then
  rarity, then ranks already held; `openStigmata` takes the card without
  opening the screen and toasts its name. The level-up screen has a third
  button, AUTO PICK (`stigButtons().auto`); the pause screen an AUTO tile
  that opens the AUTO window (state `autow`, `renderAutoWin`,
  `autoWinTap`). **Auto play:** `SAVE.autoPlay` + `autoCan(i)` (Station
  cleared) set `run.auto` (kept in a suspended run). `autoPilot` runs
  after `readMove`: a breadth-first field over the map's tiles
  (`autoField`, pools block it) toward loot, the Waystone, the Warden or
  the nearest foe; ranged classes keep range and circle, pushed away from
  crowds; it dashes out when hemmed in, for the Sentence and from circles
  about to land; steps off shots and aimed lines; leaves pools; fetches
  health orbs when hurt; casts rites as they come up and the Reckoning
  into a crowd or a Warden; uses shrines, chests and the Waystone. Auto
  Wounds are always on in an auto run. Pay: `autoK()` on gold, gear and
  Emberstones, `autoSkip()` on every other drop roll (no pity builds on a
  skipped roll), half Saint XP in `gainSaintXp`. The Descent panel's
  bottom row is now omen, auto, cancel, descend (short omen labels when
  narrow) and the line under the Station shows the price while auto is
  on. Tests: `round108.cjs` (a whole auto descent to the tally in god
  mode at 3x speed: 348 kills, the Warden, the Waystone) and
  `autobench.cjs`; menus at three sizes, round80, 82, 86, 100, 107, 15,
  73, descent, dev and a soak per class clean.
- **Round 107:** the owner asked for polish of what is there, from our own
  suggestions. Found by looking at fresh screenshots. **Level-up screen:**
  the HUD is not drawn while it is open (`render` skips `renderHud` in state
  `stig`); the Warden's name and bar showed through the title. **Pause
  tiles:** every icon is on the same navy disc with a cream rim
  (`pauseIcon`: bag, map and sound through `navyBtn`; codex, shop, settings,
  dev, layout and resume drawn on a shared disc). **Battle pets:** `act(id,
  ramp, sound)` in `updatePets`: the follower hops (`PETF.hop`) with a small
  burst in its colour and a quiet sound when it acts; the Lamb heals only
  below full health, with green motes; the Censer Mouse only cues when it
  lit something. **Bag:** on narrow phones (no room for a card beside the
  bag) the spare strip lists the sets worn (`invLayout().side`). WOUND keeps
  its capital (`CASE_TERMS`). Handoff facts corrected (Saint level 100, four
  passive slots, no executions). Warden times remeasured (see Next steps),
  nothing tuned. Test: `round107.cjs`; menus at three
  sizes, round80, round82, round100, round103, round105 and a soak clean.
- **Round 106:** the owner said "All" to the five suggestions.
  **Fresh measurement (setbal.cjs, 6 seeds, 120 s, kills a second / damage
  taken a second).** Station XII, six pieces: Saint nails 7.75/843, stride
  6.97/585, font 7.37/1277, confessor 7.9/938, choir 7.34/749; Mendicant
  iron 6.96/942, road 7.31/533, alms 7.64/842, gaol 7.71/547, bell
  6.97/608; Anchoress reliquary 7.46/780, glass 8.26/734, thorn 7.13/686,
  psalter 7.7/653, lantern 7.67/923. Mixes at XII 5.43 (bell4+road2) to 7.9
  (font4+choir2). The Almsgiver's Bowl and the Thorned Crucible are no
  longer on top, so they were left alone. Station VI is wide (8.3 gaol to
  20.5 font) but not tuned: VI is near the crowd's kill ceiling, and tuning
  it would undo XII. **The Penitent's Stride:** a perfect dodge's guard
  went from 50% to 30% (`SETK.strideGuard`); measured 7.57 kills and 509
  taken a second, in line with the Road (533) and the Gaol (547).
  **Warden times:** `setbal.cjs` has a `WARDEN=<id>` mode (one Warden,
  reports `ttk`, `killed` and `est`, seconds estimated from the share of
  health removed). Against the Bellwright at XII (3 seeds, 120 s cap) six
  crowd sets never killed it (estimates 147 to 292 s: font, confessor,
  iron, alms, gaol, bell). New `SETK.boss`: a damage multiplier against
  Wardens at four pieces or more, read in `setFoeK` when `e.boss`, written
  into the card's four-piece line (WARDENS TAKE N% MORE DAMAGE FROM YOU).
  With the first values every set killed it in 41-82 s; then nudged to
  font 6, alms 4.1, bell 5, gaol 4.8, iron 4.6, confessor 2.7, nails 1.4,
  glass 1.6, lantern 1.3 (not remeasured after the nudge). **Training
  Yard SETS tab** (`YARD_SETS`, `yardSets`, `renderYardSets`): one row per
  set of this class (and the starter) with its best 5 s damage a second
  and best 30 s and 60 s tests, a bar against the best set, the worn set
  lit; another class's records are skipped. Tests: `round106.cjs`
  (the tab for two classes, the Stride guard and card line); menus,
  round105, round101, round48, round49, round31, sets, round72, round92,
  wardens and a 150 s soak all clean.
- **Round 105:** the owner picked 1, 2, 3, 5. **Defence at four pieces:**
  `SETK.guard4` (11 sets), read in `setGuard` (six pieces use `guard6`,
  else `guard4`); the card loop writes TAKE N% LESS DAMAGE into the
  four-piece line. **Pet art:** `pets.mjs` scales every model by `K` 1.5
  onto a 36 px frame (`Big` scene, `eye()` of 2x2 pixels); list icons draw
  through `petIcon` at two thirds. **Balance:** see Next steps. **Bag:** a
  PETS tab (HUB index 4, `renderBagPets`, `bagPetsTap`, `petBagGeo`,
  `petEquip` shared with the shop): owned pets with EQUIP and FOLLOW ME,
  pages, OPEN SHOP. Test: `round105.cjs`.

- **Round 104:** the owner picked suggestion 2 (the weak 4+2 mixes).
  Found that the Shattered Reliquary had `noFour` (no four-piece damage at
  all), so raising its `fourBy` had done nothing; removed it (and its
  six-piece multiplier, which the four6 bonus now covers). The Cracked
  Bell rings every `SETK.ring4` (4th) blow at four pieces. `fontHp` 4 to 8,
  `choirHp` 2 to 3, `choir4` 2.2 to 3, `momK` 12 to 22. `fourBy` now:
  confessor 63, stride 60, iron 300, alms 320, glass 400, font 550, choir
  233, road 300, bell 330, reliquary 318, psalter 450, lantern 200, gaol
  140. Measured with `setbal.cjs` (4 seeds), including a +1000% probe that
  showed every weak mix does answer to damage. No new test (round101.cjs
  and round92.cjs cover the cards and the shard bonus).

- **Round 103:** the owner asked for pets, a premium currency and a shop.
  **Pets:** `PETS` (10 battle: 2 a class and 4 for anyone; 10 drop, each on
  one drop rate), two slots a kind per character (`SAVE.petEq`), one
  follower on screen (`petEq().show`, `PETF`, `updatePets`, `drawPet` in the
  actor pass). Owned pets and the currency are the account's
  (`CHAR_GLOBAL` now carries `indul` and `pets`). **Indulgences:** the
  currency (`SAVE.indul`); the Tithe Cat drops them (`INDUL_DROP`: Warden
  4%, elite 1%, others 0.5%; ground kind `indul`). **Shop:** a pause tile
  opens state `store` (`renderStore`, `storeTap`): BATTLE PETS, DROP PETS,
  INDULGENCES, in the forge's layout (`gearGeo` list with drag, a
  `pieceFrame` card); packs are free for now. **Dev:** a PETS tab.
  Sprites: sheet `pets` from `tools/models/pets.mjs` (four frames each,
  plus `indul`). Test: `round103.cjs`.

- **Round 102:** the owner asked for class enchants and a class talent tree
  fed by rare drops. **Class enchants:** six new `ENCHANTS` entries with
  `hero` (Saint: Twin String, Still Water; Mendicant: Weighted Head, Long
  Haft; Anchoress: Spare Relic, Prism); `myEnch()` lists the 18 a
  character can use (Enchanter, bag tab now 5 columns in row plates,
  Warden ingredient drops, dev picker). Icons: six more `INGR` rows.
  **The Calling:** `CALLING[hero]` from `mkCalling` (26 nodes: 18 rite
  nodes `c_<rite>` with +6% damage and 3% faster recharge a rank, four
  plain nodes, four legendary ends); shown as the fourth Canonry tab
  (`talTrees()`, `ptsFor(ti)`). Points are Testaments (`SAVE.testaments`,
  cap `TEST_MAX` 45 against 78 ranks; `maybeTestament` at 8% from Wardens
  of Station V+, 20% from a Vigil's payout; ground item `testament`). The
  general trees and their 119 points are untouched (`TALENT_TREES` still
  holds only those three). Not measured for balance yet: a full rite lane
  is +18% to one rite. Test: `round102.cjs`.

- **Round 101:** the owner picked 3 (remove), 4, 5 and asked for every set
  to be as equal as possible. **Leftovers removed:** `execute.mp3`, its
  recipe, both dagger sprites (ui and fx) and their glyphs. **Tutorial:**
  the rite steps start "Walk up to a foe, then tap" when no foe is within
  150 px (`tutNear`). **Set balance:** `SETK.six` now holds a six-piece
  damage multiplier for 11 sets, and `SETK.guard6` a damage-taken
  multiplier for the 8 sets that took the most (read in `setGuard`); the
  Stride (`stride` 7 to 3.6, `stride4` 4.5 to 3), the Confessor (`bound6`
  3 to 2.75, `bound4` 2.8 to 2.6) and the Lantern (`lampK6` 150 to 120) were
  cut through their own numbers so no card shows a multiplier under 1.
  `fourBy` moved for stride 60, confessor 63, iron 190, alms 217, glass
  318. A loop after `ALL_SETS` writes ALL YOUR DAMAGE X and TAKE N% LESS
  DAMAGE into each six-piece line. Four passes of `setbal.cjs` (fit in log
  space, 6 seeds at the end). Test: `round101.cjs`.

- **Round 100:** the owner picked all five and asked for the execute to go.
  **Execute removed:** elites no longer stagger at low health; the execute
  button (`HUD.exec`), `input.execute`, `game.execTarget`, `execute()`, the
  stagger state and its gold bar and dagger, and E as execute are gone
  (`killEnemy`'s `executed` flag stays unused). **Reckoning:** tapping it
  before it is charged toasts "<rite> is not charged yet. Kills charge it."
  (`noFoe(msg)`). **Hold tips:** `HOLD_TIPS` entries may carry their own
  `title`/`text` and `defer: true`; a deferred spot's tap fires on release
  (`pointerUp`), so a hold can show the tip without acting. Level-up cards
  (what the top rank gives) and Rubric picker rows (every tier) use it; the
  REFORGE tab says "Hold a stat to see what it does." when it fits.
  **Codex:** unseen Wounds carry a `hint` (rite Wounds name their rite;
  mythic ones point to SACRIFICE). **Balance:** `setbal.cjs` takes `RUB=might`
  (tier III of each listed kind on all three rites). At Station XII (20 s,
  4 seeds, kills a second) Might III on every rite adds about 10% on average
  (noise is about 20%): the Saint's Choir x1.30 and Font 4 + Choir 2 x1.57,
  the Mendicant's Road x1.26, the Anchoress's Thorn x1.13; no build passes
  the Stride (about 10 a second). Not tuned. Test: `round100.cjs`.

- **Round 99:** the owner picked all five. **NO FOE IN REACH:** a rite
  whose cast left its cooldown at zero toasts once per 1.5 s (`noFoe`);
  `round99.cjs` casts every m1 and m2 rite of each class in a crowd and
  checks none of them toasts. **Might coverage:** a temporary probe in
  `hurtEnemy` found untagged rite damage in step trails (Ember Step,
  Charge, Flight: `p.trailRite`), pillars and lashes made during a
  Reckoning (now tagged with `p.penRite`) and the vial's splash (the
  flasks loop sets `HIT_RITE`); all fixed. **Rubric drops** measured (see
  Next steps). **Hold tips:** `HOLD_TIPS` (cleared each frame), `game.hold`
  from `pointerDown`, cancelled by moving 6 px or lifting; after `HOLD_T`
  (0.45 s) the tip opens. **Codex:** monster and Warden cards list their
  attacks (`ATK_NAME`, `atkLines`) with one tip from `HURT_TIP`
  (`ATK_TIP`); Warden cards say how to earn the trophy halo and draw its
  stand at the card's foot (twice the size when there is room). Test:
  `round99.cjs`.

- **Round 98:** the owner picked all five. **Stat tips:** every window
  pushes its stat lines into `TIPS` (cleared each frame; the item popup
  clears it again so only its own lines count); `onTap` opens the tip
  (`tipAt`) in any state, and it closes on the next tap. `drawItemCard`
  (shop, popup, bag) and the forge's VALUES rows push theirs. **Might on
  burns:** each foe's `burn` is an accessor (`burnHook` in `spawnMonster`)
  that credits a longer burn to the rite in play (`riteNow()`, stored in
  `e.burnRite`); the burn tick sets `HIT_RITE` to it, so Might applies.
  Censer Blaze's burn with Might III: x1.5 (whole-number ticks round up);
  Holy Water's Might now x1.29. **Codex:** tiles grow to 34 px when a
  section fits on one page. **Buy tab:** a table of costs (reforge 1, Graven
  8, Beatified 40), what a Warden at your deepest Station drops, and Rubric
  salvage. **Tutorial:** played step by step for all three classes in
  `round98.cjs`; rite names in title case (`tutName`), the box lifted clear
  of the level bar. Test: `round98.cjs`.

- **Round 97:** the owner picked all five. **Enchanter:** the gear picker
  (tap the frame or CHOOSE PIECE) is the forge's list (`renderForgeList`
  with a state, accent and badge mode `'ench'`: the badge shows the tier
  and a gem of the enchant, the second line the enchant's name); its own
  scroll in `game.ench.gl` (`enchPick`), drag and wheel; opening scrolls to
  the chosen piece (`enchPickToggle`). The list's box and rows moved into
  `gearGeo(L, S, n)`. **Forge:** VALUES is the gear list plus the chosen
  piece's stats, each with its range at every quality (its own quality
  boxed) under a key of quality odds; BUY is three pack rows (tap to buy,
  the price on a gold plate) and an Emberstone showcase. **Codex:** a
  RUBRICS section, one entry per rite of the hero (`SAVE.codex.r` counts,
  `.rk` the best tier per `rite:kind`, `codexRubric` on pickup; an older
  codex fills both from the Rubrics held, quietly). **Bag:** tapping a
  stat line on the item card opens its tip. **Tutorial:** steps name the
  hero's weapon and chosen rites (`text` may be a function, `tutText`),
  wording made plain, and the box moved to the bottom centre between the
  stick and the rite buttons. Test: `round97.cjs`.

- **Round 96:** the owner picked 3, 4, 5 and asked for the forge to match
  the Enchanter. **Forge:** REFORGE and AFFIXES share a scrolling list of
  gear rows (ringed icon in the rarity's colour, name, WORN: SLOT or IN THE
  BAG with the Station, a badge of stat-quality gems or of Graven and
  Beatified diamonds), drag or wheel to scroll; the right side is the
  piece in the octagon frame (`pieceFrame`) with its rarity, Station and
  Sanctity, then the stat rows (tap to pick; quality on the right) or the
  affix rows, and the old auto-roll row and buttons. VALUES and BUY are
  unchanged. **Bag:** a RUBRICS tab (one column, pages, salvage 2/5/12
  Emberstones by tier, SALVAGE ALL SPARES asks first); tapping a stat in
  the summary opens a one-line tip (`STAT_TIP`). **Wording:** Codex cards
  are sentences (FOUND IN THE UNDERCROFT. YOU HAVE KILLED 12.); the death
  screen says WHAT KILLED YOU, FROM ITS SWINGS, GOLD FOUND, BEST FIND.
  Test: `round96.cjs`.

- **Round 95:** the owner asked for a wording pass on the whole game
  (examples: "chance it comes back at once" should be "chance its cooldown
  resets", "casting it" should be "casting this rite", set bonus sentences
  started lower case, SELL MANY should be BULK SELL, the "211 ranks to pick
  from" line should go). **Case:** `caseOf` now starts a sentence at its
  first word and again after `. ! ? :`; a leading number counts as the
  first word. **Text:** about 1,330 strings read; around 140 reworded
  (enchants, talents, Rubrics, set bonuses and their rite lines, twists,
  forge, altar, settings, Vigil and descent panels, yard, death screen);
  A SECOND became PER SECOND throughout; gear's RITE COOLDOWN became
  COOLDOWN REDUCTION; the talent rail's ranks line is gone (POINTS EARNED
  stays). Character dialogue kept its voice. Watch: the old-save stash map
  in `gearInit` uses old labels as keys (left as is).

- **Round 94:** the owner asked for a balance pass on enchants, affixes and
  the forge ("+3 shards a piece?") and for rite support skills found as rare
  drops, three a rite. **Audit** (pinned dummy, Station XII, a set worn):
  every stat mythic and the best two Graven and two Beatified lines on all
  ten pieces gave about 150x (Saint) and 110x (Anchoress) the damage of the
  same gear with plain rolls: Beatified MORE DAMAGE multiplied per piece
  (1.2^10), crit 130%, move speed +210%, haste +370%, 16 shards. Mythic
  stats alone were 2.5-2.9x; lines alone 44-90x. **Now:** affix totals over
  all gear are capped and applied once (`AFF_CAP`: might 40, critd 100,
  elite 60, haste 30, reck 60, vital 30, shard 2, echo 20; wrath 40, aegis
  25, fury 40, litany 40, flight 2, shards 4, reaper 25); gear stats capped
  (`GEAR_CAP`: crit 50, speed 40, fervor 120, gold 150, lok 15); shards from
  gear at most 6 (`SHARD_GEAR`), affix haste at most 60; the Shattered
  Reliquary's bonus counts shards up to 12 (`SHARD.bonusCap`). The god roll
  is now 7.7x (Saint) and 11.4x (Anchoress) a plain-roll build with ten
  Tier II enchants; `balance.cjs max` is unchanged (122k a second at XII).
  Enchants: ten at Tier II add about 35% on top; left alone. Base damage
  from gear is not capped (it is the chase). CAPPED shows on a card's line
  when the total is over; ALL LINES lists each cap. **Rubrics:** see
  CLAUDE.md. Might III measured on a held dummy: Chain x1.37, Nail Storm
  x1.31, Holy Water x1.20 (its pool's burn is a shared status and is not
  counted). Drops: Wardens 20%, elites 2%, rares 0.4%, from Station II;
  tier II from VIII (35%), III from XV (18%). Test: `round94.cjs`.

- **Round 93:** the owner asked for a mark on enchants already worn and a
  rework of the Enchanter after a reference screen (a list of rows with an
  emblem, the effect and a badge of three coloured gems; a big framed item
  on the right with BASIC / IN-DEPTH tabs, a material count and one ENTER
  button). Now: one column of 16 rows (32 px), each with a ringed emblem
  (first ingredient inside; gold ring when worn), the name, a second line
  (WORN: PIECE II in gold, READY TO ENCHANT, or n/3 INGREDIENTS) and a
  badge (TIER I/II or NEEDS over three ingredient diamonds, dim when
  missing); a gold edge marks worn rows; the header counts them. Drag (or
  the wheel) scrolls; a violet scroll bar shows where. Right: the piece
  in a glowing octagon (tap it for the gear picker; the Enchanter opens on
  the first worn piece), its name and enchant, then the enchant's name with
  a TIER I / TIER II switch (opens on the tier an ENCHANT would give),
  its text, three ingredient chips and REMOVE / ENCHANT. Old tests (rounds
  33-38) still pass. Test: `round93.cjs`.

- **Round 92:** the owner asked whether the Shattered Reliquary's 4-piece
  (+15% a shard above 4) works at 12 shards, and for a Lantern burn buff.
  **Reliquary:** it works. On a dummy held in place (Station VI gear):
  12 shards with 4 pieces 926-1134 damage a second, with 3 pieces 420-507.
  Each hit only grows about 22% from 6 to 12 shards, because `shardDmgK`
  weakens each shard as the count rises; the gain comes from twice as many
  shots. So hit numbers barely move and that reads as "not working". The
  card now shows the bonus live ("NOW +120%", `reliqNow`, added in
  `setLines`). Trap found: an unpinned test dummy is knocked out of range
  by shard bolts, so more shards look weaker; pin it. **Lantern:** the
  burn was the thurible's 4 a second at any Station. Now a lit foe burns
  for `SETK.lampBurn` (100)% of the lighting hit a second (`e.lampDps`,
  max of hits, cleared when the fire ends, x1.5 with the arms, spread by
  the 6-piece). Station XII, 4 seeds: lantern 7.2 -> 10.6 kills a second
  (thorn 8.4, reliquary 7.4, psalter 7.5, glass 6.8 before). Tried 80 (8.2),
  120 (11.7), 150 (11.4), 250 (14.5). Now her best set at XII: trim
  `lampBurn` if it runs away. Test: `round92.cjs`.

- **Round 91:** the owner asked why Swift Relic (Deep) was weaker than
  Quickened Faith (common) and picked 1 and 4. **Wounds:** five class
  Wounds of round 80 were Deep but no better than a common one with the
  same stat; now Swift Relic 25% haste (was 10), Brawler 20% haste and 20%
  elite damage (was 8 and 15), Seeking Glass 35% elite damage (was 20),
  Litany 15% rite recharge (was 10), Unbowed 12% health and 6% less damage
  (was 8 and 5). Quickened Faith is x0.85 on the cooldown, so 17.6% faster
  a rank: any Deep haste must beat that. **Names under nodes** (`talNamed`):
  only where a lane is at least 2 x radius + 12 + 9 x text size tall and
  every name fits its column. That is 932x430 phones (lane 43 px, the
  owner's) but not 844x390 (37) or 667x375 (35); at 844 the legendary
  nodes' gold bands would touch the names. Note: the phone runs at device
  scale 3; tests at scale 2 get smaller lanes (`round91.cjs` uses 3).
  **Cues:** the Mark draws a red sight over the head; the Cull a red burst;
  Sanctuary the ward's shield in blue; Frenzy red sparks rising (more with
  stacks), Blood Rush red motes, Cadence gold motes (per stack).

- **Round 90:** the owner confirmed the five-tap dev corner works in the
  Home Screen app (that app has its own storage and the manifest's
  `start_url` drops `?dev`), said the Home Screen layout looks fine, and
  reported that a talent's card would not close. **Fix:** tapping the open
  talent again, or anything that is not a node or button, closes the card
  (`canonryTap`). **Sanctuary against Wardens** (the five of Stratum I at
  Station XII, Rites build, 2 seeds, 30 s each): blows landing 1.52 to 1.43
  a second, health lost 27.8% to 24.0% of max a second (about 14% less).
  Left as it is. **Icons redrawn:** Might, Zeal's Flame, Onslaught, Giant
  Killer, Feast (an orb with a cross), Resolve (an anchor), Bastion (a
  tower), Prayer (an open book), Blessing. Test: `round90.cjs`.

- **Round 89:** the owner picked 1-5. **Measured** (`setbal.cjs`, Saint,
  Station XII, nails / stride, 3 seeds, 35 s; it now takes `PASSIVES`,
  `TALENTS`, `LVL`; runs move about 20%): three damage passives 9.8 / 11.3
  kills a second, with a fourth (Zealous Fury) 10.5 / 11.6; Offence talents
  12.3 / 11.1, with the Cull 13.1 / 12.4; Rites talents took 1217 / 290
  damage a second, with Sanctuary 1368 / 241. All inside the noise, so the
  fourth slot, the Cull and Sanctuary were left as they are. **Icons:**
  each of the 62 plain talents has its own relief icon (ui `talnode`).
  **Builds:** tapping the build in use names it (9 letters, `prompt`);
  tapping the other asks first and shows its points a tree and legendary
  talents. **Titles** show on the character select (gold from level 50).
  Test: `round89.cjs`.

- **Round 88:** the owner asked that the talents can never all be filled
  (already true; `round87.cjs` now fails if it stops being so), then picked
  1, 3, 4, 5. **Tighter webs:** twelve more nodes, most set into the chains
  (Offence 26 nodes / 74 ranks, Defence 24 / 67, Rites 24 / 70): 211 ranks
  against 119 points, and all twelve legendary talents would cost 182.
  **The limit on the page:** the rail shows "Earned N of 119" and "211
  ranks to pick from"; the foot says there are more talents than points.
  **Two builds:** BUILD I / II buttons in the foot (`talPage`,
  `SAVE.talPages`, `SAVE.talPage`); swapping is free but only in Vael;
  RESET clears the build in use. **Level gifts:** 50 a fourth passive slot
  (`PASSIVE_AT`), 75 Gilded Bolts and Gilded Steps, 100 Canonised Gold
  robes (earned looks at the Plush stall, `levelLooks`); titles Venerable,
  Exalted, Canonised before the class name on the pause panel
  (`saintTitle`). The fourth passive is real power (a damage passive is
  +25-40%): not measured. Test: `round88.cjs`.

- **Round 87:** the owner sent a Torchlight-style talent screen and asked
  for Saint level 100, a talent point per Station cleared (I to XX), far
  more talents on linked, branching paths, and 3-4 legendary ends a tree.
  **Levels:** `MAX_SAINT` 100 on the same `lvNeed` curve (rites and passive
  slots still open by level 40). **Points:** level - 1 plus `stationPts()`
  (119 in all); a first clear of Stations I-XX toasts the point. **Trees:**
  three webs (`TALENT_TREES[k].nodes`), 7 columns at 0/4/8/12/16/20/25
  points in the tree, 5 lanes; a linked node needs one of its `f` nodes at
  full rank. Offence 22 nodes (62 ranks), Defence 20 (55), Rites 20 (58):
  175 ranks for 119 points, so builds must choose. Legendary ends: Great
  Bolt, the Mark, Blood Frenzy, the Cull; Blood Rush, Unbroken, Aegis,
  Fleet; Brimming, Cadence, the Choir, Sanctuary (hooks in `passK`,
  `hurtEnemy`, `killEnemy`, `damagePlayer`, `gearStats`, the rite cast in
  `updateAbilities`). Old ids kept their hooks; stats now sum through
  `ts(stat)`. Old points came back once (`migrateTalents`, `SAVE.talV`).
  The panel draws nodes without names (the card names them); legendary
  nodes wear a gold band; 12 new icons (ui `talent`). **Balance:**
  `balance.cjs max` now spends all 119 points: damage a second on the dummy
  rose from 67.7k to 94k at Station XII and 684k to 1.1M at XX (one run
  each, crit-noisy), about one Station's worth for a fully farmed account.
  Not tuned further. Test: `round87.cjs`.

- **Round 86:** the owner said "continue" with no pick, so three small
  follow-ups from these notes. **Codex NEW marks:** an entry seen for the
  first time goes into `SAVE.codexNew` (keys `section:id`, from
  `codexSee`; the first build of an old save's Codex adds none,
  `CODEX_QUIET`). A pink dot (`newDot`) shows on the pause tile, the section
  tab and the cell; the marks on a page clear when the player leaves it
  (tab, page or close, `codexClearPage`). The pause tile opens the first
  section with news. **Reroll count:** the button reads "2nd reroll: 2,320
  gold" from the second reroll of a level. **Talents:** unlearned nodes
  draw their icon at 0.92 alpha and locked ones at 0.55 (were 0.7 / 0.3),
  one pixel larger; locked names are a shade lighter. Test: `round86.cjs`.

- **Round 85:** the owner picked suggestion 1 and asked for these notes to
  be brought up to date. The Mendicant's and the Anchoress's 36 rite icons
  and the 24 passive icons are reliefs like the Saint's (`RITE_INK` gained
  the ten other sets and the three passive ramps; `riteButton(size, glyph,
  set, small)` takes `small` for the 19 px passive badges; `RICH_BTN` lists
  all 54 rite icons, built from `MRITES`/`ARITES`). Checked in the three
  Rites panels, the passives grid and the Canonry. The local server had died
  again between prompts.

- **Round 84:** the owner said the sounds are good and picked 2, 3, 4, 5.
  **Saint mythics with sets** (`setbal.cjs`, nails / stride / confessor, 3
  seeds; other tests ran alongside, so treat as rough): at VI none 16.9 /
  14.1 / 13.4 and every mythic within x0.85-1.2 (the kill ceiling); at XII
  none 7.1 / 9.8 / 7.0, the Halo x1.15 / 0.99 / 1.21, Fury x1.34 / 1.15 /
  1.30, Zeal x1.15 / 1.20 / 1.14, the Nailstorm Heart x1.29 / 1.09 / 1.50,
  Eye of Heaven x1.33 / 1.04 / 1.19. No change (see Next steps). **Rite
  icons:** the Saint's 18 are coloured reliefs: a navy disc, the old glyph
  shape raised from it in the set's colour with a lit and a dark edge and a
  shadow (`riteButton`, `RITE_INK` in `props.mjs`; `RICH_BTN` in
  `index.html` stops `navyBtn` recolouring them). The other classes' and the
  passive icons wait for the owner's verdict. **The Codex:** see "Where the
  game stands"; `round84.cjs` opens every card of every section for each
  class at two phone sizes. A Wound tied to a rite shows only for the class
  that has that rite. **Warden trophies:** `wardenTrophy` in `wardenSlain`;
  a kill at a Station new for that Warden toasts NEW TROPHY; Vigil kills
  count but set no Station time. The server had died between prompts
  (a balance run printed nothing): check it before long jobs.

- **Round 83:** the owner picked suggestions 1, 2, 3 again. **Endless Zeal
  per class:** the Mendicant gets +45% damage (not +20%), the Anchoress
  +20% and 2 shards; the Saint's is unchanged (its text reads per class).
  With full sets, 3 seeds: Mendicant iron / alms / bell at VI x1.12 / 1.07 /
  1.20, at XII x1.16 / 1.54 / 1.37 (was x1.07 / 1.27 / 1.09); Anchoress
  reliquary / glass at XII x1.57 / 1.44. **Feel:** the owner gave no notes,
  so sounds were levelled by measurement only (see "Sounds, still unheard").
  **Art:** the Mendicant and the Anchoress have their own busts
  (`portrait(skin, hero)` in `townfolk.mjs`: his brown hood, steel rim and
  iron mantle with ember eyes; her violet hood under the cream veil with
  violet eyes; `bustAnim()` in `index.html` picks one for the pause panel).
  Ingredients, ground loot and the small fx props render with `IRICH`; at
  their size nothing visible changes. Note: `heroPortrait` already exists
  (the character screen's model portrait): a second `const` of that name
  broke the page until renamed; run `err.cjs` after adding any helper.

- **Round 82:** the owner picked suggestions 1, 2, 3. **Mythic Wounds with
  gear** (`setbal.cjs`, full sets, 3 seeds, kills a second against the same
  set with no Wound; runs move about 20%). Mendicant, sets iron / alms /
  bell: at VI none 12.1 / 11.8 / 12.7; the Giant's Mace x1.50 / 1.43 / 1.30;
  Endless Zeal x1.14 / 1.02 / 1.05; Earthbreaker x1.29 / 0.93 / 1.09 before,
  x1.36 / 1.03 / 0.87 after. At XII none 4.8 / 6.9 / 4.9; the Giant's Mace
  x1.65 / 1.38 / 1.39; the Halo x1.15 / 1.49 / 1.33; Fury (40% health) x1.46
  / 1.28 / 1.69; Zeal x1.07 / 1.27 / 1.09; Earthbreaker x1.36 / 1.25 / 0.99
  before, x1.81 / 1.41 / 1.39 after. So his mythics work once he has a set;
  only Earthbreaker changed (400% from 250%, radius 110 from 95). Anchoress,
  sets reliquary / glass: at XII none 5.7 / 5.2, Prism Heart x1.45 / 1.82,
  Choir of Glass x1.47 / 1.38; at VI Prism x1.07 / 1.04 (the kill ceiling).
  Prism Heart was left alone: +25% damage was tried and gave x1.70 / 2.17 at
  XII. **Wound screen:** tapping a held tile opens its card (`heldTiles`,
  `game.stig.peek`, `renderPeek`; any tap closes); a sacrifice plays for
  `SAC_T` 1.15 s (`renderSacrifice`: the seven ranks as tiles on a ring fall
  to the middle in turn and break into pixels, the emblem grows; taps wait;
  skipped under `HS_AUTOSTIG`) with its own synthesised sound (`sacrifice`,
  `tools/build-sacrifice.py`: seven cracks, then a low bell; not heard, only
  built); each reroll in one level costs `REROLL_UP` 1.5 times the last
  (1,380, 2,060, 3,090 at VI). **Art:** the Penitent Colossus has a real
  hood (a big sack head set forward, a cowl over both shoulders, a dark
  opening with ember eyes); the Inquisitor has his own spaulders (`spaulder`
  in `elite.mjs`: a dome, two lames with steel rims, a flange and a spike);
  gear, set, Hallowed and mythic icons (`IRICH` in `vfx.mjs`) and the
  portrait render with gentle `rich` shading (a small change at icon size).
  Test: `round82.cjs`. `e2e.cjs` ends in the tutorial's Wound step
  (`state: stig`) on build 81 as well: not new.

- **Round 81:** the reroll's price, measured. Gold from one full clear
  (every foe, breakable, chest, imp, the Warden, the Reliquary 60% of the
  time; coins 3-9 x the Station's `gold`): about 1,900 at Station I, 3,400 at
  III, 6,500 at VI, 12,000 at X, 14,800 at XII, 20,800 at XV, 25,000 at XX. A
  reroll costs `REROLL_BASE` 500 x the Station's gold rate, rounded to 10
  (500 at I, 1,030 at IV, 1,380 at VI, 2,430 at XII), about a quarter of a
  full clear; still paid from `run.gold`. The sacrifice stays random (the
  owner wants it a gamble). Mythic balance at Station VI, no gear, 4 seeds,
  kills a second against no Wounds (`setbal.cjs` now takes `WOUNDS` and
  `HPK`): Saint Halo x1.31, Fury x2.0 (held at 40% health), Nailstorm x1.66
  (pierce removed; was x2.18), Eye x1.28, Zeal x1.46; Anchoress Halo x1.21,
  Fury x1.45, Choir x1.46, Prism x1.17, Zeal x1.13; the Mendicant x0.96-1.22
  (bare at VI his kills are capped by foes reaching him; damage taken fell
  from 117 to about 90 a second). Raised: Endless Zeal (x3 Zeal, 30% rite
  recharge, +20% damage), the Giant's Mace (+50%), Earthbreaker (250%),
  Choir of Glass (+30% damage), Prism Heart (+25% crit, shard crits triple).
  Each mythic has its own emblem (loot `mythic`, `MYTHIC_ICONS` in `vfx.mjs`,
  icon `myth:N`). The level-up screen shows held Wounds in its top corners
  (`heldStrip`: rarity-framed tiles, rank in the corner, mythics first).

- **Round 80:** level-up Wounds. Six more per class (`hero`-tagged in
  `WOUNDS`, ids `s*`, `m*`, `a*`): mostly stats added in `gearStats` (crit
  damage, elite damage, haste, rite cooldown, dash, armor, gold, health),
  plus Great Nails (every 9th/6th bolt a great nail), Groundbreaker (mace crits
  crack the floor; `QUAKING` guard, 0.35 s cap) and Shatterpoint (her kills
  burst into splinters; `splint` bolts never burst again, 0.12 s cap). A
  fourth rarity, MYTHIC (`WOUND_RARITY[3]`, `mythic: true`, one rank,
  ids `x*`): three for everyone (the Unbroken Halo, Martyr's Fury, Endless
  Zeal) and two per class. Mythics are never on a card; the level-up screen
  has SACRIFICE (`askSacrifice`, `sacrificeWounds`: asks first, then takes
  `SACRIFICE_N` 7 ranks at random from non-mythic Wounds, gives one random
  mythic from `mythicPool()`, uses the level's pick, and shows the mythic
  card with what was given up) and REROLL (`rerollWounds`, `rerollCost()`:
  `REROLL_PCT` 10% of `run.gold`, rounded up, at least 1; the account's gold
  is untouched; R on a keyboard). The HUD's level bar hides while the cards
  are up. Test: `round80.cjs`.

- **Round 79:** the three boxiest models re-sculpted (`elite.mjs`). The
  Coffin Golem is a barrel chest of stone swelling into shoulders and hips,
  with the coffin lid painted onto the chest as a breastplate (`lid(x, y)`,
  straps and cross kept to it). The Bellwright's bell hangs tipped from a
  wooden yoke over his shoulder with leather straps (`TB` tips its parts).
  The Organist has no case: a hump under the robe, a rounded wind-chest and
  seven pipes fanning out of his back. `rich` shading now also covers
  commons (`common.mjs` `RICH`), rares, the Ossuary's commons and rare, and
  the three heroes with all their set looks (`base.mjs`, calmer numbers).
  `NORICH=1` renders the old shading for a comparison sheet.

- **Round 78:** the owner found elites and Wardens looked pieced together.
  `render()` takes `rich: true` (`sdf.mjs`; all elites and Wardens through
  `elite.mjs`'s and `ossuary.mjs`'s `wshoot` render calls): smooth-union
  radii grow (x1.5 + 0.5; a prim with `noMelt` keeps its own), each point
  marches toward the light for a soft cast shadow from other parts, a second
  wider occlusion sample darkens creases, the whole figure falls off toward
  its bottom-right, material seams on one surface drop a shade on the side
  away from the light, and the normal is bent for detail: hanging folds on
  cloth ramps (`RICH_CLOTH`), broad lumps on flesh, bone and stone
  (`RICH_LUMP`), a faint grain on wood. Options: `rich: { melt, meltAdd,
  shadow, fall, reach, detail }`. Still to do by hand if the owner wants
  more: the bell on the Bellwright's back and the Organist's organ are
  separate boxes by design; rares and commons do not use `rich` yet.

- **Round 77:** shards in flight are a little bigger (`crystal(i, true)`:
  radius 3.9), leave a faint ice pixel trail (the `holy` ramp at 0.3 alpha)
  in place of the glow-pass line, glow ice-blue and burst ice-blue on a hit.
  Attack sounds, all from CC0 packs already credited (Swishes, 80 CC0 RPG
  SFX, 100 CC0 SFX, Magic Spell SFX; recipes at the top of `SFX` in
  `build-sfx.py`): `swing` and `mace` (the Mendicant), `mswing`, `mcast`
  and `mslam` for monsters (`performAttack` and hazard detonations, through
  `sfxAt(name, x, y, o)`, which fades with distance and is silent past 300
  px), `cast` on every rite (`riteFlare`, lower for a Reckoning), `glass` on
  a shard crit. The chime plays at four pitches, low for a great shard.
  None of these were heard, only measured: ask the owner about levels
  (`VOL`). The packs download from opengameart.org in this environment
  (kenney.nl is blocked). Elites and Wardens each wind up their own way
  (`WIND` in `elite.mjs`: turn and shift of the second wind-up frame; a
  variation of the lean, not new sculpts). The Thorned Crucible's ring is
  45% wider at 4 pieces and 65% at 6 (`SETK.thornR4`, `thornR6`): VI 13.1
  (was 12.1, inside the noise), XII 6.9.

- **Round 76:** shards in flight use a slimmer crystal (`crystalbolt`, 16
  headings, `crystal(i, true)` in `vfx.mjs`) and ring with a glass ping
  (`chime`, synthesised by `tools/build-chime.py`, no sample pack). Every
  common, elite and Warden attack has a second wind-up frame: the wind-up
  pose reared back about the feet (`rear(make, rot)` in `base.mjs`, built on
  `posedFrame`); the engine already played 3-frame attacks. Anchoress
  balance, 4 seeds (kills a second, VI / XII): reliquary 17.7 / 7.5, glass
  18.1 / 6.1, psalter 15.0 / 5.8, thorn 12.1 / 7.1, lantern 13.9 / 6.8,
  after flat 6-piece multipliers for the Lantern and the Psalter (`SETK.six`
  1.3 each; raising `lampK` or `psalK6` did nothing measurable). Note: edit
  `SETK` by matching text, not by line number (a `sed` by line missed once).
  Tests starved when seven ran at once: run at most four in parallel.

- **Round 75:** the shards the Anchoress fires are drawn with the hovering
  `crystal` sprite, picked by heading (the frame whose slanted angle matches
  the flight, no canvas rotation; `shardbolt` stays only as a fallback).

- **Round 74:** a review pass over the whole game. Balance (Mendicant): the
  Almsgiver's wave starts at 4 pieces (every 5th blow at 20+ Alms, radius
  `SETK.almsR`; every 3rd and `almsR6` at 6); the Gaoler's Keys throw chains
  every 4th blow at 4 pieces (2 Fetters on foes within `SETK.gaolR`) and
  drag from farther and faster; the Bell's `ringK6` 3 (was 2). Menus: the
  level-up screen's shade is 0.92 and damage numbers stop under it; locked
  rites in the Rites grid are brighter and every set line shows in its
  set's colour. Fix: the Saint-level toast named the first rite of any class
  at that level (a Mendicant read "Nail Storm"); it now names only the
  class's own and otherwise says when the next rite opens. Ambience: foes
  wading in the Nave leave ripples (capped at 36, off under `LOWFX`).
  `stratum.cjs` forces a room map (it failed on open maps now and then).

- **Round 73:** the Anchoress's shards are crystal blades (fx `crystal`, 16
  headings, `crystal(i)` in `vfx.mjs`; `shardbolt` is ice too) hovering in a
  ring over her head (`shardPos` returns `up`; ground orbit only for Nova,
  the Cathedral, the Thorned Crucible and the wide orbit; shards glide
  between the two). Level-up cards: Wounds take `hero` (`rollStigmata`
  filters by class and equipped rites); the Saint keeps Orbiting Nails, the
  Mendicant gets Long Reach (Piercing Faith) and Aftershock, the Anchoress
  Reliquary's Call (+1 shard) and shard names for the nail cards
  (`HERO_TEXT_A`). Test: `round73.cjs` (rolls every rite loadout per class).

- **Round 72:** every class has its own five sets and starter set; none are
  shared (`HERO_SETS`, `STARTER`, `mySets()`, `starterSet()`, `ALL_SETS`).
  The Mendicant: the Mendicant's Rags (starter), the Beggar King's Iron
  (crushing blows), the Wanderer's Road (Momentum), the Almsgiver's Bowl
  (Alms stacks from kills, waves), the Gaoler's Keys (Fetters that slow,
  drag foes in and lock), the Cracked Bell (rings). The Anchoress: the
  Anchorite's Shroud (starter), the Shattered Reliquary, the Glass Martyr
  (shard crits), the Mother's Psalter (rites fire every shard), the Veiled
  Lantern (burning), the Thorned Crucible (the shard ring cuts). Each has
  arms (`ARMS`), a skin (`SKINS` with `hero`; hero modules build only their
  own), item icons (`SET_LOOK`, `SET_ICONS` order matches), a badge, a
  sigil, a Penitent Cell (`CELLS`) and colours. Their rites were remapped
  to the new sets (`MRITES`/`ARITES` `set`). Old pieces convert once
  (`migrateSets`, `SET_MIGRATE`, `SAVE.setsV`). Also: the Anchoress raises
  her reliquary while shards fire (`raise` anim, `p.raiseT`); hits on one
  foe within 0.35 s merge into one number (`e.lastNum`); the forge's
  AFFIXES tab has ALL LINES (`renderAffixList`); new proc lines (Graven
  `echo`, Beatified `tempest` and `reaper`; `procHit`, `setsOnKill`).
  Set balance (kills a second, 2 seeds): Station VI Saint sets about 14-16,
  the Mendicant's iron 12.6, road 14, alms 8.9, gaol 7.4, bell 14.4, the
  Anchoress's reliquary 16.4, glass 17-18, psalter 14.9, lantern 13.6,
  thorn 11.7. Station XII: Saint 4.3-10.5, Mendicant 3.7-7.0, Anchoress
  4.75-6.4 (glass 5.9 after its x1.4). His Alms and Gaol sets trail at VI:
  melee kills there are capped by how many foes reach him, so area helps
  more than damage. Tests: `round72.cjs`; `setbal.cjs` runs each class's
  own sets; the soak takes `SOAK_HERO`.

- **Round 71:** the Anchoress, a third class (`HEROES.anchoress`, `isAnch()`,
  `noBow()`; class card on the create screen, which now lays out every
  `HEROES` key). Reliquary shards circle her and fire on their own
  (`SHARD`, `shardCount`, `shardDmgK`, `updateShards`, `fireShard`,
  `shardCut`; drawn as y-sorted actors, `drawShard`). Fewer shards hit
  harder each (`(4/n)^0.35`), so every extra shard is about +10-15%. Her 18
  rites are `ARITES` (`castAM1`/`castAM2`; her own Reckonings `shattered`
  and `cathedral` run inside `updateShards`, the other four go through
  `PEN_BASE`), each with a glyph, `RITE_MORE`, `TWIST`, `RITE_LV` and a
  Wound. Her set, the Shattered Reliquary (`VSETS.reliquary`, `hero`):
  2 pieces +2 shards, 4 pieces +`SETK.shardPer`% damage per shard above 4 (`SHARD.base`),
  6 pieces votive shards on every rite. Her arms (`ARMS.reliquary`, loot
  `aarms`) and six Hallowed pieces (`hero: 'anchoress'`) add shards; her
  bow and quiver pieces can roll `it.shards` (`rollShards`). Sprites:
  `tools/models/anchoress.mjs` (wraps `saintModel` with `HEROES.anchoress`
  in `base.mjs`), the `reliquary` skin, `shard`/`shardbolt` in the fx sheet.
  Then affix tiers after the owner's reference: Graven (advanced) and
  Beatified (ultimate), two lines each per piece (`GRAVEN`, `BEATIFIED`,
  `AFF_TIER`, `it.adv`, `it.ult`, `affixAdd` into `gearStats`; hooks for
  crit damage, damage to elites, attack speed in `fireCdOf`, Reckoning
  charge, more damage in `dmgMul`, less damage in `setGuard`, dash charges,
  shards). Graven lines drop on rare+ pieces (`GRAVEN_DROP`, `rollGraven`);
  Beatified never drop. The forge's AFFIXES tab (`renderAffixes`,
  `affixTap`, `affixGeo`, `affixCost`) cuts and recuts them: Graven 8
  Emberstones and gold, Beatified 40 Emberstones, much more gold and a
  Reliquary Tear (`SAVE.tears`, `maybeTear`, `TEAR`, pity `SAVE.tearDry`;
  from the Weeping Reliquary and Wardens of Station X+ or Vigil 30+; loot
  `rtear`). Cards show the lines with a coloured diamond (`affixLines`).
  Tests: `round71.cjs`. The soak now waits out the reload that CREATE causes.

- **Round 70:** characters. Up to four (`MAX_CHARS`), each a whole save with a
  class fixed when it is made (no switching: the other saint in the close,
  his map marker, `askHero`/`switchHero` and the Switch Saint tile are gone).
  The active character stays under `hollow-saint`; the others under
  `hollow-saint-char-<id>`; the roster under `hollow-saint-chars` (`roster`,
  `charMeta`, `playChar`, `createChar`, `deleteChar`). Settings, mute, dev and
  the tutorial carry over (`CHAR_GLOBAL`). Changing or making a character
  writes the saves and reloads (`sessionStorage` `hs-autostart` goes straight
  to Vael). An old save becomes the first character on first load. Front
  screens (`renderTitle`, `renderChars`, `renderCreate`, `frontTap`,
  `charsLayout`, `createLayout`): splash, then character select (slots with
  portrait, level and best Station, a delete tab, the hero on a lit ring,
  the logo box with the class, START, REPLAY TUTORIAL), and character
  creation (two class cards, a name: ANOTHER or TYPE ONE, CREATE). START and
  CREATE sit just below the middle so e2e and soak taps go straight through.
  Also: tapping a set in Odile's Gift shows its card; a claimed bounty shows
  the gear it paid (`game.itemPop`, `renderItemPop`); the bag sorts by rarity,
  slot or newest (`SAVE.bagSort`, `BAG_SORTS`, items get `t` in `bagAdd`);
  the pause panel shows HP, damage, Sanctity and Saint level against
  `SAVE.lastStats` (taken in `newRun`); the Forge's Values tab has lit quality
  headers and banded rows; site markers in Vael are navy hexes with a gold rim.
- **Round 69:** Pell's stall has COMPARE (`game.shop.cmp`): the worn piece's
  card takes the list's place beside the one for sale; BUY moved to the right
  button. Tapping a talent opens its card by the node (now, next, rank; drawn
  after a `layerBreak`), and the foot keeps LEARN and RESET with a hint.
  Sounds: a light tick on hub tabs and a softer one when a card changes,
  `buy` on a purchase, `learn` on a talent point. A dot marks the Gear tab
  while the bag holds new pieces. The Descent and Vigil arrows are drawn by
  `navArrows`; the Descent's columns have banded rows. `cardAnim` keeps one
  timer per card position (`CARD_SEEN`), so two cards on one page do not
  restart each other's fade.
- **Round 68:** polish. Town services (Pell's stall, the Forge, the
  Enchanter, the Altar) put their list in a panel with a lit header strip
  (`listPanel(L, acc, label, note, bottom)`) and draw rows with `rowPlate`;
  the Enchanter's card is lit in the enchant's colour. Every talent has an
  icon (`TAL_ICON`, `talIcon`: passive icons in the tree's colour, plus a few
  rite and loot icons). Motion: switching hub tabs slides the page in from
  the side the tab lies on and fades it up (`game.hubT`, `game.hubDir`, the
  translate round the menu calls in `render`); an item card fades in when a
  new piece is picked (`cardAnim` in `cardPlate`); fades are queued in
  `UI_FADES` and drawn over the screen at the end of `render`. The bag's
  Gear tab dropped its Rites button and Censer badge (they are tabs now) for
  one stats panel: health and Sanctity in the header, every stat as label
  and value, then sets. Wound cards are as tall as their text needs
  (`stigLayout`) and show the rank. Rite names on two lines drop the set line.
- **Round 67:** the character hub and menus, part 3. The bag, rites, talents
  and the Censer share one row of tabs in the title bar (`HUB`, `hubTabs`,
  `drawHub`, `hubTap`, `hubGo`; `hubEnter`/`hubClose` and `game.hubBack`
  replace the old per-page back states; `invTabs` is the first three hub
  tabs). Talents can be learned anywhere from the bag. Rites: a rail of slot
  tiles (Rite I, Rite II, Reckoning, Passives) with hex icons (`hexPath`,
  `hexIcon`, `pill`), the slot's six rites as hex icons in a 3 x 2 grid (rank
  and level pills), the chosen rite in full on the right; `riteLayout` keeps
  `tab(c)` and `card(_, i)`. Talents: a tree rail (`talTabs`, emblems in
  `treeEmblem`) and a node graph (tiers left to right under an axis of
  `TAL_NEED`, round nodes with rank badges, lines lit once the next tier is
  open; `talLayout().node`/`cell`). Settings: a full page with a section rail
  (`SET_SECS`; `OPT_ROWS` carry `sec` and `seg`) and a strip of choices per row
  (`row(i)` is the strip of the open section's i-th row). HUD: `gild` and the
  bars are navy and gold; round buttons and the stick knob are recoloured
  once per icon (`navyBtn`: the light disc turns navy, dark lines pale,
  saturated colour kept) with a gold ring. Wound cards are navy cards lit in
  their rarity's colour with the icon in a hex; the death summary is a navy
  card (crimson after a death, gold after a full descent). The town map's
  labels sit on dark backings and step aside when they would overlap.
- **Round 66:** menus, part 2, after the owner's reference screens (a
  mobile ARPG's full-screen menus). Font: Saira Semi Condensed from the
  `@fontsource` npm package (Google Fonts is blocked here; npm works), SemiBold
  plus Bold (`isBold`: titles with `glow` and text at `sc` 1.5+). Text shows
  in mixed case: source strings stay in capitals and `caseOf` converts them
  (memoised): up to four words with no punctuation become Title Case, longer
  ones sentences; `CASE_TERMS` (Zeal, Warden, Station...) and every multi-word
  `name` in the data (`caseNames`) keep their capitals inside sentences;
  Roman numerals, HP, XP stay upper; "6 S" becomes "6 s". A string that
  already has a lower-case letter is left alone, so `wrapW`/`wrap` case the
  whole string first and their lines pass through. Menu text (`UI_SOFT`, set
  in `render()` once a window is up, and on the title) gets a soft drop
  shadow, not the black outline. Windows: `panelFrame` turns any window over
  75% of the screen into a full-screen page (`backdrop(style)`: cached
  canvas, navy, violet for `_silver`, ember for `_iron`, crimson for
  `_blood`, diagonal light, a warm glow and hex lattice at the foot);
  `headerBar` then draws a dark title bar the width of the screen. Smaller
  windows are navy cards. The gilt corners are gone (`frameOrnaments` is a
  no-op). The `close` sprite is drawn as a back arrow (`backArrow`) in menus.
  Tabs are solid gold plates with dark text (`tabPlate`, `TAB_INK`); buttons
  are bright plates (`BTN_KIND`: gold and silver with dark text, other
  colours with white) with a sheen; pickers are dark fields with a fine edge;
  item tiles are filled in their rarity's colour (`itemSlot`). The pause
  screen is a right-hand panel of tiles (`pauseLayout`, `pauseIcon`,
  `pauseTap`: Bag, Rites, Map, Settings, Sound, Switch Saint, Dev, Layout,
  Resume) with the saint and Saint level at the top; the bag opened from it
  returns to it (`game.invBack`). The title's start prompt sits on a fading
  band. `menus.cjs` takes `FONT=file` and `ONLY=a,b`.
- **Round 65:** menus, part 1: dark glass and gold. A UI kit replaced the
  flat ink boxes everywhere: `panelFrame` (translucent body, accent wash at
  the top, fine rim and inner rule, gilt corners), `headerBar`, `inset`,
  `rowPlate`, `tabPlate`/`tabButtons`, `goldRule`, `invButton` (gradient
  pill, gold rim, dips where tapped), `pickerBtn` (every `< X >` label), and
  `itemSlot` (a sunken socket lit from inside in the rarity's colour). Item
  cards (`cardPlate`, `drawItemCard` and the bag's own card) show the piece's
  icon in a socket, a gold divider, arrows on stat comparisons and a badge for
  better or worse than worn. The bag: a spotlit hero on a pedestal, glass
  panels for totals and the grid, a capacity bar. Title text can glow.
  Windows fade in. Next: re-lay out the pause screen as a card, the Descent
  panel, Wound cards and the title screen.

- **Round 64:** brightness. Pixel effects skip each ramp's near-white
  shades (`dimR`); Judgement and Hammer of Heaven pillars are warmer and
  see-through, cast flares, arcs, crescent rings, pool glows and impact glows
  are dimmer, and a dying monster's first instant washes white instead of
  turning solid white. Sprite effects for the biggest moments (vfx.mjs): a
  Reckoning's turning sigil on the floor in its set's colour (`sigil_<set>`,
  12 frames, drawn at scale 2 under the actors) and a Warden's fall, a gold
  column that bursts along the floor and sends sparks up (`wardenfall`).
  `drawFxs(ground)` draws one-shot sprites in the ground or air pass, `anchor`
  at the frame's foot. The Burning Choir's 6-piece Reckoning x1.9 (was 2.2):
  Station VI back in the pack (Saint 19.2, Mendicant 15.0), XII nearly
  unchanged (6.3, 7.7). `setbal.cjs` reports `reck` (Reckoning uptime).

- **Round 63:** animation overhaul, part 4 (monsters). Kills burst in the
  monster's family colour (`FAM_RAMP`) with a rising soul; elites add a
  shockwave, crack and beam of light, Wardens a big one as they fall.
  Swipes and cones leave a crescent streak, slams and lobbed blasts a
  shockwave, burst and crack, shots a burst where they land; a ring tightens
  at a monster's feet through any wind-up of 0.3 s or more.

- **Round 62:** animation overhaul, part 3 (hero bodies). Both saints:
  an 8-frame idle (breath in whole chunky pixels, the cape stirring, the
  halo rising and settling, a blink; the Mendicant's mace shifts), a 4-frame
  cast (gather, raise, thrust, settle; paced by each cast's own length,
  `castMax`), a 3-frame flinch, and dust at each footfall while running.

- **Round 61:** animation overhaul, part 2 (rites). Every cast draws a
  rune circle with light rising from it (`riteFlare`; a Reckoning adds a big
  shockwave); `pfxSkill` layers pixel effects on every rite effect (novas,
  Judgement's pillars get a falling `beam`, Censer and Cinder Slam a ring of
  pixel `flames`, brands and choirs crack the floor, waves and hymns throw
  spray); `maceHit` gives every Mendicant rite blow a shockwave, burst and
  crack; the Rain's lashes burst; wards and vows show a shield of light;
  bound foes a turning ring of shackles. Foes hit now wash white over their
  sprite instead of turning solid white. Test: `round61.cjs`.

- **Round 60:** animation overhaul, part 1 (basic attacks). A pixel effects
  kit (`pfx`, `px2`, `pxRay`, `pxRing`) draws chunky 2x2 effects at run time
  in `FXR` ramps with glow under them, in the set's colour (`shotRamp`). The
  Saint: a star flash at the bow (`pfxMuzzle`), chunky cooling bolt trails,
  hit bursts (rays, a widening ring, a hot core; crits add a cross flare and
  shards). The Mendicant: a blazing crescent smear leading each blow, a
  shockwave along the floor, cracks on crits and blows on three or more foes;
  his many-foe hits use small glow-free bursts so they do not wash out. Next
  parts: rites, hero body animation, monsters. Test: `round60.cjs`.

- **Round 59:** open maps (`layoutOpen`, `OPEN_SHARE`): about two descents
  in three now roll winding paths of open ground that widen into clearings
  (round, long galleries, or a ring round a block of wall), with dead-end
  pockets for treasuries and shrines and sometimes a loop; edges smoothed,
  no rooms or gates. Zones (the nearest clearing per tile, `room.zone`)
  stand in for rooms for spawns, the Toll, the leash, the map and the room
  types. A small layout is laid out again. The dev WORLD tab has a MAP
  picker. `maps.cjs` checks both kinds. A suspended run saves its map kind
  (`SAVE.suspend.map`) and the map-kind dice are always drawn, so a resume
  rebuilds the same map; a resumed spot in a wall moves to the start. The
  finisher (`execute`) lands on a clear side, and the Saint falls back to his
  last clear spot (`safeX`) if a push out of a wall fails. Test: `round59.cjs`.

- **Round 58:** fix: the Mendicant had the Saint's floating crossbow in
  Vael (`update` called `updateFloatBow` in town for both heroes).

- **Round 57:** balance. `setbal.cjs` now reports `reck` (share of the fight
  spent in Reckoning), which showed the Choir's deep weakness was damage, not
  uptime (75-85% at both Stations). The Burning Choir: x2.2 in Reckoning at 4
  and 6 pieces (`SETK.choir4`, `choir`), and in Reckoning foes within
  `choirR` burn for `choirHp` 2% (`choirHp6` 3%) of their health a second
  (`choirShare`). The Font's 6 pieces: smaller spread (`fontGrow6` 1.35),
  bigger share (`fontHp6` 10%). The Confessor's four pieces +155% (was 170).
  Shares of health now go through one helper, `shareTick`. Lesson: a share
  of health a second barely moves kill rate (it scales with the foes in
  reach); a flat multiplier pays deep and is capped early.

- **Round 56:** the app icon (`tools/icon.mjs`, `assets/icons/`): the
  Saint's hooded bust under a floating halo in a stone arch lit violet, drawn
  on a 64x64 palette grid in chunky pixels so every size is a whole-number
  scale (180 for the iPhone home screen, 32 favicon, 192 and 512 in
  `manifest.webmanifest`). Linked in `index.html`'s head with
  `apple-mobile-web-app-title`.

- **Round 55:** switching saints is easy to find: SWITCH SAINT on the
  pause screen in town (`heroBtn`, asks first), and the other saint in the
  cathedral close has his name, "PLAY AS HIM" and a gold ring at his feet,
  plus a badge on the town map. The Mendicant's own look everywhere: Wound
  cards show a mace (`weapon/mace`, new sculpt) and his names (MACE OF
  WRATH, WIDE ARC, LONG REACH, HEAVY BLOWS); talents (HEAVY BLOWS, GREAT
  BLOW); his arms are maces and satchels (`marms` icons in every set's
  colours, names through `nm(it)`: ARBALEST to MAUL, QUIVER to SATCHEL and so
  on); the Penitent's Prod shows as a spiked crimson mace for him. LONG
  REACH (the pierce Wound) now lengthens his reach. Test: `round55.cjs`.

- **Round 54:** the Drowned Font's pools spread over their first 1.5 s
  at 4 and 6 pieces (`SETK.fontGrow`/`fontGrow6` for the Saint, x1.3/x1.5;
  `fontGrowM`/`fontGrow6M` for the Mendicant, x1.15/x1.25, since his pools
  are big already). Font 4 + Confessor 2: pools bind foes that wade in
  (once every 3 s each), and bound foes take the Font's share of health as
  if in a pool (`fontShare`). The Mendicant's wind-up cocks the mace behind
  his shoulders (it sat on the halo and merged at chunky size). Enchants
  re-checked at Station X after round 53's changes (Relentless now with the
  pack; the run was noisy). Test: `round54.cjs`.

- **Round 53:** polish for the Mendicant before a third saint. His cards,
  talents, passives and altar powers say blows and the mace (`heroText`,
  `HERO_TEXT`); the Nails set and pierce powers lengthen his reach; his
  swing has five frames (gather, wind up, strike, follow through, settle;
  timed in the anim picker); the arc of light takes his set's colour or the
  Plush trail (`boltFx`) with afterimages of the mace head; blows on three
  or more foes or crits add a deeper crunch, and shake grows with foes hit.
  Set cards on small phones fold the lowest tiers into a gold "TAP HERE"
  line that opens every bonus (`setPopLayout`, `renderSetPop`,
  `game.inv.setTap`). The Undercroft has dust shafts sifting from the
  vaults and a draught every 12-25 s that leans the dust, bends torch
  flames and blows sparks (`updateUndercroft`, `drawDust`, `draftK`).
  Balance: more Zeal a kill at deep Stations was tried and did nothing at
  XII (even x5), so it was dropped (next steps 6 has why). The Choir hits
  harder in Reckoning (`SETK.choir` 1.5, `choir4` 1.6); Font pools also take
  a share of a foe's health a second (`SETK.fontHp` 4%, `fontHp6` 8%, half on
  elites, none on Wardens or the dummy; `hurtEnemy` `opts.share` skips
  multipliers). Enchants from Stations X and XV for both heroes
  (`enchbal.cjs` takes `HERO`): Relentless capped lower, Frostbite and
  Reaper's Mark raised. `setbal.cjs` takes `SETK='{...}'` overrides. Test:
  `round53.cjs`.

- **Round 52:** Ember Step bursts where it lands (nova damage, so the
  Stride set multiplies it), its fire is twice as hot, its twist is a
  second burst, and with the stick idle it leaps at the best cluster in
  reach. The Last Confessor binds on its own (`boltStrike`: every
  `SETK.bindEvery2` (10th) hit at 2 pieces, every `bindEvery` (6th) at 4),
  and bound foes burst on death from 4 pieces (was 6). The Drowned Font's
  pools draw foes in from 4 pieces at half strength. The bag's card stops
  set lines above its buttons and drops the lowest tiers whole when they
  do not fit (it ran into TAKE OFF on small phones). The four-piece damage
  can differ per set (`SETK.fourBy`, `fourOf`; the Confessor 170%). Set
  balance checked at Stations III, VI and XII (next steps 6). Test:
  `round52.cjs`.

- **Round 51:** drag to aim the Mendicant's Smite, Shackle Blow (a blow
  circle), Nail Burst (blow and fan), Penitent Charge (leap), Iron Hook
  (chain line), Hammer of Heaven and the Deluge (zones) (`AIMABLE`,
  `renderAim` kinds `blow`, `nailfan`). Seven Hallowed pieces for his rites
  (`LEGENDS` entries with `hero: 'mendicant'`, keys bigBlow, loudToll,
  longCharge, moreShards, longVow, deepTide, bigHammer; icons 31-37 in
  `LEGEND_ICONS`); pieces tagged `hero` drop (and sell at Pell's) only for
  that hero, and the Saint-only ones (Ward, Nail Storm, Censer, Judgement,
  the Longway Arbalest) are tagged `saint`. Set balance: the flat damage of
  four pieces is now +110% at 4-5 pieces and +25% at 6, counted for one set
  only (`SETK.four`, `four6`); Confessor bonuses up (2: x1.6, 4: x2.8,
  6: x3), Font 6 x3 and Font 4 x4, Choir 6 x1.12, Stride 6 x7 for 7 s and
  Stride 4 x4.5; set card and rite lines are built from `SETK`. Before:
  Saint mixes 5.1-9.6 kills a second against full sets 9.9-16.0. Test:
  `round51.cjs`.

- **Round 50:** the Mendicant's set looks (`mendicant_<set>`) and his own
  18 rites (`MRITES`, see "Two playable saints"). Crossbow Wounds read right
  for the mace and Piercing Faith is not offered to him. `setbal.cjs` had
  lost its braces, so every set build cast Holy Water, Chain and Rain; it
  now casts each set's own rites, and `HERO=mendicant` runs his. Set
  balance at Station VI (kills a second / damage taken a second): the
  Saint's full sets 9.9-16.0 / 62-103, no set 3.2 / 216; the Mendicant's
  first pass 7.7-18.5 / 23-68 and 7.7 / 97 bare, so the mace went from
  1.9x to 1.6x, his guard from 20% to 10%, the Tolling down and Shackle
  Blow and Iron Hook up: now 9.0-13.8 / 19-73, bare 4.7 / 166. Test:
  `round50.cjs`.

- **Round 49:** the Mendicant, a second playable saint (melee mace, see
  "Two playable saints"); `boltStrike` now holds every bolt on-hit effect.
  One Warden blow takes at most 40% of the Saint's health (`WARDEN_BLOW`,
  `isWardenSrc` in `damagePlayer`; `balance.cjs` applies it). Yard
  records: a 60 s test (`YARD_TESTS`, `yardTestKey`; 30 s bests stay in
  `SAVE.yardTest`, 60 s in `SAVE.yardTest60`), tap a build then DELETE
  BUILD (asks; `yardForget`), and the build's yard best along the bottom of
  the Rites panel's detail. The Drowned Nave: drops fall in view and ring
  where they land, brighter on the flood, with the drip sound on landing
  (`updateDrips`, `drawDrips`); the Saint leaves ripples while wading.
  `preview.mjs` and the sheet list know `mendicant`. An open question
  (`ask`) now takes the keys (Enter yes, Escape cancel), so M or I cannot
  open a window behind it (the soak found that). Test: `round49.cjs`.

- **Round 48:** Training Yard RECORDS tab (every build, best 5 s and best
  30 s test, START 30 S TEST, RESET RECORDS with a question). Drowned Nave
  chapels get a deep sea-blue runner with pale trim (`tiles_d`,
  `DROWN_SHEET`; targets may be `[ramp, shift]`). Stratum III: pale ash
  falls through the dark (`drawAmbientGlow`, a third under `LOWFX`), the
  cairn's candles are bigger so their green flames survive the 2x2 grid and
  its light is green (`ash`), and skull heaps rattle when the Saint brushes
  past (`updateCritters`; the bone death sounds, high and quiet, on the
  effects bus: `sfx(..., { bus: 'sfx' })`). Balance numbers gathered for
  the owner (next steps 6). Test: `round48.cjs`.

- **Round 47 (polish):** hedges are taller, in 3/4 view with a lumpy lit
  top, and the flower beds show their soil and bigger blooms from above
  (`hedge`, `flowerBed` in `town.mjs`). The lone Acre fence piece west of
  its gate is gone. The Rites panel header names the next rite the Saint's
  level opens (`nextRite`); the Great Penance opens at 40 (was 45). The
  Passives tab lists wearable passives first and locked deed ones last
  (`passOrder`; icons still index `PASSIVES`). Ossuary chapels get a cool
  grey floor and an ash runner with bone trim: `tiles` now has an `_o`
  copy, and `OSS_SHEET` in `sprites.mjs` holds per-sheet overrides of the
  `OSSUARY` remap. `preview.mjs` filters take `a|b`. Test: `round47.cjs`.

- **Round 46.2:** each slot's rites in the Rites panel are listed by the
  Saint level that opens them (`RITES[slot]` is sorted by `RITE_LV` once at
  load; the first entry stays the level 1 rite, which `riteOf` falls back to).

- **Round 46 (town tidy-up):** the owner liked round 44's town but people
  clipped over roofs. Buildings below the north row are now props drawn in
  depth order with only their base solid, so the Saint and townsfolk pass
  behind them (the Saint shows as a faint ghost there). The north row (gate,
  two houses, cathedral, dead trees, mausoleum) stays baked since nothing
  walks behind it. Walkers follow `TOWN_WALKS` (the roads, plus a loop round
  the square) instead of pacing left and right through houses. The square is
  bigger and the Scrying Pool's booth sits on it beside the tavern; homes are
  fewer and spaced along the lanes; leafy oaks, bushes, flower beds and two
  hedges by the road into the square; tidier lamps; the candles at the
  cathedral doors are gone (braziers, stake and lectern stay). The town map
  and minimap read `room.mapCanvas` (the ground plus buildings and oaks).
  `HS.townOverlaps()` lists props whose images overlap a building, sites
  hidden behind one and walks that pass through one; `town.cjs` prints it
  (`overlaps []`).

- **Round 45 (layout designer, dev only):** with `?dev`, the pause screen
  has a LAYOUT button that opens a town editor on a blank 90 x 68 tile map:
  paint ground (grass, dark grass, dirt, earth, cobble, flagstone, sand,
  water), place any town asset from six tabs (buildings, stalls, props, holy
  things, nature, ground), move, change variant, flip, copy and delete,
  undo, snap to 16/8/1 px, grid, zoom by buttons, pinch or wheel. Work
  saves on its own. MENU: PICTURE downloads a PNG of the whole map,
  EXPORT shows a code (`VAEL1:`, format in CLAUDE.md) to send to Claude,
  IMPORT loads one, FILL MAP, CLEAR. New assets for it (and the town):
  leafy trees, bushes, flower beds, a hedge, a town wall section and a wall
  tower (`town.mjs`). Test: `tools/tests/designer.cjs`.

- **Round 44 (a walled hub town):** the owner asked for Vael to look like
  a real town, laid out like Diablo III's and Torchlight's hubs. Principles
  used: a wall round the town with gates; one hub (the market square below
  the cathedral, the descent) with every vendor facing it a few seconds'
  walk away; winding dirt lanes to the districts rather than a grid; grass
  and dirt ground with cobbles only on the square and flagstones before the
  cathedral; props only where they belong. Layout: the north row (the
  Pilgrims' Gate, two houses, the cathedral, the Quiet Acre with its
  mausoleum and trees) in front of a crenellated wall; the Ashen Altar's
  yard beside the cathedral; Pell's and the Enchanter at the square's north
  corners, the Gilded Lamb and the Scrying Pool booth on the west, the
  Forge with its yard on the east, Plush and the Bounty Board by the south
  road; homes and a well along the west lanes; the Vigil Roll and its halo
  stands by the Acre's gate; a fenced Training Yard south east; small
  houses along the south wall with a gate where the road leaves. The ground
  is painted per 2 px cell (value noise grass, dirt within each road
  polyline's width, yards) and chunked like the rest.

- **Round 43 (Vael as one square):** the owner wanted the town to look like
  their sketch: no two streets, no stone "bridges", the cathedral at the
  top. `makeTown` was rewritten in world pixels: the north row (the gate,
  three houses, the cathedral in the middle, the Quiet Acre with its
  mausoleum, tombs, trees and a fence on the right), the altar yard (the
  Ashen Altar, braziers, Brother Cinder) and the stall row (Pell, Plush,
  Bounty, Scrying Pool, Enchanter, Forge, the Gilded Lamb), two cobbled
  roads crossing at the fountain (four benches, two small booths), the
  Vigil Roll with its halo stands (south west) and the Training Yard (south
  east), and a row of houses along the south with the road leaving between
  them. Buildings are baked and block their whole image. Districts are
  boxes (`DISTRICTS`, `districtAt`); the old plan squeeze (`streetX`,
  `townX`, `TOWN_KNOTS`) is gone. Tests place the Saint with
  `HS.CATHEDRAL_X` and site positions.

- **Round 42 (Saint level and talents, rites by level, effects, town):**
  Devotion and Virtues are gone: the Saint level runs 1-60 (`lvNeed`, about
  500k XP in all) and each level past 1 gives a talent point for three trees
  at the Canonry (offence, defence, rites; 9 talents each, rows open at
  0/5/10/15/20 points; capstones Great Bolt, Aegis, The Choir; RESET for
  100 gold a level). Old Devotion XP converts on load (`migrateDevotion`;
  Devotion 25 became level 17). Passive slots open at levels 1, 10 and 25.
  Rites open by level (`RITE_LV`): Holy Water, Chain of Penance and Rain of
  Reckoning from the start, then 3, 5, 7 ... up to the Great Penance at 45.
  Effects: a particle kit (`vemit`, `FXR`, `flameTongue`, `lightning`) and
  rebuilt fire trails (Ember Step, the Stride set, Emberwake), novas,
  Judgement, Hymn of Cinders, Baptism, Iron Brand, Stormlink, Censer Blaze
  (a new ring of fire), pools and vials, plus enchant cues (Bone Ward ready,
  Last Light, The Hunger, Frostbite, Reaper's Mark, Bloodletting, Splinter,
  Tithe, Ghost Step, Phantom Volley, Relentless, Thorns). About +1 ms a
  frame in `perf.cjs`. The STONEBOUND wall is a new 3/4-view bone and stone
  block (`stonewall` in `props.mjs`) drawn y-sorted, bursting up and sinking.
  Bug fix: Bone Ward used Martyr's Ward's timer (`wardT`), so it also cut
  damage 60% for its whole cooldown; it now has `bwT`. Town: every vendor
  has a stall on the upper street (new `stall_board`, `stall_pool`,
  `stall_ench` in `town.mjs`), the ground is plain with lamps, the well and
  four benches; carts, booths, hay, crates and bunting are gone; the Ashen
  Altar and Brother Cinder moved to the cathedral square. Smaller: a door
  icon (`use`) on open sites' LOOK button, DAMAGE NUMBERS has TAKEN and a
  full OFF, Vigil's Blood gives +10% max HP, Stormwright text says SHOOTS.

- **Round 41 (steadier enchant test, the Font, a name clash):**
  `enchbal.cjs` replaced its single-target column (it swung too much) with a
  guard phase: the Saint stands still and shoots while twelve foes that
  cannot die ring it; health is held at 60% and net health lost a second
  (taken less healed) is the measure. It varies about +-25% between seeds,
  against 3x and more for crowd damage taken. Readings (vs no enchant):
  Bone Ward 0.38 (II 0.17), Bloodletting 0.44 (II 0.33) after it was raised
  to 2% / 4% of damage dealt (1% healed about 30 a second at Station X),
  Thorned Hide and Martyr's Echo 0.65-0.9; Second Breath and Ghost Step
  need deaths and dodges, which the guard leaves out. Ten tier II enchants
  heal more than a ring of commons deals at Station X. The Drowned Font was
  the weakest set at Station X (3.6 kills a second): pools now deal X2 / X4
  at 4 / 6 pieces (`SETK.font4`, `SETK.font`), 6.6 a second, beside 5.9-9.1
  for the others (`docs/SETS.md`). `setbal.cjs` takes `ONLY=` to run some
  builds. The Bloodletting Wound is now BLOOD MEAL (the enchant keeps the
  name); no other names are used twice.

- **Round 40 (tougher Stations, deep rewards, Vigil to XXX):** the owner
  was killing everything in one shot at Station XV. `balance.cjs` gained a
  `max` profile (mythic Hundred Nails, tier II enchants on every slot, maxed
  Virtues, three altar powers, three passives, more Wounds); at XV it
  needed 0.3 shots per common and 18 s per Warden. Monster health and
  damage now get a middle-Station bump (`toughHp`, `toughDmg`, through
  `stationHp`/`stationDmg`): it starts at VII, peaks at XV (x3 health,
  x1.7 damage) and eases to x1.4 / x1.25 at XXX, where gear has caught up.
  The max build now needs about 1 shot per common and 65 s per Warden at XV,
  and 2-3 shots at XX-XXX. Deep Stations pay more (`DEEP`, `deepPayout`):
  from XVI the Warden always drops a Bloodrose Key and a set piece, and
  ingredients are 10% likelier per Station past XV (x2.5 at XXX); from XXI
  also a Hallowed Chrism; from XXVI a second set piece. The Descent panel
  shows WARDEN EXTRAS and INGREDIENTS. The Vigil follows all thirty Stations
  (`VIGIL_SOFT` 60, `vigilStation`), then grows 3% health and 2% damage a
  level as before. `setbal.cjs` takes `ENCH=` to check sets with enchants.
  `enchbal.cjs` (Station X, two seeds): kill rates are steady between seeds,
  damage taken and the single-target column are not. The weakest were
  buffed: Frostbite (slowed foes take 10% / 20% more, tier II slows 40%),
  Last Light (below 50% health, +40% / +60%), Bloodletting (cap 3% / 5% a
  second), Gilded Tithe (also 15 / 25 Zeal), Second Breath (2 / 3 s
  unharmed). Combos of ten tier II enchants give about 1.9x kills.
  `setbal.cjs` at Station X with and without ten tier II enchants
  (`ENCH=`): sets go from 3.6-8.7 kills a second to 11.6-15.5 (Stride
  highest, x2.2; Font gains most, x3.3), so enchants pull the sets
  together rather than making one run away. No changes to `SETK`.

- **Round 39 (enchant balance, reflect, thirty Stations):** the owner found
  Splinter melting everything, a REMORSEFUL foe's reflect always one-shotting
  them, and Station XV too easy. Splinter's bolts are marked (`HIT_BOLT`) and
  never splinter again, at most 6 bursts a second (it chain-reacted through
  crowds). Reflect stores 0.4% of the Saint's health per hit, paid every 0.5 s,
  at most 5% a second, without the Station multiplier (`hurtPlayerRaw`
  `fixed`); it used to be 4% of damage dealt times the Station multiplier.
  `tools/tests/enchbal.cjs` (endgame Hundred Nails set, all mythic, dense
  crowd, two seeds) found Relentless doubling kill rates (rites always up);
  it now takes at most 0.6 s (II: 1 s) off cooldowns a second (1.3x kills).
  Other enchants sit within about +-15% kills alone; full 10-slot combos give
  1.3-1.7x kills and 55-90% less damage taken. Stations run to XXX
  (`MAX_STATION`, `ROMAN`, three new bands, a fourth extra curse from XXVII);
  foes at XXX are about 6x tougher against matched gear than at XV. The
  enchant scenes were removed at the owner's request (the Enchanter card lists
  ingredients again; `enchPop` is text and ingredients). On narrow views
  (667x375, game width 445) the bag's item card was 15 px wide: `invLayout`
  now returns `narrow` and the card covers the bag grid (tap it to go back),
  doll stats show only the rows that fit, and SANCTITY/STATION wrap.

- **Round 38 (enchant tiers, ingredient pity, bag previews, balance):** each
  enchant has a tier II (`t2` text, `E2()` values), bought with a second set
  of its ingredients at the Enchanter (UPGRADE TO II, asks first). Wardens of
  Station X+ that drop no ingredient raise the next one's chance by 0.25% each
  (up to 4%; `SAVE.ingrDry`), lifting the average from 0.48 to 0.63 a Warden
  and capping dry runs near 8. The bag shows an enchant's card with its scene
  from INGREDIENTS or from an enchanted piece (`enchPop`). Balance check
  (`balance.cjs` profiles mythic, chase): all-mythic set gear roughly doubles
  damage (Station X Warden 90-110 s to about 45 s) and gives 2-3x the blows
  to die; tier II damage enchants add little on one target. Left as is: a
  full mythic set needs thousands of Emberstones (hundreds of Wardens or
  over a million gold). Single runs are noisy at XV (Warden health differs).

- **Round 37 (Emberstones for gold, enchant previews):** the forge's BUY tab
  sells Emberstones at 500 gold each in packs of 1, 10 and 50 (packs ask
  first). The Enchanter's card shows a looping two-second scene of the
  chosen enchant (`enchPreview`) with the real Saint and Risen sprites,
  drawn at half size on short phones (crisp, since art is on a 2x2 grid);
  ingredients become one row of icons when space is short, and a tap on the
  card names them.

- **Round 36 (aimed auto-roll, refunds, bag shortcuts):** auto-roll has a
  stat picker (ANY STAT or any stat the line can become, `reforgeKeys`); it
  stops only on that stat at the quality, and the forge shows the odds
  (`autoOdds`, e.g. mythic damage about 1 in 800). Aimed rolls may keep the
  line's own stat; plain reforges still change it. The first line keeps its
  stat. Removing an enchant returns one random ingredient. In Vael, ITEMS
  rows open the Vigil, forge, altar, Pell's stall, Canonry or Odile's gift
  (`openFromBag`; locked sites say what opens them). The forge card stops its
  lines above the controls (`maxY`, "MORE IN THE BAG.").

- **Round 35 (bag tabs, safer reforging, enchant warnings, Vigil 200):** the
  bag has GEAR, ITEMS (keys, Emberstones, Chrism, gold, Virtue points, gifts)
  and INGREDIENTS (all 48 by enchant; tap one to read its names) tabs. A
  shared yes/no window (`ask`) guards reforging a legendary or mythic stat,
  replacing an enchant, a second copy of an active enchant, and removing an
  enchant for 5000 gold (`UNENCHANT_COST`, ingredients not returned).
  AUTO-ROLL in the forge picks epic, legendary or mythic and reforges the
  marked stat three times a second until it rolls that quality or better,
  the stones run out, or STOP. Vigils go to 200 (`VIGIL_MAX`); past 30 only
  health (+3%) and damage (+2%) climb per level; the Warden pays at most 10
  pieces, Emberstones stop growing at Vigil 60; the panel has -10/+10.

- **Round 34.1 (iPhone canvas memory, pause screen):** the owner hit "BLIT:
  THE OBJECT IS IN AN INVALID STATE": iPhone Safari stops drawing once total
  canvas memory passes its limit, and each map's baked floor is about 30 MB
  that waited for garbage collection. `freeRoomCanvases()` empties the old
  map, fog and sky canvases the moment a new map is built; `blit` skips an
  empty buffer and `resize` ignores a near-zero view (app switching). The
  pause screen (`renderPause`) dims the HUD text too, fits the Stigmata in two
  or three columns above the buttons, puts the logged bug line above them,
  and hides banners, toasts and tutorial hints. Crit numbers try a spot
  beside before above and never leave the top of the screen.

- **Round 34 (HUD top and edges):** the phone's safe-area insets (`SAFE`,
  `readSafe`, from CSS `env(safe-area-inset-*)`) keep the HP and Zeal block
  and the right-side buttons clear of the notch and rounded corners. The
  Toll, an elite's nameplate (name, bar, curses that wrap) and the Warden's
  bar (name, title, bar, Wrath clock, curses) fit `topBand()` and stack
  without overlapping; the arrival card hides while a name bar shows. The
  kill streak bar moved under the gold and kills, as wide as the minimap,
  its count centred under it. Damage numbers that would cover an older one
  climb above it (`n.lift`). Test: `tools/tests/round34.cjs`.

- **Round 33.3 (Descent panel, text audit):** the header lore line is gone;
  gear rows read FOE / RARE / ELITE DROPS GEAR as chances and WARDEN GEAR as
  pieces. Foes and rares now pass their drop chance to `dropLoot` as an
  expected count (like elites), so the Station's `df.drop` raises the chance
  instead of only adding a rare second piece (same average). `textAudit()` /
  `textProblems()` find overlapping, off-screen and crooked text; `menus.cjs`
  reports them per window (0 at 932x430 and 667x375, normal and large text).

- **Round 33.2 (dev menu):** reorganised into HERO, GEAR, FORGE, WORLD, TOWN
  and DEBUG tabs, each with a help line, a gold label on every row, row
  shading, a status line at the bottom, and colours by kind (grey pickers,
  green toggles, red actions, bright red for destructive ones). New tools:
  max level, max rite ranks, reset Second Breath, wear a set with its arms,
  +50/+500 Emberstones, force the next reforge quality, worn stats to
  mythic, an enchant on any worn slot or one of each, ingredients for one
  enchant, Warden drops on the spot, clear enchants/ingredients/qualities,
  reset yard records, the Training Yard.

- **Round 33 (reforge qualities, Emberstones, the Enchanter):** reforging no
  longer costs gold: it spends an Emberstone (`loot` `emberstone`, drops `ember`,
  three to start) and rolls one of five qualities with its own colour; the
  forge has REFORGE and VALUES tabs in its title band (`forgeTabs`,
  `renderForgeValues`). Stats show in their quality colour on every card.
  The Enchanter: a new site south of the forge with 16 enchants (Emberwake,
  Stormlink, the Hunger, Reaper's Mark, Second Breath, Bone Ward, Thorned
  Hide, Bloodletting, Splinter, Frostbite, Martyr's Echo, Last Light,
  Relentless, Phantom Volley, Gilded Tithe, Ghost Step), each from three
  unique ingredients (48 icons in `vfx.mjs`, `INGR`). Hooks: `enchKill` (kill
  effects, the yard too), `passK` (damage), `secondBreath`, Bone Ward and
  Thorns/Echo in `damagePlayer`, Frostbite/Stormlink on bolt hits,
  Bloodletting in `hurtEnemy`, Emberwake in `startDash`, Ghost Step in
  `perfectDodge`, Phantom Volley in the player update. Dev menu: +50
  EMBERSTONES, +1 EACH INGREDIENT, OPEN FORGE, OPEN ENCHANTER. Test:
  `tools/tests/round33.cjs`.

- **Round 32.2 (strata restyled after the owner's concept image):** every
  room gets torch stands in all four corners and halfway down each side
  wall; the centre of each back wall holds a stained-glass window (Undercroft,
  Nave) or a skull niche (Ossuary) instead of a pilaster (`midWall`); the
  floor seal is a compass rose, drawn on dry stone in the Nave too; loose
  bones lie in every stratum; cages get a bone pile at their foot. The
  Undercroft lays the warm chapel flagstones in every room. The Nave lies
  under a shallow flood of overlapping pools in nearly every room (water
  is only drawn, never solid), with weed and kelp on the shores and planks
  floating (`plank`); its flames burn blue (`DROWN` maps ember to holy,
  except on the loot sheet; `STRATA[2].light`/`torch`). Water uses the new
  `sea` ramp with a pale foam lip on every shore. The Ossuary uses skull
  pedestals for pillars (`skullpillar`) and heaps bones along its walls.
  Candle light (`LIGHT_RGB.flame`) is warm gold now (it was green) and
  takes the stratum's light colour.

- **Round 32 (Ossuary rooms, yard records, Stratum III Wardens):** new
  props for the Ossuary Spire (skull shelf, skull heap, candle cairn, bone
  pew, strewn bones) placed by `populate()` when `ossuary`; the Training
  Yard keeps a best damage a second per build (`SAVE.yardBest`,
  `yardKey`) and shows it on its panel, with a NEW BEST toast when you beat
  an old record. The Ossuarch gained rising bone spikes (`barrage`,
  thorn) and the Ash Widow an aimed ember volley (`snipe`) in
  `MORE_ATTACKS`; her fire pools burn hotter (14 to 22). Tests:
  `tools/tests/round32.cjs`, `tools/tests/ossrooms.cjs <dir> [stratum]
  [floors]` (photographs every room of a stratum).

- **Round 31 (Stratum III, Training Yard, HUD):** Stratum III, THE OSSUARY
  SPIRE (`STRATA[3]`, sheets `_o` from the `OSSUARY` remap, `OSSUARY_PAL`
  for the baked wall edges, cold `ash` light and green torches via
  `ST.light`/`ST.torch`), opens after Station VI (`STRATA_NEED`). Monsters in
  `tools/models/ossuary.mjs`: Bone Gleaner, Cinder Moth, Marrow Abbot, and
  the Wardens the Ossuarch and the Ash Widow (roars, falls, earned halos
  `rot` and `shroud`, stand frames 9 and 10, `music_ossuary`,
  `music_warden_ossuary`). The Vigil Roll shows five halos to a row. The
  Training Yard (`openYard`, `run.yard`) sits at the end of the lower street
  (`street.yard` prop): a dummy that counts damage a second, a summon panel
  at the statue (every foe and Warden, any open Station, foes calm or
  attacking), no gains, no death. The kill streak line under Zeal replaces
  the old `xN` counter; a pulsing red edge shows below 25% health; Descent
  rows space out with the text size.

- **Round 30 (HUD feel, crits, text size):** crit numbers size and colour
  by how they compare with recent plain hits (`game.avgHit`; gold, orange
  at 3x, crimson at 6x, `CRIT_COL`), with a short pop. Reaching a Zeal
  step flashes the bar, pops the tier name and rings a rising knell
  (`game.zTier`, `game.zFlashT`). A hit of 8% max HP or more shakes the HP
  bar and reddens its number (`game.hpShakeT`, off with screen shake). A
  TEXT SIZE setting (`opt('text')`, `TEXT_SIZES`, `TEXT_K`: 0.92 / 1 /
  1.06) scales every string; `textW` now measures once at scale 1 and
  multiplies, so growing numbers cost nothing. The old bitmap font tables
  (`GLYPHS`, `FONT`) and `drawPortrait` are gone. `TEXT=large node
  tools/tests/menus.cjs` checks every window at the large size.

- **Round 29.2:** a black band could show at the top on iPhone Safari when
  its toolbars moved without a resize event. `resize` now sizes and places
  the canvas from `visualViewport`, the body is fixed so the page cannot
  scroll, and a half-second check re-runs `resize` when the view changes.
  The Zeal bar is as wide as the HP bar (29.3); under it, the damage bonus
  on the left and the tier name on the right (29.4). The vow line under the Toll reads just MARTYR'S VOW.

- **Round 29 (font and HUD):** all text now uses Barlow Semi Condensed
  SemiBold (`assets/fonts/ui.ttf`, font face 'Saint UI', `UI_FONT`).
  `text()` measures and queues; `flushText()` draws the queue on the screen
  canvas at device resolution after `blit()`. `layerBreak()` blits, draws
  the queued text and clears the game buffer, so a window drawn after it
  covers the text under it: render calls it before the menu windows, and
  any window drawn over another window needs one too (the altar's memory
  does). The portrait is gone: HP and Zeal bars (`hudBar`, with a pale
  drain strip for lost HP and tier marks on Zeal) sit at the top left, with
  a line under Zeal giving the damage bonus and the next tier. The level
  bar is a quarter of the width, centred, labelled `LEVEL N (P%)`. The Toll
  bar fits between the HP bar and the minimap with its label underneath.
  The Rites tab label shrinks a little instead of being cut.

- **Round 28 (passive icons, deed passives, 4-piece damage, grind check):**
  every passive has an icon (`PASS_ICONS` in `props.mjs`, same order as
  `PASSIVES`; ui `passive` frames); the PASSIVES tab is a 6-wide icon grid.
  Eight passives are earned by lifetime deeds (`stat`, `need`, `deed`;
  `passEarned`): Blood Tithe, Elite Hunter, Warden-Breaker, Holy Burst, Last
  Stand, Deft Feet (`perfWin`), Shrinekeeper, Relic Sense. Four pieces of
  any set add +25% damage (`SETK.four`) and a smaller form of the set's
  six-piece damage (`SETK.*4`; mixes went from 3.7-10 to 5-11 kills a second). `tools/tests/grind.cjs` works out
  the gear a full clear drops per Station: about 9-17 pieces a run, a
  Hallowed every 3-7 runs, and 620-890 runs (70-100 hours at 7 minutes) to
  finish one chosen six-piece set from drops alone (Odile's Gift, Vigil set
  pieces and bounties shorten it).
- **Round 27 (passives, the Reliquary horde, brighter rites, bag colours,
  fewer drops, set balance):** passive skills (`PASSIVES`, 16 in offence,
  defence and utility; three slots opened at Devotion 0, 5 and 15,
  `PASSIVE_AT`; `pas(id)`; the PASSIVES tab of the Rites panel). Damage
  passives go through `passK`, defences through `setGuard`. The Weeping
  Reliquary (`RELIC`): 100 kills in 90 s, waves of 20-30. Every cast flares
  in its set's colour (`riteFlare`); the Ward shows a shield, a Reckoning an
  aura, pools sparkle, pillars and lashes are larger. Bag cells fill with
  the rarity's `cell` colour and a 2 px rim; set pieces wear a star
  (`setStar`, drawn by `itemIcon`). Drops: `DROP` (kill 0.3%, rare 10%,
  elite 0.5), Wardens drop 2, Hallowed and set weights 1.0 and 0.4. Set
  balance: `tools/tests/setbal.cjs` (each set whole with its arms and rites,
  4+2 mixes, no set; kills and damage taken a second); tuned numbers live in
  `SETK`. The altar text under the bag's paper doll is gone.
- **Round 26 (a rite per set, ranks, twists, aimed Reckonings, death
  recap):** six new rites so every slot has one per set (`RITES`): Rite I
  Iron Brand (Confessor, aimed spot, binds) and Hymn of Cinders (Choir,
  rolling fire, Zeal per hit); Rite II Crown of Nails (Nails, a ring of
  bolts) and Aspersion (Font, heal and a pool); Reckoning Pilgrimage of
  Fire (Stride, dashes refill and leave fire and a nova) and the Great
  Penance (Confessor, binds and judges all in sight, +50% damage via
  `e.judgedT`). Each has a rite Wound and an icon (`GLYPH` in `props.mjs`).
  Ranks: `SAVE.riteXp`, `RANK_AT`, `riteRank`, `bumpRite` (5% off the
  cooldown per rank, +0.4 S for a Reckoning). Twists: `TWIST`, `twist(id)`
  with six pieces of the rite's set (second casts run through `later()`).
  Judgement and the Great Font can be aimed from the Reckoning button
  (`player.penAim`, `AIM_ZONE`). Death recap: `noteHurt` logs damage by
  monster and attack (`damagePlayer`/`hurtPlayerRaw` take `how`),
  `deathRecap` picks the top three and a tip (`HURT_TIP`), drawn by
  `renderRecap` beside the receipt. `tools/tests/round26.cjs`.
- **Round 25.3 (drag to aim, no pop on leaving):** hold an aimable rite's
  button and drag to aim (`AIMABLE`: Holy Water lands where you point,
  Baptism, Nail Storm, Ember Step and the Chain go that way); the outline
  draws from the Saint (`renderAim`) and a knob shows on the button. Release
  casts (`input.aim` into `castM1`/`castM2`); dragging back inside
  `AIM_DEAD` cancels; a plain tap still auto-aims. Shackle Circle, Censer
  Blaze and Martyr's Ward hit around you and stay tap-only. Leaving the page
  fades the audio over 60 ms before suspending (`goAway`/`comeBack` in
  `AUDIO`), which removes the pop on swiping home. `tools/tests/aim.cjs`.
- **Round 25.2 (plain text):** every instruction, panel, toast, banner,
  tutorial step and change note was rewritten short and plain (the owner
  found flourishes like "it needs no aim: stay close and let it work" read
  as AI-made). SLAY became KILL everywhere; Warden lore lines were dropped
  (the banner shows "WARDEN OF STATION N"); the receipt is plain (YOU DIED,
  KILLS, LOST). Townsfolk chatter keeps its voice. The rule is in
  `CLAUDE.md` under Writing style.
- **Round 25 (Warden music, the pool, the vow, the Vigil Roll, sound
  settings):** a living Warden plays its own battle loop (`music_warden`,
  Juhani Junkala's Epic Boss Battle; `music_warden_nave`, an epic Toccata
  and Fugue in the Drowned Nave); `update()` switches on `game.warden` and
  the fall ducks the music. Settings gained VOICES (a third bus,
  `AUDIO.voiceBus`, for `die_`, `roar`, `fall_` sounds) and MONSTER CRIES
  (all, rares and elites, off; `deathVoice`). The Scrying Pool
  (`openPool`): pick a Station, a stake (up to `wagerCap`) and a mark
  (`WAGER_MARKS`: the Toll rung, the Warden falls, home with the
  Waystone); odds from `wagerOdds` are fixed when placed and paid by
  `settleWager` in `bankRun` from `run.reach` (1 Warden came, 2 slain, 3
  home). Martyrdom (`openMartyr`, `SAVE.vow`): the next Station descent is
  a Martyr's (`run.martyr`, kept across suspend): gear and gold x2, a fall
  loses all gold and every found piece, and a fall with the Toll half rung
  earns the cracked halo (`HALOS` `cracked`, `ramp`/`crack`, earned by
  `earnLook('martyr')`). The Vigil Roll (`openRoll`, `SAVE.vigilRoll` via
  `rollVigil`) stands right of the cathedral with a halo stand per
  earnable halo (`vigilroll`, `halostand` in `town.mjs`, frame = earned
  index + 1). `tools/tests/round25.cjs` covers it.
- **Round 24 (music, voices, more looks):** Vael plays Christislord's chant
  (`music_town`); the sung version (`amb_choir`) runs in step with it and
  rises as the Saint nears the cathedral doors while the organ falls away
  (`AUDIO.level`, `LEVELED`). The Undercroft plays `music_undercroft`, the
  Drowned Nave `music_nave`, the Bleeding Vigil the old `music_dungeon`.
  A Warden's coming plays its own `roar_<id>`, the `sting_warden` and
  ducks the music (`AUDIO.duck`); its death plays `fall_<id>`. Monsters
  cry out by family (`VOICE`: bone, flesh, spirit, vermin, cleric; two
  takes each, `deathVoice`): common foes about one death in four, spaced
  out; rares and elites always. The Plush stall gained BOLTS (`TRAILS`,
  read by `boltFx`) and DASH (`DASHES`, tinted ghosts via `tintKey`) tabs,
  and seven halos earned by slaying each Warden at Station X or deeper
  (`HALOS[].earn`, `earnHalo`, `EARN_FROM`); earned halos sparkle.
  `tools/tests/round24.cjs` covers it.
- **Round 23 (new sounds, set icons, Hallowed shimmer, the Plush stall):**
  every effect was rebuilt from CC0 recordings (`tools/build-sfx.py`, sources
  in `docs/CREDITS.md`): a real crossbow, layered wet hits and bone cracks,
  bells and gongs through a stone-hall reverb, a Warden roar. New sounds:
  `dash` (was synthesised), `eshot` (every monster shot), `knell`, `drip`,
  `roar`, `levelup`, `legend` (a Hallowed drop), `buy`, and the altar's
  `burn`, `learn`, `ash` and `grind` (the outcome sounds when the animation
  reveals it). `amb_fire` crackles near the altar and the forge
  (`AUDIO.level`). Each effect is levelled to the loudness of the one it
  replaced, so `VOL` stayed fair. Set pieces and set arms have their own
  icons (loot `setitem`, `SET_ICONS`): the set's colours and its mark.
  Hallowed slots in the bag get a light sweep and a twinkle (`hallowSweep`,
  `twinkles`), and Hallowed drops twinkle on the ground. The Plush stall
  opens after 5 falls: 9 robe dyes and 7 halos (`DYES`, `HALOS`,
  `SAVE.looks`), tried on in a large preview and bought with gold.
  `lookSheet` recolours the Saint's sheet once per look (crimson ramp for
  the robe, gold in the top rows of each frame for the halo; crowned set
  skins keep their crowns) and `drawPortrait` does the HUD portrait.
  `tools/tests/round23.cjs` covers it all.
- **Round 22 (an icon for every Hallowed piece):** `LEGEND_ICONS` in
  `tools/models/vfx.mjs` builds 30 icons into loot `legend`, in `LEGENDS`
  order. Each reuses its slot's sculpt (`BODY`) with materials swapped
  (`remapScene`) and its own mark (embers, a thorn crown, a die, a molar
  with a halo...). `itemIcon(it, x, y, o)` in `index.html` picks it for any
  piece with `it.power`: the bag, the paper doll, shops, drops on the
  ground, the altar list (now with an icon on each row), its socket cards
  and THE ALTAR'S MEMORY. The memory's icons only grow 1.5x on cards 38 px
  and taller. The bag's power list no longer overlaps NOTHING WORN.
  `tools/tests/round22.cjs` puts one of each in the bag.
- **Round 21 (the altar's memory, build notes, frame styles):** tapping an
  altar socket opens THE ALTAR'S MEMORY (`renderAltarPick`, our take on
  a power collection): every Hallowed power that fits the socket as a
  grid of cards (icon and name; icons only on small phones), learned ones
  lit, the socketed one marked with a gem. Tap one to read it, then SET IT
  or EMPTY. Socket cards show the set power's icon and how many are
  learned. A returning Saint on a new build sees A NEW BUILD once in Vael
  with that build's lines (`CHANGES[BUILD]`, `SAVE.seenBuild`); a new
  player does not. Windows take a style: `panelFrame(x, y, w, h, style)`
  with `_iron` (the Forge), `_silver` (the Canonry), `_blood` (the
  Vigil); each style has its own corners, crest and studs (`ui`
  `frame_corner_iron` and so on). The Pilgrim Road has a waymark
  (`town2` `waymark`); the stall badges are centred on their stalls.
  Test: `tools/tests/round21.cjs`.
- **Round 20 (framed menus, self-updating builds, landmarks):** every
  menu window now uses `panelFrame` (an iron band with a gilt rule, a faint
  diamond lattice, sculpted gilt corner brackets with crimson gems, a crest
  on the bottom edge and side studs; `ui` `frame_corner`, `frame_crest`,
  `frame_stud`) and `headerBar` (a raised title plate with a gilt rule).
  The frame is drawn inside the window's rect, and the ornaments are
  redrawn after the content. Buttons (`invButton`) got cut corners, a gilt
  rim when pressable, and labels that fit. Short phones: shop rows share
  the height, the Canonry goes two columns, Censer rows keep two lines (tap
  a row for its full text), the Forge grid wraps to the list width.
  Phones kept stale builds (the owner saw last round's altar), so `BUILD`
  now versions every asset URL and `checkBuild()` reloads into a newer
  build (in Vael; a run waits until the Saint is back in town). **Raise
  `BUILD` every round.** Brother Cinder stands by the altar and explains
  burning, pity, Chrism and grinding. New landmarks: Martyrdom's chained
  stake and the Canonry's lectern (`town2` `stake`, `lectern`); the Cells'
  badge moved onto the mausoleum door. Test: `tools/tests/menus.cjs`.
- **Round 19 (altar extras, Vigil rewards):** every altar row shows its
  price and its odds with the chosen Chrism. Each failed burn adds 5% to
  the next until one succeeds (`ALTAR_PITY`, `SAVE.altarPity`). GRIND 3 TO
  CHRISM mills three Hallowed pieces (learned ones first, then the lowest
  item level) into one Chrism, by kind 60/28/10/2% (`grindAtAltar`,
  `GRIND_W`). Burning and grinding play a flame on the altar's left column
  (`renderAltarFx`): a golden ring when the power is learned, grey ash when
  refused, the new vial when ground; taps wait for it. Each Chrism kind has
  its own vial (`loot` `chrism`, four frames). The Vigil pays more
  (`VIGIL_PAY`): Chrism twice as often and of better kinds as the level
  climbs, its Warden always pays a set piece from Vigil 12 and a Hallowed
  Chrism from Vigil 20, and a Chrism 60% + 2% a level of the time
  (`vigilPayout`). The Vigil panel's rows share the room above the
  buttons so they fit short screens. Test: `tools/tests/round19.cjs`.
  The Ashen Altar now has its own sculpted model in Vael (`town2`
  `ashaltar`: a stepped stone altar, crimson cloth and gold cross, two
  candles, an iron bowl of ash and embers, three frames of fire). It took
  the forge yard's well's place; the site badge sits above it (`S.lift`).
- **Round 18 (Rites tabs, the Vigil moves, Bloodrose Keys, always
  landscape):** the Rites panel now has slot tabs (Rite I, Rite II,
  Reckoning) over one wide column of cards, smaller icons, and text that
  fits at every phone width (`fitText`, `SET_SHORT`). The Bleeding Vigil
  left its town site and now opens from the Descent panel's top-right
  button; each Vigil spends a Bloodrose Key (`SAVE.vkeys`), dropped by
  Wardens of Station X and deeper half the time (`VKEY_FROM`,
  `VKEY_CHANCE`), with a sculpted key (`loot` `vkey`, new `rose` ramp) and
  a tall pink beam (`VKEY_BEAM`). The Descent panel fits short screens
  (drops its footer and least useful rows) and shows corrected drop
  numbers. Held upright, the game no longer asks you to turn the phone:
  the canvas turns a quarter (`PORTRAIT`, `toLocal`). Test:
  `tools/tests/round18.cjs`.
  The altar's odds were turned round: a burn now succeeds only 30% of the
  time (`ALTAR_WIN`), so Chrism takes it to 40/50/60/100%.
- **Round 17 (rarer Hallowed, altar odds, run levels):** Hallowed weight
  3.5 to 1.4, and drop boosts lift Hallowed and set pieces only a little
  (about 1.5% of plain drops, 2.5% of elite and Warden drops; was about
  12%). Elites drop at boost 1.5, rares 20% of the time. The Ashen Altar
  now shows a price per piece (`burnCost`, by item level), succeeds only 30% of
  the time (`ALTAR_WIN`; otherwise the piece is lost) and takes a Chrism, a very rare
  drop (`maybeChrism`: commons 0.04%, rares 1%, elites 5%, imps 15%,
  reliquaries 25%, Wardens 40%) in four kinds that add 10/20/30/70% to the
  odds (`CHRISM`, `SAVE.chrism`). Tap a piece to read its power in the
  detail panel. Run levels stop at 15 (`MAX_LEVEL`); each needs 1.22x the
  last (`XP_G`), with the base set from the map's foes so 15 comes at
  about 75% of them, before the Toll fills. Test: `tools/tests/altar.cjs`.
- **Round 16 (punishing foes, the Censer):** monsters hit harder
  (`MON_DMG` 1.25, plus up to +40% by Station V in `DIFF`), shots fly 35%
  faster (`SHOT_K`), lobs land sooner, hurt i-frames 0.6 to 0.4 s, and heal
  per kill is capped at 3% of health a second. Most monsters learn one more
  attack (`MORE_ATTACKS`): `snipe` (a sighting line, then a very fast
  shot), `blight` (pools under the Saint that tick every 0.2 s and ignore
  i-frames), `nova` (a delayed blast round the monster), `barrage` (a rain
  of small blasts), homing shots (`home`), and the Sentence (a mark that
  bursts unless the Saint dashes or is warded). New affixes: BLIGHTED,
  SENTENCING, HAWK-EYED. An idle Saint in a crowd now falls in about 5 s
  (was 12 to 16 s). The Censer: a tappable icon on the bag's paper doll
  opens its panel (what it does, live numbers, 12 upgrades in `CENSER_UP`).
  Upgrades light by lifetime deeds (`SAVE.life` via `bumpBounty`, deaths,
  descents, Vigil best) and stay lit. Level-up Wounds tied to a rite
  (`rite` in `WOUNDS`) are offered only while that rite is chosen; every
  rite now has one (Deep Vial, Longer Chains, and ten new ones such as
  Stormwright and Martyr's Resolve). Test: `tools/tests/punish.cjs`.
- **Round 15f (Rites panel polish):** the bag's RITES button moved to the
  bottom left, with the three chosen rites shown beside it. The Rites panel
  was redone: roomier cards (round icon socket, set stripe, cooldown, SET
  when the synergy is on) and a detail pane for the slot last tapped (full
  text, cooldown after Rite CD, what its set adds and whether it is active,
  and the Hallowed piece that bends it, from `RITE_MORE`).
- **Round 15e (difficulty pass):** monsters now climb by `MON_STEP` (1.5)
  per Station while gear climbs by `POWER_STEP` (1.36), so each Station is
  about 10% beyond its own gear, compounding (x1.5 at V, x2.4 at X, x3.9 at
  XV). Monster damage climbs by `MON_STEP^0.72`. Commons have 1.6x and
  rares 1.3x health. Fewer drops (commons 0.6%, rares 30%, elites 1 piece,
  Wardens 3). Main sets and arms drop from Station VI (`SET_FROM`).
  Measured with `tools/tests/balance.cjs` (Consecrated gear in all 10
  slots, a mid-run Wound build, Warden seconds against the 100 s enrage):
  I about 55 s; V about 85 s matched, 100 s one Station behind; X about
  220 s matched without a set, about 130 s with a full set and arms; XV
  about 400 s without a set, about 90 to 200 s with one. Late Stations
  need sets, Devotion, Hallowed powers and the Altar on top of matched
  gear, so progress means farming. Warden blows to die at matched gear:
  about 5.5 at I, 3 at X, 2.5 at XV.
- **Round 15d:** 20 more Hallowed pieces (`LEGENDS`, 30 in all, two or
  three per slot; many lean on the new rites, such as the Stormwright's
  Gloves, the Pall of Seven Wards, the Seal of Judgement). The Ashen Altar
  (town site, opens after 3 descents; `SAVE.altar`): burn a Hallowed piece
  to learn its power for good, then set one learned power each in the
  vestment, arms and relic sockets; they count as worn (`gearStats`).
- **Round 15c:** the worn quiver shows on the Saint's back in its set's
  colours (`weapon` `quiver_<set>`, `G.quiver`); Odile's Habit has a
  starter look (brown homespun, cream collar; `SKINS.habit`). The bounty
  board (`BOUNTIES`, `bumpBounty`): three bounties counted across
  descents, each paying gold, Devotion and a Consecrated or better piece;
  all three pay the Board's Purse (a Hallowed piece). Suspend and resume:
  maps are built from a seed (`seeded`, `run.seed`), the run is saved
  every 5 s and when the page hides (`snapRun`), and Vael offers to rebuild
  it (`resumeRun`: slain stay slain, fog, Toll, gold, Wounds, Warden or
  Waystone). New test: `tools/tests/round15.cjs`.
- **Round 15b:** more monsters (about 450 at Station I, 850 at VIII, 1,100
  at XV; `MAX_FOES` caps a map) and the Warden comes at 90% of the map's
  Toll (`TOLL_SHARE`). Vael folded into two streets about 1,200 px wide
  (upper: gate, market, Gilded Lamb, forge; lower: Quiet Acre, Cells,
  Martyrdom, Cathedral) joined by two alleys (`TOWN_SPLIT`, `ROW_DY`,
  `townRow`, `TOWN_ALLEYS`). The minimap shows the whole town; the full
  map puts its legend beside the picture.
- **Round 15a:** choosable rites (`RITES`, `riteOf`, the Rites panel from
  pause, the bag or the T key). Three slots, four rites each, every rite
  feeding one set's hooks: Holy Water, Baptism (Font); Nail Storm,
  the Hundredfold (Nails); Ember Step, Martyr's Ward (Stride); Chain of
  Penance, Shackle Circle (Confessor); Censer Blaze, Rain of Reckoning,
  Judgement (Choir); the Great Font (Font). Dashes go through
  `startDash()`. New test: `tools/tests/rites2.cjs`.
- **Round 14:** set arms (crossbow and quiver slots, 2-piece bonuses), the
  Penitent Cells and Cathedral banners, set-coloured rites, Drowned Nave
  props and drips, settings panel, the Warden's fall. Dev menu grew ARMS
  and cell buttons. New test: `tools/tests/round14.cjs`.
- **Round 14a:** dev menu (`devRows()`, `?dev`, pause screen DEV button, backquote key). New test: `tools/tests/dev.cjs`.
- **Round 13:** a crossbow, bolt and bolt colours per set skin; hand-posed
  `cast`, `hit` and `die` frames for the Saint (death shows the fall for
  0.7 s before the receipt). Crowd stutter fixed: kill hitstops chained
  into near-constant freezes (32% of the time in a dense fight, now 7%;
  `hitStop()` has a 0.35 s cooldown), and every new damage number or
  counter built a new text canvas (strings with digits now draw from
  cached glyphs, `numText`; caches drop their oldest entries instead of
  clearing). Caps on effects, particles, numbers and new sound voices.
  `?prof` now also times each part of the frame draw (`r:*`). New test:
  `tools/tests/perf.cjs` (frame times, frozen share, canvases made).
- **Round 12:** the five vestment sets in game: drops, 2/4/6 bonuses, set
  cards, set icons, a sculpted Saint skin and HUD portrait per set, the
  Lesser Vow, Odile's Gift. New test: `tools/tests/sets.cjs`.
- **Round 11:** Pell's curio stall, the Ember Forge (reforge, temper), the
  Canonry with Devotion and Virtues, and Stratum II (the Drowned Nave:
  recoloured sheets, Silt Wretch, Nave Eel, Tide Cantor, the Tide-Bishop
  and the Drowned Organist). Site unlocks moved earlier (Forge II, Road
  III, Vigil IV, stall and Canonry after one descent). New tests:
  `tools/tests/town2.cjs`, `tools/tests/stratum.cjs`; `rites.cjs` now
  spawns its crowd near the Saint (the packed maps fooled its count).
- **Round 10b:** Wardens made punishing: more health and damage, new
  moves per phase, near-zero recovery in the last phase, an enrage timer,
  roots on bell attacks.
- **Round 10:** five unique Wardens (models, kits, new attack types
  `peal`, `pattern`, `volley`, `sweep`), loot beams, density by Station,
  the Bleeding Vigil (timed endless trial), knells, Shrine of Judgement,
  the Weeping Reliquary, omens. Off-screen elite glows and light holes are
  culled. `?prof` shows per-system ms in `HS.PROF`. New tests:
  `tools/tests/wardens.cjs`, `tools/tests/vigil.cjs`.
- **Round 9:** the descent rebuilt the D3/TLI way: 15 Stations gated by
  Wardens, random packed maps with fog-of-war minimap and full map, the
  Toll and the Warden boss, item levels and Sanctity for loot balance,
  sleeping/leashed monsters for speed. Old saves restart at Station I
  (gear kept). Town site unlocks moved to Stations V, IX and XV.
  `tools/tests/floor.cjs` now plays a whole descent (walk, Toll, Warden,
  phases, Waystone, tally).
- **Round 8:** monster animation pass. 8-frame planted-foot walks for all
  30 monsters (`stride()` in `tools/models/base.mjs`), `<id>_hit` and
  `<id>_die` anims made by `reactions()` (re-renders the model tipped back
  through `setPose()` in `tools/sdf.mjs`), engine flinch (`HIT_T`) and fall
  (`falls`, `drawFall`, `updateFalls`). Monster frames are trimmed and all
  sheets are shelf-packed (the elite sheet went from 4236 px tall to 1244).
- **Round 8b:** walk jitter fix. Body bobs now move whole 2x2 blocks
  (`bobAt()` in `base.mjs`; 2 px down through contact and recoil). A 1 px
  or fractional bob re-cut every block, so 60–80% of the upper body changed
  each frame. Townfolk cloth folds hold still while walking. The camera
  follows the Saint's rounded position, and monsters have a 6 px dead zone
  before turning to face the Saint.
- **Round 8c:** freeze guard. A player froze after firing both rites at
  once (not reproduced). The frame loop now books the next frame first,
  each system and each actor draw runs inside `safe()`, a monster whose
  update throws is removed, and errors are kept in localStorage
  `hollow-saint-errors` (the pause screen shows the latest). Fixed the
  chain leaving a bound monster in an unknown `'walk'` state (it stood
  frozen). `tools/tests/rites.cjs` fires both rites together for a while
  and injects faults to prove the game keeps running.
- **Round 8d:** coffins no longer flicker to their broken frame (`drawProp`
  animated any multi-frame prop placed without a `frame`; breakables now
  always show frame 0).
- **Round 8e:** town site panels wrap every line to the panel width
  (`wrapW()`, a pixel-width wrap; use it for any new panel text).
- **Round 8f:** Vael condensed from 3120 to 2150 px wide and 17 to 12
  walkable rows. `makeTown()` still writes positions in the old "plan"
  coordinates; `townX()` (piecewise, landmarks keep their width, gaps
  shrink) and `townY()` (depth past the kerb x0.6) squeeze them at the end.
  `CATHEDRAL_X` is the descent door. The minimap draws a keeper's badge
  once (at their site), and Sister Odile has the plain townsperson badge.
- **Round 8g:** the shrine blessing label (e.g. WARDING 9) sits on its own
  line under the portrait instead of over the portrait corner.
- **Round 7:** chunky 2x2 pixels (`setRes(2)` in `tools/sdf.mjs`,
  `tools/chunky.mjs` for every sheet but `ui`, `chunkCanvas()` for the
  baked floor), whole-number nearest-neighbour scaling, thicker halo,
  8-frame walks, street props (`tools/models/street.mjs`), clean title and
  loading screens, M/N key clash fixed.
- **Round 6b:** camera matched to OWL phone captures (view 305 px; round 5's
  430 px came from zoomed promo shots); rooms resized to OWL proportions;
  descent panel and town map compacted to fit.
- **Round 6:** OWL map layouts (mirrored plans, wall rhythm `bay()`, south
  ledge, pale marble `hall.pillar`), AUTO EQUIP and SELL MANY, town
  walk-through, borrowed names removed, `tools/tests/rooms.cjs`.
- **Round 5:** descent panel (`renderDescent`), difficulty tiers (`DIFF`,
  `SAVE.diff`, `SAVE.cleared`), locked town sites (`SITES`), town minimap
  and full map, map badges (`ui.badge`), `tools/tests/descent.cjs`.
- **Optimisation and bug pass:** visible-only floor drawing, blood baked into
  the floor, half-size darkness and glow layers, cached glow and light-hole
  sprites, `unstick` safety net, many fixes, `tools/tests/soak.cjs`.
- **Round 3:** floating Nail Crossbow (`tools/models/weapon.mjs`, 16
  angles), Stigmata level-ups and six big skills.
- **Round 2:** map connectivity fix and `tools/tests/maps.cjs`, room-grid
  minimap, inventory and equipment, 3/4-view furniture, every old sprite
  remodelled.
- **Round 1:** OWL look (flagstone floors, walls on every side, cast
  shadows, warm light pools, remodelled effects and icons, Kenney High UI
  font), audio and mute, `docs/CREDITS.md`.

## Network access

These hosts are allowed now. Notes: Steam's `api/appdetails` and the App Store page give screenshot URLs; the fandom wiki works through `api.php`; Reddit works through `svc/shreddit/...`; YouTube search is blocked but `i.ytimg.com` thumbnails load. Freesound downloads need an account.

- Reference art:
  - `store.steampowered.com`, `cdn.akamai.steamstatic.com`, `shared.akamai.steamstatic.com`, `cdn.cloudflare.steamstatic.com`
  - `apps.apple.com`, `is1-ssl.mzstatic.com` … `is5-ssl.mzstatic.com`
  - `www.taptap.io`, `www.taptap.cn`, `img.tapimg.com`
  - `otherworld-legends.fandom.com`, `static.wikia.nocookie.net`
  - `www.reddit.com`, `i.redd.it`, `preview.redd.it`, `i.ytimg.com`, `www.mobygames.com`
- Sound (reachable, but these sites keep automated tools out: do not fetch from them, see round 205 (E); use GitHub-hosted CC0 libraries):
  - `kenney.nl`, `opengameart.org`, `freesound.org`, `cdn.freesound.org`
  - `sonniss.com`, `pixabay.com`, `cdn.pixabay.com`, `mixkit.co`, `assets.mixkit.co`
  - `itch.io`, `img.itch.zone`, `soundbible.com`

## Gotchas

- A test must wait for the page (`waitForFunction` on `HS.room` and the scene), never a fixed time: on a busy machine the page starts its own run later and replaces the test's (round 211: `round198.cjs`, `ab.cjs`; others may still do it).
- Run `node tools/swallow.mjs` as the very last thing before shipping. In round 211 it caught a comment that had cut off a check behind it.
- `node tools/sprites.mjs` must be re-run after any model change. The sheets are committed, so commit them too.
- A model set that throws on import only prints a warning, and its pictures are then missing from the sheet. Read the build output.
- The test server is a plain `python3 -m http.server 8123`. Background servers in cloud sessions time out after about 2 h.
- Elite HP bars sit at `spriteTop(e)`, the height of the sprite's first walk frame, not `hy`. Monster frames are trimmed, so this is the real sprite height.
- `glow()` draws cached sprites; inside the glow pass it writes to a half-size layer (`GLOW_TO`). Pass rgba colours.
- `resize()` picks the whole-number scale whose view height lands closest to `T.viewH` (305), so `H` varies a little per device (292 on an iPhone 13). Lay out UI from `W`/`H`, never fixed sizes.
- Town `place()` never marks tiles solid (walk-through by request); dungeon `place()` does.
- Keys: M opens the map (town or dungeon), N mutes, I opens the bag, E interacts, Esc closes panels.
- Never bob or slide a whole body by 1 px or a fraction: it reads as jitter. Move bodies in steps of 2 px (`bobAt()`).
- To test the Vigil or high Stations quickly from the console: `HS.SAVE.cleared = 3` (opens Station V and the Vigil), `HS.SAVE.vigilOpen = 10`.
- iPhone Safari has a total canvas memory limit; past it every draw throws "the object is in an invalid state". Empty big canvases you replace (`c.width = c.height = 0`, as `freeRoomCanvases` does) instead of waiting for garbage collection.
- Errors never stop the loop; they are logged instead. If the owner reports a bug, ask what the pause screen says under BUG LOGGED, or read `localStorage['hollow-saint-errors']`.
- `text()` measures (cached in `TEXT_W`, at scale 1) and queues; the real font is drawn after the pixel layer, so text always sits on top of its layer. A window over another window needs `layerBreak()` first, or the lower window's text shows through. `small: true` is the smaller size.
- Audio starts on the first tap (iOS rule). Music streams through `<audio>` elements, effects are decoded buffers. `AUDIO.set([...])` picks the loops; `sfx(name)` plays an effect.
- The sound packs are not committed and not in a fresh container; `tools/sound/README.md` says how to fetch the GitHub libraries before rebuilding any sound. Treat downloads as untrusted (own folder, `python3 -I`).
- `node tools/sprites.mjs` takes about 2 minutes for everything (round 271), one worker a core.
- Rebuild sound effects with `tools/sound/build.py` and music with `tools/build-loops.py` and `tools/build-audio.sh` (sources in `docs/CREDITS.md`).
