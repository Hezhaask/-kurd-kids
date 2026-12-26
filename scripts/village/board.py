"""Prepares the village panoramas for the app: puts dama stones on the game table, then saves a WebP.
python3 board.py painted.jpg src/art/img/village-spring.webp [light]   (needs numpy, opencv-python, pillow)
The four pictures share one geometry, 2576 x 1104. light below 1 darkens the table, for the night."""
import sys
import cv2, numpy as np
from PIL import Image
src, dst, light = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1
im = cv2.imread(src); assert im.shape[:2] == (1104, 2576), im.shape
x0, y0, x1, y1 = 740, 860, 930, 990; Z, H = 1800, 1232; z = 2
c = im[y0:y1, x0:x1]; big = cv2.resize(c, (Z, H), interpolation=cv2.INTER_CUBIC).astype('f4'); out = big.copy()
Q = np.float32([(60, 173), (730, 78), (825, 398), (100, 490)]) * z
rng = np.random.default_rng(3)
def wood(h, w, color, amp=16, s=(1.2, 40)):
    n = cv2.GaussianBlur(rng.normal(size=(h, w)).astype('f4'), (0, 0), sigmaX=s[1], sigmaY=s[0]); n /= n.std()
    return np.clip(np.array(color, 'f4')[None, None] + n[..., None] * amp * np.array([.7, .9, 1]), 0, 255)
# The table top seen from straight above.
N, m = 1200, 78; q = (N - 2 * m) / 8
T = wood(N, N, (48, 84, 128)); v = wood(N, N, (44, 78, 122), s=(40, 1.2)); T[:, :m] = v[:, :m]; T[:, N - m:] = v[:, N - m:]
li, dk = wood(N, N, (182, 212, 234), 9), wood(N, N, (42, 66, 106), 12)
for i in range(8):
    for j in range(8):
        a = (slice(int(m + j * q), int(m + (j + 1) * q)), slice(int(m + i * q), int(m + (i + 1) * q))); T[a] = (li if (i + j) % 2 == 0 else dk)[a]
cv2.rectangle(T, (m, m), (N - m, N - m), (32, 50, 76), 5)
P = cv2.getPerspectiveTransform(np.float32([(0, 0), (N, 0), (N, N), (0, N)]), Q); w = cv2.warpPerspective(T.astype('f4'), P, (Z, H), flags=cv2.INTER_AREA) * light
mask = np.zeros((H, Z), 'f4'); cv2.fillPoly(mask, [np.int32(Q)], 1); mask = cv2.GaussianBlur(mask, (0, 0), 1.5)[..., None]; out = out * (1 - mask) + w * mask
def pt(u, v): r = P @ np.array([u, v, 1]); return r[:2] / r[2]
stones, shade = [], np.zeros((H, Z), 'f4')
for j in (1, 2, 5, 6):
    for i in range(8):
        u, v = m + (i + .5) * q, m + (j + .5) * q; o = pt(u, v); rx = np.linalg.norm(pt(u + q * .36, v) - o); ry = rx * .6; stones.append((o, rx, ry, j < 4))
        cv2.ellipse(shade, tuple(np.int32(o + [rx * .42, ry * .2 + 4]).tolist()), (int(rx * 1.02), int(ry * 1.05)), 0, 0, 360, 1, -1, cv2.LINE_AA)
out *= 1 - cv2.GaussianBlur(shade, (0, 0), 6)[..., None] * .5
for o, rx, ry, far in stones:
    C = [(40, 40, 44), (66, 66, 72), (92, 92, 100), (30, 30, 33)] if far else [(104, 156, 194), (148, 198, 230), (178, 220, 244), (96, 146, 186)]; C = [tuple(x * light for x in k) for k in C]
    b = np.int32(o).tolist(); t = np.int32(o - [0, rx * .5]).tolist(); R = (int(rx), int(ry))
    cv2.ellipse(out, b, R, 0, 0, 360, C[0], -1, cv2.LINE_AA); cv2.rectangle(out, (b[0] - R[0], t[1]), (b[0] + R[0], b[1]), C[0], -1)
    cv2.ellipse(out, t, R, 0, 0, 360, C[1], -1, cv2.LINE_AA); cv2.ellipse(out, t, (int(rx * .95), int(ry * .95)), 0, 150, 300, C[2], 3, cv2.LINE_AA)
    cv2.ellipse(out, t, (int(rx * .62), int(ry * .62)), 0, 0, 360, C[3], 5, cv2.LINE_AA)
small = cv2.resize(cv2.GaussianBlur(out, (0, 0), 2.2), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)
ch = (np.abs(out - big).max(2) > 1).astype('f4'); ch = cv2.resize(cv2.dilate(ch, np.ones((9, 9))), (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)[..., None]
im[y0:y1, x0:x1] = np.clip(c * (1 - ch) + small * ch, 0, 255).astype('u1')
Image.fromarray(im[..., ::-1]).save(dst, quality=78, method=6)
