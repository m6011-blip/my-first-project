#!/bin/bash
set -e; cd "$(dirname "$0")"; mkdir -p ../preview
ffmpeg -v error -y -framerate 60 -i frames/f_%05d.jpg -i master.wav -t 14.0 \
 -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -r 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" \
 -c:a aac -b:a 320k -movflags +faststart ../preview/Amazon_spec_PREVIEW_v2_16x9.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 ../preview/Amazon_spec_PREVIEW_v2_16x9.mp4
