"""Shared helpers for the autoencoder figures: draw a 16x16 blob image from its parameters, and the made-up
decoder of a well-trained VAE (latent point -> parameters). The same formulas are in src/scripts/ae-walk-plot.ts."""

import numpy as np

N = 16


def render(cx, r, square, cy=7.5):
    """16x16 image of one blob centred at (cx, cy) with radius r. square=0 is a circle, 1 a square; values in
    between give rounded squares (a superellipse with exponent 2 to 12)."""
    p = 2 + 10 * square
    ys, xs = np.mgrid[0:N, 0:N]
    dx, dy = np.abs(xs - cx), np.abs(ys - cy)
    d = (dx ** p + dy ** p) ** (1 / p)
    return np.clip(r - d + 0.5, 0, 1)


def smoothstep(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def vae_params(z1, z2):
    """The illustrated VAE's decoder in parameter form. Left half circles, right half squares, mirrored so that both
    meet with the blob on the right; z2 sets the size."""
    square = smoothstep(-0.35, 0.35, z1)
    a = np.sqrt(z1 * z1 + 0.04)
    cx = 11.5 - 7 * np.tanh(a / 1.1)
    r = 3 + 1.3 * np.tanh(z2 / 1.1)
    return cx, r, square


def vae_decode(z1, z2):
    return render(*vae_params(z1, z2))
