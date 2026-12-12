"""Assemble native-rendered GIF states without external dependencies."""
from pathlib import Path
import struct

ROOT = Path(__file__).resolve().parent


def image_block(path):
    data = path.read_bytes()
    assert data[:6] in (b"GIF87a", b"GIF89a")
    packed = data[10]
    palette_end = 13 + (3 * 2 ** ((packed & 7) + 1) if packed & 128 else 0)
    global_palette = data[13:palette_end]
    position = palette_end
    while data[position] != 0x2C:
        assert data[position] == 0x21
        position += 2
        while data[position]:
            position += data[position] + 1
        position += 1
    descriptor = bytearray(data[position:position + 10])
    position += 10
    if descriptor[9] & 128:
        palette_length = 3 * 2 ** ((descriptor[9] & 7) + 1)
        palette = data[position:position + palette_length]
        position += palette_length
    else:
        palette = global_palette
        descriptor[9] = (descriptor[9] & 0x78) | 128 | (packed & 7)
    start = position
    position += 1  # LZW minimum code size
    while data[position]:
        position += data[position] + 1
    return bytes(descriptor) + palette + data[start:position + 1]


# Four distinct keystrokes, then a long readable hold; a quiet reset.
def state_at(time):
    count = sum(time >= event for event in (800, 1080, 1360, 1640))
    if time >= 4480:
        count = 0
    visible = int(time % 640 < 320)
    # Keep the cursor visible during active keystrokes.
    if 800 <= time < 1920:
        visible = 1
    return count, visible


events = sorted(set([0, 4800, 800, 1080, 1360, 1640, 1920, 4480] + list(range(320, 4800, 320))))
output = bytearray(b"GIF89a")
output += struct.pack("<HHBBB", 640, 200, 0x70, 0, 0)
output += b"\x21\xff\x0bNETSCAPE2.0\x03\x01\x00\x00\x00"
frame_count = 0
for start, end in zip(events, events[1:]):
    count, visible = state_at(start)
    duration = (end - start) // 10
    output += b"\x21\xf9\x04\x04" + struct.pack("<H", duration) + b"\x00\x00"
    output += image_block(ROOT / f"frame-{count}-{visible}.gif")
    frame_count += 1
output += b"\x3b"
target = ROOT / "infinite-progress.gif"
target.write_bytes(output)
assert sum((end - start) for start, end in zip(events, events[1:])) == 4800
print(f"Saved {target.name}: {frame_count} frames, 4800 ms, {len(output)} bytes")
