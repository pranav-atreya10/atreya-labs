#!/usr/bin/env python3
"""
Independent number check for papers/06-double-squeeze (written by a separate checker, not the paper's author).

Recomputes every number in the paper from the raw run output only:
  research/questions/06-double-squeeze/output/main.csv   (576 runs)
  research/questions/06-double-squeeze/output/smoke.csv  (8-run software check)
  research/questions/06-double-squeeze/main.json         (hypothesis and analysis rules, for the verbatim check)
  research/questions/06-double-squeeze/output/main.manifest.json (hashes, commit, exclusions)
It does NOT read analysis/groups.csv, analysis/summary.json or make_figures.py.

It rebuilds every generated table row in the paper's own format and compares it with papers/06-double-squeeze/tables/*.tex,
and compares every macro in tables/numbers.tex with its own value. Prints OK / MISMATCH per item; exit code 1 if any mismatch.

Run from the repository root:  python3 papers/06-double-squeeze/check_numbers.py
"""
import csv, json, hashlib, statistics, sys, re, os
from collections import defaultdict

Q = "research/questions/06-double-squeeze"
P = "papers/06-double-squeeze"
problems = []


def check(name, ok, detail=""):
    print(("OK       " if ok else "MISMATCH ") + name + (f"  [{detail}]" if detail else ""))
    if not ok:
        problems.append(name)


rows = list(csv.DictReader(open(f"{Q}/output/main.csv")))
plan = json.load(open(f"{Q}/main.json"))
man = json.load(open(f"{Q}/output/main.manifest.json"))

# ---------------------------------------------------------------- run counts and the grid
g = plan["grid"]
expected_runs = 1
for v in g.values():
    expected_runs *= len(v)
check("run count 576 = grid size = manifest runs", len(rows) == expected_runs == man["runs"] == 576, f"{len(rows)}, {expected_runs}, {man['runs']}")
keys = ("pair", "data", "year", "switching", "closeSeverity", "closeDuration", "case")
combos = {tuple(r[k] for k in keys) for r in rows}
check("every grid combination appears exactly once", len(combos) == len(rows))

# ---------------------------------------------------------------- outcome S, groups, E, R (plan's analysis rules)
def S(r):  # rule 1: S = lost - lostByExcluded (million barrels, whole run)
    return float(r["lost"]) - float(r["lostByExcluded"])

GK = ("pair", "data", "year", "switching", "closeSeverity", "closeDuration")
groups = defaultdict(dict)
for r in rows:
    groups[tuple(r[k] for k in GK)][r["case"]] = r
check("144 groups (72 per pair), each with 4 cases", len(groups) == 144 and all(len(v) == 4 for v in groups.values()))

G = []
for k, c in groups.items():
    s0 = S(c["none"])
    eA, eB, eAB = S(c["A"]) - s0, S(c["B"]) - s0, S(c["AB"]) - s0
    den = eA + eB
    small = den < 1.0  # rule 3: 'too small'
    R = eAB / den if den > 0 else None
    cls = None if small else ("more" if R > 1.02 else "less" if R < 0.98 else "about")
    G.append(dict(zip(GK, k), Snone=s0, EA=eA, EB=eB, EAB=eAB, R=R, small=small, cls=cls, gap=eAB - eA - eB,
                  fsA=float(c["none"]["flowShareA"]), fsB=float(c["none"]["flowShareB"]), fsBoth=float(c["none"]["flowShareBoth"])))

MAIN, SEC = "hormuz+bab-el-mandeb", "malacca+suez"
main = [x for x in G if x["pair"] == MAIN]
sec = [x for x in G if x["pair"] == SEC]
mc = [x for x in main if not x["small"]]
sc = [x for x in sec if not x["small"]]


def med(v):
    return statistics.median(v) if v else None


def f3(x):
    return f"{x:.3f}"


# ---------------------------------------------------------------- verdict (rule 4)
n_more = sum(x["cls"] == "more" for x in mc)
share = n_more / len(mc)
level_ok = True
level_detail = []
for setting in ("data", "year", "switching", "closeSeverity", "closeDuration"):
    for lvl in sorted({x[setting] for x in main}):
        cnt = [x for x in mc if x[setting] == lvl]
        more = sum(x["cls"] == "more" for x in cnt)
        ok = len(cnt) > 0 and more > len(cnt) / 2
        level_ok &= ok
        level_detail.append(f"{setting}={lvl}:{more}/{len(cnt)}")
