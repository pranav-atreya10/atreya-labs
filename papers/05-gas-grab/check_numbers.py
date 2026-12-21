"""Independent numbers check for papers/05-gas-grab (written separately from make_figures.py; shares no code with it).
Run from the repo root: python3 papers/05-gas-grab/check_numbers.py
Recomputes every number from output/main.csv, main.json, scenario.js, the manifest and geography.js, and compares with
numbers.tex, the table files and the prose. Exit code 1 on any mismatch or unchecked prose number.
"""
import csv, json, os, re, subprocess, sys, hashlib
ROOT = os.getcwd()
Q = os.path.join(ROOT, "research/questions/05-gas-grab"); P = os.path.join(ROOT, "papers/05-gas-grab"); AC = os.path.join(ROOT, "projects/agentcountry")
exec(open(os.path.join(P, "check_lib.py")).read())
R = Report()
raw = open(os.path.join(Q, "output/main.csv"), "rb").read()
man = json.load(open(os.path.join(Q, "output/main.manifest.json"))); plan = json.load(open(os.path.join(Q, "main.json")))
R.eq("csv sha256 = manifest", hashlib.sha256(raw).hexdigest(), man["results_sha256"])
rows = list(csv.DictReader(open(os.path.join(Q, "output/main.csv")))); R.eq("runs", len(rows), 24)
def node(js): return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)
geo = node("const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(g.nodes.map(n=>({id:n.id,name:n.name,c:n.countries.length,cs:n.countries}))))")
names = {g["id"]: g["name"] for g in geo}; G = {g["id"]: g for g in geo}
scen = open(os.path.join(Q, "scenario.js")).read()
EU = re.findall(r'"(\w+)"', re.search(r"const EUROPE = \[([^\]]*)\]", scen).group(1))
RICH = re.findall(r'"(\w+)"', re.search(r"const RICH_ASIA = \[([^\]]*)\]", scen).group(1))
R.eq("Europe nodes", sorted(EU), sorted(["FRA", "DEU", "GBR", "WEUR", "SEUR", "NORDIC", "BALTIC", "EEUR", "BALKAN"]))
R.eq("rich Asia", RICH, ["JPN", "KOR", "TWN", "CHN"])
R.true("priority scores 2 / 1 / 0", "[id, 2]" in scen and "[id, 1]" in scen)
R.true("window START+1..START+DURATION with START 2, DURATION 10, REPAIR 4", "START = 2, DURATION = 10, REPAIR = 4" in scen and "f.step >= START + 1 && f.step <= START + DURATION" in scen)
R.eq("SASIA members", sorted(G["SASIA"]["cs"]), sorted(["AF", "BD", "BT", "MV", "NP", "PK", "LK"]))
R.eq("SAFR members", sorted(G["SAFR"]["cs"]), sorted(["BW", "LS", "NA", "SZ"]))
k = lambda r: (r["production"], float(r["jump"]), r["rule"], float(r["termShare"]))
D = {k(r): r for r in rows}
s = lambda p, j, ru, t: float(D[(p, j, ru, t)]["shortShareSouthAsia"])
PR, JU, RU, TS = ["trade", "jodi_gas"], [0.3, 0.65], ["proRata", "priority"], [0.0, 0.4, 0.8]
h1 = sum(s(p, j, "priority", 0) > s(p, j, "proRata", 0) for p in PR for j in JU)
def h2ok(p, j, ru):
    a, b, c = (s(p, j, ru, t) for t in TS)
    return ((a > b > c) or max(a, b, c) < 0.001) and (c <= 0.5 * a or a < 0.001)
