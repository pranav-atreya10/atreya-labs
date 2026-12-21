"""Independent number check for papers/agentcountry-v4/main.tex.

Written by a separate checker (not the author of make_tables.py). It reads ONLY the raw run CSVs, the plan files and the
manifests, recomputes every number the paper states by the plans' `analysis` rules, and compares them with the values
written in main.tex and tables/*.tex. It does not import make_tables.py and does not read summary.json for its values
(summary.json is only compared at the very end, as an extra).

Rules applied (experiments/main_v4.json "analysis"):
  y = passedOnPerLostBarrel; E = y(switching 0.8) - y(switching 0.2); D = E(severity 0.5) - E(severity 0.1), same
  data, year, target, strength, placement. |D| <= 0.001 is "no difference" (not positive).
  Main test SAU+RUS+USA (162): supported iff share positive >= 80% AND > half positive in every single target,
  strength, placement, year and data version; not supported iff share <= 50%; else mixed. MEAST (54) separately.

Run from the repository root:  python3 papers/agentcountry-v4/check_numbers.py
Exit code 1 if any check fails. Standard library only.
"""
import csv, hashlib, json, os, re, statistics, sys
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PAPER = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(ROOT, "projects", "agentcountry")
OUT = os.path.join(P, "experiments", "output")
TOL = 0.001
results = []  # (ok, label, expected, got)


def check(label, paper_value, computed, ok=None):
    if ok is None:
        ok = paper_value == computed
    results.append((ok, label, paper_value, computed))


def load(name):
    with open(os.path.join(OUT, name), newline="") as f:
        return list(csv.DictReader(f))


