@echo off
rem Abre la página en el navegador usando un servidor local (necesario para ver bien el recorrido 360).
cd /d "%~dp0"
echo Abriendo la pagina en http://localhost:8787  (cierra esta ventana para terminar)
start "" http://localhost:8787
python -m http.server 8787 --bind 127.0.0.1
if errorlevel 1 (
  echo.
  echo No se encontro Python. Instalalo desde https://www.python.org o abre index.html directamente.
  pause
)
