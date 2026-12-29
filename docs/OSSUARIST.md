# The Ossuarist: the design, built in build 252

The fifth class. The owner's own document is `OSSUARIST_SPEC.md` (there called "the Ossuary"). This file holds how it was fitted to the game: names,
ids, sets, pieces, pictures and sounds, and what had to change.

## Names, and why some changed

| The document | In the game | Why |
|---|---|---|
| The Ossuary | THE OSSUARIST (id `sling`) | Stratum III is the Ossuary Spire and its Warden the Ossuarch; a person needs a person's name |
| Vigil-Motes | HOOD-LIGHTS | The Bleeding Vigil is a mode; the document's own "hood-lights" says what they are |
| Splinter-Mark | SLIVERS | "Splinter" is a Wound, "marks" are the player's own ALWAYS and NEVER |
| Ossuary Pillar | STAKE | "Pillars" is a Reckoning of the Saint's |
| Tithe | TITHE | kept |
| Reliquary Sling | THE SLING | "reliquary" is the Anchoress's |

## The person

A keeper of the Choir's charnel vaults. For years they boiled the bones of pilgrims clean, wrote each one in a ledger and locked the little lights from
under the hoods in a gilded box. This year the Choir drew their own name. They took the box along.

Tall and thin, a little bent under the box. A long split coat of cold sea-grey (`teal` ramp: this class's cloth, `clothOf`), a short shoulder cape of the
same, a deep pointed hood with a fringe of small finger-bones hanging over its opening; behind the fringe only darkness and one glowing shape in amber
(their own shape, not two dots, see `faces.mjs`). A wide leather strap across the chest holds a gilded casket shaped like a small house (gabled lid, one
pane of glass with amber light behind it) on the back; its top shows over the far shoulder. Lead seals and strips of parchment hang from the belt on red
thread. Bare bone-white wrappings round both forearms. A braided sling (two cords, a leather pouch) in the front hand, always visible. No halo of their own:
the hood-lights circle behind the hood (drawn by the game).

## Numbers of the class

One metre of the document is 20 px. Base damage as for all classes; a share in percent is of the base throw.

- **Throw:** by itself at the nearest foe in 170 px (the one ahead of you first), every 0.7 s. The bone hits, then bounces to 3 more foes within 84 px (round 253; 140, 0.83, 2 and 70 before).
  With nobody to bounce to it jumps up and falls on the same foe for less. Each bounce left over past two makes that fall 25% harder. The last hit lays 1 SLIVER.
- **Slivers:** up to 5 on a foe for 5 s, each +3% damage from everything you do.
- **Hood-lights:** up to 6. A foe that dies with a sliver leaves one (elites always, others 35%, at the latest every 4th). A last bounce on a foe with
  full slivers knocks one loose (every 2 s a foe). They stay 12 s, then go out one by one. A Slot 2 rite makes each held light shoot once (15%).
- **Tithe:** 0 to 100, in place of Zeal; 100 is a Reckoning. From rites (5), bounces off foes with slivers and off stakes (0.8 each, 6.4 a throw at most) and
  hood-lights (4). Every 25 gives 10% damage, as Zeal steps do for the others (not in the
  document). It begins to fall 7 s after the last thing you did.
- **Stakes:** of bone, 6 s, three at a time. Bones bounce off them, fly on faster and may hit the same foe again.

## Sets and rites (set key, then rite ids)

| Set (key) | Pieces | Plays | Slot 1 | Slot 2 | Reckoning |
|---|---|---|---|---|---|
| THE KEEPER'S COAT (`vaultcoat`, starter) | VAULT-KEEPER'S | a bit of everything | RELIC SWAP `boxswap` | THE CARVED JAWBONE `jawbone` | THE BROKEN SEAL `brokenseal` |
| THE STAKED GROUND (`stakes`) | STAKE-DRIVER'S | stakes and bounces | PALLBEARER'S VAULT `vault` | THE INSCRIBED LEAD `leadshot` | THE FOUR POSTS `fourposts` |
| THE STOLEN LIGHTS (`lights`) | LAMP-ROBBER'S | hood-lights and glass | THREE LEAD SEALS `seals` | STAINED LIGHT `glassfan` | CATHEDRAL FALL `glassfall` |
| THE CHARNEL WALL (`bonewall`) | CHARNEL | walls and holding ground | MARROW PALISADE `palisade` | SKULL OF THE MARTYR `skullburst` | THE GREAT RIBCAGE `ribdome` |
| THE RESTLESS BONES (`rattle`) | BONE-DANCER'S | never standing still | RATTLEBONE SPURS `spurs` | THE OPEN BOX `vents` | THE COLLECTION `collection` |
| THE LOADED HAND (`dice`) | GAMBLER'S | chance and splitting bones | KICK THE DUST `bonedust` | THE SINEW KNOT `bolas` | DEAD MAN'S ODDS `deadodds` |
| THE RED SOWING (`sowing`, only in the Red Orchard) | SOWER'S | seeds that grow | | THE RED SEED `redseed` (orchard rite) | |

What else was changed from the document: stakes slow foes near them but do not block their way and cannot be worn down by blows (in our crowds a footprint in
the way holds up foes and the pilot alike); a bounce off a stake does not use up one of the bone's bounces (6 at most a bone); at most 36 bones fly at once, beyond
that the ones in the air hit harder; the full sets' numbers were set by play against the other four classes, not taken from the document.

Colours of the sets (cloth, metal, light): vaultcoat undyed linen and tin; stakes pine-dark coat, bone plates, iron nails; lights midnight violet-black with
stained-glass amber and rose panes sewn in, bright gold; bonewall ash-grey plates of rib and shoulder blade over dark cloth; rattle short tattered sand cloth,
strings of finger-bones on red thread, bare feet wrapped; dice faded crimson-brown gambler's coat, brass buttons, bone dice on cords; sowing bark-brown with red
leaves, a seed bag in place of lead seals.

## Pieces

Arms (the sling and its pouch, the bow and quiver slots): vaultcoat THE KEEPER'S SLING, THE KEEPER'S POUCH; stakes THE STAKE-CORD, THE POUCH OF NAILS; lights
THE LAMP-CORD, THE GLAZIER'S POUCH; bonewall THE RIB-SLING, THE CHARNEL SACK; rattle THE DANCING CORD, THE RATTLE; dice THE CHEAT'S SLING, THE DICE POUCH;
sowing THE GREEN WITHY, THE SEED BAG.

Hallowed (order as in `LEGENDS`; all `hero: 'sling'`): `lamplitHood` hood THE LAMPLIT HOOD; `cryptMantle` mantle MANTLE OF THE CRYPT; `robberHands` gloves THE
KNUCKLE-ROBBER'S HANDS; `ledgerBelt` girdle THE LEDGER BELT; `pallBoots` greaves BOOTS OF THE PALLBEARER; `knuckleBeads` rosary BEADS OF KNUCKLEBONE; `leadSeal`
seal THE HEAVY SEAL; `firstBone` relic THE FIRST BONE; `longSling` bow THE LONG SLING; `tallyPouch` quiver THE TALLYMAN'S POUCH (Tallyman only); `sowerSash`
girdle THE SOWER'S SASH (orchard only).

Enchants: `marrowwax` MARROW WAX (ingredients BOILED MARROW, BLACK WAX, A CUT THREAD), `bonechoir` BONE CHOIR (A SINGING BONE, SPLIT KNUCKLES, A HYMN SCRAP).
Pets: `cryptspider` CRYPT SPIDER (sainted, power), `jackdaw` JACKDAW (rare, power, flies).

Passives, 24 of its own, in four families of six (ids in this order, icons too):
- THE BOUNCE: `ivory` POLISHED IVORY, `hurry` GATHERING SPEED, `seekers` WIDE SEEKERS, `carom` OFF THE WALL, `forked` FORKED KNUCKLE, `leadcore` LEAD CORE
- HOOD-LIGHTS: `crowdhalo` CROWDED HALO, `pinpricks` SEARING LIGHTS, `sparkloose` SHAKEN LOOSE, `lightward` LIGHT THAT SHIELDS, `brighthood` BRIGHT HOOD, `warmlight` WARM LIGHT
- STAKES: `twinstakes` TWIN STAKES, `resonant` RESONANT MARROW, `brittle` BRITTLE BONES, `tether` GRAVE TETHER, `holdground` HOLD THE GROUND, `taxman` TAX COLLECTOR
- LUCK AND SPEED: `fracture` HAIRLINE FRACTURE, `luckythrow` LUCKY THROW, `footpad` FLEET FOOTED, `quicksling` QUICK SLING, `loadeddice` LOADED DICE, `finalcount` THE FINAL COUNT

Wounds (pictures in `wounds.mjs`): `kBounce` ONE MORE BOUNCE, `kSliver` DEEP SLIVERS, `kLamp` ANOTHER LAMP, `kPlate` THE COLLECTION PLATE, `kStake` OLD OAK AND BONE,
`kThrough` BONES UNDERFOOT, `kHandful` A HANDFUL; mythic `xKnuckle` THE LAST KNUCKLE, `xLantern` THE HOUSE OF LIGHTS; one for each rite: `rite<Id>` (`riteVault`,
`riteSeals`, `ritePalisade`, `riteBoxswap`, `riteBonedust`, `riteSpurs`, `riteLeadshot`, `riteGlassfan`, `riteSkullburst`, `riteJawbone`, `riteBolas`, `riteVents`,
`riteRibdome`, `riteGlassfall`, `riteFourposts`, `riteBrokenseal`, `riteDeadodds`, `riteCollection`, `riteRedseed`).

The Calling's plain nodes: `c_lwrist` LOOSE WRIST, `c_lweight` GOOD WEIGHT, `c_lgrave` GRAVE AIR, `c_lnames` LITANY OF NAMES; legendary ends: `c_lbounce` ONE
BOUNCE MORE, `c_lsliver` BARBED SLIVERS, `c_ltithe` A FULL PLATE, `c_llight` TWICE STOLEN.

**Round 253** (the class was the weakest at the top): `c_lbounce` gives three bounces more, 40% farther and harder; `c_lsliver` 8% a sliver; `c_ltithe` 25% more Tithe and 40% more damage while the Reckoning runs;
`c_llight` hood-lights 60% harder, and foes with slivers take half as much again. The Great Ribcage closes round the next pack once all in it are dead. The numbers of the sets are in `docs/SETS.md`, round 253.

**Round 254:** Relic Swap's box hits all within 66 px once a second, leaves slivers and bursts at both ends of a swap (`SLING.box`); Dead Man's Odds splits a bone 40% of the time; the Red Seed's extra bones do a quarter to a Warden or an elite (they had tripled the damage to a lone foe).

## Pictures the game asks for

**Sheets `sling`, `sling_<skin>`** (one a set skin and premium skin, as for the other classes). Animations: `idle` 8, `run` 8, `dash` 8, `hit` 6, `die` 10 (the shared
helpers in `base.mjs`), `cast` 4 (as the Anchoress's), and its own:
- `throw` 8: the sling whirled once beside the head (0 to 3), let go on frame 4 with the whole body behind it (cords streaming ahead), 5 to 7 back. One hand.
- `whirl` 8, a loop: walking stance, the sling a blur over the head.
- `vault` 6: a backflip: crouch, off the ground curled, upside down, coming round, landing low, up.
- `slide` 4: a low slide on one leg, coat behind, the free hand throwing dust backwards; frame 3 rises.
- `raise` 4: a pane of stained glass held up over the head (0 lifting it, 1 and 2 held, 3 lowering).
- `unlatch` 4: turned a little, one hand on the box's lid, the lid open and amber light pouring out (0 reach, 1 and 2 open, 3 shut).

**Sheet `slingfx`** (world pixels, anchors `ax`/`ay` in the middle for what flies, at the foot for what stands):
`knuckle` 8 turning, about 10 px, plus `knuckle_<set>` and `knuckle_<premium>` in that look · `great` 8 the same twice as big, bound in lead · `lead` 8 the inscribed
lead ball, 14 px · `shard` 16 headings, a bone splinter 13 px · `stake` 8: 0 to 2 driven up out of the floor, 3 and 4 standing (4: struck, bright), 5 to 7 breaking; about
18 x 44 · `post` 3 a gilded cathedral post, about 26 x 88 (whole, struck, breaking) · `seal` 4 a lead seal on the floor like a flat trap (armed, armed with a glint, snapping
shut, spent), about 28 x 16 · `wall` 15: three pieces of a wall of long bones, ribs and shoulder blades, each 20 x 36, frame = piece * 5 + (0 to 2 rising, 3 standing, 4 breaking) ·
`box` 4 the casket standing on the floor, its light swelling, 26 x 32 · `boxfly` 8 the casket turning in the air · `jaw` 8 turning: a rune-cut crescent of bone wound with gold wire,
30 px, no teeth · `skull` 8 turning: a broken dome with letters cut into it, 16 px (`skullAt` rules) · `bola` 8 turning: three bone weights on cords, 32 px · `glass` 2 a leaded
pane, 22 x 26 · `floorglass` 2 the great round window lying on the floor, 340 x 212 (whole, cracked): twelve petals, lead lines, amber, rose, violet, teal; its middle is a
flower of small panes, not a round hub (it must not read as an eye) · `rib` 20 giant ribs that arch inward, about 40 x 84, frame = lean (0 far left to 4 far right) * 4 + grown (0 to 3) ·
`die` 6 a bone die tumbling, 13 px · `face` 6 the die lying with 1 to 6 up, 15 px · `coin` 6 a turning gold coin · `seed` 4 a red pip · `tree` 7 a small tree of bone with red leaves
(0 to 2 growing, 3 and 4 standing, 5 and 6 breaking), about 44 x 58 · `sliver` 8: 1 to 8 bone slivers stuck in a foe, 16 x 14, on a clear ground.

**Icons** follow the Bloodsmith's in every list: rites (19), passives (24), Calling nodes (4 plain, 4 legendary ends), set pieces and arms for `vaultcoat`, `stakes`, `lights`,
`bonewall`, `rattle`, `dice`, `sowing`, Hallowed pieces (11, at the END of `LEGENDS`), the two mythic Wounds, Wounds (and the `_l` copy of the Wounds that show a weapon),
two enchants' ingredients (at the END), two pets, the bust `portrait_l` and `portrait_l_<premium>`, the thirsty `fed_sling`, the hall of Those Before You's robe.
The loot sheet's row of slings and pouches is `sarms`, laid out like `barms`.

## Sounds (pack `sling`)

`slinghum` the sling whirled · `slingthrow` let go · `boneclick` a bone hits and leaves again (the most frequent sound: short, dry, light, five takes that rise a little) ·
`bonehit` the last hit, heavier · `stakein` a stake driven into stone · `stakering` a bone off a stake · `stakebreak` · `lightup` a hood-light caught, small and warm · `lightshot` a
light let fly · `sealsnap` lead jaws · `wallup` bones pushed up into a wall · `boxland` · `boxswap` two places changed, a bell and bones · `dustkick` · `spurs` the ring of bones starting ·
`leadthrow` · `leadbank` the ball striking, lead and stone · `glassbeam` light through glass · `skullthump` the burst · `jawspin` · `bolaswrap` · `ventsopen` the box unlatched, a rattle ·
`ribsup` great ribs out of the floor · `windowfall` a great window breaking upward · `postfall` a post landing · `sealbroken` the great beam, a crowd of small voices · `dicethrow` bone dice on
stone · `luckycoin` a coin flicked and ringing · `collectbell` a small altar bell and many lights · `seedgrow` wood growing · premium skins: the throw takes `shot_<id>` and `land_<id>`.
