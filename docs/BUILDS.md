# The strongest build of each class

Round 212, searched again in round 213 (the Lesser Vow, two sets worn at once, the Vesper's Calling) and, for rites, altar and Rubrics, in round 214 (every rite changed, the Hundredfold cut down). Round 215 kept the builds and changed the numbers under them. **Round 234 finished a whole new search for all four classes** (pets, sets and the Bloodsmith had changed). Played by the auto pilot on real maps, new against old: the Saint about 50% faster, the Vesper 30%, the Bloodsmith 26%, the Anchoress 9%. The owner asked which combination of everything is best for each class, and for a way to put it on: the dev menu's BUILD tab wears it, puts it
in the bag, or gives your own things back. The data is `BEST` in `index.html`.

## How it was found

- `tools/tests/best.cjs` plays a character with everything at its best (ten mythic pieces of item level XXX, every stat at the top of its range, Graven and Beatified lines, enchants
  at tier II, Beatified gems, level 100 with all points) without drawing, against two things at Vigil level 200 with four times the health: a dense crowd that keeps coming, and one
  foe with a Warden's health. The score is damage dealt to both and health lost.
- It changes one system at a time, keeps what is better on two sets of dice, and goes on: sets, rites, arms, altar, Hallowed pieces, passives, gems, enchants, pets, Rubrics, talents, the
  Calling, the Window, then sets, rites and altar once more.
- `tools/tests/bestplay.cjs` checks the result with the auto pilot on real maps, against the same build with the next best sets on.
- One measurement moves by about 10% between runs. Treat differences under that as equal.

## What holds for all three

- **Grafts (round 217): the Hanged Spine and the Thorn Crown for everyone**, with a third that differs: the Venom Gland for the Saint (+36% by the score against no grafts), the Cold Veil for the Vesper (+23%), the Second Heart for the
  Anchoress (+17%). All ten were tried black, alone and in threes (`best.cjs` stage `graft`, then the nine best threes on eight sets of dice). The Crown gives its full bonus only to a hurt character, so it is worth less to one who is never hit.
  The Moth Wings and the Lamp Gland come within 5% as the third. The test cannot judge Tithe Fingers (gold) and undersells Spare Ribs.
- **Two sets with four pieces or more, or a full set with a little of another.** Since round 213 the Lesser Vow adds a piece to one set only and the weaker of two bonuses counts half, so this is
  no longer three times as strong as a full set with Hallowed pieces, at most about a third stronger where both were measured. None of the builds uses the Lesser Vow now.
- **The three classes are close.** Round 215: against one foe with a Warden's health the Saint and the Vesper deal the same and the Anchoress about a fifth less (before, the Saint dealt about twice what the other
  two did). By the score, which weighs a crowd, one foe and the health lost, the three lie within a tenth of each other, less than the test's own error.
- **Which rite is best depends on the set.** Measured in each full set of the Saint and the Vesper, every rite but one has a set where it is first or within a quarter of the first. The Pilgrimage of Fire is the exception,
  because the test stands still and that rite wants dashing.
- **The Offering Wall is counted as full** (+11% damage, +8% health, and small gains elsewhere).
- **Gear stats do not have to be chosen.** With ten mythic pieces nearly every stat reaches its cap. Take damage and health on every piece, then crit, armour, life on kill, Fervour, dash and speed
  until each is full. The Graven and Beatified lines reach their caps too.
- **Three of the ten enchants are the same for everyone:** Frostbite, the Hunger and Stormlink.
- **Broken pictures matter less than stats** for a build like this: petals filled with good glass beat them, except the Candles.
- These builds are far beyond what the game asks: the Saint's kills about 20 foes a second at Vigil 200 in the test and loses almost no health.

## The Saint

Changed in round 265. Pilgrimage of Fire, played with seven pieces of the Penitent's Stride, does nine tenths of the damage: dash after dash through the crowd. Two pieces of the Burning Choir make the rites stronger.
The Great Penance with the Last Confessor and the Burning Choir (rounds 234 to 264) reached 16 kills a second in the same test, this one about 24.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Burning Choir | Thunder Soles |
| Mantle | The Penitent's Stride | Bloodletting |
| Gloves | The Penitent's Stride | Frostbite |
| Girdle | The Penitent's Stride | Relentless |
| Pendant | The Burning Choir | The Hunger |
| Seal | The Penitent's Stride | Stormlink |
| Charm | The Penitent's Stride | The First Stone |
| Greaves | The Penitent's Stride | The Collection Plate |
| Crossbow | The Silent Arbalest (Hallowed) | Last Light |
| Quiver | The Penitent's Stride | Reaper's Mark |

