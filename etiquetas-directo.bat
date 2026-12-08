@echo off
chcp 65001 >nul
title Prestysh - imprimir etiquetas directo
set "IMP=4BARCODE 4B-2054TG"
echo.
echo  Preparando esta compu para imprimir etiquetas directo...
echo.

rem 1) La 4BARCODE queda como impresora predeterminada (y Windows no la cambia sola)
powershell -NoProfile -Command "if(Get-Printer -Name '%IMP%' -ErrorAction SilentlyContinue){exit 0}else{exit 1}"
if errorlevel 1 (
  echo  No encontre la impresora "%IMP%" en esta compu. Avisale a Claude.
  echo.
  pause
  exit /b
)
reg add "HKCU\Software\Microsoft\Windows NT\CurrentVersion\Windows" /v LegacyDefaultPrinterMode /t REG_DWORD /d 1 /f >nul
rundll32 printui.dll,PrintUIEntry /y /n "%IMP%"

rem 2) Acceso directo "NinoxNet Etiquetas": Edge (o Chrome) que imprime sin mostrar la ventana de imprimir.
rem    Primero cierra el navegador que este abierto, porque si no, no toma el modo "imprimir directo".
powershell -NoProfile -Command "$e=@(\"${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe\",\"$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe\")|?{Test-Path $_}|select -First 1; $g=@(\"$env:ProgramFiles\Google\Chrome\Application\chrome.exe\",\"${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe\",\"$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe\")|?{Test-Path $_}|select -First 1; if($e){$n=$e;$im='msedge.exe'}elseif($g){$n=$g;$im='chrome.exe'}else{Write-Host '  No encontre Edge ni Chrome.';exit}; $s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\NinoxNet Etiquetas.lnk'); $s.TargetPath=\"$env:ComSpec\"; $s.Arguments='/c taskkill /f /im '+$im+' >nul 2>&1 & timeout /t 2 >nul & start \"\" \"'+$n+'\" --kiosk-printing https://prestysh.ninox.com.ar'; $s.IconLocation=$n+',0'; $s.WindowStyle=7; $s.Save(); Write-Host ('  Listo: en el Escritorio esta NinoxNet Etiquetas (usa '+$im+').')"

echo.
echo  LISTO. Para imprimir etiquetas:
echo    1. Abri "NinoxNet Etiquetas" del Escritorio (cierra el navegador solo y lo vuelve a abrir).
echo    2. En el ingreso de stock apreta el boton Prestysh y "Imprimir etiquetas":
echo       salen directo por la 4BARCODE, sin preguntar nada.
echo.
pause
