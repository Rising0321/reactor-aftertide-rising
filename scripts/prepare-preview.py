"""Regenerate the committed first-frame assets after editing the originals.
Run locally with Pillow, NumPy and meshoptimizer 0.2.30a0. Not used by Vercel.
"""
import struct
from pathlib import Path
import meshoptimizer
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
assets = root / "assets"
out = root / "web" / "preview"
out.mkdir(parents=True, exist_ok=True)

# Preserve the channels of packed normals, sea gradients and noise.
for src in sorted(assets.glob("*.jpg")):
    image = Image.open(src)
    size = {"scan0": 768, "scan1": 640, "sky": 1024, "fir": 384,
            "sea": 384, "noise": 512, "rock": 512, "soil": 512}.get(src.stem, 384)
    image.thumbnail((size, size), Image.Resampling.LANCZOS)
    image.save(out / (src.stem + ".webp"), quality=78, method=6)

# Preserve UV seams and the scanned surface normals while reducing triangle count.
data = (assets / "quarry.bin").read_bytes()
offset = 0
with (out / "quarry.bin").open("wb") as target:
    for ratio in (0.11, 0.085, 0.12):
        n, m = struct.unpack_from("<II", data, offset)
        vertices = np.frombuffer(data, "<i2", n*8, offset+8).reshape(-1, 8)
        indices = np.frombuffer(data, "<u2", m, offset+8+n*16).astype(np.uint32)
        offset += 8 + n*16 + m*2
        reduced = np.empty_like(indices)
        count = meshoptimizer.simplify(
            reduced, indices, vertices[:, :3].astype(np.float32).copy(order="C"),
            target_index_count=int(m*ratio)//3*3, target_error=0.02)
        used, remap = np.unique(reduced[:count], return_inverse=True)
        assert count > 0 and count % 3 == 0 and len(used) < 65536
        target.write(struct.pack("<II", len(used), count))
        target.write(vertices[used].tobytes())
        target.write(remap.astype("<u2").tobytes())
    assert offset == len(data)
