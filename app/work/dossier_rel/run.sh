#!/bin/bash
# bash work/dossier_rel/run.sh p0 p1 ... | stature
CX=$(ls /c/Users/Samuil843/AppData/Local/OpenAI/Codex/bin/*/codex.exe | head -1)
cd "$(dirname "$0")"
for c in "$@"; do
  B=brief_$c.md; [ -f $B ] || B=brief.md
  sed "s/{CHUNK}/$c/g" $B | timeout 3600 "$CX" exec --skip-git-repo-check -m gpt-6.2-sol -s danger-full-access -C "$(cygpath -w "$PWD")" - > logs/$c.log 2>&1 &
done
wait; ls -la out
