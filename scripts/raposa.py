# Only for the evidence build: opens the game on phase 2 and plays by itself.
from pathlib import Path

Path('src/app/index.tsx').write_text(
    "import { Redirect } from 'expo-router';\n"
    "export default function Index() {\n  return <Redirect href=\"/caixa\" />;\n}\n")
p = Path('src/app/caixa.tsx')
s = p.read_text()
def swap(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
swap('  track,\n', '  track,\n  under,\n')
swap('begin(0, initial.assisted)', 'begin(1, initial.assisted)')
swap("    if (next.stage === 'done') setMode('over');\n", """    if (next.stage === 'done') setMode('over');
    const now = box.current;
    if (now.stage !== 'play' || now.lock > 0) return;
    const key = now.level;
    const at = under(now);
    const fox = now.pins.includes(7);
    const heard = pilot.current;
    if (heard.level !== key) Object.assign(heard, { level: key, wait: 0, did: 0 });
    if (fox) heard.wait += count;
    // With the fox in colour: dance, pause, dance again, then one miss.
    if (heard.did === 0 && heard.wait > 90) {
      heard.did = 1;
      setMode('paused');
      setTimeout(() => setMode('playing'), 2500);
    } else if (heard.did === 1 && heard.wait > 700 && at < 0) {
      heard.did = 2;
      touch();
    } else if (at >= 0 && !now.pins.includes(at)) {
      // One note waits until pause and miss are done.
      if (at !== 0 || heard.did === 2) touch();
    }
""")
swap("  const running = mode ===", "  const pilot = useRef({ level: -1, wait: 0, did: 0 });\n  const running = mode ===")
p.write_text(s)
