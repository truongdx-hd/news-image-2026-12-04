#!/bin/sh
# Rebuilds entry.png from data/stories.json (dev step; main.ts only copies the result)
cd "$(dirname "$0")"
node build.mjs && google-chrome --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1024,1024 --force-device-scale-factor=1 --screenshot="$PWD/entry.png" "file://$PWD/page.html" 2>/dev/null
ls -l entry.png
