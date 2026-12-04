#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# Copyright (C) 2026 saulofilho (COLD CASE)
# The website's tools, refreshed in docs/ (GitHub Pages publishes docs/ as it is: commit what this writes).
#   sh tools/make_pages.sh X.Y    after ./build.sh --release X.Y
#     docs/webapp/installer/   the web installer, the package inlined (web/make_site.py)
#     docs/webapp/editor/      the editor (web/editor.html), and its one-file offline copy
#     docs/firmware/           coldcase-X.Y.fwsc
#     docs/emu/                the web emulator (web/emu/build.sh --pages)
set -e
cd "$(dirname "$0")/.."
VER="${1:?usage: sh tools/make_pages.sh X.Y}"
PKG="build/felucca-$VER.fwsc"
[ -f "$PKG" ] || { echo "pages: no $PKG: run ./build.sh --release $VER first"; exit 1; }
TMP="$(mktemp -d)"
python3 web/make_site.py "$PKG" "$VER" "$TMP"
rm -rf docs/webapp docs/firmware
cp -R "$TMP/webapp" "$TMP/firmware" docs/
rm -rf "$TMP"
sh web/emu/build.sh --pages
