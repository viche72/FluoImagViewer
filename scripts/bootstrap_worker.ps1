Param()

$venvPath = "worker/.venv"

if (-Not (Test-Path $venvPath)) {
    python -m venv $venvPath
}

. "$venvPath/Scripts/Activate.ps1"
python -m pip install --upgrade pip
python -m pip install -r worker/requirements.txt
