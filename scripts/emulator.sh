# Installs the Android emulator and system image before the smoke.
# sdkmanager can exit 0 leaving an incomplete package, so check it before use.
# Only this installation is retried, never the app test.
set -euo pipefail
bin="$ANDROID_HOME/cmdline-tools/latest/bin"
package='system-images;android-35;default;x86_64'
image="$ANDROID_HOME/${package//;//}"
emulator="$ANDROID_HOME/emulator"

check() {
  local file avd status=0
  for file in "$emulator"/{emulator,lib/hardware-properties.ini} "$image"/{system.img,vendor.img,ramdisk.img,kernel-ranchu,build.prop,package.xml}; do
    if [[ ! -s "$file" ]]; then
      echo "Missing or empty: $file"
      return 1
    fi
  done
  avd=$(mktemp -d)
  # Not a pipe: with pipefail, a tool that ends before reading "no" would fail.
  ANDROID_AVD_HOME="$avd" "$bin/avdmanager" create avd --force -n probe --package "$package" <<<no || status=1
  rm -rf "$avd"
  return "$status"
}

for attempt in 1 2 3; do
  echo "Emulator install, attempt $attempt of 3"
  if timeout 300 "$bin/sdkmanager" --install emulator "$package" --channel=0 | tr '\r' '\n' | sed '/%/d;/^ *$/d' && check; then
    echo "Emulator ready on attempt $attempt"
    exit 0
  fi
  echo "::warning::Android emulator install failed on attempt $attempt of 3"
  # An incomplete package counts as installed, so remove it before retrying.
  rm -rf "$emulator" "$image" "$ANDROID_HOME/.temp" "$ANDROID_HOME/.downloadIntermediates"
  if ((attempt < 3)); then sleep "$((attempt * ${RETRY_DELAY:-15}))"; fi
done
echo '::error::Android emulator install failed after 3 attempts, app not tested'
exit 1
