"""Computes every number quoted in the AI safety and alignment post and writes _results.json. Nothing is trained: the
vectors are chosen by hand.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

sparse:  an internal vector x = (0.6, 0.8) and three feature directions of length 1, "animal" (1, 0), "food" (0, 1)
         and "fish" (0.6, 0.8). Two ways to write x as a sum of features: 0.6 animal + 0.8 food, or 1.0 fish. Both
         rebuild x exactly; the sum of the absolute amounts (the penalty of a sparse autoencoder) is 1.4 and 1.0."""
import json
from pathlib import Path

import numpy as np

D = {"animal": [1.0, 0.0], "food": [0.0, 1.0], "fish": [0.6, 0.8]}
x = np.array([0.6, 0.8])
codes = {"two": {"animal": 0.6, "food": 0.8, "fish": 0.0}, "one": {"animal": 0.0, "food": 0.0, "fish": 1.0}}
out = {"sparse": {"x": x.tolist(), "directions": D, "codes": {}}}
for name, c in codes.items():
    rebuilt = sum(a * np.array(D[k]) for k, a in c.items())
    out["sparse"]["codes"][name] = dict(amounts=c, rebuilt=rebuilt.tolist(), error=float(np.abs(rebuilt - x).max()),
                                        penalty=float(sum(abs(a) for a in c.values())),
                                        active=int(sum(a != 0 for a in c.values())))
    print(name, rebuilt, out["sparse"]["codes"][name]["penalty"])
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
