"""
Makes the paper's tables (tables/*.tex) and copies the figures, reading only the real output files of
research/questions/06-double-squeeze (analysis/groups.csv, analysis/summary.json, output/main.csv,
output/main.manifest.json, main.json, figures/*.png). No result number is typed by hand.
Row files end with \\bottomrule (booktabs fails if \\bottomrule follows \\input).
Run from anywhere:  python3 papers/06-double-squeeze/make_figures.py
"""
import csv, json, os, shutil, statistics

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
Q = os.path.join(ROOT, "research", "questions", "06-double-squeeze")
T = os.path.join(HERE, "tables")
os.makedirs(T, exist_ok=True)
os.makedirs(os.path.join(HERE, "figures"), exist_ok=True)
for f in ("ratio_by_group.png", "singles_vs_joint_2022.png", "half_closures_joint_only.png"):
    shutil.copy(os.path.join(Q, "figures", f), os.path.join(HERE, "figures", f))

groups = list(csv.DictReader(open(os.path.join(Q, "analysis", "groups.csv"))))
summary = json.load(open(os.path.join(Q, "analysis", "summary.json")))
rows = list(csv.DictReader(open(os.path.join(Q, "output", "main.csv"))))
manifest = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
MAIN, SECOND = summary["main_pair"], summary["second_pair_exploratory"]
M, S2 = summary["main"], summary["second"]
assert len(rows) == manifest["runs"]


def f0(x): return f"{float(x):.0f}"
def f1(x): return f"{float(x):.1f}"
def f3(x): return f"{float(x):.3f}"
# R straight from the group's E values: groups.csv stores R already rounded to 4 decimals, and rounding that again to
# 3 decimals gave a wrong last digit in 5 cells (found by the independent check, check_numbers.py).
def fR(g): return f3(float(g["E_AB"]) / (float(g["E_A"]) + float(g["E_B"])))
def pct(x): return f"{100 * x:.0f}"
def sw(x): return f"{float(x):g}"


SHORT = {"more than additive": r"\textbf{more}", "less than additive": "less", "about additive": "about", "too small": "too small"}

# ---------- numbers.tex: macros used in the text ----------
nums = {}
nums["nRuns"] = str(manifest["runs"])
nums["nGroups"] = str(M["groups"])
nums["mainCounted"] = str(M["counted"])
nums["mainTooSmall"] = str(M["too_small"])
nums["mainMore"] = str(M["classes"]["more than additive"])
nums["mainAbout"] = str(M["classes"]["about additive"])
nums["mainLess"] = str(M["classes"]["less than additive"])
nums["mainSharePct"] = pct(M["share_more_than_additive"])
nums["mainCountedPct"] = pct(M["counted"] / M["groups"])
nums["mainRmed"] = f3(M["R_median"])
nums["mainRmin"] = f3(M["R_min"])
nums["mainRmax"] = f3(M["R_max"])
nums["mainGapMed"] = f0(M["gap_median_mbbl"])
nums["mainVerdict"] = M["verdict"]
bl = M["by_level"]
nums["mainRmedSwLo"] = f3(bl["switching"]["0.2"]["R_median"])
nums["mainRmedSwHi"] = f3(bl["switching"]["0.8"]["R_median"])
nums["secCounted"] = str(S2["counted"])
nums["secMore"] = str(S2["classes"]["more than additive"])
nums["secRmed"] = f3(S2["R_median"])
nums["secRmin"] = f3(S2["R_min"])
nums["secRmax"] = f3(S2["R_max"])
sb = S2["by_level"]
nums["secRmedSwLo"] = f3(sb["switching"]["0.2"]["R_median"])
nums["secRmedSwHi"] = f3(sb["switching"]["0.8"]["R_median"])
nums["secRmedDurA"] = f3(sb["closeDuration"]["3"]["R_median"])
nums["secRmedDurB"] = f3(sb["closeDuration"]["6"]["R_median"])
nums["secRmedDurC"] = f3(sb["closeDuration"]["12"]["R_median"])
nums["secRmedYA"] = f3(sb["year"]["2018"]["R_median"])
nums["secRmedYB"] = f3(sb["year"]["2020"]["R_median"])
nums["secRmedYC"] = f3(sb["year"]["2022"]["R_median"])
h = summary["half_closures_not_counted"]
nums["halfMainSingleMax"] = f0(h[MAIN]["max_single_E"])
nums["halfMainJointMin"] = f1(h[MAIN]["joint_E_min"])
nums["halfMainJointMax"] = f1(h[MAIN]["joint_E_max"])
nums["halfSecSingleMax"] = f0(h[SECOND]["max_single_E"])
nums["halfSecJointMin"] = f1(h[SECOND]["joint_E_min"])
nums["halfSecJointMax"] = f1(h[SECOND]["joint_E_max"])
nums["sanityMaxSnone"] = f0(summary["sanity"]["max_S_none"])

