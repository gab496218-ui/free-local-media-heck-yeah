#!/usr/bin/env bash
# Downloads pinned offline tool builds into app/tools (gitignored; GPL/large, so not committed).
set -euo pipefail
cd "$(dirname "$0")"
get() { # name url
  [ -f "tools/$1/index.html" ] || [ -n "$(ls tools/$1/*.html 2>/dev/null)" ] && { echo "$1 ok"; return; }
  rm -rf "tools/$1" && mkdir -p "tools/$1"
  curl -fsSL --retry 3 -o "tools/$1.zip" "$2"
  unzip -q "tools/$1.zip" -d "tools/$1" && rm "tools/$1.zip"
  # flatten a single top-level folder
  sub=$(ls "tools/$1"); [ "$(echo "$sub" | wc -l)" = 1 ] && [ -d "tools/$1/$sub" ] && mv "tools/$1/$sub"/* "tools/$1/" && rmdir "tools/$1/$sub"
  echo "$1 done"
}
get cyberchef https://github.com/gchq/CyberChef/releases/download/v11.6.0/CyberChef_f464d62c7c943cda9749a765932a7548ba9bfb16.zip
get ittools https://github.com/CorentinTh/it-tools/releases/download/v2024.10.22-7ca5933/it-tools-2024.10.22-7ca5933.zip
