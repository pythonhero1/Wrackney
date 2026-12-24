# Rendering the scenes

Needs Python 3.11 with `bpy` 4.5, `numpy` and `Pillow`. Run from this folder. Each command writes one picture per light.

```bash
python first_room.py out/home-w 1680 1050 150
python rooms.py pool out/pool-w 1680 1050 90
python tray.py tray out/island-w 1520 950 90
python table.py table out/table-w 1200 750 110
python road.py road out/road-w 1680 1050 90
```

Add `t` at the end, with a size of `760 1260`, for the tall phone version. The close-ups and the long crossing picture are ordinary renders:

```bash
python close.py place-lighthouse out/place-lighthouse 1520 950 44
python crossing.py dry out/cross-dry 3960 900 44
python closepack.py ../../public/pictures place-lighthouse:out/place-lighthouse cross-dry:out/cross-dry
```

`crossing.py` writes its sign in Young Serif, so put `young.ttf` in this folder first.

For the live scenes, turn the pictures into the site's files:

```bash
python pack.py ../../public/scenes pool-w:out/pool-w
```
