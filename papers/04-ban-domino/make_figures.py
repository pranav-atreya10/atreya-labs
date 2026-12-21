"""Build the tables, numbers and figures for the 04 Ban Domino paper from the real output files.
Run from the repo root:  python3 papers/04-ban-domino/make_figures.py
Reads (never edits) research/questions/04-ban-domino/output/main.csv and its manifest, main.json, scenario.js and
projects/agentcountry/data/products/{1006,1001}-usda_psd/node_flows.csv. Re-derives the tests from the plan's rules.
"""
import hashlib, json, os, re, subprocess
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "04-ban-domino")
P = os.path.join(ROOT, "papers", "04-ban-domino")
AC = os.path.join(ROOT, "projects", "agentcountry")
os.makedirs(os.path.join(P, "tables"), exist_ok=True); os.makedirs(os.path.join(P, "figures"), exist_ok=True)

csv_path = os.path.join(Q, "output", "main.csv")
sha = hashlib.sha256(open(csv_path, "rb").read()).hexdigest()
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
assert sha == man["results_sha256"], "CSV does not match its manifest"
d = pd.read_csv(csv_path, dtype={"product": str})
assert len(d) == 48
names = json.loads(subprocess.run(["node", "-e", "const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(Object.fromEntries(g.nodes.map(n=>[n.id,n.name]))))"], cwd=AC, capture_output=True, text=True, check=True).stdout)
scen = open(os.path.join(Q, "scenario.js")).read()
PEERS = {p: re.findall(r'"([A-Z]+)"', re.search(r'"%s": \[([^\]]*)\]' % p, scen).group(1)) for p in ["1006", "1001"]}
NP = {p: len(v) for p, v in PEERS.items()}
TH, KS, ST = [0.005, 0.02, 0.05], [1, 2, 3, 99], ["none", "psd"]
row = lambda p, s, t, k: d[(d["product"] == p) & (d.stocksCase == s) & (d.theta == t) & (d.kPeers == k)].iloc[0]
b = lambda p, s, t, k: int(row(p, s, t, k)["bans"])

mono = {(p, k, s): b(p, s, 0.005, k) >= b(p, s, 0.02, k) >= b(p, s, 0.05, k) for p in NP for k in KS for s in ST}
ends = {(p, s): b(p, s, 0.005, 1) >= NP[p] / 2 and b(p, s, 0.05, 99) <= 1 for p in NP for s in ST}
h2 = {(t, k): b("1006", "psd", t, k) <= 1 for t in [0.02, 0.05] for k in KS}
h3 = {(p, t, k): b(p, "psd", t, k) <= b(p, "none", t, k) for p in NP for t in TH for k in KS}
H1 = all(mono.values()) and sum(ends.values()) >= 3
H2, H3 = all(h2.values()), all(h3.values())
anyban = (d.bans > 0).any()
v = "SUPPORTED" if H1 and H2 and H3 else ("NOT SUPPORTED" if (sum(not x for x in h2.values()) > 4 or sum(not x for x in h3.values()) > 12 or not anyban) else "MIXED")
assert v == "MIXED" and sum(mono.values()) == 16 and sum(ends.values()) == 2 and sum(h2.values()) == 4 and sum(h3.values()) == 24

# Table: bans, first ban step and shortage outside the first banner (rice)
lines = []
for s in ST:
    for k in KS:
        cells = []
        for t in TH:
            r = row("1006", s, t, k)
            fb = "--" if pd.isna(r["firstBan"]) else f"{int(r['firstBan'])}"
            cells.append(f"{int(r['bans'])} & {fb} & {r['lostByOthersChecked']:,.0f}")
        lines.append(f"{'none' if s == 'none' else 'PSD'} & {'99 (none)' if k == 99 else k} & " + " & ".join(cells) + " \\\\")
    if s == "none": lines.append("\\midrule")
open(os.path.join(P, "tables", "rice_rows.tex"), "w").write("\n".join(lines) + "\n")

# Table: peers with their export share
def shares(prod, year):
    f = pd.read_csv(os.path.join(AC, "data", "products", f"{prod}-usda_psd", "node_flows.csv"))
    f = f[(f.version == "corrected") & (f.year == year)]
    e = f.groupby("from_node")["rate"].sum()
    return e / e.sum()
sh = {"1006": shares("1006", 2022), "1001": shares("1001", 2021)}
first = {"1006": "IND", "1001": "RUS"}
lines = []
for p, lab in [("1006", "Rice, 2022"), ("1001", "Wheat, 2021")]:
    peers = ", ".join(f"{names[i]} ({100 * sh[p].get(i, 0):.0f}\\%)" for i in PEERS[p])
    lines.append(f"{lab} & {names[first[p]]} ({100 * sh[p][first[p]]:.0f}\\%) & {peers} \\\\")
open(os.path.join(P, "tables", "peers_rows.tex"), "w").write("\n".join(lines) + "\n")

