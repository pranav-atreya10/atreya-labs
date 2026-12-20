"""
Makes the paper's tables (tables/*.tex) and copies the figures, reading only the real output files of
research/questions/03-clock-runs-out: node-shock version (output/main.csv, analysis/clocks.csv, analysis/summary.json)
and strait version (output/main_strait.csv, analysis/clocks_strait.csv, analysis/summary_strait.json), plus figures/*.png.
No number is typed by hand. Row files end with \\bottomrule (booktabs fails if \\bottomrule follows \\input). Run from anywhere:  python3 papers/03-clock-runs-out/make_figures.py
"""
import csv, json, os, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
Q = os.path.join(ROOT, "research", "questions", "03-clock-runs-out")
T = os.path.join(HERE, "tables")
os.makedirs(T, exist_ok=True)
os.makedirs(os.path.join(HERE, "figures"), exist_ok=True)
for f in ("clock_vs_stocks.png", "share_vs_duration_2022.png",
          "strait_clock_vs_stocks.png", "strait_share_vs_duration_2022.png", "strait_vs_node_clock.png"):
    shutil.copy(os.path.join(Q, "figures", f), os.path.join(HERE, "figures", f))

clocks = list(csv.DictReader(open(os.path.join(Q, "analysis", "clocks.csv"))))
summary = json.load(open(os.path.join(Q, "analysis", "summary.json")))
main = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
manifest = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
STOCKS = [0, 15, 30, 60, 90]
DURS = [1, 2, 3, 4, 6, 9, 12]
V = "clock[r<=5% (verdict)]"
def fmt(c, top=12):
    return f"{c}+" if c == top else str(c)
def get(d, y, s, S):
    for r in clocks:
        if r["data"] == d and r["year"] == str(y) and float(r["severity"]) == s and int(r["stockDays"]) == S:
            return r
    raise KeyError((d, y, s, S))

# Table: clock by group
lines = []
for s, name in ((0.5, "half"), (1.0, "full")):
    for d in ("reported", "corrected"):
        for y in (2018, 2020, 2022):
            cells = []
            for S in STOCKS:
                r = get(d, y, s, S)
                c = int(r[V])
                txt = fmt(c)
                if c < int(r["required_min"]):
                    txt = r"\textbf{" + txt + "}"
                cells.append(txt)
            lines.append(f"{name} & {d} & {y} & " + " & ".join(cells) + r" \\")
    if s == 0.5:
        lines.append(r"\midrule")
