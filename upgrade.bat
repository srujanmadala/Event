@echo off
echo ========================================
echo Upgrading to Expo SDK 54
echo ========================================
echo.

echo Step 1: Cleaning up old files...
if exist node_modules (
    echo Removing node_modules...
    rmdir /s /q node_modules
)

if exist package-lock.json (
    echo Removing package-lock.json...
    del package-lock.json
)

if exist .expo (
    echo Removing .expo cache...
    rmdir /s /q .expo
)

echo.
echo Step 2: Installing dependencies...
call npm install

echo.
echo Step 3: Fixing Expo dependencies...
call npx expo install --fix

echo.
echo ========================================
echo Upgrade complete!
echo ========================================
echo.
echo To start the app, run: npm start
echo.
pause
