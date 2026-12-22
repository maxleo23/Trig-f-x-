#!/usr/bin/env bash
# Ponytail build: aapt2 + javac + d8, no Gradle/Capacitor dependencies.
# No native libraries, so the APK installs on 32-bit armeabi-v7a and 64-bit.
set -euo pipefail
cd "$(dirname "$0")"
: "${JAVA_HOME:?set JAVA_HOME to a JDK 17+}"
: "${ANDROID_HOME:?set ANDROID_HOME to the Android SDK}"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
PLATFORM=$(ls -d "$ANDROID_HOME"/platforms/android-* | sort -V | tail -1)
export PATH="$JAVA_HOME/bin:$PATH"
rm -rf build && mkdir -p build/assets build/classes build/dex
cp ../index.html ../style.css ../app.js ../formulas.js build/assets/
mkdir -p build/assets/fonts && cp ../fonts/*.woff2 ../fonts/OFL.txt build/assets/fonts/
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/unsigned.apk -I "$PLATFORM/android.jar" \
  --manifest AndroidManifest.xml -A build/assets \
  --version-code 5 --version-name 1.0.4 build/res.zip
javac -source 17 -target 17 -cp "$PLATFORM/android.jar" -d build/classes \
  src/lk/maxleo/trigmaster/MainActivity.java
"$BT/d8" --lib "$PLATFORM/android.jar" --output build/dex \
  $(find build/classes -name '*.class')
(cd build/dex && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
# Signing key is never committed. Reuse the SAME key for every release or
# Android refuses to install over the previous version. Point TRIG_KEYSTORE
# at the persisted private keystore; a fresh local debug key is only a
# fallback for first-time builds (it will NOT install over other builds).
KEYSTORE="${TRIG_KEYSTORE:-debug.keystore}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -keystore "$KEYSTORE" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=LK" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass pass:android \
  --out trig-master-v1.0.4.apk build/aligned.apk
"$BT/apksigner" verify --print-certs trig-master-v1.0.4.apk
echo "Built trig-master-v1.0.4.apk"