lines.append(r"\midrule")
lines.append(r"\multicolumn{3}{l}{required minimum $m(S)$} & " + " & ".join(str({0:0,15:0,30:1,60:2,90:3}[S]) for S in STOCKS) + r" \\")
open(os.path.join(T, "clock_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# Table: verdict tests
A = summary["testA"]; B = summary["testB"]
def pct(x): return f"{round(100*x)}\\%"
rows = [
    ("Test A: clock $\\geq m(S)$, all checks", f"{A['pass']} of {A['of']} ({pct(A['share'])})", "at least 80\\%"),
    ("\\quad reported data", A["by"]["data=reported"], "more than half"),
    ("\\quad corrected data", A["by"]["data=corrected"], "more than half"),
    ("\\quad 2018", A["by"]["year=2018"], "more than half"),
    ("\\quad 2020", A["by"]["year=2020"], "more than half"),
    ("\\quad 2022", A["by"]["year=2022"], "more than half"),
    ("\\quad half loss (severity 0.5)", A["by"]["severity=0.5"], "more than half"),
    ("\\quad full loss (severity 1)", A["by"]["severity=1"], "more than half"),
    ("\\quad by stock level, 30; 60; 90 days (not a rule)", f"{A['by']['stockDays=30']}; {A['by']['stockDays=60']}; {A['by']['stockDays=90']}", "(reported only)"),
    ("Clock is 0 with no stocks", summary["clock0_is_0"].replace("/", " of "), "at least 10 of 12"),
    ("Test B: half-loss clock $\\geq$ full-loss clock", f"{B['pass']} of {B['of']} ({pct(B['share'])})", "at least 80\\%"),
    ("Sanity: clock never falls as stocks rise", "never falls" if not summary["sanity_clock_falls"] else f"falls in {len(summary['sanity_clock_falls'])}", "(bug check)"),
]
open(os.path.join(T, "tests_rows.tex"), "w").write("\n".join(f"{a} & {b} & {c} \\\\" for a, b, c in rows) + "\n\\bottomrule\n")

# Table: sensitivity (half-loss range and full-loss range per rule). The number check (NUMBERS_CHECK.md) replaced an
# earlier "median over 12 groups" column, which was in fact the 7th of 12 sorted values (an upper median).
names = [("r<=5% (verdict)", "$r \\leq 5\\%$ (pre-registered)"), ("r<=2%", "$r \\leq 2\\%$"), ("r<=10%", "$r \\leq 10\\%$"),
         ("worstMonth<=0.005", "worstMonth $\\leq 0.005$")]
sl = []
for key, label in names:
    cols = {}
    for sev in (0.5, 1.0):
        cols[sev] = []
        for S in STOCKS:
            vals = [int(get(d, y, sev, S)[f"clock[{key}]"]) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]
            lo, hi = min(vals), max(vals)
            cols[sev].append(fmt(lo) if lo == hi else f"{fmt(lo)}--{fmt(hi)}")
    sl.append(f"{label} & " + " & ".join(cols[0.5]) + " & " + " & ".join(cols[1.0]) + r" \\")
open(os.path.join(T, "sens_rows.tex"), "w").write("\n".join(sl) + "\n\\bottomrule\n")

# Key numbers as LaTeX macros
def rng(vals, p=True):
    lo, hi = min(vals), max(vals)
    return (f"{100*lo:.1f}" , f"{100*hi:.1f}")
def rcol(sev, S, D, years=(2018, 2020, 2022)):
    return [float(get(d, y, sev, S)[f"r_at_{D}"]) for d in ("reported", "corrected") for y in years]
macros = {}
v = rcol(0.5, 0, 1) + rcol(1.0, 0, 1); macros["rZeroOneLo"], macros["rZeroOneHi"] = rng(v)
v = rcol(0.5, 0, 12); macros["rZeroTwelveHalfLo"], macros["rZeroTwelveHalfHi"] = rng(v)
v = rcol(1.0, 0, 12); macros["rZeroTwelveFullLo"], macros["rZeroTwelveFullHi"] = rng(v)
v = rcol(1.0, 30, 1, (2018,)); macros["rThirtyEighteenLo"], macros["rThirtyEighteenHi"] = rng(v)
v = rcol(1.0, 30, 1, (2020, 2022)); macros["rThirtyLaterLo"], macros["rThirtyLaterHi"] = rng(v)
v = rcol(1.0, 90, 12); macros["rNinetyTwelveLo"], macros["rNinetyTwelveHi"] = rng(v)
v = rcol(1.0, 15, 1); macros["rFifteenFullLo"], macros["rFifteenFullHi"] = rng(v)
# lost output, 1-month full loss, by year (both data versions)
def lost(y, d):
    for r in main:
        if r["data"] == d and r["year"] == str(y) and float(r["severity"]) == 1 and r["duration"] == "1" and r["stockDays"] == "0":
            return float(r["lostOutput"])
for y in (2018, 2020, 2022):
    vals = sorted({round(lost(y, d)) for d in ("reported", "corrected")})
    macros[f"lostOne{ {2018:'A',2020:'B',2022:'C'}[y] }"] = " or ".join(f"{x:,}" for x in vals).replace(",", "{,}")
macros["nRuns"] = str(len(main))
macros["gitCommit"] = manifest["git_commit"]
macros["resultsSha"] = manifest["results_sha256"]
macros["nodeVersion"] = manifest["node_version"]
for k, path in (("shaModel", "projects/agentcountry/simulation/js/model.js"), ("shaMetrics", "projects/agentcountry/simulation/js/metrics.js"),
                ("shaExperiment", "projects/agentcountry/simulation/tools/experiment.js"), ("shaAdapter", "lab/adapters/agentcountry.js"),
                ("shaOilData", "projects/agentcountry/simulation/js/oil-data-v4.js"), ("shaNetwork", "projects/agentcountry/simulation/js/oil-network.js")):
    macros[k] = manifest["code"][path]
excl = manifest["excluded_from_place_conclusions"]
for y in ("2018", "2020", "2022"):
    macros["excl" + {"2018": "A", "2020": "B", "2022": "C"}[y]] = ", ".join(excl[y].keys())
#### STRAIT VERSION (main_strait.json) ####
import re
splan = json.load(open(os.path.join(Q, "main_strait.json")))
sclocks = list(csv.DictReader(open(os.path.join(Q, "analysis", "clocks_strait.csv"))))
ssum = json.load(open(os.path.join(Q, "analysis", "summary_strait.json")))
smain = list(csv.DictReader(open(os.path.join(Q, "output", "main_strait.csv"))))
sman = json.load(open(os.path.join(Q, "output", "main_strait.manifest.json")))
assert sman["excluded_from_place_conclusions"].keys() == excl.keys()
for y in excl:
    assert list(sman["excluded_from_place_conclusions"][y]) == list(excl[y]), y   # same excluded places in both versions
SEV = splan["grid"]["closeSeverity"]
def sget(d, y, s, S):
    for r in sclocks:
        if r["data"] == d and r["year"] == str(y) and float(r["closeSeverity"]) == s and int(r["stockDays"]) == S:
            return r
    raise KeyError((d, y, s, S))
srun = {(r["data"], int(r["year"]), float(r["closeSeverity"]), int(r["closeMonths"]), int(r["stockDays"])): r for r in smain}
assert len(srun) == len(smain)
def sr(r):
    b = float(r["blockedHormuz"]); return float(r["lostByOthersChecked"]) / b if b > 0 else 0.0
def srv(sev, S, D):
    return [sr(srun[(d, y, sev, D, S)]) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]

# Table: strait clock by group, with the node-shock clock of the same group in brackets
lines = []
for s, name in ((0.5, "half"), (1.0, "full")):
    for d in ("reported", "corrected"):
        for y in (2018, 2020, 2022):
            cells = []
            for S in STOCKS:
                r = sget(d, y, s, S)
                c, cn = int(r[V]), int(r["clock_node_shock"])
                assert cn == int(get(d, y, s, S)[V])           # node clock in clocks_strait.csv matches clocks.csv
                txt = fmt(c)
                if c < int(r["required_min"]):
                    txt = r"\textbf{" + txt + "}"
                if S > 0 and c > cn:
                    txt = r"\underline{" + txt + "}"
                cells.append(f"{txt} ({fmt(cn)})")
            lines.append(f"{name} & {d} & {y} & " + " & ".join(cells) + r" \\")
    if s == 0.5:
        lines.append(r"\midrule")
lines.append(r"\midrule")
lines.append(r"\multicolumn{3}{l}{required minimum $m(S)$} & " + " & ".join(str({0:0,15:0,30:1,60:2,90:3}[S]) for S in STOCKS) + r" \\")
open(os.path.join(T, "strait_clock_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# Table: strait verdict tests
SA, SB, SC = ssum["testA"], ssum["testB"], ssum["testC"]
z_full = sum(int(sget(d, y, 1.0, 0)[V]) == 0 for d in ("reported", "corrected") for y in (2018, 2020, 2022))
z_half = sum(int(sget(d, y, 0.5, 0)[V]) == 0 for d in ("reported", "corrected") for y in (2018, 2020, 2022))
assert f"{z_full + z_half}/12" == ssum["clock0_is_0"]
def tc(sev):
    g = [(d, y, S) for d in ("reported", "corrected") for y in (2018, 2020, 2022) for S in (15, 30, 60, 90)]
    ok = sum(int(sget(d, y, sev, S)[V]) <= int(sget(d, y, sev, S)["clock_node_shock"]) for d, y, S in g)
    return ok, len(g)
tcH, tcF = tc(0.5), tc(1.0)
assert tcH[0] + tcF[0] == SC["pass"] and tcH[1] + tcF[1] == SC["of"]
rows = [
    ("Test A: clock $\\geq m(S)$, all checks", f"{SA['pass']} of {SA['of']} ({pct(SA['share'])})", "at least 80\\%"),
    ("\\quad reported; corrected data", f"{SA['by']['data=reported']}; {SA['by']['data=corrected']}", "more than half each"),
    ("\\quad 2018; 2020; 2022", f"{SA['by']['year=2018']}; {SA['by']['year=2020']}; {SA['by']['year=2022']}", "more than half each"),
    ("\\quad half; full closure", f"{SA['by']['closeSeverity=0.5']}; {SA['by']['closeSeverity=1']}", "more than half each"),
    ("Clock is 0 with no stocks", f"\\textbf{{{z_full + z_half} of 12}} (half {z_half}/6, full {z_full}/6)", "at least 10 of 12"),
    ("Test B: half-closure clock $\\geq$ full-closure clock", f"{SB['pass']} of {SB['of']} ({pct(SB['share'])})", "at least 80\\%"),
    ("Sanity: clock never falls as stocks rise", "never falls" if not ssum["sanity_clock_falls"] else f"falls in {len(ssum['sanity_clock_falls'])}", "(bug check)"),
    ("\\midrule Test C: strait clock $\\leq$ node-shock clock", f"{SC['pass']} of {SC['of']} ({pct(SC['share'])}), {SC['result']}", "at least 80\\%"),
    ("\\quad half; full closure", f"{tcH[0]}/{tcH[1]}; {tcF[0]}/{tcF[1]}", "(not a rule)"),
]
open(os.path.join(T, "strait_tests_rows.tex"), "w").write("\n".join(f"{a} & {b} & {c} \\\\" for a, b, c in rows) + "\n\\bottomrule\n")

# Table: strait sensitivity, full closure, range over the 6 groups (half closure is 12+ under every rule)
snames = [("r<=5% (verdict)", "$r \\leq 5\\%$ (pre-registered)"), ("r<=2%", "$r \\leq 2\\%$"), ("r<=10%", "$r \\leq 10\\%$"),
          ("r(all others)<=5%", "$r \\leq 5\\%$, excluded places counted"), ("worstMonth<=0.005", "worstMonth $\\leq 0.005$")]
def frange(vals):
    lo, hi = min(vals), max(vals)
    return fmt(lo) if lo == hi else f"{fmt(lo)}--{fmt(hi)}"
half_all_top = all(int(sget(d, y, 0.5, S)[f"clock[{k}]"]) == 12 for k, _ in snames for d in ("reported", "corrected") for y in (2018, 2020, 2022) for S in STOCKS)
assert half_all_top
sl = []
for key, label in snames:
    sl.append(f"{label} & " + " & ".join(frange([int(sget(d, y, 1.0, S)[f"clock[{key}]"]) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]) for S in STOCKS) + r" \\")
sl.append(r"\midrule")
sl.append(r"\emph{node shock, $r \leq 5\%$} & " + " & ".join(r"\emph{" + frange([int(get(d, y, 1.0, S)[V]) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]) + "}" for S in STOCKS) + r" \\")
open(os.path.join(T, "strait_sens_rows.tex"), "w").write("\n".join(sl) + "\n\\bottomrule\n")

# Strait key numbers
def p1(x): return f"{100*x:.1f}"
def mrng(prefix, vals, digits=1):
    macros[prefix + "Lo"], macros[prefix + "Hi"] = f"{100*min(vals):.{digits}f}", f"{100*max(vals):.{digits}f}"
macros["nRunsStrait"] = str(len(smain))
macros["verdictStrait"] = ssum["verdict"]
half_runs = [r for r in smain if float(r["closeSeverity"]) == 0.5]
macros["nHalfRuns"] = str(len(half_runs))
macros["nHalfRunsZero"] = str(sum(float(r["lostByOthersChecked"]) == 0 and float(r["lostByOthers"]) == 0 for r in half_runs))
macros["maxLostGulf"] = f"{max(float(r['lostGulf']) for r in smain):g}"
hf = [float(r["hormuzFlow"]) for r in smain]; hs = [float(r["hormuzShare"]) for r in smain]
macros["hormuzFlowLo"], macros["hormuzFlowHi"] = f"{min(hf):,.0f}".replace(",", "{,}"), f"{max(hf):,.0f}".replace(",", "{,}")
macros["hormuzShareLo"], macros["hormuzShareHi"] = f"{100*min(hs):.0f}", f"{100*max(hs):.0f}"
b1 = [float(srun[(d, y, 1.0, 1, 0)]["blockedHormuz"]) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]
macros["blockedOneLo"], macros["blockedOneHi"] = f"{min(b1):,.0f}".replace(",", "{,}"), f"{max(b1):,.0f}".replace(",", "{,}")
lo1 = [float(lost(y, d)) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]
macros["lostOneLo"], macros["lostOneHi"] = f"{min(lo1):,.0f}".replace(",", "{,}"), f"{max(lo1):,.0f}".replace(",", "{,}")
mrng("sZeroOne", srv(1.0, 0, 1)); mrng("sZeroTwelve", srv(1.0, 0, 12))
mrng("sThirtyOne", srv(1.0, 30, 1)); mrng("sThirtyTwo", srv(1.0, 30, 2))
mrng("sSixtyThree", srv(1.0, 60, 3)); mrng("sSixtyFour", srv(1.0, 60, 4))
mrng("sNinetyFour", srv(1.0, 90, 4)); mrng("sNinetySix", srv(1.0, 90, 6))
def nr(d, y, sev, D, S):
    for r in main:
        if r["data"] == d and r["year"] == str(y) and float(r["severity"]) == sev and r["duration"] == str(D) and r["stockDays"] == str(S):
            return float(r["lostByOthersChecked"]) / float(r["lostOutput"])
mrng("nZeroTwelveFull", [nr(d, y, 1.0, 12, 0) for d in ("reported", "corrected") for y in (2018, 2020, 2022)])
# The two full-closure Test C failures (expected: 2018, 30 days, both data versions)
cfail = [f for f in SC["fails"] if f[2] == 1]
assert sorted({(f[1], f[3]) for f in cfail}) == [(2018, 30)], cfail
macros["cFailFullN"] = str(len(cfail))
mrng("cFailStrait", [sr(srun[(f[0], f[1], 1.0, 1, f[3])]) for f in cfail])
mrng("cFailNode", [nr(f[0], f[1], 1.0, 1, f[3]) for f in cfail])
# Capacity headroom: routeGrowth, read from the model code
src = open(os.path.join(ROOT, "projects", "agentcountry", "simulation", "js", "oil-network.js")).read()
g = int(re.search(r"ROUTE_GROWTH\s*=\s*(\d+)", src).group(1))
macros["routeGrowth"] = str(g)
macros["halfOpenCap"] = f"{g * (1 - 0.5):g}"
macros["biteShare"] = {3: "two thirds"}.get(g, f"{1 - 1/g:.2f}")
W = {0: "Zero", 15: "Fifteen", 30: "Thirty", 60: "Sixty", 90: "Ninety"}
grp = [(d, y) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]
for S in STOCKS:
    macros["sClk" + W[S]] = frange([int(sget(d, y, 1.0, S)[V]) for d, y in grp]).replace("--", " to ")
    macros["nClk" + W[S]] = frange([int(get(d, y, 1.0, S)[V]) for d, y in grp]).replace("--", " to ")
macros["sSensTwoNinety"] = frange([int(sget(d, y, 1.0, 90)["clock[r<=2%]"]) for d, y in grp]).replace("--", " to ")
macros["sSensTenNinety"] = frange([int(sget(d, y, 1.0, 90)["clock[r<=10%]"]) for d, y in grp]).replace("--", " to ")
macros["testAPassS"], macros["testAOfS"] = str(SA["pass"]), str(SA["of"])
macros["clockZeroS"] = str(z_full + z_half)
macros["testCPass"], macros["testCOf"] = str(SC["pass"]), str(SC["of"])
macros["testCHalf"], macros["testCFull"] = str(tcH[0]), str(tcF[0])
macros["testAPassN"], macros["testAOfN"] = str(A["pass"]), str(A["of"])
macros["planCommitStrait"] = sman["git_commit"][:7]
macros["gitCommitStrait"] = sman["git_commit"]
macros["resultsShaStrait"] = sman["results_sha256"]
macros["nodeVersionStrait"] = sman["node_version"]
for k, path in (("shaModelS", "projects/agentcountry/simulation/js/model.js"), ("shaMetricsS", "projects/agentcountry/simulation/js/metrics.js"),
                ("shaExperimentS", "projects/agentcountry/simulation/tools/experiment.js"), ("shaAdapterS", "lab/adapters/agentcountry.js"),
                ("shaOilDataS", "projects/agentcountry/simulation/js/oil-data-v4.js"), ("shaNetworkS", "projects/agentcountry/simulation/js/oil-network.js"),
                ("shaRouteTags", "projects/agentcountry/simulation/js/route-tags.js"), ("shaScenario", "research/questions/03-clock-runs-out/scenario_strait.js")):
    macros[k] = sman["code"][path]

with open(os.path.join(T, "numbers.tex"), "w") as f:
    for k, val in macros.items():
        f.write(f"\\newcommand{{\\{k}}}{{{val}}}\n")
print(json.dumps(macros, indent=1))

# Appendix: the analysis rules of both plans, word for word (added by the independent number check).
def tex_escape(t):
    for a, b in (("\\", r"\textbackslash{}"), ("&", r"\&"), ("%", r"\%"), ("$", r"\$"), ("#", r"\#"), ("_", r"\_"),
                 ("{", r"\{"), ("}", r"\}"), ("~", r"\textasciitilde{}"), ("^", r"\textasciicircum{}")):
        t = t.replace(a, b)
    return t.replace("'", "\\textquotesingle{}").replace('"', "\\textquotedbl{}")
parts = []
for fname, title in (("main.json", "Node-shock plan (\\texttt{main.json})"), ("main_strait.json", "Strait plan (\\texttt{main\\_strait.json})")):
    rules = json.load(open(os.path.join(Q, fname)))["analysis"]
    parts.append(f"\\paragraph{{{title}, field \\texttt{{analysis}}.}}\n\\begin{{enumerate}}\\small\\itemsep0pt\n"
                 + "\n".join(f"\\item {tex_escape(r)}" for r in rules) + "\n\\end{enumerate}")
open(os.path.join(T, "analysis_verbatim.tex"), "w").write("\n\n".join(parts) + "\n")
