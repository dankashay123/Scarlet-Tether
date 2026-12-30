# Vestment sets

Five main gear sets, built in round 12. Our own names throughout.

In game: `VSETS`, `MAIN_SETS`, `sb(id, n)` (pieces worn), `setGuard()`
(damage taken), `setFoeK()` (damage dealt by source), Odile's Gift
(`openGift`). Skins: `SKINS` in `tools/models/base.mjs` make the sheets
`saint_<set>` and `portrait_<set>`; `saintSheet()` picks one at 4 pieces.
Set icons: `ui` `set_<set>`. Test: `tools/tests/sets.cjs`.
Round 13: each skin also has its own crossbow (`weapon` `xbow_<set>`,
`XSKIN` in `tools/models/weapon.mjs`), bolt (`fx` `bolt_<set>`) and bolt
trail, glow and hit-spark colours (`BOLT_FX`). Every Saint sheet has
hand-posed `cast`, `hit` and `die` frames.

## Round 72: a set list per class

Each class finds only its own five sets and its own starter set
(`HERO_SETS`, `STARTER`, `mySets()`, `starterSet()`; a set's `hero` field).
The Saint keeps the five below and Odile's Habit. A set's 6-piece
multipliers live in `SETK` (`crushK6`, `momK6`, `almsK6`, `fetK6`, `ringK6`,
`psalK6`, `lampK6`, `thornK6`, and `SETK.six` for a flat multiplier).
Mechanics: `swingSets`/`strikeSets`/`afterSwingSets`/`meleeSets` (his
blows), `setsOnKill`, `psalterCast`, `setFoeK`, `setGuard`, `shardPos`,
`shardCut`, `fireShard`. Old pieces of another class's set convert once
(`migrateSets`, `SET_MIGRATE`). Skins carry `hero` in `SKINS`; each hero
module builds only its own. Test: `tools/tests/round72.cjs`.

Round 119: the Vesper (the melee class, id `mendicant`) keeps his five sets' ids, numbers and code but wears them as an assassin's: the names below, Venom for Alms, Bleeds for Fetters, whirls for rings, new looks (`SKINS` in `base.mjs`), icons (`SET_LOOK`) and badges. `HERO_TEXT` gives pieces saved under the old names the new ones.

| Class | Set | 2 | 4 | 6 |
|---|---|---|---|---|
| Vesper | The Vesper's Wraps (starter) | 10% less damage taken | +15% damage, +15% health | |
| Vesper | The Nightblade (`iron`) | reach +20% | every 4th blow cuts deep (x3, stun) | every 3rd, x5, a ring of blades; all damage x1.25 |
| Vesper | The Dusk Walker (`road`) | +15% move speed | moving builds Momentum, spent on the next blow | builds twice as fast, +25% a stack, dashes give 5, novas |
| Vesper | The Viper's Fang (`alms`) | blades cut wider, kills heal 1% | kills give Venom (+1.5% each); at 20+ every 5th blow sends a wave of venom | x2, +3.5% each, wider wave every 3rd blow, fire at 40 |
| Vesper | The Bloodletter (`gaol`) | blows put Bleeds on (slow) | every 4th blow throws hooked knives (2 Bleeds nearby); bleeding foes are dragged in, +15% a Bleed | x2, +35% a Fetter, the 5th locks and crashes round |
| Vesper | The Whirling Veil (`bell`) | every 6th blow whirls | whirls stun, stunned foes +40% | every 3rd, wider, x3, Zeal |
| Anchoress | The Anchorite's Shroud (starter) | +1 shard | +15% damage, +1 dash | |
| Anchoress | The Shattered Reliquary | +2 shards | +15% a shard above 4 | votive shards on each rite |
| Anchoress | The Glass Martyr | +10% shard crit | crits split | x1.4, crits x3, call glass shards |
| Anchoress | The Mother's Psalter | rites 15% faster | each rite fires every shard | x3 shards and faster for 4 s; all damage x1.3 |
| Anchoress | The Veiled Lantern | shards burn | burning foes +40% from shards | +150%, burning deaths spread fire; all damage x1.3 |
| Anchoress | The Thorned Crucible | ring 25% wider and cuts | cut foes slowed, +30% | spins and cuts twice as fast, +150%, x1.5, Zeal; ring 45% wider at 4, 65% at 6 |

## What we take from Diablo 3

- **Sets are builds.** A class set is six pieces. 2 pieces bend how a skill
  works, 4 pieces add a defence or utility hook, and 6 pieces give a huge
  multiplier to one skill. The set tells you how to play.
- **Six of ten slots.** Six set pieces leave the other slots for top-rarity
  pieces with powers, so players still mix and match.
- **One fewer piece.** A ring lets sets count one fewer piece (minimum 2),
  which frees a slot.
- **A starter gift.** The season hands every player a set, so the endgame
  starts quickly.
- **A set trial.** Each set has a short challenge map that teaches its play
  style.

## How it fits Hollow Saint

- We have 8 slots: hood, mantle, gloves, girdle, pendant, seal, charm,
  greaves. **Each set has 6 pieces in fixed slots**, leaving 2 slots free
  for Hallowed pieces and their powers.
- Bonuses at **2, 4 and 6 pieces**. The 6-piece multiplies only the set's
  own skill (about ×3 to ×5). It is the biggest jump in the game, but set
  pieces still carry an item level, so **Sanctity still gates the
  Stations**: a Station I set cannot carry you to XV.
- Set pieces drop from Station VI up (`SET_FROM`; rarity `set`, green beam; Odile's Habit below that). Rares
  never drop them; elites rarely do; Wardens sometimes do. Rates rise with
  the Station.
- **The Lesser Vow** (a Hallowed seal power): the set that gains the most
  counts one more piece (from 2 pieces up). Until round 213 every set did,
  which was three times as strong as anything else.
- **Two sets at four pieces (round 213):** the stronger bonus counts in
  full, the other half.
- **Odile's Gift:** the first time you slay the Wardens of III, VI and IX,
  Sister Odile gives you 2 pieces of a set of your choice (6 in all, so one
  full set).
- **Penitent Cells** (not built yet): one small fixed trial room per set, opened
  by wearing the full set. Clearing it hangs a banner in the Cathedral.
- Today's 4-piece "Odile's" set stays as the **starter set, Odile's
  Habit** (drops from Station I; 2: +10% damage, 4: +1 dash charge and
  +15% damage). It is not one of the five.
- **The Saint's look changes at 4 pieces:** each set recolours the robe
  and adds one detail, so the build shows on screen.

## The five sets

### 1. The Hundred Nails (crossbow)

Slots: hood, gloves, girdle, pendant, seal, greaves. Colour: iron and gold.
Look: a quiver of nails on the back.

- **2:** bolts pierce 1 more foe and split into 2 when they hit the last
  one.
- **4:** every bolt that hits adds a Nail stack (max 50, lost after 3 s
  without a hit). Each stack is 1% less damage taken.
- **6:** bolts deal +8% damage per Nail stack (×5 at 50 stacks).

Play: never stop firing; stand and shoot, then dash only to keep stacks.

### 2. The Penitent's Stride (dash)

Slots: mantle, gloves, girdle, charm, seal, greaves. Colour: ash grey and
ember. Look: smouldering footprints.

- **2:** +1 dash charge. Dashing leaves a line of holy fire for 2 s.
- **4:** a perfect dodge refills every dash charge and gives 2 s of
  Penance: 50% less damage taken.
- **6:** for 4 s after a dash, the crossbow, Holy Nova and the fire trail
  deal ×4 damage. Dashing through a foe brands it; branded foes take 25%
  more damage.

Play: weave through packs, chain perfect dodges, keep the window up.

### 3. The Drowned Font (holy-water vial)

Slots: hood, mantle, girdle, pendant, charm, greaves. Colour: pale teal and
silver. Look: a dripping font bowl at the hip. (Drops more often in the
Drowned Nave.)

- **2:** holy-water pools are 30% wider and slow foes inside by 40%.
- **4:** while you stand in your own pool you take 40% less damage and gain
  Zeal twice as fast.
- **6:** pools deal ×5 damage, slowly pull foes to their centre, and every
  kill inside one lowers the vial's cooldown by 0.5 s.

Play: throw a pool, hold the ground, let the crowd come to you.

### 4. The Last Confessor (chain)

Slots: hood, mantle, gloves, pendant, seal, charm. Colour: rust and black.
Look: a chain wrapped round the arms.

- **2:** the chain binds 3 more foes, and bound foes take 25% more damage
  from everything.
- **4:** each foe bound gives 8% less damage taken (up to 40%) until the
  chain breaks.
- **6:** when the chain ends, it drags every bound foe together and they
  burst for ×5 the chain's damage in a ring. Slaying an elite resets the
  chain's cooldown.

Play: bind a pack, kite while it is held, then crush it together.

### 5. The Burning Choir (Reckoning and Zeal)

Slots: hood, mantle, gloves, girdle, pendant, greaves. Colour: white and
flame red. Look: a halo of small candle flames.

- **2:** Zeal fades half as fast, and critical hits give +50% Zeal.
- **4:** during Reckoning you cannot be rooted or slowed, and each kill
  heals 2% of your health.
- **6:** Reckoning lasts while you have Zeal (it drains Zeal instead of
  ending), and all your damage is ×3 while it burns. A Carnage bonus
  refills 20 Zeal.

Play: build Zeal fast, then hold Reckoning as long as the killing lasts.

Round 238: with six pieces the Choir sings while a Reckoning lasts. Its ring starts 95 px wide, grows to 230 px in 8 seconds, burns foes in it harder
and harder, adds up to 60% to all your damage and heals a little for each foe in it (`SETK.choir*`, `choirSing`, `choirVoice`). Before that nothing
of the set grew with the Station, so it fell to two thirds of the other sets at XX (4.3 kills a second; now 6.4).

## Balance notes

- Each 6-piece multiplies one source only, so off-set Wounds still matter.
  The Stigmata pick that matches the set (Split Nail, Holy Nova, Deep Vial,
  Longer Chains, Zealous) is the natural partner.
- Aim for a full set to be worth about one and a half Stations of Sanctity
  in its own skill, and about half a Station elsewhere.
- Numbers are first guesses; tune from play with the descent knobs.

## How it is built

- `rollItem` and the curio stall: rarity `set` picks a set (Odile's Habit
  below Station VI) and one of its slots; `it.set` holds the set id (old
  saves' `true` becomes `habit`). 35% of Hallowed seals are the Lesser Vow.
- `gearStats` counts pieces per set (`g.sets`), adds the Vow and picks
  `g.skin`. The crossbow, dash, vial, chain and Reckoning code read
  `sb(id, n)`.
- Item cards list the set's bonuses, lit when active. The HUD shows NAILS,
  STRIDE or IN THE FONT under the portrait.
- Skins are sculpted, not recoloured sheets: each set swaps the Saint's
  cloth materials and adds a detail (Nails: gilt crown, iron mantle,
  quiver; Stride: cream cape, smouldering soles and hem; Font: deep blue
  robes, silver trim, glowing vial; Confessor: slate robes, cream hood, a
  chain from the fist; Choir: white mantle, crown of lit candles). The
  crowned skins drop the halo.

Research sources:
[PCGamesN, new class sets](https://www.pcgamesn.com/diablo-iii/new-class-sets),
[Blizzard Watch, season 20 patch notes](https://blizzardwatch.com/2020/03/05/diablo-3-season-20-patch-notes/),
[Season of Grandeur](https://blizzplanet.substack.com/p/diablo-iii-season-16-the-season-of-grandeur),
[Season 37 preview](https://www.icy-veins.com/forums/topic/85351-diablo-3-season-37-official-preview/).

## Arms (round 14)

Each set also has two weapon pieces, a crossbow and a quiver, with their own
2-piece bonus that leans on the same skill. They drop as set rarity from
Station VI (30% of set drops). A set crossbow sets the crossbow's look.

| Arms | Crossbow | Quiver | 2-piece |
|---|---|---|---|
| Hundred Nails | The Nailwright's Arbalest | The Hundredfold Quiver | Every 5th bolt is a great nail: x3 damage, pierces every foe |
| Penitent's Stride | The Pilgrim's Ember-Bow | The Quiver of Coals | After a dash, the next 6 bolts set foes alight |
| Drowned Font | The Aspergill Arbalest | The Brimming Case | Bolts slow 30%; foes they slay leave a small pool |
| Last Confessor | The Penance Engine | The Quiver of Links | Every 8th bolt binds its foe and 2 near it for 1.5 s |
| Burning Choir | The Canticle Bow | The Quiver of Candles | Crits charge Reckoning twice as fast; in Reckoning bolts burst into flame |

## Penitent Cells (round 14)

Built: one 90 s wave trial per set (`CELLS`). Goals: Nails 150 small foes,
Stride 90 chargers, Font 140 of a slow tide, Confessor 24 rares, Choir 60
with an elite each wave. Absolving hangs a banner on the Cathedral; the
first time also gives the set's missing arms.

## Round 27 tuning

Measured with `tools/tests/setbal.cjs` (Station VI, each set whole with its
arms and its own rites, seeded crowds). Numbers live in `SETK` in
`index.html`; the set cards in the game show them.

| Set | Change |
|---|---|
| The Hundred Nails | 6: +4% per nail stack (was 8%) |
| The Penitent's Stride | 6: X6 for 5 S after a dash (was X4 for 4 S), and every dash releases a nova |
| The Drowned Font | 6: pools deal X2.5 (was X5) |
| The Last Confessor | 2: bound foes take 40% more (was 25%); 6: bound foes take double damage, burst when they die, and the crush deals X12 (was X5) |
| The Burning Choir | 6: X1.25 damage in Reckoning (was X3); Zeal drains 18 a second while it lasts (was 12) |

After tuning each whole set clears about 10-15 kills a second in the test
crowd (before: 5 to 16).

## Round 28: four pieces

Four pieces of any set add +25% damage and a smaller form of the set's
six-piece damage (six pieces replace it): Nails +2% bolt damage per stack,
Stride X2 for 3 S after a dash, Font pools X1.5, Confessor bound foes take
30% more, Choir X1.1 in Reckoning (`SETK.*4`). In `setbal.cjs` the 4+2 mixes
moved from 3.7-10 to 5-11 kills a second (no set: about 3.5; whole sets 8-15).

Round 241: the Bloodsmith's sets against Wardens (six pieces, seconds at XII and XX): Last Ember 25 and 77, Anvil 21 and 88, Vein 21 and 78, Furnace 22 and 76, Red Chain 23 and 76, Heartwood 22 and 85. The table below holds older numbers.

## Round 232: the Bloodsmith's sets

| Set | What it wants from you |
|---|---|
| The Last Ember (`cinder`) | Stay under 35% health: damage, reach, and Iron by itself |
| The Choir's Anvil (`anvil`) | Keep Iron up: every blow it takes tolls a shockwave |
| The Open Vein (`vein`) | Lay many bleeds; each one on a foe raises all damage to it |
| The Cracked Furnace (`furnace`) | Spend health on rites, pick the Blood Drops up again |
| The Red Chain (`redchain`) | Chain foes together and drink from them |
| The Smith's Apron (`apron`) | The starter: less damage taken, cheaper rites |

`setbal.cjs` does not suit this class (it stands still and holds the health), so the sets were set level with `play.cjs`, where the auto pilot
plays them. The numbers are in the next section.

## Round 233: every full set against every other

`play.cjs 45 1,2,3,4 cardinal,ladyOfNails` at Station XII, matched gear, six pieces and the set's own rites: kills a second in a crowd, and seconds a
Warden takes. Differences under about 10% are noise.

| Class | Set | Kills a second, before | after | Warden, before | after |
|---|---|---|---|---|---|
| Saint | The Hundred Nails | 6.0 | 8.1 | 26 | 26 |
| | The Penitent's Stride | 5.9 | 6.5 | 23 | 21 |
| | The Drowned Font | 5.5 | 6.6 | 19 | 19 |
| | The Last Confessor | 9.6 | 7.8 | 13 | 22 |
| | The Burning Choir | 9.6 | 7.0 | 21 | 28 |
| Vesper | The Nightblade | 8.8 | 8.7 | 24 | 25 |
| | The Dusk Walker | 10.4 | 8.2 | 30 | 32 |
| | The Viper's Fang | 7.1 | 7.2 | 30 | 28 |
| | The Bloodletter | 9.1 | 7.5 | 20 | 19 |
| | The Whirling Veil | 6.4 | 7.5 | 35 | 27 |
| Anchoress | The Shattered Reliquary | 6.0 | 8.6 | 47 | 30 |
| | The Glass Martyr | 5.2 | 8.2 | 22 | 18 |
| | The Mother's Psalter | 5.8 | 7.1 | 28 | 20 |
| | The Veiled Lantern | 6.2 | 7.1 | 30 | 27 |
| | The Thorned Crucible | 7.6 | 6.7 | 27 | 27 |
| Bloodsmith | The Last Ember | 6.1 | 7.9 | 24 | 24 |
| | The Choir's Anvil | 6.0 | 6.7 | 29 | 27 |
| | The Open Vein | 7.8 | 6.9 | 27 | 28 |
| | The Cracked Furnace | 7.6 | 8.3 | 26 | 24 |
| | The Red Chain | 5.8 | 5.9 | 26 | 25 |

What moved them: `SETK.crowd6` (six pieces, everything but Wardens) for the slow ones, lower numbers of their own for the Confessor (`bound6`, `crush`), the
Choir (`choir`, `choirHp6`, `choirR`), the Dusk Walker (`momK6`) and the Bloodletter (`fetK6`, `veinK`), and `boss6` where a Warden then took too long.

## Round 239: the Red Orchard's sets

One a class, found only in Stratum V (about 38% of the set pieces there). They have arms, a look and icons, but no rites, gift or cell. Every number is in `OSET`.

| Class | Set | How it plays | XX: kills a second | XII: kills a second | XII: s a Warden |
|---|---|---|---|---|---|
| Saint | The Red Bough | bolts put buds on foes; six burst into fruit that buds others | 5.5 | 7.0 | 24 |
| Vesper | The Pruning Hour | dashes leave open shears that close behind you | 5.6 | 7.9 | 22 |
| Anchoress | The Quiet Hive | honey slows, bees gather and make the shards stronger | 5.5 | 10.5 | 19 |
| Bloodsmith | The Heartwood | health spent or lost grows rings; at ten a great tree falls along the swing | 6.8 | 7.6 | 25 |

(`play.cjs`, 8 seeds of 30 s; deaths 0 to 0.4 a run. The Hive was still quick at XII; round 240 gave it 10 bees that sting for 7.2 bolts instead of 16 for 4. With the orchard rites, six seeds: Bough 8.7 at XII and 6.9 at XX, Pruning 8.9 and 6.9, Hive 10.9 and 5.6, Heartwood 7.4 and 6.4. The older sets at XII: 7.5 to 10.3.) In the same round the Dusk Walker began to keep half its momentum after a blow and to take less damage for each stack,
and the Viper's Fang to gather venom on rares, elites and Wardens and to poison what its wave hits.

## Round 41: the Font

At Station X (after round 40 made the middle Stations tougher) the Font was
the weakest whole set: 3.6 kills a second against 5.5-8.7 for the others.
Its pools now deal X2 at four pieces (was X1.5) and X4 at six (was X2.5):
6.6 kills a second, beside Nails 7.6, Stride 7.7, Confessor 9.1 and Choir
5.9 (`setbal.cjs 20 10`, two seeds). With ten tier II enchants the sets sit
at 11.6-15.5 (`ENCH=`), so enchants do not make one set run away.

## Round 252: the Ossuarist's sets

| Set | What it wants from you | XII: kills a second | XII: s a Warden | Stratum V, XVI: kills a second |
|---|---|---|---|---|
| The Staked Ground (`stakes`) | fight between stakes; bones off them hit harder | 6.4 to 6.7 | 18 | 3.4 |
| The Stolen Lights (`lights`) | hoard hood-lights, burn them through the glass | 5.9 to 7.6 | 25 | 5.3 |
| The Charnel Wall (`bonewall`) | stand behind a wall of bones and throw through it | 6.1 to 7.2 | 22 | 2.6 |
| The Restless Bones (`rattle`) | keep moving; bones fly out of the box by themselves | 6.4 to 8.1 | 21 | 2.9 |
| The Loaded Hand (`dice`) | dice every few seconds, bones that split | 6.4 to 7.5 | 24 | 3.2 |
| The Red Sowing (`sowing`, Red Orchard) | seeds grow into trees that throw bones back | 6.0 | 20 | 3.9 |
| no set | | 2.5 | 103 | |

(These are the numbers of build 252; round 253 below replaces them.)

(`play.cjs`, 25 to 30 s, two or three seeds; in the same runs the Hundred Nails did 1.9 and the Burning Choir 3.7 in Stratum V.) Four-piece mixes are lifted through `SETK.fourBy`; they play 4.7 to 7.6 in `setbal.cjs`.

What counts as strength for this class: a bounce that finds nobody makes the bone's last fall 25% harder (past the two every bone has), so Wounds and pieces that add bounces also work against a lone Warden.
A bone off a red tree (`pip`) never splits at a tree again.

## Round 266: runner-up sets deep down

Thirteen sets had a higher `late6` put on them (full at Station XX): Font 2.1, Choir 2.2, Nightblade 1.8, Whirling Veil 1.5, Viper's Fang 1.8, Psalter 1.65, Shattered Reliquary 1.85, Last Ember 1.6, Anvil 1.5, Vein 1.4,
Furnace 1.7, Restless Bones 1.7, Stolen Lights 1.25. At XX (`play.cjs`) they had killed 3 to 8 a second and now kill 6 to 10. Nothing changes at Station XII or shallower. The builds side by side are in `docs/BUILDS.md`.

## Round 253: all classes level, also deep down

The owner: "I want all classes to be more or less equal and balanced." Every set of every class was played by the pilot at Stations VI, XII, XX and XXX and in Stratum V at XVI (`play.cjs`, 3 to 4 seeds of 25 to 30 s).
At XII they had been level for long; deeper, foes outgrew the sets that live off many small hits (1.5 to 6.5 kills a second in Stratum V). Two tables in `SETK` now carry a set down: `deep6` (full in Stratum V) and
`late6` (full at Station XX, from XII on); the larger counts (`deepSetK`). The card says it as UP TO X.. DAMAGE THE DEEPER YOU GO.

Kills a second, the mean of a class's six sets:

| | VI | XII | XX | XXX | Stratum V, XVI |
|---|---|---|---|---|---|
| Saint | 8.7 | 7.3 | 6.3 | 4.6 | 4.1 |
| Vesper | 11.0 | 9.0 | 6.0 | 4.5 | 4.3 |
| Anchoress | 8.9 | 8.7 | 5.9 | 3.9 | 4.3 |
| Bloodsmith | 7.7 | 7.8 | 6.3 | 5.5 | 4.6 |
| Ossuarist | 8.3 | 8.6 | 6.5 | 4.2 | 4.2 |

- The Ossuarist throws every 0.7 s (0.83), 170 px far (140), and a bone bounces 3 times (2), 84 px far (70): it was not damage it lacked at low Stations but foes hit.
- Wardens (three sets a class, each Warden in its own Stratum): the two who fight with a blade took up to twice as long from Stratum III on. `DEEP_BLADE` gives them more against Wardens there.
- Seeds differ by a third. Never judge a set by two of them.

## Round 254: a set's own rites are its best

Every set was played with its own three rites and then with each other rite of its class in one place (`own.cjs`, Station XIV, a tough crowd and one great foe). Where a stranger was better by more than luck, the own rite was lifted: `RITE_K` for everybody, `RITE_OWN` for six pieces of
its own set (the Rites panel writes the second). Under about 15% the measure is luck, so that is where it was left. The sets were levelled again afterwards; kills a second, the mean of a class's six sets (3 seeds of 22 s):

| | XII | XX | Stratum V, XVI |
|---|---|---|---|
| Saint | 7.3 | 5.6 | 4.8 |
| Vesper | 8.1 | 5.9 | 5.3 |
| Anchoress | 7.7 | 5.8 | 4.3 |
| Bloodsmith | 6.6 | 6.0 | 5.2 |
| Ossuarist | 8.0 | 6.7 | 5.3 |

Best builds (`bestplay.cjs`, foes 40 times as tough): 13 to 19 kills a second. The five starter sets: 3.5 to 4 at XII.

## Round 257: Nightblade and Nails in Stratum V

Both still died about once a Warden fight there. `deepGuard` is 0.53 (Nightblade) and 0.52 (Nails), `boss6` of Nails 5.8: 16 fights each at Station XX in Stratum V give 0.45 and 0.5 deaths, 59 and 65 s a Warden.

## Round 256: the sets that died most in Stratum V

Deep down nearly every Warden's blow is at the limit one blow may take (`WARDEN_BLOW`), so less damage taken alone hardly helped. `SETK.deepGuard[id]` (six pieces: Glass, Nightblade, Nails, Bough, Confessor, Dice, Lights) lowers both what is taken and that limit, from Stratum III on, full in V. Deaths a Warden fight at Station XX in Stratum V (8 fights): Nails 1.0, Nightblade 1.1, Bough and Confessor 0.8, Dice and Lights 0.5, Glass 0.4. Nails also hits Wardens a little harder (`boss6` 4.9).
`HOW=1 play.cjs` lists what took the health in the Warden fights.

## Round 255: the slowest sets, and the Wardens of the deeper Strata

Warden seconds at Station XX with each set's own rites and a player's talents (30 sets, 6 fights each): Stratum III 41 to 77 (before: 39 to 91), Stratum V 39 to 83 (before: 42 to 115), Stratum IV was even (35 to 75) and only gains from the same numbers. The long fights measured in round 254 had been fought without the sets' own rites.
Nails, Bone Wall, Ember, Bough, Glass, Heartwood, Nightblade, Furnace, Anvil and Sowing hit Wardens harder (`boss6`); the six that died most often there take less damage (`guard6`). Against crowds the slowest of each class went up in `crowd6`, `deep6` or `late6`: Font, Psalter, Lantern, Glass, Blood, Heartwood, Sowing; deep down Stride (it had no line there), Dusk, Bough, Reliquary, Furnace, Ember, Chain, Bone Wall.
One run of `play.cjs` is wrong by a quarter even with ten seeds: look at three runs before touching a set. The best builds stay level (15 to 22 kills a second).

### Set cards

A tier's card now says what it does and ends in its numbers in one short line: FOES TAKE X.. DAMAGE, WARDENS X.., UP TO X.. THE DEEPER YOU GO, ..% LESS DAMAGE TAKEN. All cards together are a third shorter; none has more than seven lines.
What is true of all sets (two sets at four pieces, the first Stations) stands once in the GUIDE under SET BONUSES. A new number in `SETK` is written by the loop after `ALL_SETS`, never by hand.

## Round 267: the Drowned Font and the Last Ember

The Font: `SETK.fontCd` 1 (a kill in a pool takes a second off Holy Water, was half), `late6` 2.5 (2.1). The Last Ember: `late6` 1.85 (1.6), `deepGuard` 0.75 (it fights at a third of its health). At XII and XX with their own rites, six seeds of 20 s, kills a second:

| | XII | XX |
|---|---|---|
| Font, Choir, Nails | 8.6, 9.8, 11.4 | 9.2, 8.7, 8.4 |
| Last Ember, Red Chain, Furnace | 9.9, 8.0, 9.3 | 7.7, 7.1, 9.4 |

## Round 269: Wardens from IX to XV

Seconds a finished build needs for a Warden, as a player of that Station can own it (`KIT=fit fights.cjs`), before and after:

| Station | X | XIII | XV | XVII | XIX |
|---|---|---|---|---|---|
| Saint before | 18 | 18 | 18 | 17 | 23 |
| Saint | 21 | 30 | 39 | 39 | 48 |
| Bloodsmith | 18 | 24 | 31 | 31 | 37 |
| Anchoress | 15 | 21 | 29 | 28 | 34 |

Gear without a set feels none of it. The Anchoress without a set deals more to Wardens now: 101 s at XII against the Saint's 88 (108 before).

## Round 268: Wardens from XVI to XXX

`LATE` in `index.html`. Seconds a Warden takes and what its great blow costs, five classes, all Wardens of the Station (`KIT=best fights.cjs`, `KIT=<set> OWN=1`):

| | XX | XXX before | XXX now |
|---|---|---|---|
| Strongest whole build | 45 to 60 | 26 to 34, 0 to 1% a blow | 40 to 60, 13 to 22% |
| Six pieces, matched gear | 45 to 60 | 45 to 60 | 60 to 100, 1 to 4.5% a second |
