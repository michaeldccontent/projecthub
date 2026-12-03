# Neuro-Box Android release

This build bundles the website's activity code in a local Android WebView. The
Android package ID is `dev.hobbyhub.neurobox`. The owner preview uses a different
ID, so Android can install both.

Build on Linux with JDK 17 or later, Android SDK Platform 35, Build Tools 35.0.0,
and `zip`. Set `ANDROID_HOME` to the SDK path.

```sh
bash android/build.sh 1 1.0.0 Neuro-Box-1.0.0-unsigned.apk
```

Create the production signing key on a machine you control. Keep the keystore
and password in secure backups. Use this same key for every customer release.

```sh
keytool -genkeypair -keystore neurobox-release.p12 -storetype PKCS12 \
    -alias neurobox-release -keyalg RSA -keysize 4096 -validity 10000

"$ANDROID_HOME/build-tools/35.0.0/apksigner" sign \
    --ks neurobox-release.p12 --ks-key-alias neurobox-release \
    --out Neuro-Box-1.0.0.apk Neuro-Box-1.0.0-unsigned.apk

"$ANDROID_HOME/build-tools/35.0.0/apksigner" verify --print-certs Neuro-Box-1.0.0.apk
```

Before selling, install the signed APK on a physical Android phone. Check
offline launch, the full activity list, instrument audio, vibration controls,
and saved progress after closing and reopening. Test a higher-version build
signed with the same key by installing it over the first and verifying data
persists.

Upload the signed APK to the existing Gumroad product and test delivery with
Gumroad's seller test purchase. For updates, increment the Android version
code, sign with the same key, replace the download on the same Gumroad
listing, and notify buyers. Buyers can download and install over the
existing app.
