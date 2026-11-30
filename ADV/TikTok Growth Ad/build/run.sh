#!/bin/bash
set -e; cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); mkdir -p seg ../preview
OUT=${1:-../preview/TikTok_Growth_Ad_v1_1080x1920.mp4}
for i in 0 1 2; do (N=${N:-6} node render.cjs seg $((i*250)) $(((i+1)*250)) seg/t_$i.mp4 > seg/t_$i.log 2>&1) & done; wait
printf "file '%s'\n" "$PWD/seg/t_0.mp4" "$PWD/seg/t_1.mp4" "$PWD/seg/t_2.mp4" > seg/t.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/t.txt -i master.wav -t 25.0 -c:v copy -c:a aac -b:a 256k -movflags +faststart "$OUT"
echo done
