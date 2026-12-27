# Prints the iPhone simulator used by the smoke, so CI can boot it early.
set -euo pipefail
xcrun simctl list devices available -j | python3 -c 'import json,sys;print(next(d["udid"] for key, devices in json.load(sys.stdin)["devices"].items() if ".iOS-" in key for d in devices if d["name"].startswith("iPhone")))'
