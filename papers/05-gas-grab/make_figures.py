"""Build the tables, numbers and figures for the 05 Gas Grab paper from the real output files.
Run from the repo root:  python3 papers/05-gas-grab/make_figures.py
Reads (never edits) research/questions/05-gas-grab/output/main.csv, its manifest and main.json. Re-derives the tests.
"""
import hashlib, json, os, subprocess
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "05-gas-grab")
P = os.path.join(ROOT, "papers", "05-gas-grab")
AC = os.path.join(ROOT, "projects", "agentcountry")
os.makedirs(os.path.join(P, "tables"), exist_ok=True); os.makedirs(os.path.join(P, "figures"), exist_ok=True)
csv_path = os.path.join(Q, "output", "main.csv")
sha = hashlib.sha256(open(csv_path, "rb").read()).hexdigest()
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
assert sha == man["results_sha256"], "CSV does not match its manifest"
d = pd.read_csv(csv_path)
assert len(d) == 24
names = json.loads(subprocess.run(["node", "-e", "const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(Object.fromEntries(g.nodes.map(n=>[n.id,n.name]))))"], cwd=AC, capture_output=True, text=True, check=True).stdout)
PR, JU, RU, TS = ["trade", "jodi_gas"], [0.3, 0.65], ["proRata", "priority"], [0.0, 0.4, 0.8]
row = lambda p, j, r, t: d[(d.production == p) & (d.jump == j) & (d.rule == r) & (d.termShare == t)].iloc[0]
s = lambda p, j, r, t: float(row(p, j, r, t)["shortShareSouthAsia"])

h1 = {(p, j): s(p, j, "priority", 0) > s(p, j, "proRata", 0) for p in PR for j in JU}
def h2ok(p, j, r):
    a, b_, c = s(p, j, r, 0), s(p, j, r, 0.4), s(p, j, r, 0.8)
    mono = (a > b_ > c) or max(a, b_, c) < 0.001
    half = (c <= 0.5 * a) or a < 0.001
    return mono and half
h2 = {(p, j, r): h2ok(p, j, r) for p in PR for j in JU for r in RU}
h3 = {(p, r): row(p, 0.65, r, 0)["impEurope"] > 0 and row(p, 0.65, r, 0)["impSouthAsia"] < 0 for p in PR for r in RU}
H1, H2, H3 = all(h1.values()), all(h2.values()), all(h3.values())
nf1, nf2 = sum(not x for x in h1.values()), sum(not x for x in h2.values())
v = "SUPPORTED" if H1 and H2 and H3 else ("NOT SUPPORTED" if (nf1 >= 3 or nf2 >= 5) else "MIXED")
assert v == "NOT SUPPORTED" and sum(h1.values()) == 4 and nf2 == 7 and sum(h3.values()) == 4
val = d[d.jump == 0.65]
inband = int(((val.impSouthAsia >= -0.36) & (val.impSouthAsia <= -0.09)).sum())
validation = "PASSES" if inband > len(val) / 2 and (val.impEurope > 0).all() else "FAILS"
assert validation == "FAILS" and inband == 6 and len(val) == 12

pc = lambda x: f"{100 * x:+.1f}\\%".replace("-", "$-$")
lines = []
for p in PR:
    for j in JU:
        for r in RU:
            a, b_, c = (s(p, j, r, t) for t in TS)
            band = sum(-0.36 <= row(p, j, r, t)["impSouthAsia"] <= -0.09 for t in TS) if j == 0.65 else None
            lines.append(f"{'JODI-Gas' if p == 'jodi_gas' else 'trade'} & {j:.2f} & {r} & {100 * a:.1f}\\% & {100 * b_:.1f}\\% & {100 * c:.1f}\\% & {c / a:.2f} & "
                         f"{'yes' if h2[(p, j, r)] else 'no'} & {pc(row(p, j, r, 0)['impEurope'])} & {'--' if band is None else band} \\\\")
        if not (p == PR[-1] and j == JU[-1]): lines.append("\\addlinespace")
open(os.path.join(P, "tables", "series_rows.tex"), "w").write("\n".join(lines) + "\n")

