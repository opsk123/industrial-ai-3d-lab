@echo off
chcp 65001 >nul
echo ========================================================
echo   산업 인공지능 3D 인터랙티브 학습 사이트 로컬 서버
echo   브라우저에서 http://localhost:8080 으로 접속하세요.
echo   종료하려면 이 창을 닫거나 Ctrl+C 를 누르세요.
echo ========================================================
start "" http://localhost:8080
python -m http.server 8080
pause
