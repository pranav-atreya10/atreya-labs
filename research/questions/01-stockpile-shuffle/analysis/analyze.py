"""Analysis for 01 The Stockpile Shuffle, exactly by the rules in main.json "analysis".
Reads output/main.csv, writes analysis/groups.csv, analysis/summary.json and figures/*.png.
Run from the repo root: python3 research/questions/01-stockpile-shuffle/analysis/analyze.py
"""
import csv, json, os
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
KEYS = ["data", "year", "allocation", "closeMonths"]
f = lambda r, k: float(r[k])

sanity = []
for r in rows:
    if r["releaseCase"] == "none" and abs(f(r, "releasedIEA")) > 1e-9:
        sanity.append(f"releasedIEA not 0 in a 'none' run: {[r[k] for k in KEYS]}")
    if abs(f(r, "lostIEA") + f(r, "lostNonIEA") - f(r, "lostByOthersChecked")) > 1e-3:
        sanity.append(f"I + N != lostByOthersChecked: {[r[k] for k in KEYS]}")

by = defaultdict(dict)
for r in rows:
    by[tuple(r[k] for k in KEYS)][r["releaseCase"]] = r

groups = []
for key, d in sorted(by.items()):
    a, b = d["none"], d["iea"]
    I0, N0, I1, N1 = f(a, "lostIEA"), f(a, "lostNonIEA"), f(b, "lostIEA"), f(b, "lostNonIEA")
    T0, T1, R1 = I0 + N0, I1 + N1, f(b, "releasedIEA")
    cut = T0 - T1
    e = cut / R1 if R1 > 0 else None
    g = dict(zip(KEYS, key))
    g.update(T0=T0, T1=T1, I0=I0, I1=I1, N0=N0, N1=N1, released=R1, cut=cut, dI=I1 - I0, dN=N1 - N0,
             efficiency=e, nonIEAshareOfCut=(N0 - N1) / cut if abs(cut) > 1e-9 else None,
             gulf0=f(a, "lostGulf"), gulf1=f(b, "lostGulf"),
             test1=T1 < T0 - 1, test2=N1 <= N0 + 1, test3=e is not None and e >= 0.25)
    groups.append(g)

n = len(groups)
def share(test, sub=None):
    s = [g for g in groups if sub is None or sub(g)]
    return sum(g[test] for g in s) / len(s) if s else None

levels = {k: sorted({g[k] for g in groups}) for k in KEYS}
by_level = {t: {k: {v: share(t, lambda g, k=k, v=v: g[k] == v) for v in levels[k]} for k in KEYS} for t in ["test1", "test2", "test3"]}
overall = {t: share(t) for t in ["test1", "test2", "test3"]}
every_level_ok = all(x > 0.5 for t in by_level for k in by_level[t] for x in by_level[t][k].values())
if all(overall[t] >= 0.8 for t in overall) and every_level_ok:
    verdict = "supported"
elif overall["test1"] <= 0.5 or overall["test2"] <= 0.5:
    verdict = "not supported"
else:
    verdict = "mixed"

def med(xs):
    xs = sorted(x for x in xs if x is not None)
    return xs[len(xs) // 2] if len(xs) % 2 else (xs[len(xs) // 2 - 1] + xs[len(xs) // 2]) / 2

by_alloc = {}
for al in levels["allocation"]:
    s = [g for g in groups if g["allocation"] == al]
    by_alloc[al] = dict(groups=len(s), medianCut=med([g["cut"] for g in s]), medianEfficiency=med([g["efficiency"] for g in s]),
                        medianNonIEAshareOfCut=med([g["nonIEAshareOfCut"] for g in s]), medianDI=med([g["dI"] for g in s]),
                        medianDN=med([g["dN"] for g in s]), test1=share("test1", lambda g: g["allocation"] == al),
                        test2=share("test2", lambda g: g["allocation"] == al), test3=share("test3", lambda g: g["allocation"] == al))

summary = dict(groups=n, overall=overall, by_level=by_level, every_level_above_half=every_level_ok, verdict=verdict,
               by_allocation=by_alloc, efficiency_min=min(g["efficiency"] for g in groups), efficiency_max=max(g["efficiency"] for g in groups),
               efficiency_median=med([g["efficiency"] for g in groups]),
               groups_where_IEA_worse=sum(g["dI"] > 1 for g in groups), groups_where_nonIEA_worse=sum(g["dN"] > 1 for g in groups),
               sanity_problems=sanity)
with open(os.path.join(HERE, "groups.csv"), "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(groups[0].keys()))
    w.writeheader()
    for g in groups:
        w.writerow({k: (round(v, 4) if isinstance(v, float) else v) for k, v in g.items()})
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
print(json.dumps({k: summary[k] for k in ["overall", "verdict", "every_level_above_half", "efficiency_min", "efficiency_median", "efficiency_max", "groups_where_IEA_worse", "groups_where_nonIEA_worse", "sanity_problems"]}, indent=1))
print(json.dumps(by_alloc, indent=1))

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
C_IEA, C_NON = "#3b6fb6", "#d07a2a"
fig, axes = plt.subplots(1, 3, figsize=(12, 4), sharey=True)
for ax, al in zip(axes, levels["allocation"]):
    s = [g for g in groups if g["allocation"] == al]
    x = range(len(s))
    ax.bar([i - 0.2 for i in x], [g["dI"] for g in s], 0.4, color=C_IEA, label="IEA members: change")
    ax.bar([i + 0.2 for i in x], [g["dN"] for g in s], 0.4, color=C_NON, label="non-IEA (outside Gulf): change")
    ax.axhline(0, color="#444", lw=0.8)
    ax.set_title(f"allocation = {al}")
    ax.set_xticks(list(x)); ax.set_xticklabels([f"{g['data'][:3]} {g['year']} {g['closeMonths']}m" for g in s], rotation=90, fontsize=6)
axes[0].set_ylabel("shortage with release minus without (million barrels)")
axes[0].legend(fontsize=7, frameon=False)
fig.suptitle("Change in shortage from an IEA stock release, by group (model output, unvalidated prototype)", fontsize=10)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "change_by_group.png"), dpi=130); plt.close(fig)

fig, ax = plt.subplots(figsize=(6, 4))
for al, mk in zip(levels["allocation"], "os^"):
    s = [g for g in groups if g["allocation"] == al]
    ax.scatter([g["released"] for g in s], [g["cut"] for g in s], marker=mk, label=al, alpha=0.8)
mx = max(g["released"] for g in groups)
ax.plot([0, mx], [0, mx], color="#888", lw=0.8, ls="--", label="cut = released")
ax.plot([0, mx], [0, 0.25 * mx], color="#c33", lw=0.8, ls=":", label="cut = 25% of released (test 3)")
ax.set_xlabel("stock released by IEA holders (million barrels)"); ax.set_ylabel("cut in total shortage outside Gulf (million barrels)")
ax.legend(fontsize=7, frameon=False); ax.set_title("Released barrels vs shortage cut (model output)", fontsize=10)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "cut_vs_released.png"), dpi=130); plt.close(fig)
