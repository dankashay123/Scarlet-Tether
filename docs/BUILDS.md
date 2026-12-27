# The strongest build of each class

Round 212, searched again in round 213 (the Lesser Vow, two sets worn at once, the Vesper's Calling) and, for rites, altar and Rubrics, in round 214 (every rite changed, the Hundredfold cut down). Round 215 kept the builds and changed the numbers under them. The owner asked which combination of everything is best for each class, and for a way to put it on: the dev menu's BUILD tab wears it, puts it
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
  no longer three times as strong as a full set with Hallowed pieces, at most about a third stronger where both were measured. None of the three builds uses the Lesser Vow now.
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

The Hundredfold's side bolts do about half the damage in a crowd (nine tenths before round 214); Chain of Penance, the crossbow and Nail Storm do about a sixth each. Ember Step in place of Nail Storm is as strong within the error of the test.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Burning Choir | Thunder Soles |
| Mantle | The Burning Choir | Bloodletting |
| Gloves | The Last Confessor | Frostbite |
| Girdle | The Burning Choir | Relentless |
| Pendant | The Last Confessor | The Hunger |
| Seal | The Last Confessor | Stormlink |
| Charm | The Last Confessor | The First Stone |
| Greaves | The Burning Choir | The Collection Plate |
| Crossbow | The Silent Arbalest | Last Light |
| Quiver | The Brazier Quiver | Reaper's Mark |

- **Altar:** The Tallyman's Case, Seal of the First Tithe, The Quiver of No Mercy
- **Rites and their Rubrics:** Nail Storm: Zeal, Mercy, Echo; Chain of Penance: Swiftness, Zeal, Echo; The Hundredfold: Might, Swiftness, Echo
- **Passives:** First Blood, Headsman's Eye, Elite Hunter, Zealous Fury
- **Pets (round 229, all at level 6):** Nail Finch, Censer Mouse, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; 60% of a kill's spare damage hits the nearest foe; +16% damage while you are moving; +40% damage to the last foe that hit you; +2% damage for each foe near you, up to 8 foes
  - Tearstone: a perfect dodge charges your reckoning by 8%; each kill by a rite charges your reckoning by 0.6%; at full zeal, 30% of the zeal you gain charges your reckoning again; above half zeal, rites recharge 12% faster; the first hit a foe takes from a rite deals +100% damage
  - Graveglass: shots deal 20% less damage to you; at full health a shield grows, up to 16% of your health; after 8 s without a hit, the next hit deals 50% less damage; foes you dash through deal 30% less damage for 5 s; each rare or elite you kill gives +2% max health for the descent, up to 10 times
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the toll fills 16% faster; +12% saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** no broken picture; 5 full petals; adds up to fortune 59.2, ritepower 35.1, quickdash 26, devout 15.4, crit 14.9, bane 12.1, warding 10, poise 5
- **Talents:** Offence: Piercing, Great Bolt, The Mark, Blood Frenzy, The Cull. Rites: Cadence

Before round 214 the auto pilot killed about three times as fast with this gear as with the Hundred Nails and the Drowned Font on real maps. That was not measured again.

## The Vesper

In a crowd Crippling Cut does about half of the damage (seven tenths before round 215), Blood Hook three tenths, the Red Hour and the blades a tenth each. The cut lays foes open, and the blades hit an open foe harder. Hamstring in the Calling is what makes it work there.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Bloodletter | Frostbite |
| Mantle | The Bloodletter | Long Edge |
| Gloves | The Bloodletter | Thunder Soles |
| Girdle | The Nightblade | The Soul Lamp |
| Pendant | The Nightblade | Stormlink |
| Seal | The Nightblade | Martyr's Echo |
| Charm | The Bloodletter | The Hunger |
| Greaves | The Nightblade | The One Left Behind |
| Blades | The Penitent's Prod | The Deep Well |
| Satchel | The Bloodletter | Relentless |

- **Altar:** The Venom-Stained Gloves, The Long Descent, The Satchel of No Mercy
- **Rites and their Rubrics:** Crippling Cut: Might, Swiftness, Echo; Blood Hook: Might, Swiftness, Ward; The Red Hour: Swiftness, Zeal, Ward
- **Passives:** Pilgrim's Pace, Headsman's Eye, Elite Hunter, Second Wind
- **Pets (round 229, all at level 6):** Shadow Hound, Stone Cherub, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +40% damage to the last foe that hit you; +30% damage while you have no dashes left; +2% damage for each foe near you, up to 8 foes; +30% damage to foes that are about to attack; 60% of a kill's spare damage hits the nearest foe
  - Tearstone: every 4th rite recharges 60% faster; each kill by a rite charges your reckoning by 0.6%; at full zeal, 30% of the zeal you gain charges your reckoning again; a rite cast within 3 s of another deals +30% damage; the first hit a foe takes from a rite deals +100% damage
  - Graveglass: foes you dash through deal 30% less damage for 5 s; shots deal 20% less damage to you; 8% of attacks miss you; kills within 3 s of a hit each give back 12% of what it took; at full health a shield grows, up to 16% of your health
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the toll fills 16% faster; +12% saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** no broken picture; 6 full petals; adds up to heavy 60, deft 50, bane 30, quick 14.8, again 10, chant 8, vigour 5.8, grace 2, zeal 0.8
- **Talents:** Offence: Long Reach, Great Blow, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Hamstring, Ever Ready, Killer's Fervour

Six pieces of the Whirling Veil with Hallowed ones come close in the fixed test. Played by the auto pilot this build kills about 1.7 times as fast as the Dusk Walker with the Bloodletter, and as the Bloodletter with the Viper's Fang.

## The Anchoress

Judgement of Relics does half the damage in a crowd and her shards the other half; against a Warden the shards do two thirds.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Glass Martyr | Frostbite |
| Mantle | The Veiled Lantern | Bone Ward |
| Gloves | The Glass Martyr | Prism |
| Girdle | The Glass Martyr | Stormlink |
| Pendant | The Glass Martyr | The First Stone |
| Seal | The Glass Martyr | Drawn Lots |
| Charm | The Veiled Lantern | The Deep Well |
| Greaves | The Glass Martyr | Gilded Tithe |
| Reliquary | The Glass Martyr | The Hunger |
| Phylactery | The Glass Martyr | Splinter |

- **Altar:** The Silent Reliquary, Seal of the First Tithe, The Penitent's Reliquary
- **Rites and their Rubrics:** Ember Relic: Swiftness, Zeal, Ward; Splinter Crown: Might, Zeal, Mercy; Judgement of Relics: Might, Swiftness, Echo
- **Passives:** First Blood, Headsman's Eye, Elite Hunter, Warden-Breaker
- **Pets (round 229, all at level 6):** Ember Imp, Votive Wisp, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +30% damage to foes that are about to attack; +40% damage to the last foe that hit you; +30% damage while you have no dashes left; +28% damage to a foe with no other foe near it; +2% damage for each minute of a descent, up to 10 minutes
  - Tearstone: a foe hit by a rite takes +20% damage from your weapon for 4 s; a rite cast within 3 s of another deals +30% damage; a perfect dodge charges your reckoning by 8%; each kill by a rite charges your reckoning by 0.6%; at full zeal, 30% of the zeal you gain charges your reckoning again
  - Graveglass: kills within 3 s of a hit each give back 12% of what it took; foes you dash through deal 30% less damage for 5 s; 8% of attacks miss you; 30% of the damage of a hit is taken over 4 s instead of at once; shots deal 20% less damage to you
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the toll fills 16% faster; +12% saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** The Seven Candles; 5 full petals; adds up to ritepower 40, bane 30, fortune 23.3, deft 22.3, quick 15, crit 15, quickdash 10.5
- **Talents:** Offence: Piercing, Great Bolt, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Needle Glass

Played by the auto pilot this build kills about 1.6 times as fast as the Glass Martyr with the Mother's Psalter, and more than twice as fast as the Psalter with the Shattered Reliquary.

## The Bloodsmith (round 232)

Held at a fifth of full health while it was measured, as the Last Ember wants it. Against a crowd Heart-Seeker does half the damage and Red Hunger a quarter; against one foe Heart-Seeker does nearly all of it.
By the score it lies level with the Saint's best build (25.9 against 25.96; the Vesper 25.6, the Anchoress 25.4).

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Last Ember | Last Light |
| Mantle | Mantle of the Ninth Wound (Hallowed) | Drawn Lots |
| Gloves | The Last Ember | Phantom Volley |
| Girdle | The Last Ember | Emberwake |
| Pendant | The Last Ember | Second Breath |
| Seal | The Last Ember | The Long Fuse |
| Charm | The Gambler's Knucklebone (Hallowed) | Bone Ward |
| Greaves | The Last Ember | Gilded Tithe |
| Hammer | The Last Ember | The Deep Well |
| Bellows | The Brazier Quiver (Hallowed) | Frostbite |

- **Altar:** Hood of Ash-Choir, Cincture of Embers, The Furnace Seal
- **Grafts:** Thorn Crown, Hanged Spine, Third Hand
- **Rites and their Rubrics:** Boiling Stride: Might, Swiftness, Echo; Heart-Seeker: Might, Swiftness, Echo; Red Hunger: Swiftness, Zeal, Ward
- **Passives:** Death's Doorstep, Glass Furnace, Gushing Wounds, Calcified Clots
- **Pets (all at level 6):** Red Adder, Grave Hart, and for finding Tithe Cat, Ember Fox
- **Window:** the Anchoress's, not searched anew for this class
- **Runners-up:** the Last Ember with two pieces of the Choir's Anvil or the Cracked Furnace, within a few percent

## Doing it again

Serve a frozen copy of the repo on another port (the search takes about an hour and a half a class), then for each class:

```sh
HERO=saint HPK=4 PORT=8125 node tools/tests/best.cjs saint.json sets,rites,arms,altar,legs,pas,gems,ench,pets,rubs,tal,call,worth,glass,sets,rites,altar,show
HERO=saint node tools/tests/bestplay.cjs saint.json 200 20 1,2,3
```

Check rites with the pilot before believing the fixed test: it stands still, so it does not see what a rite that moves the Saint is worth.
