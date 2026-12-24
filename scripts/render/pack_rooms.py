"""Packs the room and food pictures. Usage: python pack_rooms.py <render folder> <public folder> [room ...]
The window glass stays transparent, so the live sea shows through. The cards get a still sea instead."""
import os, sys
import numpy as np
from PIL import Image
src, out, only = sys.argv[1], sys.argv[2], sys.argv[3:]
for k in ("low", "high"):
    p = f"{src}/plate-{k}.png"
    if os.path.exists(p): Image.open(p).convert("RGB").save(f"{out}/table/{k}.webp", quality=80, method=6)
for r in only or ("causeway", "pool", "loft", "lamp"):
    for f in ("w", "t"):
        for s in ("day", "night"): Image.open(f"{src}/{r}-{f}-{s}.png").save(f"{out}/rooms/{r}-{f}-{s}.webp", quality=80, method=6)
    room = Image.open(f"{src}/{r}-w-day.png").convert("RGBA")
    view = Image.open(f"{out}/posters/w-{r}-w.webp").convert("RGB")
    box = room.getchannel("A").point(lambda a: 255 if a < 128 else 0).getbbox()
    # Fit the sea behind the window.
    w, h = box[2] - box[0], box[3] - box[1]; k = max(w / view.width, h / view.height) * 1.12
    sea = view.resize((round(view.width * k), round(view.height * k)), Image.LANCZOS)
    card = Image.new("RGB", room.size); card.paste(sea, (box[0] - (sea.width - w) // 2, box[1] - (sea.height - h) // 2)); card.paste(room, (0, 0), room)
    c = card.resize((1200, 750), Image.LANCZOS)
    c.save(f"{out}/rooms/{r}.webp", quality=82, method=6); c.resize((192, 120), Image.LANCZOS).save(f"{out}/rooms/{r}-s.webp", quality=80)
    print("packed", r)
