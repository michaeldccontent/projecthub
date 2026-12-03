#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 3 || ! $1 =~ ^[1-9][0-9]*$ ]]; then
    echo "Usage: bash android/build.sh VERSION_CODE VERSION_NAME OUTPUT.apk" >&2
    exit 2
fi

root="$(cd "$(dirname "$0")/.." && pwd)"
sdk="${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK directory}"
tools="${ANDROID_BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
platform="$sdk/platforms/android-35/android.jar"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{assets/neuro-box/app,res/drawable,classes,dex}

cp "$root"/neuro-box/app/* "$work/assets/neuro-box/app/"
cp "$work/assets/neuro-box/app/icon-192.png" "$work/res/drawable/icon.png"
# The APK supplies its own offline assets.
sed -i '/if ("serviceWorker" in navigator)/,$d' "$work/assets/neuro-box/app/startup.js"
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link -I "$platform" --manifest "$root/android/AndroidManifest.xml" \
    --version-code "$1" --version-name "$2" -A "$work/assets" \
    -o "$work/unsigned.apk" "$work/res.zip"

if [[ -n ${ANDROID_ECJ_JAR:-} ]]; then
    java -jar "$ANDROID_ECJ_JAR" -1.8 -nowarn -proc:none -bootclasspath "$platform" \
        -d "$work/classes" "$root/android/MainActivity.java"
else
    javac --release 8 -classpath "$platform" -d "$work/classes" "$root/android/MainActivity.java"
fi
(cd "$work/classes" && zip -qr "$work/classes.zip" .)
"$tools/d8" --min-api 26 --lib "$platform" --output "$work/dex" "$work/classes.zip"
(cd "$work/dex" && zip -qj "$work/unsigned.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/unsigned.apk" "$3"
