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

function Find-PythonCommand {
    # Prefer the launcher: Windows can expose the Microsoft Store `python`
    # placeholder even when a real interpreter is already installed.
    $launcher = Get-Command "py" -ErrorAction SilentlyContinue
    if ($launcher) {
        # Prefer versions with binary wheels for this project's dependencies.
        foreach ($version in @("3.13", "3.12", "3.11", "3.14")) {
            try {
                $executable = & $launcher.Source "-$version" -c "import sys; print(sys.executable)" 2>$null
                if ($LASTEXITCODE -eq 0 -and $executable -and (Test-Path $executable.Trim())) {
                    return $executable.Trim()
                }
            }
            catch {
                continue
            }
        }
    }

    $python = Get-Command "python" -ErrorAction SilentlyContinue
    if ($python) {
        try {
            $version = & $python.Source --version 2>$null
            if ($LASTEXITCODE -eq 0 -and $version -match '^Python 3\.') {
                return $python.Source
            }
        }
        catch {
            # Try the next candidate below.
        }
    }

    throw "Python 3.11 or newer is required. Install it from https://www.python.org/downloads/ and select 'Add Python to PATH'."
}

$pythonCommand = Find-PythonCommand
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
    # The local Django server serves its built React assets from theme/static.
    # Keep this setting scoped to setup so deployed Vite builds retain their
    # existing root-asset layout.
    $previousDjangoStaticBuild = $env:DJANGO_STATIC_BUILD
    try {
        $env:DJANGO_STATIC_BUILD = "true"
        Invoke-Pnpm -PnpmArguments @("build")
    }
    finally {
        $env:DJANGO_STATIC_BUILD = $previousDjangoStaticBuild
    }
}
finally {
    Pop-Location
}

& $venvPython (Join-Path $projectRoot "manage.py") migrate
& $venvPython (Join-Path $projectRoot "manage.py") check

Write-Host "Setup complete. Run .\run-dev.ps1 to start Django."
