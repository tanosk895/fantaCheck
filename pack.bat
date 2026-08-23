@echo off
echo [FantaCheck] Compilazione ed esportazione in corso...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERRORE] La compilazione npm run build e' fallita.
    exit /b %ERRORLEVEL%
)

echo [FantaCheck] Creazione del file FantaCheck.zip da dist/fantacheck...
powershell -Command "Compress-Archive -Path dist\fantacheck\* -DestinationPath FantaCheck.zip -Force"
echo [SUCCESS] FantaCheck.zip creato con successo nella radice del progetto!
