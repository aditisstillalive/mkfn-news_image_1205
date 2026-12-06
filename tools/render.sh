#!/usr/bin/env bash
# render.sh — render page/ to entry.png (1024×1024) through the local judge-check, which fails on any console error,
# page error, failed load or external request; save a 300 px preview (the judge's legibility size); run the audit;
# then run main.ts the way the grader does.
# usage: tools/render.sh [shots-dir]
set -euo pipefail
cd "$(dirname "$0")/.."
shots=${1:-out/shots}
rm -rf "$shots"; mkdir -p "$shots"
node ~/.makefun/judge-check.mjs page / --shots "$shots" --size 1024x1024 --wait 800
python3 -I - "$shots" <<'PY'
import sys, glob, os
from PIL import Image
shots = sys.argv[1]
src = max(glob.glob(shots + '/*.png'), key=os.path.getmtime)
im = Image.open(src).convert('RGB')
assert im.size == (1024, 1024), im.size
im.save('entry.png', optimize=True)
print('entry.png', im.size, os.path.getsize('entry.png'), 'bytes')
im.resize((300, 300), Image.LANCZOS).save(shots + '/preview300.png')
PY
node tools/audit.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
