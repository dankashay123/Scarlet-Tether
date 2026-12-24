# Credits

Everything below is free to use in commercial games. CC0 needs no credit,
but we give it anyway. Sound effects are built by `tools/sound/`; music and ambience
loops by `tools/build-loops.py`, `tools/build-audio.sh` and `tools/sound/music.py`.

## Sound effects (round 205, all CC0 1.0)

Every effect was made again in round 205 by the recipes in `tools/sound/` (see its README): layers of the recordings
below, and sounds made from nothing (thumps, struck metal, stone and glass, fire, wind, voices). None of the older
effects are left.

| Library | Author | Used for |
|---|---|---|
| [CC0 Public Domain Sounds](https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds), a collection of CC0 packs. The ones used: | collected by lavenderdotpet | |
| 100 CC0 SFX, 100 CC0 SFX 2, 100 CC0 wood and metal SFX, 25 bang, 25 mud, 40 water and slime, 75 breaking and falling, 80 RPG, 80 creature SFX (two sets), 30 loops | rubberduck | blows, wood, stone, glass, mud, blood, water, chains, creatures, rain |
| Impact Sounds, RPG Audio, Interface Sounds | Kenney | impacts, footsteps, cloth, coins, books, doors, menus |
| Kitchen Knives, Organic Wooshes, Books and Paper, Fans and Drones, Smol Mechanisms, Retail Therapy | bb | blades, wind, pages, drones, latches |
| [VCSL](https://github.com/sgossner/VCSL) (Versilian Community Sample Library) | Versilian Studios and contributors | bells, chimes, organ, gongs, drums, bowed psaltery, wine glasses |
| [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | Versilian Studios | strings, brass, harp, marimba, xylophone, timpani, drums |
| [Weresax](https://github.com/sfzinstruments/karoryfer.weresax), [Meatbass](https://github.com/sfzinstruments/karoryfer.meatbass), [272 Merry Orks](https://github.com/sfzinstruments/karoryfer.272-merry-orks) | Karoryfer Samples | Warden voices, bowed bass, throats |

The three pieces written for the game are played on the same instruments by `tools/sound/music.py`: the Sallow Fen
(`music_fen`), the Ossuary Spire (`music_ossuary`) and its Wardens (`music_warden_ossuary`). It also makes the rain
(`amb_rain`) and the embers (`amb_embers`).

## Music and ambience: OpenGameArt.org, CC0 1.0

| Track | Author | Used for |
|---|---|---|
| [Chant Instrumental](https://opengameart.org/content/chant-instrumental) | christislord | Vael's music |
| [Chant](https://opengameart.org/content/chant) (Gregorian chant) | christislord | the sung chant near the cathedral doors, in step with Vael's music |
| [Evil Temple Ambiance Loop](https://opengameart.org/content/evil-temple-ambiance-loop) | HaelDB (CC0 of its CC0/OGA-BY dual licence) | the Undercroft (Stratum I) |
| [Underwater Theme II](https://opengameart.org/content/underwater-theme-ii) | CleytonKauffman | the Drowned Nave (Stratum II) |
| [Boss Battle Music](https://opengameart.org/content/boss-battle-music) (Epic Boss Battle, seamless loop) | Juhani Junkala (subspaceaudio) | a Warden's battle in the Undercroft and the Vigil |
| [Epic Version: Toccata and Fugue](https://opengameart.org/content/epic-version-toccata-and-fugue) (after J. S. Bach) | eldritch-grim | a Warden's battle in the Drowned Nave |
| [Dungeon Ambience](https://opengameart.org/content/dungeon-ambience) | yd | the Bleeding Vigil |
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

## Region music and ambience (round 174, all CC0)

| Source | Author | Used for |
|---|---|---|
| [Birds and Wind / Birds, Wind and Synth](https://opengameart.org/content/birds-and-wind-ambient-birds-wind-and-synth) | spring-spring | the Hollow Moor's music (`music_moor`), the Saltreach's music (`music_salt`) |
| [wind1](https://opengameart.org/content/wind1) | lukerustltd | wind over the moor and the Ashfields (`amb_wind`) |
| [Swamp Environment Audio](https://opengameart.org/content/swamp-environment-audio) | lokif | the Sallow Fen's ambience (`amb_swamp`) |
| [Ruined City Theme](https://opengameart.org/content/ruined-city-theme) | cleytonkauffman | the Ashfields' music (`music_ash`) |
| [Beach Ocean Waves](https://opengameart.org/content/beach-ocean-waves) | qubodup (from jasinski's recording) | the Saltreach's surf (`amb_waves`) |

## The Warden's room (round 195, made here)

`tools/build-room.py` synthesises the low hum near a Warden's room (`amb_hum`), with no sample pack.

## The Hollow Below's music (round 190, made here)

`tools/build-hollowmusic.sh` makes `music_hollow` (and, since round 191, the Warden loop `music_warden_hollow` from the Warden battle loop) from the game's own audio, with no new pack: the Undercroft's loop
slowed and darkened under the cathedral choir played backwards, folded so it loops cleanly.
