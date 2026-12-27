"""One of each kind of sound. Copy it to start the sound of a game.

Usage: python scripts/art/example_sound.py <output>
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from tone import *

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

# Music: at:beats:note, over soft chords. Four seconds at the end die away.
beat = 0.7
song = np.zeros(int((24 * beat + 4) * RATE))
for bar, chord in enumerate(["C3 E4 G4", "A2 E4 A4", "F2 F4 A4", "G2 D4 G4"] * 2):
    low, *rest = chord.split()
    put(song, bar * 3 * beat, bass(pitch(low), beat * 2), 0.3)
    for k in (1, 2):
        for name in rest:
            put(song, (bar * 3 + k) * beat, guitar(pitch(name), beat, 0.8), 0.16)
tune(song, "0:2:G4 2:1:E4 3:3:C5 6:2:A4 8:1:C5 9:3:B4 12:2:G4 14:1:C5 15:3:A4 18:1:F4 19:1:A4 20:1:B4 21:3:C5", beat, piano, 0.4)
track(OUT / "music-example.mp3", room(song, 1.6, 0.28), -21)

# The place: wide noise that breathes, silent at both ends.
air = band(rng.normal(size=12 * RATE), 90, 420, 1) * (0.7 + 0.3 * np.sin(time(12)))
track(OUT / "room-example.mp3", fade(air, 1.2, 1.2), -34, 48)

# The touch: what the finger moves, and the mood of who speaks.
effect(OUT / "touch-glass.wav", ring(((2350, 1, 0.07), (3920, 0.5, 0.05), (700, 0.6, 0.02)), 0.4))
effect(OUT / "touch-cloth.wav", scrape(0.34, 350, 2600, 3), -21)
effect(OUT / "voice-example.wav", voice("ma o ma e a".split(), 150, 0.14, 0.06, 0.02))
