@echo off
echo.
echo  ==========================================
echo   RationChain - Blockchain PDS Tracker
echo  ==========================================
echo.

start "1 - Hardhat Blockchain" cmd /k "cd /d %~dp0 && npx hardhat node"
echo [1/4] Starting local blockchain...
timeout /t 7 /nobreak > nul

start "2 - Deploy Contract" cmd /k "cd /d %~dp0 && npx hardhat run scripts/deploy.js --network localhost && echo. && echo Contract deployed! You can close this window. && pause"
echo [2/4] Deploying smart contract...
timeout /t 12 /nobreak > nul

start "3 - Backend API" cmd /k "cd /d %~dp0\backend && node server.js"
echo [3/4] Starting backend API...
timeout /t 4 /nobreak > nul

start "4 - Frontend" cmd /k "cd /d %~dp0\frontend && npm start"
echo [4/4] Starting frontend...
echo.
echo  All services launching!
echo  Browser will open at: http://localhost:3000
echo.
echo  Login with Admin private key:
echo  0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
echo.
pause
