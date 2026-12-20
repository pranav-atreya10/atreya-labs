"""Analysis of exposure-scorecard main plan, exactly by the rules in main.json ("analysis").
Run: python3 research/questions/also-considered/exposure-scorecard/analysis/analyze.py
Writes analysis/rho.csv, analysis/summary.json, figures/*.png."""
import csv, json, math, os
import numpy as np
from scipy.stats import spearmanr
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
ids = [k[4:] for k in rows[0] if k.startswith("dmg_")]
LANES = ["hormuz", "malacca", "suez", "bab-el-mandeb", "turkish-straits", "panama", "danish-straits", "cape"]

def rho(x, y):
    x, y = np.array(x), np.array(y)
    if np.ptp(x) == 0 or np.ptp(y) == 0:
        return float("nan")
    return float(spearmanr(x, y).correlation)

out = []
for r in rows:
    inc = [i for i in ids if r["inc_" + i] == "1"]
    d = [float(r["dmg_" + i]) for i in inc]
    eu = [float(r["euse_" + i]) for i in inc]
    ei = [float(r["eimp_" + i]) for i in inc]
    tot = sum(d)
    by = sum(di for di, e in zip(d, eu) if e == 0)
    top = sorted(zip(d, inc), reverse=True)[:3]
    out.append(dict(data=r["data"], year=int(r["year"]), closeMonths=int(r["closeMonths"]), lane=r["lane"],
                    nIncluded=len(inc), nExposed=int(r["nExposed"]), rhoUse=rho(eu, d), rhoImp=rho(ei, d),
                    bystanderShare=by / tot if tot > 0 else float("nan"), worldShort=float(r["worldShort"]),
                    laneTradeShare=float(r["laneTradeShare"]), top3=" ".join(f"{i}" for _, i in top)))

ok = lambda v: not math.isnan(v)
h1 = [ok(o["rhoUse"]) and o["rhoUse"] >= 0.5 for o in out]
h2 = [ok(o["rhoUse"]) and ok(o["rhoImp"]) and o["rhoUse"] - o["rhoImp"] > 0.01 for o in out]
key = lambda o: (o["lane"], o["year"], o["data"])
one = {key(o): o for o in out if o["closeMonths"] == 1}
six = {key(o): o for o in out if o["closeMonths"] == 6}
h3 = []
for k in one:
    a, b = one[k]["rhoUse"], six[k]["rhoUse"]
    h3.append(ok(a) and ok(b) and a >= b - 0.01)

def share(flags): return sum(flags) / len(flags)
def sub(field):
    res = {}
    for v in sorted({o[field] for o in out}, key=str):
        f = [h for h, o in zip(h1, out) if o[field] == v]
        res[str(v)] = [sum(f), len(f)]
    return res
subs = {f: sub(f) for f in ["lane", "year", "data", "closeMonths"]}
every_sub = all(a / n > 0.5 for s in subs.values() for a, n in s.values())
H1, H2, H3 = share(h1), share(h2), share(h3)
if H1 >= 0.8 and every_sub and H2 >= 0.8 and H3 >= 0.8: verdict = "supported"
elif H1 <= 0.5 or H2 <= 0.5: verdict = "not supported"
else: verdict = "mixed"

# Lane-level (reported, not verdict): Spearman over 8 lanes of laneTradeShare vs worldShort
lane_level = {}
for data in ["reported", "corrected"]:
    for y in [2018, 2020, 2022]:
        for m in [1, 6]:
            g = [o for o in out if o["data"] == data and o["year"] == y and o["closeMonths"] == m]
            lane_level[f"{data} {y} {m}m"] = rho([o["laneTradeShare"] for o in g], [o["worldShort"] for o in g])

