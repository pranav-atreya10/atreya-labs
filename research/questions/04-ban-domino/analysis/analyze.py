"""Analysis for 04 The Ban Domino, exactly by the rules in main.json "analysis".
Run from the repo root: python3 research/questions/04-ban-domino/analysis/analyze.py"""
import json, os
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.dirname(HERE)
d = pd.read_csv(os.path.join(Q, "output", "main.csv"))
d["product"] = d["product"].astype(str)
NPEERS = {"1006": 8, "1001": 9}
b = lambda p, s, t, k: float(d[(d["product"] == p) & (d.stocksCase == s) & (d.theta == t) & (d.kPeers == k)]["bans"].iloc[0])
TH, KS = [0.005, 0.02, 0.05], [1, 2, 3, 99]
mono = {(p, k, s): b(p, s, 0.005, k) >= b(p, s, 0.02, k) >= b(p, s, 0.05, k) for p in NPEERS for k in KS for s in ["none", "psd"]}
ends = {(p, s): b(p, s, 0.005, 1) >= NPEERS[p] / 2 and b(p, s, 0.05, 99) <= 1 for p in NPEERS for s in ["none", "psd"]}
H1 = all(mono.values()) and sum(ends.values()) >= 3
h2 = {(t, k): b("1006", "psd", t, k) <= 1 for t in [0.02, 0.05] for k in KS}
h3 = {(p, t, k): b(p, "psd", t, k) <= b(p, "none", t, k) for p in NPEERS for t in TH for k in KS}
H2, H3 = all(h2.values()), all(h3.values())
anyban = (d["bans"] > 0).any()
if H1 and H2 and H3: v = "SUPPORTED"
elif sum(not x for x in h2.values()) > 4 or sum(not x for x in h3.values()) > 12 or not anyban: v = "NOT SUPPORTED"
else: v = "MIXED"
s = {"verdict": v, "H1": H1, "H1_monotone_series": f"{sum(mono.values())}/16", "H1_endpoints_pairs": {f"{p} {s}": e for (p, s), e in ends.items()},
     "H2": H2, "H2_runs_holding": f"{sum(h2.values())}/8", "H3": H3, "H3_pairs_holding": f"{sum(h3.values())}/24", "any_ban": bool(anyban),
     "wheat_bans_max": float(d[d["product"] == "1001"]["bans"].max())}
json.dump(s, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
t = d.pivot_table(index=["product", "stocksCase", "kPeers"], columns="theta", values="bans"); t.to_csv(os.path.join(HERE, "bans_table.csv"))
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
fig, axs = plt.subplots(1, 2, figsize=(8, 3.2), sharey=True)
for ax, st in zip(axs, ["none", "psd"]):
    for k in KS:
        g = d[(d["product"] == "1006") & (d.stocksCase == st) & (d.kPeers == k)].sort_values("theta")
        ax.plot(g.theta, g.bans, marker="o", label=f"kPeers {k}")
    ax.set_xscale("log"); ax.set_title(f"Rice (India bans), stocks: {st}", fontsize=9); ax.set_xlabel("theta (shortage share that triggers a ban)")
axs[0].set_ylabel("peers that banned (of 8)"); axs[0].legend(fontsize=7)
fig.suptitle("Ban Domino, model only (not validated). Wheat (Russia bans): no peer ever banned", fontsize=8); fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "bans_rice.png"), dpi=150)
print(json.dumps(s, indent=2)); print(t)
