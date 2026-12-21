#!/usr/bin/env python3
"""Independent number check for papers/01-stockpile-shuffle.

Recomputes every number in main.tex and tables/*.tex from the raw run output only:
  research/questions/01-stockpile-shuffle/output/main.csv
  research/questions/01-stockpile-shuffle/output/main.manifest.json
  research/questions/01-stockpile-shuffle/main.json (analysis rules, hypothesis)
plus, for the smoke-run numbers quoted from the plan, output/smoke.csv, and for the
fingerprints the files as committed at the manifest's git commit (git show).
It does NOT read analysis/summary.json, analysis/groups.csv, analysis/analyze.py or
make_figures.py.

Run from the repository root: python3 papers/01-stockpile-shuffle/check_numbers.py
"""
import csv, hashlib, json, re, statistics, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
Q = ROOT / "research/questions/01-stockpile-shuffle"
P = ROOT / "papers/01-stockpile-shuffle"
CSV = Q / "output/main.csv"
MAN = json.loads((Q / "output/main.manifest.json").read_text())
PLAN = json.loads((Q / "main.json").read_text())

problems = []
def check(label, ok, detail=""):
    print(("OK   " if ok else "FAIL ") + label + (f"  [{detail}]" if detail else ""))
    if not ok:
        problems.append(label)

# ---------- paper macros and tables ----------
macros = dict(re.findall(r"\\newcommand\{\\(\w+)\}\{([^}]*)\}", (P / "tables/numbers.tex").read_text()))
def M(name):
    return macros[name]

# ---------- provenance ----------
sha = hashlib.sha256(CSV.read_bytes()).hexdigest()
check("CSV sha256 = manifest", sha == MAN["results_sha256"], sha)
check("CSV sha256 = paper", sha == M("resultsSha"))
check("git commit in paper = manifest", M("gitCommit") == MAN["git_commit"])
check("Node version in paper = manifest", M("nodeVersion") == MAN["node_version"])
check("manifest: no uncommitted changes", MAN["uncommitted_changes"] is False)
paper_sha = {"shaModel": "projects/agentcountry/simulation/js/model.js",
             "shaMetrics": "projects/agentcountry/simulation/js/metrics.js",
             "shaExperiment": "projects/agentcountry/simulation/tools/experiment.js",
             "shaOilData": "projects/agentcountry/simulation/js/oil-data-v4.js",
             "shaNetwork": "projects/agentcountry/simulation/js/oil-network.js",
             "shaRouteTags": "projects/agentcountry/simulation/js/route-tags.js",
             "shaMembers": "research/questions/01-stockpile-shuffle/data/iea-members.json",
             "shaScenario": "research/questions/01-stockpile-shuffle/scenario.js",
             "shaAdapter": "lab/adapters/agentcountry.js"}
for mac, path in paper_sha.items():
    check(f"fingerprint {path}: paper = manifest", M(mac) == MAN["code"][path])
for path, h in MAN["code"].items():
    blob = subprocess.run(["git", "-C", str(ROOT), "show", f"{MAN['git_commit']}:{path}"],
                          capture_output=True).stdout
    check(f"fingerprint {path}: manifest = file at {MAN['git_commit'][:7]}",
          hashlib.sha256(blob).hexdigest() == h)
    now = (ROOT / path).read_bytes()
    check(f"fingerprint {path}: file unchanged in worktree", hashlib.sha256(now).hexdigest() == h)
check("manifest plan = main.json", MAN["plan"] == PLAN)

def git(*a):
    return subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True).stdout.strip()
plan_commits = git("log", "--format=%h", "--", "research/questions/01-stockpile-shuffle/main.json").split()
check("main.json committed only in adb4a15", plan_commits == ["adb4a15"], str(plan_commits))
check("adb4a15 is an ancestor of results commit 3940547",
      subprocess.run(["git", "-C", str(ROOT), "merge-base", "--is-ancestor", "adb4a15", "3940547"]).returncode == 0)