counted_share = len(mc) / len(main)
supported = share >= 0.80 and level_ok and counted_share >= 0.75
not_supported = share <= 0.50
verdict = "SUPPORTED" if supported else "NOT SUPPORTED" if not_supported else "MIXED"
print("level check:", "; ".join(level_detail))

# ---------------------------------------------------------------- numbers.tex macros
macros = dict(re.findall(r"\\newcommand\{\\(\w+)\}\{([^}]*)\}", open(f"{P}/tables/numbers.tex").read()))

half_main = [x for x in main if x["closeSeverity"] == "0.5"]
half_sec = [x for x in sec if x["closeSeverity"] == "0.5"]
mine = {
    "nRuns": str(len(rows)),
    "nGroups": str(len(main)),
    "mainCounted": str(len(mc)),
    "mainTooSmall": str(sum(x["small"] for x in main)),
    "mainMore": str(n_more),
    "mainAbout": str(sum(x["cls"] == "about" for x in mc)),
    "mainLess": str(sum(x["cls"] == "less" for x in mc)),
    "mainSharePct": str(round(100 * share)),
    "mainCountedPct": str(round(100 * counted_share)),
    "mainRmed": f3(med([x["R"] for x in mc])),
    "mainRmin": f3(min(x["R"] for x in mc)),
    "mainRmax": f3(max(x["R"] for x in mc)),
    "mainGapMed": str(round(med([x["gap"] for x in mc]))),
    "mainVerdict": verdict,
    "mainRmedSwLo": f3(med([x["R"] for x in mc if x["switching"] == "0.2"])),
    "mainRmedSwHi": f3(med([x["R"] for x in mc if x["switching"] == "0.8"])),
    "secCounted": str(len(sc)),
    "secMore": str(sum(x["cls"] == "more" for x in sc)),
    "secRmed": f3(med([x["R"] for x in sc])),
    "secRmin": f3(min(x["R"] for x in sc)),
    "secRmax": f3(max(x["R"] for x in sc)),
    "secRmedSwLo": f3(med([x["R"] for x in sc if x["switching"] == "0.2"])),
    "secRmedSwHi": f3(med([x["R"] for x in sc if x["switching"] == "0.8"])),
    "secRmedDurA": f3(med([x["R"] for x in sc if x["closeDuration"] == "3"])),
    "secRmedDurB": f3(med([x["R"] for x in sc if x["closeDuration"] == "6"])),
    "secRmedDurC": f3(med([x["R"] for x in sc if x["closeDuration"] == "12"])),
    "secRmedYA": f3(med([x["R"] for x in sc if x["year"] == "2018"])),
    "secRmedYB": f3(med([x["R"] for x in sc if x["year"] == "2020"])),
    "secRmedYC": f3(med([x["R"] for x in sc if x["year"] == "2022"])),
    "halfMainSingleMax": f"{max(max(abs(x['EA']), abs(x['EB'])) for x in half_main):g}",
    "halfMainJointMin": f"{min(x['EAB'] for x in half_main):.1f}",
    "halfMainJointMax": f"{max(x['EAB'] for x in half_main):.1f}",
    "halfSecSingleMax": f"{max(max(abs(x['EA']), abs(x['EB'])) for x in half_sec):g}",
    "halfSecJointMin": f"{min(x['EAB'] for x in half_sec):.1f}",
    "halfSecJointMax": f"{max(x['EAB'] for x in half_sec):.1f}",
    "sanityMaxSnone": f"{max(abs(x['Snone']) for x in G):g}",
    "fsBothMainLo": f"{100 * min(x['fsBoth'] for x in main):.1f}",
    "fsBothMainHi": f"{100 * max(x['fsBoth'] for x in main):.1f}",
    "fsBothSecLo": f"{100 * min(x['fsBoth'] for x in sec):.1f}",
    "fsBothSecHi": f"{100 * max(x['fsBoth'] for x in sec):.1f}",
    "fsHormuzLo": f"{100 * min(x['fsA'] for x in main):.1f}",
    "fsHormuzHi": f"{100 * max(x['fsA'] for x in main):.1f}",
    "gitCommit": man["git_commit"],
    "nodeVersion": man["node_version"],
    "resultsSha": man["results_sha256"],
    "shaModel": man["code"]["projects/agentcountry/simulation/js/model.js"],
    "shaMetrics": man["code"]["projects/agentcountry/simulation/js/metrics.js"],
    "shaExperiment": man["code"]["projects/agentcountry/simulation/tools/experiment.js"],
    "shaOilData": man["code"]["projects/agentcountry/simulation/js/oil-data-v4.js"],
    "shaNetwork": man["code"]["projects/agentcountry/simulation/js/oil-network.js"],
    "shaRouteTags": man["code"]["projects/agentcountry/simulation/js/route-tags.js"],
    "shaScenario": man["code"]["research/questions/06-double-squeeze/scenario.js"],
    "shaAdapter": man["code"]["lab/adapters/agentcountry.js"],
    "exclA": ", ".join(sorted(man["excluded_from_place_conclusions"]["2018"])),
    "exclB": ", ".join(sorted(man["excluded_from_place_conclusions"]["2020"])),
    "exclC": ", ".join(sorted(man["excluded_from_place_conclusions"]["2022"])),
}

