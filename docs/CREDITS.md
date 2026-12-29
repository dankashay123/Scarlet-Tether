# Credits

Everything below is free to use in commercial games. CC0 needs no credit,
but we give it anyway. Sound effects are built by `tools/sound/`; music and ambience
loops by `tools/build-loops.py` and `tools/build-audio.sh`. All music is written for the game (`tools/sound/`).

## Sound effects (round 205, all CC0 1.0)

Every effect was made again in round 205 by the recipes in `tools/sound/` (see its README): layers of the recordings
below, and sounds made from nothing (thumps, struck metal, stone and glass, fire, wind, voices). None of the older
effects are left.

| Library | Author | Used for |
|---|---|---|
| [CC0 Public Domain Sounds](https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds), a collection of CC0 packs. The ones used: | collected by lavenderdotpet | |
| 100 CC0 SFX, 100 CC0 SFX 2, 100 CC0 wood and metal SFX, 25 bang, 25 mud, 40 water and slime, 75 breaking and falling, 80 RPG, 80 creature SFX (two sets), 30 loops | rubberduck | blows, wood, stone, glass, mud, blood, water, chains, creatures, rain |
| Impact Sounds, RPG Audio, Interface Sounds, Casino Audio (round 252) | Kenney | impacts, footsteps, cloth, coins, books, doors, menus, dice |
| Kitchen Knives, Organic Wooshes, Books and Paper, Fans and Drones, Smol Mechanisms, Retail Therapy, Pill Bottles (round 252) | bb | blades, wind, pages, drones, latches, a rattle |
| [VCSL](https://github.com/sgossner/VCSL) (Versilian Community Sample Library) | Versilian Studios and contributors | bells, chimes, organ, gongs, drums, bowed psaltery, wine glasses |
| [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | Versilian Studios | strings, brass, harp, marimba, xylophone, timpani, drums |
| [Weresax](https://github.com/sfzinstruments/karoryfer.weresax), [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass), [272 Merry Orks](https://github.com/sfzinstruments/karoryfer.272-merry-orks) | Karoryfer Samples | Warden voices, bowed bass, throats |

## Music (rounds 205 and 207, all written for the game)

`tools/sound/music.py` (the Sallow Fen, the Ossuary Spire and its Wardens) and `tools/sound/pieces.py` (Vael and its choir, the
Undercroft, the Vigil, the Drowned Nave, the Hollow Moor, the Ashfields, the Saltreach, the Undercroft's and the Nave's
Wardens, the Hollow Below and its Wardens, the Red Orchard and its Wardens). They are played on the instruments listed above by `tools/sound/players.py`; the
choir is synthesised there. `music.py` also makes the rain (`amb_rain`) and the embers (`amb_embers`).
Until round 206 most of the music came from CC0 tracks on OpenGameArt (christislord, HaelDB, CleytonKauffman, Juhani Junkala,
eldritch-grim, yd, spring-spring); none of them is in the game now.

## Ambience: OpenGameArt.org, CC0 1.0

| Track | Author | Used for |
|---|---|---|
| [Mild wind background noise](https://opengameart.org/content/mild-wind-background-noise) | bashar3a | town wind |
| [Crickets ambient noise (loopable)](https://opengameart.org/content/crickets-ambient-noise-loopable) | wolfgang | town night crickets |

Freesound, Sonniss, Pixabay, Mixkit, itch.io and OpenGameArt ask automated tools to stay away (or refuse them), so
round 205 took its recordings from GitHub only. A pack downloaded by hand can still be added: give it a line in `DIRS` in `tools/sound/kit.py`.

## Fonts: Grenze and Grenze Gotisch, SIL Open Font License 1.1

- [Grenze](https://github.com/Omnibus-Type/Grenze) (SemiBold and Bold, all text) and [Grenze Gotisch](https://github.com/Omnibus-Type/Grenze-Gotisch) (SemiBold, titles) by Omnibus-Type, latin subset, via the `@fontsource/grenze` and `@fontsource/grenze-gotisch` packages. `tools/build-font.py` swaps in the fonts' own even digits. Shipped as `assets/fonts/grenze.woff2`, `grenze-bold.woff2` and `grenze-title.woff2`; the licence is in `assets/fonts/OFL-Grenze.txt`. All text since round 201.
- Rounds 66 to 200: [Saira](https://github.com/Omnibus-Type/Saira) Semi Condensed by Omnibus-Type (SIL OFL 1.1).
- Rounds 29 to 65: [Barlow](https://github.com/jpt/barlow) Semi Condensed SemiBold (SIL OFL 1.1) as `assets/fonts/ui.ttf`.
- Before round 29: [Kenney Fonts](https://kenney.nl/assets/kenney-fonts) "Kenney High" (CC0 1.0) as a bitmap font. The glyph tables (`GLYPHS`, `FONT`) are still in `index.html` but unused.

## Reference

- Otherworld Legends (ChillyRoom) was studied as a style reference only. None of its art or audio is in this repo.

## Region ambience (round 174, all CC0)

| Source | Author | Used for |
|---|---|---|
| [wind1](https://opengameart.org/content/wind1) | lukerustltd | wind over the moor and the Ashfields (`amb_wind`) |
| [Swamp Environment Audio](https://opengameart.org/content/swamp-environment-audio) | lokif | the Sallow Fen's ambience (`amb_swamp`) |
| [Beach Ocean Waves](https://opengameart.org/content/beach-ocean-waves) | qubodup (from jasinski's recording) | the Saltreach's surf (`amb_waves`) |

## The Warden's room (round 195, made here)

`tools/build-room.py` synthesises the low hum near a Warden's room (`amb_hum`), with no sample pack.