- **Altar:** The Tallyman's Case, Hood of Ash-Choir, Seal of the First Tithe
- **Grafts:** Hanged Spine, Venom Gland, Thorn Crown
- **Rites and their Rubrics:** Ember Step: Might, Swiftness, Echo; Martyr's Ward: Swiftness, Zeal, Echo; Pilgrimage of Fire: Might, Zeal, Echo
- **Passives:** First Blood, Headsman's Eye, Warden-Breaker, Zealous Fury
- **Pets (all at level 6):** Nail Finch, Censer Mouse, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; 60% of a kill's spare damage hits the nearest foe; +40% damage to the last foe that hit you; +30% damage while you have no dashes left; +16% damage while you are moving
  - Tearstone: at full Zeal, 30% of the Zeal you gain charges your Reckoning again; above half Zeal, rites recharge 12% faster; every 4th rite recharges 60% faster; a foe hit by a rite takes +20% damage from your weapon for 4 s; a rite cast within 3 s of another deals +30% damage
  - Graveglass: shots deal 20% less damage to you; after 8 s without a hit, the next hit deals 50% less damage; kills within 3 s of a hit each give back 12% of what it took; foes you dash through deal 30% less damage for 5 s; 30% of the damage of a hit is taken over 4 s instead of at once
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the Toll fills 16% faster; +12% Saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** no broken picture; 5 full petals; adds up to fortune 59.2, ritepower 35.1, quickdash 26, devout 15.4, crit 14.9, bane 12.1, warding 10, poise 5
- **Legendary talents:** Offence: Piercing, Great Bolt, The Mark, Blood Frenzy, The Cull. Defence: Blood Rush, Unbroken, Aegis, Fleet. Rites: Brimming, Cadence, The Choir, Sanctuary. Calling: Blessed Bolts, Second Censer, Long Reckoning, Undying Zeal

- **Runner-up:** the Great Penance with five pieces of the Last Confessor and four of the Burning Choir

## The Vesper

Since round 265 with seven pieces of the Bloodletter and two of the Nightblade (24 kills a second, with the Whirling Veil 19.5). In a crowd Blood Hook does two fifths of the damage, the Red Hour a quarter, the blades a fifth and Crippling Cut the rest; against a Warden the blades do half and Blood Hook a third. The cut lays foes open, and the blades hit an open foe harder.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Bloodletter | Frostbite |
| Mantle | The Bloodletter | Long Edge |
| Gloves | The Bloodletter | Thunder Soles |
| Girdle | The Nightblade | The Soul Lamp |
| Pendant | The Bloodletter | Stormlink |
| Seal | The Bloodletter | Martyr's Echo |
| Charm | The Bloodletter | The Hunger |
| Greaves | The Nightblade | The One Left Behind |
| Blades | The Penitent's Prod (Hallowed) | The Deep Well |
| Satchel | The Bloodletter | Relentless |

- **Altar:** Hood of Ash-Choir, The Long Descent, The Satchel of No Mercy
- **Grafts:** Hanged Spine, Thorn Crown, Cold Veil
- **Rites and their Rubrics:** Crippling Cut: Might, Swiftness, Echo; Blood Hook: Might, Swiftness, Zeal; The Red Hour: Swiftness, Echo, Ward
- **Passives:** First Blood, Warden-Breaker, Elite Hunter, Headsman's Eye
- **Pets (all at level 6):** Shadow Hound, Grave Hart, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; 60% of a kill's spare damage hits the nearest foe; +40% damage to the last foe that hit you; +2% damage for each minute of a descent, up to 10 minutes; +30% damage to foes that are about to attack
  - Tearstone: a foe hit by a rite takes +20% damage from your weapon for 4 s; a perfect dodge charges your Reckoning by 8%; above half Zeal, rites recharge 12% faster; the first hit a foe takes from a rite deals +100% damage; every 4th rite recharges 60% faster
  - Graveglass: foes you dash through deal 30% less damage for 5 s; 30% of the damage of a hit is taken over 4 s instead of at once; after 8 s without a hit, the next hit deals 50% less damage; each rare or elite you kill gives +2% max health for the descent, up to 10 times; kills within 3 s of a hit each give back 12% of what it took
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the Toll fills 16% faster; +12% Saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** no broken picture; 6 full petals; adds up to heavy 60, deft 50, bane 30, quick 14.8, again 10, chant 8, vigour 5.8, grace 2, zeal 0.8
- **Legendary talents:** Offence: Long Reach, Great Blow, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Hamstring, Bulwark, Ever Ready, Killer's Fervour

- **Runner-up:** the Bloodletter with four pieces of the Whirling Veil

## The Anchoress

