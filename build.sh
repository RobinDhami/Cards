#!/usr/bin/env bash

set -o errexit

APP_DIR="/home/tap2connectnepal.com/public_html"

source "$APP_DIR/venv/bin/activate"

echo "Python:"
python --version

echo "Pip:"
pip --version

pip install -r "$APP_DIR/requirements.txt"

pnpm --dir "$APP_DIR/frontend" install --frozen-lockfile

# Vite performs the production bundle step.  A separate TypeScript project
# build can hang on this host and prevents the new frontend bundle from ever
# being written, leaving visitors on the loading shell.
pnpm --dir "$APP_DIR/frontend" exec vite build --base=/static/react/ --outDir=../theme/static/react

# cPanel serves public static URLs from public_html/static. Keep the React
# bundle there as well so /static/react/assets/* does not depend on Passenger
# or WhiteNoise handling static requests.
mkdir -p "$APP_DIR/static/react"
cp -R "$APP_DIR/theme/static/react/." "$APP_DIR/static/react/"

python "$APP_DIR/manage.py" migrate --noinput
python "$APP_DIR/manage.py" collectstatic --no-input
