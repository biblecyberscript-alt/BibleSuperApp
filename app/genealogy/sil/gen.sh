#!/bin/bash
# gen.sh <prompt.txt> <out.png> <WxH> [ref...] — картинка через Codex $imagegen (задача через stdin: так Codex на этой машине не зависает)
P="$1"; OUT="$2"; SIZE="$3"; shift 3
IMGS=(); for r in "$@"; do IMGS+=(-i "$(cygpath -w "$(realpath "$r")")"); done
START=$(date +%s)
{ printf 'Use the $imagegen image generation tool to generate exactly one image. Attached images are references as described below. Save the final image to the exact path ./%s in the current working directory (overwrite if it exists). Desired image size: %s. Do nothing else: no code, no extra files, no questions.\n\n' "$OUT" "$SIZE"; cat "$P"; } \
 | timeout 1500 /c/Users/Samuil843/AppData/Local/OpenAI/Codex/bin/31fb36cfc4b38f05/codex.exe exec -m gpt-6.2-sol -c model_reasoning_effort="low" -C "$(cygpath -w "$PWD")" -s danger-full-access --skip-git-repo-check "${IMGS[@]}" - > "${OUT%.png}.log" 2>&1
[ -s "$OUT" ] && { echo "$PWD/$OUT"; exit 0; }
NEW=$(find ~/.codex/generated_images -name '*.png' -newermt "@$START" 2>/dev/null | head -1)
[ -n "$NEW" ] && cp "$NEW" "$OUT" && echo "$PWD/$OUT" && exit 0
echo "FAILED, see ${OUT%.png}.log"; exit 2
