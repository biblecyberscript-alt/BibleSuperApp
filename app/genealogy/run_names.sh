#!/bin/bash
# run_names.sh c0 c1 ... — параллельные исполнители Codex (gpt-6.2-sol) по частям
CX=/c/Users/Samuil843/AppData/Local/OpenAI/Codex/bin/31fb36cfc4b38f05/codex.exe
cd "$(dirname "$0")"
for c in "$@"; do
  sed "s/{CHUNK}/$c/g" briefs/names.md | timeout 3600 "$CX" exec --skip-git-repo-check -m gpt-6.2-sol -s danger-full-access -C "$(cygpath -w "$PWD")" - > work/logs/$c.log 2>&1 &
done
wait
ls -la work/names
