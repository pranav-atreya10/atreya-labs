"""
Makes the paper's tables (tables/*.tex) and copies the figures, reading only the real output files of
research/questions/01-stockpile-shuffle (analysis/groups.csv, analysis/summary.json, output/main.csv,
output/main.manifest.json, output/smoke.csv, main.json, figures/*.png). No result number is typed by hand.
Row files end with \\bottomrule (booktabs fails if \\bottomrule follows \\input).
Run from anywhere:  python3 papers/01-stockpile-shuffle/make_figures.py
"""
import csv, json, os, shutil, statistics

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
Q = os.path.join(ROOT, "research", "questions", "01-stockpile-shuffle")
T = os.path.join(HERE, "tables")
os.makedirs(T, exist_ok=True)
os.makedirs(os.path.join(HERE, "figures"), exist_ok=True)
for f in ("change_by_group.png", "cut_vs_released.png"):
    shutil.copy(os.path.join(Q, "figures", f), os.path.join(HERE, "figures", f))

groups = list(csv.DictReader(open(os.path.join(Q, "analysis", "groups.csv"))))
S = json.load(open(os.path.join(Q, "analysis", "summary.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
manifest = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
plan = json.load(open(os.path.join(Q, "main.json")))
members = json.load(open(os.path.join(Q, "data", "iea-members.json")))
assert len(rows) == manifest["runs"] and len(groups) == S["groups"]
assert plan["hypothesis"] == manifest["plan"]["hypothesis"]

def f0(x): return f"{float(x):.0f}"
def f2(x): return f"{float(x):.2f}"
def pct(x): return f"{100 * float(x):.0f}"
def yn(b): return "yes" if b in (True, "True") else "no"
G = len(groups)

# ---------- numbers.tex ----------
nums = {}
nums["nRuns"] = str(manifest["runs"])
nums["nGroups"] = str(G)
for t in ("test1", "test2", "test3"):
    k = t[-1]
    nums["testHolds" + "ABC"[int(k) - 1]] = str(sum(g[t] == "True" for g in groups))
    nums["testPct" + "ABC"[int(k) - 1]] = pct(S["overall"][t])
    nums["testMinLevel" + "ABC"[int(k) - 1]] = pct(min(v for lev in S["by_level"][t].values() for v in lev.values()))
nums["verdict"] = S["verdict"]
nums["effMed"] = f2(S["efficiency_median"])
nums["effMin"] = f2(S["efficiency_min"])
nums["effMax"] = f2(S["efficiency_max"])
nums["nIEAworse"] = str(S["groups_where_IEA_worse"])
nums["nNonIEAworse"] = str(S["groups_where_nonIEA_worse"])
nums["nSanityProblems"] = str(len(S["sanity_problems"]))
rel = [float(g["released"]) for g in groups]
nums["relMin"], nums["relMax"] = f0(min(rel)), f0(max(rel))
st = [float(r["stockIEA0"]) for r in rows]
nums["stockMin"], nums["stockMax"] = f0(min(st)), f0(max(st))
cut = [float(g["cut"]) for g in groups]
nums["cutMin"], nums["cutMax"], nums["cutMed"] = f0(min(cut)), f0(max(cut)), f0(statistics.median(cut))
sh = [float(g["nonIEAshareOfCut"]) for g in groups]
nums["shareMin"], nums["shareMax"] = pct(min(sh)), pct(max(sh))
nums["shareMedLo"] = pct(min(v["medianNonIEAshareOfCut"] for v in S["by_allocation"].values()))
nums["shareMedHi"] = pct(max(v["medianNonIEAshareOfCut"] for v in S["by_allocation"].values()))
gulf = [float(g["gulf0"]) for g in groups] + [float(g["gulf1"]) for g in groups]
nums["gulfMax"] = f0(max(gulf))
T0 = [float(g["T0"]) for g in groups]
nums["Tzmin"], nums["Tzmax"] = f0(min(T0)), f0(max(T0))
# the disagreeing groups
fails = [g for g in groups if g["test3"] != "True"]
nums["nFail"] = str(len(fails))
assert all(g["allocation"] == "needFirst" and g["year"] == "2018" for g in fails)
worse = [g for g in groups if float(g["dI"]) > 1]
assert len(worse) == S["groups_where_IEA_worse"]
assert all(g["allocation"] == "needFirst" and g["year"] == "2018" and g["closeMonths"] == "12" for g in worse)
w = sorted(worse, key=lambda g: g["data"])  # corrected, reported
nums["worseCutA"], nums["worseCutB"] = f0(w[0]["cut"]), f0(w[1]["cut"])
nums["worseRelA"], nums["worseRelB"] = f0(w[0]["released"]), f0(w[1]["released"])
nums["worseDIA"], nums["worseDIB"] = f0(w[0]["dI"]), f0(w[1]["dI"])
nums["worseDNA"], nums["worseDNB"] = f0(w[0]["dN"]), f0(w[1]["dN"])
nums["worseEffA"], nums["worseEffB"] = f2(w[0]["efficiency"]), f2(w[1]["efficiency"])
three = [g for g in fails if g["closeMonths"] == "3"]
nums["threeEffs"] = " and ".join(sorted({f2(g["efficiency"]) for g in three}))
# smoke run, as seen by the AI before the hypothesis
smoke = list(csv.DictReader(open(os.path.join(Q, "output", "smoke.csv"))))
nums["nSmoke"] = str(len(smoke))
# IEA mapping
nums["nMembers"] = str(len(members["members"]))
nums["nIEAnodes"] = str(len(members["iea_nodes"]))
nums["ieaNodes"] = ", ".join(members["iea_nodes"])
# manifest
nums["gitCommit"] = manifest["git_commit"]
nums["nodeVersion"] = manifest["node_version"]
nums["resultsSha"] = manifest["results_sha256"]
code = manifest["code"]
for macro, path in [("shaModel", "projects/agentcountry/simulation/js/model.js"),
                    ("shaMetrics", "projects/agentcountry/simulation/js/metrics.js"),
                    ("shaExperiment", "projects/agentcountry/simulation/tools/experiment.js"),
                    ("shaOilData", "projects/agentcountry/simulation/js/oil-data-v4.js"),
                    ("shaNetwork", "projects/agentcountry/simulation/js/oil-network.js"),
                    ("shaRouteTags", "projects/agentcountry/simulation/js/route-tags.js"),
                    ("shaMembers", "research/questions/01-stockpile-shuffle/data/iea-members.json"),
                    ("shaScenario", "research/questions/01-stockpile-shuffle/scenario.js"),
                    ("shaAdapter", "lab/adapters/agentcountry.js")]:
    nums[macro] = code[path]
excl = manifest["excluded_from_place_conclusions"]
for y, m in (("2018", "exclA"), ("2020", "exclB"), ("2022", "exclC")):
    nums[m] = ", ".join(sorted(excl[y]))
with open(os.path.join(T, "numbers.tex"), "w") as fh:
    for k, v in nums.items():
        fh.write("\\newcommand{\\%s}{%s}\n" % (k, v))

# ---------- verdict table ----------
NAMES = {"data": "data", "year": "year", "allocation": "allocation", "closeMonths": "closure months"}
lines = []
for t, name in (("test1", "1. Total shortage lower with the release"), ("test2", "2. Non-IEA shortage not higher"),
                ("test3", r"3. Cut $\geq$ 25\% of released stock")):
    held = sum(g[t] == "True" for g in groups)
    lv = S["by_level"][t]
    low = min(v for d in lv.values() for v in d.values())
    tied = [f"{NAMES[l]} {k}" for l, d in lv.items() for k, v in d.items() if abs(v - low) < 1e-12]  # every level at the minimum
    lowtxt = pct(low) + r"\%" + ("" if low == 1 else f" ({'; '.join(tied)})")
    lines.append(f"{name} & {held} of {G} ({pct(S['overall'][t])}\\%) & {lowtxt} \\\\")
lines.append(r"\midrule")
lines.append(f"\\multicolumn{{2}}{{l}}{{Every level above half: {yn(S['every_level_above_half'])}. Verdict by the pre-registered rules}} & \\textbf{{{S['verdict']}}} \\\\")
open(os.path.join(T, "verdict_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- test 3 by level ----------
lines = []
for l, d in S["by_level"]["test3"].items():
    for k in sorted(d, key=lambda x: (len(x), x)):
        lines.append(f"{NAMES[l]} & {k} & {pct(S['by_level']['test1'][l][k])} & {pct(S['by_level']['test2'][l][k])} & {pct(d[k])} \\\\")
open(os.path.join(T, "levels_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- by allocation ----------
lines = []
for a in ("proRata", "history", "needFirst"):
    x = S["by_allocation"][a]
    t3 = sum(g["test3"] == "True" for g in groups if g["allocation"] == a)
    lines.append(f"\\texttt{{{a}}} & {x['groups']} & {f0(x['medianCut'])} & {f0(x['medianDI'])} & {f0(x['medianDN'])} & {f2(x['medianNonIEAshareOfCut'])} & {f2(x['medianEfficiency'])} & {t3}/{x['groups']} \\\\")
open(os.path.join(T, "alloc_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- every group ----------
lines = []
for g in sorted(groups, key=lambda g: (g["data"], int(g["year"]), ["proRata", "history", "needFirst"].index(g["allocation"]), int(g["closeMonths"]))):
    mark = (lambda s: r"\textbf{" + s + "}") if g["test3"] != "True" else (lambda s: s)
    lines.append(" & ".join([g["data"], g["year"], g["allocation"], g["closeMonths"], f0(g["T0"]), f0(g["T1"]), f0(g["released"]),
                             f0(g["cut"]), f0(g["dI"]), f0(g["dN"]), mark(f2(g["efficiency"])), f2(g["nonIEAshareOfCut"]),
                             yn(g["test1"]), yn(g["test2"]), mark(yn(g["test3"]))]) + r" \\")
open(os.path.join(T, "groups_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- hypothesis and analysis rules verbatim ----------
def tex_escape(s):
    for a, b in (("\\", r"\textbackslash{}"), ("&", r"\&"), ("%", r"\%"), ("$", r"\$"), ("#", r"\#"), ("_", r"\_"),
                 ("{", r"\{"), ("}", r"\}"), ("<=", r"$\leq$"), ("<", r"$<$"), (">=", r"$\geq$"), (">", r"$>$")):
        s = s.replace(a, b)
    return s
open(os.path.join(T, "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(T, "analysis_rules.tex"), "w").write("\n".join(r"\item " + tex_escape(a) for a in plan["analysis"]) + "\n")
print("wrote", sorted(os.listdir(T)))
print(json.dumps({k: v for k, v in nums.items() if not k.startswith("sha")}, indent=0))
