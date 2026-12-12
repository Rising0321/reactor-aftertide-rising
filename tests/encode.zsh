#!/bin/zsh
set -e
cd "${0:A:h:h}"
if [[ -z "$FFMPEG" && -f .work/ffpath ]]; then
  FFMPEG="$(cat .work/ffpath)"
fi
"${FFMPEG:-ffmpeg}" -nostdin -hide_banner -loglevel warning -stats -y -framerate 60 -i .work/frames/%05d.jpg -f s16le -ar 48000 -ac 2 -i .work/frames/sound.pcm -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fade=t=in:d=0.55,fade=t=out:st=34.55:d=1.4' -af 'volume=7dB,afade=t=in:d=0.72,afade=t=out:st=33.5:d=2.45' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 17 -maxrate 28M -bufsize 52M -pix_fmt yuv420p -c:a aac -b:a 224k -movflags +faststart -metadata title='AFTERTIDE • First Light' 'AFTERTIDE-Demo.mp4' > .work/encode.log 2>&1
