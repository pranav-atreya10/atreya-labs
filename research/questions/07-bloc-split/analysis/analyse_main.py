"""Analysis of output/main.csv, exactly by the rules fixed in main.json "analysis" before the run.
Run from the repo root:  python3 research/questions/07-bloc-split/analysis/analyse_main.py
Writes analysis/main_pairs.csv, analysis/main_summary.json and figures/*.png. Reads only; never edits the CSV.
"""
import csv, json, os, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
plan = json.load(open(os.path.join(Q, "main.json")))
KEY = ["data", "year", "target", "severity", "switching"]
NUM = ["lost", "lostByOthersChecked", "lostWest", "lostEast", "lostUnaligned", "lostWestChecked", "lostUnalignedChecked", "lostOutput", "passedOn", "crossBlocRoutes"]
by = defaultdict(dict)
for r in rows:
    by[tuple(r[k] for k in KEY)][r["blocs"]] = r

pairs = []
for k, d in sorted(by.items()):
    off, cap = d["off"], d["cap"]
    p = dict(zip(KEY, k))
    for c in NUM:
        p[c + "_off"] = float(off[c]); p[c + "_cap"] = float(cap[c]); p["d_" + c] = float(cap[c]) - float(off[c])
    if p["target"] == "RUS":
        p["A"] = abs(p["d_lost"]) <= 0.01 * p["lost_off"]
    else:
        p["B1"] = p["d_lostWestChecked"] > 0.1
        p["B2"] = p["d_lostUnalignedChecked"] < -0.1
    p["sanity_routes_equal"] = p["crossBlocRoutes_off"] == p["crossBlocRoutes_cap"]
    pairs.append(p)

rus = [p for p in pairs if p["target"] == "RUS"]
oth = [p for p in pairs if p["target"] != "RUS"]
# COUNTING MISTAKE IN THE PLAN (found when this script first ran, after the run): main.json says 48 pairs
# (12 Russia, 36 others), but the grid gives 96 pairs (24 Russia, 72 others), because severity and switching
# were each counted once instead of twice. The analysis text is NOT changed. Its thresholds are read as the
# same SHARES: Test A "at least 10 of 12" -> at least 10/12 of the pairs (20 of 24); "6 or fewer of 12" ->
# at most half (12 of 24). B1 and B2 were already written as shares (80%, 50%), so they are unaffected.
assert len(rus) == 24 and len(oth) == 72, (len(rus), len(oth))

def frac(ps, t):
    return sum(p[t] for p in ps) / len(ps)

def every_group_over_half(ps, t):
    worst = {}
    for g in ["target", "year", "data"]:
        for v in sorted(set(p[g] for p in ps)):
            sub = [p for p in ps if p[g] == v]
            worst[f"{g}={v}"] = f"{sum(p[t] for p in sub)}/{len(sub)}"
    ok = all(int(s.split("/")[0]) * 2 > int(s.split("/")[1]) for s in worst.values())
    return ok, worst

A_n = sum(p["A"] for p in rus)
B1_f, B2_f = frac(oth, "B1"), frac(oth, "B2")
B1_groups_ok, B1_groups = every_group_over_half(oth, "B1")
B2_groups_ok, B2_groups = every_group_over_half(oth, "B2")
supported = A_n * 12 >= 10 * len(rus) and B1_f >= 0.8 and B2_f >= 0.8 and B1_groups_ok and B2_groups_ok
not_supported = A_n * 2 <= len(rus) or B1_f <= 0.5 or B2_f <= 0.5
verdict = "SUPPORTED" if supported else "NOT SUPPORTED" if not_supported else "MIXED"

def part(name, n, total, groups_ok=None):
    f = n / total
    if name == "A":
        return "holds" if n * 12 >= 10 * total else "fails" if n * 2 <= total else "mixed"
    return "holds" if (f >= 0.8 and groups_ok) else "fails" if f <= 0.5 else "mixed"

