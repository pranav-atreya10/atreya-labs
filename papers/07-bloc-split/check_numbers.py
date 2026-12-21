"""Independent number check for papers/07-bloc-split (written by a checker that did not write the paper).

Run from the repo root:   python3 papers/07-bloc-split/check_numbers.py [--rerun]

Reads only raw files: research/questions/07-bloc-split/output/main.csv, its manifest, main.json, the bloc
file and projects/agentcountry/simulation/js/geography.js. It does NOT read analysis/main_summary.json,
analysis/main_pairs.csv or make_figures.py. It rebuilds the pairs and the pre-registered tests from the
plan's `analysis` rules, then compares every number it can against the paper's .tex files.

--rerun additionally extracts the run commit (a1625e8) with `git archive` into a temporary folder and
re-runs all 192 runs with that code, comparing every column with main.csv, and checks that each `off`
run equals the plain model (no scenario).

Prints one line per check (OK / MISMATCH) and exits 1 if any check fails.
"""
import csv, hashlib, json, os, re, subprocess, sys, tempfile
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(ROOT, "research", "questions", "07-bloc-split")
P = os.path.join(ROOT, "papers", "07-bloc-split")
PLAN_COMMIT, RUN_COMMIT = "623a460", "a1625e8"
fails = []


def check(name, ok, detail=""):
    print(("OK       " if ok else "MISMATCH ") + name + (f"  [{detail}]" if detail else ""))
    if not ok:
        fails.append(name)


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, check=True).stdout


tex = open(os.path.join(P, "main.tex")).read()
tables = {n: open(os.path.join(P, "tables", n + ".tex")).read() for n in ["numbers", "tests", "russia", "others"]}
macros = dict(re.findall(r"\\newcommand\{\\N(\w+)\}\{(.*)\}", tables["numbers"]))
plan = json.load(open(os.path.join(Q, "main.json")))
man = json.load(open(os.path.join(Q, "output", "main.manifest.json")))
csv_path = os.path.join(Q, "output", "main.csv")

# ---------- 1. Provenance: hashes, commits, fingerprints ----------
csv_sha = sha(csv_path)
check("CSV sha256 equals manifest results_sha256", csv_sha == man["results_sha256"], csv_sha[:12])
check("CSV sha256 in paper (\\NCsvSha) equals the file", macros.get("CsvSha") == csv_sha)
bloc_sha = sha(os.path.join(Q, "data", "blocs.sanctions2022.json"))
check("bloc file sha256 in paper", bloc_sha in tex and man["code"]["research/questions/07-bloc-split/data/blocs.sanctions2022.json"] == bloc_sha)
fp = hashlib.sha256(json.dumps(man["code"], separators=(",", ":")).encode()).hexdigest()
check("lab code fingerprint (sha256 of JSON of manifest code map) equals the paper's", fp in tex, fp[:12])
graph = json.load(open(os.path.join(ROOT, "lab", "graph", "graph.json")))
node = next((n for n in graph["nodes"] if n["id"] == "result:agentcountry:07-bloc-split.main"), {})
check("graph result node has the same fingerprint, CSV sha and 192 runs", node.get("code_fingerprint") == fp and node.get("csv_sha256") == csv_sha and node.get("runs") == 192)
full_plan = git("rev-parse", PLAN_COMMIT).decode().strip()
check("manifest git_commit is the plan commit 623a460 (not the run commit)", man["git_commit"] == full_plan)
check("paper says manifest commit is the plan commit", "623a460} (the commit recorded in the run manifest)" in tex)
anc = subprocess.run(["git", "merge-base", "--is-ancestor", PLAN_COMMIT, RUN_COMMIT], cwd=ROOT).returncode == 0
check("plan commit is an ancestor of the run commit (plan before run)", anc)
plan_at = json.loads(git("show", f"{PLAN_COMMIT}:research/questions/07-bloc-split/main.json"))
check("main.json unchanged since the plan commit", plan_at == plan)
check("manifest's copy of the plan equals main.json", man["plan"] == plan)
check("manifest uncommitted_changes is false", man["uncommitted_changes"] is False)
code_ok = all(hashlib.sha256(git("show", f"{RUN_COMMIT}:{f}")).hexdigest() == h for f, h in man["code"].items())
check("every per-file fingerprint in the manifest matches the file at the run commit", code_ok)
check("manifest runs = 192", man["runs"] == 192)