# flow shares (diagnostic, same in every case of a year/data; taken from the groups file)
def flow(pair, key):
    vals = [float(g[key]) for g in groups if g["pair"] == pair]
    return min(vals), max(vals)
lo, hi = flow(MAIN, "flowShareBoth"); nums["fsBothMainLo"], nums["fsBothMainHi"] = f1(100 * lo), f1(100 * hi)
lo, hi = flow(SECOND, "flowShareBoth"); nums["fsBothSecLo"], nums["fsBothSecHi"] = f1(100 * lo), f1(100 * hi)
lo, hi = flow(MAIN, "flowShareA"); nums["fsHormuzLo"], nums["fsHormuzHi"] = f1(100 * lo), f1(100 * hi)

# Suez vs Bab-el-Mandeb: B-alone runs identical in both pairs?
def keyof(r): return (r["data"], r["year"], r["switching"], r["closeSeverity"], r["closeDuration"])
bm = {keyof(r): r for r in rows if r["pair"] == MAIN and r["case"] == "B"}
sz = {keyof(r): r for r in rows if r["pair"] == SECOND and r["case"] == "B"}
same = all(abs(float(bm[k]["lost"]) - float(sz[k]["lost"])) < 1e-9 and bm[k]["flowShareB"] == sz[k]["flowShareB"] for k in bm)
nums["suezSame"] = "identical" if same else "NOT identical"
nums["suezPairs"] = str(len(bm))

# manifest fingerprints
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
                    ("shaScenario", "research/questions/06-double-squeeze/scenario.js"),
                    ("shaAdapter", "lab/adapters/agentcountry.js")]:
    nums[macro] = code[path]
excl = manifest["excluded_from_place_conclusions"]
for y, m in (("2018", "exclA"), ("2020", "exclB"), ("2022", "exclC")):
    nums[m] = ", ".join(sorted(excl[y]))

with open(os.path.join(T, "numbers.tex"), "w") as fh:
    for k, v in nums.items():
        fh.write("\\newcommand{\\%s}{%s}\n" % (k, v))

# ---------- main pair, every counted group ----------
def ordered(pair, sev):
    out = [g for g in groups if g["pair"] == pair and float(g["closeSeverity"]) == sev]
    return sorted(out, key=lambda g: (g["data"], int(g["year"]), float(g["switching"]), int(g["closeDuration"])))

lines = []
for g in ordered(MAIN, 1.0):
    lines.append(" & ".join([g["data"], g["year"], sw(g["switching"]), g["closeDuration"], f0(g["E_A"]), f0(g["E_B"]),
                             f0(g["E_AB"]), f0(g["gap_AB_minus_sum"]), fR(g), SHORT[g["class"]]]) + r" \\")
