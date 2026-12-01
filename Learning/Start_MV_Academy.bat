@echo off
title Machine Vision Engineer Academy - Visual Studio Live Bridge
echo Starting Machine Vision Engineer Academy Bridge on http://127.0.0.1:8765/MV_Interactive_Guide.html ...
start "" "http://127.0.0.1:8765/MV_Interactive_Guide.html"
python "%~dp0mv_bridge_server.py"