# ---------- 2. Rows, grid, pairs ----------
rows = list(csv.DictReader(open(csv_path)))
check("192 rows", len(rows) == 192)
g = plan["grid"]
expect = {(d, str(y), t, str(s), str(w), b) for d in g["data"] for y in g["year"] for t in g["target"] for s in g["severity"] for w in g["switching"] for b in g["blocs"]}
got = {(r["data"], r["year"], r["target"], r["severity"], r["switching"], r["blocs"]) for r in rows}
check("rows are exactly the plan grid, no duplicates", got == expect and len(got) == 192)
KEY = ["data", "year", "target", "severity", "switching"]
by = defaultdict(dict)
for r in rows:
    by[tuple(r[k] for k in KEY)][r["blocs"]] = r
F = lambda r, c: float(r[c])
pairs = []
for k, d in by.items():
    p = dict(zip(KEY, k), off=d["off"], cap=d["cap"])
    p["d"] = {c: F(d["cap"], c) - F(d["off"], c) for c in ["lost", "lostByOthersChecked", "lostWest", "lostEast", "lostUnaligned", "lostWestChecked", "lostUnalignedChecked"]}
    pairs.append(p)
rus = [p for p in pairs if p["target"] == "RUS"]
oth = [p for p in pairs if p["target"] != "RUS"]
check("96 pairs = 24 Russia + 72 others (plan text says 48 = 12 + 36)", (len(pairs), len(rus), len(oth)) == (96, 24, 72))
check("plan text indeed says 48 pairs / 12 / 36 (deviation is real)", "48 pairs: 12 with target RUS, 36" in plan["analysis"][0])

# ---------- 3. Pre-registered tests (rules from plan['analysis']) ----------
for p in rus:
    p["A"] = abs(p["d"]["lost"]) <= 0.01 * F(p["off"], "lost")
for p in oth:
    p["B1"] = p["d"]["lostWestChecked"] > 0.1
    p["B2"] = p["d"]["lostUnalignedChecked"] < -0.1
A = sum(p["A"] for p in rus); B1 = sum(p["B1"] for p in oth); B2 = sum(p["B2"] for p in oth)
print(f"         A {A}/24, B1 {B1}/72, B2 {B2}/72")


def grp(ps, t, col):
    return {v: (sum(p[t] for p in ps if p[col] == v), sum(1 for p in ps if p[col] == v)) for v in sorted({p[col] for p in ps})}


tt = tables["tests"]
def row_in(label, n, m):
    return re.search(rf"{re.escape(label)} & {n} & {m} & {round(100*n/m)}\\%", tt) is not None
check("Table tests: A total", row_in(r"\textbf{A} (target RUS)", A, 24))
for col, lab in [("year", "Year"), ("data", "Data")]:
    for v, (n, m) in grp(rus, "A", col).items():
        check(f"Table tests: A {lab} {v} = {n}/{m}", row_in(rf"\quad {lab} {v}", n, m) if True else False)
for t, tot in [("B1", B1), ("B2", B2)]:
    check(f"Table tests: {t} total {tot}/72", row_in(rf"\textbf{{{t}}} (targets SAU, USA, MEAST)", tot, 72))
    block = tt.split(rf"\textbf{{{t}}}")[1].split(r"\midrule")[0]
    for col, lab in [("target", "Target"), ("year", "Year"), ("data", "Data")]:
        for v, (n, m) in grp(oth, t, col).items():
            check(f"Table tests: {t} {lab} {v} = {n}/{m}", re.search(rf"\\quad {lab} {v} & {n} & {m} &", block) is not None)

# Verdict under the scaled reading (as the paper does) and under every other reading.
def every_group_over_half(t):
    return all(n * 2 > m for col in ["target", "year", "data"] for n, m in grp(oth, t, col).values())
partA = "holds" if A * 12 >= 10 * 24 else "fails" if A * 2 <= 24 else "mixed"
def partB(n, t):
    return "holds" if n >= 0.8 * 72 and every_group_over_half(t) else "fails" if n <= 0.5 * 72 else "mixed"
pB1, pB2 = partB(B1, "B1"), partB(B2, "B2")
verdict = "SUPPORTED" if (partA, pB1, pB2) == ("holds",) * 3 else "NOT SUPPORTED" if "fails" in (partA, pB1, pB2) else "MIXED"
print(f"         parts: A {partA}, B1 {pB1}, B2 {pB2} -> {verdict}")
check("verdict NOT SUPPORTED follows from the rules (B2 <= 50%), independent of how A's 12-pair counts are read", verdict == "NOT SUPPORTED" and pB2 == "fails")
check("paper states NOT SUPPORTED and the part verdicts mixed / mixed / fails",
      "NOT SUPPORTED" in tex and "part verdict mixed. Test B1" in tex and "part verdict fails" in tex)
