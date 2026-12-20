"""Build the paper's tables and copy its figures from the real Run 1 output.
Run from the repo root:  python3 papers/07-bloc-split/make_figures.py
Reads research/questions/07-bloc-split/output/main.csv (never edits it), re-derives the pairs and the
pre-registered tests independently, checks them against analysis/main_summary.json, and writes
papers/07-bloc-split/tables/*.tex. Copies the three PNGs from the question's figures/ folder unchanged.
"""
import csv, json, os, shutil, hashlib
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "07-bloc-split")
P = os.path.join(ROOT, "papers", "07-bloc-split")
os.makedirs(os.path.join(P, "tables"), exist_ok=True)
os.makedirs(os.path.join(P, "figures"), exist_ok=True)

csv_path = os.path.join(Q, "output", "main.csv")
sha = hashlib.sha256(open(csv_path, "rb").read()).hexdigest()
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
assert sha == man["results_sha256"], "CSV does not match its manifest"
rows = list(csv.DictReader(open(csv_path)))
assert len(rows) == 192
KEY = ["data", "year", "target", "severity", "switching"]
by = defaultdict(dict)
for r in rows:
    by[tuple(r[k] for k in KEY)][r["blocs"]] = r
pairs = []
for k, d in sorted(by.items()):
    p = dict(zip(KEY, k))
    for c in ["lost", "lostWestChecked", "lostUnalignedChecked", "lostEast", "crossBlocRoutes"]:
        p[c + "_off"], p[c + "_cap"] = float(d["off"][c]), float(d["cap"][c])
        p["d_" + c] = p[c + "_cap"] - p[c + "_off"]
    if p["target"] == "RUS":
        p["A"] = abs(p["d_lost"]) <= 0.01 * p["lost_off"]
    else:
        p["B1"] = p["d_lostWestChecked"] > 0.1
        p["B2"] = p["d_lostUnalignedChecked"] < -0.1
    pairs.append(p)
rus = [p for p in pairs if p["target"] == "RUS"]
oth = [p for p in pairs if p["target"] != "RUS"]
assert len(pairs) == 96 and len(rus) == 24 and len(oth) == 72

summ = json.load(open(os.path.join(Q, "analysis", "main_summary.json")))
assert sum(p["A"] for p in rus) == summ["A"]["held"]
assert sum(p["B1"] for p in oth) == summ["B1"]["held"]
assert sum(p["B2"] for p in oth) == summ["B2"]["held"]

def fmt(x, n=1):
    s = f"{x:,.{n}f}".replace(",", "{,}")
    return s.replace("-", "$-$") if x < 0 else s

out = {}
# Table 1: tests and verdict, every group.
def groups(ps, t):
    g = []
    for col, name in [("target", "Target"), ("year", "Year"), ("data", "Data")]:
        for v in sorted(set(p[col] for p in ps)):
            sub = [p for p in ps if p[col] == v]
            g.append((f"{name} {v}", sum(p[t] for p in sub), len(sub)))
    return g
L = [r"\begin{tabular}{lrrr}", r"\toprule", r"Test and group & Held & Pairs & Share \\", r"\midrule"]
A_n = sum(p["A"] for p in rus)
L.append(rf"\textbf{{A}} (target RUS) & {A_n} & 24 & {100*A_n/24:.0f}\% \\")
for name, n, m in groups(rus, "A"):
    if not name.startswith("Target"):
        L.append(rf"\quad {name} & {n} & {m} & {100*n/m:.0f}\% \\")
for t in ["B1", "B2"]:
    n = sum(p[t] for p in oth)
    L.append(r"\midrule")
    L.append(rf"\textbf{{{t}}} (targets SAU, USA, MEAST) & {n} & 72 & {100*n/72:.0f}\% \\")
    for name, k, m in groups(oth, t):
        L.append(rf"\quad {name} & {k} & {m} & {100*k/m:.0f}\% \\")
L += [r"\bottomrule", r"\end{tabular}"]
open(os.path.join(P, "tables", "tests.tex"), "w").write("\n".join(L) + "\n")

# Table 2: every Russia pair.
L = [r"\begin{tabular}{llrrrrrc}", r"\toprule",
     r"Data & Year & Sev. & Sw. & lost (off) & lost (cap) & $\Delta$lost & $\Delta$/off \\", r"\midrule"]