csv_commits = git("log", "--format=%h", "--", "research/questions/01-stockpile-shuffle/output/main.csv").split()
check("main.csv first committed in 3940547", csv_commits[-1:] == ["3940547"], str(csv_commits))
check("main.json unchanged since adb4a15", git("diff", "adb4a15", "HEAD", "--",
      "research/questions/01-stockpile-shuffle/main.json") == "")

# ---------- hypothesis and analysis rules verbatim ----------
def untex(s):
    s = s.replace("\\%", "%").replace("$<$", "<").replace("$\\leq$", "<=").replace("$\\geq$", ">=").replace("\\item ", "")
    return re.sub(r"\s+", " ", s).strip()
check("hypothesis quote = main.json word for word",
      untex((P / "tables/hypothesis.tex").read_text()) == PLAN["hypothesis"])
rules = [untex(l) for l in (P / "tables/analysis_rules.tex").read_text().splitlines() if l.strip()]
check("analysis rules = main.json word for word", rules == PLAN["analysis"])

# ---------- load runs ----------
rows = list(csv.DictReader(CSV.open()))
check("108 runs", len(rows) == 108 == MAN["runs"] == int(M("nRuns")))
f = lambda r, k: float(r[k])
for r in rows:
    r["I"], r["N"], r["R"] = f(r, "lostIEA"), f(r, "lostNonIEA"), f(r, "releasedIEA")
    r["T"] = r["I"] + r["N"]

# sanity checks
san = 0
for r in rows:
    if r["releaseCase"] == "none" and r["R"] != 0: san += 1
    if abs(r["T"] - f(r, "lostByOthersChecked")) > 1e-3: san += 1
check("sanity problems = 0 (paper)", san == int(M("nSanityProblems")), str(san))
gulf = max(f(r, "lostGulf") for r in rows)
check("max lostGulf = paper", round(gulf) == int(M("gulfMax")), str(gulf))

# excluded places
excl = {}
for r in rows:
    excl.setdefault(r["year"], set()).add(r["excludedPlaces"])
for y, mac in (("2018", "exclA"), ("2020", "exclB"), ("2022", "exclC")):
    (val,) = excl[y]
    check(f"excluded {y}: CSV = manifest = paper",
          sorted(val.split("+")) == sorted(MAN["excluded_from_place_conclusions"][y]) ==
          sorted(M(mac).split(", ")), val)

# stocks
st = [f(r, "stockIEA0") for r in rows]
check("IEA full stock range", (round(min(st)), round(max(st))) == (int(M("stockMin")), int(M("stockMax"))),
      f"{min(st):.1f}-{max(st):.1f}")
st_by = {}
for r in rows: st_by.setdefault((r["data"], r["year"]), set()).add(round(f(r, "stockIEA0"), 3))
check("stockIEA0 constant within data/year (6 values)", all(len(v) == 1 for v in st_by.values()) and len(st_by) == 6)
relrows = [r["R"] for r in rows if r["releaseCase"] == "iea"]
check("released range", (round(min(relrows)), round(max(relrows))) == (int(M("relMin")), int(M("relMax"))),
      f"{min(relrows):.2f}-{max(relrows):.2f}")
T0s = [r["T"] for r in rows if r["releaseCase"] == "none"]
check("T0 range", (round(min(T0s)), round(max(T0s))) == (int(M("Tzmin")), int(M("Tzmax"))),
      f"{min(T0s):.2f}-{max(T0s):.2f}")

# ---------- groups ----------
G = {}
for r in rows:
    G.setdefault((r["data"], r["year"], r["allocation"], r["closeMonths"]), {})[r["releaseCase"]] = r
check("54 groups, each with none + iea", len(G) == 54 == int(M("nGroups")) and all(set(v) == {"none", "iea"} for v in G.values()))
groups = []
for k, v in G.items():
    a, b = v["none"], v["iea"]
    cut = a["T"] - b["T"]
    g = dict(data=k[0], year=k[1], allocation=k[2], closeMonths=k[3], T0=a["T"], T1=b["T"], R=b["R"], cut=cut,
             dI=b["I"] - a["I"], dN=b["N"] - a["N"], e=cut / b["R"], share=(a["N"] - b["N"]) / cut,
             t1=b["T"] < a["T"] - 1, t2=b["N"] <= a["N"] + 1, t3=cut / b["R"] >= 0.25)
    groups.append(g)
