"""Build the tables, numbers and figures for the 02 Rice Ban Replay paper from the real output files.
Run from the repo root:  python3 papers/02-rice-ban-replay/make_figures.py
Reads (never edits) research/questions/02-rice-ban-replay/output/main.csv and its manifest, main.json, and
projects/agentcountry/data/products/1006-usda_psd/node_flows.csv. Re-derives every analysis step from the plan's rules.
Writes papers/02-rice-ban-replay/tables/*.tex and figures/*.png.
"""
import csv, hashlib, json, os, subprocess
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "02-rice-ban-replay")
P = os.path.join(ROOT, "papers", "02-rice-ban-replay")
AC = os.path.join(ROOT, "projects", "agentcountry")
os.makedirs(os.path.join(P, "tables"), exist_ok=True)
os.makedirs(os.path.join(P, "figures"), exist_ok=True)

csv_path = os.path.join(Q, "output", "main.csv")
sha = hashlib.sha256(open(csv_path, "rb").read()).hexdigest()
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
assert sha == man["results_sha256"], "CSV does not match its manifest"
runs = pd.read_csv(csv_path)
assert len(runs) == 24
names = json.loads(subprocess.run(["node", "-e", "const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(Object.fromEntries(g.nodes.map(n=>[n.id,n.name]))))"], cwd=AC, capture_output=True, text=True, check=True).stdout)

flows = pd.read_csv(os.path.join(AC, "data", "products", "1006-usda_psd", "node_flows.csv"))
flows = flows[flows["version"] == "corrected"]
M = flows.groupby(["year", "to_node"])["rate"].sum().unstack(0).fillna(0.0)
obs = ((M[2023] + M[2024]) / 2) / M[2022] - 1
india = flows[(flows["year"] == 2022) & (flows["from_node"] == "IND")].set_index("to_node")["rate"]
exp = -(india.reindex(M.index).fillna(0.0) / M[2022])

def excluded(production):
    js = "const n=require('./simulation/js/network.js');process.stdout.write(JSON.stringify(n.buildNetwork(2022,{product:'1006',production:'%s'}).excluded))" % production
    return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)

sets = {p: [i for i in M.index if M.at[i, 2022] >= 1000 and i != "IND" and i not in excluded(p)] for p in ["usda_psd", "faostat"]}
assert sets["usda_psd"] == sets["faostat"]
S = sets["usda_psd"]
rho = lambda a, b: a.rank().corr(b.rank())
rho_exp = rho(exp[S], obs[S])
R = []
for _, r in runs.iterrows():
    sim = pd.Series({i: r["imp_" + i] for i in S}, dtype=float)
    R.append(dict(production=r["production"], severity=r["severity"], stocksCase=r["stocksCase"], allocation=r["allocation"],
                  rho=rho(sim, obs[S]), pearson=sim.corr(obs[S]), cut=r["indiaExportCut"]))
R = pd.DataFrame(R)
RULES = ["proRata", "history", "needFirst"]
cells = []
for (p, s, st), g in R.groupby(["production", "severity", "stocksCase"]):
    v = {a: float(g[g.allocation == a]["rho"].iloc[0]) for a in RULES}
    top = max(v.values())
    best = [a for a in RULES if v[a] == top]
    cells.append(dict(production=p, severity=s, stocksCase=st, **v, best=best[0], top=top,
                      H2=top <= rho_exp + 0.10, H3=(len(best) == 1 and best[0] == "history"), beats=top > rho_exp + 0.10))
C = pd.DataFrame(cells).sort_values(["production", "severity", "stocksCase"], ascending=[False, True, True])
h1 = int((R.rho > 0).sum()); h2 = int(C.H2.sum()); h3 = int(C.H3.sum()); beats = int(C.beats.sum())
assert (h1, h2, h3, beats) == (2, 6, 5, 2)
verdict = "SUPPORTED" if (h1 >= 0.8 * 24 and h2 >= 6 and h3 >= 5) else ("NOT SUPPORTED" if (h1 <= 12 or h2 <= 4) else "MIXED")
assert verdict == "NOT SUPPORTED"

f2 = lambda x: f"{x:.2f}".replace("-", "$-$")
def pct(x):
    v = round(100 * x)
    return "0\\%" if v == 0 else f"{v:+d}\\%".replace("-", "$-$")
