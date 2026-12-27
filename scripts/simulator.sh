# Keeps the iPhone simulator from starving the 3-core CI runner.
#   slim    before boot, stops idle services the game never uses
#   settle  after boot, waits for the machine to calm down
#   udid    prints the simulator used by the smoke
# A simulator that just booted saturates the runner and can hold a touch for
# seconds: https://github.com/actions/runner-images/issues/15553
# Service list adapted from appium/appium-workflows (Apache-2.0), slim-simulator.
set -euo pipefail
udid() {
  xcrun simctl list devices available -j | python3 -c 'import json,sys;print(next(d["udid"] for key, devices in json.load(sys.stdin)["devices"].items() if ".iOS-" in key for d in devices if d["name"].startswith("iPhone")))'
}
# The first sample of top is an average since boot, so use the second.
idle() { top -l 2 -n 0 -s 2 | awk '/CPU usage/ { value = $7 } END { print int(value) }'; }

case "$1" in
  udid) udid ;;
  slim)
    # launchd reads this file only at boot. Never touch a personal simulator.
    [[ "${CI:-}" == true ]] || { echo 'slim runs only in CI' >&2; exit 2; }
    folder="$HOME/Library/Developer/CoreSimulator/Devices/$(udid)/data/var/db/com.apple.xpc.launchd"
    mkdir -p "$folder"
    # Spotlight indexes the new simulator files and nobody searches them.
    sudo mdutil -a -i off > /dev/null 2>&1 || true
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
    # Load counts stuck threads and stays high on an idle machine, so read CPU.
    calm=0
    limit=$((SECONDS + ${SETTLE_LIMIT:-240}))
    while ((calm < 2)); do
      free=$(idle)
      echo "${SECONDS}s cpu free ${free}%"
      if ((free >= 40)); then calm=$((calm + 1)); else calm=0; fi
      if ((calm < 2 && SECONDS >= limit)); then
        echo '::warning::Simulator still busy. Testing anyway.'
        break
      fi
      sleep "${SETTLE_PAUSE:-5}"
    done
    # sed reads everything. With head, ps dies of a broken pipe and stops the job.
    ps -Aro %cpu,comm | sed -n '1,12p'
    ;;
  *)
    echo 'Usage: simulator.sh udid|slim|settle' >&2
    exit 2
    ;;
esac
