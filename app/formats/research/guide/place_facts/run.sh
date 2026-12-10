#!/bin/bash
# bash run.sh <X>  — исполнитель пакета X; bash run.sh review — проверяющий
cd "$(dirname "$0")/../../../.."
CODEX="$(ls -t /c/Users/Samuil843/AppData/Local/OpenAI/Codex/bin/*/codex.exe | head -1)"
D=formats/research/guide/place_facts
if [ "$1" = review ]; then
  "$CODEX" exec --skip-git-repo-check -m gpt-6.2-sol -s danger-full-access -C "$(pwd -W)" - < $D/REVIEW.md > $D/out/review.log 2>&1
else
  { cat $D/BRIEF.md; echo; echo "## Твой пакет: $1"; echo "Пакет: \`$D/batch_$1.json\`. Результат: \`$D/out/$1.json\`."; } > $D/out/brief_$1.md
  "$CODEX" exec --skip-git-repo-check -m gpt-6.2-sol -s danger-full-access -C "$(pwd -W)" - < $D/out/brief_$1.md > $D/out/$1.log 2>&1
fi
echo "$1 exit $?"