def sha_file(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def sgn(d):
    return 1 if d > TOL else (-1 if d < -TOL else 0)


tex = open(os.path.join(PAPER, "main.tex")).read()
tabs = {n: open(os.path.join(PAPER, "tables", n)).read() for n in os.listdir(os.path.join(PAPER, "tables")) if n.endswith(".tex")}
plan = json.load(open(os.path.join(P, "experiments", "main_v4.json")))
splan = json.load(open(os.path.join(P, "experiments", "sensitivity_v4.json")))
man = json.load(open(os.path.join(OUT, "main_v4.manifest.json")))
sman = json.load(open(os.path.join(OUT, "sensitivity_v4.manifest.json")))


def intex(s, where=tex):
    return s in re.sub(r"\s+", " ", where)


# ---------------------------------------------------------------- raw data and run counts
main = load("main_v4.csv")
sens = load("sensitivity_v4.csv")
check("main_v4.csv rows = 864 (paper)", 864, len(main))
check("main_v4 manifest runs = 864", 864, man["runs"])
check("sensitivity_v4.csv rows = 416 (paper)", 416, len(sens))
check("sensitivity manifest runs = 416", 416, sman["runs"])
g = plan["grid"]
n_grid = 1
for v in g.values():
    n_grid *= len(v)
check("main grid size from plan = 864", 864, n_grid)
sg = splan["grid"]
n_s = len(sg["year"]) * len(sg["target"]) * len(sg["severity"]) * len(sg["switching"]) * sum(len(v) for v in splan["vary"].values())
check("side-test grid size from plan = 416", 416, n_s)
check("side-test changed assumptions = 13", 13, sum(len(v) for v in splan["vary"].values()))

# Each grid cell exactly once
keys = [(r["data"], r["year"], r["target"], r["sellerStrength"], r["spareWhere"], r["severity"], r["switching"]) for r in main]
check("main_v4 has no duplicate grid cells", len(keys), len(set(keys)))

# y column is consistent with its definition (passedOnChecked / lostOutput)
bad = sum(abs(float(r["passedOnChecked"]) / float(r["lostOutput"]) - float(r["passedOnPerLostBarrel"])) > 1e-6 for r in main)
check("passedOnPerLostBarrel = passedOnChecked/lostOutput in every main row", 0, bad)

# ---------------------------------------------------------------- comparisons
Y = {}
for r in main:
    Y[(r["data"], int(r["year"]), r["target"], int(float(r["sellerStrength"])), r["spareWhere"], float(r["severity"]), float(r["switching"]))] = r
comps = []
for data in g["data"]:
    for yr in g["year"]:
        for t in g["target"]:
            for s in g["sellerStrength"]:
                for w in g["spareWhere"]:
                    y = lambda sv, sw: float(Y[(data, yr, t, s, w, sv, sw)]["passedOnPerLostBarrel"])
                    # unrounded y from the two checked columns, to see if 6-decimal rounding matters for any sign
                    yu = lambda sv, sw: float(Y[(data, yr, t, s, w, sv, sw)]["passedOnChecked"]) / float(Y[(data, yr, t, s, w, sv, sw)]["lostOutput"])
                    e1, e5 = y(0.1, 0.8) - y(0.1, 0.2), y(0.5, 0.8) - y(0.5, 0.2)
                    du = (yu(0.5, 0.8) - yu(0.5, 0.2)) - (yu(0.1, 0.8) - yu(0.1, 0.2))
                    c1 = {float(Y[(data, yr, t, s, w, 0.1, sw)]["spareCoverage"]) for sw in (0.2, 0.8)}
                    c5 = {float(Y[(data, yr, t, s, w, 0.5, sw)]["spareCoverage"]) for sw in (0.2, 0.8)}
                    assert len(c1) == 1 and len(c5) == 1
                    comps.append(dict(data=data, year=yr, target=t, strength=s, where=w, E1=e1, E5=e5, D=e5 - e1,
                                      s=sgn(e5 - e1), su=sgn(du), cov1=c1.pop(), cov5=c5.pop()))
check("signs identical using unrounded y (passedOnChecked/lostOutput)", 0, sum(c["s"] != c["su"] for c in comps))
# CSV values carry 6 decimals, so D (4 values) is exact to within 2e-6. Positive counts are safe from rounding only if no
# D sits within 2e-6 of +0.001; a D near -0.001 can only move between "negative" and "no difference".
near_pos = min(abs(c["D"] - TOL) for c in comps)
near_any = min(min(abs(c["D"] - TOL), abs(c["D"] + TOL)) for c in comps)
check(f"no main D within 2e-6 of +0.001 (closest {near_pos:.6f})", True, near_pos > 2e-6)
check(f"no main D within 2e-6 of -0.001 (closest {near_any:.6f})", True, near_any > 2e-6)
M = [c for c in comps if c["target"] in ("SAU", "RUS", "USA")]
ME = [c for c in comps if c["target"] == "MEAST"]
check("main-test comparisons = 162", 162, len(M))
check("MEAST comparisons = 54", 54, len(ME))


def T(rows):
    D = [c["D"] for c in rows]
    return dict(n=len(rows), pos=sum(c["s"] == 1 for c in rows), zero=sum(c["s"] == 0 for c in rows),
                neg=sum(c["s"] == -1 for c in rows), med=statistics.median(D), mn=min(D), mx=max(D),
                c1=statistics.mean(c["cov1"] for c in rows), c5=statistics.mean(c["cov5"] for c in rows),
                E1=statistics.mean(c["E1"] for c in rows), E5=statistics.mean(c["E5"] for c in rows))


def f4(x):
    return f"{x:+.4f}"


# ---------------------------------------------------------------- verdict by the pre-registered rule
A = T(M)
share = A["pos"] / A["n"]
groups_ok = True
min_group = None
for gname in ("target", "strength", "where", "year", "data"):
    for v in sorted({c[gname] for c in M}, key=str):
        tt = T([c for c in M if c[gname] == v])
        if not tt["pos"] > tt["n"] / 2:
            groups_ok = False
        margin = tt["pos"] - (tt["n"] // 2 + 1)
        if min_group is None or margin < min_group[0]:
            min_group = (margin, gname, v, tt["pos"], tt["n"])
verdict = "supported" if share >= 0.8 and groups_ok else ("not supported" if share <= 0.5 else "mixed")
check("main verdict = supported", "supported", verdict)
check("tightest subgroup is USA, 28/54, margin 0", (0, "target", "USA", 28, 54), min_group)
check("positives needed for 80% of 162 = 130", 130, -(-162 * 8 // 10))
# one fewer USA positive -> mixed?
check("one fewer USA positive gives 'mixed'", "mixed",
      "supported" if (A["pos"] - 1) / 162 >= 0.8 and 27 > 27 else ("not supported" if (A["pos"] - 1) / 162 <= 0.5 else "mixed"))

# ---------------------------------------------------------------- text claims (abstract + results)
check("main pos/zero/neg = 136/14/12", (136, 14, 12), (A["pos"], A["zero"], A["neg"]))
check("main share 84.0%", "84.0", f"{100*share:.1f}")
check("mean E at 10% = +0.0007", "+0.0007", f4(A["E1"]))
check("mean E at 50% = +0.0342", "+0.0342", f4(A["E5"]))
check("median D = +0.0356", "+0.0356", f4(A["med"]))
sr = T([c for c in M if c["target"] in ("SAU", "RUS")])
check("SAU+RUS positive 108/108", (108, 108), (sr["pos"], sr["n"]))
for t_ in ("SAU", "RUS"):
    for gname in ("year", "data", "strength", "where"):
        for v in {c[gname] for c in M}:
            rr = [c for c in M if c["target"] == t_ and c[gname] == v]
            if not all(c["s"] == 1 for c in rr):
                check(f"{t_} positive in every {gname}", True, False)
U = [c for c in M if c["target"] == "USA"]
u18 = T([c for c in U if c["year"] == 2018])
check("USA 2018 pos/zero/neg 0/12/6 of 18", (0, 12, 6, 18), (u18["pos"], u18["zero"], u18["neg"], u18["n"]))
check("USA 2018: every |D| small (< 0.003)", True, all(abs(c["D"]) < 0.003 for c in U if c["year"] == 2018))
u3 = T([c for c in U if c["strength"] == 3])
check("USA strength 3: 6/18 pos, 10 neg", (6, 10, 18), (u3["pos"], u3["neg"], u3["n"]))
check("10 of 12 main negatives are USA strength 3", (10, 12), (u3["neg"], A["neg"]))
for w, k in (("saudi", 8), ("middle_east", 8), ("even", 12)):
    tt = T([c for c in U if c["where"] == w])
    check(f"USA spare {w}: {k}/18 positive", (k, 18), (tt["pos"], tt["n"]))
s3 = T([c for c in M if c["strength"] == 3])
check("strength 3 overall 42/54 = 77.8%", (42, 54, "77.8"), (s3["pos"], s3["n"], f"{100*s3['pos']/s3['n']:.1f}"))
y18 = T([c for c in M if c["year"] == 2018])
check("2018 overall 36/54 = 66.7%", (36, 54, "66.7"), (y18["pos"], y18["n"], f"{100*y18['pos']/y18['n']:.1f}"))
check("2018 is the weakest year", 2018, min((2018, 2020, 2022), key=lambda yy: T([c for c in M if c["year"] == yy])["pos"]))
check("all non-positive 2018 cases are USA", {"USA"}, {c["target"] for c in M if c["year"] == 2018 and c["s"] != 1})
for d_ in ("reported", "corrected"):
    tt = T([c for c in M if c["data"] == d_])
    check(f"data {d_}: 68/81 positive", (68, 81), (tt["pos"], tt["n"]))
check("main mean coverage 1.87 / 0.37", ("1.87", "0.37"), (f"{A['c1']:.2f}", f"{A['c5']:.2f}"))
tu, tr = T(U), T([c for c in M if c["target"] == "RUS"])
check("USA coverage 1.97/0.39; RUS 2.20/0.44", ("1.97", "0.39", "2.20", "0.44"),
      (f"{tu['c1']:.2f}", f"{tu['c5']:.2f}", f"{tr['c1']:.2f}", f"{tr['c5']:.2f}"))
B = T(ME)
check("MEAST 54/54 positive", (54, 54), (B["pos"], B["n"]))
check("MEAST min D +0.0052, median +0.0454", ("+0.0052", "+0.0454"), (f4(B["mn"]), f4(B["med"])))
check("MEAST coverage 1.00 / 0.20", ("1.00", "0.20"), (f"{B['c1']:.2f}", f"{B['c5']:.2f}"))
check("MEAST verdict by same rule = supported", True,
      B["pos"] / B["n"] >= 0.8 and all(T([c for c in ME if c[gg] == v])["pos"] > T([c for c in ME if c[gg] == v])["n"] / 2
                                       for gg in ("strength", "where", "year", "data") for v in {c[gg] for c in ME}))

# Every count stated in the text must appear in main.tex (guards against a stale paper)
for s in ["136 of 162", "84.0\\%", "28 of 54", "108 of their comparisons", "none of 18", "54 of 54", "15 of 104",
          "5 of them from positive to negative", "positive in 136 (84.0\\%), ``no difference'' in 14 and negative in 12",
          "$E = +0.0007$", "$E = +0.0342$", "median $D$ was $+0.0356$", "required 130 positive", "0 of 18 positive (12 no difference, 6 negative)",
          "6 of 18 positive, 10 negative", "Ten of the 12", "8 of 18 positive in each, against 12 of 18", "42 of 54 positive (77.8\\%)",
          "36 of 54 positive (66.7\\%)", "68 of 81", "1.87 times", "0.37 times", "1.97 and 0.39 against 2.20 and 0.44",
          "$+0.0052$ and the median $+0.0454$", "1.00 at a 10\\% loss and 0.20", "positive in 7 of the 8", "($D=-0.0007$)",
          "15 changed sign", "seven of the 15", "(6, including", "from $+0.0355$ to $-0.0181$", "9 of the 13"]:
    check(f"text contains '{s}'", True, intex(s))

# ---------------------------------------------------------------- table checks: regenerate every row and compare
def rowstr(label, t):
    return (f"{label} & {t['n']} & {t['pos']} & {t['zero']} & {t['neg']} & {100*t['pos']/t['n']:.1f}\\% & "
            f"${f4(t['med'])}$ & ${f4(t['mn'])}$ & ${f4(t['mx'])}$ & {t['c1']:.2f} & {t['c5']:.2f} \\\\")


for rows, fname in ((M, "main_breakdown.tex"), (ME, "meast_breakdown.tex")):
    exp = [rowstr("All", T(rows))]
    for gname in ("target", "strength", "where", "year", "data"):
        vals = sorted({c[gname] for c in rows}, key=str)
        if len(vals) < 2:
            continue
        for v in vals:
            exp.append(rowstr(str(v).replace("_", "\\_"), T([c for c in rows if c[gname] == v])))
    lines = [l.strip() for l in tabs[fname].splitlines()]
    for e in exp:
        check(f"{fname} row: {e.split(' &')[0]}", True, e in lines)
    got = [l for l in lines if re.match(r"^[\w\\]+ & \d+ & ", l)]
    check(f"{fname}: number of data rows", len(exp), len(got))

usa_lines = [l.strip() for l in tabs["usa.tex"].splitlines()]
for yr in (2018, 2020, 2022, None):
    cells = []
    for gname, v in (("strength", 3), ("strength", 30), ("strength", 300), ("where", "even"), ("where", "saudi"), ("where", "middle_east")):
        tt = T([c for c in U if c[gname] == v and (yr is None or c["year"] == yr)])
        if yr is not None:
            assert tt["n"] == 6
        cells.append(f"{tt['pos']}/{tt['zero']}/{tt['neg']}")
    e = f"{yr if yr else 'All years'} & " + " & ".join(cells) + " \\\\"
    check(f"usa.tex row {yr or 'All years'}", True, e in usa_lines)

# ---------------------------------------------------------------- side test
# The side test's centre must equal the main plan's fixed settings except the stated ones
for k, v in splan["fixed"].items():
    if k in plan["fixed"]:
        check(f"side-test fixed {k} equals main fixed", plan["fixed"][k], v)
check("side-test centre data/strength/placement = corrected/30/saudi", ("corrected", 30, "saudi"),
      (splan["fixed"]["data"], splan["fixed"]["sellerStrength"], splan["fixed"]["spareWhere"]))
centre = {(c["year"], c["target"]): c["D"] for c in comps if c["data"] == "corrected" and c["strength"] == 30 and c["where"] == "saudi" and c["year"] in (2018, 2022)}
S = {}
for r in sens:
    v = r["varied"]
    # every non-varied setting must sit at the fixed value
    for k in splan["vary"]:
        if k != v and float(r[k]) != float(splan["fixed"][k]):
            check(f"side-test row has only '{v}' changed (found {k}={r[k]})", True, False)
    S[(v, float(r[v]), int(r["year"]), r["target"], float(r["severity"]), float(r["switching"]))] = float(r["passedOnPerLostBarrel"])
cells = [(2018, "SAU"), (2018, "RUS"), (2018, "USA"), (2018, "MEAST"), (2022, "SAU"), (2022, "RUS"), (2022, "USA"), (2022, "MEAST")]
check("unchanged: positive in 7 of 8", 7, sum(sgn(centre[c]) == 1 for c in cells))
check("unchanged USA 2018 D = -0.0007 (no difference)", ("-0.0007", 0), (f4(centre[(2018, "USA")]), sgn(centre[(2018, "USA")])))
changes, flips, per_var, usa18 = [], [], {}, 0
sens_lines = [l.strip() for l in tabs["sensitivity.tex"].splitlines()]
SYM = {1: "+", 0: "0", -1: "$-$"}


def cellstr(d, ch):
    s = f"{d:+.4f}".replace("-", "$-$") + f" ({SYM[sgn(d)]})"
    return f"\\textbf{{{s}}}" if ch else s


check("sensitivity.tex unchanged row", True,
      ("unchanged & " + " & ".join(cellstr(centre[c], False) for c in cells) + " & 0 \\\\") in sens_lines)
for name, vals in splan["vary"].items():
    for val in vals:
        n, row = 0, []
        for (yr, t) in cells:
            gg = lambda sv, sw: S[(name, float(val), yr, t, sv, sw)]
            d = (gg(0.5, 0.8) - gg(0.5, 0.2)) - (gg(0.1, 0.8) - gg(0.1, 0.2))
            ch = sgn(d) != sgn(centre[(yr, t)])
            row.append(cellstr(d, ch))
            if min(abs(d - TOL), abs(d + TOL)) <= 2e-6:
                check(f"side-test D {name}={val} {t} {yr} not within rounding of threshold", True, False)
            if ch:
                n += 1
                changes.append((name, val, yr, t, centre[(yr, t)], d))
                if (yr, t) == (2018, "USA"):
                    usa18 += 1
                if sgn(d) * sgn(centre[(yr, t)]) == -1:
                    flips.append((name, val, t, yr, sgn(centre[(yr, t)]), sgn(d)))
        per_var[(name, val)] = n
        e = f"\\texttt{{{name}}} = {float(val):g} & " + " & ".join(row) + f" & {n} \\\\"
        check(f"sensitivity.tex row {name}={val}", True, e in sens_lines)
check("side test: 104 comparisons", 104, 13 * len(cells))
check("side test: 15 sign changes", 15, len(changes))
check("side test: 5 positive->negative flips (no negative->positive)", (5, 0),
      (sum(f[4] == 1 for f in flips), sum(f[4] == -1 for f in flips)))
check("side test flips list", sorted([("spareShare", 0.01, "SAU", 2022), ("spareShare", 0.05, "RUS", 2018), ("spareShare", 0.05, "RUS", 2022),
                                      ("homePriority", 0, "USA", 2022), ("returnRate", 0.1, "SAU", 2022)]),
      sorted((f[0], f[1], f[2], f[3]) for f in flips))
check("side test: 10 changes into/out of band", 10, len(changes) - len(flips))
check("side test: 7 of 15 in USA 2018", 7, usa18)
ss = sum(v for (k, _), v in per_var.items() if k == "spareShare")
check("spareShare caused 6 changes, the most of any assumption", (6, True),
      (ss, all(sum(v for (k, _), v in per_var.items() if k == kk) <= ss for kk in splan["vary"])))
largest = max((c for c in changes if sgn(c[4]) * sgn(c[5]) == -1), key=lambda c: c[4] - c[5])
check("largest flip RUS 2018 spareShare 0.05, +0.0355 -> -0.0181", ("spareShare", 0.05, 2018, "RUS", "+0.0355", "-0.0181"),
      (largest[0], largest[1], largest[2], largest[3], f4(largest[4]), f4(largest[5])))
check("no-change assumptions = homePriority 1, returnRate 0.6, routeGrowth 2, 5",
      sorted([("homePriority", 1), ("returnRate", 0.6), ("routeGrowth", 2), ("routeGrowth", 5)]),
      sorted(k for k, v in per_var.items() if v == 0))
check("9 of 13 assumptions change a sign", 9, sum(v > 0 for v in per_var.values()))

# ---------------------------------------------------------------- manifests, hashes, commit, fingerprint, years
check("main_v4.csv sha256 = manifest", man["results_sha256"], sha_file(os.path.join(OUT, "main_v4.csv")))
check("sensitivity_v4.csv sha256 = manifest", sman["results_sha256"], sha_file(os.path.join(OUT, "sensitivity_v4.csv")))
for h in (man["results_sha256"], sman["results_sha256"], man["git_commit"]):
    check(f"paper states {h[:12]}...", True, h in tex)
check("both manifests same commit", man["git_commit"], sman["git_commit"])
check("commit short hash 31a4f61 in text", True, man["git_commit"].startswith("31a4f61") and "31a4f61" in tex)
check("node version", "v22.23.5", man["node_version"])
check("main uncommitted_changes true, side false (as paper says)", (True, False), (man["uncommitted_changes"], sman["uncommitted_changes"]))
check("plan files unchanged since run (plan in manifest == plan file)", True, man["plan"] == plan and sman["plan"] == splan)
graph = json.load(open(os.path.join(ROOT, "lab", "graph", "graph.json")))
fps = {}
for nd in graph["nodes"]:
    if nd.get("id") in ("result:agentcountry:main_v4", "result:agentcountry:sensitivity_v4"):
        fp = hashlib.sha256(json.dumps(nd["code_files"], separators=(",", ":")).encode()).hexdigest()
        fps[nd["id"]] = (nd["code_fingerprint"], fp, nd["csv_sha256"])
for k, (stored, recomputed, csvsha) in fps.items():
    check(f"{k}: stored fingerprint = sha256(code_files)", stored, recomputed)
    check(f"{k}: fingerprint stated in paper", True, stored in tex)
check("graph code_files match manifest code (minus experiment.js)", True,
      all(fps and man["code"][f] == h for nd in graph["nodes"] if nd.get("id") == "result:agentcountry:main_v4" for f, h in nd["code_files"].items()))
check("years in grid 2018/2020/2022", [2018, 2020, 2022], g["year"])
check("side-test years 2018/2022", [2018, 2022], sg["year"])
excl = {y: sorted(v) for y, v in man["excluded_from_place_conclusions"].items()}
check("excluded places per year (manifest)", {"2018": sorted(["TUR", "TWN", "CAN"]), "2020": sorted(["TUR", "TWN", "CARIB"]),
                                              "2022": sorted(["TUR", "TWN", "ZAF", "OCEANIA", "WAFR", "CARIB"])}, excl)
check("excludedPlaces column matches manifest", True,
      all(sorted(r["excludedPlaces"].split("+")) == excl[r["year"]] for r in main))
check("MEAST target grade 'unchecked' in every run", {"unchecked"}, {r["targetGrade"] for r in main if r["target"] == "MEAST"})
fx = plan["fixed"]
check("fixed settings stated (dur 6, repair 4, hp 0.5, rr 0.3, steps 30, spare 3%, residual 10%, targetSpare 0, stocks 0)",
      (6, 4, 0.5, 0.3, 30, 0.03, 0.1, 0, 0, "choice"),
      (fx["duration"], fx["repair"], fx["homePriority"], fx["returnRate"], fx["steps"], fx["spareShare"], fx["spareResidual"],
       fx["targetSpare"], fx["stockDays"], fx["sellerRule"]))
check("grid strengths 3/30/300, loss 10/50, switching 20/80", ([3, 30, 300], [0.1, 0.5], [0.2, 0.8]),
      (g["sellerStrength"], g["severity"], g["switching"]))
check("side-test vary values as listed in paper", {"targetSpare": [1], "stockDays": [10], "spareShare": [0.01, 0.05], "spareResidual": [0, 0.2],
                                                    "homePriority": [0, 1], "returnRate": [0.1, 0.6], "duration": [12], "routeGrowth": [2, 5]},
      splan["vary"])
net = open(os.path.join(P, "simulation", "js", "oil-network.js")).read()
check("ROUTE_GROWTH = 3 and SAUDI_SHARE = 0.7 in oil-network.js", True,
      "const ROUTE_GROWTH = 3;" in net and "SAUDI_SHARE = 0.7" in net)

# ---------------------------------------------------------------- verbatim quotes
def norm(s):
    s = s.replace("``", '"').replace("''", '"').replace("\\%", "%").replace("\\_", "_").replace("~", " ")
    return re.sub(r"\s+", " ", s).strip()


nt = norm(tex)
check("hypothesis quoted verbatim", True, f'"{plan["hypothesis"]}"' in nt)
for i, rule in enumerate(plan["analysis"], 1):
    check(f"analysis rule {i} quoted verbatim", True, f'"{rule}"' in nt)
check("side-test hypothesis quoted verbatim", True, f'"{splan["hypothesis"]}"' in nt)
check("side-test rule quoted verbatim", True, f'"{splan["analysis"][0]}"' in nt)
check("label in plan hypothesis_status", True, "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run." in plan["hypothesis_status"])

# ---------------------------------------------------------------- disclosure requirements
# IEEE layout (2026-12-21): the author line is split into an IEEE author block (name, then affiliation).
check("author line exactly 'Pranav Atreya, Atreya Labs'", True, "\\author{\\IEEEauthorblockN{Pranav Atreya}\n\\IEEEauthorblockA{Atreya Labs" in tex)
check("states hypothesis drafted by AI (Claude) and approved for overnight run", True,
      intex("The hypothesis was drafted by AI (Claude) and approved by Pranav Atreya for an overnight run."))
check("states model is an unvalidated prototype", True, intex("Unvalidated prototype") or intex("unvalidated prototype"))
check("states no real-world finding", True, intex("Nothing here is a real-world finding"))
check("has AI-use statement section", True, "\\section*{AI-use statement}" in tex)

# ---------------------------------------------------------------- figures are the real files
for f in ("D_by_target_and_strength.png", "E_vs_severity.png", "sensitivity_signs.png"):
    a = os.path.join(PAPER, "figures", f)
    b = os.path.join(P, "results", "agentcountry-v4", "figures", f)
    check(f"figure {f} identical to results folder", sha_file(b), sha_file(a) if os.path.exists(a) else None)
    check(f"figure {f} used in main.tex", True, f"figures/{f}" in tex)

# ---------------------------------------------------------------- extra: summary.json agrees (not used for values)
SJ = json.load(open(os.path.join(P, "results", "agentcountry-v4", "summary.json")))
m = SJ["main_test"]["overall"]
check("summary.json overall counts agree", (162, 136, 14, 12), (m["n"], m["positive"], m["no_difference"], m["negative"]))

# ---------------------------------------------------------------- report
fails = [r for r in results if not r[0]]
for ok, label, e, gotv in results:
    print(("PASS " if ok else "FAIL ") + label + ("" if ok else f"   paper/expected={e!r} computed={gotv!r}"))
print(f"\n{len(results)} checks, {len(fails)} failed")
sys.exit(1 if fails else 0)