with open(os.path.join(HERE, "rho.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(out[0].keys()) + ["H1", "H2"])
    w.writeheader()
    for o, a, b in zip(out, h1, h2): w.writerow({**o, "H1": a, "H2": b})
med = lambda v: float(np.nanmedian(v))
by_lane = {l: {m: dict(rhoUse=med([o["rhoUse"] for o in out if o["lane"] == l and o["closeMonths"] == m]),
                       rhoImp=med([o["rhoImp"] for o in out if o["lane"] == l and o["closeMonths"] == m]),
                       bystanderShare=med([o["bystanderShare"] for o in out if o["lane"] == l and o["closeMonths"] == m]),
                       rhoUseMin=float(np.nanmin([o["rhoUse"] for o in out if o["lane"] == l and o["closeMonths"] == m])),
                       rhoUseMax=float(np.nanmax([o["rhoUse"] for o in out if o["lane"] == l and o["closeMonths"] == m])))
               for m in [1, 6]} for l in LANES}
summary = dict(verdict=verdict, H1=[sum(h1), len(h1)], H2=[sum(h2), len(h2)], H3=[sum(h3), len(h3)], H1_subgroups=subs,
               H1_every_subgroup_over_half=every_sub, undefined_rho=sum(1 for o in out if not ok(o["rhoUse"]) or not ok(o["rhoImp"])),
               by_lane_median=by_lane, lane_level_rho=lane_level,
               h3_failures=[list(k) + [one[k]["rhoUse"], six[k]["rhoUse"]] for k, f in zip(one, h3) if not f])
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=1)
print(json.dumps({k: summary[k] for k in ["verdict", "H1", "H2", "H3", "H1_subgroups", "undefined_rho", "lane_level_rho"]}, indent=1))
for l in LANES: print(l, {m: {k: round(v, 3) for k, v in by_lane[l][m].items()} for m in [1, 6]})

# Figure 1: median rhoUse and rhoImp by lane and closure length
fig, ax = plt.subplots(figsize=(9, 4.2))
x = np.arange(len(LANES)); wd = 0.2
for j, (m, idx, col, lab) in enumerate([(1, "rhoUse", "#1f6fb4", "use exposure, 1-month closure"), (6, "rhoUse", "#7fb2e0", "use exposure, 6-month closure"),
                                       (1, "rhoImp", "#c4572a", "import exposure, 1-month"), (6, "rhoImp", "#eba487", "import exposure, 6-month")]):
    ax.bar(x + (j - 1.5) * wd, [by_lane[l][m][idx] for l in LANES], wd, color=col, label=lab)
ax.axhline(0.5, color="k", ls="--", lw=1); ax.text(len(LANES) - 0.5, 0.52, "H1 threshold 0.5", ha="right", fontsize=8)
ax.set_xticks(x); ax.set_xticklabels(LANES, rotation=20); ax.set_ylabel("Spearman rho with simulated damage\n(median over 3 years x 2 data versions)")
ax.set_title("How well each index ranks places by simulated damage (model only)"); ax.legend(fontsize=7, ncol=2); ax.set_ylim(-0.3, 1)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "rho_by_lane.png"), dpi=130)

# Figure 2: example scatter, Hormuz and Malacca, 2022 corrected, 6 months (chosen before seeing values: the two biggest lanes)
fig, axs = plt.subplots(1, 2, figsize=(9, 4))
for ax, lane in zip(axs, ["hormuz", "malacca"]):
    r = next(r for r in rows if r["lane"] == lane and r["year"] == "2022" and r["data"] == "corrected" and r["closeMonths"] == "6")
    inc = [i for i in ids if r["inc_" + i] == "1"]
    xs = [float(r["euse_" + i]) for i in inc]; ys = [float(r["dmg_" + i]) for i in inc]
    ax.scatter(xs, ys, s=18)
    for i, a, b in zip(inc, xs, ys):
        if b > 0.15 * max(ys) or a > 0.3: ax.annotate(i, (a, b), fontsize=7)
    ax.set_xlabel("use exposure (imports through lane / normal use)"); ax.set_ylabel("damage (months of normal use lost)")
    ax.set_title(f"{lane}, 2022 corrected, 6-month closure", fontsize=9)
fig.suptitle("Simulated damage against use exposure (model only, not real damage)", fontsize=10)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "scatter_2022.png"), dpi=130)