open(os.path.join(T, "main_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- both pairs side by side, every counted group ----------
sec = {(g["data"], g["year"], g["switching"], g["closeDuration"]): g for g in ordered(SECOND, 1.0)}
lines = []
for g in ordered(MAIN, 1.0):
    s2 = sec[(g["data"], g["year"], g["switching"], g["closeDuration"])]
    lines.append(" & ".join([g["data"], g["year"], sw(g["switching"]), g["closeDuration"], f0(g["E_A"]), f0(g["E_B"]),
                             f0(g["E_AB"]), fR(g), SHORT[g["class"]], f0(s2["E_A"]), f0(s2["E_B"]), f0(s2["E_AB"]), fR(s2), SHORT[s2["class"]]]) + r" \\")
open(os.path.join(T, "pairs_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- half closures: E(A), E(B), E(AB) for both pairs ----------
lines = []
half = {(g["pair"], g["data"], g["year"], sw(g["switching"]), g["closeDuration"]): g for g in groups if float(g["closeSeverity"]) == 0.5}
assert all(float(g["E_A"]) == 0 and float(g["E_B"]) == 0 and g["class"] == "too small" for g in half.values())
for d in ("corrected", "reported"):
    for y in ("2018", "2020", "2022"):
        for s in ("0.2", "0.8"):
            cells = [f1(half[(p, d, y, s, m)]["E_AB"]) for p in (MAIN, SECOND) for m in ("3", "6", "12")]
            lines.append(f"{d} & {y} & {s} & " + " & ".join(cells) + r" \\")
open(os.path.join(T, "half_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- verdict checks and by-level summary, main pair ----------
vc = M["verdict_checks"]
yn = lambda b: "yes" if b else "no"
lines = [
    f"R $>$ 1.02 in at least 80\\% of counted groups & {M['classes']['more than additive']} of {M['counted']} ({pct(M['share_more_than_additive'])}\\%) & {yn(vc['share_at_least_80pct'])} \\\\",
    f"\\ldots and in more than half at every level of every setting & see Table~\\ref{{tab:levels}} & {yn(vc['more_than_half_at_every_level'])} \\\\",
    f"At least 75\\% of the {M['groups']} groups counted & {M['counted']} of {M['groups']} ({pct(M['counted'] / M['groups'])}\\%) & {yn(vc['at_least_75pct_counted'])} \\\\",
    f"R $>$ 1.02 in 50\\% or fewer of counted groups (not supported) & {pct(M['share_more_than_additive'])}\\% & {yn(vc['share_50pct_or_less'])} \\\\",
    r"\midrule",
    f"\\multicolumn{{2}}{{l}}{{Verdict by the pre-registered rules}} & \\textbf{{{M['verdict']}}} \\\\",
]
open(os.path.join(T, "verdict_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

NAMES = {"data": "data", "year": "year", "switching": "switching", "closeSeverity": "closure severity", "closeDuration": "closure months"}
lines = []
for lev, d in M["by_level"].items():
    for val, x in d.items():
        s2 = S2["by_level"][lev][val]
        med = "--" if x["R_median"] is None else f3(x["R_median"])
        med2 = "--" if s2["R_median"] is None else f3(s2["R_median"])
        lines.append(f"{NAMES[lev]} & {val} & {x['counted']} & {x['more_than_additive']} & {med} & {s2['counted']} & {s2['more_than_additive']} & {med2} \\\\")
open(os.path.join(T, "levels_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- flow shares by year and data ----------
lines = []
seen = set()
for pair, name in ((MAIN, "Hormuz + Bab-el-Mandeb"), (SECOND, "Malacca + Suez")):
    for g in sorted([g for g in groups if g["pair"] == pair], key=lambda g: (g["data"], g["year"])):
        k = (pair, g["data"], g["year"])
        if k in seen: continue
        seen.add(k)
        lines.append(f"{name} & {g['data']} & {g['year']} & {f1(100*float(g['flowShareA']))} & {f1(100*float(g['flowShareB']))} & {f1(100*float(g['flowShareBoth']))} \\\\")
open(os.path.join(T, "flow_rows.tex"), "w").write("\n".join(lines) + "\n\\bottomrule\n")

# ---------- hypothesis verbatim ----------
plan = json.load(open(os.path.join(Q, "main.json")))
assert plan["hypothesis"] == manifest["plan"]["hypothesis"]
def tex_escape(s):
    for a, b in (("\\", r"\textbackslash{}"), ("&", r"\&"), ("%", r"\%"), ("$", r"\$"), ("#", r"\#"), ("_", r"\_"), ("{", r"\{"), ("}", r"\}")):
        s = s.replace(a, b)
    return s
open(os.path.join(T, "hypothesis.tex"), "w").write(tex_escape(plan["hypothesis"]) + "\n")
open(os.path.join(T, "analysis_rules.tex"), "w").write("\n".join(r"\item " + tex_escape(a) for a in plan["analysis"]) + "\n")
print("wrote", sorted(os.listdir(T)))
print(json.dumps(nums, indent=0)[:2500])