# Suez vs Bab-el-Mandeb: B-alone runs of the two pairs (Bab-el-Mandeb vs Suez) must agree in every outcome column
skip = {"pair", "flowShareA", "flowShareBoth"}
bm = {tuple(r[k] for k in GK[1:]): r for r in rows if r["pair"] == MAIN and r["case"] == "B"}
su = {tuple(r[k] for k in GK[1:]): r for r in rows if r["pair"] == SEC and r["case"] == "B"}
same = sum(all(bm[k][c] == su[k][c] for c in bm[k] if c not in skip) for k in bm)
mine["suezPairs"] = str(len(bm))
mine["suezSame"] = "identical" if same == len(bm) == len(su) else f"{same} of {len(bm)} identical"

for k, v in mine.items():
    check(f"numbers.tex \\{k} = {v}", macros.get(k) == v, f"paper has {macros.get(k)!r}")
for k in macros:
    if k not in mine:
        check(f"numbers.tex \\{k} has an independent check", False, "not checked")

# ---------------------------------------------------------------- generated table rows
def tex_rows(path):
    return [l.strip() for l in open(path).read().splitlines() if l.strip() and l.strip() != r"\bottomrule"]


def cls_tex(c):
    return r"\textbf{more}" if c == "more" else c


def order(x):
    return (x["data"], int(x["year"]), float(x["switching"]), int(x["closeDuration"]))


idx = {(x["pair"],) + tuple(x[k] for k in GK[1:]): x for x in G}

pairs = []
for m in sorted(mc, key=order):
    s = idx[(SEC, m["data"], m["year"], m["switching"], m["closeSeverity"], m["closeDuration"])]
    pairs.append(" & ".join([m["data"], m["year"], m["switching"], m["closeDuration"],
                             f"{m['EA']:.0f}", f"{m['EB']:.0f}", f"{m['EAB']:.0f}", f3(m["R"]), cls_tex(m["cls"]),
                             f"{s['EA']:.0f}", f"{s['EB']:.0f}", f"{s['EAB']:.0f}", f3(s["R"]), cls_tex(s["cls"])]) + r" \\")
check("tables/pairs_rows.tex (Table 4, every counted group, both pairs)", pairs == tex_rows(f"{P}/tables/pairs_rows.tex"))

mrows = [" & ".join([m["data"], m["year"], m["switching"], m["closeDuration"], f"{m['EA']:.0f}", f"{m['EB']:.0f}",
                     f"{m['EAB']:.0f}", f"{m['gap']:.0f}", f3(m["R"]), cls_tex(m["cls"])]) + r" \\" for m in sorted(mc, key=order)]
check("tables/main_rows.tex (not used in main.tex, checked anyway)", mrows == tex_rows(f"{P}/tables/main_rows.tex"))

half = []
for d in ("corrected", "reported"):
    for y in ("2018", "2020", "2022"):
        for sw in ("0.2", "0.8"):
            cells = [d, y, sw]
            for pr in (MAIN, SEC):
                for du in ("3", "6", "12"):
                    cells.append(f"{idx[(pr, d, y, sw, '0.5', du)]['EAB']:.1f}")
            half.append(" & ".join(cells) + r" \\")
