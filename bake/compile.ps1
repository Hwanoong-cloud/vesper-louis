$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
New-Item -ItemType Directory -Force '.bake' | Out-Null
if (-not (Test-Path -LiteralPath '.compiler/node_modules/@oven/zig-win32-x64/zig.exe')) {
  npm.cmd install --prefix .compiler --no-audit --no-fund @oven/zig-win32-x64@0.12.0-dev.1286
}
& .compiler/node_modules/@oven/zig-win32-x64/zig.exe c++ -O3 -ffast-math -fno-exceptions -fno-rtti -nostdlib++ bake/light.cpp -o .bake/light.exe
exit $LASTEXITCODE
