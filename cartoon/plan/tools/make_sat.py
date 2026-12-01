"""Warp an equirectangular Earth image (NASA Blue Marble, public domain; from the three-globe npm package:
npm pack three-globe@2.31.0, package/example/img/earth-blue-marble.jpg) into world.json's map space.
world.json is a Robinson projection: equator at y=eq, x0..x1 = the equator's full 360 degrees.
Usage: python3 plan/tools/make_sat.py earth-blue-marble.jpg public/geo/sat-robinson.jpg   (2 px per map unit; covers map x -480..2400, y -240..1200: 5760x2880,
so a tilted camera never shows an edge. Place it at left=-480, top=-240, 2880x1440 map units.)"""
import sys, json, math, numpy as np
from PIL import Image
LAT = np.arange(0, 95, 5.0)
PX = np.array([1.0, .9986, .9954, .99, .9822, .973, .96, .9427, .9216, .8962, .8679, .835, .7986, .7597, .7186, .6732, .6213, .5722, .5322])
PY = np.array([0, .062, .124, .186, .248, .31, .372, .434, .4958, .5571, .6176, .6769, .7346, .7903, .8435, .8936, .9394, .9761, 1.0])
W = json.load(open("src/geo/world.json"))
x0, x1, eq = W["x0"], W["x1"], W["eq"]
R = (x1 - x0) / (2 * math.pi)          # px per radian of longitude at the equator = 0.8487 * Rr
Rr = R / 0.8487
src = np.asarray(Image.open(sys.argv[1]).convert("RGB")); H0, W0 = src.shape[:2]
S = 2; OX, OY = -480, -240; Wo, Ho = 2880 * S, 1440 * S
ys, xs = np.mgrid[0:Ho, 0:Wo]; X = xs / S + OX; Y = ys / S + OY
yr = (eq - Y) / (1.3523 * Rr)
lat = np.sign(yr) * np.interp(np.abs(yr), PY, LAT)  # beyond the poles it clamps to 90 (ice)
px = np.interp(np.abs(lat), LAT, PX)
lon = (X - (x0 + x1) / 2) / (R * px)    # radians
lon = (lon + math.pi) % (2 * math.pi) - math.pi  # wrap beyond the edges so the plane can extend sideways
u = (lon / (2 * math.pi) + 0.5) * (W0 - 1); v = (0.5 - lat / 180) * (H0 - 1)
img = src[np.clip(v, 0, H0 - 1).astype(int), np.clip(u, 0, W0 - 1).astype(int)]
Image.fromarray(img.astype(np.uint8)).save(sys.argv[2], quality=88)