h2 = sum(h2ok(p, j, ru) for p in PR for j in JU for ru in RU)
mono = sum(s(p, j, ru, 0) > s(p, j, ru, 0.4) > s(p, j, ru, 0.8) for p in PR for j in JU for ru in RU)
h3 = sum(float(D[(p, 0.65, ru, 0.0)]["impEurope"]) > 0 and float(D[(p, 0.65, ru, 0.0)]["impSouthAsia"]) < 0 for p in PR for ru in RU)
verdict = "SUPPORTED" if h1 == 4 and h2 == 8 and h3 == 4 else ("NOT SUPPORTED" if (4 - h1) >= 3 or (8 - h2) >= 5 else "MIXED")
R.eq("H1", h1, 4); R.eq("H2 holding", h2, 1); R.eq("H2 first half (monotone) in all", mono, 8); R.eq("H3", h3, 4); R.eq("verdict", verdict, "NOT SUPPORTED")
val = [r for r in rows if float(r["jump"]) == 0.65]
band = sum(-0.36 <= float(r["impSouthAsia"]) <= -0.09 for r in val); eu_up = sum(float(r["impEurope"]) > 0 for r in val)
R.eq("validation in band", band, 6); R.eq("validation runs", len(val), 12); R.eq("Europe up", eu_up, 12)
R.eq("validation", "PASSES" if band > len(val) / 2 and eu_up == len(val) else "FAILS", "FAILS")
R.true("impSouthAsia == -shortShareSouthAsia in every run", all(abs(float(r["impSouthAsia"]) + float(r["shortShareSouthAsia"])) < 1e-4 for r in rows))
mac = read_macros(os.path.join(P, "tables/numbers.tex"))
cut = lambda p, j, ru: 1 - s(p, j, ru, 0.8) / s(p, j, ru, 0)
pro = [cut(p, j, "proRata") for p in PR for j in JU]; pri = [cut(p, j, "priority") for p in PR for j in JU]
vp = [float(r["impSouthAsia"]) for r in val if r["rule"] == "proRata"]
vq = [float(r["impSouthAsia"]) for r in val if r["rule"] == "priority" and float(r["termShare"]) < 0.8]
vq8 = [float(r["impSouthAsia"]) for r in val if r["rule"] == "priority" and float(r["termShare"]) == 0.8]
ex = sorted(set(r["excludedPlaces"] for r in rows))
want = {
    "NRuns": "24", "NInBand": str(band), "NNVal": str(len(val)),
    "NProCutMin": f"{100 * min(pro):.0f}", "NProCutMax": f"{100 * max(pro):.0f}", "NPriCutMin": f"{100 * min(pri):.0f}", "NPriCutMax": f"{100 * max(pri):.0f}",
    "NRatioTradePri": f"{s('trade', 0.65, 'priority', 0.8) / s('trade', 0.65, 'priority', 0.0):.2f}", "NRatioJodiPri": f"{s('jodi_gas', 0.65, 'priority', 0.8) / s('jodi_gas', 0.65, 'priority', 0.0):.2f}",
    "NSATradeProLow": f"{100 * s('trade', 0.3, 'proRata', 0):.1f}", "NSATradePriLow": f"{100 * s('trade', 0.3, 'priority', 0):.1f}",
    "NSATradeProHigh": f"{100 * s('trade', 0.65, 'proRata', 0):.1f}", "NSATradePriHigh": f"{100 * s('trade', 0.65, 'priority', 0):.1f}",
    "NFactorLow": f"{s('trade', 0.3, 'priority', 0) / s('trade', 0.3, 'proRata', 0):.1f}", "NFactorHigh": f"{s('trade', 0.65, 'priority', 0) / s('trade', 0.65, 'proRata', 0):.1f}",
    "NFactorJodiLow": f"{s('jodi_gas', 0.3, 'priority', 0) / s('jodi_gas', 0.3, 'proRata', 0):.1f}", "NFactorJodiHigh": f"{s('jodi_gas', 0.65, 'priority', 0) / s('jodi_gas', 0.65, 'proRata', 0):.1f}",
    "NProValMin": f"{-100 * max(vp):.0f}", "NProValMax": f"{-100 * min(vp):.0f}", "NPriValLowTermMin": f"{-100 * max(vq):.0f}", "NPriValLowTermMax": f"{-100 * min(vq):.0f}",
    "NPriValHighTerm": f"{-100 * sum(vq8) / len(vq8):.0f}",
    "NEuValMin": f"{100 * min(float(r['impEurope']) for r in val):.0f}", "NEuValMax": f"{100 * max(float(r['impEurope']) for r in val):.0f}",
    "NEuLostTradeZero": f"{float(D[('trade', 0.65, 'proRata', 0.0)]['lostEurope']):,.0f}", "NEuLostTradeHigh": f"{float(D[('trade', 0.65, 'proRata', 0.8)]['lostEurope']):,.0f}",
    "NSaLostTradeZero": f"{float(D[('trade', 0.65, 'proRata', 0.0)]['lostSouthAsia']):,.0f}", "NSaLostTradeHigh": f"{float(D[('trade', 0.65, 'proRata', 0.8)]['lostSouthAsia']):,.0f}",
    "NExclTrade": ", ".join(names[i] for i in ex[0].split("+")), "NNExclA": str(len(ex[0].split("+"))), "NNExclB": str(len(ex[1].split("+"))),
    "NCsvSha": man["results_sha256"], "NGitCommit": man["git_commit"][:7],
}
for kk, v in want.items(): R.eq("macro " + kk, mac.get(kk), v)
R.true("no unchecked macros", set(mac) == set(want), str(set(mac) ^ set(want)))
R.true("'about four times': factors between 3.5 and 4.5", all(3.5 <= s(p, j, "priority", 0) / s(p, j, "proRata", 0) <= 4.5 for p in PR for j in JU))
R.true("only priority 0.8 near -18% (within 5 points)", all(abs(x + 0.18) < 0.05 for x in vq8) and all(abs(x + 0.18) >= 0.05 for x in vp + vq))
R.true("proRata 0.65: some runs short of band, some in band ('a little too small in some runs')", any(x > -0.09 for x in vp) and any(-0.36 <= x <= -0.09 for x in vp))
R.true("priority low-term runs all beyond -36% ('far too large')", all(x < -0.36 for x in vq))
# series table
sr = [l for l in open(os.path.join(P, "tables/series_rows.tex")) if "&" in l]
i = 0
pc = lambda x: (f"+{100 * x:.1f}\\%" if x >= 0 else f"$-${-100 * x:.1f}\\%")
for p in PR:
    for j in JU:
        for ru in RU:
            cells = [c.strip() for c in sr[i].replace("\\\\", "").split("&")]; i += 1
            a, b, c = (s(p, j, ru, t) for t in TS)
            inb = str(sum(-0.36 <= float(D[(p, j, ru, t)]["impSouthAsia"]) <= -0.09 for t in TS)) if j == 0.65 else "--"
            R.eq(f"series {p} {j} {ru}", cells, ["JODI-Gas" if p == "jodi_gas" else "trade", f"{j:.2f}", ru, f"{100 * a:.1f}\\%", f"{100 * b:.1f}\\%", f"{100 * c:.1f}\\%",
                                                 f"{c / a:.2f}", "yes" if h2ok(p, j, ru) else "no", pc(float(D[(p, j, ru, 0.0)]["impEurope"])), inb])
