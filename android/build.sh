#!/usr/bin/env bash
# Build public/keri.apk: the game inside a small Android app. Needs no Gradle, no Android Studio and no Google server.
#   apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java openjdk-17-jdk-headless
# android/keri.jks signs the app and is not in git. Phones accept an update only when it is signed with the same key.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

LIB=/usr/lib/android-sdk/platforms/android-23/android.jar
KEY=keri.jks
PASS="${KERI_KEY_PASS:-keri-uncle}"
OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT

if [ ! -f "$KEY" ]; then
  [ "${1:-}" = "--new-key" ] || { echo "android/$KEY is missing. Put the key back, or run with --new-key to make a new one (installed copies then cannot update)." >&2; exit 1; }
  keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -alias keri -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Keri" 2>/dev/null
fi

mkdir -p "$OUT/assets/www" "$OUT/classes"
cp -r ../public/{index.html,css,js,assets} "$OUT/assets/www/"
rm -rf "$OUT/assets/www/assets/screenshots"

javac -nowarn -source 8 -target 8 -bootclasspath "$LIB" -d "$OUT/classes" $(find src -name '*.java') 2>&1 | grep -v "^warning\|^[0-9] warning\|^Note" || true
dalvik-exchange --dex --min-sdk-version=24 --output="$OUT/classes.dex" "$OUT/classes"
aapt package -f -M AndroidManifest.xml -S res -A "$OUT/assets" -I "$LIB" -0 arsc -F "$OUT/raw.apk" \
  --min-sdk-version 24 --target-sdk-version 35 --version-code "$(date -u +%y%m%d%H)" --version-name "$(date -u +%Y.%m.%d)"
(cd "$OUT" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 "$OUT/raw.apk" "$OUT/aligned.apk"
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" --min-sdk-version 24 --out ../public/keri.apk "$OUT/aligned.apk"
rm -f ../public/keri.apk.idsig
apksigner verify --min-sdk-version 24 ../public/keri.apk
ls -lh ../public/keri.apk
