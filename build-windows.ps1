# Rebuild EasyClip.exe with the PyInstaller command pinned in EasyClip.spec.
$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

python -m pip install -r requirements-build.txt
python -m PyInstaller --noconfirm --clean EasyClip.spec

$exe = Join-Path $PSScriptRoot "dist\EasyClip.exe"
if (-not (Test-Path -LiteralPath $exe)) {
    throw "Build finished without dist\EasyClip.exe"
}
Write-Host "Built $exe"
