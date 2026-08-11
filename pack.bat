@echo off
echo Pacchettizzazione FantaCheck in corso...
powershell -Command "Compress-Archive -Path manifest.json, popup, content, background, icons, lib, README.md -DestinationPath FantaCheck.zip -Force"
echo Creato con successo il file FantaCheck.zip!
