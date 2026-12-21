"""Independent numbers check for papers/02-rice-ban-replay (written separately from make_figures.py; shares no code with it).
Run from the repo root: python3 papers/02-rice-ban-replay/check_numbers.py
Recomputes every number from the raw files (output/main.csv, main.json, the manifest, BACI node flows, geography.js),
with its own CSV reading and its own Spearman/Pearson code, and compares with numbers.tex, the table files and the prose.
Prints every check and a list of prose numbers it could not tie to a source. Exit code 1 on any mismatch.
"""
import csv, json, math, os, re, subprocess, sys, hashlib
from collections import defaultdict
ROOT = os.getcwd()
Q = os.path.join(ROOT, "research/questions/02-rice-ban-replay"); P = os.path.join(ROOT, "papers/02-rice-ban-replay")
AC = os.path.join(ROOT, "projects/agentcountry")
exec(open(os.path.join(P, "check_lib.py")).read())
R = Report()

# ---------- raw inputs ----------
raw = open(os.path.join(Q, "output/main.csv"), "rb").read()
man = json.load(open(os.path.join(Q, "output/main.manifest.json")))
plan = json.load(open(os.path.join(Q, "main.json")))
R.eq("csv sha256 = manifest", hashlib.sha256(raw).hexdigest(), man["results_sha256"])
rows = list(csv.DictReader(open(os.path.join(Q, "output/main.csv"))))
R.eq("run count", len(rows), 24)
grid = plan["grid"]
R.eq("grid size", len(grid["production"]) * len(grid["severity"]) * len(grid["stocksCase"]) * len(grid["allocation"]), 24)

M = defaultdict(lambda: defaultdict(float)); fromIND = defaultdict(float)
for r in csv.DictReader(open(os.path.join(AC, "data/products/1006-usda_psd/node_flows.csv"))):
    if r["version"] != "corrected": continue
    y = int(r["year"]); M[y][r["to_node"]] += float(r["rate"])
    if y == 2022 and r["from_node"] == "IND": fromIND[r["to_node"]] += float(r["rate"])
exp22 = sum(float(r["rate"]) for r in csv.DictReader(open(os.path.join(AC, "data/products/1006-usda_psd/node_flows.csv"))) if r["version"] == "corrected" and r["year"] == "2022")
ind22 = sum(fromIND.values())

def node(js): return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)
geo = node("const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(g.nodes.map(n=>({id:n.id,name:n.name,c:n.countries.length}))))")
names = {g["id"]: g["name"] for g in geo}
excl = {p: node("const n=require('./simulation/js/network.js');process.stdout.write(JSON.stringify(n.buildNetwork(2022,{product:'1006',production:'%s'}).excluded))" % p) for p in ["usda_psd", "faostat"]}
sets = {p: sorted(i for i in M[2022] if M[2022][i] >= 1000 and i != "IND" and i not in excl[p]) for p in excl}
R.eq("same importer set both sources", sets["usda_psd"], sets["faostat"])
S = sets["usda_psd"]
obs = {i: ((M[2023][i] + M[2024][i]) / 2) / M[2022][i] - 1 for i in S}
expo = {i: -fromIND.get(i, 0.0) / M[2022][i] for i in S}

def ranks(v):
    order = sorted(range(len(v)), key=lambda k: v[k]); rk = [0.0] * len(v); i = 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[order[j + 1]] == v[order[i]]: j += 1
        for k in range(i, j + 1): rk[order[k]] = (i + j) / 2 + 1
        i = j + 1
    return rk
def pearson(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b)); den = math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b))
    return num / den
spear = lambda a, b: pearson(ranks(a), ranks(b))
O = [obs[i] for i in S]
rho_exp = spear([expo[i] for i in S], O)
runs = []
for r in rows:
    sim = [float(r["imp_" + i]) for i in S]
    runs.append(dict(p=r["production"], s=float(r["severity"]), st=r["stocksCase"], a=r["allocation"], rho=spear(sim, O), pear=pearson(sim, O),
                     cut=float(r["indiaExportCut"]), lost=float(r["lost"]), row=r))
