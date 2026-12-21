"""Build the tables, numbers and figures for the 10 Fertilizer Ripple paper (urea part only; the crop link is NOT built).
Run from the repo root:  python3 papers/10-fertilizer-ripple/make_figures.py
Reads (never edits) research/questions/10-fertilizer-ripple/output/main.csv, its manifest, main.json and
projects/agentcountry/data/products/{310210-trade,1006-usda_psd,1001-usda_psd}/node_flows.csv. Re-derives the tests.
"""
import hashlib, json, os, subprocess
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "10-fertilizer-ripple")
P = os.path.join(ROOT, "papers", "10-fertilizer-ripple")
AC = os.path.join(ROOT, "projects", "agentcountry")
PROD = os.path.join(AC, "data", "products")
os.makedirs(os.path.join(P, "tables"), exist_ok=True); os.makedirs(os.path.join(P, "figures"), exist_ok=True)
csv_path = os.path.join(Q, "output", "main.csv")
sha = hashlib.sha256(open(csv_path, "rb").read()).hexdigest()
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
assert sha == man["results_sha256"], "CSV does not match its manifest"
d = pd.read_csv(csv_path)
assert len(d) == 8 and d.excludedPlaces.isna().all()
names = json.loads(subprocess.run(["node", "-e", "const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(Object.fromEntries(g.nodes.map(n=>[n.id,n.name]))))"], cwd=AC, capture_output=True, text=True, check=True).stdout)
GULF = {"MEAST", "SAU"}
def flows(key, year):
    f = pd.read_csv(os.path.join(PROD, key, "node_flows.csv"))
    return f[(f.version == "corrected") & (f.year == year)]

res, places = [], {}
for _, r in d.iterrows():
    y = int(r["year"])
    u = pd.Series({c[len("shortWin_"):]: r[c] for c in d.columns if c.startswith("shortWin_")})
    urea = flows("310210-trade", y)
    imp = urea.groupby("to_node").rate.sum()
    g = urea[urea.from_node.isin(GULF)].groupby("to_node").rate.sum().reindex(imp.index).fillna(0) / imp
    checked = [i for i in imp.index if i not in GULF and imp[i] >= 0.001 * imp.sum()]
    low = [i for i in checked if g[i] < 0.10 and u[i] >= 0.02]
    food = pd.concat([flows("1006-usda_psd", y), flows("1001-usda_psd", y)])
    tot = food.groupby("to_node").tonnes.sum()
    w = food.groupby(["to_node", "from_node"]).tonnes.sum()
    fidx = pd.Series({i: sum(w[i][j] / tot[i] * u.get(j, 0.0) for j in w[i].index) for i in tot.index})
    rate = food.groupby("to_node").rate.sum()
    S = [i for i in rate.index if rate[i] >= 1000 and i not in GULF]
    rho = fidx[S].rank().corr(u.reindex(S).fillna(0).rank())
    res.append(dict(year=y, months=int(r["closeMonths"]), rule=r["allocation"], h1=len(low), low=low, rho=rho, nS=len(S),
                    short=sum(u[i] >= 0.02 for i in checked), nchecked=len(checked), lost=r["lostByOthersChecked"], gulfshare=float(urea[urea.from_node.isin(GULF)].rate.sum() / urea.rate.sum())))
    if r["closeMonths"] == 6 and r["allocation"] == "proRata":
        places[y] = pd.DataFrame({"u": u.reindex(checked), "g": g.reindex(checked), "f": fidx.reindex(checked)}).sort_values("u", ascending=False)
R = pd.DataFrame(res)
H1 = bool((R.h1 >= 3).all()); H2 = bool((R.rho < 0.5).all())
pairs = {(y, a): int(R[(R.year == y) & (R.rule == a) & (R.months == 6)].short.iloc[0]) >= int(R[(R.year == y) & (R.rule == a) & (R.months == 3)].short.iloc[0]) for y in [2021, 2023] for a in ["proRata", "history"]}
H3 = all(pairs.values())
v = "SUPPORTED" if H1 and H2 and H3 else ("NOT SUPPORTED" if (R.h1 < 3).sum() >= 5 else "MIXED")
assert v == "MIXED" and H1 and (R.rho < 0.5).sum() == 6 and H3

lines = []
for _, r in R.sort_values(["year", "rule", "months"], ascending=[True, False, True]).iterrows():
    lines.append(f"{r.year} & {r.months} & {r.rule} & {r.h1} & {r.rho:.2f} & {'yes' if r.rho < 0.5 else 'no'} & {r.short} of {r.nchecked} & {r.lost:,.0f} \\\\")
open(os.path.join(P, "tables", "runs_rows.tex"), "w").write("\n".join(lines) + "\n")

lines = []
t1, t2 = places[2021].head(10), places[2023].head(10)
for (i1, a), (i2, b) in zip(t1.iterrows(), t2.iterrows()):
    lines.append(f"{names[i1]} & {100 * a.u:.0f}\\% & {100 * a.g:.0f}\\% & {a.f:.2f} & {names[i2]} & {100 * b.u:.0f}\\% & {100 * b.g:.0f}\\% & {b.f:.2f} \\\\")
open(os.path.join(P, "tables", "top_rows.tex"), "w").write("\n".join(lines) + "\n")