lab = {"usda_psd": "USDA PSD", "faostat": "FAOSTAT"}

# Table: rho by cell
lines = []
for _, c in C.iterrows():
    cellv = []
    for a in RULES:
        s = f2(c[a])
        if c["best"] == a: s = "\\textbf{" + s + "}"
        cellv.append(s)
    lines.append(f"{lab[c['production']]} & {c['severity']:.2f} & {'PSD' if c['stocksCase'] == 'psd' else 'none'} & " + " & ".join(cellv) +
                 f" & {f2(rho_exp)} & {'yes' if c['H2'] else 'no'} & {'yes' if c['H3'] else 'no'} & {'yes' if c['beats'] else 'no'} \\\\")
open(os.path.join(P, "tables", "cells.tex"), "w").write("\n".join(lines) + "\n")

# Table: places (USDA PSD, severity 0.45, no stocks)
ref = runs[(runs.production == "usda_psd") & (runs.severity == 0.45) & (runs.stocksCase == "none")]
sim = {a: ref[ref.allocation == a].iloc[0] for a in RULES}
order = sorted(S, key=lambda i: obs[i])
lines = []
for i in order:
    lines.append(f"{names[i]} & {M.at[i, 2022]:,.0f} & {100 * -exp[i]:.0f}\\% & {pct(obs[i])} & " +
                 " & ".join(pct(sim[a]['imp_' + i]) for a in RULES) + " \\\\")
open(os.path.join(P, "tables", "places.tex"), "w").write("\n".join(lines) + "\n")

# Numbers used in the text
srt = lambda col: sorted(S, key=lambda i: obs[i])
rank_obs = obs[S].rank()
med = R.groupby("allocation")["rho"].median()
pos = R[R.rho > 0].sort_values("rho")
nums = {
    "Runs": len(runs), "Imp": len(S),
    "RhoExp": f2(rho_exp),
    "MedHistory": f2(med["history"]), "MedNeed": f2(med["needFirst"]), "MedPro": f2(med["proRata"]),
    "RhoMin": f2(R.rho.min()), "RhoMax": f2(R.rho.max()),
    "PosLow": f2(pos.rho.iloc[0]), "PosHigh": f2(pos.rho.iloc[1]),
    "PearMin": f2(R.pearson.min()), "PearMax": f2(R.pearson.max()),
    "CutMaxDiff": f"{(R.cut - R.severity).abs().max():.3f}",
    "ObsChina": pct(obs["CHN"]), "ObsSasia": pct(obs["SASIA"]), "ObsIdn": pct(obs["IDN"]), "ObsBra": pct(obs["BRA"]), "ObsSeasia": pct(obs["SEASIA"]),
    "ObsAndean": pct(obs["ANDEAN"]), "ObsCarib": pct(obs["CARIB"]), "ObsKor": pct(obs["KOR"]),
    "ObsWafr": pct(obs["WAFR"]), "ObsEafr": pct(obs["EAFR"]), "ObsMeast": pct(obs["MEAST"]), "ObsSau": pct(obs["SAU"]),
    "ShSasia": f"{100 * -exp['SASIA']:.0f}", "ShSau": f"{100 * -exp['SAU']:.0f}", "ShEafr": f"{100 * -exp['EAFR']:.0f}", "ShWafr": f"{100 * -exp['WAFR']:.0f}",
    "ShChina": f"{100 * -exp['CHN']:.0f}", "ShIdn": f"{100 * -exp['IDN']:.0f}",
    "SimHistSasia": pct(sim["history"]["imp_SASIA"]), "SimHistSau": pct(sim["history"]["imp_SAU"]),
    "SimHistChina": pct(sim["history"]["imp_CHN"]), "SimProMin": pct(min(sim["proRata"]["imp_" + i] for i in S)),
    "SimNeedMin": pct(min(sim["needFirst"]["imp_" + i] for i in S)),
    "HistZero": sum(abs(sim["history"]["imp_" + i]) < 0.0005 for i in S),
    "LostMin": f"{runs.lost.min():,.0f}", "LostMax": f"{runs.lost.max():,.0f}",
    "IndShare": f"{100 * flows[(flows.year == 2022) & (flows.from_node == 'IND')].rate.sum() / flows[flows.year == 2022].rate.sum():.0f}",
    "CsvSha": sha, "GitCommit": man["git_commit"][:7],
}
with open(os.path.join(P, "tables", "numbers.tex"), "w") as f:
    for k, v in nums.items():
        f.write(f"\\newcommand{{\\N{k}}}{{{v}}}\n")

