# Troubleshooting: Blank Screen in Expo Go

If you're seeing a blank screen when opening the app in Expo Go, try these solutions:

## Solution 1: Shake Device and Reload

1. **Shake your phone** to open the Expo menu
2. Tap **"Reload"**
3. Wait for the app to rebuild

## Solution 2: Clear Cache and Restart

1. **Stop the Metro bundler** (Ctrl+C in terminal)
2. **Clear cache**:
```bash
npm start -- --clear
```
3. **Scan QR code again**

## Solution 3: Check Network Connection

1. Make sure your **phone and computer are on the same WiFi network**
2. Check if your **firewall** is blocking the connection
3. Try using **Tunnel mode**:
```bash
npm start -- --tunnel
```

## Solution 4: Use Simple Test App

I've created a simple test app to verify the setup works:

1. **Rename files**:
```bash
# Windows
move App.tsx App.full.tsx
move App.simple.tsx App.tsx

# Mac/Linux
mv App.tsx App.full.tsx
mv App.simple.tsx App.tsx
```

2. **Restart Metro**:
```bash
npm start
```

3. **Scan QR code** - you should see "Hello! App is working!"

4. **If that works**, the issue is with one of the app components. Restore:
```bash
# Windows
move App.tsx App.simple.tsx
move App.full.tsx App.tsx

# Mac/Linux
mv App.tsx App.simple.tsx
mv App.full.tsx App.tsx
```

## Solution 5: Check Metro Bundler Logs

Look at the terminal where `npm start` is running:

- **No bundling activity?** The app hasn't connected yet
  - Try reloading in Expo Go
  - Try rescanning the QR code
  
- **See errors?** Note the error message and:
  - Check if a package is missing
  - Look for syntax errors
  - Check import paths

## Solution 6: Enable Remote Debugging

1. **Shake device** to open Expo menu
2. Tap **"Debug Remote JS"**
3. **Open browser console** (F12) to see errors
4. Look for error messages

## Solution 7: Check Expo Go Version

Make sure you're using **Expo Go SDK 54**:

1. Open Expo Go
2. Go to **Profile** → **Settings**
3. Check **SDK Version**
4. Should say **SDK 54**

If not, update Expo Go from the app store.

## Solution 8: Try Web Version

Test if the app works in browser:

```bash
npm run web
```

If it works in web but not mobile, the issue is specific to React Native.

## Solution 9: Check for JavaScript Errors

Add console logs to see where it's failing:

1. Open `App.tsx`
2. Add at the top of the component:
```typescript
console.log('App component rendering...');
```

3. Check Metro bundler logs for the message
4. If you don't see it, the component isn't rendering

## Solution 10: Reinstall Expo Go

1. **Uninstall Expo Go** from your phone
2. **Reinstall** from app store
3. **Scan QR code** again

## Common Causes

### 1. Network Issues
- Phone and computer on different networks
- Firewall blocking connection
- VPN interfering

**Fix**: Use tunnel mode or connect to same network

### 2. Cache Issues
- Old bundle cached
- Metro cache corrupted

**Fix**: Clear cache with `npm start -- --clear`

### 3. Package Version Mismatch
- Incompatible package versions
- Missing dependencies

**Fix**: Run `npx expo install --fix`

### 4. Runtime Error
- Error in component code
- Missing import
- Syntax error

**Fix**: Check Metro logs and browser console

### 5. Expo Go Not Updated
- Using old Expo Go version
- SDK mismatch

**Fix**: Update Expo Go from app store

## Quick Diagnostic Steps

1. **Check Metro is running**: Look for "Metro waiting on exp://..."
2. **Check QR code appears**: Should see ASCII QR code in terminal
3. **Scan QR code**: Use Expo Go to scan
4. **Watch Metro logs**: Should see "Building JavaScript bundle"
5. **Check phone**: Should see loading screen, then app

## Still Not Working?

### Try Development Build

Instead of Expo Go, create a development build:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Create development build
eas build --profile development --platform android
```

This creates a custom app with your exact dependencies.

### Check These Files

1. **App.tsx** - Entry component
2. **index.js** - Entry point
3. **app.json** - Expo configuration
4. **package.json** - Dependencies

### Get Help

1. **Check Metro logs** for errors
2. **Enable remote debugging** to see console errors
3. **Try simple test app** to isolate the issue
4. **Check Expo forums**: https://forums.expo.dev/

## Success Indicators

When working correctly, you should see:

1. ✅ Metro bundler starts
2. ✅ QR code displays
3. ✅ "Building JavaScript bundle" in logs
4. ✅ Progress bar in Expo Go
5. ✅ App loads and displays

If you see all these, the app is working!