check("tables/half_rows.tex (Table 5, half closures)", half == tex_rows(f"{P}/tables/half_rows.tex"))
check("half closures: every single-lane E is exactly 0", all(x["EA"] == 0 and x["EB"] == 0 for x in half_main + half_sec))
check("half closures: all 72 half groups are 'too small', no full-closure group is",
      all(x["small"] for x in G if x["closeSeverity"] == "0.5") and not any(x["small"] for x in G if x["closeSeverity"] == "1"))

flow = []
for pr, name in ((MAIN, "Hormuz + Bab-el-Mandeb"), (SEC, "Malacca + Suez")):
    for d in ("corrected", "reported"):
        for y in ("2018", "2020", "2022"):
            xs = [x for x in G if x["pair"] == pr and x["data"] == d and x["year"] == y]
            vals = {(round(x["fsA"], 9), round(x["fsB"], 9), round(x["fsBoth"], 9)) for x in xs}
            check(f"flowShare constant within {pr} {d} {y}", len(vals) == 1)
            a, b, c = xs[0]["fsA"], xs[0]["fsB"], xs[0]["fsBoth"]
            flow.append(f"{name} & {d} & {y} & {100*a:.1f} & {100*b:.1f} & {100*c:.1f} \\\\")
check("tables/flow_rows.tex (Table 1, flow shares)", flow == tex_rows(f"{P}/tables/flow_rows.tex"))

lv = []
names = {"data": "data", "year": "year", "switching": "switching", "closeSeverity": "closure severity", "closeDuration": "closure months"}
for setting in ("data", "year", "switching", "closeSeverity", "closeDuration"):
    lvls = sorted({x[setting] for x in main}, key=lambda v: (float(v) if setting != "data" else 0, v))
    for lvl in lvls:
        cells = [names[setting], "1.0" if lvl == "1" else lvl]
        for cnt in (mc, sc):
            sub = [x for x in cnt if x[setting] == lvl]
            cells += [str(len(sub)), str(sum(x["cls"] == "more" for x in sub)), f3(med([x["R"] for x in sub])) if sub else "--"]
        lv.append(" & ".join(cells) + r" \\")
check("tables/levels_rows.tex (Table 6, by setting)", lv == tex_rows(f"{P}/tables/levels_rows.tex"))

vr = [rf"R $>$ 1.02 in at least 80\% of counted groups & {n_more} of {len(mc)} ({round(100*share)}\%) & {'yes' if share >= 0.8 else 'no'} \\",
      rf"\ldots and in more than half at every level of every setting & see Table~\ref{{tab:levels}} & {'yes' if level_ok else 'no'} \\",
      rf"At least 75\% of the 72 groups counted & {len(mc)} of {len(main)} ({round(100*counted_share)}\%) & {'yes' if counted_share >= 0.75 else 'no'} \\",
      rf"R $>$ 1.02 in 50\% or fewer of counted groups (not supported) & {round(100*share)}\% & {'yes' if not_supported else 'no'} \\",
      r"\midrule",
      rf"\multicolumn{{2}}{{l}}{{Verdict by the pre-registered rules}} & \textbf{{{verdict}}} \\"]
check("tables/verdict_rows.tex (Table 3, verdict checks)", vr == tex_rows(f"{P}/tables/verdict_rows.tex"))

# ---------------------------------------------------------------- statements in the running text
more_groups = [x for x in mc if x["cls"] == "more"]
check("text: all 'more' main groups are full closures, 12 months, switching 0.8",
      all(x["closeSeverity"] == "1" and x["closeDuration"] == "12" and x["switching"] == "0.8" for x in more_groups))
low = min(mc, key=lambda x: x["R"])
lows = [x for x in mc if f3(x["R"]) == f3(low["R"])]
check("text: lowest main R is 2018, switching 0.2, 6 months",
      all(x["year"] == "2018" and x["switching"] == "0.2" and x["closeDuration"] == "6" for x in lows))
ymed = {y: med([x["R"] for x in mc if x["year"] == y]) for y in ("2018", "2020", "2022")}
yboth = {y: max(x["fsBoth"] for x in main if x["year"] == y) for y in ymed}
check("text: year with most both-lane overlap (2018) has lowest main median R",
      max(yboth, key=yboth.get) == "2018" == min(ymed, key=ymed.get))
