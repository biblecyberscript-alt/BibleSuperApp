n=$1; o=/home/user/biblesuperapp/landing/v3
ffmpeg -v error -y -framerate 30 -i /tmp/w/rec/$n/%04d.jpg -vf "scale=600:-2,format=yuv420p" -c:v libx264 -crf 25 -preset slow -movflags +faststart $o/vid/$n.mp4 &
ffmpeg -v error -y -framerate 30 -i /tmp/w/rec/$n/%04d.jpg -vf "scale=600:-2,format=yuv420p" -c:v libvpx-vp9 -crf 35 -b:v 0 -row-mt 1 -cpu-used 3 $o/vid/$n.webm &
wait; /tmp/b3/v/bin/python -c "
from PIL import Image
Image.open('/tmp/w/rec/$n/0000.jpg').resize((600,1300),Image.LANCZOS).save('$o/img/v-$n.webp',quality=82)"
ls -la $o/vid/$n.*
