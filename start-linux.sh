#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v python3 >/dev/null || { echo 'Instala Python 3.'; exit 1; }
echo 'Abre http://127.0.0.1:8080 en tu navegador.'
exec python3 -m http.server 8080 --bind 127.0.0.1
