"""Analysis for 08 The Nowhere-to-Switch Test, exactly by the rules in main.json "analysis".
Run from the repo root: python3 research/questions/08-nowhere-to-switch-test/analysis/analyze.py"""
import json, os
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.dirname(HERE)
d = pd.read_csv(os.path.join(Q, "output", "main.csv"))
v = lambda s, g, k, col="shortElsewhere": float(d[(d.severity == s) & (d.routeGrowth == g) & (d.stockDays == k)][col].iloc[0])
SEV, RG, SD = [0.5, 0.9], [1.2, 1.5, 3], [0, 60]
h1 = {s: v(s, 1.2, 0, "passShare") > 0.5 for s in SEV}
h2 = {f"{s} {k}": (v(s, 1.2, k) > v(s, 1.5, k) > v(s, 3, k)) or max(v(s, g, k) for g in RG) < 0.001 for s in SEV for k in SD}
h3 = {f"{s} {g}": v(s, g, 60) <= 0.75 * v(s, g, 0) or v(s, g, 0) < 0.001 for s in SEV for g in RG}
H1, H2, H3 = all(h1.values()), all(h2.values()), all(h3.values())
verdict = "SUPPORTED" if H1 and H2 and H3 else ("NOT SUPPORTED" if not any(h1.values()) and not H2 else "MIXED")
out = {"verdict": verdict, "H1": H1, "H1_by_severity": {str(k): x for k, x in h1.items()}, "H2": H2, "H2_series": h2, "H3": H3, "H3_pairs": h3}
json.dump(out, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
fig, ax = plt.subplots(figsize=(6, 3.5))
for s in SEV:
    for k, ls in [(0, "-"), (60, "--")]:
        g = d[(d.severity == s) & (d.stockDays == k)].sort_values("routeGrowth")
        ax.plot(g.routeGrowth, g.passShare, ls, marker="o", label=f"severity {s}, stocks {k} days")
ax.set_xlabel("routeGrowth (how far any route may grow)"); ax.set_ylabel("share of China's lost exports\nthat became shortage elsewhere")
ax.set_title("HS 811292 (a BUNDLE of seven metals, NOT gallium). Model only, not validated", fontsize=8); ax.legend(fontsize=7); fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "pass_share.png"), dpi=150)
print(json.dumps(out, indent=2))
