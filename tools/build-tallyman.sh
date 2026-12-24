#!/usr/bin/env bash
# Round 200: the Tallyman's voice, made from the game's own sounds (no new pack):
#   roar_tallyman  four strokes scratched into wood and one across them, then a low voice under a chain
#   fall_tallyman  the Ossuarch's fall slowed, with coins running out over stone
set -euo pipefail
A="$(cd "$(dirname "$0")/.." && pwd)/assets/audio"
FF="ffmpeg -v error -y"
$FF -i "$A/scrape.mp3" -i "$A/scrape.mp3" -i "$A/scrape.mp3" -i "$A/scrape.mp3" -i "$A/stab.mp3" -i "$A/roar_ashWidow.mp3" -i "$A/chain.mp3" -filter_complex \
  "[0]asetrate=44100*1.5,aresample=44100,atrim=0:0.4,volume=2.2[a];[1]asetrate=44100*1.42,aresample=44100,atrim=0:0.4,adelay=380|380,volume=2.2[b];[2]asetrate=44100*1.36,aresample=44100,atrim=0:0.4,adelay=760|760,volume=2.2[c];[3]asetrate=44100*1.3,aresample=44100,atrim=0:0.4,adelay=1140|1140,volume=2.4[d];[4]asetrate=44100*0.55,aresample=44100,adelay=1560|1560,volume=1.6[e];[5]asetrate=44100*0.62,aresample=44100,adelay=1750|1750,volume=1.2[f];[6]asetrate=44100*0.7,aresample=44100,adelay=1700|1700,volume=0.7[g];[a][b][c][d][e][f][g]amix=inputs=7:normalize=0,afade=out:st=4:d=0.8,loudnorm=I=-16:TP=-1.5" \
  -t 4.8 -ar 44100 -b:a 96k "$A/roar_tallyman.mp3"
$FF -i "$A/fall_ossuarch.mp3" -i "$A/clatter.mp3" -i "$A/gold.mp3" -i "$A/gold.mp3" -filter_complex \
  "[0]asetrate=44100*0.7,aresample=44100[f];[1]asetrate=44100*1.2,aresample=44100,adelay=900|900,volume=1.1[b];[2]asetrate=44100*0.8,aresample=44100,adelay=1000|1000,volume=0.9[c];[3]asetrate=44100*0.65,aresample=44100,adelay=1500|1500,volume=0.8[d];[f][b][c][d]amix=inputs=4:normalize=0,afade=out:st=3.8:d=0.8,loudnorm=I=-17:TP=-1.5" \
  -t 4.6 -ar 44100 -b:a 96k "$A/fall_tallyman.mp3"
echo wrote roar_tallyman fall_tallyman