n = len(groups)
cnt = {t: sum(g[t] for g in groups) for t in ("t1", "t2", "t3")}
levels = {"data": ["reported", "corrected"], "year": ["2018", "2020", "2022"],
          "allocation": ["history", "proRata", "needFirst"], "closeMonths": ["3", "6", "12"]}
lvl = {}
for s, vals in levels.items():
    for v in vals:
        sub = [g for g in groups if g[s] == v]
        lvl[(s, v)] = {t: 100 * sum(g[t] for g in sub) / len(sub) for t in ("t1", "t2", "t3")}
minlvl = {t: min(x[t] for x in lvl.values()) for t in ("t1", "t2", "t3")}
allabove = all(x[t] > 50 for x in lvl.values() for t in ("t1", "t2", "t3"))
if all(cnt[t] >= 0.8 * n for t in cnt) and allabove:
    verdict = "supported"
elif cnt["t1"] <= 0.5 * n or cnt["t2"] <= 0.5 * n:
    verdict = "not supported"
else:
    verdict = "mixed"
print("counts", cnt, "min level", minlvl, "verdict", verdict)
check("verdict = paper", verdict == M("verdict"))
for t, A in (("t1", "A"), ("t2", "B"), ("t3", "C")):
    check(f"Test {A}: holds count", cnt[t] == int(M("testHolds" + A)))
    check(f"Test {A}: percent", round(100 * cnt[t] / n) == int(M("testPct" + A)))
    check(f"Test {A}: min level", round(minlvl[t]) == int(M("testMinLevel" + A)))
lv_lines = [l for l in (P / "tables/levels_rows.tex").read_text().splitlines() if "&" in l]
for l in lv_lines:
    parts = [p.strip(" \\") for p in l.split("&")]
    s = {"closure months": "closeMonths"}.get(parts[0], parts[0])
    exp = lvl[(s, parts[1])]
    check(f"levels row {parts[0]} {parts[1]}",
          [int(p) for p in parts[2:]] == [round(exp[t]) for t in ("t1", "t2", "t3")])
check("levels table has 11 rows", len(lv_lines) == 11)
# which level is lowest for test 3
lowest3 = [k for k, x in lvl.items() if round(x["t3"]) == round(minlvl["t3"])]
print("levels at the Test 3 minimum:", lowest3)

# verdict rows
vr = (P / "tables/verdict_rows.tex").read_text()
check("verdict row Test 1", f"{cnt['t1']} of 54 ({round(100*cnt['t1']/n)}\\%) & {round(minlvl['t1'])}\\%" in vr)
check("verdict row Test 2", f"{cnt['t2']} of 54 ({round(100*cnt['t2']/n)}\\%) & {round(minlvl['t2'])}\\%" in vr)
check("verdict row Test 3", f"{cnt['t3']} of 54 ({round(100*cnt['t3']/n)}\\%) & {round(minlvl['t3'])}\\%" in vr)
check("verdict row: every level above half", ("above half: yes" in vr) == allabove)

# summary numbers
e = [g["e"] for g in groups]; cuts = [g["cut"] for g in groups]; sh = [g["share"] for g in groups]
check("efficiency median/min/max",
      (f"{statistics.median(e):.2f}", f"{min(e):.2f}", f"{max(e):.2f}") == (M("effMed"), M("effMin"), M("effMax")),
      f"{statistics.median(e):.4f} {min(e):.4f} {max(e):.4f}")
check("cut min/max/median", (round(min(cuts)), round(max(cuts)), round(statistics.median(cuts))) ==
      (int(M("cutMin")), int(M("cutMax")), int(M("cutMed"))),
      f"{min(cuts):.2f} {max(cuts):.2f} {statistics.median(cuts):.2f}")
