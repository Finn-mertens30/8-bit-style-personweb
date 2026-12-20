param(
  [string]$Html = 'D:\web\design\mockup.html',
  [string]$PreviewDir = 'D:\web\design\preview',
  [int]$Width = 1440,
  [int]$Height = 6000,
  [double]$Scale = 1,
  [string]$Name = 'home-1440',
  [switch]$NoCrop
)

$ErrorActionPreference = 'Stop'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$py = 'C:\Users\admin\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe'
New-Item -ItemType Directory -Force -Path $PreviewDir | Out-Null
New-Item -ItemType Directory -Force -Path 'D:\web\.tmp' | Out-Null

$raw = Join-Path 'D:\web\.tmp' ("raw-" + $Name + ".png")
if (Test-Path $raw) { Remove-Item $raw -Force }
$prof = Join-Path 'D:\web\.tmp' ("prof-" + $Name)

$url = 'file:///' + ($Html -replace '\\', '/') + '?shot=1'
$args = @(
  '--headless=new', '--disable-gpu', '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  "--user-data-dir=$prof",
  "--window-size=$Width,$Height",
  "--force-device-scale-factor=$Scale",
  '--virtual-time-budget=3000',
  "--screenshot=$raw",
  $url
)
$p = Start-Process -FilePath $edge -ArgumentList $args -PassThru -Wait
Write-Output "EDGE_EXIT=$($p.ExitCode)"
if (-not (Test-Path $raw)) { throw "screenshot not created: $raw" }

$out = Join-Path $PreviewDir ($Name + '.png')
if ($NoCrop) {
  Copy-Item $raw $out -Force
} else {
  & $py 'D:\web\design\tools\crop.py' $raw $out
}
Write-Output "OUT=$out"
