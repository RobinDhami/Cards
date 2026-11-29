$ErrorActionPreference = "Stop"

$projectRoot = $PSScriptRoot
$venvPython = Join-Path $projectRoot ".venv\Scripts\python.exe"

function Require-Command([string]$name, [string]$installHint) {
    $command = Get-Command $name -ErrorAction SilentlyContinue
    if (-not $command) {
        throw "$name is required. $installHint"
    }
    return $command.Source
}

$pythonCommand = Require-Command "python" "Install Python 3.11 or newer from https://www.python.org/downloads/ and select 'Add Python to PATH'."
$nodeCommand = Require-Command "node" "Install Node.js 22 LTS from https://nodejs.org/."
$corepackCommand = Require-Command "corepack" "Reinstall Node.js 22 LTS; Corepack is included with it."

$pythonVersion = & $pythonCommand --version
if ($pythonVersion -notmatch '^Python 3\.(11|12|13|14)') {
    throw "Tap2Connect requires Python 3.11 or newer. Found: $pythonVersion"
}
$nodeVersion = & $nodeCommand --version
if ($nodeVersion -notmatch '^v(2[2-9]|[3-9][0-9])\.') {
    throw "Tap2Connect requires Node.js 22 or newer. Found: $nodeVersion"
}

if (-not (Test-Path $venvPython)) {
    & $pythonCommand -m venv (Join-Path $projectRoot ".venv")
}

& $venvPython -m pip install --upgrade pip
& $venvPython -m pip install -r (Join-Path $projectRoot "requirements.txt")

if (-not (Test-Path (Join-Path $projectRoot ".env"))) {
    Copy-Item (Join-Path $projectRoot ".env.example") (Join-Path $projectRoot ".env")
    Write-Host "Created .env from .env.example"
}

Push-Location (Join-Path $projectRoot "frontend")
try {
    # Use the exact package-manager version declared in package.json. A new
    # local clone does not have a lockfile yet, so only freeze if one exists.
    & $corepackCommand pnpm --version
    if (Test-Path (Join-Path (Get-Location) "pnpm-lock.yaml")) {
        & $corepackCommand pnpm install --frozen-lockfile
    }
    else {
        & $corepackCommand pnpm install
    }
    & $corepackCommand pnpm build
}
finally {
    Pop-Location
}

& $venvPython (Join-Path $projectRoot "manage.py") migrate
& $venvPython (Join-Path $projectRoot "manage.py") check

Write-Host "Setup complete. Run .\run-dev.ps1 to start Django."
