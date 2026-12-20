"""Analysis for 05 The Gas Grab, exactly by the rules in main.json "analysis".
Run from the repo root: python3 research/questions/05-gas-grab/analysis/analyze.py"""
import json, os
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.dirname(HERE)
d = pd.read_csv(os.path.join(Q, "output", "main.csv"))
s = lambda p, j, r, t: float(d[(d.production == p) & (d.jump == j) & (d.rule == r) & (d.termShare == t)]["shortShareSouthAsia"].iloc[0])
P, J, R = ["trade", "jodi_gas"], [0.3, 0.65], ["proRata", "priority"]
h1 = {f"{p} {j}": s(p, j, "priority", 0) > s(p, j, "proRata", 0) for p in P for j in J}
def series(p, j, r):
    a, b, c = (s(p, j, r, t) for t in (0, 0.4, 0.8))
    dec = (a > b > c) or max(a, b, c) < 0.001
    half = c <= 0.5 * a or a < 0.001
    return dec and half, round(c / a, 3) if a else None
h2 = {f"{p} {j} {r}": series(p, j, r) for p in P for j in J for r in R}
big = d[(d.jump == 0.65) & (d.termShare == 0)]
h3 = bool(((big.impEurope > 0) & (big.impSouthAsia < 0)).all())
H1, H2 = all(h1.values()), all(v[0] for v in h2.values())
fails1, fails2 = sum(not v for v in h1.values()), sum(not v[0] for v in h2.values())
v = "SUPPORTED" if H1 and H2 and h3 else ("NOT SUPPORTED" if fails1 >= 3 or fails2 >= 5 else "MIXED")
val = d[d.jump == 0.65]
inband = int(((val.impSouthAsia >= -0.36) & (val.impSouthAsia <= -0.09)).sum())
validation = "PASSES" if inband > len(val) / 2 and (val.impEurope > 0).all() else "FAILS"
out = {"verdict": v, "H1": H1, "H1_cells": h1, "H2": H2, "H2_series (holds, s(0.8)/s(0))": h2, "H2_failing_series": fails2, "H3": h3,
       "validation": validation, "validation_runs_in_band": f"{inband}/{len(val)}", "europe_imports_rise_all": bool((val.impEurope > 0).all())}
json.dump(out, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
fig, axs = plt.subplots(1, 2, figsize=(8, 3.2), sharey=True)
for ax, p in zip(axs, P):
    for j in J:
        for r, ls in [("proRata", "-"), ("priority", "--")]:
            g = d[(d.production == p) & (d.jump == j) & (d.rule == r)].sort_values("termShare")
            ax.plot(g.termShare, g.impSouthAsia * 100, ls, marker="o", label=f"jump {j}, {r}")
    ax.axhspan(-36, -9, color="grey", alpha=0.15); ax.axhline(-18, color="k", lw=0.8)
    ax.set_title(f"production: {p}", fontsize=9); ax.set_xlabel("term-contract share")
axs[0].set_ylabel("South Asia's imports while Europe's demand is up (%)"); axs[0].legend(fontsize=6)
fig.suptitle("Gas Grab, model only (not validated). Line: EIA observed 2022 (-18%); band: pass zone", fontsize=8); fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "south_asia_imports.png"), dpi=150)
print(json.dumps(out, indent=2))
