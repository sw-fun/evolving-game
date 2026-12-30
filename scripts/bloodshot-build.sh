#!/usr/bin/env bash
# Build the Bloodshot films (assets/bloodshot/*.blood) into
# work/bloodshot/bin/ (docs/plan.md D109). Bloodshot 0.1 builds a film
# only from inside its own checkout, and the checkout beside this one
# (../../anomalyco/bloodshot) is never edited from here, so this makes
# a private clone of it at BLOODSHOT_COMMIT under the ignored work/,
# links its Blood toolchain, copies its pkg/, stages the films as
# src/examples/evolving/ and builds each there. Skips (exit 0) when
# Bloodshot or its checkout is missing: the gate never needs it.
#   scripts/bloodshot-build.sh          # every film
#   scripts/bloodshot-build.sh land     # these
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
src="${BLOODSHOT_SRC:-$root/../../anomalyco/bloodshot}"
clone="$root/work/bloodshot-src"
bin="$root/work/bloodshot/bin"
commit="$(tr -d '[:space:]' < "$root/BLOODSHOT_COMMIT")"
skip() { echo "bloodshot-build: $1; skipping" >&2; exit 0; }
command -v bloodshot >/dev/null 2>&1 || [ -x "$HOME/.local/bin/bloodshot" ] || skip "bloodshot is not installed"
[ -d "$src/.git" ] || skip "no Bloodshot checkout at $src"
toolchain="$(ls -d "$src"/.toolchain/blood-* 2>/dev/null | head -1 || true)"
[ -n "$toolchain" ] && [ -x "$toolchain/bin/blood" ] || skip "no Blood toolchain in $src/.toolchain"
[ -d "$src/pkg/abi" ] || skip "no pkg/ in $src"
if [ ! -d "$clone/.git" ]; then mkdir -p "$(dirname "$clone")"; git clone --quiet "$src" "$clone"; fi
if [ "$(git -C "$clone" rev-parse HEAD)" != "$commit" ]; then
  git -C "$clone" fetch --quiet origin 2>/dev/null || true
  git -C "$clone" -c advice.detachedHead=false checkout --quiet --force "$commit"
fi
mkdir -p "$clone/.toolchain"
ln -sfn "$toolchain" "$clone/.toolchain/$(basename "$toolchain")"
[ -d "$clone/pkg/abi" ] || rsync -a "$src/pkg/" "$clone/pkg/"
mkdir -p "$clone/src/examples/evolving" "$bin"
rsync -a -c --delete --include='*.blood' --exclude='*' "$root/assets/bloodshot/" "$clone/src/examples/evolving/"
names=("$@")
if [ ${#names[@]} -eq 0 ]; then for f in "$root"/assets/bloodshot/*.blood; do n="${f##*/}"; names+=("${n%.blood}"); done; fi
for n in "${names[@]}"; do
  [ -f "$root/assets/bloodshot/$n.blood" ] || { echo "bloodshot-build: no assets/bloodshot/$n.blood" >&2; exit 1; }
  t=$SECONDS
  (cd "$clone" && ./scripts/bloodshot build "$n")
  cp -p "$clone/target/$n" "$bin/$n"
  echo "bloodshot-build: $n -> work/bloodshot/bin/$n ($((SECONDS - t)) s)"
done