for p in sorted(rus, key=lambda p: (p["data"], p["year"], float(p["severity"]), float(p["switching"]))):
    pct = 100 * p["d_lost"] / p["lost_off"]
    L.append(rf"{p['data']} & {p['year']} & {p['severity']} & {p['switching']} & {fmt(p['lost_off'])} & {fmt(p['lost_cap'])} & {fmt(p['d_lost'],2)} & {fmt(pct,1)}\%{'' if p['A'] else '$^\\dagger$'} \\")
L += [r"\bottomrule", r"\end{tabular}"]
open(os.path.join(P, "tables", "russia.tex"), "w").write("\n".join(L) + "\n")

# Table 3: non-Russia targets by target x severity x switching (summed over data and year, 6 pairs per row).
L = [r"\begin{tabular}{lrrrrrrr}", r"\toprule",
     r"Target & Sev. & Sw. & $\sum\Delta$West & B1 & $\sum\Delta$Unal. & B2 & $\sum\Delta$lost \\", r"\midrule"]
for tg in ["MEAST", "SAU", "USA"]:
    for sv in ["0.1", "0.5"]:
        for sw in ["0.2", "0.8"]:
            sub = [p for p in oth if p["target"] == tg and p["severity"] == sv and p["switching"] == sw]
            assert len(sub) == 6
            L.append(rf"{tg} & {sv} & {sw} & {fmt(sum(p['d_lostWestChecked'] for p in sub),2)} & {sum(p['B1'] for p in sub)}/6 & {fmt(sum(p['d_lostUnalignedChecked'] for p in sub),2)} & {sum(p['B2'] for p in sub)}/6 & {fmt(sum(p['d_lost'] for p in sub),2)} \\")
    L.append(r"\midrule" if tg != "USA" else r"\bottomrule")
L.append(r"\end{tabular}")
open(os.path.join(P, "tables", "others.tex"), "w").write("\n".join(L) + "\n")

# Numbers used in the text, as LaTeX macros.
tot_off = sum(p["lost_off"] for p in pairs); tot_cap = sum(p["lost_cap"] for p in pairs)
big = max(pairs, key=lambda p: abs(p["d_lost"]))
rus_fail = [p for p in rus if not p["A"]]
west_fell = [p for p in oth if p["d_lostWestChecked"] < -0.1]
m = {
    "TotOff": fmt(tot_off, 0), "TotCap": fmt(tot_cap, 0), "TotPct": f"{100*(tot_cap-tot_off)/tot_off:+.1f}",
    "BigD": fmt(big["d_lost"], 1), "BigPct": f"{100*big['d_lost']/big['lost_off']:+.1f}",
    "BigDesc": f"target {big['target']}, {big['data']} data, {big['year']}, severity {big['severity']}, switching {big['switching']}",
    "RusFailN": str(len(rus_fail)),
    "RusFailMinPct": f"{min(-100*p['d_lost']/p['lost_off'] for p in rus_fail):.1f}",
    "RusFailMaxPct": f"{max(-100*p['d_lost']/p['lost_off'] for p in rus_fail):.1f}",
    "RusMaxEast": fmt(max(abs(p["d_lostEast"]) for p in pairs), 3),
    "WestFellN": str(len(west_fell)),
    "Routes": "/".join(sorted(set(str(int(p["crossBlocRoutes_off"])) for p in pairs))),
    "CsvSha": sha, "PlanCommit": man["git_commit"],
}
assert all(p["crossBlocRoutes_off"] == p["crossBlocRoutes_cap"] for p in pairs)
assert all(p["severity"] == "0.1" and p["switching"] == "0.8" for p in rus_fail)
with open(os.path.join(P, "tables", "numbers.tex"), "w") as f:
    for k, v in m.items():
        f.write(f"\\newcommand{{\\N{k}}}{{{v}}}\n")
for fig in ["fig1_delta_west_vs_unaligned.png", "fig2_russia_delta_lost.png", "fig3_where_shortage_goes.png"]:
    shutil.copyfile(os.path.join(Q, "figures", fig), os.path.join(P, "figures", fig))
print(json.dumps({k: v for k, v in m.items()}, indent=1))
print("West fell:", [(p["data"], p["year"], p["target"], p["severity"], p["switching"], round(p["d_lostWestChecked"], 2)) for p in west_fell])
print("Rus fail:", [(p["data"], p["year"], round(p["d_lost"], 2), round(p["lost_off"], 1)) for p in rus_fail])
