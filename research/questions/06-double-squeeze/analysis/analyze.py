"""
Analysis of output/main.csv, exactly by the "analysis" rules in main.json (fixed before the run).
Run from anywhere:  python3 research/questions/06-double-squeeze/analysis/analyze.py
Writes analysis/groups.csv, analysis/summary.json and figures/*.png. Reads nothing but main.csv and main.json.
"""
import csv, json, os, statistics
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
plan = json.load(open(os.path.join(Q, "main.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
G = plan["grid"]
assert len(rows) == 576, len(rows)

MAIN, SECOND = "hormuz+bab-el-mandeb", "malacca+suez"
HI, LO, SMALL = 1.02, 0.98, 1.0           # judgement calls fixed in main.json before the run
LEVELS = ["data", "year", "switching", "closeSeverity", "closeDuration"]

def S(r):
    """Total shortage at checked places (unreliable places left out), million barrels, whole run."""
    return float(r["lost"]) - float(r["lostByExcluded"])

def gkey(r):
    return (r["pair"], r["data"], int(r["year"]), float(r["switching"]), float(r["closeSeverity"]), int(r["closeDuration"]))

by = defaultdict(dict)
for r in rows:
    by[gkey(r)][r["case"]] = r

groups = []
for k, c in sorted(by.items()):
    assert set(c) == {"none", "A", "B", "AB"}, k
    s0 = S(c["none"])
    eA, eB, eAB = S(c["A"]) - s0, S(c["B"]) - s0, S(c["AB"]) - s0
    denom = eA + eB
    if denom < SMALL:
        R, cls = None, "too small"
    else:
        R = eAB / denom
        cls = "more than additive" if R > HI else "less than additive" if R < LO else "about additive"
    groups.append({
        "pair": k[0], "data": k[1], "year": k[2], "switching": k[3], "closeSeverity": k[4], "closeDuration": k[5],
        "S_none": round(s0, 6), "E_A": round(eA, 3), "E_B": round(eB, 3), "E_AB": round(eAB, 3),
        "gap_AB_minus_sum": round(eAB - denom, 3), "R": None if R is None else round(R, 4), "class": cls,
        "flowShareA": float(c["A"]["flowShareA"]), "flowShareB": float(c["A"]["flowShareB"]), "flowShareBoth": float(c["A"]["flowShareBoth"]),
    })

with open(os.path.join(HERE, "groups.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(groups[0].keys()))
    w.writeheader()
    for g in groups:
        w.writerow({k: ("" if v is None else v) for k, v in g.items()})

def describe(pair):
    gs = [g for g in groups if g["pair"] == pair]
    counted = [g for g in gs if g["R"] is not None]
    more = [g for g in counted if g["class"] == "more than additive"]
    Rs = [g["R"] for g in counted]
    out = {
        "groups": len(gs), "counted": len(counted), "too_small": len(gs) - len(counted),
        "classes": {cl: sum(1 for g in gs if g["class"] == cl) for cl in ["more than additive", "about additive", "less than additive", "too small"]},
        "share_more_than_additive": len(more) / len(counted) if counted else None,
        "R_median": statistics.median(Rs) if Rs else None, "R_min": min(Rs) if Rs else None, "R_max": max(Rs) if Rs else None,
        "gap_median_mbbl": statistics.median([g["gap_AB_minus_sum"] for g in counted]) if counted else None,
        "by_level": {},
    }
    for lev in LEVELS:
        out["by_level"][lev] = {}
        for v in sorted({g[lev] for g in gs}):
            sub = [g for g in counted if g[lev] == v]
            m = sum(1 for g in sub if g["class"] == "more than additive")
            out["by_level"][lev][str(v)] = {"counted": len(sub), "more_than_additive": m, "share": m / len(sub) if sub else None,
                                            "R_median": statistics.median([g["R"] for g in sub]) if sub else None}
    return out

main = describe(MAIN)
second = describe(SECOND)

# Verdict, main pair only (rule 4)
share = main["share_more_than_additive"] or 0
every_level = all(d["share"] is not None and d["share"] > 0.5 for lev in main["by_level"].values() for d in lev.values())
enough = main["counted"] >= 0.75 * main["groups"]
if share >= 0.8 and every_level and enough:
    verdict = "SUPPORTED"
elif share <= 0.5:
    verdict = "NOT SUPPORTED"
else:
    verdict = "MIXED"
main["verdict"] = verdict
main["verdict_checks"] = {"share_at_least_80pct": share >= 0.8, "more_than_half_at_every_level": every_level, "at_least_75pct_counted": enough, "share_50pct_or_less": share <= 0.5}

# Sanity check (rule 7): S(none) about 0 and the same across severity and duration
none_vals = defaultdict(set)
for r in rows:
    if r["case"] == "none":
        none_vals[(r["pair"], r["data"], r["year"], r["switching"])].add(round(S(r), 6))
sanity = {"max_S_none": max(max(v) for v in none_vals.values()), "same_across_severity_and_duration": all(len(v) == 1 for v in none_vals.values())}

summary = {"rules": plan["analysis"], "main_pair": MAIN, "main": main, "second_pair_exploratory": SECOND, "second": second, "sanity": sanity,
           "note": "Simulation output of an unvalidated prototype. A claim about the model, not about real countries."}
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2)

# ---------- figures ----------
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

FIG = os.path.join(Q, "figures")
os.makedirs(FIG, exist_ok=True)

# 1. R for every group, both pairs, grouped by severity x duration, coloured by switching
fig, axes = plt.subplots(1, 2, figsize=(11, 4.2), sharey=True)
for ax, pair in zip(axes, [MAIN, SECOND]):
    gs = [g for g in groups if g["pair"] == pair and g["R"] is not None]
    cols = [(s, d) for s in G["closeSeverity"] for d in G["closeDuration"] if any(g["closeSeverity"] == s and g["closeDuration"] == d for g in gs)]
    for sw, color, dx in [(0.2, "#3b6fb6", -0.12), (0.8, "#d0743c", 0.12)]:
        xs, ys = [], []
        for g in gs:
            if g["switching"] == sw:
                xs.append(cols.index((g["closeSeverity"], g["closeDuration"])) + dx)
                ys.append(g["R"])
        ax.scatter(xs, ys, s=22, color=color, alpha=0.8, label=f"switching {sw}")
    ax.axhline(1, color="#444", lw=1)
    ax.axhspan(LO, HI, color="#bbb", alpha=0.35, lw=0)
    ax.set_xticks(range(len(cols)))
    ax.set_xticklabels([f"sev {s:g}\n{d} mo" for s, d in cols], fontsize=8)
    ax.set_title(pair + (" (main)" if pair == MAIN else " (exploratory)"), fontsize=10)
    ax.grid(axis="y", alpha=0.3)
axes[0].set_ylabel("R = joint extra shortage / (A + B)")
axes[0].legend(fontsize=8, loc="best")
fig.suptitle("Joint closure vs sum of single closures, counted groups only (all half closures are 'too small'). Grey band = about additive. Model output, unvalidated prototype.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "ratio_by_group.png"), dpi=130)
plt.close(fig)

# 2. Stacked bars: E(A), E(B) vs E(AB), main pair, 2022 reported, switching 0.8
fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharey=False)
for ax, pair in zip(axes, [MAIN, SECOND]):
    gs = [g for g in groups if g["pair"] == pair and g["year"] == 2022 and g["data"] == "reported" and g["switching"] == 0.8]
    gs.sort(key=lambda g: (g["closeSeverity"], g["closeDuration"]))
    x = range(len(gs))
    ax.bar([i - 0.2 for i in x], [g["E_A"] for g in gs], width=0.38, color="#3b6fb6", label="A alone")
    ax.bar([i - 0.2 for i in x], [g["E_B"] for g in gs], width=0.38, bottom=[g["E_A"] for g in gs], color="#8fb3e0", label="B alone (stacked on A)")
    ax.bar([i + 0.2 for i in x], [g["E_AB"] for g in gs], width=0.38, color="#d0743c", label="A and B together")
    ax.set_xticks(list(x))
    ax.set_xticklabels([f"sev {g['closeSeverity']:g}\n{g['closeDuration']} mo" for g in gs], fontsize=8)
    ax.set_title(f"{pair}: 2022, reported, switching 0.8", fontsize=10)
    ax.set_ylabel("extra shortage, million barrels")
    ax.grid(axis="y", alpha=0.3)
axes[0].legend(fontsize=8)
fig.suptitle("Sum of single closures (left bar) vs joint closure (right bar). Model output, unvalidated prototype.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "singles_vs_joint_2022.png"), dpi=130)
plt.close(fig)

# 3. Half closures (not counted by the rules: singles are 'too small'): extra shortage of the joint closure
fig, ax = plt.subplots(figsize=(9, 3.8))
half = [g for g in groups if g["closeSeverity"] == 0.5]
labels = sorted({(g["data"], g["year"], g["switching"]) for g in half})
for pair, color, dx in [(MAIN, "#d0743c", -0.2), (SECOND, "#5a9e6f", 0.2)]:
    for j, d in enumerate(G["closeDuration"]):
        xs = [labels.index((g["data"], g["year"], g["switching"])) + dx + (j - 1) * 0.12 for g in half if g["pair"] == pair and g["closeDuration"] == d]
        ys = [g["E_AB"] for g in half if g["pair"] == pair and g["closeDuration"] == d]
        ax.bar(xs, ys, width=0.11, color=color, alpha=0.5 + 0.25 * j, label=f"{pair}, {d} mo" )
ax.set_xticks(range(len(labels)))
ax.set_xticklabels([f"{a[:4]} {b}\nsw {c:g}" for a, b, c in labels], fontsize=7)
ax.set_ylabel("joint extra shortage, million barrels")
ax.set_title("Half closures: A alone and B alone give 0 in every group; both together give this. Not counted by the pre-registered rules.", fontsize=8)
ax.legend(fontsize=6, ncol=2)
ax.grid(axis="y", alpha=0.3)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "half_closures_joint_only.png"), dpi=130)
plt.close(fig)
half_summary = {pair: {"max_single_E": max(max(g["E_A"], g["E_B"]) for g in half if g["pair"] == pair),
                       "joint_E_min": min(g["E_AB"] for g in half if g["pair"] == pair), "joint_E_max": max(g["E_AB"] for g in half if g["pair"] == pair)} for pair in [MAIN, SECOND]}
summary["half_closures_not_counted"] = half_summary
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2)

print(json.dumps({"half": half_summary, "verdict": verdict, "main": {k: main[k] for k in ["counted", "classes", "share_more_than_additive", "R_median", "R_min", "R_max", "gap_median_mbbl"]},
                  "second": {k: second[k] for k in ["counted", "classes", "share_more_than_additive", "R_median", "R_min", "R_max"]}, "sanity": sanity}, indent=1))
