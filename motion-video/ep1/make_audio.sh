#!/bin/bash
# Generates audio.wav (40s) for episode 1 with ffmpeg only
set -e
D=40
pad(){ # name start dur f1 f2 f3 f4 f5
  local n=$1 st=$2 du=$3; shift 3
  local ins=() fc="" i=0
  for f in "$@"; do ins+=(-f lavfi -i "sine=f=$f:d=$du"); fc+="[$i]"; i=$((i+1)); done
  ffmpeg -y -loglevel error "${ins[@]}" -filter_complex "${fc}amix=inputs=$i:normalize=0,tremolo=f=0.5:d=0.3,lowpass=f=1600,volume=0.28,afade=t=in:d=0.6,afade=t=out:st=$(echo "$du-0.6"|bc):d=0.6,adelay=$((st*1000))|$((st*1000))" $n.wav
}
pad p1 0 19.4 110 164.81 220 261.63 329.63
pad p2 19 8.4 87.31 130.81 174.61 220 261.63
pad p3 27 13 130.81 196 261.63 329.63 392
# kick every 0.5s, hat on off-beats
ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='0.9*sin(2*PI*(45+90*exp(-mod(t,0.5)*30))*mod(t,0.5))*exp(-mod(t,0.5)*9)':d=$D:s=44100" -af "afade=t=in:d=1.5,afade=t=out:st=38:d=2,volume=0.75" kick.wav
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=$D:c=white:a=0.4" -af "highpass=f=7000,aeval='val(0)*exp(-mod(t+0.25,0.5)*45)':c=same,afade=t=in:st=2:d=2,afade=t=out:st=38:d=2,volume=0.5" hat.wav
# sfx
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=0.7:c=pink:a=0.6" -af "highpass=f=250,lowpass=f=6000,afade=t=in:d=0.35,afade=t=out:st=0.35:d=0.35,volume=0.9" whoosh.wav
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=1.2:c=brown:a=0.9" -af "lowpass=f=220,afade=t=out:st=0.05:d=1.1,volume=2.2,aeval='val(0)+0.6*sin(2*PI*55*exp(-t*2)*t)':c=same" boom.wav
ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='0.8*sin(2*PI*70*exp(-t*5)*t)*exp(-t*6)':d=0.5:s=44100" hit.wav
ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=d=1.6:c=white:a=0.5" -af "bandpass=f=2500:w=3000,afade=t=in:d=1.5,volume=0.8,afade=t=out:st=1.5:d=0.1" riser.wav
for n in 523.25:0 659.25:0.12 783.99:0.24 1046.5:0.36; do f=${n%%:*}; d=${n##*:}; ffmpeg -y -loglevel error -f lavfi -i "sine=f=$f:d=1.2" -af "afade=t=out:st=0.05:d=1.1,volume=0.35,adelay=$(python3 -c "print(int($d*1000))")|$(python3 -c "print(int($d*1000))")" chime_$f.wav; done
ffmpeg -y -loglevel error -i chime_523.25.wav -i chime_659.25.wav -i chime_783.99.wav -i chime_1046.5.wav -filter_complex "amix=inputs=4:normalize=0" chime.wav
mixin=(-i p1.wav -i p2.wav -i p3.wav -i kick.wav -i hat.wav)
fc="" ; idx=5
add(){ file=$1; t=$2; vol=${3:-1}; mixin+=(-i $file); ms=$(python3 -c "print(int($t*1000))"); fc+="[$idx]adelay=$ms|$ms,volume=$vol[x$idx];"; idx=$((idx+1)); }
for t in 3.65 8.65 13.65 18.65 26.65 31.65 36.65; do add whoosh.wav $t 0.8; done
add hit.wav 0.5 1; add hit.wav 1.3 1; add hit.wav 29.1 1.1
for t in 20.8 22.8 24.8; do add boom.wav $t 1; done
add riser.wav 27.5 0.9
add chime.wav 29.1 1
add chime.wav 30.3 0.6
add hit.wav 33.2 0.7; add hit.wav 34.0 0.7
labels=""; for i in $(seq 5 $((idx-1))); do labels+="[x$i]"; done
ffmpeg -y -loglevel error "${mixin[@]}" -filter_complex "${fc}[0][1][2][3][4]${labels}amix=inputs=$idx:normalize=0,aformat=channel_layouts=stereo,alimiter=limit=0.92,atrim=0:$D,afade=t=out:st=38.8:d=1.2[out]" -map "[out]" -ac 2 audio.wav
rm -f p?.wav kick.wav hat.wav whoosh.wav boom.wav hit.wav riser.wav chime*.wav
