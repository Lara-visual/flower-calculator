$ErrorActionPreference = "Stop"

$source = Split-Path -Parent $MyInvocation.MyCommand.Path
$appDir = Join-Path $env:LOCALAPPDATA "FlowerCalculator"

if (Test-Path $appDir) {
    Remove-Item -Path $appDir -Recurse -Force
}
New-Item -ItemType Directory -Path $appDir -Force | Out-Null
Get-ChildItem -Path $source -Force |
    Where-Object { $_.Name -notlike '~$*' } |
    Copy-Item -Destination $appDir -Recurse -Force

$target = Join-Path $appDir "index.html"
$uri = ([Uri]::new($target)).AbsoluteUri

$browsers = @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    (Join-Path $env:LOCALAPPDATA "Google\Chrome\Application\chrome.exe")
)
$browser = $browsers | Where-Object { Test-Path $_ } | Select-Object -First 1

$desktop = [Environment]::GetFolderPath("Desktop")
$lnk = Join-Path $desktop "Цветочная история.lnk"
$wsh = New-Object -ComObject WScript.Shell
$shortcut = $wsh.CreateShortcut($lnk)

if ($browser) {
    $shortcut.TargetPath = $browser
    $shortcut.Arguments = '--app="' + $uri + '"'
    $shortcut.IconLocation = "$browser,0"
} else {
    $shortcut.TargetPath = $target
    $shortcut.Arguments = ""
}
$shortcut.WorkingDirectory = $appDir
$shortcut.Description = "Калькулятор стоимости букета"
$shortcut.Save()

Write-Host "Установлено в: $appDir"
Write-Host "Ярлык на рабочем столе: $lnk"
if ($browser) {
    Write-Host "Режим окна приложения: включён"
} else {
    Write-Host "Браузер не найден — ярлык откроет страницу в браузере по умолчанию"
}
