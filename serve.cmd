@echo off
rem ES modules do not load from file://, so the engine pages need a local server.
cd /d "%~dp0"
start "" http://127.0.0.1:8765/themes/solids/playground.html
python -m http.server 8765 --bind 127.0.0.1