Judgement of Relics does two thirds of the damage in a crowd and her shards one third; against a Warden the shards do a little more than half.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Glass Martyr | Frostbite |
| Mantle | The Thorned Crucible | Bone Ward |
| Gloves | The Glass Martyr | Prism |
| Girdle | The Glass Martyr | Stormlink |
| Pendant | The Glass Martyr | The First Stone |
| Seal | The Glass Martyr | Drawn Lots |
| Charm | The Thorned Crucible | The Deep Well |
| Greaves | The Glass Martyr | Gilded Tithe |
| Reliquary | The Glass Martyr | The Hunger |
| Phylactery | The Glass Martyr | Splinter |

- **Altar:** The Silent Reliquary, Seal of the First Tithe, Cincture of Embers
- **Grafts:** Thorn Crown, Hanged Spine, Moth Wings
- **Rites and their Rubrics:** Shrapnel: Might, Swiftness, Echo; Splinter Crown: Might, Swiftness, Ward; the Hundred Splinters: Might, Swiftness, Echo
- **Passives:** First Blood, Headsman's Eye, Elite Hunter, Warden-Breaker
- **Pets (all at level 6):** Grave Hart, Votive Wisp, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; +2% damage for each minute of a descent, up to 10 minutes; +16% damage while you are moving; +30% damage while you have no dashes left; 60% of a kill's spare damage hits the nearest foe
  - Tearstone: a foe hit by a rite takes +20% damage from your weapon for 4 s; a perfect dodge charges your Reckoning by 8%; above half Zeal, rites recharge 12% faster; every 4th rite recharges 60% faster; a rite cast within 3 s of another deals +30% damage
  - Graveglass: at full health a shield grows, up to 16% of your health; shots deal 20% less damage to you; each rare or elite you kill gives +2% max health for the descent, up to 10 times; 30% of the damage of a hit is taken over 4 s instead of at once; foes you dash through deal 30% less damage for 5 s
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the Toll fills 16% faster; +12% Saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** The Seven Candles; 5 full petals; adds up to ritepower 40, bane 30, fortune 23.3, deft 22.3, quick 15, crit 15, quickdash 10.5
- **Legendary talents:** Offence: Piercing, Great Bolt, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Seventh Shard, Quick Glass, Cloistered, Needle Glass

Played by the auto pilot (measured before round 234) this build kills about 1.6 times as fast as the Glass Martyr with the Mother's Psalter, and more than twice as fast as the Psalter with the Shattered Reliquary.

## The Bloodsmith (round 232)

Changed in round 265. Field of Nails does half of the damage in a crowd, Blood Leash a fifth, Arterial Hook and the sword the rest. The Last Ember with Red Hunger (rounds 233 to 264) reached 12.5 kills a second in the same test and came near death; this one about 20 and stays whole.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Red Chain | Last Light |
| Mantle | The Red Chain | Frostbite |
| Gloves | The Red Chain | Reaper's Mark |
| Girdle | The Choir's Anvil | Drawn Lots |
| Pendant | The Choir's Anvil | Stormlink |
| Seal | The Red Chain | The Hunger |
| Charm | The Red Chain | Red Nails |
| Greaves | The Red Chain | The Stopped Clock |
| Greatsword | The Red Chain | The Collection Plate |
| Bellows | The Brazier Bellows (Hallowed) | Relentless |

- **Altar:** Hood of Ash-Choir, Cincture of Embers, The Furnace Seal
- **Grafts:** Third Hand, Thorn Crown, Hanged Spine
- **Rites and their Rubrics:** Arterial Hook: Mercy, Echo, Ward; Blood Leash: Might, Swiftness, Echo; Field of Nails: Swiftness, Zeal, Ward
- **Passives:** Glass Furnace, Forge Rhythm, Steam Venting, Gushing Wounds
- **Pets (all at level 6):** Red Adder, Grave Hart, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; +30% damage to foes that are about to attack; +30% damage while you have no dashes left; +16% damage while you are moving; +2% damage for each minute of a descent, up to 10 minutes
  - Tearstone: a rite cast within 3 s of another deals +30% damage; a foe hit by a rite takes +20% damage from your weapon for 4 s; the first hit a foe takes from a rite deals +100% damage; each kill by a rite charges your Ultimate by 0.6%; 30% of the Surge you would gain during an Ultimate is kept for when it ends
  - Graveglass: after 8 s without a hit, the next hit deals 50% less damage; foes you dash through deal 30% less damage for 5 s; each rare or elite you kill gives +2% max health for the descent, up to 10 times; 30% of the damage of a hit is taken over 4 s instead of at once; kills within 3 s of a hit each give back 12% of what it took
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the Toll fills 16% faster; +12% Saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** The Seven Candles; 5 full petals; adds up to ritepower 40, bane 30, fortune 23.3, deft 22.3, quick 15, crit 15, quickdash 10.5
- **Legendary talents:** Offence: Long Reach, Great Blow, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Red-Hot Edge, Double Plate, Forced Draught, Rusted Nails
- **Runners-up:** the Last Ember with Falling Sword, Heart-Seeker and Red Hunger

