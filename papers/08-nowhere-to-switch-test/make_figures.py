"""Build the tables, numbers and figures for the 08 Nowhere-to-Switch paper (HS 811292, a BUNDLE of seven metals, NOT gallium).
Run from the repo root:  python3 papers/08-nowhere-to-switch-test/make_figures.py
Reads (never edits) research/questions/08-nowhere-to-switch-test/output/main.csv, its manifest, main.json and
projects/agentcountry/data/products/811292-trade/node_flows.csv. Re-derives the tests from the plan's rules.
"""
import hashlib, json, os, subprocess
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "08-nowhere-to-switch-test")
P = os.path.join(ROOT, "papers", "08-nowhere-to-switch-test")
AC = os.path.join(ROOT, "projects", "agentcountry")
os.makedirs(os.path.join(P, "tables"), exist_ok=True); os.makedirs(os.path.join(P, "figures"), exist_ok=True)
csv_path = os.path.join(Q, "output", "main.csv")
sha = hashlib.sha256(open(csv_path, "rb").read()).hexdigest()
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
assert sha == man["results_sha256"], "CSV does not match its manifest"
d = pd.read_csv(csv_path)
assert len(d) == 12
names = json.loads(subprocess.run(["node", "-e", "const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(Object.fromEntries(g.nodes.map(n=>[n.id,n.name]))))"], cwd=AC, capture_output=True, text=True, check=True).stdout)
SEV, RG, SD = [0.5, 0.9], [1.2, 1.5, 3.0], [0, 60]
row = lambda s, g, k: d[(d.severity == s) & (d.routeGrowth == g) & (d.stockDays == k)].iloc[0]
se = lambda s, g, k: float(row(s, g, k)["shortElsewhere"])

h1 = {s: row(s, 1.2, 0)["passShare"] > 0.5 for s in SEV}
h2 = {(s, k): (se(s, 1.2, k) > se(s, 1.5, k) > se(s, 3.0, k)) or max(se(s, g, k) for g in RG) < 0.001 for s in SEV for k in SD}
h3 = {(s, g): se(s, g, 60) <= 0.75 * se(s, g, 0) or se(s, g, 0) < 0.001 for s in SEV for g in RG}
H1, H2, H3 = all(h1.values()), all(h2.values()), all(h3.values())
v = "SUPPORTED" if H1 and H2 and H3 else ("NOT SUPPORTED" if (not any(h1.values()) and not H2) else "MIXED")
assert v == "MIXED" and H1 and sum(h2.values()) == 3 and H3

lines = []
for s in SEV:
    for k in SD:
        for g in RG:
            r = row(s, g, k)
            lines.append(f"{s:.1f} & {g:g} & {k} & {r['chinaLost']:,.0f} & {r['shortElsewhere']:,.1f} & {r['passShare']:.3f} & {int(r['placesShort'])} & {names[r['hardestHit']]} ({100 * r['hardestShare']:.0f}\\%) \\\\")
        lines.append("\\addlinespace")
lines = lines[:-1]
open(os.path.join(P, "tables", "runs_rows.tex"), "w").write("\n".join(lines) + "\n")

f = pd.read_csv(os.path.join(AC, "data", "products", "811292-trade", "node_flows.csv"))
f = f[(f.version == "corrected") & (f.year == 2022)]
exp_ = f.groupby("from_node").rate.sum(); world = exp_.sum()
imp = f.groupby("to_node").rate.sum()
fromc = f[f.from_node == "CHN"].groupby("to_node").rate.sum().reindex(imp.index).fillna(0) / imp
top_exp = (exp_ / world).sort_values(ascending=False).head(6)
top_imp = (imp / world).sort_values(ascending=False).head(6)
lines = []
for (ie, se_), (ii, si) in zip(top_exp.items(), top_imp.items()):
    lines.append(f"{names[ie]} & {100 * se_:.0f}\\% & {names[ii]} & {100 * si:.0f}\\% & {100 * fromc[ii]:.0f}\\% \\\\")
open(os.path.join(P, "tables", "trade_rows.tex"), "w").write("\n".join(lines) + "\n")