check("non-IEA share min/max", (round(100 * min(sh)), round(100 * max(sh))) == (int(M("shareMin")), int(M("shareMax"))),
      f"{100*min(sh):.1f} {100*max(sh):.1f}")
check("IEA worse groups", sum(g["dI"] > 0 for g in groups) == int(M("nIEAworse")))
check("non-IEA worse groups (dN > 0)", sum(g["dN"] > 0 for g in groups) == int(M("nNonIEAworse")))
check("Test 3 fails", n - cnt["t3"] == int(M("nFail")))
fails = [g for g in groups if not g["t3"]]
check("all Test 3 fails are needFirst 2018",
      all(g["allocation"] == "needFirst" and g["year"] == "2018" for g in fails))
check("all Test 3 fails are 3 or 12 months", sorted(g["closeMonths"] for g in fails) == ["12", "12", "3", "3"])
worse = sorted([g for g in groups if g["dI"] > 0], key=lambda g: g["data"])  # corrected, reported
check("IEA-worse groups = needFirst 2018 12-month (corrected, reported)",
      [(g["data"], g["year"], g["allocation"], g["closeMonths"]) for g in worse] ==
      [("corrected", "2018", "needFirst", "12"), ("reported", "2018", "needFirst", "12")])
for g, s in zip(worse, "AB"):
    check(f"worse group {g['data']}: cut, rel, dI, dN, eff",
          (round(g["cut"]), round(g["R"]), round(g["dI"]), round(g["dN"]), f"{g['e']:.2f}") ==
          (int(M("worseCut" + s)), int(M("worseRel" + s)), int(M("worseDI" + s)), int(M("worseDN" + s)), M("worseEff" + s)))
three = [g for g in fails if g["closeMonths"] == "3"]
check("3-month needFirst 2018 effs", all(f"{g['e']:.2f}" == M("threeEffs") for g in three),
      " ".join(f"{g['e']:.4f}" for g in three))
check("3-month fails 'just miss' (0.2 <= e < 0.25)", all(0.2 <= g["e"] < 0.25 for g in three))
# by allocation rule
byr = {}
for rule in ("proRata", "history", "needFirst"):
    sub = [g for g in groups if g["allocation"] == rule]
    byr[rule] = (len(sub), round(statistics.median([g["cut"] for g in sub])), round(statistics.median([g["dI"] for g in sub])),
                 round(statistics.median([g["dN"] for g in sub])), f"{statistics.median([g['share'] for g in sub]):.2f}",
                 f"{statistics.median([g['e'] for g in sub]):.2f}", f"{sum(g['t3'] for g in sub)}/{len(sub)}")
for l in (P / "tables/alloc_rows.tex").read_text().splitlines():
    if "&" not in l: continue
    parts = [p.strip().rstrip("\\").strip() for p in l.split("&")]
    rule = re.sub(r"\\texttt\{(\w+)\}", r"\1", parts[0])
    exp = byr[rule]
    got = (int(parts[1]), int(parts[2]), int(parts[3]), int(parts[4]), parts[5], parts[6], parts[7])
    check(f"alloc row {rule}", got == exp, f"exp {exp}")
meds = {r: statistics.median([g["share"] for g in groups if g["allocation"] == r]) for r in byr}
check("median non-IEA share by rule range", (round(100 * min(meds.values())), round(100 * max(meds.values()))) ==
      (int(M("shareMedLo")), int(M("shareMedHi"))), str({k: round(v, 4) for k, v in meds.items()}))
check("all rule-median shares > 0.5 ('most of the cut went to non-IEA')", all(v > 0.5 for v in meds.values()))
cm = {r: statistics.median([g["cut"] for g in groups if g["allocation"] == r]) for r in byr}
check("proRata largest median cut, needFirst smallest", max(cm, key=cm.get) == "proRata" and min(cm, key=cm.get) == "needFirst", str(cm))
check("'at best about half a barrel' (max e near 0.5)", 0.45 <= max(e) <= 0.55)
nmost = sum(g["share"] > 0.5 for g in groups)
check("abstract: most of the cut to non-IEA in 48 of 54 groups", nmost == 48 and "in 48 of the \\nGroups{} groups most of the cut" in (P / "main.tex").read_text(), str(nmost))
check("verdict row names every level at the Test 3 minimum (year 2018; allocation needFirst)",
      "78\\% (year 2018; allocation needFirst)" in vr and sorted(lowest3) == [("allocation", "needFirst"), ("year", "2018")])

