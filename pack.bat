@echo off
echo [FantaCheck] Compilazione ed esportazione in corso...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERRORE] La compilazione npm run build e' fallita.
    exit /b %ERRORLEVEL%
)

echo [FantaCheck] Creazione del file FantaCheck.zip...
node scripts/create-zip.js
