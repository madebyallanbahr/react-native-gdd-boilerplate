# Installs the NDK and CMake before Gradle, which tries each download only once.
# Only this installation is retried, never the build or the app test.
set -euo pipefail
sdkmanager="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
version=$(sed -n 's/^ndkVersion = "\(.*\)"$/\1/p' node_modules/react-native/gradle/libs.versions.toml)
[[ "$version" =~ ^[0-9.]+$ ]]
ndk="$ANDROID_HOME/ndk/$version"
cmake="$ANDROID_HOME/cmake/3.22.1"

check() {
  local file
  for file in "$ndk"/{source.properties,build/cmake/android.toolchain.cmake,toolchains/llvm/prebuilt/linux-x86_64/bin/clang} "$cmake"/bin/{cmake,ninja}; do
    if [[ ! -s "$file" ]]; then
      echo "Missing or empty: $file"
      return 1
    fi
  done
}

if check; then exit 0; fi
for attempt in 1 2 3; do
  echo "NDK $version install, attempt $attempt of 3"
  if timeout 300 "$sdkmanager" --install "ndk;$version" 'cmake;3.22.1' | tr '\r' '\n' | sed '/%/d;/^ *$/d' && check; then
    echo "NDK ready on attempt $attempt"
    exit 0
  fi
  echo "::warning::Android NDK install failed on attempt $attempt of 3"
  # An incomplete package counts as installed, so remove it before retrying.
  rm -rf "$ndk" "$cmake" "$ANDROID_HOME/.temp" "$ANDROID_HOME/.downloadIntermediates"
  if ((attempt < 3)); then sleep "$((attempt * ${RETRY_DELAY:-15}))"; fi
done
echo '::error::Android NDK install failed after 3 attempts, app not built'
exit 1
