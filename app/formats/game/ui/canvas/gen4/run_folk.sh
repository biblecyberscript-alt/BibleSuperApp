#!/bin/bash
# run.sh <key> — генерирует портрет <key>.png через десктопный Codex ($imagegen). Задача через stdin, без подкладывания чужих картинок.
cd "$(dirname "$0")"
K="$1"
CODEX=$(ls -t /c/Users/Samuil843/AppData/Local/OpenAI/Codex/bin/*/codex.exe | head -1)
REFS=(-i "$(cygpath -w "$PWD/ref_av4.png")" -i "$(cygpath -w "$PWD/ref_av5.png")" -i "$(cygpath -w "$PWD/ref_av3.png")" -i "$(cygpath -w "$PWD/ref_av6.png")")
rm -f "$K.png"
{ printf 'Use the $imagegen image generation tool to generate exactly one image. The four attached images are style references (same series of game character cards). Save the final image to the exact path ./%s.png in the current working directory. Do nothing else: no code, no extra files, no questions.\n\n' "$K"; cat STYLE.txt; echo; cat "$K.txt"; } \
 | timeout 1800 "$CODEX" exec -m gpt-6.2-sol -c model_reasoning_effort="low" -C "$(cygpath -w "$PWD")" -s danger-full-access --skip-git-repo-check "${REFS[@]}" - > "$K.log" 2>&1
[ -s "$K.png" ] && echo "OK $K" || echo "FAILED $K (see $K.log)"
