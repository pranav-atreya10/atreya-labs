"""
Analysis of output/main_strait.csv (STRAIT VERSION), exactly by the "analysis" rules in main_strait.json
(committed as 7011564 before the run). Run from anywhere:
    python3 research/questions/03-clock-runs-out/analysis/analyze_strait.py
Writes analysis/clocks_strait.csv, analysis/summary_strait.json, analysis/compare_node_strait.csv and
figures/strait_*.png. Reads main_strait.csv, main_strait.json and (for the descriptive comparison only)
analysis/clocks.csv from the node-shock version. Does not change any node-shock file.
"""
import csv, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
plan = json.load(open(os.path.join(Q, "main_strait.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main_strait.csv"))))
G = plan["grid"]
DATA, YEARS, SEVS = G["data"], G["year"], G["closureSeverity"]
DURS, MODES, STOCKS = G["closureMonths"], G["stockMode"], G["stockDays"]
M = {0: 0, 15: 0, 30: 1, 60: 2, 90: 3}
TOP = max(DURS)

run = {}
for r in rows:
    run[(r["data"], int(r["year"]), float(r["closureSeverity"]), int(r["closureMonths"]), r["stockMode"], int(r["stockDays"]))] = r
assert len(run) == len(rows) == 840, len(rows)

ratio = lambda r: float(r["outsideRatio"])

def clock(d, y, s, mode, S, ok):
    c = 0
    for D in DURS:
        if not ok(run[(d, y, s, D, mode, S)]):
            break
        c = D
    return c

rules = {
    "r<=5% (verdict)": lambda r: ratio(r) <= 0.05,
    "r<=2%": lambda r: ratio(r) <= 0.02,
    "r<=10%": lambda r: ratio(r) <= 0.10,
    "worstMonthOutside<=0.005": lambda r: float(r["worstMonthOutside"]) <= 0.005,
}
KEYS = [(d, y, s, m, S) for d in DATA for y in YEARS for s in SEVS for m in MODES for S in STOCKS]
clocks = {n: {k: clock(*k, ok) for k in KEYS} for n, ok in rules.items()}
C = clocks["r<=5% (verdict)"]

# Test A: uniform, S in 30/60/90
A = [((d, y, s, S), C[(d, y, s, "uniform", S)] >= M[S]) for d in DATA for y in YEARS for s in SEVS for S in (30, 60, 90)]
A_pass = sum(ok for _, ok in A)
def sub(checks, i, v):
    x = [ok for k, ok in checks if k[i] == v]
    return sum(x), len(x)
A_sub = {f"data={v}": sub(A, 0, v) for v in DATA}
A_sub.update({f"year={v}": sub(A, 1, v) for v in YEARS})
A_sub.update({f"severity={v}": sub(A, 2, v) for v in SEVS})
A_by_S = {f"stockDays={v}": sub(A, 3, v) for v in (30, 60, 90)}   # reported only
A_ok = A_pass >= 0.8 * len(A) and all(p * 2 > n for p, n in A_sub.values())

# Test B: jodi with fallback 0 -> clock 0
B = [((d, y, s), C[(d, y, s, "jodi", 0)] == 0) for d in DATA for y in YEARS for s in SEVS]
B_pass = sum(ok for _, ok in B)
B_ok = B_pass >= 10

# Test C: clock(jodi,S) <= clock(uniform,S), S in 60/90
Cc = [((d, y, s, S), C[(d, y, s, "jodi", S)] <= C[(d, y, s, "uniform", S)]) for d in DATA for y in YEARS for s in SEVS for S in (60, 90)]
C_pass = sum(ok for _, ok in Cc)
C_ok = C_pass >= 0.8 * len(Cc)

n_ok = A_ok + B_ok + C_ok
verdict = "supported" if n_ok == 3 else "mixed" if n_ok == 2 else "not supported"

# Sanity: clock never falls as stockDays rises (within stock mode)
falls = [k for k in KEYS for S2 in STOCKS if S2 > k[4] and C[(k[0], k[1], k[2], k[3], S2)] < C[k]]
gulf_max = max(float(r["shortGulf"]) for r in rows)

