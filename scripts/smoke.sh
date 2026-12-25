set -euo pipefail
if [[ "$1" == android ]]; then
  adb shell getprop ro.build.fingerprint > evidence/device
  adb install android/app/build/outputs/apk/release/app-release.apk
  adb shell svc wifi disable
  adb shell svc data disable
  adb shell ip route > evidence/routes
  if grep -q '^default' evidence/routes; then exit 1; fi
  trap 'adb logcat -d > evidence/logcat.log' EXIT
else
  app=$(find build/ios/Build/Products/Release-iphonesimulator -maxdepth 1 -name '*.app' -print -quit)
  python3 scripts/permissions.py "$app" | tee evidence/privacy.log
  device=$(xcrun simctl list devices available -j | python3 -c 'import json,sys;print(next(d["udid"] for key, devices in json.load(sys.stdin)["devices"].items() if ".iOS-" in key for d in devices if d["name"].startswith("iPhone")))')
  xcrun simctl bootstatus "$device" -b
  xcrun simctl list devices booted > evidence/device
  xcrun simctl install "$device" "$app"
  # Cold XCUITest startup can take several minutes on hosted simulators.
  export MAESTRO_DRIVER_STARTUP_TIMEOUT=480000
fi
maestro test --debug-output evidence --test-output-dir evidence -e APP_ID="$APP_ID" .maestro 2>&1 | tee evidence/maestro.log

# DEV-01: same build with system text at about 200%.
if [[ "$1" == android ]]; then
  adb shell settings put system font_scale 2.0
  adb shell settings get system font_scale | tee evidence/text-size
  grep -qx '2.0' evidence/text-size
else
  xcrun simctl ui "$device" content_size accessibility-large
  xcrun simctl ui "$device" content_size | tee evidence/text-size
  grep -qx 'accessibility-large' evidence/text-size
fi
mkdir -p evidence/large
maestro test --debug-output evidence/large --test-output-dir evidence/large -e APP_ID="$APP_ID" .maestro/ampliado 2>&1 | tee evidence/maestro-large.log

node scripts/statusbar.mjs "$1" evidence | tee evidence/statusbar.log