# Figure 1: observed vs simulated (history and proRata), Indonesia off the scale
plt.rcParams.update({"font.size": 9})
fig, ax = plt.subplots(figsize=(6.4, 4.2))
xs = [min(obs[i], 1.05) for i in S]
for a, m, c in [("proRata", "o", "#4C72B0"), ("history", "s", "#DD8452"), ("needFirst", "^", "#55A868")]:
    ax.scatter(xs, [sim[a]["imp_" + i] for i in S], marker=m, s=22, alpha=0.8, label=a, color=c)
for i in ["CHN", "SASIA", "SAU", "EAFR", "WAFR", "MEAST", "BRA", "SEASIA", "ANDEAN"]:
    ax.annotate(names[i], (obs[i], sim["history"]["imp_" + i]), fontsize=6.5, xytext=(3, 2), textcoords="offset points")
ax.annotate(f"Indonesia (observed {100 * obs['IDN']:+.0f}%,\nplotted at the edge)", (1.05, sim["history"]["imp_IDN"]), fontsize=6.5,
            xytext=(-95, -28), textcoords="offset points", arrowprops=dict(arrowstyle="->", lw=0.5))
ax.axhline(0, color="grey", lw=0.5); ax.axvline(0, color="grey", lw=0.5)
ax.set_xlim(-0.75, 1.12)
ax.set_xlabel("Observed change in total rice imports, 2022 to mean of 2023-24 (BACI, data)")
ax.set_ylabel("Simulated change in imports while the ban is on (model)")
ax.set_title("USDA PSD production, severity 0.45, no stocks. Model only, not validated", fontsize=8.5)
ax.legend(fontsize=7, loc="lower right")
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "observed_vs_simulated.png"), dpi=200); plt.close(fig)

# Figure 2: rho by cell with the exposure baseline and the validation line
fig, ax = plt.subplots(figsize=(6.6, 3.2))
x = list(range(len(C)))
for j, (a, c) in enumerate([("proRata", "#4C72B0"), ("history", "#DD8452"), ("needFirst", "#55A868")]):
    ax.bar([i + (j - 1) * 0.25 for i in x], C[a], width=0.25, label=a, color=c)
ax.axhline(rho_exp, color="#C44E52", lw=1, ls="--", label=f"exposure baseline ({rho_exp:.2f})")
ax.axhline(rho_exp + 0.10, color="black", lw=0.8, ls=":", label="baseline + 0.10 (needed to pass)")
ax.axhline(0, color="grey", lw=0.5)
ax.set_xticks(x); ax.set_xticklabels([f"{lab[p]}\n{s:.2f}, {'PSD' if st == 'psd' else 'none'}" for p, s, st in zip(C.production, C.severity, C.stocksCase)], fontsize=7)
ax.set_ylabel("Spearman rank correlation\nwith observed change")
ax.legend(fontsize=6.5, ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1.0), frameon=False)
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "rho_by_cell.png"), dpi=200); plt.close(fig)
print(json.dumps({k: str(v) for k, v in nums.items()}, indent=1))

# Verbatim hypothesis and analysis rules from main.json (LaTeX-escaped, words unchanged)
def tex_escape(s):
    rep = {"\\": "\\textbackslash{}", "&": "\\&", "%": "\\%", "$": "\\$", "#": "\\#", "_": "\\_", "{": "\\{", "}": "\\}",
           "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "\u2192": "$\\rightarrow$", "\u00d7": "$\\times$", "\u2264": "$\\le$", "\u2265": "$\\ge$", "\u2212": "$-$"}
    return "".join(rep.get(ch, ch) for ch in s)
plan = json.load(open(os.path.join(Q, "main.json")))
open(os.path.join(P, "tables", "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(P, "tables", "analysis_rules.tex"), "w").write("\\begin{enumerate}\\setlength\\itemsep{1pt}\n" + "".join(f"\\item {tex_escape(a)}\n" for a in plan["analysis"]) + "\\end{enumerate}\n")