cells = defaultdict(dict)
for x in runs: cells[(x["p"], x["s"], x["st"])][x["a"]] = x["rho"]
h1 = sum(x["rho"] > 0 for x in runs)
h2 = sum(max(c.values()) <= rho_exp + 0.10 for c in cells.values())
h3 = sum(max(c, key=c.get) == "history" and sorted(c.values())[-1] > sorted(c.values())[-2] for c in cells.values())
beats = sum(max(c.values()) > rho_exp + 0.10 for c in cells.values())
verdict = "SUPPORTED" if h1 >= 0.8 * 24 and h2 >= 6 and h3 >= 5 else ("NOT SUPPORTED" if h1 <= 12 or h2 <= 4 else "MIXED")
R.eq("H1 runs", h1, 2); R.eq("H2 cells", h2, 6); R.eq("H3 cells", h3, 5); R.eq("validation cells beating baseline", beats, 2)
R.eq("verdict", verdict, "NOT SUPPORTED")

# ---------- macros ----------
mac = read_macros(os.path.join(P, "tables/numbers.tex"))
f2 = lambda v: f"{v:.2f}".replace("-", "$-$")
def pc(v):
    k = round(100 * v); return "0\\%" if k == 0 else (f"+{k}\\%" if k > 0 else f"$-${-k}\\%")