# Expectation (i): r >= 0.75 with uniform 0 days at 1 month
exp_i = [((d, y, s), ratio(run[(d, y, s, 1, "uniform", 0)])) for d in DATA for y in YEARS for s in SEVS]

# Expectation (ii): strait clock <= node-shock clock (descriptive)
node = {}
for r in csv.DictReader(open(os.path.join(HERE, "clocks.csv"))):
    node[(r["data"], int(r["year"]), float(r["severity"]), int(r["stockDays"]))] = int(r["clock[r<=5% (verdict)]"])
pairs = [((d, y, s, S), C[(d, y, s, "uniform", S)], node[(d, y, s, S)]) for d in DATA for y in YEARS for s in SEVS for S in STOCKS]
exp_ii = sum(st <= nd for _, st, nd in pairs)
with open(os.path.join(HERE, "compare_node_strait.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["data", "year", "severity", "stockDays", "clock_strait_uniform", "clock_node_shock", "clock_strait_jodi"])
    for (d, y, s, S), st, nd in pairs:
        w.writerow([d, y, s, S, st, nd, C[(d, y, s, "jodi", S)]])

with open(os.path.join(HERE, "clocks_strait.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["data", "year", "closureSeverity", "stockMode", "stockDays", "required_min"] + [f"clock[{n}]" for n in rules] + [f"r_at_{D}" for D in DURS])
    for k in KEYS:
        w.writerow(list(k) + [M[k[4]]] + [clocks[n][k] for n in rules] + [round(ratio(run[(k[0], k[1], k[2], D, k[3], k[4])]), 4) for D in DURS])

def med(v):
    v = sorted(v); return v[len(v) // 2] if len(v) % 2 else (v[len(v) // 2 - 1] + v[len(v) // 2]) / 2
summary = {
    "verdict": verdict,
    "testA": {"pass": A_pass, "of": len(A), "share": round(A_pass / len(A), 3), "passes_test": A_ok, "by": {k: f"{p}/{n}" for k, (p, n) in {**A_sub, **A_by_S}.items()}, "fails": [list(k) for k, ok in A if not ok]},
    "testB": {"pass": B_pass, "of": len(B), "passes_test": B_ok, "fails": [list(k) for k, ok in B if not ok]},
    "testC": {"pass": C_pass, "of": len(Cc), "share": round(C_pass / len(Cc), 3), "passes_test": C_ok, "fails": [list(k) for k, ok in Cc if not ok]},
    "sanity_clock_falls": falls,
    "max_shortGulf": gulf_max,
    "expectation_i_r_uniform0_1month": {"min": round(min(v for _, v in exp_i), 4), "max": round(max(v for _, v in exp_i), 4), "holds": sum(v >= 0.75 for _, v in exp_i), "of": len(exp_i),
                                        "values": {f"{d} {y} sev{s}": round(v, 4) for (d, y, s), v in exp_i}},
    "expectation_ii_strait_le_node": {"holds": exp_ii, "of": len(pairs)},
    "median_clock": {n: {m: {str(S): med([v[(d, y, s, m, S)] for d in DATA for y in YEARS for s in SEVS]) for S in STOCKS} for m in MODES} for n, v in clocks.items()},
}
json.dump(summary, open(os.path.join(HERE, "summary_strait.json"), "w"), indent=2)
print(json.dumps(summary, indent=2))

print("\nClock (months, r<=5%); columns = stockDays", STOCKS)
for m in MODES:
    for s in SEVS:
        for d in DATA:
            for y in YEARS:
                print(f"{m:7} sev {s} {d:9} {y}: " + "  ".join(f"{C[(d, y, s, m, S)]:>2}{'+' if C[(d, y, s, m, S)] == TOP else ' '}" for S in STOCKS))
print("\nNode-shock vs strait (uniform) clocks:")
for (d, y, s, S), st, nd in pairs:
    if d == "corrected": print(f"{y} sev {s} S {S:>2}: node {nd:>2}  strait {st:>2}  strait-jodi {C[(d, y, s, 'jodi', S)]:>2}")

# ---------- Figures ----------
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
COL = {2018: "#1f77b4", 2020: "#d62728", 2022: "#2ca02c"}
LS = {"reported": "-", "corrected": "--"}
ticks = ([0] + DURS, ["0"] + [str(D) for D in DURS[:-1]] + [f"{TOP}+"])

# Figure 1: clock vs stockDays, rows = stock mode, cols = severity
fig, axes = plt.subplots(2, 2, figsize=(10, 7.5), sharey=True, sharex=True)
for i, m in enumerate(MODES):
    for j, s in enumerate(SEVS):
        ax = axes[i][j]
        ax.step(STOCKS, [M[S] for S in STOCKS], where="post", color="black", lw=2, alpha=0.35, label="face value m(S)")
        for d in DATA:
            for k, y in enumerate(YEARS):
                off = (k - 1) * 0.6 + (0.2 if d == "corrected" else -0.2)
                ax.plot([S + off for S in STOCKS], [C[(d, y, s, m, S)] for S in STOCKS], LS[d], marker="o", ms=4, color=COL[y], label=f"{y} {d}")
        what = "same days for every place" if m == "uniform" else "JODI days; days below only where none reported"
        ax.set_title(f"{'Half' if s == 0.5 else 'Full'} closure, stocks: {what}", fontsize=9)
        ax.set_xticks(STOCKS)
        if i == 1: ax.set_xlabel("Days of stocks (stockDays)")
        if j == 0: ax.set_ylabel("Clock: longest closure (months)\nwith shortage outside Gulf <= 5% of blocked oil")
axes[0][0].set_yticks(ticks[0]); axes[0][0].set_yticklabels(ticks[1])
axes[0][1].legend(fontsize=7, frameon=False, loc="upper left")
fig.suptitle("Strait version (Hormuz closure, assumed route tags). Unvalidated prototype model, not a real-world finding.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "strait_clock_vs_stocks.png"), dpi=150)

# Figure 2: r vs closure length, 2022 corrected, full closure, both stock modes
fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
cmap = plt.get_cmap("viridis")
for ax, m in zip(axes, MODES):
    for j, S in enumerate(STOCKS):
        ax.plot(DURS, [ratio(run[("corrected", 2022, 1.0, D, m, S)]) for D in DURS], marker="o", ms=4, color=cmap(j / (len(STOCKS) - 1)), label=f"{S} days")
    ax.axhline(0.05, color="black", lw=1, ls=":", label="5% threshold")
    ax.set_title(f"2022, corrected, full closure, stocks {m}", fontsize=9)
    ax.set_xlabel("Months of full closure (then 4 months reopening)")
    ax.set_xticks(DURS)
axes[0].set_ylabel("Shortage outside the Gulf\n/ Hormuz oil blocked")
axes[1].legend(fontsize=8, frameon=False)
fig.suptitle("Strait version. Unvalidated prototype model, not a real-world finding.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "strait_share_vs_duration_2022.png"), dpi=150)

# Figure 3: node-shock clock vs strait clock (uniform), all pairs
fig, ax = plt.subplots(figsize=(5, 4.5))
import random
rnd = random.Random(1)
for (d, y, s, S), st, nd in pairs:
    ax.scatter(nd + rnd.uniform(-0.25, 0.25), st + rnd.uniform(-0.25, 0.25), s=18, color=COL[y], marker="o" if s == 1.0 else "^", alpha=0.7)
ax.plot([0, TOP], [0, TOP], color="grey", lw=1, ls=":")
ax.set_xlabel("Node-shock clock (months, main.json)"); ax.set_ylabel("Strait clock, uniform stocks (months)")
ax.set_xticks(ticks[0]); ax.set_xticklabels(ticks[1]); ax.set_yticks(ticks[0]); ax.set_yticklabels(ticks[1])
ax.set_title("Same data, year, 'severity' and stock days\n(circles: severity 1, triangles: 0.5; colour = year)", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "strait_vs_node_clock.png"), dpi=150)
print("figures written")