check("text: median gap negative (joint slightly less than sum in most settings)",
      med([x["gap"] for x in mc]) < 0 and sum(x["gap"] < 0 for x in mc) > len(mc) / 2, f"{sum(x['gap'] < 0 for x in mc)} of {len(mc)} negative")
check("text: secondary R higher with switching 0.8, longer closures, earlier years",
      mine["secRmedSwHi"] > mine["secRmedSwLo"] and mine["secRmedDurA"] < mine["secRmedDurB"] < mine["secRmedDurC"]
      and mine["secRmedYA"] > mine["secRmedYB"] > mine["secRmedYC"])
dv = max(abs(idx[(MAIN, "corrected") + k[2:]]["R"] - idx[(MAIN, "reported") + k[2:]]["R"]) for k in idx if k[0] == MAIN and k[1] == "corrected" and idx[k]["R"] is not None)
print(f"info: largest |R(corrected) - R(reported)| in a counted main group = {dv:.3f}")
snone_sets = defaultdict(set)
for x in G:
    snone_sets[(x["data"], x["year"], x["switching"])].add(x["Snone"])
check("sanity rule: S(none) about 0 and the same across severity/duration", all(v == {0.0} for v in snone_sets.values()))

ex_ok = True
for r in rows:
    ex_ok &= sorted(r["excludedPlaces"].split("+")) == sorted(man["excluded_from_place_conclusions"][r["year"]])
check("CSV excludedPlaces per year = manifest exclusion list", ex_ok)

# ---------------------------------------------------------------- verbatim quotes
def untex(s):
    return s.replace(r"\%", "%").strip()

check("hypothesis quoted verbatim (tables/hypothesis.tex vs main.json)", untex(open(f"{P}/tables/hypothesis.tex").read()) == plan["hypothesis"])
rules = [untex(l[len(r"\item "):]) for l in open(f"{P}/tables/analysis_rules.tex").read().splitlines() if l.startswith(r"\item ")]
check("analysis rules quoted verbatim, all 8, in order", rules == plan["analysis"], f"{len(rules)} items")

# ---------------------------------------------------------------- fingerprints and provenance
check("results_sha256 in manifest = sha256(output/main.csv)",
      hashlib.sha256(open(f"{Q}/output/main.csv", "rb").read()).hexdigest() == man["results_sha256"])
for f, h in man["code"].items():
    check(f"code fingerprint of {f} matches the file now", hashlib.sha256(open(f, "rb").read()).hexdigest() == h)
check("plan copy in manifest == main.json now", man["plan"] == plan)
check("manifest: no uncommitted changes", man["uncommitted_changes"] is False)

# ---------------------------------------------------------------- smoke check
sm = {(r["pair"], r["case"]): r for r in csv.DictReader(open(f"{Q}/output/smoke.csv"))}
smh = json.load(open(f"{Q}/output/smoke.manifest.json"))
check("smoke.csv sha256 = smoke manifest", hashlib.sha256(open(f"{Q}/output/smoke.csv", "rb").read()).hexdigest() == smh["results_sha256"])
# The paper (and main.json's hypothesis_status) quote the smoke ratio on total 'lost' at all places: 1.02 and 1.14.
# With the main plan's outcome S (unreliable places left out) the same runs give 1.03 and 1.15; the paper now says both.
for pr, want in ((MAIN, "1.02"), (SEC, "1.14"), (MAIN, "1.03"), (SEC, "1.15")):
    for label, fn in ((("lost", lambda r: float(r["lost"])),) if want in ("1.02", "1.14") else (("lost-lostByExcluded", S),)):
        e = {c: fn(sm[(pr, c)]) - fn(sm[(pr, "none")]) for c in ("A", "B", "AB")}
        R = e["AB"] / (e["A"] + e["B"])
        check(f"smoke {pr} R ({label}) = {R:.4f} rounds to {want}", f"{R:.2f}" == want)
e = {c: float(sm[(MAIN, c)]["lost"]) for c in ("A", "B", "AB")}
check("smoke main: 3602 vs 3265 + 250 (hypothesis_status)", (round(e["AB"]), round(e["A"]), round(e["B"])) == (3602, 3265, 250))

print()
print(f"{len(problems)} mismatch(es)" + (": " + "; ".join(problems) if problems else ""))
sys.exit(1 if problems else 0)
