#!/bin/bash
# Foley for the paper & ink style test (9s). ffmpeg only.
set -e
cd "$(dirname "$0")"
D=9
g(){ ffmpeg -y -loglevel error "$@"; }
# thud: stamp / card landing
g -f lavfi -i "aevalsrc='0.95*sin(2*PI*85*exp(-t*9)*t)*exp(-t*13)':d=0.45:s=44100" thud.wav
# paper slap/slide: filtered noise burst
g -f lavfi -i "anoisesrc=d=0.5:c=white:a=0.6" -af "highpass=f=1800,lowpass=f=9000,afade=t=in:d=0.04,afade=t=out:st=0.1:d=0.4,volume=0.7" paper.wav
# pop tick for text
g -f lavfi -i "aevalsrc='0.6*sin(2*PI*620*t)*exp(-t*40)':d=0.15:s=44100" tick.wav
# rocket whoosh (rising noise)
g -f lavfi -i "anoisesrc=d=1.1:c=pink:a=0.7" -af "highpass=f=200,lowpass=f=4500,afade=t=in:d=0.9,afade=t=out:st=1.0:d=0.1,volume=0.8" whoosh.wav
# explosion
g -f lavfi -i "anoisesrc=d=1.3:c=brown:a=0.9" -af "lowpass=f=260,afade=t=out:st=0.05:d=1.2,volume=2.4,aeval='val(0)+0.6*sin(2*PI*55*exp(-t*2)*t)':c=same" boom.wav
# pen scribble
g -f lavfi -i "anoisesrc=d=0.5:c=white:a=0.5" -af "bandpass=f=3200:w=2500,tremolo=f=18:d=0.9,afade=t=out:st=0.3:d=0.2,volume=0.6" scribble.wav
ins=(); fc=""; i=0
add(){ ins+=(-i "$1.wav"); ms=$(python3 -c "print(int($2*1000))"); fc+="[$i]adelay=$ms|$ms,volume=$3[x$i];"; i=$((i+1)); }
add tick .35 .8; add tick .4 .6; add tick .7 .6; add paper 1.0 .5
add thud 1.42 .7; add thud 1.70 .7; add thud 1.98 .8
for t in 2.6 4.4 6.2; do add whoosh $t .9; done
for t in 3.6 5.4 7.2; do add boom $t 1; done
for t in 4.45 6.25 8.05; do add thud $t 1.1; add paper $t .35; done
add paper 7.7 .8; add scribble 8.5 .9
labels=""; for j in $(seq 0 $((i-1))); do labels+="[x$j]"; done
g "${ins[@]}" -filter_complex "${fc}${labels}amix=inputs=$i:normalize=0,aformat=channel_layouts=stereo,alimiter=limit=0.9,atrim=0:$D" -ac 2 sfx.wav
rm -f thud.wav paper.wav tick.wav whoosh.wav boom.wav scribble.wav
