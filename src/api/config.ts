/**
 * Backend URL configuration.
 *
 * Development:
 *   - Physical device via Expo Go  → set to your machine's LAN IP, e.g. http://192.168.1.42:8000
 *   - Android emulator             → http://10.0.2.2:8000  (emulator loopback to host)
 *   - iOS simulator                → http://localhost:8000
 *
 * Production:
 *   - Set to your deployed backend URL, e.g. https://api.gnosis.example.com
 *
 * Tip: create a .env file and use expo-constants or a config plugin to inject
 * the URL at build time so you never have to edit this file manually.
 */

// Change this to your machine's LAN IP when testing on a physical device
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000'