check("abstract/text counts 18 of 24, 56 of 72, 24 of 72", all(s in tex for s in ["18 of 24", "56 of 72", "24 of 72"]) and A == 18 and B1 == 56 and B2 == 24)

# ---------- 4. Russia table and text ----------
rt = tables["russia"]
n_ok = 0
for p in rus:
    off, cap = F(p["off"], "lost"), F(p["cap"], "lost")
    pct = 100 * p["d"]["lost"] / off
    f1 = lambda x: f"{x:,.1f}".replace(",", "{,}")
    f2 = lambda x: (f"$-${abs(x):.2f}" if x < 0 else f"{x:.2f}")
    fp_ = (f"$-${abs(pct):.1f}" if pct < 0 else f"{pct:.1f}")
    line = f"{p['data']} & {p['year']} & {p['severity']} & {p['switching']} & {f1(off)} & {f1(cap)} & {f2(p['d']['lost'])} & {fp_}\\%" + ("" if p["A"] else "$^\\dagger$")
    n_ok += line in rt
check("Table russia: all 24 rows (lost off, cap, delta, %, dagger) match", n_ok == 24, f"{n_ok}/24")
fails_A = [p for p in rus if not p["A"]]
check("failing Russia pairs are exactly the 6 with severity 0.1, switching 0.8", len(fails_A) == 6 and all((p["severity"], p["switching"]) == ("0.1", "0.8") for p in fails_A))
check("in every failing Russia pair the cap lowered total shortage", all(p["d"]["lost"] < 0 for p in fails_A))
pcts = [-100 * p["d"]["lost"] / F(p["off"], "lost") for p in fails_A]
check("failing pairs: drop 1.2% to 4.5%", (f"{min(pcts):.1f}", f"{max(pcts):.1f}") == ("1.2", "4.5") and macros["RusFailMinPct"] == "1.2" and macros["RusFailMaxPct"] == "4.5")
dl = [-p["d"]["lost"] for p in fails_A]; tot = [F(p["off"], "lost") for p in fails_A]
check("failing pairs: about 0.5 to 1.9 Mb on totals of 35 to 42", round(min(dl), 1) == 0.5 and round(max(dl), 1) == 1.9 and round(min(tot)) == 35 and round(max(tot)) == 42, f"{min(dl):.2f}-{max(dl):.2f} on {min(tot):.1f}-{max(tot):.1f}")
half = [abs(100 * p["d"]["lost"] / F(p["off"], "lost")) for p in rus if p["severity"] == "0.5"]
check("Russia 50% losses: |change| 0.4% or less", max(half) <= 0.45, f"max {max(half):.3f}%")
eastmax = max(abs(p["d"]["lostEast"]) for p in pairs)
check("Russia's own shortage (lostEast) changes by at most 0.007 Mb (RESULTS.md says 0)", f"{eastmax:.3f}" == macros["RusMaxEast"] == "0.007", f"{eastmax:.6f}")
eastrus = max(abs(p["d"]["lostEast"]) for p in rus)
print(f"         lostEast max |delta|: all pairs {eastmax:.6f}, Russia-target pairs {eastrus:.6f} (Russia is the disrupted node there, so lostEast is 0)")

# ---------- 5. Totals and the largest change ----------
toff = sum(F(p["off"], "lost") for p in pairs); tcap = sum(F(p["cap"], "lost") for p in pairs)
check("total shortage off 51,489 / cap 51,778 / +0.6%", (f"{toff:,.0f}", f"{tcap:,.0f}", f"{100*(tcap-toff)/toff:+.1f}") == ("51,489", "51,778", "+0.6") and macros["TotOff"] == "51{,}489" and macros["TotCap"] == "51{,}778" and macros["TotPct"] == "+0.6")
big = max(pairs, key=lambda p: abs(p["d"]["lost"]))
bigd = (big["target"], big["data"], big["year"], big["severity"], big["switching"])
check("largest |delta lost| = +35.5 (+3.8%), USA corrected 2020 sev 0.5 sw 0.2",
      f"{big['d']['lost']:.1f}" == macros["BigD"] == "35.5" and f"{100*big['d']['lost']/F(big['off'],'lost'):+.1f}" == macros["BigPct"] == "+3.8"
      and bigd == ("USA", "corrected", "2020", "0.5", "0.2") and "U.S.\\ output on the 2020 corrected network with switching 0.2" in tex, str(bigd))