## The Ossuarist (rounds 252 and 253)

Dead Man's Odds does most of the work: bones split in two, fly faster and roll the Loaded Hand's die each time. The Sinew Knot ties a pack together, so a bone that hits one hurts them all, and Kick the Dust is for
Wardens. All three are the set's own rites. Relic Swap, in this build until round 253, did none of its damage. The four legendary talents of the Calling come first (three bounces more, Barbed Slivers,
Twice Stolen, A Full Plate): without them the build deals half as much.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Loaded Hand | Reaper's Mark |
| Mantle | The Charnel Wall | The Hunger |
| Gloves | The Loaded Hand | Frostbite |
| Girdle | The Loaded Hand | Stormlink |
| Pendant | The Loaded Hand | Drawn Lots |
| Seal | The Loaded Hand | Relentless |
| Charm | The Loaded Hand | Marrow Wax |
| Greaves | The Charnel Wall | Bone Choir |
| Sling, pouch | The Loaded Hand | The Collection Plate, The Stopped Clock |

- **Altar:** the powers `cruelQuiver`, `hood`, `bow` (ids in `LEGENDS`)
- **Grafts:** Hanged Spine, Thorn Crown, Spare Ribs
- **Rites, each with Might, Swiftness and Echo:** Kick the Dust, the Sinew Knot, Dead Man's Odds
- **Passives:** Lead Core, Gathering Speed, Polished Ivory, Crowded Halo
- **Pets:** Ember Imp, Jackdaw, and for finding Tithe Cat, Ember Fox
- Gems and Window as the Bloodsmith's.

## The five builds side by side (round 253)

The auto pilot at Vigil 200 against foes with forty times the health, twelve seeds of 18 s each (`ONLYB=1 HPK=40 bestplay.cjs - 200 18 1,...,12`). One seed can be 8 or 25: judge by the mean only.

| Class | Kills a second in build 252 | Now |
|---|---|---|
| Saint | 15 to 18 | 14.3 |
| Vesper | 21 to 23 | 16.7 |
| Anchoress | 14 | 15.7 |
| Bloodsmith | 14 to 16 | 14.2 |
| Ossuarist | 7 to 10 | 17.1 |

Round 265, the same test: Saint 24, Vesper 24, Anchoress 22, Bloodsmith 20 to 22, Ossuarist 22.

## Every set in the best build's shell (round 266)

Six pieces of a set and two of another, with the set's own three rites, everything else as in the class's best build. Kills a second, four seeds; the number before the round in brackets where it was changed.

| Class | Best | The others |
|---|---|---|
| Saint | Stride 24 | Nails 20, Confessor 18, Choir 16 (12), Font 14 (15) |
| Vesper | Bloodletter 22 | Viper's Fang 23 (18), Nightblade 22 (20), Whirling Veil 20 to 24 (15), Dusk Walker 18 |
| Anchoress | Glass Martyr 22 | Reliquary 21 (19), Lantern 19, Crucible 19, Psalter 17 |
| Bloodsmith | Red Chain 21 | Anvil 18 (14), Vein 16 (13), Furnace 16 (15), Last Ember 15 (12) |
| Ossuarist | Loaded Hand 24 | Charnel Wall 21, Staked Ground 19, Stolen Lights 19 (17), Restless Bones 18 (15) |

The enchants, gems and talents were chosen for the first column, so a set with its own would come closer still. Differences under 15% are luck.

Round 267, six seeds, each set with an enchant of its own in place of one: the Drowned Font 17 to 19 (Deep Well for Last Light; more damage alone gave nothing, a faster Holy Water did), the Last Ember 18 to 20 (What Was Left Behind for Red Nails), the Cracked Furnace 17 to 18 (its best is already the build's own; Longfuse for Relentless is as good). Enchants that made all three worse: Bloodletting, Emberwake, Soul Lamp, Echo. A Bloodsmith's low-health set must not take Bone Ward or Bloodletting: they keep it out of the health it needs.

Since the owner asked for it, every build uses only the rites of a set it wears (round 253), so each gets its set line and full-set line. Measured against the rites they had before, none lost strength.

The Vesper's two strongest Calling talents were cut (Hamstring 70% to 40%, Killer's Fervour 60% to 35%); the Ossuarist's saved build had never learned three of its four.

## Doing it again

Serve a frozen copy of the repo on another port (the search takes about an hour and a half a class), then for each class:

```sh
HERO=saint HPK=4 PORT=8125 node tools/tests/best.cjs saint.json sets,rites,arms,altar,legs,pas,gems,ench,pets,rubs,tal,call,worth,glass,sets,rites,altar,show
HERO=saint node tools/tests/bestplay.cjs saint.json 200 20 1,2,3
```

Check rites with the pilot before believing the fixed test: it stands still, so it does not see what a rite that moves the Saint is worth.