# Sanity: off runs equal the plain model
sys.path.insert(0, HERE)
plain_ok = None
try:
    import subprocess
    root = os.path.dirname(os.path.dirname(os.path.dirname(Q)))
    js = ("const a=require('./lab/adapters/agentcountry.js');const rows=JSON.parse(process.argv[1]);"
          "console.log(JSON.stringify(rows.map(s=>+a.runOne(s).lost.toFixed(6))));")
    offs = [r for r in rows if r["blocs"] == "off"]
    fixed = {k: v for k, v in plan["fixed"].items() if k not in ("blocList", "blocCap")}
    settings = [dict(fixed, data=r["data"], year=int(r["year"]), target=r["target"], severity=float(r["severity"]), switching=float(r["switching"])) for r in offs]
    out = subprocess.run(["node", "-e", js, json.dumps(settings)], cwd=root, capture_output=True, text=True, check=True).stdout
    plain = json.loads(out)
    plain_ok = all(abs(float(r["lost"]) - v) < 1e-6 for r, v in zip(offs, plain))
except Exception as e:  # report, do not hide
    plain_ok = f"could not check: {e}"

summary = {
    "label": "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.",
    "verdict": verdict,
    "A": {"held": A_n, "of": len(rus), "part": part("A", A_n, len(rus))},
    "B1": {"held": sum(p["B1"] for p in oth), "of": len(oth), "share": round(B1_f, 3), "groups": B1_groups, "every_group_over_half": B1_groups_ok, "part": part("B1", sum(p["B1"] for p in oth), len(oth), B1_groups_ok)},
    "B2": {"held": sum(p["B2"] for p in oth), "of": len(oth), "share": round(B2_f, 3), "groups": B2_groups, "every_group_over_half": B2_groups_ok, "part": part("B2", sum(p["B2"] for p in oth), len(oth), B2_groups_ok)},
    "sanity_off_equals_plain_model": plain_ok,
    "sanity_crossBlocRoutes_equal_in_pairs": all(p["sanity_routes_equal"] for p in pairs),
    "crossBlocRoutes": {f"{p['data']} {p['year']}": p["crossBlocRoutes_off"] for p in pairs},
}
# Descriptive: does |delta| grow with switching?
def mean(xs):
    return sum(xs) / len(xs) if xs else 0
for c in ["lost", "lostByOthersChecked", "lostWest", "lostEast", "lostUnaligned"]:
    summary.setdefault("mean_abs_delta_by_switching", {})[c] = {s: round(mean([abs(p["d_" + c]) for p in pairs if p["switching"] == s]), 3) for s in ["0.2", "0.8"]}
summary["bigger_at_high_switching_share"] = {
    c: f"{sum(abs(by_s['0.8']['d_'+c]) > abs(by_s['0.2']['d_'+c]) for by_s in [ {s: p for p in pairs if (p['data'],p['year'],p['target'],p['severity'])==g for s in [p['switching']]} for g in sorted(set((p['data'],p['year'],p['target'],p['severity']) for p in pairs))])}/48"
    for c in ["lost", "lostWestChecked", "lostUnalignedChecked"]}
summary["plan_counting_mistake"] = "main.json said 48 pairs (12 RUS, 36 others); the grid has 96 (24 RUS, 72 others). Thresholds read as the same shares."

with open(os.path.join(HERE, "main_pairs.csv"), "w", newline="") as f:
    cols = KEY + ["A", "B1", "B2"] + [c + s for c in NUM for s in ("_off", "_cap")] + ["d_" + c for c in NUM]
    w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
    w.writeheader()
    for p in pairs:
        w.writerow({k: (round(v, 6) if isinstance(v, float) else v) for k, v in p.items()})
json.dump(summary, open(os.path.join(HERE, "main_summary.json"), "w"), indent=2)
print(json.dumps(summary, indent=2))