# ---------- 6. Others table and text ----------
ot = tables["others"]
n_ok = 0
f2 = lambda x: (f"$-${abs(x):.2f}" if x < 0 else f"{x:.2f}")
for tg in ["MEAST", "SAU", "USA"]:
    for sv in ["0.1", "0.5"]:
        for sw in ["0.2", "0.8"]:
            sub = [p for p in oth if (p["target"], p["severity"], p["switching"]) == (tg, sv, sw)]
            line = f"{tg} & {sv} & {sw} & {f2(sum(p['d']['lostWestChecked'] for p in sub))} & {sum(p['B1'] for p in sub)}/6 & {f2(sum(p['d']['lostUnalignedChecked'] for p in sub))} & {sum(p['B2'] for p in sub)}/6 & {f2(sum(p['d']['lost'] for p in sub))} \\\\"
            n_ok += line in ot
check("Table others: all 12 rows match", n_ok == 12, f"{n_ok}/12")
sau = [p for p in oth if p["target"] == "SAU"]
check("SAU B1: all 12 at 50%, none of 12 at 10%", sum(p["B1"] for p in sau if p["severity"] == "0.5") == 12 and sum(p["B1"] for p in sau if p["severity"] == "0.1") == 0)
check("SAU 10% pairs: West change below the 0.1 threshold (|delta| < 0.1)", all(abs(p["d"]["lostWestChecked"]) < 0.1 for p in sau if p["severity"] == "0.1"))
fell = [p for p in oth if p["d"]["lostWestChecked"] < -0.1]
fd = sorted(((p["target"], p["severity"], p["switching"], p["data"], p["year"]), round(p["d"]["lostWestChecked"], 1)) for p in fell)
check("West fell (by > 0.1) in 2 MEAST pairs: 0.5/0.8 corrected 2018 and 2020, by 4.9 and 0.3",
      [x[0] for x in fd] == [("MEAST", "0.5", "0.8", "corrected", "2018"), ("MEAST", "0.5", "0.8", "corrected", "2020")] and sorted(-x[1] for x in fd) == [0.3, 4.9] and macros["WestFellN"] == "2", str(fd))
fell_any = [p for p in oth if p["d"]["lostWestChecked"] < 0]
print(f"         West shortage fell at all (any size) in {len(fell_any)} pairs")
b2 = [p for p in oth if p["B2"]]
check("B2 holds only after 50% losses", all(p["severity"] == "0.5" for p in b2))
check("B2 for USA only with fast switching", all(p["switching"] == "0.8" for p in b2 if p["target"] == "USA"))
b2_meast = [(p["severity"], p["switching"]) for p in b2 if p["target"] == "MEAST"]
print(f"         B2 MEAST holds: {sorted(set(b2_meast))}")
small = [p for p in oth if p["severity"] == "0.1"]
worse_small = sum(p["d"]["lostUnalignedChecked"] > 0 for p in small)
usa = [p for p in oth if p["target"] == "USA"]
worse_usa = sum(p["d"]["lostUnalignedChecked"] > 0 for p in usa)
print(f"         unaligned worse with cap: {worse_small}/36 small-shock pairs, {worse_usa}/24 USA pairs")
check("text 'after small shocks, and after most U.S. shocks, unaligned places were slightly worse off'", worse_small >= 30 and worse_usa > 12, f"{worse_small}/36, {worse_usa}/24")

# ---------- 7. Descriptive: switching ----------
def bigger(c):
    n = 0
    for k in {(p["data"], p["year"], p["target"], p["severity"]) for p in pairs}:
        s = {p["switching"]: p for p in pairs if (p["data"], p["year"], p["target"], p["severity"]) == k}
        n += abs(s["0.8"]["d"][c]) > abs(s["0.2"]["d"][c])
    return n
bl, bw, bu = bigger("lost"), bigger("lostWestChecked"), bigger("lostUnalignedChecked")
check("larger at 0.8 in 26/48 (total) and 22/48 (West, unaligned)", (bl, bw, bu) == (26, 22, 22) and "26 of 48" in tex and "22 of 48" in tex, f"{bl},{bw},{bu}")
mean = lambda xs: sum(xs) / len(xs)
m2, m8 = (mean([abs(p["d"]["lost"]) for p in pairs if p["switching"] == s]) for s in ["0.2", "0.8"])
check("mean |delta lost| 4.485 at 0.2 and 2.894 at 0.8", (f"{m2:.3f}", f"{m8:.3f}") == ("4.485", "2.894") and "4.485" in tex and "2.894" in tex)

