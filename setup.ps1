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
$pnpmCommand = Get-Command "pnpm" -ErrorAction SilentlyContinue
$corepackCommand = Get-Command "corepack" -ErrorAction SilentlyContinue
$npxCommand = Get-Command "npx" -ErrorAction SilentlyContinue

$pythonVersion = & $pythonCommand --version
if ($pythonVersion -notmatch '^Python 3\.(11|12|13|14)') {
    throw "Tap2Connect requires Python 3.11 or newer. Found: $pythonVersion"
}
$nodeVersion = & $nodeCommand --version
if ($nodeVersion -notmatch '^v(2[2-9]|[3-9][0-9])\.') {
    throw "Tap2Connect requires Node.js 22 or newer. Found: $nodeVersion"
}

function Invoke-Pnpm {
    param([Parameter(ValueFromRemainingArguments = $true)][string[]]$PnpmArguments)
    if ($pnpmCommand) {
        & $pnpmCommand.Source @PnpmArguments
    }
    elseif ($corepackCommand) {
        & $corepackCommand.Source pnpm @PnpmArguments
    }
    elseif ($npxCommand) {
        # Some current Windows Node installers do not expose Corepack. Run the
        # exact pnpm version declared by this project without a global install.
        & $npxCommand.Source --yes "pnpm@11.9.0" @PnpmArguments
    }
    else {
        throw "pnpm is required. Run: npm install --global pnpm@11.9.0"
    }
    if ($LASTEXITCODE -ne 0) {
        throw "pnpm $($PnpmArguments -join ' ') failed."
    }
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
    # A new local clone does not have a lockfile yet, so only freeze if one exists.
    Invoke-Pnpm -PnpmArguments @("--version")
    if (Test-Path (Join-Path (Get-Location) "pnpm-lock.yaml")) {
        Invoke-Pnpm -PnpmArguments @("install", "--frozen-lockfile")
    }
    else {
        Invoke-Pnpm -PnpmArguments @("install")
    }
    Invoke-Pnpm -PnpmArguments @("build")
}
finally {
    Pop-Location
}

& $venvPython (Join-Path $projectRoot "manage.py") migrate
& $venvPython (Join-Path $projectRoot "manage.py") check

Write-Host "Setup complete. Run .\run-dev.ps1 to start Django."
