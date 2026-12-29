# NativeWind (Tailwind CSS) setup

The React Native Expo frontend has been converted from `StyleSheet.create()` to NativeWind utility classes (`className`). The backend/API and screen behavior have been kept as they were.

## Install and run the mobile app

```bash
cd mobile
npm install
npx expo start -c
```

`npm install` installs NativeWind and Tailwind CSS and refreshes `package-lock.json` for this project.

## Files added for NativeWind

- `mobile/babel.config.js`
- `mobile/metro.config.js`
- `mobile/tailwind.config.js`
- `mobile/global.css`

## Backend environment

Copy `backend/.env.example` to `backend/.env`, then enter your own MongoDB connection string and JWT secret. Never upload `.env` to GitHub.

## Important

If you use a different computer or Wi-Fi network, update `API_URL` in `mobile/src/api.js` to your computer's reachable LAN IP and backend port.
