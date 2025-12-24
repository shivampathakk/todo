$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

if (Test-Path "mobile") {
  Write-Host "✅ 'mobile/' already exists. I won't overwrite it."
  Write-Host "If you want to recreate, delete the folder and run again."
  exit 0
}

Write-Host "➡️  Creating React Native app in ./mobile ..."
npx react-native init mobile

Write-Host "➡️  Installing dependencies ..."
Set-Location "$root\mobile"
npm i @react-native-firebase/app @react-native-firebase/messaging @notifee/react-native `
  react-native-paper react-native-vector-icons axios `
  @react-native-async-storage/async-storage @react-native-community/datetimepicker

Set-Location $root

Write-Host "➡️  Copying template files into ./mobile ..."
Copy-Item -Force "$root\mobile-template\App.js" "$root\mobile\App.js"
Copy-Item -Force "$root\mobile-template\index.js" "$root\mobile\index.js"

if (-not (Test-Path "$root\mobile\src")) { New-Item -ItemType Directory "$root\mobile\src" | Out-Null }
Copy-Item -Recurse -Force "$root\mobile-template\src\*" "$root\mobile\src\"

if (-not (Test-Path "$root\mobile\android\app")) { New-Item -ItemType Directory "$root\mobile\android\app" -Force | Out-Null }
Copy-Item -Force "$root\mobile-template\android\app\google-services.json" "$root\mobile\android\app\google-services.json"

Write-Host "✅ Done."
Write-Host ""
Write-Host "NEXT:"
Write-Host "1) Replace mobile/android/app/google-services.json with your real Firebase file"
Write-Host "2) Edit mobile/src/api/endpoints.js (YOUR_LAN_IP)"
Write-Host "3) Edit mobile/android/app/src/main/AndroidManifest.xml -> add INTERNET + POST_NOTIFICATIONS"
Write-Host "4) Ensure google-services plugin is applied in Gradle (see root README)"
