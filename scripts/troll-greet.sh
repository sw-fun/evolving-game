#!/usr/bin/env bash
# The bridge troll's greeting (D113): from the user's own video of
# Grubb saying his greeting (not tracked: 19 MB), the two files the talk
# shows while his greeting is up, into docs/images:
#   bridge-troll-greet.webp  8 frames a second, 330 px wide, played once
#   bridge-troll-greet.ogg   his voice, Opus, mono, 24 kbit/s
# Needs ffmpeg and img2webp (libwebp).
#   scripts/troll-greet.sh VIDEO.mp4
set -euo pipefail
video="${1:?usage: scripts/troll-greet.sh VIDEO.mp4}"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
ffmpeg -v error -i "$video" -vf "fps=8,scale=330:-1:flags=lanczos" "$tmp/%03d.png"
img2webp -loop 1 -mixed -q 55 -d 125 "$tmp"/*.png -o "$root/docs/images/bridge-troll-greet.webp" >/dev/null 2>&1
ffmpeg -v error -y -i "$video" -vn -ac 1 -c:a libopus -b:a 24k "$root/docs/images/bridge-troll-greet.ogg"
ls -l "$root/docs/images/bridge-troll-greet.webp" "$root/docs/images/bridge-troll-greet.ogg" | awk '{ print $5, $NF }'
