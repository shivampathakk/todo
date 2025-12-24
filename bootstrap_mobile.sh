#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

if [ -d "mobile" ]; then
  echo "✅ 'mobile/' already exists. I won't overwrite it."
  echo "If you want to recreate, delete the folder and run again."
  exit 0
fi

echo "➡️  Creating React Native app in ./mobile ..."
npx react-native init mobile

echo "➡️  Installing dependencies ..."
cd mobile
npm i @react-native-firebase/app @react-native-firebase/messaging @notifee/react-native \
  react-native-paper react-native-vector-icons axios \
  @react-native-async-storage/async-storage @react-native-community/datetimepicker

cd "$ROOT_DIR"

echo "➡️  Copying template files into ./mobile ..."
# App.js + index.js
cp -f mobile-template/App.js mobile/App.js
cp -f mobile-template/index.js mobile/index.js

# src/
mkdir -p mobile/src
cp -R mobile-template/src/* mobile/src/

# google-services.json placeholder (you will replace with real file)
mkdir -p mobile/android/app
cp -f mobile-template/android/app/google-services.json mobile/android/app/google-services.json

echo "✅ Done."
echo ""
echo "NEXT:"
echo "1) Replace mobile/android/app/google-services.json with your real Firebase file"
echo "2) Edit mobile/src/api/endpoints.js (YOUR_LAN_IP)"
echo "3) Edit mobile/android/app/src/main/AndroidManifest.xml -> add INTERNET + POST_NOTIFICATIONS"
echo "4) Ensure google-services plugin is applied in Gradle (see root README)"