lines = []
for p in PR:
    for r in RU:
        for t in TS:
            x = row(p, 0.65, r, t)
            lines.append(f"{'JODI-Gas' if p == 'jodi_gas' else 'trade'} & {r} & {t:.1f} & {x['lostSouthAsia']:,.0f} & {x['lostEurope']:,.0f} & {x['lostByOthersChecked']:,.0f} & {x['lost']:,.0f} & {names[x['hardestHit']]} \\\\")
    if p == PR[0]: lines.append("\\midrule")
open(os.path.join(P, "tables", "lost_rows.tex"), "w").write("\n".join(lines) + "\n")

cut = lambda p, j, r: 1 - s(p, j, r, 0.8) / s(p, j, r, 0)
pro_cuts = [cut(p, j, "proRata") for p in PR for j in JU]; pri_cuts = [cut(p, j, "priority") for p in PR for j in JU]
excl = sorted(set(d.excludedPlaces))
nums = {
    "Runs": len(d), "InBand": inband, "NVal": len(val),
    "ProCutMin": f"{100 * min(pro_cuts):.0f}", "ProCutMax": f"{100 * max(pro_cuts):.0f}",
    "PriCutMin": f"{100 * min(pri_cuts):.0f}", "PriCutMax": f"{100 * max(pri_cuts):.0f}",
    "RatioTradePri": f"{s('trade', 0.65, 'priority', 0.8) / s('trade', 0.65, 'priority', 0):.2f}",
    "RatioJodiPri": f"{s('jodi_gas', 0.65, 'priority', 0.8) / s('jodi_gas', 0.65, 'priority', 0):.2f}",
    "SATradeProLow": f"{100 * s('trade', 0.3, 'proRata', 0):.1f}", "SATradePriLow": f"{100 * s('trade', 0.3, 'priority', 0):.1f}",
    "SATradeProHigh": f"{100 * s('trade', 0.65, 'proRata', 0):.1f}", "SATradePriHigh": f"{100 * s('trade', 0.65, 'priority', 0):.1f}",
    "FactorLow": f"{s('trade', 0.3, 'priority', 0) / s('trade', 0.3, 'proRata', 0):.1f}", "FactorHigh": f"{s('trade', 0.65, 'priority', 0) / s('trade', 0.65, 'proRata', 0):.1f}",
    "FactorJodiLow": f"{s('jodi_gas', 0.3, 'priority', 0) / s('jodi_gas', 0.3, 'proRata', 0):.1f}", "FactorJodiHigh": f"{s('jodi_gas', 0.65, 'priority', 0) / s('jodi_gas', 0.65, 'proRata', 0):.1f}",
    "ProValMin": f"{-100 * val[val.rule == 'proRata'].impSouthAsia.max():.0f}", "ProValMax": f"{-100 * val[val.rule == 'proRata'].impSouthAsia.min():.0f}",
    "PriValLowTermMin": f"{-100 * val[(val.rule == 'priority') & (val.termShare < 0.8)].impSouthAsia.max():.0f}",
    "PriValLowTermMax": f"{-100 * val[(val.rule == 'priority') & (val.termShare < 0.8)].impSouthAsia.min():.0f}",
    "PriValHighTerm": f"{-100 * val[(val.rule == 'priority') & (val.termShare == 0.8)].impSouthAsia.mean():.0f}",
    "EuValMin": f"{100 * val.impEurope.min():.0f}", "EuValMax": f"{100 * val.impEurope.max():.0f}",
    "EuLostTradeZero": f"{row('trade', 0.65, 'proRata', 0)['lostEurope']:,.0f}", "EuLostTradeHigh": f"{row('trade', 0.65, 'proRata', 0.8)['lostEurope']:,.0f}",
    "SaLostTradeZero": f"{row('trade', 0.65, 'proRata', 0)['lostSouthAsia']:,.0f}", "SaLostTradeHigh": f"{row('trade', 0.65, 'proRata', 0.8)['lostSouthAsia']:,.0f}",
    "ExclTrade": ", ".join(names[i] for i in excl[0].split("+")) if len(excl) else "",
    "NExclA": len(excl[0].split("+")), "NExclB": len(excl[1].split("+")),
    "CsvSha": sha, "GitCommit": man["git_commit"][:7],
}
with open(os.path.join(P, "tables", "numbers.tex"), "w") as f:
    for k, val_ in nums.items():
        f.write(f"\\newcommand{{\\N{k}}}{{{val_}}}\n")
