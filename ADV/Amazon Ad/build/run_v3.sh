#!/bin/bash
# renders v3 in 4K: 3 contiguous segments in parallel per format, concat, mux master audio
set -e; cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g); mkdir -p seg ../final
for FMT in 16x9 9x16; do
  VENV=""; [ "$FMT" = "9x16" ] && VENV=1
  for i in 0 1 2; do
    (VERT=$VENV S2=1 N=8 node render.cjs seg $((i*280)) $(((i+1)*280)) seg/${FMT}_$i.mp4 > seg/${FMT}_$i.log 2>&1) &
  done; wait
  printf "file '%s'\n" "$PWD/seg/${FMT}_0.mp4" "$PWD/seg/${FMT}_1.mp4" "$PWD/seg/${FMT}_2.mp4" > seg/${FMT}.txt
  ffmpeg -v error -y -f concat -safe 0 -i seg/${FMT}.txt -i master.wav -t 14.0 -c:v copy -c:a aac -b:a 320k -movflags +faststart ../final/Amazon_spec_FINAL_v3_${FMT}_4K.mp4
  echo "done $FMT"
done
