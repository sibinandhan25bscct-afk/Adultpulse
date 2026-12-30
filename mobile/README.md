# AdultPulse Mobile

Expo React Native app for Android and iOS, written in TypeScript.

## Structure

- `src/components` - reusable UI components
- `src/navigation` - React Navigation configuration
- `src/screens` - application screens
- `src/services` - external service clients
- `src/config` - environment and runtime configuration
- `assets` - application icons and images

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run typecheck
npm start
```

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `.env`.
The anon/public key is intended for client-side use; never use or commit a
Supabase service-role key.

## Validation

```powershell
npm run check
npx expo export --platform android --output-dir dist/android
npm run android
```
