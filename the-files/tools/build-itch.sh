#!/bin/sh
# COLD CASE: THE FILES — the web build for itch.io (an HTML game: a zip with index.html at its root).
# Copies the game page, the engine and the case files from docs/the-files/ into build/the-files-itch/, rewrites
# the paths for a flat folder, sends the links that leave the game to the Pages site in a new tab, and zips it.
#   sh the-files/tools/build-itch.sh   →   build/the-files-itch.zip   (build/ is git-ignored)
set -e
cd "$(dirname "$0")/../.."
SITE=https://saulofilho.github.io/cold-case-fm1/the-files
OUT=build/the-files-itch
rm -rf "$OUT" build/the-files-itch.zip
mkdir -p "$OUT"
cp -R docs/the-files/engine docs/the-files/cases "$OUT/"
cp docs/the-files/play/index.html "$OUT/index.html"
# the page: engine/ is next to it; the mood board, prototype and editor stay on the site
perl -pi -e 's#\.\./engine/#engine/#g;
  s#<a href="\.\./">#<a href="'"$SITE"'/" target="_blank" rel="noopener">#g;
  s#<a href="\.\./(proto|editor)/">#<a href="'"$SITE"'/$1/" target="_blank" rel="noopener">#g' "$OUT/index.html"
# the engine: cases/ is next to the page; the way back to the records room is index.html (itch serves a file, not a folder)
perl -pi -e "s#'\.\./cases/case'#'cases/case'#g" "$OUT/engine/files.js" "$OUT/engine/room.js"
perl -pi -e 's#<a class=\\"back\\" href=\\"\./\\">#<a class=\\"back\\" href=\\"index.html\\">#g; s#href="\./"#href="index.html"#g' "$OUT/engine/files.js"
# nothing may still point outside the folder
if grep -rn "\.\./" "$OUT" --include=*.html --include=*.js | grep -v "^\S*:\s*/\*\|^[^:]*:[0-9]*:\s*\(/\*\|  \)" | grep -q "src=\|href=\|'\.\./"; then
  echo "build-itch: a path still leaves the folder:"; grep -rn "src=\"\.\./\|href=\"\.\./\|'\.\./" "$OUT"; exit 1; fi
(cd "$OUT" && zip -qr ../the-files-itch.zip .)
echo "build/the-files-itch.zip: $(du -h build/the-files-itch.zip | cut -f1), $(cd "$OUT" && find . -type f | wc -l | tr -d ' ') files"