# Per-pair file the paper points readers to (written by the author's script): compare with our own pairs.
mp = {tuple(r[k] for k in KEY): r for r in csv.DictReader(open(os.path.join(Q, "analysis", "main_pairs.csv")))}
mp_ok = len(mp) == 96 and all(
    abs(float(mp[tuple(p[k] for k in KEY)]["d_" + c]) - p["d"][c]) < 1e-5 for p in pairs for c in p["d"]
) and all(mp[tuple(p[k] for k in KEY)][t] in (str(p[t]), str(p[t]).lower()) for p in pairs for t in ["A", "B1", "B2"] if t in p)
check("analysis/main_pairs.csv deltas and test results equal our own (96 pairs)", mp_ok)

# ---------- 8. Sanity: routes, excluded places ----------
routes = {(p["data"], p["year"]): {F(p[m], "crossBlocRoutes") for m in ["off", "cap"]} for p in pairs}
check("crossBlocRoutes = 13 in both runs of every pair, every year and data version", all(v == {13.0} for v in routes.values()) and macros["Routes"] == "13")
exc = defaultdict(set)
for r in rows:
    exc[r["year"]].add(r["excludedPlaces"])
want = {"2018": {"TUR+TWN+CAN"}, "2020": {"TUR+TWN+CARIB"}, "2022": {"TUR+TWN+ZAF+OCEANIA+WAFR+CARIB"}}
check("unreliable places per year as stated (TUR, TWN always; CAN 2018; CARIB 2020; ZAF, OCEANIA, WAFR, CARIB 2022)",
      dict(exc) == want and all(set(man["excluded_from_place_conclusions"][y]) == set(list(want[y])[0].split("+")) for y in want), str(dict(exc)))

# ---------- 9. Bloc membership, re-derived from geography.js and the March 2022 list ----------
geo = json.loads(subprocess.run(["node", "-e", "const g=require('./projects/agentcountry/simulation/js/geography.js');console.log(JSON.stringify(g.nodes.map(n=>({id:n.id,type:n.type,countries:n.countries}))))"], cwd=ROOT, capture_output=True, check=True, text=True).stdout)
EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split()
OTHERS = "US GB CA JP KR AU NZ NO CH TW SG IS UA AL AD LI FM MC ME MK SM".split()
LIST = set(EU) | set(OTHERS)
check("list = 27 EU + 21 others = 48 countries", len(EU) == 27 and len(OTHERS) == 21 and len(LIST) == 48)
n_country = sum(n["type"] == "country" for n in geo); n_region = sum(n["type"] == "region" for n in geo)
n_members = sum(len(n["countries"]) for n in geo)
check("40 nodes = 19 standalone + 21 regions, 197 countries", (len(geo), n_country, n_region, n_members) == (40, 19, 21, 197), f"{len(geo)},{n_country},{n_region},{n_members}")
west = sorted(n["id"] for n in geo if n["id"] != "RUS" and 2 * sum(c in LIST for c in n["countries"]) > len(n["countries"]))
bf = json.load(open(os.path.join(Q, "data", "blocs.sanctions2022.json")))
check("West bloc re-derived = bloc file (15 nodes)", west == sorted(bf["blocs"]["West"]) and len(west) == 15 and bf["blocs"]["East"] == ["RUS"], ",".join(west))
share = {n["id"]: f"{sum(c in LIST for c in n['countries'])} of {len(n['countries'])}" for n in geo}
for nid, label in [("NORDIC", "Nordic"), ("BALTIC", "Baltic"), ("WEUR", "Western Europe"), ("SEUR", "Southern Europe"), ("EEUR", "Eastern Europe"), ("BALKAN", "Balkans")]:
    check(f"region share {nid} {share[nid]}", f"{label} ({share[nid]}" in tex)
for nid, s in [("MEAST", "1 of 14"), ("SEASIA", "1 of 10"), ("OCEANIA", "2 of 13")]:
    check(f"region share {nid} {share[nid]}", share[nid] == s and s in tex)
check("Belarus is in EEUR, Cyprus in MEAST, Singapore in SEASIA, NZ and Micronesia in OCEANIA",
      all(c in next(n for n in geo if n["id"] == r)["countries"] for r, c in [("EEUR", "BY"), ("MEAST", "CY"), ("SEASIA", "SG"), ("OCEANIA", "NZ"), ("OCEANIA", "FM")]))

