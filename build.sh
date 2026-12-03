#!/usr/bin/env bash

set -o errexit

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="${APP_DIR:-$SCRIPT_DIR}"

if [[ -f "$APP_DIR/venv/bin/activate" ]]; then
    source "$APP_DIR/venv/bin/activate"
fi

echo "Python:"
python --version

echo "Pip:"
pip --version

pip install -r "$APP_DIR/requirements.txt"

if command -v pnpm >/dev/null 2>&1; then
    pnpm --dir "$APP_DIR/frontend" install --frozen-lockfile

    # Vite performs the production bundle step. A separate TypeScript project
    # build can hang on some hosts and prevent the new frontend bundle from
    # being written, leaving visitors on the loading shell.
    pnpm --dir "$APP_DIR/frontend" exec vite build --base=/static/react/ --outDir=../theme/static/react --emptyOutDir
elif [[ ! -f "$APP_DIR/theme/static/react/index.html" ]]; then
    echo "pnpm is unavailable and the committed React bundle is missing." >&2
    exit 1
fi

# Publish the bundle in the project static directory for both direct web
# server access and Django collectstatic/WhiteNoise deployments.
mkdir -p "$APP_DIR/static/react"
cp -R "$APP_DIR/theme/static/react/." "$APP_DIR/static/react/"

python "$APP_DIR/manage.py" migrate --noinput
python "$APP_DIR/manage.py" collectstatic --no-input
