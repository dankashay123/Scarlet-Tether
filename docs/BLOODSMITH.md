# The Bloodsmith: the design, built in round 232

The fourth class. The owner's own document is `BLOODSMITH_SPEC.md` (written as "the Ironclad Reaver"); every number not named here is taken
from it. This file holds what was decided on top of it, how it fits the game, and what had to change.

## Decided by the owner (after round 229)

| Question | Answer |
|---|---|
| Name | The Bloodsmith ("Ironclad" is another game's hero who also pays with health) |
| Passives | Its own 24, in place of the shared list. Slots open at levels 1, 10, 25 and 50 as for everyone |
| Dash | Stays: free, two charges, beside Slot 1, 2 and 3 |
| Bar | Surge replaces Zeal: filled by health spent and hits taken. Speed comes from missing health. Zeal on gear reads as Surge |
| Low health | Rites can take you to 1 health. For 0.4 s after paying, no hit can kill |
| Weapon | Blood crystal that grows as health falls: a greatsword (a hammer until round 233), then a longer one with broken edges, then a huge saw-toothed one |
| Head | A squat iron helm with a furnace door; the glow behind the bars burns brighter as health falls |
| Story | The smith who made the nails and chains the Choir puts in every Saint. When the iron ran out, the smith used what was left: blood |
| Sets | Five: the four builds of the document, and Drain |
| Unlock | Free from the start |
| Release | Everything in one go. Until then it is only in the dev menu |

## Sets and rites

The eighteen rites divide evenly: each set has one in each slot, and the starter set takes the last three.

| Set | Plays | Slot 1 | Slot 2 | Slot 3 |
|---|---|---|---|---|
| The Last Ember | near death, big single hits | Falling Sword (Meteoric Drop) | Heart-Seeker | Red Hunger (Avatar of Hunger) |
| The Choir's Anvil | shields and thorns | Anvil Charge (Juggernaut Charge) | Iron Carapace | The Iron Shrine (Iron Maiden Monolith) |
| The Open Vein | bleeding, never standing still | Boiling Stride | Sawblades | Red Monsoon (Crimson Monsoon) |
| The Cracked Furnace | spend, heal, blow up | Crimson Rush | Hematite Nova | The Forge-Heart (Hearth-Heart Detonation) |
| The Red Chain | chaining foes and drinking from them | Arterial Hook | Blood Leash (Parasitic Tether) | Field of Nails (Crucifixion Field) |
| The Smith's Apron (starter) | a bit of everything | The Empty Shape (Sanguine Blink) | Bleed Out (Exsanguinate Pulse) | Open Furnace (Overdrive Furnace) |

Names in brackets are the document's. They changed where another game or a band uses them, where they sounded too modern for Vael, or to fit
the smith's story. What each rite does stays the same. Blood Orbs are called Blood Drops, Iron Shield is called Iron, Adrenaline Boil is
Boiling Blood, Piston Rhythm is Forge Rhythm.

## What had to change to fit

1. **Distances.** The document counts in metres. One metre is 20 pixels here, so a blast of 10 m covers the phone's screen from top to bottom
   and the basic swing (56 px) reaches a little farther than the Vesper's (44).
2. **Surge comes too fast.** Kept healthy, Hematite Nova alone gives 33 Surge every 2.5 s, so an ultimate every 8 s, of which some last 8 to 10 s.
   Aim: one about every 18 s in a crowd. First try: 1.2 Surge a percent spent in place of 2.2, floor of 5 a cast in place of 8.
3. **Wardens and low health.** A Warden's blow takes up to 40% of maximum health, so at 1 to 35% health any blow would kill. Iron takes the blow
   first, so low health needs Iron to face a Warden. The Last Ember must bring some of its own.
4. **Endless Fuel had no price.** It switches off natural healing, and nobody heals by themselves here. New price: health orbs do nothing for you.
5. **Damage over time.** Bleeds are their own status (not the Vesper's): up to 5 stacks, 8 with Serrated Veins, counted for the rite that laid them.
6. **Explosions that set off explosions** (Red Monsoon, Slag Shatter, Red Domino) get the usual guard: a burst never starts another burst.
7. **Healing in crowds.** The limits per swing and per second in the document stay; they are what keeps forty foes from making it immortal.
8. **Whole-number percentages.** Costs are taken from current health; the bar shows the part a rite would take while its button is held.

## As built (where the numbers moved)

- **Surge:** 0.7 for each percent of health spent, at least 3 a rite, 0.3 for each percent lost to foes; it holds for 6 s, then falls by 5 a second.
  Each 25 Surge gives +10% damage. An ultimate comes about every 15 to 20 s in a crowd.
- **The body:** 15% more health and 30% less damage taken than the two classes that fight from afar (the Vesper has 15% and 25%). Without it the auto
  pilot died in 3 of 10 first descents; with it in none or one.
- **The basic swing** hits for 140% with a reach of 60 px, up to six foes, every 0.8 s; missing health makes it up to 80% faster.
- **The Iron Shrine** leaves at most half of maximum health as Iron when it ends.
- **Rites** were levelled in `RITE_K` (a rite's strength on top of the document's percentages) after playing each set with the auto pilot.
- **Pets:** the Cinder Newt (sainted: killing a rare or elite, or a Warden's next phase, gives Iron) and the Nail Hedgehog (rare).
- **Vael:** `SMITH_SAID` holds what people let slip about who the Bloodsmith was, one line a descent; nobody says it outright.
- Everything else is in `CLAUDE.md` under round 232.

## Round 233: tuned after measuring

- **The ultimate** ran for about half of every fight (41 to 57% of the time). Surge now fills more slowly: 0.55 for each percent of health spent, 0.42
  for what kills used to give 0.6 for (`SMITH.surge`).
- **Healing by swings** is a little lower (0.65% for the first foe, 0.25% for each more, at most 1.8%), so what a rite costs is felt for longer.
- **The sets** do more to everything but Wardens for it (`SETK.crowd6`), so the class kills as fast as the other three.
- **Weight:** a swing with a grown sword, or through three foes and more, shakes and pushes the view and (from the second step on) freezes for a moment;
  a downward blow with a grown sword throws up stone and cracks the floor.
- **The look:** redrawn after the owner found the shoulders clumsy and asked for a greatsword: a pointed helm with a furnace door, shoulders of three
  swept plates, a long cloak, a leather apron over the coat, greaves; the sword trails behind while walking and is swung with both hands.
- **Round 235, polish:** a new helm (crest of nails, barred door), a forged mantle, a coal cloak, and all 18 rites drawn anew.
- **Round 234, bigger swings:** a broad trail of blood follows the blade (wider with each size of the sword). At the largest size every third swing is a
  heavy one: an overhead blow that takes 1.15 times as long, does 1.6 times the damage, reaches 15% farther and splits the floor.
- **Their story:** `docs/STORY.md`, "Who the Bloodsmith was".

## Round 237

Bleeds were too weak beside the other classes' burns and venom: `SMITH.bleed` is stronger, more so on a foe a rite has opened. What the other classes' rites leave behind
(open, soaked, kindled) the Bloodsmith's leave now too, and the shared gifts that did nothing for it (big pools, hot trails, long binds, slower fading of the bar) work.
New: the Wound RUN THROUGH (the dash cuts and bleeds what it passes) and two Sutures. Four sets were moved in `SETK`; the Vein keeps more health in a long fight.

## Round 241

- **Against one foe** a swing that hits a Warden or an elite heals 1.2% more (`SMITH.heal`): the rites had cost more than the sword gave back, and new players died of it. They also met each Warden at about half health, the other classes with all of theirs: on Stations I to III a Warden's rise now fills it to 75% (`smithRise`). Deeper it does not, because builds stay low on purpose.
- **Wardens:** at six pieces every set but the Last Ember does more to them (`SETK.boss6`), so at Station XX a Warden takes about 80 s (114 before; the other classes 76 to 98).

## What a finished class needs

- **Figure:** all sheets (standing, walking, swing in three weapon sizes, dash, flinch, throw, slam, channel, death), a bust, six set looks,
  the premium skins and robe colours.
- **Weapon:** three sizes in 16 headings, one look a set and a premium skin.
- **Rites:** 18 with icon, effect, sound, rank texts, a set line and a full-set twist each, and a Wound each.
- **Passives:** 24 with icons, some earned by deeds.
- **Gear:** six sets with icons, names and bonuses; the Arms (a greatsword and a pair of bellows in the bow and quiver slots) for each;
  about eight Hallowed pieces; two class enchants.
- **Growth:** the Calling (its own talent tree), Sutures and Wounds that name its weapon, two pets and their pair.
- **Around it:** the character screen, title lines, the opening, what Vael says to the smith, the Codex, the best build, Auto Play's pilot,
  the Mirror Warden, Those Before You, the yard.
- **Checks:** every rite and passive at work, all 216 rite combinations started once without errors, the four builds of the document as
  yardsticks, and the sets within about 20% of each other and of the other classes.
