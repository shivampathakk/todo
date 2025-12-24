# Android edits after bootstrapping `mobile/`

After `bootstrap_mobile.*` creates the RN project, do these 2 edits:

## 1) AndroidManifest permissions
File:
- `mobile/android/app/src/main/AndroidManifest.xml`

Add inside `<manifest>`:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```

## 2) Google Services Gradle plugin
Make sure google services classpath exists:

File:
- `mobile/android/build.gradle`

Add in `dependencies`:
```gradle
classpath("com.google.gms:google-services:4.4.0")
```

File:
- `mobile/android/app/build.gradle`

Add at bottom:
```gradle
apply plugin: "com.google.gms.google-services"
```
