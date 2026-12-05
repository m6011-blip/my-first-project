#!/bin/bash
# usage: encode.sh <framesdir> <fps_of_frames> <out.mp4> [audio.wav]
set -e
A=(); [ -n "$4" ] && A=(-i "$4" -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1.5" -shortest)
ffmpeg -y -loglevel error -framerate "$2" -i "$1/f_%05d.jpg" "${A[@]}" -r 30 -c:v libx264 -pix_fmt yuv420p -crf "${CRF:-23}" -preset medium -movflags +faststart "$3"
