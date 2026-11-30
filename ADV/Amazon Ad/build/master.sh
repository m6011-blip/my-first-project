#!/bin/bash
# iterate gain so that after the true-peak-safe limiter the programme lands on -14 LUFS
set -e; cd "$(dirname "$0")"
G=6.5
for i in 1 2 3 4; do
  ffmpeg -v error -y -i mix_raw.wav -af "volume=${G}dB,alimiter=limit=0.84:attack=5:release=120:level=disabled" -ar 48000 master.wav
  R=$(ffmpeg -hide_banner -nostats -i master.wav -af ebur128=peak=true -f null - 2>&1 | tr '\n' ' ')
  I=$(echo "$R" | grep -o 'I: *-\?[0-9.]* LUFS' | tail -1 | grep -o '\-\?[0-9.]*' | head -1)
  TP=$(echo "$R" | grep -o 'Peak: *-\?[0-9.]* dBFS' | tail -1 | grep -o '\-\?[0-9.]*' | head -1)
  echo "iter $i gain=${G} dB -> I=${I} LUFS  TP=${TP} dBFS"
  G=$(python3 -c "print(round($G+(-14-($I)),2))")
done
