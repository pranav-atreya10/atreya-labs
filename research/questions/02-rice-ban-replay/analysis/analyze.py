"""Analysis for 02 The Rice Ban Replay, exactly by the rules in main.json "analysis".
Reads output/main.csv and agentcountry's rice data; writes analysis/runs.csv, cells.csv, places.csv, summary.json, figures/*.png.
Run from the repo root: python3 research/questions/02-rice-ban-replay/analysis/analyze.py
"""
import json, os, subprocess
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__)); Q = os.path.dirname(HERE); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(Q)))
AC = os.path.join(ROOT, "projects", "agentcountry")
runs = pd.read_csv(os.path.join(Q, "output", "main.csv"))
flows = pd.read_csv(os.path.join(AC, "data", "products", "1006-usda_psd", "node_flows.csv"))
flows = flows[flows["version"] == "corrected"]
M = flows.groupby(["year", "to_node"])["rate"].sum().unstack(0).fillna(0.0)
obs = ((M[2023] + M[2024]) / 2) / M[2022] - 1
india = flows[(flows["year"] == 2022) & (flows["from_node"] == "IND")].set_index("to_node")["rate"]
exp = -(india.reindex(M.index).fillna(0.0) / M[2022])

def excluded(production):
    js = "const n=require('./simulation/js/network.js');process.stdout.write(JSON.stringify(n.buildNetwork(2022,{product:'1006',production:'%s'}).excluded))" % production
    return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)

sets = {p: [i for i in M.index if M.at[i, 2022] >= 1000 and i != "IND" and i not in excluded(p)] for p in runs["production"].unique()}
rho = lambda a, b: a.rank().corr(b.rank())
out = []
for _, r in runs.iterrows():
    S = sets[r["production"]]
    sim = pd.Series({i: r["imp_" + i] for i in S}, dtype=float)
    out.append({"production": r["production"], "severity": r["severity"], "stocksCase": r["stocksCase"], "allocation": r["allocation"],
                "rho": rho(sim, obs[S]), "pearson": sim.corr(obs[S]), "rho_exp": rho(exp[S], obs[S]), "indiaExportCut": r["indiaExportCut"], "n": len(S)})
R = pd.DataFrame(out)
R["H1"] = R["rho"] > 0
cells = []
for key, g in R.groupby(["production", "severity", "stocksCase"]):
    best = g.loc[g["rho"].idxmax()]
    top = g["rho"].max()
    h3 = (g["rho"] == top).sum() == 1 and best["allocation"] == "history"
    cells.append({"production": key[0], "severity": key[1], "stocksCase": key[2], "best_rule": best["allocation"], "best_rho": top,
                  "rho_proRata": float(g[g.allocation == "proRata"]["rho"].iloc[0]), "rho_history": float(g[g.allocation == "history"]["rho"].iloc[0]),
                  "rho_needFirst": float(g[g.allocation == "needFirst"]["rho"].iloc[0]), "rho_exp": g["rho_exp"].iloc[0],
                  "H2": top <= g["rho_exp"].iloc[0] + 0.10, "H3": bool(h3), "beats_baseline": top > g["rho_exp"].iloc[0] + 0.10})
C = pd.DataFrame(cells)
h1, h2, h3 = int(R["H1"].sum()), int(C["H2"].sum()), int(C["H3"].sum())
if h1 >= 0.8 * len(R) and h2 >= 6 and h3 >= 5: verdict = "SUPPORTED"
elif h1 <= 0.5 * len(R) or h2 <= 4: verdict = "NOT SUPPORTED"
else: verdict = "MIXED"
validation = "PASSES" if int(C["beats_baseline"].sum()) >= 5 else "FAILS"
R.to_csv(os.path.join(HERE, "runs.csv"), index=False, float_format="%.4f")
C.to_csv(os.path.join(HERE, "cells.csv"), index=False, float_format="%.4f")
# Places: observed, exposure, simulated (usda_psd, 0.45, none) by rule
ref = runs[(runs.production == "usda_psd") & (runs.severity == 0.45) & (runs.stocksCase == "none")]
S = sets["usda_psd"]
P = pd.DataFrame({"imports_2022_t_per_day": M.loc[S, 2022], "observed_change": obs[S], "india_share_2022": -exp[S]})
for _, r in ref.iterrows(): P["sim_" + r["allocation"]] = [r["imp_" + i] for i in S]
P.sort_values("observed_change").to_csv(os.path.join(HERE, "places.csv"), float_format="%.4f")
summary = {"verdict": verdict, "H1_runs": f"{h1}/{len(R)}", "H2_cells": f"{h2}/8", "H3_cells": f"{h3}/8", "validation": validation,
           "cells_beating_baseline": int(C["beats_baseline"].sum()), "importers": {k: len(v) for k, v in sets.items()},
           "rho_exp": sorted(set(round(x, 4) for x in R["rho_exp"])), "indiaExportCut_minus_severity_max": float((R["indiaExportCut"] - R["severity"]).abs().max()),
           "median_rho_by_rule": R.groupby("allocation")["rho"].median().round(4).to_dict()}
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2)
os.makedirs(os.path.join(Q, "figures"), exist_ok=True)
fig, ax = plt.subplots(figsize=(7, 4.5))
for rule, m in [("proRata", "o"), ("history", "s"), ("needFirst", "^")]:
    ax.scatter(P["observed_change"], P["sim_" + rule], marker=m, label=rule, alpha=0.7)
for i in P.index: ax.annotate(i, (P.at[i, "observed_change"], P.at[i, "sim_history"]), fontsize=6)
ax.axhline(0, color="grey", lw=0.5); ax.axvline(0, color="grey", lw=0.5)
ax.set_xlabel("Observed change in rice imports, 2022 -> mean of 2023-24 (BACI)"); ax.set_ylabel("Simulated change while the ban is on")
ax.set_title("Rice Ban Replay (model, not validated): usda_psd, severity 0.45, no stocks", fontsize=9); ax.legend(fontsize=8)
fig.tight_layout(); fig.savefig(os.path.join(Q, "figures", "simulated_vs_observed.png"), dpi=150)
fig, ax = plt.subplots(figsize=(7, 3.5))
lab = [f"{a[:4]} {b} {c}" for a, b, c in zip(C.production, C.severity, C.stocksCase)]
x = range(len(C))
for j, col in enumerate(["rho_proRata", "rho_history", "rho_needFirst", "rho_exp"]):
    ax.bar([i + j * 0.2 for i in x], C[col], width=0.2, label=col.replace("rho_", ""))
ax.set_xticks([i + 0.3 for i in x]); ax.set_xticklabels(lab, rotation=30, fontsize=7); ax.set_ylabel("Spearman rho with observed")
ax.legend(fontsize=7); ax.set_title("Rank correlation with observed import changes, by cell", fontsize=9); fig.tight_layout()
fig.savefig(os.path.join(Q, "figures", "rho_by_cell.png"), dpi=150)
print(json.dumps(summary, indent=2)); print(C.round(3).to_string(index=False)); print(P.round(3).to_string())
