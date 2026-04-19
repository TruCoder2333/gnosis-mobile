# gnosis-mobile — Expo dev server
# Runs the Metro bundler inside Docker.
# Physical devices connect via --tunnel (Expo's relay); emulators use --lan.
FROM node:20-alpine

# ngrok is required for --tunnel mode
RUN apk add --no-cache git && \
    npm install -g @expo/ngrok@^4.1.0

WORKDIR /app

# Install dependencies first (layer cache)
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

EXPOSE 8081 19000 19001 19002

# Default: tunnel mode so physical devices can connect without LAN config.
# Override in docker-compose with EXPO_START_MODE=--lan for emulator use.
CMD ["sh", "-c", "npx expo start ${EXPO_START_MODE:---tunnel}"]
