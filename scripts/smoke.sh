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
maestro test --debug-output evidence --test-output-dir evidence -e APP_ID="$APP_ID" .maestro/signal.yaml 2>&1 | tee evidence/maestro.log
