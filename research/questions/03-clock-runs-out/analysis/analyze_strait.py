"""
Analysis of output/main_strait.csv, exactly by the "analysis" rules in main_strait.json (fixed before the run).
Run from anywhere:  python3 research/questions/03-clock-runs-out/analysis/analyze_strait.py
Writes analysis/clocks_strait.csv, analysis/summary_strait.json and figures/strait_*.png.
Reads main_strait.csv and main_strait.json, plus main.csv (the node-shock version) for Test C.
"""
import csv, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
plan = json.load(open(os.path.join(Q, "main_strait.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main_strait.csv"))))
node_rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))

DATA, YEARS, SEVS = plan["grid"]["data"], plan["grid"]["year"], plan["grid"]["closeSeverity"]
DURS, STOCKS = plan["grid"]["closeMonths"], plan["grid"]["stockDays"]
M = {0: 0, 15: 0, 30: 1, 60: 2, 90: 3}      # required minimum clock m(S), from the analysis rules
TOP = max(DURS)

run = {}
for r in rows:
    run[(r["data"], int(r["year"]), float(r["closeSeverity"]), int(r["closeMonths"]), int(r["stockDays"]))] = r
assert len(run) == len(rows) == 420, len(rows)
node = {}
for r in node_rows:
    node[(r["data"], int(r["year"]), float(r["severity"]), int(r["duration"]), int(r["stockDays"]))] = r
assert len(node) == 420

def ratio(r, col="lostByOthersChecked"):
    b = float(r["blockedHormuz"])
    return float(r[col]) / b if b > 0 else 0.0

def node_ratio(r):
    lo = float(r["lostOutput"])
    return float(r["lostByOthersChecked"]) / lo if lo > 0 else 0.0

def clock_of(table, d, y, s, S, ok):
    """Longest grid duration D with ok(run) true for D and every shorter one. 0 if 1 month fails. TOP means 'TOP or more'."""
    c = 0
    for D in DURS:
        if not ok(table[(d, y, s, D, S)]):
            break
        c = D
    return c

rules = {
    "r<=5% (verdict)": lambda r: ratio(r) <= 0.05,
    "r<=2%": lambda r: ratio(r) <= 0.02,
    "r<=10%": lambda r: ratio(r) <= 0.10,
    "r(all others)<=5%": lambda r: ratio(r, "lostByOthers") <= 0.05,
    "worstMonth<=0.005": lambda r: float(r["worstMonth"]) <= 0.005,
}
G = [(d, y, s, S) for d in DATA for y in YEARS for s in SEVS for S in STOCKS]
clocks = {name: {g: clock_of(run, *g, ok) for g in G} for name, ok in rules.items()}
C = clocks["r<=5% (verdict)"]
CN = {g: clock_of(node, *g, lambda r: node_ratio(r) <= 0.05) for g in G}   # node-shock clock, same rule as main.json

# Test A
A = [((d, y, s, S), C[(d, y, s, S)] >= M[S]) for d in DATA for y in YEARS for s in SEVS for S in (30, 60, 90)]
A_pass = sum(ok for _, ok in A)
def share_by(i, value):
    sub = [ok for k, ok in A if k[i] == value]
    return sum(sub), len(sub)
A_sub = {f"data={v}": share_by(0, v) for v in DATA}
A_sub.update({f"year={v}": share_by(1, v) for v in YEARS})
A_sub.update({f"closeSeverity={v}": share_by(2, v) for v in SEVS})
A_sub.update({f"stockDays={v}": share_by(3, v) for v in (30, 60, 90)})   # reported, not part of the 'every' rule
zero = sum(C[(d, y, s, 0)] == 0 for d in DATA for y in YEARS for s in SEVS)

# Test B
B = [((d, y, S), C[(d, y, 0.5, S)] >= C[(d, y, 1.0, S)]) for d in DATA for y in YEARS for S in STOCKS]
B_pass = sum(ok for _, ok in B)

# Verdict (Tests A and B)
every_sub = all(p * 2 > n for k, (p, n) in A_sub.items() if not k.startswith("stockDays"))
if A_pass / len(A) >= 0.8 and every_sub and zero >= 10 and B_pass / len(B) >= 0.8:
    verdict = "supported"
