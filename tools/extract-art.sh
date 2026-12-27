#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p collection/artwork
if command -v magick >/dev/null; then im=(magick); else im=(convert); fi
for kind in covers portraits rewards; do
 for batch in a b; do
  src="collection/atlases/$kind-$batch.webp"
  # Tile geometry follows the original 5 by 4 contact sheet. Trim tile edges.
  read -r w h < <("${im[@]}" "$src" -format '%w %h\n' info:)
  for ((i=0;i<20;i++)); do
   x=$(( (i%5)*w/5+2 )); y=$(( (i/5)*h/4+2 )); cw=$(( ((i%5+1)*w/5)-x-2 )); ch=$(( ((i/5+1)*h/4)-y-2 ));
   n=$((i+4)); [[ "$batch" == a ]] || n=$((n+20)); printf -v code '%03d' "$n"
   "${im[@]}" "$src" -crop "${cw}x${ch}+${x}+${y}" +repage -quality 83 "collection/artwork/${code}-${kind}.webp"
  done
 done
done
