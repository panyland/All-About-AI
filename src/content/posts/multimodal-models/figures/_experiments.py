"""Computes every number quoted in the multimodal models post and writes _results.json.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

patch:     a 16x16 blob image (a circle of radius 4 in the middle) cut into 16 patches of 4x4 pixels. One patch on
           the edge of the circle is flattened to 16 numbers and mapped by a hand-chosen 3x16 matrix W: row 1 is how
           dark the patch is, row 2 the right half minus the left half, row 3 the bottom half minus the top half.
contrast:  three image-caption pairs. No encoder is trained: each image and each caption is a vector of length 1 in
           2D, given by its angle, and the six angles are moved by gradient descent on the contrastive loss
           (softmax over the cosine similarities divided by T = 0.2, cross-entropy along rows and columns,
           averaged). The start angles are chosen by hand.
counts:    patches in the toy image and in a 224x224 image with 16x16 patches."""
import json
from pathlib import Path

import numpy as np

from _blobs import render

out = {}

# ---- patch
img = render(7.5, 4.0, 0)
P = 4
r, c = 1, 1  # the patch in the second row and second column
patch = img[r * P:(r + 1) * P, c * P:(c + 1) * P]
W = np.zeros((3, 4, 4))
W[0] = 1 / 16
W[1, :, 2:], W[1, :, :2] = 1 / 8, -1 / 8
W[2, 2:, :], W[2, :2, :] = 1 / 8, -1 / 8
W = W.reshape(3, 16)
vec = W @ patch.reshape(16)
allvecs = [[(W @ img[i * P:(i + 1) * P, j * P:(j + 1) * P].reshape(16)).round(2).tolist() for j in range(4)]
           for i in range(4)]
out["patch"] = dict(row=r, col=c, pixels=patch.round(2).tolist(), sum=float(patch.sum()), vector=vec.tolist(),
                    all=allvecs)

# ---- contrast
T = 0.2
NAMES = ["a small circle", "a big circle", "a big square"]
img_deg = np.array([30.0, 80.0, 140.0])
txt_deg = np.array([90.0, 50.0, 170.0])


def sims(a, b):
    return np.cos(a[:, None] - b[None, :])


def softmax(z, axis):
    e = np.exp(z - z.max(axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)


def loss(theta):
    s = sims(theta[:3], theta[3:]) / T
    rows = -np.log(np.diag(softmax(s, 1)))
    cols = -np.log(np.diag(softmax(s, 0)))
    return (rows.mean() + cols.mean()) / 2


def grad(theta, h=1e-6):
    g = np.zeros(6)
    for k in range(6):
        d = np.zeros(6)
        d[k] = h
        g[k] = (loss(theta + d) - loss(theta - d)) / (2 * h)
    return g


theta = np.radians(np.concatenate([img_deg, txt_deg]))
STEPS, LR = 400, 0.02
frames, losses = [theta.copy()], [loss(theta)]
for _ in range(STEPS):
    theta = theta - LR * grad(theta)
    frames.append(theta.copy())
    losses.append(loss(theta))
frames, losses = np.array(frames), np.array(losses)


def describe(th):
    s = sims(th[:3], th[3:])
    p = softmax(s / T, 1)
    return dict(sims=s.tolist(), row_probs=p.tolist(), row_loss=(-np.log(np.diag(p))).tolist(), loss=float(loss(th)),
                deg=np.degrees(th).tolist())


keep = sorted(set(np.unique(np.round(np.geomspace(1, STEPS + 1, 60)).astype(int) - 1).tolist()) | {STEPS})
out["contrast"] = dict(T=T, names=NAMES, steps=STEPS, lr=LR, before=describe(frames[0]), after=describe(frames[-1]),
                       frame_steps=keep, frame_angles=frames[keep].tolist(), frame_loss=losses[keep].tolist())
out["counts"] = dict(toy=(16 // P) ** 2, real=(224 // 16) ** 2, real_patch_numbers=16 * 16 * 3)
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))

np.set_printoptions(precision=3, suppress=True)
print("patch\n", patch.round(2), "sum", patch.sum().round(3), "vec", vec.round(3))
print("all", allvecs)
for k in ("before", "after"):
    d = out["contrast"][k]
    print(k, "\n", np.array(d["sims"]), "\n", np.array(d["row_probs"]), "\nrow loss", np.array(d["row_loss"]), "loss", round(d["loss"], 4), "deg", np.array(d["deg"]).round(1))
print(len(keep), "frames; loss at", [(s, round(float(losses[s]), 3)) for s in (0, 10, 50, 100, 200, 400)])
print(out["counts"])
