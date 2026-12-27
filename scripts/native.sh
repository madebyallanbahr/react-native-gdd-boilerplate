# Builds the Release app of the smoke, or refreshes only its JavaScript.
#   key ios|android      names the native shell for this commit
#   compile ios|android  full build, then saves the shell without JavaScript
#   repack ios|android   puts this commit's JavaScript in the saved shell
# The shell never holds a bundle, so old game code cannot be tested by mistake.
set -euo pipefail
mode="$1"
platform="$2"
shell="build/shell/$platform"
apk=android/app/build/outputs/apk/release/app-release.apk
products=build/ios/Build/Products/Release-iphonesimulator

case "$mode-$platform" in
  key-*)
    print=$(pnpm exec fingerprint fingerprint:generate --platform "$platform" | node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).hash')
    [[ "$print" =~ ^[a-f0-9]{40}$ ]]
    if [[ "$platform" == ios ]]; then tools=$(xcodebuild -version); else tools=$(java -version 2>&1); fi
    recipe=$(printf '%s' "$tools" | cat - scripts/native.sh | node -p 'require("crypto").createHash("sha256").update(require("fs").readFileSync(0)).digest("hex").slice(0, 12)')
    echo "native-$platform-$print-$recipe"
    ;;
  compile-android)
    android/gradlew -p android :app:assembleRelease -PreactNativeArchitectures=x86_64 --max-workers 2 --stacktrace 2>&1 | tee evidence/gradle.log
    rm -rf "$shell" && mkdir -p "$shell"
    cp "$apk" "$shell/app.apk"
    zip -qd "$shell/app.apk" assets/index.android.bundle
    ;;
  compile-ios)
    (cd ios && pod install 2>&1 | tee ../evidence/pods.log)
    xcodebuild -workspace ios/Signaldev.xcworkspace -scheme Signaldev -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath build/ios ONLY_ACTIVE_ARCH=YES ARCHS=arm64 COMPILER_INDEX_STORE_ENABLE=NO DEBUG_INFORMATION_FORMAT=dwarf build 2>&1 | tee evidence/xcode.log
    rm -rf "$shell" && mkdir -p "$shell"
    ditto "$products/Signaldev.app" "$shell/Signaldev.app"
    rm "$shell/Signaldev.app/main.jsbundle"
    ;;
  repack-android)
    mkdir -p "$(dirname "$apk")"
    tools=$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 | sort -V | tail -1)
    pnpm exec repack-app --platform android --source-app "$shell/app.apk" --android-build-tools-dir "$tools" --embed-bundle-assets --output "$apk" . 2>&1 | tee evidence/repack.log
    unzip -l "$apk" assets/index.android.bundle | tee -a evidence/repack.log
    ;;
  repack-ios)
    mkdir -p "$products"
    pnpm exec repack-app --platform ios --source-app "$shell/Signaldev.app" --embed-bundle-assets --output "$PWD/$products/Signaldev.app" . 2>&1 | tee evidence/repack.log
    test -s "$products/Signaldev.app/main.jsbundle"
    codesign --force --sign - --preserve-metadata=entitlements "$products/Signaldev.app"
    ;;
  *)
    echo "Usage: native.sh key|compile|repack android|ios" >&2
    exit 2
    ;;
esac
