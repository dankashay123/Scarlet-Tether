# The sound workshop (round 205)

Every sound effect and every piece of music in the game is made here.

| File | What |
|---|---|
| `kit.py` | The tools: reading a recording (`S`), sounds made from nothing (`thump`, `noise`, `modal`, `struck`, `whoosh`, `crackle`, `choir`, `beast`), filters, rooms, and the finish every sound gets |
| `book.py` | `@snd(name, takes, mix, ...)`: one recipe a sound. `mix` is how loud it is in the game (dB), `send` its share of the place's echo, `pr` its priority when too much plays at once, `far` puts it in the second pack, `cap` its longest length |
| `combat.py`, `voices.py`, `rites.py`, `world.py`, `wardens.py` | The recipes. A recipe is `def _(t, r)`: `t` the take, `r` its own random source, so a build is always the same |
| `players.py` | The orchestra by note: `note('harp', 60)`, `held('cello', 48, 3)`, `chord(...)` |
| `pieces.py` | the other twelve pieces (round 207): Vael and its choir, the strata, the regions, the Wardens |
| `music.py` | `music_fen`, `music_ossuary`, `music_warden_ossuary`, `amb_rain`, `amb_embers` |
| `rites.py`, last block | Round 268: ten sounds for the rites of the older three classes (`RITE_SND` in `index.html`) |
| `smith.py` | Round 232: the Bloodsmith's 22 sounds (`far='smith'`: they go into `smith.pack`, which loads only for that class) |
| `sling.py` | Round 252: the Ossuarist's 30 sounds (`far='sling'`: `sling.pack`, only for that class) |
| `above.py` | Round 273: the House Above's 20 sounds (in `near.pack` and `far.pack`); its music (`house`, `underfloor`, `housewarden`) is in `pieces.py` |
| `build.py` | Builds `assets/audio/core.pack`, `near.pack`, `far.pack`, `skin.pack`, `smith.pack`, `sling.pack` and `sounds.json` |
| `look.py` | Pictures and numbers of any sounds (level, length, clicks at the ends, how much a phone's speaker loses) |

## Building

The libraries are not in the repo. All are CC0. In an empty folder:

```sh
export GIT_LFS_SKIP_SMUDGE=1
git clone --depth 1 https://github.com/lavenderdotpet/CC0-Public-Domain-Sounds cc0-public-domain-sounds
git clone --depth 1 https://github.com/sgossner/VCSL vcsl
git clone --depth 1 https://github.com/sgossner/VSCO-2-CE vsco-2-ce
git clone --depth 1 https://github.com/sfzinstruments/karoryfer.weresax
git clone --depth 1 https://github.com/sfzinstruments/karoryfer.meatbass
git clone --depth 1 https://github.com/sfzinstruments/karoryfer.272-merry-orks
```

Then, with ffmpeg, numpy, scipy and soundfile:

```sh
export SOUND_LIB=/path/to/that/folder BUILD_DIR=/path/for/finished/takes
python tools/sound/build.py               # everything (about half a minute on four cores)
python tools/sound/build.py roar_* tap    # only these, then the packs
python tools/sound/build.py --part=sling  # round 252: the sounds of sling.py and sling.pack alone (or smith); needs only the first library, every other pack stays as it is
python tools/sound/look.py out.png roar_organist thunk
python tools/sound/look.py out.png --part=sling
python tools/sound/music.py fen           # one piece of music
```

## Rules

- A sound that plays often needs three takes or more. The game never plays the same take twice in a row.
- Listen for phones: a low sound needs something between 200 and 2000 Hz to be heard on one. `look.py` shows the loss.
- Do not bake a long echo into a sound: the game adds the echo of the place it is in.
- From the ork choir use only the vowels and grunts, never the spoken lines.
- Pet sounds and the buff chime stay very light, under a menu tap (the owner's wish).
- A piece of music rings on 5 s past its loop. `music.py` prints `LOOP_AT`; copy it to `LOOP_AT` in `index.html` and
  raise the piece's number in `MUSIC_V`.

## Changing a few sounds

`python3 tools/sound/build.py --swap shoot tap 'shot_*'` builds only the named
sounds and puts them into the packs. Every other take stays byte for byte as
it was, so phones keep what they have of the untouched packs.
