"""Analysis for 10 The Fertilizer Ripple (urea part), exactly by the rules in main.json "analysis".
Run from the repo root: python3 research/questions/10-fertilizer-ripple/analysis/analyze.py"""
import json, os
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.dirname(HERE); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(Q)))
PROD = os.path.join(ROOT, "projects", "agentcountry", "data", "products")
d = pd.read_csv(os.path.join(Q, "output", "main.csv"))
def flows(key, year):
    f = pd.read_csv(os.path.join(PROD, key, "node_flows.csv"))
    return f[(f.version == "corrected") & (f.year == year)]
GULF = {"MEAST", "SAU"}
rows, top = [], {}
for _, r in d.iterrows():
    y = int(r["year"])
    u = pd.Series({c[9:]: r[c] for c in d.columns if c.startswith("shortWin_")})
    urea = flows("310210-trade", y)
    imp = urea.groupby("to_node")["rate"].sum()
    g = urea[urea.from_node.isin(GULF)].groupby("to_node")["rate"].sum().reindex(imp.index).fillna(0) / imp
    world = imp.sum()
    checked = [i for i in imp.index if i not in GULF and imp[i] >= 0.001 * world]          # no place is excluded for urea
    low_gulf_short = [i for i in checked if g[i] < 0.10 and u[i] >= 0.02]
    food = pd.concat([flows("1006-usda_psd", y), flows("1001-usda_psd", y)])
    fi = food.groupby("to_node")["tonnes"].sum()
    w = food.groupby(["to_node", "from_node"])["tonnes"].sum()
    f_idx = pd.Series({i: sum(w[i][j] / fi[i] * u.get(j, 0.0) for j in w[i].index) for i in fi.index})
    food_rate = food.groupby("to_node")["rate"].sum()
    S = [i for i in food_rate.index if food_rate[i] >= 1000 and i not in GULF]
    rho = f_idx[S].rank().corr(u.reindex(S).fillna(0).rank())
    short_count = sum(u[i] >= 0.02 for i in checked)
    rows.append({"year": y, "closeMonths": r["closeMonths"], "allocation": r["allocation"], "H1_count": len(low_gulf_short), "H1_places": " ".join(low_gulf_short),
                 "rho_food_vs_urea": rho, "places_short_2pct": short_count, "lostByOthersChecked": r["lostByOthersChecked"]})
    if r["closeMonths"] == 6 and r["allocation"] == "proRata":
        t = pd.DataFrame({"urea_short_share": u.reindex(checked), "gulf_share_of_urea_imports": g.reindex(checked), "food_exposure_index": f_idx.reindex(checked)})
        top[y] = t.sort_values("urea_short_share", ascending=False)
        t.sort_values("urea_short_share", ascending=False).to_csv(os.path.join(HERE, f"places_{y}.csv"), float_format="%.4f")
R = pd.DataFrame(rows)
R.to_csv(os.path.join(HERE, "runs.csv"), index=False, float_format="%.4f")
H1 = bool((R.H1_count >= 3).all()); H2 = bool((R.rho_food_vs_urea < 0.5).all())
pairs = {f"{y} {a}": int(R[(R.year == y) & (R.allocation == a) & (R.closeMonths == 6)].places_short_2pct.iloc[0]) >= int(R[(R.year == y) & (R.allocation == a) & (R.closeMonths == 3)].places_short_2pct.iloc[0]) for y in [2021, 2023] for a in ["proRata", "history"]}
H3 = all(pairs.values())
v = "SUPPORTED" if H1 and H2 and H3 else ("NOT SUPPORTED" if (R.H1_count < 3).sum() >= 5 else "MIXED")
s = {"verdict": v, "H1": H1, "H1_runs_holding": f"{int((R.H1_count >= 3).sum())}/8", "H2": H2, "H2_runs_holding": f"{int((R.rho_food_vs_urea < 0.5).sum())}/8", "H3": H3, "H3_pairs": pairs}
json.dump(s, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
fig, ax = plt.subplots(figsize=(6.5, 4))
t = top[2023]
ax.scatter(t.gulf_share_of_urea_imports, t.urea_short_share)
for i in t.index: ax.annotate(i, (t.at[i, "gulf_share_of_urea_imports"], t.at[i, "urea_short_share"]), fontsize=6)
ax.axvline(0.1, color="grey", lw=0.5); ax.axhline(0.02, color="grey", lw=0.5)
ax.set_xlabel("Gulf share of the place's urea imports (2023, data)"); ax.set_ylabel("Urea shortage share, 6-month Hormuz closure")
ax.set_title("Fertilizer Ripple, urea part, model only (not validated). Urea use = imports (assumed)", fontsize=8); fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "urea_short_vs_gulf_share_2023.png"), dpi=150)
print(json.dumps(s, indent=2)); print(R.round(3).to_string(index=False))
for y in top: print(y); print(top[y].head(12).round(3).to_string())
