# Keeps the iPhone simulator from starving the 3-core CI runner.
#   quiet   before boot, turns off Spotlight on the CI machine
#   settle  after boot, waits for the machine to calm down
#   udid    prints the simulator used by the smoke
# A simulator that just booted saturates the runner and can hold a touch for
# seconds: https://github.com/actions/runner-images/issues/15553
set -euo pipefail
udid() {
  xcrun simctl list devices available -j | python3 -c 'import json,sys;print(next(d["udid"] for key, devices in json.load(sys.stdin)["devices"].items() if ".iOS-" in key for d in devices if d["name"].startswith("iPhone")))'
}
# The first sample of top is an average since boot, so use the second.
idle() { top -l 2 -n 0 -s 2 | awk '/CPU usage/ { value = $7 } END { print int(value) }'; }

case "$1" in
  udid) udid ;;
  quiet)
    # Spotlight indexes the new simulator files and nobody searches them.
    # Never change a personal Mac.
    [[ "${CI:-}" == true ]] || { echo 'quiet runs only in CI' >&2; exit 2; }
    sudo mdutil -a -i off > /dev/null 2>&1 || echo 'Spotlight still on'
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
    echo 'Usage: simulator.sh udid|quiet|settle' >&2
    exit 2
    ;;
esac
