$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$exe = Join-Path $root 'dist\AltonTowersRideRescue.exe'
$data = Join-Path $env:TEMP 'atrr-portable-check'
New-Item -ItemType Directory -Force -Path $data | Out-Null
$env:OPM_USER_DATA = $data
Write-Output ("EXE: " + $exe + " (" + [math]::Round((Get-Item $exe).Length / 1MB, 1) + " MB)")
$p = Start-Process -FilePath $exe -PassThru
$found = $null
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Seconds 1
  $found = Get-Process | Where-Object { $_.MainWindowTitle -like '*Ride Rescue*' }
  if ($found) { break }
}
if ($found) {
  Write-Output ("PORTABLE_OK: window opened after " + ($i + 1) + "s")
  $found | Select-Object Id, ProcessName, MainWindowTitle | Format-Table -AutoSize | Out-String | Write-Output
} else {
  Write-Output 'PORTABLE_NO_WINDOW'
}
$procs = Get-Process | Where-Object { $_.ProcessName -like '*Alton*' -or $_.MainWindowTitle -like '*Ride Rescue*' }
foreach ($pr in $procs) { try { $pr.Kill() } catch {} }
Start-Sleep -Seconds 1
Remove-Item -Recurse -Force $data
