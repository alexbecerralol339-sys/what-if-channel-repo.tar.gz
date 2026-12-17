#!/usr/bin/env bash
# Installs the what-if-flight explainroo format from this skill's format/ folder.
# explainroo installs formats from git, so this makes a throwaway local repo first.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
cp -r "$here/format/." "$tmp/"
git -C "$tmp" init -q -b main
git -C "$tmp" add -A
git -C "$tmp" -c user.name=skill -c user.email=skill@localhost commit -qm "what-if-flight"
npx --yes explainroo formats add "file://$tmp" --yes
rm -rf "$tmp"
