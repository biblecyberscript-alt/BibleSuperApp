cd /tmp/b3
while pgrep -f runseq.sh >/dev/null; do sleep 3; done
T=/tmp/b3/tex
IMGS=$T/comic.png,$T/design.png,$T/art.png,$T/code.png,$T/mapw.png v/bin/python table.py E m st/E.png
MODE=book v/bin/python table.py C m st/Cb.png
MODE=phone v/bin/python table.py C m st/Cp.png
v/bin/python table.py D m st/D.png