lr = [l for l in open(os.path.join(P, "tables/lost_rows.tex")) if "&" in l]
i = 0
for p in PR:
    for ru in RU:
        for t in TS:
            r = D[(p, 0.65, ru, t)]; cells = [c.strip() for c in lr[i].replace("\\\\", "").split("&")]; i += 1
            R.eq(f"lost {p} {ru} {t}", cells, ["JODI-Gas" if p == "jodi_gas" else "trade", ru, f"{t:.1f}", f"{float(r['lostSouthAsia']):,.0f}", f"{float(r['lostEurope']):,.0f}",
                                               f"{float(r['lostByOthersChecked']):,.0f}", f"{float(r['lost']):,.0f}", names[r["hardestHit"]]])
exl = open(os.path.join(P, "tables/excluded.tex")).read()
for p in PR:
    e = [r["excludedPlaces"] for r in rows if r["production"] == p]; R.eq(f"one exclusion list for {p}", len(set(e)), 1)
    R.true(f"excluded list printed for {p}", (", ".join(names[x] for x in e[0].split("+")) + ".") in exl)
    R.true(f"SASIA, IND not excluded ({p})", "SASIA" not in e[0].split("+") and "IND" not in e[0].split("+"))
    R.true(f"USA and TUR excluded ({p}) and several European nodes", "USA" in e[0] and "TUR" in e[0] and sum(x in EU for x in e[0].split("+")) >= 3)