ex = {p: d[d.production == p].excludedPlaces.iloc[0] for p in PR}
open(os.path.join(P, "tables", "excluded.tex"), "w").write(
    "".join(f"\\item[] \\texttt{{{'JODI-Gas' if p == 'jodi_gas' else 'trade'}}}: " + ", ".join(names[i] for i in ex[p].split("+")) + ".\n" for p in PR))

plt.rcParams.update({"font.size": 9})
fig, axs = plt.subplots(1, 2, figsize=(7.4, 4.0), sharey=True)
for ax, p in zip(axs, PR):
    ax.axhspan(-36, -9, color="0.9", label="pass band ($-$36% to $-$9%)")
    ax.axhline(-18, color="black", lw=0.8, label="EIA 2022: $-$18%")
    for (j, r), c, ls in zip([(0.3, "proRata"), (0.3, "priority"), (0.65, "proRata"), (0.65, "priority")], ["#4C72B0", "#DD8452", "#55A868", "#C44E52"], ["-", "--", "-", "--"]):
        ax.plot(TS, [100 * row(p, j, r, t)["impSouthAsia"] for t in TS], marker="o", color=c, ls=ls, label=f"jump {j}, {r}")
    ax.set_title(f"production: {'JODI-Gas' if p == 'jodi_gas' else 'trade (= exports)'}", fontsize=8.5); ax.set_xlabel("term-contract share"); ax.set_xticks(TS)
axs[0].set_ylabel("South Asia's LNG imports while\nEurope's demand is up (% change)")
h, l = axs[0].get_legend_handles_labels()
fig.suptitle("Model only, not validated. Only the runs with jump 0.65 count for the 2022 check.", fontsize=7.5)
fig.tight_layout(rect=(0, 0.13, 1, 1)); fig.legend(h, l, loc="lower center", ncol=3, fontsize=7, frameon=False); fig.savefig(os.path.join(P, "figures", "south_asia_imports.png"), dpi=200); plt.close(fig)

fig, ax = plt.subplots(figsize=(6.4, 3.0))
x = 0
ticks, labs = [], []
for r in RU:
    for t in TS:
        x0 = row("trade", 0.65, r, t)
        ax.bar(x - 0.18, x0["lostSouthAsia"], width=0.36, color="#C44E52", label="South Asia" if x == 0 else None)
        ax.bar(x + 0.18, x0["lostEurope"], width=0.36, color="#4C72B0", label="Europe" if x == 0 else None)
        ticks.append(x); labs.append(f"{r}\nterm {t:.1f}"); x += 1
    x += 0.5
ax.set_xticks(ticks); ax.set_xticklabels(labs, fontsize=7); ax.set_ylabel("shortage, whole run\n(thousand tonnes LNG)")
ax.set_title("Jump 0.65, production trade. Model only, not validated", fontsize=8); ax.legend(fontsize=7)
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "who_is_short.png"), dpi=200); plt.close(fig)

def tex_escape(s_):
    rep = {"\\": "\\textbackslash{}", "&": "\\&", "%": "\\%", "$": "\\$", "#": "\\#", "_": "\\_", "{": "\\{", "}": "\\}",
           "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "\u2192": "$\\rightarrow$", "\u00d7": "$\\times$", "\u2264": "$\\le$", "\u2265": "$\\ge$", "\u2212": "$-$"}
    return "".join(rep.get(ch, ch) for ch in s_)
plan = json.load(open(os.path.join(Q, "main.json")))
open(os.path.join(P, "tables", "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(P, "tables", "analysis_rules.tex"), "w").write("\\begin{enumerate}\\setlength\\itemsep{1pt}\n" + "".join(f"\\item {tex_escape(a)}\n" for a in plan["analysis"]) + "\\end{enumerate}\n")
print(json.dumps({k: str(v_) for k, v_ in nums.items()}, indent=1))
