"""
Analysis of output/main.csv, exactly by the "analysis" rules in main.json (fixed before the run).
Run from anywhere:  python3 research/questions/03-clock-runs-out/analysis/analyze.py
Writes analysis/clocks.csv, analysis/summary.json and figures/*.png. Reads nothing but main.csv and main.json.
"""
import csv, json, os
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
plan = json.load(open(os.path.join(Q, "main.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))

DATA, YEARS, SEVS = plan["grid"]["data"], plan["grid"]["year"], plan["grid"]["severity"]
DURS, STOCKS = plan["grid"]["duration"], plan["grid"]["stockDays"]
M = {0: 0, 15: 0, 30: 1, 60: 2, 90: 3}      # required minimum clock m(S), from the analysis rules
TOP = max(DURS)

run = {}
for r in rows:
    key = (r["data"], int(r["year"]), float(r["severity"]), int(r["duration"]), int(r["stockDays"]))
    run[key] = r
assert len(run) == len(rows) == 420, len(rows)

def ratio(r):
    lo = float(r["lostOutput"])
    return float(r["lostByOthersChecked"]) / lo if lo > 0 else 0.0

def clock(d, y, s, S, ok):
    """Longest grid duration D with ok(run) true for D and every shorter one. 0 if 1 month fails. TOP means 'TOP or more'."""
    c = 0
    for D in DURS:
        if not ok(run[(d, y, s, D, S)]):
            break
        c = D
    return c

rules = {
    "r<=5% (verdict)": lambda r: ratio(r) <= 0.05,
    "r<=2%": lambda r: ratio(r) <= 0.02,
    "r<=10%": lambda r: ratio(r) <= 0.10,
    "worstMonth<=0.005": lambda r: float(r["worstMonth"]) <= 0.005,
}
clocks = {name: {(d, y, s, S): clock(d, y, s, S, ok) for d in DATA for y in YEARS for s in SEVS for S in STOCKS} for name, ok in rules.items()}
C = clocks["r<=5% (verdict)"]

# Test A
A = [((d, y, s, S), C[(d, y, s, S)] >= M[S]) for d in DATA for y in YEARS for s in SEVS for S in (30, 60, 90)]
A_pass = sum(ok for _, ok in A)
def share_by(i, value):
    sub = [ok for k, ok in A if k[i] == value]
    return sum(sub), len(sub)
A_sub = {f"data={v}": share_by(0, v) for v in DATA}
A_sub.update({f"year={v}": share_by(1, v) for v in YEARS})
A_sub.update({f"severity={v}": share_by(2, v) for v in SEVS})
A_sub.update({f"stockDays={v}": share_by(3, v) for v in (30, 60, 90)})   # reported, not part of the 'every' rule
zero = sum(C[(d, y, s, 0)] == 0 for d in DATA for y in YEARS for s in SEVS)

# Test B
B = [((d, y, S), C[(d, y, 0.5, S)] >= C[(d, y, 1.0, S)]) for d in DATA for y in YEARS for S in STOCKS]
B_pass = sum(ok for _, ok in B)

# Verdict
every_sub = all(p * 2 > n for k, (p, n) in A_sub.items() if not k.startswith("stockDays"))
if A_pass / len(A) >= 0.8 and every_sub and zero >= 10 and B_pass / len(B) >= 0.8:
    verdict = "supported"
elif A_pass / len(A) <= 0.5:
    verdict = "not supported"
else:
    verdict = "mixed"

# Sanity: clock never falls as stocks rise
falls = [(d, y, s, S1, S2) for d in DATA for y in YEARS for s in SEVS for S1, S2 in zip(STOCKS, STOCKS[1:]) if C[(d, y, s, S2)] < C[(d, y, s, S1)]]

# Save the clock table
with open(os.path.join(HERE, "clocks.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["data", "year", "severity", "stockDays", "required_min"] + [f"clock[{n}]" for n in rules] + [f"r_at_{D}" for D in DURS])
    for d in DATA:
        for y in YEARS:
            for s in SEVS:
                for S in STOCKS:
                    w.writerow([d, y, s, S, M[S]] + [clocks[n][(d, y, s, S)] for n in rules] + [round(ratio(run[(d, y, s, D, S)]), 4) for D in DURS])

summary = {
    "verdict": verdict,
    "testA": {"pass": A_pass, "of": len(A), "share": round(A_pass / len(A), 3), "by": {k: f"{p}/{n}" for k, (p, n) in A_sub.items()},
              "fails": [list(k) for k, ok in A if not ok]},
    "clock0_is_0": f"{zero}/12",
    "testB": {"pass": B_pass, "of": len(B), "share": round(B_pass / len(B), 3), "fails": [list(k) for k, ok in B if not ok]},
    "sanity_clock_falls": falls,
    "median_clock": {name: {str(S): sorted(v[(d, y, s, S)] for d in DATA for y in YEARS for s in SEVS)[6] for S in STOCKS} for name, v in clocks.items()},
}
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
print(json.dumps(summary, indent=2))

# Print the main clock table (for RESULTS.md)
print("\nClock (months, r<=5%) by group; columns = stockDays", STOCKS)
for s in SEVS:
    for d in DATA:
        for y in YEARS:
            print(f"sev {s} {d:9} {y}: " + "  ".join(f"{C[(d, y, s, S)]:>2}{'+' if C[(d, y, s, S)] == TOP else ' '}" for S in STOCKS))

# ---------- Figures ----------
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
COL = {2018: "#1f77b4", 2020: "#d62728", 2022: "#2ca02c"}
LS = {"reported": "-", "corrected": "--"}

# Figure 1: clock vs stockDays, one panel per severity, with the hypothesis minimum
fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
for ax, s in zip(axes, SEVS):
    ax.step(STOCKS, [M[S] for S in STOCKS], where="post", color="black", lw=2, alpha=0.35, label="hypothesis minimum m(S)")
    for d in DATA:
        for i, y in enumerate(YEARS):
            off = (i - 1) * 0.6 + (0.2 if d == "corrected" else -0.2)
            ax.plot([S + off for S in STOCKS], [C[(d, y, s, S)] for S in STOCKS], LS[d], marker="o", ms=4, color=COL[y], label=f"{y} {d}")
    ax.set_title(f"{'Half' if s == 0.5 else 'Full'} loss of Middle East output (severity {s})")
    ax.set_xlabel("Days of stocks (same for every place)")
    ax.set_xticks(STOCKS)
axes[0].set_ylabel("Clock: longest loss (months) with\nothers' shortage <= 5% of lost output")
axes[0].set_yticks([0] + DURS)
axes[0].set_yticklabels(["0"] + [str(D) for D in DURS[:-1]] + [f"{TOP}+"])
axes[1].legend(fontsize=8, frameon=False, loc="upper left")
fig.suptitle("Node-shock version (not a strait closure). Unvalidated prototype model, not a real-world finding.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "clock_vs_stocks.png"), dpi=150)

# Figure 2: r against duration for each stock level (2022 corrected), both severities
fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
cmap = plt.get_cmap("viridis")
for ax, s in zip(axes, SEVS):
    for j, S in enumerate(STOCKS):
        ax.plot(DURS, [ratio(run[("corrected", 2022, s, D, S)]) for D in DURS], marker="o", ms=4, color=cmap(j / (len(STOCKS) - 1)), label=f"{S} days")
    ax.axhline(0.05, color="black", lw=1, ls=":", label="5% threshold")
    ax.set_title(f"2022, corrected data, severity {s}")
    ax.set_xlabel("How long the full loss lasts (months, then 4 months of repair)")
    ax.set_xticks(DURS)
axes[0].set_ylabel("Shortage outside the Middle East\n/ Middle East output lost")
axes[1].legend(fontsize=8, frameon=False)
fig.suptitle("Node-shock version. Unvalidated prototype model, not a real-world finding.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "share_vs_duration_2022.png"), dpi=150)
print("figures written")
