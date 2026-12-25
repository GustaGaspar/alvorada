@echo off
cd /d "%~dp0"
echo Abrindo o Alvorada. Deixe esta janela aberta enquanto usa.
call npx expo start --web --port 8090 --localhost
pause
