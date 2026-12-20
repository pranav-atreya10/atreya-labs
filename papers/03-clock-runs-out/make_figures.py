"""
Makes the paper's tables (tables/*.tex) and copies the figures, reading only the real output files of
research/questions/03-clock-runs-out (output/main.csv, analysis/clocks.csv, analysis/summary.json, figures/*.png).
No number is typed by hand. Row files end with \\bottomrule (booktabs fails if \\bottomrule follows \\input). Run from anywhere:  python3 papers/03-clock-runs-out/make_figures.py
"""
import csv, json, os, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
Q = os.path.join(ROOT, "research", "questions", "03-clock-runs-out")
T = os.path.join(HERE, "tables")
os.makedirs(T, exist_ok=True)
os.makedirs(os.path.join(HERE, "figures"), exist_ok=True)
for f in ("clock_vs_stocks.png", "share_vs_duration_2022.png"):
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

# Table: sensitivity (median clock over the 12 groups, and the full-loss range per rule)
names = [("r<=5% (verdict)", "$r \\leq 5\\%$ (pre-registered)"), ("r<=2%", "$r \\leq 2\\%$"), ("r<=10%", "$r \\leq 10\\%$"),
         ("worstMonth<=0.005", "worstMonth $\\leq 0.005$")]
sl = []
for key, label in names:
    med = summary["median_clock"][key]
    full = []
    for S in STOCKS:
        vals = [int(get(d, y, 1.0, S)[f"clock[{key}]"]) for d in ("reported", "corrected") for y in (2018, 2020, 2022)]
        lo, hi = min(vals), max(vals)
        full.append(fmt(lo) if lo == hi else f"{fmt(lo)}--{fmt(hi)}")
    sl.append(f"{label} & " + " & ".join(fmt(int(med[str(S)])) for S in STOCKS) + " & " + " & ".join(full) + r" \\")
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
with open(os.path.join(T, "numbers.tex"), "w") as f:
    for k, val in macros.items():
        f.write(f"\\newcommand{{\\{k}}}{{{val}}}\n")
print(json.dumps(macros, indent=1))