R.eq("hypothesis verbatim", tex_unescape(open(os.path.join(P, "tables/hypothesis.tex")).read().strip()), plan["hypothesis"])
R.eq("analysis rules verbatim", [tex_unescape(x) for x in re.findall(r"\\item (.*)", open(os.path.join(P, "tables/analysis_rules.tex")).read())], plan["analysis"])
text = prose(open(os.path.join(P, "main.tex")).read(), mac)
fx = plan["fixed"]; g = plan["grid"]
nreg = sum(1 for x in geo if x["c"] != 1); ncty = len(geo) - nreg
src = json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.source.json")))
nprod = len(re.search(r"kept only products ([0-9, ]+)\.", src["what"]).group(1).split(","))
nyears = len(set(re.findall(r"20[12]\d", json.dumps(json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json")))))))
doc = open(os.path.join(AC, "docs/model-changes-overnight.md")).read()
claims = [
    ("places", "between 40 places", f"between {len(geo)} places"), ("places split", "40 places: 19 single countries and 21 regions", f"{len(geo)} places: {ncty} single countries and {nreg} regions"),
    ("jumps", "by 30% or 65% for ten months on the 2021 network", f"by {g['jump'][0] * 100:.0f}% or {g['jump'][1] * 100:.0f}% for ten months on the {fx['year']} network"),
    ("terms", "0%, 40% or 80% of each route", ", ".join(f"{t * 100:.0f}%" for t in g["termShare"][:2]) + f" or {g['termShare'][2] * 100:.0f}% of each route"),
    ("half line passed", "line was passed in 1 of 8 series", f"line was passed in {h2} of 8 series"),
    ("band abstract", "between 9% and 36% in more than half of the 12 runs with the 65% jump", f"between 9% and 36% in more than half of the {len(val)} runs with the 65% jump"),
    ("spare", "spare capacity (3% of world production", f"spare capacity ({fx['spareShare'] * 100:.0f}% of world production"), ("home", "home priority 0.5", f"home priority {fx['homePriority']}"),
    ("switching", "buyers move 40% of their unfilled orders", f"buyers move {fx['switching'] * 100:.0f}% of their unfilled orders"), ("strength", "raised to the power 30", f"raised to the power {fx['sellerStrength']}"), ("return", "return rate 0.3", f"return rate {fx['returnRate']}"),
    ("jump timing", "(0.30 or 0.65) from month 2 for 10 months and returns to normal over 4 months; each run has 30 months", f"({g['jump'][0]:.2f} or {g['jump'][1]:.2f}) from month 2 for 10 months and returns to normal over 4 months; each run has {fx['steps']} months"),
    ("jump 0.65", "The jump of 0.65 is", "The jump of 0.65 is"), ("jump 0.30", "The jump of 0.30 is", "The jump of 0.30 is"),
    ("scores", "the nine European nodes score 2; Japan, South Korea, Taiwan and China score 1; everyone else 0", f"the nine European nodes score 2; Japan, South Korea, Taiwan and China score 1; everyone else 0" if len(EU) == 9 else "WRONG"),
    ("term shares", "A \\emph{termShare} of 0, 0.4 or 0.8", "A \\emph{termShare} of " + ", ".join(f"{t:g}" for t in g["termShare"][:2]) + f" or {g['termShare'][2]:g}"),
    ("product", "LNG is product 271111", f"LNG is product {fx['product']}"), ("filter", "to 13 products", f"to {nprod} products"), ("years", "for all 8 years exactly", f"for all {nyears} years exactly"),
    ("conversion", "converted at 1.38 million cubic metres per thousand tonnes", "converted at 1.38 million cubic metres per thousand tonnes" if "1.38 million m3 per thousand tonnes" in doc else "WRONG"),
    ("grade year", "In 2021 many places are graded poor", f"In {fx['year']} many places are graded poor"),
    ("grid", "2 production sources $ $ 2 jumps (0.30, 0.65) $ $ 2 sharing rules (proRata, priority) $ $ 3 term shares (0, 0.4, 0.8), all on the 2021 network", f"{len(g['production'])} production sources $ $ {len(g['jump'])} jumps ({g['jump'][0]:.2f}, {g['jump'][1]:.2f}) $ $ {len(g['rule'])} sharing rules (proRata, priority) $ $ {len(g['termShare'])} term shares (0, 0.4, 0.8), all on the {fx['year']} network"),
    ("target", "is set as the target at severity 0", f"is set as the target at severity {fx['severity']}" if fx["target"] == "SAFR" else "WRONG"),
    ("window", "(months 3 to 12, because goods take a month to arrive)", "(months 3 to 12, because goods take a month to arrive)"),
    ("AI saw 2019 run", "(a 2019 Hormuz closure)", "(a 2019 Hormuz closure)" if "2019, a 3-month Hormuz closure" in " ".join(plan["hypothesis_status"]) else "WRONG"),
    ("H2 fails", "H2 fails in 7 of its 8 series, which is 5 or more", f"H2 fails in {8 - h2} of its 8 series, which is 5 or more"),
    ("H1 tab", "(term share 0) & 4 of 4 cells", f"(term share 0) & {h1} of 4 cells"), ("H2 tab", "at least halve it & 1 of 8 series & \\textbf{no} (7 fail)", f"at least halve it & {h2} of 8 series & \\textbf{{no}} ({8 - h2} fail)"),
    ("H3 tab", "jump 0.65, term share 0: Europe's imports rise, South Asia's fall & 4 of 4 runs", f"jump 0.65, term share 0: Europe's imports rise, South Asia's fall & {h3} of 4 runs"),
    ("verdict tab", "H2 fails in $ $ 5 series", "H2 fails in $ $ 5 series"), ("check tab", "between -36% and -9% in more than half of the 12 jump-0.65 runs", f"between -36% and -9% in more than half of the {len(val)} jump-0.65 runs"),
    ("check tab 2", "Europe up in 12 of 12", f"Europe up in {eu_up} of {len(val)}"),
    ("H1 text jumps", "at the 30% jump, and", "at the 30% jump, and"), ("H1 text jumps 2", "at the 65% jump (production", "at the 65% jump (production"),
    ("H2 text", "80% contracts cut South Asia's shortage", "80% contracts cut South Asia's shortage"), ("series", "(production \\texttt{trade}, jump 0.65, priority)", "(production \\texttt{trade}, jump 0.65, priority)"),
    ("lost text", "In the 65% jump with production \\texttt{trade}", "In the 65% jump with production \\texttt{trade}"), ("lost text 2", "with 80% contracts, while", "with 80% contracts, while"),
    ("caption ratio", "Ratio: share at term 0.8 over share at term 0", "Ratio: share at term 0.8 over share at term 0"), ("caption europe", "at term share 0", "at term share 0"),
    ("caption band", "of the three jump-0.65 runs in the series, how many put South Asia's import change between -36% and -9%", "of the three jump-0.65 runs in the series, how many put South Asia's import change between -36% and -9%"),
    ("check text", "with the 65% jump, South Asia's imports had to fall by between 9% and 36% (half to double the EIA's 18%) in \\emph{more than half} of the 12 runs", f"with the 65% jump, South Asia's imports had to fall by between 9% and 36% (half to double the EIA's 18%) in \\emph{{more than half}} of the {len(val)} runs"),
    ("rose in all", "Europe's imports rose in all 12", f"Europe's imports rose in all {eu_up}"), ("only priority 80", "only priority with 80% contracts", "only priority with 80% contracts"),
    ("pass band", "(a factor of two either side), the 65% jump", "(a factor of two either side), the 65% jump"),
    ("fig caption", "black line: the EIA's observed -18%", "black line: the EIA's observed -18%"), ("fig caption 2", "Only the jump-0.65 runs", "Only the jump-0.65 runs"),
    ("lost caption", "in the jump-0.65 runs", "in the jump-0.65 runs"), ("who fig", "jump 0.65, production \\texttt{trade}", "jump 0.65, production \\texttt{trade}"),
    ("limits", "The 65% rise is the EIA's observed figure", "The 65% rise is the EIA's observed figure"), ("limits year", "graded poor for LNG in 2021", f"graded poor for LNG in {fx['year']}"),
    ("changes", "model changes 3 (new products), 5 (sharing rules), 7 (demand shocks) and 8 (term contracts)", "model changes 3 (new products), 5 (sharing rules), 7 (demand shocks) and 8 (term contracts)"),
    ("change headers", "(model change 7)", "(model change 7)"), ("change 5", "(model change 5)", "(model change 5)"), ("change 8", "(model change 8)", "(model change 8)"),
    ("ran", "ran the 24 runs", f"ran the {len(rows)} runs"),
    ("table header", "Term 0 & 0.4 & 0.8", "Term " + " & ".join(f"{t:g}" for t in g["termShare"])),
    ("80% abstract", "predicted: 80% contracts cut its shortage", "predicted: " + f"{g['termShare'][-1] * 100:.0f}% contracts cut its shortage"),
    ("80% H2 row", "and 80% contracts", f"and {g['termShare'][-1] * 100:.0f}% contracts"),
]
constants = [
    ("Russian pipeline gas in 2022", "event"), ("its 2022 check", "event year"), ("South Asia's LNG imports down 18% in 2022", "EIA Today in Energy 57000 (web-checked)"),
    ("In 2022 Europe", "event"), ("rose 65% from 2021", "EIA 57000"), ("imported 18% less", "EIA 57000"), ("about 18% lower LNG imports there", "IEA Gas Market Lessons (web-checked)"),
    ("nearly 20% of peak power load", "IEA"), ("a 17% fall in India's LNG imports", "IEA"), ("against the 2022 numbers", ""), ("2022 check", "name of the check"), ("in Europe's 2022 LNG imports", "EIA"),
    ("the real 2022 defaults", ""), ("HS17 release 202601", "BACI"), ("the EIA note on 2022", ""), ("the 2022 accounts", ""), ("The real 2022 market", ""),
    ("on 20 December 2026", "date"), ("Opus 5.5", "model"), ("Licence 2.0", "BACI"), ("SHA-256", ""),
]
unk = scan(R, text, claims, constants)
print("\n".join("OK   " + x for x in R.ok)); print("\n".join("BAD  " + x for x in R.bad))
print("Prose numbers not tied to a check or a listed source:", unk)
if unk: show_left(R, unk)
sys.exit(1 if R.bad or unk else 0)
