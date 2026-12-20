"""Analysis of main.json exactly by its pre-registered "analysis" rules.
Run from anywhere:  python3 research/questions/01-stockpile-shuffle/analysis/analyze.py
Writes analysis/pairs.csv, analysis/summary.json and figures/*.png.
"""
import csv, json, os, statistics as st
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
Q = os.path.dirname(HERE)
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
NUM = ["releaseSize", "stockDays", "year", "lostHolders", "lostNonHolders", "lostHoldersChecked", "lostNonHoldersChecked",
       "lostGulf", "released", "holderStock", "lost", "lostOutput"]
for r in rows:
    for k in NUM:
        r[k] = float(r[k])
DIMS = ["data", "year", "shock", "stockDays", "sharing"]
by = {}
for r in rows:
    by[tuple(r[d] for d in DIMS) + (r["releaseSize"],)] = r
assert len(rows) == 288 and len(by) == 288

groups = sorted({tuple(r[d] for d in DIMS) for r in rows})


def pair(g, size, checked=True):
    off, on = by[g + (0.0,)], by[g + (size,)]
    h, n = ("lostHoldersChecked", "lostNonHoldersChecked") if checked else ("lostHolders", "lostNonHolders")
    LH0, LN0, LH1, LN1 = off[h], off[n], on[h], on[n]
    BH, BN = LH0 - LH1, LN0 - LN1
    B = BH + BN
    return dict(zip(DIMS, g), size=size, L_off=LH0 + LN0, L_on=LH1 + LN1, LH_off=LH0, LN_off=LN0, B=B, BH=BH, BN=BN,
                released=on["released"], holderStock=on["holderStock"], gulf_off=off["lostGulf"], gulf_on=on["lostGulf"],
                s=(BN / B) if B >= 1 else None, q=LN0 / (LH0 + LN0) if LH0 + LN0 > 0 else None,
                per_barrel=(B / on["released"]) if on["released"] > 1e-9 else None)


def tests(size, checked=True):
    P = [pair(g, size, checked) for g in groups]
    assert len(P) == 96
    t1 = [p for p in P if p["B"] >= 1]
    rises = [p for p in P if p["B"] <= -1]
    gain = [p for p in P if p["BN"] >= 1]
    moved_non = [p for p in P if p["BN"] <= -1]
    moved_hold = [p for p in P if p["BH"] <= -1]
    sub = {}
    for d in DIMS:
        for v in sorted({p[d] for p in P}, key=str):
            ps = [p for p in P if p[d] == v]
            sub[f"{d}={v}"] = {"n": len(ps), "test1": sum(p["B"] >= 1 for p in ps), "nonHolderGain": sum(p["BN"] >= 1 for p in ps),
                               "movedOntoNon": sum(p["BN"] <= -1 for p in ps)}
    comps = []
    for g4 in sorted({(p["data"], p["year"], p["shock"], p["stockDays"]) for p in P}, key=str):
        pn = next(p for p in P if (p["data"], p["year"], p["shock"], p["stockDays"]) == g4 and p["sharing"] == "needFirst")
        pm = next(p for p in P if (p["data"], p["year"], p["shock"], p["stockDays"]) == g4 and p["sharing"] == "membersFirst")
        ok = pn["B"] >= 1 and pm["B"] >= 1 and pn["s"] >= pm["s"] - 0.01
        comps.append({"group": "/".join(map(str, g4)), "B_need": pn["B"], "B_members": pm["B"], "s_need": pn["s"], "s_members": pm["s"], "holds": ok,
                      "computable": pn["B"] >= 1 and pm["B"] >= 1})
    assert len(comps) == 24
    t3 = sum(c["holds"] for c in comps)
    sub_ok = all(v["test1"] * 2 > v["n"] for v in sub.values())
    supported = len(t1) >= 77 and sub_ok and len(gain) >= 77 and len(moved_non) <= 9 and t3 >= 20
    not_supported = len(t1) <= 48 or len(gain) <= 48
    verdict = "supported" if supported else "not supported" if not_supported else "mixed"
    return P, {"size": size, "checked": checked, "pairs": len(P), "test1_falls": len(t1), "total_rises": len(rises),
               "nonHolderGain": len(gain), "movedOntoNonHolders": len(moved_non), "movedOntoHolders": len(moved_hold),
               "test3_holds": t3, "test3_not_computable": sum(not c["computable"] for c in comps),
               "test1_more_than_half_in_every_subgroup": sub_ok, "subgroups": sub, "test3": comps, "verdict": verdict}


out = {}
main_pairs, out["main"] = tests(0.05)
dbl_pairs, out["double_release"] = tests(0.1)
_, out["main_unchecked"] = tests(0.05, checked=False)
_, out["double_unchecked"] = tests(0.1, checked=False)


def med(xs):
    xs = [x for x in xs if x is not None]
    return round(st.median(xs), 4) if xs else None


