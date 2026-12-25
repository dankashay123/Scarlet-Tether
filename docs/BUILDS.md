# The strongest build of each class

Round 212. The owner asked which combination of everything is best for each class, and for a way to put it on: the dev menu's BUILD tab wears it, puts it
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

- **Five pieces of one set and three of another, with the Lesser Vow at the altar.** The vow counts one more piece of each set, so five make the full set and three make four. For every class
  this was about three times as strong as six pieces with Hallowed ones. It is the largest single step by far.
- **Gear stats do not have to be chosen.** With ten mythic pieces nearly every stat reaches its cap. Take damage and health on every piece, then crit, armour, life on kill, Fervour, dash and speed
  until each is full. The Graven and Beatified lines reach their caps too.
- **Four of the ten enchants are the same for everyone:** the Deep Well, Frostbite, the Hunger and Stormlink.
- **Broken pictures matter less than stats** for a build like this: petals filled with good glass beat them, except the Candles.
- These builds are far beyond what the game asks: the Saint's kills over 20 foes a second at Vigil 200 and loses almost no health.

## The Saint

The Great Penance does about two thirds of the damage in a crowd; against a Warden it and the crossbow share the work evenly.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Last Confessor | Reaper's Mark |
| Mantle | The Last Confessor | The Hunger |
| Gloves | The Last Confessor | Frostbite |
| Girdle | The Burning Choir | Stormlink |
| Pendant | The Burning Choir | Splinter |
| Seal | The Last Confessor | Relentless |
| Charm | The Last Confessor | The First Stone |
| Greaves | The Burning Choir | Thunder Soles |
| Crossbow | The Silent Arbalest | The Deep Well |
| Quiver | The Last Confessor | Bloodletting |

- **Altar:** The Lesser Vow, Seal of the First Tithe, The Quiver of the Long Hunt
- **Rites and their Rubrics:** Nail Storm: Zeal, Mercy, Echo; Chain of Penance: Swiftness, Zeal, Echo; The Great Penance: Might, Swiftness, Echo
- **Passives:** First Blood, Headsman's Eye, Elite Hunter, Zealous Fury
- **Pets:** Nail Finch, Stone Cherub, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +40% damage to the last foe that hit you; +28% damage to a foe with no other foe near it; +30% damage to foes that are about to attack; +2% damage for each foe near you, up to 8 foes; +30% damage while you have no dashes left
  - Tearstone: above half zeal, rites recharge 12% faster; a foe hit by a rite takes +20% damage from your weapon for 4 s; a rite cast within 3 s of another deals +30% damage; a perfect dodge charges your reckoning by 8%; every 4th rite recharges 60% faster
  - Graveglass: attacks have a 8% chance to miss you; after 8 s without a hit, the next hit deals 50% less damage; shots deal 20% less damage to you; kills within 3 s of a hit each give back 12% of what it took; each rare or elite you kill gives +2% max health for the descent, up to 10 times
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the toll fills 16% faster; +12% saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** no broken picture; 5 full petals; adds up to fortune 59.2, ritepower 35.1, quickdash 26, devout 15.4, crit 14.9, bane 12.1, warding 10, poise 5
- **Talents:** Offence: Piercing, Great Bolt, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Second Censer, Undying Zeal

Next best in the first search: the Hundred Nails with the Drowned Font or the Pilgrim's Stride, and the Pilgrim's Stride with the Burning Choir. Played by the auto pilot, this build kills three to
four times as fast as the first and the last of those.

## The Vesper

The Thousand Cuts does half the damage and the blades a third. Shadow Rush carries the Vesper from pack to pack.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Whirling Veil | Frostbite |
| Mantle | The Whirling Veil | Long Edge |
| Gloves | The Whirling Veil | Thunder Soles |
| Girdle | The Whirling Veil | The Soul Lamp |
| Pendant | The Bloodletter | Stormlink |
| Seal | The Bloodletter | Martyr's Echo |
| Charm | The Bloodletter | The Hunger |
| Greaves | The Whirling Veil | The One Left Behind |
| Blades | The Penitent's Prod | The Deep Well |
| Satchel | The Whirling Veil | Relentless |

