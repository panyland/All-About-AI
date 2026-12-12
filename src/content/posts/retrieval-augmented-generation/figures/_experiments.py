"""Computes every number quoted in the retrieval-augmented generation post and writes _results.json. Nothing is
trained: the vectors of the six chunks and of the question are placed by hand, as directions in 2D.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

search:   six chunks of made-up notes and the question "what does mila eat ?". Each text is a vector of length 1 at
          a hand-chosen angle. The cosine similarity of the question with every chunk, and the two nearest chunks."""
import json
from pathlib import Path

import numpy as np

CHUNKS = [("mila is a cat and eats fish .", 72), ("mila sleeps on the chair .", 95), ("rex is a dog and eats meat .", 15),
          ("rex chases the bird .", -35), ("pip is a bird and eats seeds .", 0), ("pip sleeps in the tree .", 150)]
QUESTION, Q_DEG = "what does mila eat ?", 60
K = 2
unit = lambda deg: np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))])
q = unit(Q_DEG)
vecs = np.array([unit(d) for _, d in CHUNKS])
sims = vecs @ q
top = np.argsort(-sims)[:K]
out = {"search": dict(question=QUESTION, q_deg=Q_DEG, q=q.tolist(), k=K, chunks=[t for t, _ in CHUNKS],
                      deg=[d for _, d in CHUNKS], vectors=vecs.tolist(), sims=sims.tolist(), top=top.tolist())}
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
print("q", q.round(2))
for (t, d), v, s in zip(CHUNKS, vecs, sims):
    print(f"{t:34s} {v.round(2)} {s:.2f}  rounded dot {np.round(q, 2) @ np.round(v, 2):.3f}")
print("top", top + 1)
