# Keeps the iPhone simulator from starving the 3-core CI runner.
#   slim    before boot, stops idle services the game never uses
#   settle  after boot, waits for the machine to calm down
#   udid    prints the simulator used by the smoke
# A simulator that just booted takes the load above 400 and can hold a touch for
# seconds: https://github.com/actions/runner-images/issues/15553
# Service list adapted from appium/appium-workflows (Apache-2.0), slim-simulator.
set -euo pipefail
udid() {
  xcrun simctl list devices available -j | python3 -c 'import json,sys;print(next(d["udid"] for key, devices in json.load(sys.stdin)["devices"].items() if ".iOS-" in key for d in devices if d["name"].startswith("iPhone")))'
}
load() { sysctl -n vm.loadavg | awk '{ print int($2) }'; }

case "$1" in
  udid) udid ;;
  slim)
    # launchd reads this file only at boot. Never touch a personal simulator.
    [[ "${CI:-}" == true ]] || { echo 'slim runs only in CI' >&2; exit 2; }
    folder="$HOME/Library/Developer/CoreSimulator/Devices/$(udid)/data/var/db/com.apple.xpc.launchd"
    mkdir -p "$folder"
    python3 - "$folder/disabled.plist" <<'PY'
import pathlib, plistlib, sys

file = pathlib.Path(sys.argv[1])
names = '''
apsd assistantd assistant_cdmd assistant_service biomed biomesyncd
callintelligenced chronod cloudphotod contacts.postersyncd corespotlightservice
diagnosticextensionsd financed finhealthd fitnessintelligenced
GeoServices.MapsOfflineServices healthappd healthcontentd healthd healtheventsd
healthrecordsd homed icloudmailagent icloudsubscriptionoptimizerd
intelligencecontextd intelligenceflowd intelligenceplatformd intelligencetasksd
knowledgeconstructiond Maps.geocorrectiond Maps.mapspushd Maps.mapssyncd
maps.destinationd mediaanalysisd mediaanalysisd.service nanomapscd nanonewscd
newsd photoanalysisd photos.ImageConversionService photos.VideoConversionService
RemoteManagementAgent remotemanagementd ScreenTimeAgent ScreenTimeSettingsAgent
siri.acousticsignature siri.context.service siriactionsd siriinferenced
siriknowledged sirittsd spotlightknowledged spotlightknowledged.updater suggestd
tipsd
'''.split()
jobs = plistlib.loads(file.read_bytes()) if file.exists() else {}
jobs.update({'com.apple.' + name: True for name in names})
file.write_bytes(plistlib.dumps(jobs))
print(len(names), 'idle simulator services disabled')
PY
    ;;
  settle)
    limit=$((SECONDS + ${SETTLE_LIMIT:-480}))
    while now=$(load) && ((now >= 60)); do
      echo "${SECONDS}s load $now"
      if ((SECONDS >= limit)); then
        echo "::warning::Simulator still busy, load $now. Testing anyway."
        break
      fi
      sleep "${SETTLE_PAUSE:-10}"
    done
    echo "${SECONDS}s load $now, testing"
    ps -Aro %cpu,comm | head -12
    ;;
  *)
    echo 'Usage: simulator.sh udid|slim|settle' >&2
    exit 2
    ;;
esac
