#!/usr/bin/env bash
# Рисует недостающие картинки по списку: имя[:образец[,образец]]. Одновременно идут три генерации.
#   art/images/make.sh sheet-goods counter:concept
cd "$(dirname "$0")"
one() {
  name=${1%%:*}; refs=()
  [ "$1" != "$name" ] && for r in $(echo "${1#*:}" | tr ',' ' '); do [ "$r" = concept ] && refs+=(../../docs/concept.png) || refs+=("$r.png"); done
  [ -f "$name.png" ] && { echo "есть $name"; return; }
  s=$(date +%s); /srv/projects/city-builder/tools/genimg "$name.txt" "$name.png" "${refs[@]}" && echo "$(date +%T) $name $(( $(date +%s) - s )) с"
}
export -f one
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
