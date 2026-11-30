#!/bin/sh
# mods/nanj を Herdr app の mods フォルダへコピーし、コピー先の version.js にコミット ID を書き込む。
set -eu
here=$(cd "$(dirname "$0")/.." && pwd)
dest="${HERDR_APP_HOME:-$HOME/.config/herdr-app}/mods/nanj"
mkdir -p "$dest"
rsync -a --delete "$here/mods/nanj/" "$dest/"
commit=dev
if id=$(git -C "$here" rev-parse --short HEAD 2>/dev/null); then
  commit=$id
  if [ -n "$(git -C "$here" status --porcelain -- mods/nanj 2>/dev/null)" ]; then
    commit="$commit+dirty"
  fi
  printf '// install:mod が書き込んだコミット ID。\nexport const COMMIT = "%s";\n' "$commit" > "$dest/version.js"
fi
echo "installed: $dest ($commit)"