med = lambda a: sorted(x["rho"] for x in runs if x["a"] == a)
def median(v): v = sorted(v); n = len(v); return (v[n // 2] + v[(n - 1) // 2]) / 2
ref = {x["a"]: x["row"] for x in runs if x["p"] == "usda_psd" and x["s"] == 0.45 and x["st"] == "none"}
pos = sorted(x["rho"] for x in runs if x["rho"] > 0)
want = {
    "NRuns": "24", "NImp": str(len(S)), "NRhoExp": f2(rho_exp),
    "NMedHistory": f2(median(med("history"))), "NMedNeed": f2(median(med("needFirst"))), "NMedPro": f2(median(med("proRata"))),
    "NRhoMin": f2(min(x["rho"] for x in runs)), "NRhoMax": f2(max(x["rho"] for x in runs)), "NPosLow": f2(pos[0]), "NPosHigh": f2(pos[1]),
    "NPearMin": f2(min(x["pear"] for x in runs)), "NPearMax": f2(max(x["pear"] for x in runs)),
    "NCutMaxDiff": f"{max(abs(x['cut'] - x['s']) for x in runs):.3f}",
    "NObsChina": pc(obs["CHN"]), "NObsSasia": pc(obs["SASIA"]), "NObsIdn": pc(obs["IDN"]), "NObsBra": pc(obs["BRA"]), "NObsSeasia": pc(obs["SEASIA"]),
    "NObsAndean": pc(obs["ANDEAN"]), "NObsCarib": pc(obs["CARIB"]), "NObsKor": pc(obs["KOR"]), "NObsWafr": pc(obs["WAFR"]), "NObsEafr": pc(obs["EAFR"]),
    "NObsMeast": pc(obs["MEAST"]), "NObsSau": pc(obs["SAU"]),
    "NShSasia": f"{-100 * expo['SASIA']:.0f}", "NShSau": f"{-100 * expo['SAU']:.0f}", "NShEafr": f"{-100 * expo['EAFR']:.0f}", "NShWafr": f"{-100 * expo['WAFR']:.0f}",
    "NShChina": f"{-100 * expo['CHN']:.0f}", "NShIdn": f"{-100 * expo['IDN']:.0f}",
    "NSimHistSasia": pc(float(ref["history"]["imp_SASIA"])), "NSimHistSau": pc(float(ref["history"]["imp_SAU"])), "NSimHistChina": pc(float(ref["history"]["imp_CHN"])),
    "NSimProMin": pc(min(float(ref["proRata"]["imp_" + i]) for i in S)), "NSimNeedMin": pc(min(float(ref["needFirst"]["imp_" + i]) for i in S)),
    "NHistZero": str(sum(abs(float(ref["history"]["imp_" + i])) < 0.0005 for i in S)),
    "NLostMin": f"{min(x['lost'] for x in runs):,.0f}", "NLostMax": f"{max(x['lost'] for x in runs):,.0f}",
    "NIndShare": f"{100 * ind22 / exp22:.0f}", "NCsvSha": man["results_sha256"], "NGitCommit": man["git_commit"][:7],
}
for k, v in want.items(): R.eq("macro " + k, mac.get(k), v)
R.true("no unchecked macros", set(mac) == set(want), str(set(mac) ^ set(want)))
# ---------- tables ----------
cellrows = [l for l in open(os.path.join(P, "tables/cells.tex")) if "&" in l]
order = [("usda_psd", 0.25, "none"), ("usda_psd", 0.25, "psd"), ("usda_psd", 0.45, "none"), ("usda_psd", 0.45, "psd"),
         ("faostat", 0.25, "none"), ("faostat", 0.25, "psd"), ("faostat", 0.45, "none"), ("faostat", 0.45, "psd")]
for line, key in zip(cellrows, order):
    c = cells[key]; best = max(c, key=c.get)
    cols = [x.strip() for x in line.replace("\\\\", "").split("&")]
    R.eq(f"cells row {key} label", cols[:3], [{"usda_psd": "USDA PSD", "faostat": "FAOSTAT"}[key[0]], f"{key[1]:.2f}", "PSD" if key[2] == "psd" else "none"])
    for j, a in enumerate(["proRata", "history", "needFirst"]):
        v = f2(c[a]); v = "\\textbf{" + v + "}" if a == best else v
        R.eq(f"cells {key} {a}", cols[3 + j], v)
    R.eq(f"cells {key} baseline", cols[6], f2(rho_exp))
    R.eq(f"cells {key} H2/H3/beats", cols[7:10], ["yes" if max(c.values()) <= rho_exp + 0.1 else "no", "yes" if best == "history" else "no", "yes" if max(c.values()) > rho_exp + 0.1 else "no"])
R.eq("cells rows", len(cellrows), 8)
prow = [l for l in open(os.path.join(P, "tables/places.tex")) if "&" in l]
R.eq("places rows", len(prow), len(S))
for line, i in zip(prow, sorted(S, key=lambda i: obs[i])):
    cols = [x.strip() for x in line.replace("\\\\", "").split("&")]
    R.eq(f"place {i}", cols, [names[i], f"{M[2022][i]:,.0f}", f"{-100 * expo[i]:.0f}\\%", pc(obs[i])] + [pc(float(ref[a]["imp_" + i])) for a in ["proRata", "history", "needFirst"]])
zero = [i for i in S if abs(float(ref["history"]["imp_" + i])) < 0.0005]
R.true("the places with no change under history bought <1% of their rice from India", all(-expo[i] < 0.01 for i in zero), str({i: round(-expo[i], 4) for i in zero}))
R.true("South Asia: large fall in both model (history) and data", obs["SASIA"] < -0.25 and float(ref["history"]["imp_SASIA"]) < -0.25)
R.true("West Africa is the largest importer and >50% from India", max(S, key=lambda i: M[2022][i]) == "WAFR" and -expo["WAFR"] > 0.5)
# ---------- verbatim plan text ----------
R.eq("hypothesis verbatim", tex_unescape(open(os.path.join(P, "tables/hypothesis.tex")).read().strip()), plan["hypothesis"])
items = re.findall(r"\\item (.*)", open(os.path.join(P, "tables/analysis_rules.tex")).read())
R.eq("analysis rules verbatim", [tex_unescape(x) for x in items], plan["analysis"])
# ---------- prose numbers ----------
tex = open(os.path.join(P, "main.tex")).read()
text = prose(tex, mac)
fx = plan["fixed"]
nreg = sum(1 for g in geo if g["c"] != 1); ncty = len(geo) - nreg
cnt = {g["id"]: g["c"] for g in geo}
ver = json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json")))
src = json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.source.json")))
nprod = len(re.search(r"kept only products ([0-9, ]+)\.", src["what"]).group(1).split(","))
years_checked = sorted(set(re.findall(r"20[12]\d", json.dumps(ver))))
ncells = len(cells)
claims = [
    ("places", "40 places: 19 single countries and 21 regions", f"{len(geo)} places: {ncty} single countries and {nreg} regions"),
    ("South Asia members", "Sri Lanka and four other countries", "Sri Lanka and four other countries" if cnt["SASIA"] == 7 else "WRONG"),
    ("Southeast Asia members", "the Philippines and seven others", "the Philippines and seven others" if cnt["SEASIA"] == 10 else "WRONG"),
    ("H1 abstract", "in only 2 of 24 runs", f"in only {h1} of {len(runs)} runs"), ("H1 abstract runs", "only 2 of 24 runs; median", f"only {h1} of {len(runs)} runs; median"),
    ("validation abstract", "more than 0.10 in only 2 of 8 comparison cells, where 5 were needed", f"more than 0.10 in only {beats} of {ncells} comparison cells, where 5 were needed"),
    ("H1 table", "at least 80% of 24 runs & 2 of 24", f"at least 80% of {len(runs)} runs & {h1} of {len(runs)}"),
    ("H2 text", "H2 held in 6 of 8 cells and H3 in 5 of 8", f"H2 held in {h2} of {ncells} cells and H3 in {h3} of {ncells}"),
    ("H2 table", "at least 6 of 8 cells & 6 of 8", f"at least 6 of 8 cells & {h2} of {ncells}"),
    ("H3 table", "at least 5 of 8 cells & 5 of 8", f"at least 5 of 8 cells & {h3} of {ncells}"),
    ("validation table", "at least 5 of 8 cells & 2 of 8", f"at least 5 of 8 cells & {beats} of {ncells}"),
    ("validation text", "It did so in 2 of 8 cells", f"It did so in {beats} of {ncells} cells"),
    ("rho range", "Across all 24 runs", f"Across all {len(runs)} runs"),
    ("two positive runs", "The two runs with", "The two runs with" if h1 == 2 else "WRONG"), ("two cells beat", "they are the two cells that", "they are the two cells that" if beats == 2 else "WRONG"),
    ("positive runs are need-first 0.45 no stocks", "both need-first runs at severity 0.45 without stocks", "both need-first runs at severity 0.45 without stocks" if all(x["a"] == "needFirst" and x["s"] == 0.45 and x["st"] == "none" for x in runs if x["rho"] > 0) and h1 == 2 else "WRONG"),
    ("rho below 0.1", "a rank correlation below 0.1", "a rank correlation below 0.1" if max(x["rho"] for x in runs) < 0.1 else "WRONG"),
    ("grid", "2 production sources (USDA PSD, FAOSTAT) $ $ 2 severities (0.25, 0.45) $ $ 2 stock cases (none, PSD) $ $ 3 allocation rules", f"{len(grid['production'])} production sources (USDA PSD, FAOSTAT) $ $ {len(grid['severity'])} severities ({min(grid['severity'])}, {max(grid['severity'])}) $ $ {len(grid['stocksCase'])} stock cases (none, PSD) $ $ {len(grid['allocation'])} allocation rules"),
    ("cells", "(8 cells, 3 runs each)", f"({ncells} cells, {len(runs) // ncells} runs each)"),
    ("importer threshold", "imported at least 1,000 tonnes a day in 2022", "imported at least 1,000 tonnes a day in 2022" if "M_2022 >= 1000 tonnes a day" in plan["analysis"][2] else "WRONG"),
    ("Australia below size limit (FAOSTAT exclusion)", "only Australia with FAOSTAT (it is below the size limit used below)", "only Australia with FAOSTAT (it is below the size limit used below)" if excl["faostat"] == ["AUS"] and excl["usda_psd"] == [] and M[2022]["AUS"] < 1000 else "WRONG"),
        ("timing", "the cut starts in month 2, lasts 14 months (July 2023 to September 2024), and is removed over 2 months; each run has 30 months", f"the cut starts in month {fx['startStep']}, lasts {fx['duration']} months (July 2023 to September 2024), and is removed over {fx['repair']} months; each run has {fx['steps']} months"),
    ("switching", "the \\emph{switching} setting, 0.4 here", f"the \\emph{{switching}} setting, {fx['switching']} here"),
    ("home priority", "home priority 0.5", f"home priority {fx['homePriority']}"),
    ("return rate", "return rate 0.3", f"return rate {fx['returnRate']}"),
    ("seller strength", "raised to the power 30", f"raised to the power {fx['sellerStrength']}"),
    ("spare", "spare capacity (3% of world production", f"spare capacity ({fx['spareShare'] * 100:.0f}% of world production"),
    ("filter products", "to 13 products", f"to {nprod} products"),
    ("BACI check years", "for all 8 years exactly", f"for all {len(years_checked)} years exactly"),
    ("severities 0.45/0.25", "Severity 0.45 is", "Severity 0.45 is"), ("severity 0.25", "Severity 0.25 is an", "Severity 0.25 is an"),
    ("H1 50% line", "at or below 50% of the runs", "at or below 50% of the runs" if "50% or fewer" in plan["analysis"][7] else "WRONG"),
    ("table fails line", "no (fails: $ $ 50%)", "no (fails: $ $ 50%)" if h1 <= 12 else "WRONG"),
    ("thresholds list", "The thresholds (0.10, 80%, 6 of 8, 5 of 8)", "The thresholds (0.10, 80%, 6 of 8, 5 of 8)" if "0.10, 80%, 6 of 8 and 5 of 8" in plan["analysis"][10] else "WRONG"),
    ("baseline + 0.10 (fig/table)", "baseline $+0.10$", "baseline $+0.10$"), ("validation margin", "more than 0.10 in $ $) in most cells", "more than 0.10 in $ $) in most cells"),
    ("severity 0.45 cell", "(USDA PSD production, severity 0.45, no stocks)", "(USDA PSD production, severity 0.45, no stocks)"),
    ("model change 3", "model change 3 (new products)", "model change 3 (new products)"),
    ("24 runs (AI use)", "ran the 24 runs", f"ran the {len(runs)} runs"),
    ("obs formula", "(M_{2023} + M_{2024})/M_{2022} - 1", "(M_{2023} + M_{2024})/M_{2022} - 1"),
    ("H1 threshold > 0", "$ > 0$", "$ > 0$"),
    ("places (abstract)", "between 40 places", f"between {len(geo)} places"),
    ("validation margin (table)", "beats baseline by more than 0.10 &", "beats baseline by more than 0.10 &" if "by more than 0.10 in rho" in plan["analysis"][8] else "WRONG"),
    ("validation need (figure)", "had to pass in at least 5 of 8 cells", "had to pass in at least 5 of 8 cells" if "at least 5 of the 8 cells" in plan["analysis"][8] else "WRONG"),
    ("half in obs formula", "{1}{2}", "{1}{2}"),
]
constants = [
    ("India's 2023--24", "event dates (USDA FAS, IFPRI)"), ("45% of its 2022 rice exports", "USDA FAS GAIN IN2023-0059, web-checked"),
    ("an assumed 25%", "plan notes: assumed lower case"), ("2022 to the mean of 2023 and 2024", "plan analysis rule 1"),
    ("On 20 July 2023", "USDA FAS"), ("``nearly 45 percent''", "USDA FAS quote"), ("in 2022, according", "USDA FAS"),
    ("In September 2024", "IFPRI 8 Nov 2024"), ("in October 2024", "IFPRI 8 Nov 2024"), ("in our model in 2022", "year"),
    ("the 2023 ban", "event year"), ("India's 2023 restrictions", "event year"), ("product 1006 (HS 100610--100640)", "change-3 doc"),
    ("HS17 release 202601", "BACI source record"), ("In 2022 no place", "year"), ("all on the 2022 network", "plan fixed year"),
    ("late 2022", "plan notes"), ("its total rice imports", ""), ("the observed 2023 or 2024", "plan hypothesis_status"),
    ("from 2022 to 2023--24", "plan"), ("2022 imports", "plan"), ("in 2022, leaving", "plan"), ("from September 2022", "plan notes (broken-rice ban)"),
    ("the 2022 baseline", "plan"), ("on 20 December 2026", "session date"), ("Opus 5.5", "model name"), ("Licence 2.0", "BACI licence"),
    ("CC BY 4.0", "PSD / FAOSTAT licence"), ("SHA-256", "hash name"), ("observed 2023--24", "plan"), ("the 2023 rice ban", "event"),
     ("2022 rice imports", "table caption"), ("mean of 2023--24", "caption"),
    ("Observed: BACI, 2022", "caption"), ("share of 2022 imports", "caption"), ("from 2022 to the mean", "abstract"),
    ("India's 2023--24 rice export", ""), ("the 2022 rice network", "plan year"),
]
unk = scan(R, text, claims, constants)
print("\n".join("OK   " + x for x in R.ok))
print("\n".join("BAD  " + x for x in R.bad))
print("Prose numbers not tied to a check or a listed source:", unk)
if unk: show_left(R, unk)
sys.exit(1 if R.bad or unk else 0)
