set -euo pipefail
: "${EXPO_TOKEN:?}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
version=$(node -p "require('./package.json').version")
eas build --platform all --profile production --non-interactive --wait --json > "$tmp/builds.json"
mkdir receipt
for platform in android ios; do
  jq -e --arg platform "$platform" --arg sha "$GITHUB_SHA" --arg version "$version" '
    map(select((.platform|ascii_downcase) == $platform and .gitCommitHash == $sha
      and .status == "FINISHED" and .appVersion == $version and .buildProfile == "production"
      and .appBuildVersion and .id)) | if length == 1 then .[0] else error("build divergente") end
  ' "$tmp/builds.json" > "$tmp/build.json"
  url=$(jq -er '.artifacts.applicationArchiveUrl // .artifacts.buildUrl' "$tmp/build.json")
  curl --proto '=https' --proto-redir '=https' -fsSL "$url" -o "$tmp/$platform"
  digest=$(shasum -a 256 "$tmp/$platform" | cut -d' ' -f1)
  jq --arg digest "$digest" '{id,platform,gitCommitHash,appVersion,appBuildVersion,sha256:$digest}' "$tmp/build.json" > "receipt/$platform.json"
done
jarsigner -verify "$tmp/android" | grep 'jar verified'
curl -fsSL https://github.com/google/bundletool/releases/download/1.18.3/bundletool-all-1.18.3.jar -o "$tmp/bundletool.jar"
java -jar "$tmp/bundletool.jar" dump manifest --bundle="$tmp/android" > "$tmp/manifest.xml"
python3 scripts/permissions.py "$tmp/manifest.xml" > receipt/permissions.txt
unzip -q "$tmp/ios" -d "$tmp/ipa"
codesign --verify --deep --strict "$tmp"/ipa/Payload/*.app
python3 scripts/permissions.py "$tmp"/ipa/Payload/*.app signed > receipt/privacy.txt
