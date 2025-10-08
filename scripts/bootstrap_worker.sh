#!/usr/bin/env bash
set -euo pipefail

if [ ! -d "worker/.venv" ]; then
  python3 -m venv worker/.venv
fi

source worker/.venv/bin/activate
pip install --upgrade pip
pip install -r worker/requirements.txt
