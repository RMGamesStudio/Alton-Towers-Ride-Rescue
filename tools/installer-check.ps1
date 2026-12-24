$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$setup = Join-Path $root 'dist\AltonTowersRideRescueSetup.exe'
$target = Join-Path $env:TEMP 'atrr-install-test'
$saveCheck = Join-Path $env:TEMP 'atrr-install-save'
$log = Join-Path $env:TEMP 'atrr-install.log'

if (-not (Test-Path $setup)) { Write-Output 'SETUP_MISSING'; exit 2 }
Write-Output ("Setup: " + $setup + " (" + [math]::Round((Get-Item $setup).Length / 1MB, 1) + " MB)")

if (Test-Path $target) { Remove-Item -Recurse -Force $target }
if (Test-Path $saveCheck) { Remove-Item -Recurse -Force $saveCheck }
New-Item -ItemType Directory -Force -Path $saveCheck | Out-Null

# Silent install for the current user into a temp folder.
$p = Start-Process -FilePath $setup -ArgumentList @('/S', '/currentuser', "/D=$target") -PassThru -Wait
Write-Output ("Install exit: " + $p.ExitCode)

$exe = Join-Path $target 'Alton Towers - Ride Rescue.exe'
if (Test-Path $exe) {
  Write-Output ("INSTALL_OK: " + $exe)
} else {
  Write-Output 'INSTALL_EXE_MISSING'
  if (Test-Path $target) { Get-ChildItem $target | Select-Object Name | Out-String | Write-Output }
  Get-ChildItem $target -ErrorAction SilentlyContinue | Out-Null
}

$uninst = Join-Path $target 'Uninstall Alton Towers - Ride Rescue.exe'
Write-Output ("Uninstaller present: " + (Test-Path $uninst))

$desktop = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Alton Towers - Ride Rescue.lnk'
$start = Join-Path ([Environment]::GetFolderPath('Programs')) 'Alton Towers - Ride Rescue.lnk'
Write-Output ("Desktop shortcut: " + (Test-Path $desktop))
Write-Output ("Start menu shortcut: " + (Test-Path $start))

$reg = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -like 'Alton Towers - Ride Rescue*' }
if ($reg) { Write-Output 'APPS_ENTRY_OK' } else { Write-Output 'APPS_ENTRY_MISSING' }

# Launch the installed game with a temporary save folder and check that the window opens.
if (Test-Path $exe) {
  $env:OPM_USER_DATA = $saveCheck
  Start-Process -FilePath $exe -PassThru | Out-Null
  $win = $null
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    $win = Get-Process | Where-Object { $_.MainWindowTitle -like '*Ride Rescue*' }
    if ($win) { break }
  }
  if ($win) {
    Write-Output ("LAUNCH_OK: window opened after " + ($i + 1) + "s | " + $win[0].MainWindowTitle)
  } else {
    Write-Output 'LAUNCH_NO_WINDOW'
  }
  $procs = Get-Process | Where-Object { $_.ProcessName -like '*Alton*' -or $_.MainWindowTitle -like '*Ride Rescue*' }
  foreach ($pr in $procs) { try { $pr.Kill() } catch {} }
  Start-Sleep -Seconds 1
}

# Silent uninstall: removes files and shortcuts.
if (Test-Path $uninst) {
  $u = Start-Process -FilePath $uninst -ArgumentList @('/S', '/currentuser') -PassThru -Wait
  Write-Output ("Uninstall exit: " + $u.ExitCode)
  Start-Sleep -Seconds 2
  Write-Output ("Folder removed: " + (-not (Test-Path $exe)))
  Write-Output ("Desktop shortcut removed: " + (-not (Test-Path $desktop)))
  Write-Output ("Start menu shortcut removed: " + (-not (Test-Path $start)))
}

Remove-Item -Recurse -Force $target -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force $saveCheck -ErrorAction SilentlyContinue
Remove-Item -Force $log -ErrorAction SilentlyContinue
