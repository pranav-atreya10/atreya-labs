"""
Analysis of output/main.csv, exactly by the "analysis" rules in main.json (fixed before the run).
Run from anywhere:  python3 research/questions/06-double-squeeze/analysis/analyze.py
Writes analysis/groups.csv, analysis/summary.json and figures/*.png. Reads nothing but main.csv and main.json.
"""
import csv, json, os
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
plan = json.load(open(os.path.join(Q, "main.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
G = plan["grid"]
assert len(rows) == 432, len(rows)

run = {}
for r in rows:
    key = (r["pair"], float(r["closeSeverity"]), int(r["year"]), r["data"], float(r["switching"]), r["which"])
    assert key not in run
    run[key] = r

SMALL = 1.0   # million barrels: "too small to judge" if dA + dB < 1


def band(R):
    if R > 1.25: return "explodes"
    if R > 1.10: return "superadditive"
    if R >= 0.90: return "adds up"
    return "subadditive"


groups = []
nones = set()
for pair in G["pair"]:
    for sev in G["closeSeverity"]:
        for year in G["year"]:
            for data in G["data"]:
                for sw in G["switching"]:
                    k = (pair, float(sev), year, data, float(sw))
                    g = {w: run[k + (w,)] for w in G["which"]}
                    def d(col, w):
                        return float(g[w][col]) - float(g["none"][col])
                    out = {"pair": pair, "closeSeverity": sev, "year": year, "data": data, "switching": sw}
                    nones.add((year, data, sw, g["none"]["lost"]))
                    for col, tag in (("lost", ""), ("lostChecked", "Checked")):
                        dA, dB, dAB = d(col, "A"), d(col, "B"), d(col, "both")
                        out["dA" + tag], out["dB" + tag], out["dAB" + tag] = dA, dB, dAB
                        out["I" + tag] = dAB - dA - dB
                        out["small" + tag] = dA + dB < SMALL
                        out["R" + tag] = dAB / (dA + dB) if dA + dB > 0 else None
                    bA, bB, bAB = (float(g[w]["blockedTrade"]) for w in ("A", "B", "both"))
                    out["blockedA"], out["blockedB"], out["blockedAB"] = bA, bB, bAB
                    out["Rblocked"] = bAB / (bA + bB) if bA + bB > 0 else None
                    out["band"] = "too small" if out["small"] else band(out["R"])
                    out["bandChecked"] = "too small" if out["smallChecked"] else band(out["RChecked"])
                    groups.append(out)
assert len(groups) == 108

# 'none' runs must be identical for the same year, data and switching (repeated per pair and severity)
none_by = defaultdict(set)
for y, dd, sw, lost in nones: none_by[(y, dd, sw)].add(lost)
none_repeat_ok = all(len(v) == 1 for v in none_by.values())
none_max = max(float(next(iter(v))) for v in none_by.values())


def share(gs, ok):
    judged = [g for g in gs if not g["small"]]
    n = sum(1 for g in judged if ok(g))
    return {"n": len(judged), "yes": n, "share": n / len(judged) if judged else None, "tooSmall": len(gs) - len(judged)}


# ---- Test A
A = [g for g in groups if g["switching"] > 0]
assert len(A) == 72
okA = lambda g: g["R"] <= 1.10
overall = share(A, okA)
subs = {}
for dim in ("pair", "closeSeverity", "year", "data", "switching"):
    for v in G[dim]:
        subs[f"{dim}={v}"] = share([g for g in A if g[dim] == v], okA)
every_half = all(s["share"] is not None and s["share"] > 0.5 for s in subs.values())
if overall["share"] is not None and overall["share"] >= 0.8 and every_half: verdict = "supported"
elif overall["share"] is None or overall["share"] <= 0.5: verdict = "not supported"
else: verdict = "mixed"

# ---- Test B (rule check)
B = [g for g in groups if g["switching"] == 0]
assert len(B) == 36
testB = share(B, lambda g: g["R"] < 1)
testB_fail = [g for g in B if not g["small"] and not g["R"] < 1]

# ---- reported extras
bands = defaultdict(lambda: defaultdict(int))
for g in groups: bands[f"switching={g['switching']}"][g["band"]] += 1
bands_by_pair = defaultdict(lambda: defaultdict(int))
for g in A: bands_by_pair[g["pair"]][g["band"]] += 1
checked = share(A, lambda g: g["RChecked"] is not None and g["RChecked"] <= 1.10)  # uses 'small' from lost; also report own
checked_bands = defaultdict(int)
for g in A: checked_bands[g["bandChecked"]] += 1


def rng(vals):
    vals = [v for v in vals if v is not None]
    return {"min": min(vals), "median": sorted(vals)[len(vals) // 2], "max": max(vals)} if vals else None


R_by = {}
for dim in ("pair", "closeSeverity", "year", "data", "switching"):
    for v in G[dim]:
        R_by[f"{dim}={v}"] = rng([g["R"] for g in groups if g[dim] == v and not g["small"]])
R_by_pair_sw = {f"{p} / switching={s}": rng([g["R"] for g in groups if g["pair"] == p and g["switching"] == s and not g["small"]]) for p in G["pair"] for s in G["switching"]}
R_by_pair_sev_sw = {f"{p} / sev={v} / switching={s}": rng([g["R"] for g in groups if g["pair"] == p and g["closeSeverity"] == v and g["switching"] == s and not g["small"]]) for p in G["pair"] for v in G["closeSeverity"] for s in G["switching"]}
Rblocked_by_pair_sev = {f"{p} / sev={v}": rng([g["Rblocked"] for g in groups if g["pair"] == p and g["closeSeverity"] == v]) for p in G["pair"] for v in G["closeSeverity"]}

# switching effect on R: R(0.8) - R(0.4), same pair, sev, year, data
sw_eff = []
idx = {(g["pair"], g["closeSeverity"], g["year"], g["data"], g["switching"]): g for g in groups}
for p in G["pair"]:
    for v in G["closeSeverity"]:
        for y in G["year"]:
            for dd in G["data"]:
                lo, hi = idx[(p, v, y, dd, 0.4)], idx[(p, v, y, dd, 0.8)]
                if not lo["small"] and not hi["small"]:
                    sw_eff.append({"pair": p, "closeSeverity": v, "year": y, "data": dd, "diff": hi["R"] - lo["R"]})
sw_up = sum(1 for e in sw_eff if e["diff"] > 0)

summary = {
    "verdict_testA": verdict,
    "testA_overall": overall,
    "testA_subgroups": subs,
    "testA_every_subgroup_over_half": every_half,
    "testB_switching0_R_below_1": testB,
    "testB_failures": [{k: g[k] for k in ("pair", "closeSeverity", "year", "data", "R")} for g in testB_fail],
    "none_runs_repeat_exactly": none_repeat_ok,
    "none_runs_max_lost": none_max,
    "bands_by_switching": {k: dict(v) for k, v in bands.items()},
    "bands_testA_by_pair": {k: dict(v) for k, v in bands_by_pair.items()},
    "testA_with_lostChecked": checked,
    "bands_testA_lostChecked": dict(checked_bands),
    "R_by": R_by,
    "R_by_pair_switching": R_by_pair_sw,
    "R_by_pair_sev_switching": R_by_pair_sev_sw,
    "Rblocked_by_pair_sev": Rblocked_by_pair_sev,
    "switching_effect_R08_minus_R04": {"n": len(sw_eff), "positive": sw_up, "range": rng([e["diff"] for e in sw_eff])},
    "max_R_group": max((g for g in groups if not g["small"]), key=lambda g: g["R"]),
    "min_R_group": min((g for g in groups if not g["small"]), key=lambda g: g["R"]),
}
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2, default=str)

cols = ["pair", "closeSeverity", "year", "data", "switching", "dA", "dB", "dAB", "I", "R", "band", "small",
        "dAChecked", "dBChecked", "dABChecked", "RChecked", "bandChecked", "blockedA", "blockedB", "blockedAB", "Rblocked"]
with open(os.path.join(HERE, "groups.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(cols)
    for g in groups:
        w.writerow([round(g[c], 6) if isinstance(g[c], float) else g[c] for c in cols])

# ---- figures
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

FIG = os.path.join(Q, "figures")
os.makedirs(FIG, exist_ok=True)
fig, axes = plt.subplots(1, 3, figsize=(13, 4.2), sharey=True)
yc = {2018: "#1a73e8", 2020: "#fbbc04", 2022: "#d93025"}
for ax, p in zip(axes, G["pair"]):
    for y in G["year"]:
        for dd, mk in (("reported", "o"), ("corrected", "x")):
            gs = [idx_ for idx_ in groups if idx_["pair"] == p and idx_["year"] == y and idx_["data"] == dd and idx_["closeSeverity"] == 1]
            ax.plot([g["switching"] for g in gs], [g["R"] for g in gs], marker=mk, color=yc[y], lw=0.8, label=f"{y} {dd}")
    ax.axhspan(0.90, 1.10, color="#e6f4ea", zorder=0)
    ax.axhline(1.10, color="#188038", lw=0.8, ls="--"); ax.axhline(1.25, color="#d93025", lw=0.8, ls=":")
    ax.set_xticks(G["switching"]); ax.set_xlabel("switching (how easily buyers move orders)")
    ax.set_title(p.replace("+", " + ") + " (fully closed)", fontsize=10)
axes[0].set_ylabel("R = extra shortage(both) / (A alone + B alone)")
axes[2].legend(fontsize=7, loc="upper left")
fig.suptitle("Full closures: green band = 'adds up' (0.90-1.10); above dashed = superadditive; above dotted = 'explodes'", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "ratio_full_closure.png"), dpi=130)

# half closures: alone = 0, together > 0
idx = {(g["pair"], g["closeSeverity"], g["year"], g["data"], g["switching"]): g for g in groups}
fig, ax = plt.subplots(figsize=(8, 4.2))
for i, p in enumerate(G["pair"]):
    for j, sw in enumerate(G["switching"]):
        g = idx[(p, 0.5, 2022, "corrected", sw)]
        x = i + (j - 1) * 0.27
        ax.bar(x, g["dAB"], 0.25, color=["#9aa0a6", "#1a73e8", "#d93025"][j], label=f"both half closed, switching {sw}" if i == 0 else None)
        ax.text(x, g["dAB"], "A+B alone\n= %.0f" % (g["dA"] + g["dB"]), ha="center", va="bottom", fontsize=6)
ax.set_xticks(range(3)); ax.set_xticklabels([p.replace("+", "\n+ ") for p in G["pair"]], fontsize=9)
ax.set_ylabel("extra world shortage (million barrels)")
ax.set_title("Half closures, 2022 corrected: each lane alone causes 0, both together do not", fontsize=10)
ax.legend(fontsize=8)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "half_closure.png"), dpi=130)

# figure 2: stacked bars for 2022 corrected switching 0.4, severity 1
fig, ax = plt.subplots(figsize=(8, 4.2))
labels = []
for i, p in enumerate(G["pair"]):
    g = idx[(p, 1.0, 2022, "corrected", 0.4)]
    ax.bar(i - 0.2, g["dA"], 0.35, color="#1a73e8", label="lane A alone" if i == 0 else None)
    ax.bar(i - 0.2, g["dB"], 0.35, bottom=g["dA"], color="#fbbc04", label="lane B alone (stacked on A)" if i == 0 else None)
    ax.bar(i + 0.2, g["dAB"], 0.35, color="#d93025", label="both lanes at once" if i == 0 else None)
    labels.append(p.replace("+", "\n+ "))
ax.set_xticks(range(3)); ax.set_xticklabels(labels, fontsize=9)
ax.set_ylabel("world shortage over the run (million barrels)")
ax.set_title("Example: 2022, corrected data, fully closed 6 months, switching 0.4", fontsize=10)
ax.legend(fontsize=8)
fig.tight_layout()
fig.savefig(os.path.join(FIG, "example_2022.png"), dpi=130)

print(json.dumps({k: summary[k] for k in ("verdict_testA", "testA_overall", "testA_every_subgroup_over_half", "testB_switching0_R_below_1", "none_runs_repeat_exactly", "none_runs_max_lost")}, indent=1, default=str))
