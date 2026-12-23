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
    BUILD_DIR="$(mktemp -d "$APP_DIR/.react-build.XXXXXX")"
    trap 'rm -rf -- "$BUILD_DIR"' EXIT
    DJANGO_STATIC_BUILD=true pnpm --dir "$APP_DIR/frontend" exec vite build --outDir="$BUILD_DIR" --emptyOutDir

    # Keep the previous HTML and hashed assets available while publishing.
    # Existing tabs can still load their old lazy chunks after deployment.
    mkdir -p "$APP_DIR/theme/static/react"
    for entry in "$BUILD_DIR"/*; do
        [[ "$(basename "$entry")" == "index.html" ]] && continue
        cp -R "$entry" "$APP_DIR/theme/static/react/"
    done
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

# Switch HTML only after every asset has reached all static serving locations.
# Rename within each destination directory is atomic.
if [[ -n "${BUILD_DIR:-}" ]]; then
    for destination in "$APP_DIR/static/react" "$APP_DIR/theme/static/react"; do
        cp "$BUILD_DIR/index.html" "$destination/index.html.next"
        mv "$destination/index.html.next" "$destination/index.html"
    done
fi
