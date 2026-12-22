# Trig Master — Android app

Offline WebView wrap of the web app in the repo root. No login, no
internet permission, no native libraries — installs on 32-bit
armeabi-v7a (e.g. Infinix Smart 8 Pro, Android 13 Go) and 64-bit.
Progress is stored on-device via localStorage.

Build (needs JDK 17+ and Android SDK build-tools + a platform):

```sh
export JAVA_HOME=/path/to/jdk
export ANDROID_HOME=/path/to/sdk
./build.sh   # produces trig-master-v1.0.1.apk, debug-signed
```

The debug keystore is generated locally by the script and gitignored;
use a proper release keystore before any Play Store upload.