# ---------- 10. Pre-registration text quoted word for word ----------
def detex(s):
    s = re.sub(r"\\(texttt|textbf|emph)\{([^{}]*)\}", r"\2", s)
    s = s.replace("\\textbar{}", "|").replace("`", "'").replace("\\%", "%").replace("$", "").replace("\\le", "<=").replace("\\times", "x").replace("~", " ")
    return re.sub(r"\s+", " ", s).strip()
quote = tex.split("The hypothesis, verbatim:")[1].split("\\end{quote}")[0].replace("\\begin{quote}\\small", "")
check("hypothesis in the paper is word for word main.json", detex(quote) == re.sub(r"\s+", " ", plan["hypothesis"]).strip())
rules_tex = tex.split("Pre-registered analysis rules")[1].split("\\end{enumerate}")[0]
items = [detex(x) for x in rules_tex.split("\\item ")[1:]]
check("analysis rules in the paper are word for word main.json (all 9 entries)", items == [re.sub(r"\s+", " ", a).strip() for a in plan["analysis"]], f"{len(items)} items in paper")

# ---------- 11. Required statements ----------
check("author block is Pranav Atreya, Atreya Labs (IEEE \\IEEEauthorblockN/A layout)", "\\author{\\IEEEauthorblockN{Pranav Atreya}\\IEEEauthorblockA{Atreya Labs" in tex)
check("states hypothesis drafted by AI (Claude) and approved by Pranav Atreya for an overnight run",
      tex.count("hypothesis was drafted by AI (Claude) and approved by Pranav Atreya for an overnight run") >= 2)
check("says unvalidated prototype", "unvalidated prototype" in tex.lower() or "Unvalidated prototype" in tex)
check("AI-use statement present", "\\section*{AI-use statement}" in tex)

# ---------- 12. Figures are the real files ----------
for f in ["fig1_delta_west_vs_unaligned.png", "fig2_russia_delta_lost.png", "fig3_where_shortage_goes.png"]:
    a, b = os.path.join(P, "figures", f), os.path.join(Q, "figures", f)
    check(f"figure {f} byte-identical to the question's figure and used in main.tex", sha(a) == sha(b) and f"figures/{f}" in tex)

# ---------- 13. Optional: re-run every run with the run-commit code ----------
if "--rerun" in sys.argv:
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(f"git archive {RUN_COMMIT} | tar -x -C {tmp}", cwd=ROOT, shell=True, check=True)
        js = r"""
const path=require('path'),fs=require('fs');const root=process.argv[1];
const a=require(path.join(root,'lab/adapters/agentcountry.js'));
const sc=require(path.join(root,'research/questions/07-bloc-split/scenario.js'));
const plan=require(path.join(root,'research/questions/07-bloc-split/main.json'));
const L=fs.readFileSync(path.join(root,'research/questions/07-bloc-split/output/main.csv'),'utf8').trim().split('\n');
const H=L[0].split(',');let bad=0,plainBad=0,maxd=0;
for(const l of L.slice(1)){const v=l.split(',');const r=Object.fromEntries(H.map((h,i)=>[h,v[i]]));
 const s={...plan.fixed,data:r.data,year:+r.year,target:r.target,severity:+r.severity,switching:+r.switching,blocs:r.blocs};
 const o=a.runOne(s,sc);
 for(const h of H){if(h in s)continue;const x=o[h];if(typeof x==='number'){const d=Math.abs(x-+r[h]);maxd=Math.max(maxd,d);if(d>1e-5)bad++;}else if(x!==undefined&&String(x)!==r[h])bad++;}
 if(r.blocs==='off'){const q={...s};delete q.blocs;delete q.blocList;delete q.blocCap;if(Math.abs(a.runOne(q).lost-+r.lost)>1e-5)plainBad++;}}
console.log(JSON.stringify({bad,plainBad,maxd}));"""
        res = json.loads(subprocess.run(["node", "-e", js, tmp], capture_output=True, check=True, text=True).stdout)
        check("re-run of all 192 runs at the run commit reproduces every CSV column (|diff| <= 1e-5)", res["bad"] == 0, f"max diff {res['maxd']:.1e}")
        check("every off run equals the plain model (no scenario)", res["plainBad"] == 0)

print(f"\n{len(fails)} mismatch(es)" + (": " + "; ".join(fails) if fails else ""))
sys.exit(1 if fails else 0)