- **Altar:** The Lesser Vow, Seal of the First Tithe, The Satchel of No Mercy
- **Rites and their Rubrics:** Shadow Rush: Might, Swiftness, Echo; Shadow Cloak: Might, Swiftness, Echo; The Thousand Cuts: Might, Swiftness, Echo
- **Passives:** Shrinekeeper, Headsman's Eye, Elite Hunter, Zealous Fury
- **Pets:** White Lamb, Pilgrim Hare, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; +30% damage to foes that are about to attack; 60% of a kill's spare damage hits the nearest foe; +40% damage to the last foe that hit you; +30% damage while you have no dashes left
  - Tearstone: every 4th rite recharges 60% faster; a foe hit by a rite takes +20% damage from your weapon for 4 s; a rite cast within 3 s of another deals +30% damage; at full zeal, 30% of the zeal you gain charges your reckoning again; each kill by a rite charges your reckoning by 0.6%
  - Graveglass: after 8 s without a hit, the next hit deals 50% less damage; 30% of the damage of a hit is taken over 4 s instead of at once; shots deal 20% less damage to you; each rare or elite you kill gives +2% max health for the descent, up to 10 times; at full health a shield grows, up to 16% of your health
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the toll fills 16% faster; +12% saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** no broken picture; 6 full petals; adds up to heavy 60, deft 50, bane 30, quick 14.8, again 10, chant 8, vigour 5.8, grace 2, zeal 0.8
- **Talents:** Offence: Long Reach, Great Blow, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Killer's Fervour

The closest call of the three. The Dusk Walker or the Bloodletter as the main set come out within the spread of the measurement in play; this build is the strongest in the fixed test and loses
less health than the Dusk Walker's. Two rites that scored a little higher in the fixed test (Fan of Knives, Steel Chime) were left out: without Shadow Rush real play was almost half as fast.

## The Anchoress

The strongest build of the three. The Hundred Splinters does nearly all of the damage, so everything here makes that Reckoning come sooner or hit harder.

| Slot | Piece | Enchant (tier II) |
|---|---|---|
| Hood | The Glass Martyr | Frostbite |
| Mantle | The Shattered Reliquary | Drawn Lots |
| Gloves | The Glass Martyr | Splinter |
| Girdle | The Glass Martyr | The Hunger |
| Pendant | The Glass Martyr | Prism |
| Seal | The Glass Martyr | Gilded Tithe |
| Charm | The Shattered Reliquary | The First Stone |
| Greaves | The Shattered Reliquary | Stormlink |
| Reliquary | The Glass Martyr | Bone Ward |
| Phylactery | The Glass Martyr | The Deep Well |

- **Altar:** The Lesser Vow, Mantle of the Walled Cell, The Penitent's Reliquary
- **Rites and their Rubrics:** Ember Relic: Might, Swiftness, Echo; Votive Shards: Swiftness, Zeal, Ward; The Hundred Splinters: Might, Swiftness, Echo
- **Passives:** First Blood, Headsman's Eye, Elite Hunter, Warden-Breaker
- **Pets:** Pilgrim Hare, Stone Cherub, and for finding Tithe Cat, Ember Fox
- **Gems:**
  - Bloodstone: +28% damage to a foe with no other foe near it; +40% damage to the last foe that hit you; +2% damage for each minute of a descent, up to 10 minutes; +2% damage for each foe near you, up to 8 foes; 60% of a kill's spare damage hits the nearest foe
  - Tearstone: the first hit a foe takes from a rite deals +100% damage; each kill by a rite charges your reckoning by 0.6%; a perfect dodge charges your reckoning by 8%; above half zeal, rites recharge 12% faster; at full zeal, 30% of the zeal you gain charges your reckoning again
  - Graveglass: at full health a shield grows, up to 16% of your health; kills within 3 s of a hit each give back 12% of what it took; foes you dash through deal 30% less damage for 5 s; after 8 s without a hit, the next hit deals 50% less damage; 30% of the damage of a hit is taken over 4 s instead of at once
  - Amber: +24% move speed while no foe is near; gold, orbs and stones are drawn to you from 120% farther; the toll fills 16% faster; +12% saint experience; chests have a 40% chance to hold one more piece of gear
- **Window:** The Seven Candles; 5 full petals; adds up to ritepower 40, bane 30, fortune 23.3, deft 22.3, quick 15, crit 15, quickdash 10.5
- **Talents:** Offence: Piercing, Great Bolt, The Mark, Blood Frenzy, The Cull. Rites: Cadence. Calling: Needle Glass

The Glass Martyr is the main set in the three best results. The Mother's Psalter in place of the Shattered Reliquary is as good within the spread of the measurement.

## Doing it again

Serve a frozen copy of the repo on another port (the search takes about an hour and a half a class), then for each class:

```sh
HERO=saint HPK=4 PORT=8125 node tools/tests/best.cjs saint.json sets,rites,arms,altar,legs,pas,gems,ench,pets,rubs,tal,call,worth,glass,sets,rites,altar,show
HERO=saint node tools/tests/bestplay.cjs saint.json 200 20 1,2,3
```

Check rites with the pilot before believing the fixed test: it stands still, so it does not see what a rite that moves the Saint is worth.
