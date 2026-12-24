"""Packs Blender's output for the website. Usage: python pack.py <render folder> <public/island> [view ...]
For each view it writes the day and night pictures, the height of every point, and a grid of distances."""
import json, math, os, sys
import bpy, numpy as np
from PIL import Image
src, out, only = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(f"{out}/s", exist_ok=True)
N = 201
code = lambda z, a, b: np.round(np.clip((z - a) / (b - a), 0, 1) * 255).astype("u1")
for view in only or json.load(open(os.path.join(os.path.dirname(__file__) or ".", "views.json"))):
    if not os.path.exists(f"{src}/{view}-day.png") or not os.path.exists(f"{src}/{view}_pos/Image0001.exr"): continue
    im = bpy.data.images.load(os.path.abspath(f"{src}/{view}_pos/Image0001.exr")); S = im.size[0]
    pos = np.array(im.pixels, dtype="f4").reshape(S, S, -1)[::-1, :, :3]; bpy.data.images.remove(im)
    cam = json.load(open(f"{src}/{view}.json")); loc = np.array(cam["loc"])
    sky = np.abs(pos).sum(-1) == 0
    dist = np.linalg.norm(pos - loc, axis=-1); dist[sky] = 380
    if view == "light" or view == "hero":
        k = np.hypot(pos[..., 0] - 2.2, pos[..., 1] - 1.35) < .3; print("lighthouse top", view, pos[..., 2][k].max())
    ix = np.round(np.linspace(0, S - 1, N)).astype(int)
    (np.clip(np.log(dist[np.ix_(ix, ix)] / .5) / 6.6846, 0, 1) * 65535).astype("<u2").tofile(f"{out}/{view}.bin")
    for folder, size, q in ((out, S, 80), (f"{out}/s", min(S, 1000), 76)):
        for st in ("day", "night"):
            p = f"{src}/{view}-{st}.png"
            a = Image.open(p if os.path.exists(p) else f"{src}/{view}-day.png").convert("RGB")
            if not os.path.exists(p): a = Image.fromarray((np.asarray(a) * [.12, .17, .28]).astype("u1"))
            a.resize((size, size), Image.LANCZOS).save(f"{folder}/{view}-{st}.webp", quality=q, method=6)
        h = size // 2; j = ((np.arange(h) + .5) * S / h).astype(int)
        z = (pos[..., 2][np.ix_(j, j)] + pos[..., 2][np.ix_(np.maximum(0, j - 1), np.maximum(0, j - 1))]) / 2 if S >= h * 2 else pos[..., 2][np.ix_(j, j)]
        rgb = np.stack([code(z, -3.2, -.4), code(z, -.4, .5), code(z, .5, 1.4)], -1); rgb[sky[np.ix_(j, j)]] = (0, 0, 255)
        Image.fromarray(rgb).save(f"{folder}/{view}-h.webp", lossless=True, quality=100, method=6)
    print("packed", view)