desc = {}
for size, P in [(0.05, main_pairs), (0.1, dbl_pairs)]:
    for shock in ["gulfLoss", "hormuz"]:
        for rule in ["proRata", "history", "needFirst", "membersFirst"]:
            ps = [p for p in P if p["shock"] == shock and p["sharing"] == rule]
            desc[f"{size}/{shock}/{rule}"] = {
                "median_B": med([p["B"] for p in ps]), "median_BH": med([p["BH"] for p in ps]), "median_BN": med([p["BN"] for p in ps]),
                "median_s_nonholder_share_of_benefit": med([p["s"] for p in ps]), "median_q_nonholder_share_of_shortage_off": med([p["q"] for p in ps]),
                "median_benefit_per_released_barrel": med([p["per_barrel"] for p in ps]), "median_released": med([p["released"] for p in ps]),
                "median_L_off": med([p["L_off"] for p in ps]), "median_relative_cut": med([p["B"] / p["L_off"] if p["L_off"] > 0 else None for p in ps]),
                "median_gulf_change_off_minus_on": med([p["gulf_off"] - p["gulf_on"] for p in ps]),
            }
out["descriptive"] = desc
out["holderStock_range"] = [min(r["holderStock"] for r in rows), max(r["holderStock"] for r in rows)]

with open(os.path.join(HERE, "pairs.csv"), "w", newline="") as f:
    keys = list(main_pairs[0].keys())
    w = csv.DictWriter(f, fieldnames=keys)
    w.writeheader()
    for p in main_pairs + dbl_pairs:
        w.writerow({k: (round(v, 4) if isinstance(v, float) else v) for k, v in p.items()})
json.dump(out, open(os.path.join(HERE, "summary.json"), "w"), indent=1, default=str)

for k in ["main", "double_release", "main_unchecked", "double_unchecked"]:
    s = out[k]
    print(k, {x: s[x] for x in ["test1_falls", "total_rises", "nonHolderGain", "movedOntoNonHolders", "movedOntoHolders", "test3_holds", "test3_not_computable", "test1_more_than_half_in_every_subgroup", "verdict"]})
print(json.dumps(out["main"]["subgroups"], indent=0))
for k, v in desc.items():
    print(k, v)

# Figures
try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
except ImportError:
    raise SystemExit("matplotlib missing: figures not drawn")
FIG = os.path.join(Q, "figures")
os.makedirs(FIG, exist_ok=True)
rules = ["proRata", "history", "needFirst", "membersFirst"]
fig, axes = plt.subplots(1, 2, figsize=(11, 4.2), sharey=True)
for ax, shock in zip(axes, ["gulfLoss", "hormuz"]):
    x = range(len(rules))
    bh = [st.median([p["BH"] for p in main_pairs if p["shock"] == shock and p["sharing"] == r]) for r in rules]
    bn = [st.median([p["BN"] for p in main_pairs if p["shock"] == shock and p["sharing"] == r]) for r in rules]
    ax.bar([i - 0.2 for i in x], bh, 0.4, label="IEA holders", color="#4C72B0")
    ax.bar([i + 0.2 for i in x], bn, 0.4, label="non-holders", color="#DD8452")
    ax.axhline(0, color="black", lw=0.8)
    ax.set_xticks(list(x)); ax.set_xticklabels(rules)
    ax.set_title({"gulfLoss": "Gulf output loss (SAU + MEAST)", "hormuz": "Hormuz lane closure"}[shock])
axes[0].set_ylabel("shortage avoided by the release\n(million barrels, median of 12 cases)")
axes[0].legend()
fig.suptitle("MODEL ONLY (unvalidated prototype): who gains from an IEA-sized release")
fig.tight_layout(); fig.savefig(os.path.join(FIG, "benefit_by_group.png"), dpi=130)

fig, ax = plt.subplots(figsize=(6.5, 4.5))
for rule, c in zip(rules, ["#4C72B0", "#55A868", "#C44E52", "#8172B2"]):
    ps = [p for p in main_pairs if p["sharing"] == rule]
    ax.scatter([p["released"] for p in ps], [p["B"] for p in ps], label=rule, color=c, s=18, alpha=0.8)
lim = max(p["released"] for p in main_pairs)
ax.plot([0, lim], [0, lim], "k--", lw=0.8, label="1 barrel avoided per barrel released")
ax.axhline(0, color="grey", lw=0.6)
ax.set_xlabel("stock actually released (million barrels)"); ax.set_ylabel("total shortage avoided outside the Gulf (mb)")
ax.set_title("MODEL ONLY: shortage avoided vs barrels released (96 pairs)")
ax.legend(fontsize=8); fig.tight_layout(); fig.savefig(os.path.join(FIG, "avoided_vs_released.png"), dpi=130)
print("figures written")
