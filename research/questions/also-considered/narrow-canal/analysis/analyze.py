"""Analysis of narrow-canal main plan, exactly by the rules in main.json ("analysis").
Run: python3 research/questions/also-considered/narrow-canal/analysis/analyze.py
Writes analysis/comparisons.csv, analysis/table.csv, analysis/summary.json, figures/*.png."""
import csv, json, os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.dirname(HERE)
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
LANES, CUTS, RULES = ["panama", "suez", "malacca"], [1.0, 0.75, 0.5, 0.25], ["proRata", "history", "needFirst"]
YD = [(y, d) for d in ["reported", "corrected"] for y in ["2018", "2020", "2022"]]
R = {(r["lane"], float(r["laneCut"]), r["allocation"], r["year"], r["data"]): r for r in rows}
assert len(R) == 216
f = lambda r, k: float(r[k])

comps = []
h1, h2 = [], []
for l in LANES:
    for rule in RULES:
        for (y, d) in YD:
            full = R[(l, 1.0, rule, y, d)]
            for c in CUTS[1:]:
                cap = R[(l, c, rule, y, d)]
                a = f(cap, "worldShortChecked") <= 0.99 * f(full, "worldShortChecked")
                b = f(cap, "userShare") > f(full, "userShare") + 0.005
                h1.append(dict(lane=l, cut=c, rule=rule, year=y, data=d, ok=a)); h2.append(dict(lane=l, cut=c, rule=rule, year=y, data=d, ok=b))
                comps.append(dict(test="H1/H2", lane=l, cut=c, rule=rule, year=y, data=d, full_short=f(full, "worldShortChecked"), cap_short=f(cap, "worldShortChecked"),
                                  full_userShare=f(full, "userShare"), cap_userShare=f(cap, "userShare"), H1=a, H2=b))
h3 = {"history": [], "needFirst": []}
for l in LANES:
    for c in CUTS:
        for (y, d) in YD:
            base = f(R[(l, c, "proRata", y, d)], "userShare")
            for rule, sign in [("history", 1), ("needFirst", -1)]:
                dd = f(R[(l, c, rule, y, d)], "userShare") - base
                h3[rule].append(dict(lane=l, cut=c, year=y, data=d, d=dd, differs=abs(dd) > 0.005, ok=(dd * sign > 0.005)))
                comps.append(dict(test="H3 " + rule, lane=l, cut=c, rule=rule, year=y, data=d, H3_d=dd))

frac = lambda L: sum(x["ok"] for x in L) / len(L)
def subs(L, keys):
    out = {}
    for k in keys:
        out[k] = {}
        for v in sorted({str(x[k]) for x in L}):
            g = [x for x in L if str(x[k]) == v]; out[k][v] = [sum(x["ok"] for x in g), len(g)]
    return out
H1s = subs(h1, ["lane", "cut", "rule", "year", "data"])
every = all(a / n > 0.5 for s in H1s.values() for a, n in s.values())
H3 = {}
for rule in h3:
    dif = [x for x in h3[rule] if x["differs"]]
    H3[rule] = dict(differing=len(dif), of=len(h3[rule]), holds=sum(x["ok"] for x in dif),
                    share=(sum(x["ok"] for x in dif) / len(dif)) if dif else None, by_lane=subs(dif, ["lane"])["lane"] if dif else {})
h3pass = all(H3[r]["differing"] >= 10 and H3[r]["share"] >= 0.8 for r in H3)
if frac(h1) >= 0.8 and every and frac(h2) >= 0.8 and h3pass: verdict = "supported"
elif frac(h1) <= 0.5 or frac(h2) <= 0.5: verdict = "not supported"
else: verdict = "mixed"

# Table: median over 6 year/data per lane x cut x rule
table = []
for l in LANES:
    for c in CUTS:
        for rule in RULES:
            g = [R[(l, c, rule, y, d)] for (y, d) in YD]
            tops = sorted({r["topPlace"] for r in g})
            table.append(dict(lane=l, cut=c, months=int(g[0]["closeMonths"]), rule=rule,
                              worldShort=float(np.median([f(r, "worldShortChecked") for r in g])),
                              worldShortMin=min(f(r, "worldShortChecked") for r in g), worldShortMax=max(f(r, "worldShortChecked") for r in g),
                              userShare=float(np.median([f(r, "userShare") for r in g])), topPlace="/".join(tops),
                              topShare=float(np.median([f(r, "topShare") for r in g])), placesHurt=float(np.median([f(r, "placesHurt") for r in g])),
                              nUsers="/".join(sorted({r["nUsers"] for r in g})), laneTradeShare=float(np.median([f(r, "laneTradeShare") for r in g]))))
for name, data in [("comparisons.csv", comps), ("table.csv", table)]:
    keys = list(dict.fromkeys(k for x in data for k in x))
    with open(os.path.join(HERE, name), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=keys); w.writeheader(); [w.writerow(x) for x in data]
summary = dict(verdict=verdict, H1=[sum(x["ok"] for x in h1), len(h1)], H1_subgroups=H1s, H1_every_subgroup_over_half=every,
               H2=[sum(x["ok"] for x in h2), len(h2)], H2_subgroups=subs(h2, ["lane", "cut", "rule"]), H3=H3)
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=1)
print(json.dumps(summary, indent=1))
for t in table: print({k: (round(v, 3) if isinstance(v, float) else v) for k, v in t.items()})

# Figure 1: total shortage vs cut, per lane, per rule (median)
fig, axs = plt.subplots(1, 3, figsize=(11, 3.6))
cols = {"proRata": "#1f6fb4", "history": "#c4572a", "needFirst": "#3a9a5b"}
for ax, l in zip(axs, LANES):
    for rule in RULES:
        ys = [next(t for t in table if t["lane"] == l and t["cut"] == c and t["rule"] == rule)["worldShort"] for c in CUTS]
        ax.plot([100 * c for c in CUTS], ys, "o-", color=cols[rule], label=rule)
    ax.set_title(l); ax.set_xlabel("cut (% of normal lane flow)\n100% = 3 months ... 25% = 12 months"); ax.invert_xaxis(); ax.set_ylim(bottom=0)
axs[0].set_ylabel("total shortage, million barrels\n(median over 3 years x 2 data)"); axs[0].legend(fontsize=8)
fig.suptitle("Same blocked lane flow, different shape: total simulated shortage (model only)", fontsize=10)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "shortage_by_cut.png"), dpi=130)
# Figure 2: user share vs cut
fig, axs = plt.subplots(1, 3, figsize=(11, 3.6))
for ax, l in zip(axs, LANES):
    for rule in RULES:
        ys = [next(t for t in table if t["lane"] == l and t["cut"] == c and t["rule"] == rule)["userShare"] for c in CUTS]
        ax.plot([100 * c for c in CUTS], ys, "o-", color=cols[rule], label=rule)
    ax.set_title(l); ax.set_xlabel("cut (% of normal lane flow)"); ax.invert_xaxis(); ax.set_ylim(0, 1.02)
axs[0].set_ylabel("share of shortage at lane users"); axs[0].legend(fontsize=8)
fig.suptitle("Who carries the shortage: lane users' share (rest = bystanders), model only", fontsize=10)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "user_share_by_cut.png"), dpi=130)
