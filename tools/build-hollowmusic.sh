#!/usr/bin/env bash
# Round 190: the Hollow Below's music loop (round 191: and its Warden loop), made from the game's own audio (no new pack): the Undercroft's loop slowed
# a fourth and darkened, under a bed of the cathedral choir played backwards. Loops cleanly: its last six seconds are
# folded over its first six, so the end runs straight into the start.
set -euo pipefail
A="$(cd "$(dirname "$0")/.." && pwd)/assets/audio"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
FF="ffmpeg -v error -y"
$FF -i "$A/music_undercroft.mp3" -i "$A/amb_choir.mp3" -filter_complex \
  "[0]asetrate=44100*0.75,aresample=44100,lowpass=f=2600,volume=1.1[m];[1]atrim=0:112,areverse,asetpts=PTS-STARTPTS,asetrate=44100*0.8,aresample=44100,lowpass=f=1800,volume=0.55[c];[m][c]amix=inputs=2:normalize=0:duration=shortest,atrim=0:110,loudnorm=I=-18:TP=-2" \
  -ar 44100 "$T/x.wav"
$FF -ss 104 -t 6 -i "$T/x.wav" -t 6 -i "$T/x.wav" -ss 6 -t 98 -i "$T/x.wav" -filter_complex \
  "[0][1]acrossfade=d=6:c1=tri:c2=tri[xf];[xf][2]concat=n=2:v=0:a=1" -ar 44100 -b:a 112k "$A/music_hollow.mp3"
# The Hollow Below's Warden fight: the Warden battle loop pitched down a tone and darkened, the backwards choir under it.
$FF -i "$A/music_warden.mp3" -i "$A/amb_choir.mp3" -filter_complex \
  "[0]asetrate=44100*0.89,aresample=44100,lowpass=f=3200,volume=1.05[m];[1]atrim=20:160,areverse,asetpts=PTS-STARTPTS,asetrate=44100*0.75,aresample=44100,lowpass=f=1600,volume=0.45[c];[m][c]amix=inputs=2:normalize=0:duration=shortest,atrim=0:130,loudnorm=I=-18:TP=-2" \
  -ar 44100 "$T/w.wav"
$FF -ss 124 -t 6 -i "$T/w.wav" -t 6 -i "$T/w.wav" -ss 6 -t 118 -i "$T/w.wav" -filter_complex \
  "[0][1]acrossfade=d=6:c1=tri:c2=tri[xf];[xf][2]concat=n=2:v=0:a=1" -ar 44100 -b:a 112k "$A/music_warden_hollow.mp3"
echo wrote music_hollow music_warden_hollow