lowsets = {k: sorted(set(sum(R[(R.rule == k)].low.tolist(), []))) for k in ["proRata", "history"]}
nm = lambda ids: ", ".join(names[i] for i in ids)
pro, his = R[R.rule == "proRata"], R[R.rule == "history"]
lost = lambda y, m: R[(R.year == y) & (R.months == m) & (R.rule == "proRata")].lost.iloc[0]
nums = {
    "Runs": len(d), "HOneProMin": pro.h1.min(), "HOneProMax": pro.h1.max(), "HOneHisMin": his.h1.min(), "HOneHisMax": his.h1.max(),
    "HisLowPlaces": nm(lowsets["history"]),
    "RhoHisTwentyOneA": f"{R[(R.year == 2021) & (R.rule == 'history') & (R.months == 3)].rho.iloc[0]:.2f}",
    "RhoHisTwentyOneB": f"{R[(R.year == 2021) & (R.rule == 'history') & (R.months == 6)].rho.iloc[0]:.2f}",
    "RhoOkMin": f"{R[R.rho < 0.5].rho.min():.2f}", "RhoOkMax": f"{R[R.rho < 0.5].rho.max():.2f}",
    "ShortMin": R.short.min(), "ShortMax": R.short.max(),
    "LostTwentyOneA": f"{lost(2021, 3):,.0f}", "LostTwentyOneB": f"{lost(2021, 6):,.0f}", "LostTwentyThreeA": f"{lost(2023, 3):,.0f}", "LostTwentyThreeB": f"{lost(2023, 6):,.0f}",
    "GulfShareTwentyOne": f"{100 * R[R.year == 2021].gulfshare.iloc[0]:.0f}", "GulfShareTwentyThree": f"{100 * R[R.year == 2023].gulfshare.iloc[0]:.0f}",
    "NFoodTwentyOne": R[R.year == 2021].nS.iloc[0], "NFoodTwentyThree": R[R.year == 2023].nS.iloc[0],
    "NCheckedTwentyOne": R[R.year == 2021].nchecked.iloc[0], "NCheckedTwentyThree": R[R.year == 2023].nchecked.iloc[0],
    "CsvSha": sha, "GitCommit": man["git_commit"][:7],
}
with open(os.path.join(P, "tables", "numbers.tex"), "w") as fh:
    for k, val in nums.items():
        fh.write(f"\\newcommand{{\\N{k}}}{{{val}}}\n")
open(os.path.join(P, "tables", "pro_low_places.tex"), "w").write(nm(lowsets["proRata"]) + "\n")

plt.rcParams.update({"font.size": 9})
fig, axs = plt.subplots(1, 2, figsize=(7.6, 3.6), sharey=True)
for ax, y in zip(axs, [2021, 2023]):
    t = places[y]
    ax.scatter(t.g, t.u, s=16, color="#4C72B0")
    for i in t.index:
        if t.at[i, "u"] >= 0.25 or (t.at[i, "g"] < 0.1 and t.at[i, "u"] >= 0.2 and i in ("JPN", "MEX", "CAN", "SCONE")):
            ax.annotate(names[i], (t.at[i, "g"], t.at[i, "u"]), fontsize=6, xytext=(2, -9) if i in ("EAFR", "KOR") else (2, 2), textcoords="offset points")
    ax.axvline(0.1, color="grey", lw=0.6, ls=":"); ax.axhline(0.02, color="grey", lw=0.6, ls=":")
    ax.set_xlabel(f"Gulf share of the place's urea imports, {y} (data)"); ax.set_title(f"{y} network, 6-month closure, pro-rata", fontsize=8.5)
axs[0].set_ylabel("urea shortage share while the strait\nis shut and reopening (model)")
fig.suptitle("Model only, not validated. Urea use = imported urea (assumed). Dotted: the 10% and 2% lines of H1.", fontsize=7.5)
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "urea_short_vs_gulf_share.png"), dpi=200); plt.close(fig)

fig, ax = plt.subplots(figsize=(5.6, 2.8))
lab = [f"{r.year}\n{r.months} mo" for _, r in pro.sort_values(["year", "months"]).iterrows()]
x = range(len(lab))
ax.bar([i - 0.2 for i in x], pro.sort_values(["year", "months"]).h1, width=0.4, label="pro-rata", color="#4C72B0")
ax.bar([i + 0.2 for i in x], his.sort_values(["year", "months"]).h1, width=0.4, label="history", color="#DD8452")
ax.axhline(3, color="black", lw=0.8, ls=":", label="H1 needs 3")
ax.set_xticks(list(x)); ax.set_xticklabels(lab, fontsize=8); ax.set_ylabel("places buying < 10% from the Gulf\nthat are short by 2% or more")
ax.legend(fontsize=7); ax.set_title("Model only, not validated", fontsize=8)
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "ripple_count.png"), dpi=200); plt.close(fig)

def tex_escape(s_):
    rep = {"\\": "\\textbackslash{}", "&": "\\&", "%": "\\%", "$": "\\$", "#": "\\#", "_": "\\_", "{": "\\{", "}": "\\}",
           "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "\u2192": "$\\rightarrow$", "\u00d7": "$\\times$", "\u2264": "$\\le$", "\u2265": "$\\ge$", "\u2212": "$-$"}
    return "".join(rep.get(ch, ch) for ch in s_)
plan = json.load(open(os.path.join(Q, "main.json")))
open(os.path.join(P, "tables", "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(P, "tables", "analysis_rules.tex"), "w").write("\\begin{enumerate}\\setlength\\itemsep{1pt}\n" + "".join(f"\\item {tex_escape(a)}\n" for a in plan["analysis"]) + "\\end{enumerate}\n")
print(json.dumps({k: str(v_) for k, v_ in nums.items()}, indent=1)); print(lowsets)