cuts = [1 - se(s, g, 60) / se(s, g, 0) for s in SEV for g in RG]
rg_cut = [1 - se(s, 3.0, 0) / se(s, 1.2, 0) for s in SEV]
nums = {
    "Runs": len(d), "ChnShare": f"{100 * exp_['CHN'] / world:.0f}", "BraShare": f"{100 * exp_['BRA'] / world:.0f}",
    "DeuShare": f"{100 * exp_['DEU'] / world:.0f}", "UsaShare": f"{100 * exp_['USA'] / world:.0f}",
    "WorldKg": f"{world:,.0f}",
    "PassLowSev": f"{row(0.5, 1.2, 0)['passShare']:.2f}", "PassHighSev": f"{row(0.9, 1.2, 0)['passShare']:.2f}",
    "PassLowSevMax": f"{row(0.5, 3.0, 0)['passShare']:.2f}", "PassHighSevMax": f"{row(0.9, 3.0, 0)['passShare']:.2f}",
    "RgCutMin": f"{100 * min(rg_cut):.0f}", "RgCutMax": f"{100 * max(rg_cut):.0f}",
    "StockCutMin": f"{100 * min(cuts):.0f}", "StockCutMax": f"{100 * max(cuts):.0f}",
    "HTwoA": f"{se(0.5, 1.2, 60):.1f}", "HTwoB": f"{se(0.5, 1.5, 60):.1f}", "HTwoC": f"{se(0.5, 3.0, 60):.1f}",
    "PlacesA": int(row(0.5, 1.2, 60)["placesShort"]), "PlacesC": int(row(0.5, 3.0, 60)["placesShort"]),
    "SasiaFromChn": f"{100 * fromc['SASIA']:.1f}", "KorFromChn": f"{100 * fromc['KOR']:.0f}", "EasiaFromChn": f"{100 * fromc['EASIA']:.0f}", "IndFromChn": f"{100 * fromc['IND']:.0f}",
    "IndHardMin": f"{100 * d.hardestShare.min():.0f}", "IndHardMax": f"{100 * d.hardestShare.max():.0f}",
    "HighSevStockPass": f"{row(0.9, 1.2, 60)['passShare']:.2f}", "HighSevStockPassMax": f"{row(0.9, 3.0, 60)['passShare']:.2f}",
    "CsvSha": sha, "GitCommit": man["git_commit"][:7],
}
assert set(d.hardestHit) == {"IND"}
with open(os.path.join(P, "tables", "numbers.tex"), "w") as fh:
    for k, val in nums.items():
        fh.write(f"\\newcommand{{\\N{k}}}{{{val}}}\n")

plt.rcParams.update({"font.size": 9})
fig, axs = plt.subplots(1, 2, figsize=(7.4, 3.6))
for (s, k), c, ls in zip([(0.5, 0), (0.5, 60), (0.9, 0), (0.9, 60)], ["#4C72B0", "#4C72B0", "#C44E52", "#C44E52"], ["-", "--", "-", "--"]):
    axs[0].plot(RG, [row(s, g, k)["passShare"] for g in RG], marker="o", color=c, ls=ls, label=f"cut {int(100 * s)}%, stocks {k} days")
    axs[1].plot(RG, [se(s, g, k) for g in RG], marker="o", color=c, ls=ls)
axs[0].axhline(0.5, color="grey", lw=0.6, ls=":"); axs[0].set_ylabel("share of China's lost exports\nthat became shortage elsewhere")
axs[1].set_ylabel("shortage outside China,\nwhole run (tonnes)")
for ax in axs: ax.set_xlabel("routeGrowth (max route size / normal)"); ax.set_xticks(RG)
h, l = axs[0].get_legend_handles_labels()
fig.suptitle("HS 811292: a BUNDLE of seven metals, NOT gallium. Model only, not validated.", fontsize=8)
fig.tight_layout(rect=(0, 0.1, 1, 1)); fig.legend(h, l, loc="lower center", ncol=4, fontsize=7, frameon=False); fig.savefig(os.path.join(P, "figures", "pass_share.png"), dpi=200); plt.close(fig)

def tex_escape(s_):
    rep = {"\\": "\\textbackslash{}", "&": "\\&", "%": "\\%", "$": "\\$", "#": "\\#", "_": "\\_", "{": "\\{", "}": "\\}",
           "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "\u2192": "$\\rightarrow$", "\u00d7": "$\\times$", "\u2264": "$\\le$", "\u2265": "$\\ge$", "\u2212": "$-$"}
    return "".join(rep.get(ch, ch) for ch in s_)
plan = json.load(open(os.path.join(Q, "main.json")))
open(os.path.join(P, "tables", "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(P, "tables", "analysis_rules.tex"), "w").write("\\begin{enumerate}\\setlength\\itemsep{1pt}\n" + "".join(f"\\item {tex_escape(a)}\n" for a in plan["analysis"]) + "\\end{enumerate}\n")
print(json.dumps({k: str(v_) for k, v_ in nums.items()}, indent=1))