# every-group table
order = {"data": ["corrected", "reported"], "allocation": ["proRata", "history", "needFirst"]}
groups_sorted = sorted(groups, key=lambda g: (order["data"].index(g["data"]), g["year"],
                       order["allocation"].index(g["allocation"]), int(g["closeMonths"])))
yn = lambda b: "yes" if b else "\\textbf{no}"
lines = [l for l in (P / "tables/groups_rows.tex").read_text().splitlines() if "&" in l]
check("groups table has 54 rows", len(lines) == 54)
for l, g in zip(lines, groups_sorted):
    effs = f"{g['e']:.2f}" if g["t3"] else f"\\textbf{{{g['e']:.2f}}}"
    exp = [g["data"], g["year"], g["allocation"], g["closeMonths"], str(round(g["T0"])), str(round(g["T1"])),
           str(round(g["R"])), str(round(g["cut"])), str(round(g["dI"])), str(round(g["dN"])), effs,
           f"{g['share']:.2f}", yn(g["t1"]), yn(g["t2"]), yn(g["t3"])]
    got = [p.strip().rstrip("\\").strip() for p in l.split("&")]
    check(f"group row {' '.join(exp[:4])}", got == exp, "" if got == exp else f"got {got} exp {exp}")

# ---------- smoke-run numbers quoted from the plan ----------
sm = list(csv.DictReader((Q / "output/smoke.csv").open()))
check("smoke run count = 4 = paper", len(sm) == 4 == int(M("nSmoke")))
for r in sm:
    r["T"] = f(r, "lostIEA") + f(r, "lostNonIEA")
smd = {(r["allocation"], r["releaseCase"]): r for r in sm}
for rule, t0, t1, n0, n1 in (("proRata", 2171, 1803, 1629, 1411), ("needFirst", 2185, 1839, 1285, 1051)):
    a, b = smd[(rule, "none")], smd[(rule, "iea")]
    check(f"smoke {rule}: T0, T1, N0, N1", (round(a["T"]), round(b["T"]), round(f(a, "lostNonIEA")), round(f(b, "lostNonIEA")))
          == (t0, t1, n0, n1), f"{a['T']:.1f} {b['T']:.1f} {f(a,'lostNonIEA'):.1f} {f(b,'lostNonIEA'):.1f}")
    print(f"     smoke {rule}: released {f(b,'releasedIEA'):.1f}, cut/released {(a['T']-b['T'])/f(b,'releasedIEA'):.3f}")

# ---------- IEA nodes ----------
mem = json.loads((Q / "data/iea-members.json").read_text())
check("32 members = paper", len(mem["members"]) == 32 == int(M("nMembers")))
check("IEA nodes = paper list", mem["iea_nodes"] == M("ieaNodes").split(", ") and len(mem["iea_nodes"]) == int(M("nIEAnodes")))

# ---------- text claims in main.tex ----------
tex = (P / "main.tex").read_text()
# IEEE layout (2026-12-21): the author line is an IEEE author block (name, then affiliation).
check("author line exact", "\\author{\\IEEEauthorblockN{Pranav Atreya}\n\\IEEEauthorblockA{Atreya Labs" in tex)
check("states AI drafted, Pranav approved", "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run." in tex)
check("states unvalidated prototype", "The model is an unvalidated prototype." in tex)
check("states not a real-world finding", "Nothing in this paper is a real-world finding." in tex)
check("AI-use statement present", "\\section*{AI-use statement}" in tex)
check("commit adb4a15 named", "adb4a15" in tex)

print()
print("PROBLEMS:", len(problems))
for p in problems:
    print("  -", p)
sys.exit(1 if problems else 0)