rice = d[d["product"] == "1006"]; wheat = d[d["product"] == "1001"]
excl_w = sorted(set(wheat.excludedPlaces.dropna()))
assert len(excl_w) == 1
ex_peers = [names[i] for i in PEERS["1001"] if i in excl_w[0].split("+")]
nums = {
    "Runs": len(d), "NPeerRice": NP["1006"], "NPeerWheat": NP["1001"],
    "RiceNoneMin": f"{rice[rice.stocksCase == 'none'].lostByOthersChecked.min():,.0f}", "RiceNoneMax": f"{rice[rice.stocksCase == 'none'].lostByOthersChecked.max():,.0f}",
    "RicePsdMin": f"{rice[rice.stocksCase == 'psd'].lostByOthersChecked.min():,.0f}", "RicePsdMax": f"{rice[rice.stocksCase == 'psd'].lostByOthersChecked.max():,.0f}",
    "WheatNone": f"{wheat[wheat.stocksCase == 'none'].lostByOthersChecked.iloc[0]:,.0f}", "WheatPsd": f"{wheat[wheat.stocksCase == 'psd'].lostByOthersChecked.iloc[0]:,.0f}",
    "WheatNoneUnique": wheat[wheat.stocksCase == 'none'].lostByOthersChecked.nunique(), "WheatPsdUnique": wheat[wheat.stocksCase == 'psd'].lostByOthersChecked.nunique(),
    "WheatExcluded": ", ".join(names[i] for i in excl_w[0].split("+")), "WheatExPeers": " and ".join(ex_peers),
    "IndShare": f"{100 * sh['1006']['IND']:.0f}", "RusShare": f"{100 * sh['1001']['RUS']:.0f}",
    "FullChainNone": f"{row('1006', 'none', 0.005, 1)['lostByOthersChecked']:,.0f}", "NoBanNone": f"{row('1006', 'none', 0.05, 1)['lostByOthersChecked']:,.0f}",
    "ChainRatio": f"{row('1006', 'none', 0.005, 1)['lostByOthersChecked'] / row('1006', 'none', 0.05, 1)['lostByOthersChecked']:.1f}",
    "CsvSha": sha, "GitCommit": man["git_commit"][:7],
}
with open(os.path.join(P, "tables", "numbers.tex"), "w") as f:
    for k, val in nums.items():
        f.write(f"\\newcommand{{\\N{k}}}{{{val}}}\n")

plt.rcParams.update({"font.size": 9})
fig, axs = plt.subplots(1, 2, figsize=(7.2, 3.0), sharey=True)
xpos = {0.005: 0, 0.02: 1, 0.05: 2}
for ax, s in zip(axs, ST):
    for j, (k, c) in enumerate(zip(KS, ["#4C72B0", "#DD8452", "#55A868", "#C44E52"])):
        ys = [b("1006", s, t, k) for t in TH]
        ax.plot([xpos[t] + (j - 1.5) * 0.05 for t in TH], ys, marker="o", color=c, label=f"kPeers {k}" if k != 99 else "kPeers 99 (no imitation)")
    ax.set_xticks([0, 1, 2]); ax.set_xticklabels(["0.005", "0.02", "0.05"])
    ax.set_xlabel("theta (shortage share that triggers a ban)")
    ax.set_title(f"Rice, India bans first; stocks: {'none' if s == 'none' else 'USDA PSD'}", fontsize=8.5)
    ax.set_ylim(-0.4, 8.6)
axs[0].set_ylabel(f"rice peers that ever banned (of {NP['1006']})"); axs[1].legend(fontsize=7, loc="center left")
fig.suptitle("Model only, not validated. Lines are offset sideways so they do not hide each other. Wheat: no peer ever banned.", fontsize=7.5)
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "bans_rice.png"), dpi=200); plt.close(fig)

fig, ax = plt.subplots(figsize=(5.6, 3.0))
for s, m in [("none", "o"), ("psd", "s")]:
    g = rice[rice.stocksCase == s]
    ax.scatter(g.bans + (0.08 if s == "psd" else -0.08), g.lostByOthersChecked, marker=m, label=f"rice, stocks {'none' if s == 'none' else 'USDA PSD'}")
ax.set_xlabel("rice peers that ever banned"); ax.set_ylabel("shortage outside India,\nwhole run (thousand tonnes)")
ax.legend(fontsize=7); ax.set_title("Model only, not validated", fontsize=8)
fig.tight_layout(); fig.savefig(os.path.join(P, "figures", "shortage_vs_bans.png"), dpi=200); plt.close(fig)

def tex_escape(s):
    rep = {"\\": "\\textbackslash{}", "&": "\\&", "%": "\\%", "$": "\\$", "#": "\\#", "_": "\\_", "{": "\\{", "}": "\\}",
           "~": "\\textasciitilde{}", "^": "\\textasciicircum{}", "\u2192": "$\\rightarrow$", "\u00d7": "$\\times$", "\u2264": "$\\le$", "\u2265": "$\\ge$", "\u2212": "$-$"}
    return "".join(rep.get(ch, ch) for ch in s)
plan = json.load(open(os.path.join(Q, "main.json")))
open(os.path.join(P, "tables", "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(P, "tables", "analysis_rules.tex"), "w").write("\\begin{enumerate}\\setlength\\itemsep{1pt}\n" + "".join(f"\\item {tex_escape(a)}\n" for a in plan["analysis"]) + "\\end{enumerate}\n")
print(json.dumps({k: str(v) for k, v in nums.items()}, indent=1)); print(PEERS)