# Figures
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
INK, MUTED, GRID = "#1f2328", "#59636e", "#d0d7de"
C_W, C_U, C_T = "#2f6fb5", "#c46a1b", "#6b6b6b"
plt.rcParams.update({"font.size": 10, "axes.edgecolor": GRID, "axes.labelcolor": INK, "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False, "axes.spines.right": False})

# Fig 1: delta West vs delta unaligned for the 72 non-Russia pairs, one dot per pair.
fig, ax = plt.subplots(figsize=(7, 5))
marks = {"SAU": "o", "USA": "s", "MEAST": "^"}
for t, m in marks.items():
    ps = [p for p in oth if p["target"] == t]
    ax.scatter([p["d_lostWestChecked"] for p in ps], [p["d_lostUnalignedChecked"] for p in ps], marker=m, s=36, label=f"{t} shocked", color={"SAU": C_W, "USA": C_U, "MEAST": C_T}[t], alpha=0.85)
ax.axhline(0, color=GRID, lw=1); ax.axvline(0, color=GRID, lw=1)
ax.set_xlabel("Change in West shortage, cap minus off (million barrels)")
ax.set_ylabel("Change in unaligned shortage, cap minus off (million barrels)")
ax.set_title("Prediction B: dots should sit bottom-right (West worse, unaligned better)", fontsize=10, color=INK, loc="left")
ax.legend(frameon=False, fontsize=9)
fig.text(0.01, 0.01, "Model output from an unvalidated prototype, not real-world data. Unreliable places and the shocked node left out.", fontsize=7.5, color=MUTED)
fig.tight_layout(rect=(0, 0.03, 1, 1)); fig.savefig(os.path.join(Q, "figures", "fig1_delta_west_vs_unaligned.png"), dpi=150); plt.close(fig)

# Fig 2: Russia pairs, relative change in total lost.
fig, ax = plt.subplots(figsize=(7, 4))
labels = [f"{p['data'][:4]} {p['year']}\nsev {p['severity']} sw {p['switching']}" for p in rus]
vals = [100 * p["d_lost"] / p["lost_off"] for p in rus]
ax.bar(range(len(rus)), vals, color=C_W, width=0.6)
ax.axhspan(-1, 1, color="#e8eef6", zorder=0)
ax.set_xticks(range(len(rus))); ax.set_xticklabels(labels, fontsize=6.5, rotation=60, ha="right")
ax.set_ylabel("Change in total shortage (%)")
ax.set_title("Prediction A: Russia shocked; shaded band = within 1% (prediction)", fontsize=10, color=INK, loc="left")
fig.text(0.01, 0.01, "Model output from an unvalidated prototype, not real-world data.", fontsize=7.5, color=MUTED)
fig.tight_layout(rect=(0, 0.03, 1, 1)); fig.savefig(os.path.join(Q, "figures", "fig2_russia_delta_lost.png"), dpi=150); plt.close(fig)

# Fig 3: where the shortage is, off vs cap, summed over the 72 non-Russia pairs, by target.
fig, ax = plt.subplots(figsize=(7, 4))
ts = ["SAU", "USA", "MEAST"]
x = range(len(ts)); w = 0.2
for j, (col, name, color) in enumerate([("lostWest", "West", C_W), ("lostUnaligned", "Unaligned", C_U)]):
    for i2, mode in enumerate(["off", "cap"]):
        v = [sum(p[f"{col}_{mode}"] for p in oth if p["target"] == t) for t in ts]
        ax.bar([xi + (2 * j + i2 - 1.5) * w for xi in x], v, w * 0.95, color=color, alpha=1 if mode == "cap" else 0.45, label=f"{name}, {mode}")
ax.set_xticks(list(x)); ax.set_xticklabels([f"{t} shocked" for t in ts])
ax.set_ylabel("Shortage, summed over 24 pairs (million barrels)")
ax.set_title("Shortage outside the shocked node: one world (off) vs capped blocs (cap)", fontsize=10, color=INK, loc="left")
ax.legend(frameon=False, fontsize=8, ncol=2)
fig.text(0.01, 0.01, "Model output from an unvalidated prototype, not real-world data. Russia (East) shortage not shown.", fontsize=7.5, color=MUTED)
fig.tight_layout(rect=(0, 0.03, 1, 1)); fig.savefig(os.path.join(Q, "figures", "fig3_where_shortage_goes.png"), dpi=150); plt.close(fig)
