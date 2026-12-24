#!/usr/bin/env bash
# Make the holidays' bridges (games/castle/music.toml's holiday-bridges,
# played while a holiday's flag is on): each a window of one of the
# user's holiday clips (music-pipe-rs, MIT; HOLIDAY_SOURCE, its
# work/video-beds by default; public-domain melodies, docs/
# music-credits.md), cut as scripts/music-holiday.txt says, a line a
# bridge: NAME CLIP START SECONDS SEMITONES LEAD. The window from START
# for SECONDS, moved by SEMITONES into D (the tempo kept: asetrate,
# then atempo back), faded in over the lead-in (LEAD) and out over its
# last 1.8 s, brought to -20 LUFS as the year's bridges are (a true
# peak at most -1 dB), encoded as Ogg Opus at 64 kb/s into
# assets/music/bridge-NAME.ogg; then assets/music/SHA256SUMS again,
# every file's hash and size (scripts/check-music.sh). The same WAVs
# give the same files. Needs ffmpeg with libopus. scripts/music.sh runs
# it too.
#   scripts/music-holiday.sh
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
from="${HOLIDAY_SOURCE:-$HOME/github/softwarewrighter/music-pipe-rs/work/video-beds}"
command -v ffmpeg >/dev/null || { echo "music-holiday: ffmpeg is not installed" >&2; exit 1; }
out="$root/assets/music"
mkdir -p "$out"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
while read -r name clip start seconds semis lead; do
  wav="$from/$clip.wav"
  [ -f "$wav" ] || { echo "music-holiday: $wav is missing (HOLIDAY_SOURCE)" >&2; exit 1; }
  rate="$(ffprobe -v error -select_streams a:0 -show_entries stream=sample_rate -of csv=p=0 "$wav")"
  pitch=""
  if [ "$semis" != 0 ]; then
    r="$(awk -v s="$semis" 'BEGIN { printf "%.6f", exp(s / 12 * log(2)) }')"
    pitch="asetrate=$(awk -v a="$rate" -v r="$r" 'BEGIN { printf "%.0f", a * r }'),aresample=$rate,atempo=$(awk -v r="$r" 'BEGIN { printf "%.6f", 1 / r }'),"
  fi
  fades="afade=t=in:d=$lead,afade=t=out:st=$(awk -v s="$seconds" 'BEGIN { printf "%.3f", s - 1.8 }'):d=1.8"
  ffmpeg -nostdin -loglevel error -y -ss "$start" -t "$seconds" -i "$wav" -af "${pitch}atrim=0:$seconds,$fades" -c:a pcm_f32le "$tmp/cut.wav"
  stats="$(ffmpeg -nostdin -hide_banner -i "$tmp/cut.wav" -af ebur128=peak=true -f null - 2>&1)"
  li="$(printf '%s\n' "$stats" | awk '/Integrated loudness:/ { f = 1 } f && /I:/ { print $2; exit }')"
  tp="$(printf '%s\n' "$stats" | awk '/True peak:/ { f = 1 } f && /Peak:/ { print $2; exit }')"
  gain="$(awk -v i="$li" -v p="$tp" 'BEGIN { a = -20 - i; b = -1 - p; printf "%.2f", (a < b ? a : b) }')"
  ffmpeg -nostdin -loglevel error -y -i "$tmp/cut.wav" -af "volume=${gain}dB" -map_metadata -1 -fflags +bitexact -flags:a +bitexact -c:a libopus -b:a 64k "$out/bridge-$name.ogg"
  echo "music-holiday: bridge-$name.ogg ($clip from $start s, $seconds s, $semis semitones, ${gain} dB)"
done < "$root/scripts/music-holiday.txt"
(cd "$out" && for f in *.ogg; do printf '%s  %s  %s\n' "$(shasum -a 256 "$f" | cut -d' ' -f1)" "$(wc -c < "$f" | tr -d ' ')" "$f"; done) > "$out/SHA256SUMS"
