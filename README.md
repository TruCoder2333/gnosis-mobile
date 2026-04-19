# gnosis mobile

React Native (Expo) mobile client for the gnosis AI learning platform.
Same features as the web app — AI-generated courses, lesson viewer, quizzes, tutor chat — running on Android and iOS from a single TypeScript codebase.

**Related repos**
- [gnosis-api](https://github.com/TruCoder2333/gnosis-api) — FastAPI backend (run this first)
- [gnosis-web](https://github.com/TruCoder2333/gnosis) — React web frontend

---

## Quick start with Docker (recommended)

The fastest way to get the Expo dev server running without installing Node locally.

### 1 — Make sure the backend is running

```bash
# In the gnosis-api repo
docker compose up --build
```

The API must be reachable before the app can generate courses or chat.

### 2 — Configure

```bash
cp .env.example .env
```

Edit `.env`:
- **Physical device (Expo Go)** — set `API_URL` to your machine's LAN IP, e.g. `http://192.168.1.42:8000`, and keep `EXPO_START_MODE=--tunnel`
- **Android emulator** — `API_URL=http://10.0.2.2:8000` and `EXPO_START_MODE=--lan`
- **iOS simulator** — `API_URL=http://localhost:8000` and `EXPO_START_MODE=--localhost`

### 3 — Build and start

```bash
docker compose up --build
```

The first build takes ~2 minutes (installs npm deps). Subsequent starts are fast thanks to the `mobile_node_modules` named volume.

### 4 — Open on your device

- **Physical phone**: install [Expo Go](https://expo.dev/go), then scan the QR code printed in the terminal.
- **Android emulator**: press `a` in the terminal (or `docker compose exec mobile npx expo start --android`).
- **iOS simulator** (macOS only): press `i`.

Hot reload is active — save any file and the app updates instantly.

### Stop

```bash
docker compose down
```

---

## Manual start (without Docker)

### Prerequisites

| Tool | Install |
|------|---------|
| Node.js 18+ | [nodejs.org](https://nodejs.org) |
| Expo Go app | App Store / Play Store |
| Android Studio | for the Android emulator |

### 1 — Clone and install

```bash
git clone https://github.com/TruCoder2333/gnosis-mobile
cd gnosis-mobile
npm install
```

### 2 — Point at the backend

Open `src/api/config.ts` and set `API_BASE_URL` to wherever the gnosis backend is running:

| Scenario | URL |
|----------|-----|
| Android emulator (host machine) | `http://10.0.2.2:8000` ← default |
| iOS simulator | `http://localhost:8000` |
| Physical phone (same Wi-Fi) | `http://192.168.x.x:8000` — use your machine's LAN IP |
| Deployed backend | `https://your-domain.com` |

Alternatively create a `.env` file:

```
EXPO_PUBLIC_API_URL=http://192.168.1.42:8000
```

The gnosis backend must be running before you launch the app.
See the [gnosis desktop repo](https://github.com/TruCoder2333/gnosis) for how to start it with Docker:

```bash
# In the gnosis desktop repo
docker compose up
```

### 3 — Start the dev server

```bash
npx expo start
```

This prints a QR code and opens Expo Dev Tools in your browser.

---

## Testing options

### Option A — Physical phone with Expo Go (easiest, no setup)

1. Install **Expo Go** on your phone (iOS App Store or Google Play Store).
2. Run `npx expo start`.
3. **Android**: scan the QR code in the terminal with the Expo Go app.  
   **iOS**: scan it with the Camera app — it will open Expo Go automatically.
4. The app loads on your phone. It hot-reloads on every save.

> Your phone and dev machine must be on the **same Wi-Fi network**.  
> Set `API_BASE_URL` to your machine's LAN IP (e.g. `192.168.1.42`) — `localhost` on a phone means the phone itself.

### Option B — Android emulator

1. Install [Android Studio](https://developer.android.com/studio).
2. Open **AVD Manager** → create a virtual device (e.g. Pixel 8, API 34).
3. Start the emulator.
4. Run:
   ```bash
   npx expo start --android
   ```
   Expo will automatically install and open the app in the emulator.

> The emulator maps `10.0.2.2` → your host machine, so `http://10.0.2.2:8000` reaches the backend running on your PC.

### Option C — iOS simulator (macOS only)

```bash
npx expo start --ios
```

Requires Xcode installed. The simulator maps `localhost` → your Mac, so `http://localhost:8000` works directly.

### Option D — EAS Build (cloud build, physical device, no Mac needed for iOS)

Build a preview `.apk` / `.ipa` in Expo's cloud and install it on a real device:

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to your Expo account (free)
eas login

# Build for Android (produces an installable .apk)
eas build --platform android --profile preview

# Build for iOS (produces a .ipa you can install via TestFlight or direct link)
eas build --platform ios --profile preview
```

Expo sends you a link to download and install the build on a physical device. No Mac required for the Android build. For iOS you need an Apple Developer account ($99/year).

---

## Project structure

```
gnosis-mobile/
├── app/                        # Expo Router file-based navigation
│   ├── _layout.tsx             # Root layout (StatusBar, Stack navigator)
│   ├── (tabs)/                 # Bottom tab navigator
│   │   ├── _layout.tsx         # Tab bar config
│   │   ├── index.tsx           # Dashboard
│   │   ├── courses.tsx         # Course list
│   │   ├── create.tsx          # Create course form
│   │   └── progress.tsx        # Global progress
│   └── course/
│       ├── [id].tsx            # Course overview
│       └── [id]/
│           ├── learn.tsx       # Lesson viewer + AI tutor chat
│           ├── evaluate.tsx    # Quiz / evaluation
│           └── progress.tsx    # Per-course progress
├── src/
│   ├── api/
│   │   ├── config.ts           # Backend URL (edit this)
│   │   └── client.ts           # Typed fetch wrappers
│   ├── components/             # Shared UI: Card, Badge, ProgressBar
│   ├── store/
│   │   └── useCourseStore.ts   # In-memory state (courses, progress, quiz answers)
│   └── types/
│       └── index.ts            # TypeScript interfaces — mirrors the desktop app + backend
├── global.css                  # NativeWind Tailwind entry
├── tailwind.config.js
├── metro.config.js
├── babel.config.js
└── app.json                    # Expo app config
```

---

## Keeping types in sync with the desktop app

`src/types/index.ts` mirrors the interfaces in the desktop frontend (`frontend/src/App.tsx`) and the backend Pydantic models (`backend/app/api/courses.py`).

If you add a field to the backend, update all three:
1. `backend/app/api/courses.py` — Pydantic model
2. `frontend/src/App.tsx` — web interface
3. `gnosis-mobile/src/types/index.ts` — mobile interface

---

## State persistence

The current store (`useCourseStore.ts`) is in-memory — data is lost when the app is closed.

To persist courses and progress across sessions, replace the store with:
- **[Zustand](https://github.com/pmndrs/zustand)** + `zustand/middleware` `persist` with `AsyncStorage`
- **[MMKV](https://github.com/mrousavy/react-native-mmkv)** for fast synchronous storage

---

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `EXPO_PUBLIC_API_URL` | `http://10.0.2.2:8000` | Backend base URL |

Expo exposes variables prefixed with `EXPO_PUBLIC_` to the client bundle. Put them in a `.env` file at the project root (already gitignored).
