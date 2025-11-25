# Upgrade to Expo SDK 54

Your Expo Go app is on SDK 54, but the project was on SDK 49. Follow these steps to upgrade:

## Quick Fix (Recommended)

### Option 1: Use Development Build (Best for production)

Instead of Expo Go, create a development build that matches your project:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Create a development build
eas build --profile development --platform android
```

This creates a custom version of Expo Go with your exact dependencies.

### Option 2: Upgrade Project to SDK 54

I've already updated the package.json. Now run:

```bash
# Close any running Metro bundler
# Close any file explorers in the project folder

# Delete node_modules and package-lock.json
rmdir /s /q node_modules
del package-lock.json

# Reinstall dependencies
npm install

# Fix any dependency issues
npx expo install --fix

# Start the app
npm start
```

## If You Get File Lock Errors

Windows sometimes locks files. Try this:

1. **Close all applications** that might be using the project folder:
   - VS Code
   - File Explorer windows
   - Command prompts
   - Any running Metro bundlers

2. **Restart your computer** (this releases all file locks)

3. **Then run**:
```bash
npm install
npx expo install --fix
npm start
```

## Alternative: Downgrade Expo Go

If you prefer to keep SDK 49:

1. Uninstall Expo Go from your phone
2. Download Expo Go for SDK 49:
   - Android: https://expo.dev/go?sdkVersion=49&platform=android&device=true
   - iOS: https://expo.dev/go?sdkVersion=49&platform=ios&device=true

## After Upgrade

Once dependencies are installed:

```bash
# Clear cache
npm start -- --clear

# Or
npx expo start --clear
```

## Troubleshooting

### "EBUSY: resource busy or locked"

1. Close VS Code
2. Close all terminals
3. Restart computer
4. Try again

### "Module not found" errors

```bash
npx expo install --fix
```

### Metro bundler won't start

```bash
# Kill any running processes
taskkill /F /IM node.exe

# Clear cache
npx expo start --clear
```

### Still having issues?

Use the web version while fixing mobile:

```bash
npm run web
```

This opens the app in your browser - no Expo Go needed!

## What Changed in SDK 54

- React Native 0.76.5 (from 0.72.10)
- React 18.3.1 (from 18.2.0)
- Better performance
- New architecture support
- Updated dependencies

## Need Help?

- Expo SDK 54 docs: https://docs.expo.dev/
- Upgrade guide: https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
- Community: https://forums.expo.dev/