elif A_pass / len(A) <= 0.5:
    verdict = "not supported"
else:
    verdict = "mixed"

# Test C (judged on its own)
Cc = [((d, y, s, S), C[(d, y, s, S)] <= CN[(d, y, s, S)]) for d in DATA for y in YEARS for s in SEVS for S in (15, 30, 60, 90)]
C_pass = sum(ok for _, ok in Cc)
testC = "holds" if C_pass / len(Cc) >= 0.8 else ("fails" if C_pass / len(Cc) <= 0.5 else "mixed")

# Sanity: clock never falls as stocks rise
falls = [(d, y, s, S1, S2) for d in DATA for y in YEARS for s in SEVS for S1, S2 in zip(STOCKS, STOCKS[1:]) if C[(d, y, s, S2)] < C[(d, y, s, S1)]]

with open(os.path.join(HERE, "clocks_strait.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["data", "year", "closeSeverity", "stockDays", "required_min", "clock_node_shock"] + [f"clock[{n}]" for n in rules]
               + [f"r_at_{D}" for D in DURS] + [f"r_node_at_{D}" for D in DURS] + [f"lostGulf_at_{D}" for D in DURS])
    for g in G:
        d, y, s, S = g
        w.writerow([d, y, s, S, M[S], CN[g]] + [clocks[n][g] for n in rules]
                   + [round(ratio(run[(d, y, s, D, S)]), 4) for D in DURS]
                   + [round(node_ratio(node[(d, y, s, D, S)]), 4) for D in DURS]
                   + [round(float(run[(d, y, s, D, S)]["lostGulf"]), 3) for D in DURS])

def med(table):
    """Range (min-max) of the clock over the 6 groups (data x year) of each severity. A median over both severities would hide the split."""
    out = {}
    for s in SEVS:
        for S in STOCKS:
            v = sorted(table[(d, y, s, S)] for d in DATA for y in YEARS)
            out[f"severity {s}, {S} days"] = f"{v[0]}-{v[-1]}" if v[0] != v[-1] else str(v[0])
    return out

summary = {
    "verdict": verdict,
    "testA": {"pass": A_pass, "of": len(A), "share": round(A_pass / len(A), 3), "by": {k: f"{p}/{n}" for k, (p, n) in A_sub.items()},
              "fails": [list(k) for k, ok in A if not ok]},
    "clock0_is_0": f"{zero}/12",
    "testB": {"pass": B_pass, "of": len(B), "share": round(B_pass / len(B), 3), "fails": [list(k) for k, ok in B if not ok]},
    "testC": {"result": testC, "pass": C_pass, "of": len(Cc), "share": round(C_pass / len(Cc), 3), "fails": [list(k) for k, ok in Cc if not ok]},
    "sanity_clock_falls": falls,
    "clock_range": {name: med(v) for name, v in clocks.items()},
    "clock_range_node_shock": med(CN),
    "r_at_1_month_no_stocks": {f"{d} {y} sev{s}": round(ratio(run[(d, y, s, 1, 0)]), 3) for d in DATA for y in YEARS for s in SEVS},
    "blockedHormuz_full_1_month": {f"{d} {y}": round(float(run[(d, y, 1.0, 1, 0)]["blockedHormuz"]), 1) for d in DATA for y in YEARS},
    "lostOutput_node_full_1_month": {f"{d} {y}": round(float(node[(d, y, 1.0, 1, 0)]["lostOutput"]), 1) for d in DATA for y in YEARS},
    "max_lostGulf": round(max(float(r["lostGulf"]) for r in rows), 3),
}
json.dump(summary, open(os.path.join(HERE, "summary_strait.json"), "w"), indent=2)
print(json.dumps(summary, indent=2))

print("\nClock (months, r<=5%) strait | node-shock; columns = stockDays", STOCKS)
for s in SEVS:
    for d in DATA:
        for y in YEARS:
            f = lambda c: f"{c:>2}{'+' if c == TOP else ' '}"
            print(f"sev {s} {d:9} {y}: " + "  ".join(f(C[(d, y, s, S)]) for S in STOCKS) + "  |  " + "  ".join(f(CN[(d, y, s, S)]) for S in STOCKS))

# ---------- Figures ----------
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False})
COL = {2018: "#1f77b4", 2020: "#d62728", 2022: "#2ca02c"}
LS = {"reported": "-", "corrected": "--"}
yt = ([0] + DURS, ["0"] + [str(D) for D in DURS[:-1]] + [f"{TOP}+"])

fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
for ax, s in zip(axes, SEVS):
    ax.step(STOCKS, [M[S] for S in STOCKS], where="post", color="black", lw=2, alpha=0.35, label="hypothesis minimum m(S)")
    for d in DATA:
        for i, y in enumerate(YEARS):
            off = (i - 1) * 0.6 + (0.2 if d == "corrected" else -0.2)
            ax.plot([S + off for S in STOCKS], [C[(d, y, s, S)] for S in STOCKS], LS[d], marker="o", ms=4, color=COL[y], label=f"{y} {d}")
    ax.set_title(f"{'Half' if s == 0.5 else 'Full'} closure of Hormuz (closeSeverity {s})")
    ax.set_xlabel("Days of stocks (same for every place)")
    ax.set_xticks(STOCKS)
axes[0].set_ylabel("Clock: longest closure (months) with\nshortage outside Gulf <= 5% of blocked flow")
axes[0].set_yticks(yt[0]); axes[0].set_yticklabels(yt[1])
axes[1].legend(fontsize=8, frameon=False, loc="upper left")
fig.suptitle("Strait version (assumed route tags). Unvalidated prototype model, not a real-world finding.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "strait_clock_vs_stocks.png"), dpi=150)

fig, axes = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
cmap = plt.get_cmap("viridis")
for ax, s in zip(axes, SEVS):
    for j, S in enumerate(STOCKS):
        ax.plot(DURS, [ratio(run[("corrected", 2022, s, D, S)]) for D in DURS], marker="o", ms=4, color=cmap(j / (len(STOCKS) - 1)), label=f"{S} days")
    ax.axhline(0.05, color="black", lw=1, ls=":", label="5% threshold")
    ax.set_title(f"2022, corrected data, closeSeverity {s}")
    ax.set_xlabel("How long the full closure lasts (months, then 4 months reopening)")
    ax.set_xticks(DURS)
axes[0].set_ylabel("Shortage outside the Gulf\n/ blocked normal Hormuz flow")
axes[1].legend(fontsize=8, frameon=False)
fig.suptitle("Strait version. Unvalidated prototype model, not a real-world finding.", fontsize=9)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "strait_share_vs_duration_2022.png"), dpi=150)

# Figure 3: strait clock against node-shock clock, every matched group
fig, ax = plt.subplots(figsize=(5, 5))
pos = {v: i for i, v in enumerate([0] + DURS)}
mk = {0.5: "o", 1.0: "s"}
for g in G:
    d, y, s, S = g
    jit = (YEARS.index(y) - 1) * 0.12 + (0.05 if d == "corrected" else -0.05)
    ax.scatter(pos[CN[g]] + jit, pos[C[g]] + jit, color=cmap(STOCKS.index(S) / (len(STOCKS) - 1)), marker=mk[s], s=22, alpha=0.8)
ax.plot([0, len(pos) - 1], [0, len(pos) - 1], color="grey", lw=1, ls=":")
ax.set_xticks(range(len(pos))); ax.set_xticklabels(yt[1]); ax.set_yticks(range(len(pos))); ax.set_yticklabels(yt[1])
ax.set_xlabel("Node-shock clock (months, main.json)"); ax.set_ylabel("Strait clock (months, main_strait.json)")
for j, S in enumerate(STOCKS):
    ax.scatter([], [], color=cmap(j / (len(STOCKS) - 1)), label=f"{S} days")
ax.scatter([], [], color="k", marker="o", label="half"); ax.scatter([], [], color="k", marker="s", label="full")
ax.legend(fontsize=7, frameon=False, loc="upper left")
ax.set_title("Below the dotted line = strait clock shorter", fontsize=9)
fig.suptitle("Unvalidated prototype model, not a real-world finding.", fontsize=8)
fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "strait_vs_node_clock.png"), dpi=150)
print("figures written")
