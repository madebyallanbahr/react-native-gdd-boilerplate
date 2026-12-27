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
  device=$(bash scripts/device.sh)
  xcrun simctl bootstatus "$device" -b
  xcrun simctl list devices booted > evidence/device
  xcrun simctl install "$device" "$app"
  # A simulator that just booted can hold a touch for seconds. Open the app until
  # it answers fast twice in a row, for at most two minutes. Tests still run once.
  fast=0
  limit=$((SECONDS + 120))
  while ((fast < 2 && SECONDS < limit)); do
    before=$SECONDS
    xcrun simctl launch --terminate-running-process "$device" "$APP_ID" > /dev/null
    took=$((SECONDS - before))
    echo "launch ${took}s, load $(sysctl -n vm.loadavg)" | tee -a evidence/warmup
    if ((took <= 3)); then fast=$((fast + 1)); else fast=0; fi
    sleep 5
  done
  xcrun simctl terminate "$device" "$APP_ID" || true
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
