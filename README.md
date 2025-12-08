# Event Planning App 🎉

An AI-powered event planning mobile application built with React Native and Expo.

## Features

- 🔐 **Authentication**: Secure user authentication with Supabase
- 📅 **Event Management**: Create, edit, and manage events
- 🏪 **Vendor Marketplace**: Browse and book vendors
- 💰 **Budget Planning**: Smart budget recommendations and tracking
- 🤖 **AI Assistant**: Get intelligent suggestions for your events
- 💬 **Chat Support**: Real-time chat with AI assistant
- 🔔 **Notifications**: Budget alerts and reminders

## Quick Start

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo Go app on your mobile device (iOS/Android)

### Installation

1. **Clone the repository** (if not already done)

2. **Install dependencies**:
```bash
npm install
```

3. **Start the development server**:
```bash
npm start
```

4. **Open the app**:
   - Scan the QR code with Expo Go (Android) or Camera app (iOS)
   - Or press `i` for iOS simulator
   - Or press `a` for Android emulator

### First Run (Mock Mode)

The app works immediately without any setup! It uses mock data for development:

- **Email**: Any email (e.g., `test@example.com`)
- **Password**: Any password
- All features work with sample data

## Production Setup (Optional)

For real authentication and data persistence, set up Supabase:

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your Project URL and anon key

### 2. Configure Environment

Create a `.env` file:

```env
# OpenRouter API (Required for AI features)
EXPO_PUBLIC_OPENROUTER_API_KEY=your-openrouter-api-key-here

# Supabase (Optional - for authentication and database)
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**Note**: Copy `.env.example` to `.env` and fill in your API keys.

### 3. Run Database Migrations

Go to Supabase Dashboard → SQL Editor and run:
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_budget_notifications.sql`

### 4. Restart the App

```bash
npm start -- --clear
```

For detailed setup instructions, see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS simulator
- `npm run web` - Run in web browser
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## Project Structure

```
├── src/
│   ├── components/      # Reusable UI components
│   ├── contexts/        # React contexts (Auth, Chat)
│   ├── navigation/      # Navigation configuration
│   ├── screens/         # App screens
│   ├── services/        # API and business logic
│   ├── store/           # Redux store and slices
│   ├── theme/           # Theme configuration
│   └── types/           # TypeScript types
├── lib/                 # External libraries (Supabase)
├── supabase/            # Database migrations
├── assets/              # Images, fonts, etc.
└── App.tsx              # App entry point
```

## Key Technologies

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **Supabase** - Backend and authentication
- **Redux Toolkit** - State management
- **React Navigation** - Navigation
- **Expo Linear Gradient** - UI effects

## Troubleshooting

### SDK Version Mismatch

If you see "Project is incompatible with this version of Expo Go":

**Quick Fix - Run the upgrade script:**
```bash
# On Windows
upgrade.bat

# On Mac/Linux
chmod +x upgrade.sh
./upgrade.sh
```

Or manually:
```bash
# Delete old files
rm -rf node_modules package-lock.json .expo

# Reinstall
npm install
npx expo install --fix
npm start
```

See [UPGRADE_GUIDE.md](./UPGRADE_GUIDE.md) for detailed instructions.

### App won't start

```bash
# Clear cache and restart
npm start -- --clear

# Or reset everything
rm -rf node_modules
npm install
npm start
```

### "Supabase not configured" message

This is normal! The app works without Supabase using mock data. To enable real authentication, follow the Production Setup steps above.

### Metro bundler issues

```bash
# Clear Metro cache
npx expo start --clear

# Or manually
rm -rf .expo
rm -rf node_modules/.cache
```

### File lock errors (Windows)

1. Close VS Code and all terminals
2. Close File Explorer windows in project folder
3. Restart computer
4. Run `upgrade.bat`

### TypeScript errors

```bash
# Restart TypeScript server in your IDE
# Or run diagnostics
npx tsc --noEmit
```

## Development Mode vs Production

### Development (Default)
- ✅ Works out of the box
- ✅ Mock authentication
- ✅ Sample data
- ❌ No data persistence
- ❌ No real authentication

### Production (With Supabase)
- ✅ Real authentication
- ✅ Data persistence
- ✅ User profiles
- ✅ Secure database
- ✅ Real-time updates

## Documentation

- [Quick Start Guide](./QUICK_START.md) - Get started in 5 minutes
- [Supabase Setup](./SUPABASE_SETUP.md) - Complete backend setup
- [Budget Notifications](./BUDGET_NOTIFICATIONS_SETUP.md) - Budget alerts setup
- [AI Chatbot](./AI_CHATBOT_SETUP.md) - AI assistant configuration

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm test -- --watch
```

## Building for Production

### Android

```bash
eas build --platform android
```

### iOS

```bash
eas build --platform ios
```

For detailed build instructions, see [Expo documentation](https://docs.expo.dev/build/introduction/).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Support

- 📖 Documentation: See the docs folder
- 🐛 Issues: Create an issue on GitHub
- 💬 Questions: Check existing issues or create a new one

## Roadmap

- [ ] Social authentication (Google, Apple)
- [ ] Push notifications
- [ ] Image upload for events
- [ ] Vendor reviews and ratings
- [ ] Calendar integration
- [ ] Payment processing
- [ ] Multi-language support
- [ ] Dark mode

## Acknowledgments

- Built with [Expo](https://expo.dev)
- Backend powered by [Supabase](https://supabase.com)
- AI features by [OpenAI](https://openai.com)

---

Made with ❤️ for event planners everywhere
