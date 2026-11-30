#!/bin/bash
set -e; cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g)
for i in 0 1 2; do (N=6 node render.cjs seg $((i*380)) $(((i+1)*380)) seg/p_$i.mp4 > seg/p_$i.log 2>&1) & done; wait
printf "file '%s'\n" "$PWD/seg/p_0.mp4" "$PWD/seg/p_1.mp4" "$PWD/seg/p_2.mp4" > seg/p.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/p.txt -i master.wav -t 19.0 -c:v copy -c:a aac -b:a 320k -movflags +faststart ../preview/Spotify_spec_PREVIEW_v2_16x9.mp4
echo done
