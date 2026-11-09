#!/usr/bin/env bash
# Деплой статики на zhukovin.ru/bpm/ + автобамп версии service worker.
set -euo pipefail
cd "$(dirname "$0")"

SERVER="${SERVER:-ivan@zhukovin.ru}"
PORT="${PORT:-1103}"
TARGET="${TARGET:-/var/www/zhukovin/bpm}"
FILES=(index.html lib.js compressor-lib.js sw.js manifest.webmanifest icon.svg icon-180.png icon-192.png icon-512.png og.png)

# 1. bump cache version
ver=$(grep -oE "bpmtool-v[0-9]+" sw.js | grep -oE "[0-9]+$")
new=$((ver + 1))
sed -i.bak "s/bpmtool-v${ver}/bpmtool-v${new}/" sw.js
rm -f sw.js.bak
echo "→ cache: v${ver} → v${new}"

# 2. copy
COPYFILE_DISABLE=1 tar czf - --no-xattrs "${FILES[@]}" \
  | ssh -p "$PORT" "$SERVER" \
    "rm -rf /tmp/bpmtool && mkdir -p /tmp/bpmtool && tar xzf - -C /tmp/bpmtool \
     && sudo mkdir -p '$TARGET' \
     && sudo cp -f /tmp/bpmtool/* '$TARGET/' \
     && sudo chown -R http:http '$TARGET' \
     && sudo chmod 644 '$TARGET'/*"

# 3. verify
echo "→ check"
ssh -p "$PORT" "$SERVER" "for f in index.html lib.js sw.js manifest.webmanifest icon-192.png og.png; do
  printf '%-24s ' \"\$f\"
  curl -sk -o /dev/null -w '%{http_code} %{size_download}b\\n' \"https://127.0.0.1/bpm/\$f\" -H 'Host: zhukovin.ru'
done"
