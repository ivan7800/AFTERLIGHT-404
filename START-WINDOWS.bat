@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel% equ 0 (
  echo Abre http://127.0.0.1:8080 en tu navegador.
  py -3 -m http.server 8080 --bind 127.0.0.1
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Instala Python 3 y vuelve a ejecutar este archivo.
    pause
    exit /b 1
  )
  echo Abre http://127.0.0.1:8080 en tu navegador.
  python -m http.server 8080 --bind 127.0.0.1
)
pause
