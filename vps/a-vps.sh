#!/bin/bash
# Copia Plonk al repositorio que el VPS descarga solo (geografia/plonk). Después: commit y PR en geografia.
#   bash vps/a-vps.sh ../geografia
set -e; cd "$(dirname "$0")/.."; D="$(realpath "${1:-../geografia}")/plonk"
rm -rf "$D/public"; mkdir -p "$D"; cp -r public "$D/public"; cp vps/servidor.py vps/paises.json "$D/"; cp vps/plonk.caddy "$D/../deploy/plonk.caddy"
echo "Copiado en $D (versión $(grep -oP 'plonk-v\K\d+' public/sw.js))"
