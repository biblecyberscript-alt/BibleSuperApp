V=/home/user/biblesuperapp/landing/v3/vid
n=$1; shift
ffmpeg -v error -y -framerate 30 -i /tmp/w/rec/$n/%04d.jpg "$@" -vf "scale=720:1558:flags=lanczos,format=yuv420p" -an -c:v libx264 -crf 27 -preset slow -profile:v high -g 30 -movflags +faststart $V/$n.mp4
ffmpeg -v error -y -framerate 30 -i /tmp/w/rec/$n/%04d.jpg "$@" -vf "scale=720:1558:flags=lanczos,format=yuv420p" -an -c:v libvpx-vp9 -crf 36 -b:v 0 -g 60 -row-mt 1 -cpu-used 3 $V/$n.webm
