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

rem 2) Acceso directo "NinoxNet Etiquetas": Chrome que imprime sin mostrar la ventana de imprimir
powershell -NoProfile -Command "$c=@(\"$env:ProgramFiles\Google\Chrome\Application\chrome.exe\",\"${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe\",\"$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe\")|?{Test-Path $_}|select -First 1; if(!$c){Write-Host '  No encontre Chrome.';exit}; $s=(New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Desktop')+'\NinoxNet Etiquetas.lnk'); $s.TargetPath=$c; $s.Arguments='--kiosk-printing https://prestysh.ninox.com.ar'; $s.IconLocation=$c+',0'; $s.Save(); Write-Host '  Listo: en el Escritorio esta NinoxNet Etiquetas.'"

echo.
echo  LISTO. Para imprimir etiquetas:
echo    1. Cerra Chrome del todo (tambien el iconito de al lado del reloj, si esta).
echo    2. Abri "NinoxNet Etiquetas" del Escritorio.
echo    3. En el ingreso de stock apreta el boton Prestysh y "Imprimir etiquetas":
echo       salen directo por la 4BARCODE, sin preguntar nada.
echo.
pause
