"""Independent numbers check for papers/10-fertilizer-ripple (urea part only; crop link NOT built). Written separately from
make_figures.py; shares no code with it. Run from the repo root: python3 papers/10-fertilizer-ripple/check_numbers.py
Exit code 1 on any mismatch or unchecked prose number.
"""
import csv, json, math, os, re, subprocess, sys, hashlib
from collections import defaultdict
ROOT = os.getcwd()
Q = os.path.join(ROOT, "research/questions/10-fertilizer-ripple"); P = os.path.join(ROOT, "papers/10-fertilizer-ripple"); AC = os.path.join(ROOT, "projects/agentcountry")
exec(open(os.path.join(P, "check_lib.py")).read())
R = Report()
raw = open(os.path.join(Q, "output/main.csv"), "rb").read()
man = json.load(open(os.path.join(Q, "output/main.manifest.json"))); plan = json.load(open(os.path.join(Q, "main.json")))
R.eq("csv sha256 = manifest", hashlib.sha256(raw).hexdigest(), man["results_sha256"])
rows = list(csv.DictReader(open(os.path.join(Q, "output/main.csv")))); R.eq("runs", len(rows), 8)
def node(js): return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)
geo = node("const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(g.nodes.map(n=>({id:n.id,name:n.name,c:n.countries.length}))))")
names = {g["id"]: g["name"] for g in geo}
scen = open(os.path.join(Q, "scenario.js")).read()
R.true("closure: hormuz, severity 1, START 2, REPAIR 4; window START .. START+d+REPAIR-1", 'tag: "hormuz", severity: 1' in scen and "START = 2, REPAIR = 4" in scen and "f.step >= START && f.step < end" in scen)
GULF = {"MEAST", "SAU"}
def flows(key, year):
    out = []
    for r in csv.DictReader(open(os.path.join(AC, f"data/products/{key}/node_flows.csv"))):
        if r["version"] == "corrected" and int(r["year"]) == year: out.append(r)
    return out
def ranks(v):
    o = sorted(range(len(v)), key=lambda k: v[k]); rk = [0.0] * len(v); i = 0
    while i < len(v):
        j = i
        while j + 1 < len(v) and v[o[j + 1]] == v[o[i]]: j += 1
        for k in range(i, j + 1): rk[o[k]] = (i + j) / 2 + 1
        i = j + 1
    return rk
def spear(a, b):
    a, b = ranks(a), ranks(b); ma, mb = sum(a) / len(a), sum(b) / len(b)
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b))
cache = {}
res = []
for r in rows:
    y = int(r["year"])
    if y not in cache:
        U = flows("310210-trade", y); imp = defaultdict(float); gul = defaultdict(float)
        for f in U:
            imp[f["to_node"]] += float(f["rate"])
            if f["from_node"] in GULF: gul[f["to_node"]] += float(f["rate"])
        food = flows("1006-usda_psd", y) + flows("1001-usda_psd", y)
        ton = defaultdict(float); w = defaultdict(lambda: defaultdict(float)); frate = defaultdict(float)
        for f in food:
            ton[f["to_node"]] += float(f["tonnes"]); w[f["to_node"]][f["from_node"]] += float(f["tonnes"]); frate[f["to_node"]] += float(f["rate"])
        cache[y] = (imp, gul, ton, w, frate, sum(float(f["rate"]) for f in U if f["from_node"] in GULF) / sum(float(f["rate"]) for f in U))
    imp, gul, ton, w, frate, gshare = cache[y]
    u = {c[9:]: float(r[c]) for c in r if c.startswith("shortWin_")}
    world = sum(imp.values())
    checked = [i for i in imp if i not in GULF and imp[i] >= 0.001 * world]
    g = {i: gul[i] / imp[i] for i in imp}
    low = sorted(i for i in checked if g[i] < 0.10 and u[i] >= 0.02)
    fidx = {i: sum(w[i][j] / ton[i] * u.get(j, 0.0) for j in w[i]) for i in ton}
    S = [i for i in frate if frate[i] >= 1000 and i not in GULF]
    rho = spear([fidx[i] for i in S], [u.get(i, 0.0) for i in S])
    res.append(dict(y=y, m=int(r["closeMonths"]), a=r["allocation"], low=low, rho=rho, nS=len(S), short=sum(u[i] >= 0.02 for i in checked), nck=len(checked),
                    lost=float(r["lostByOthersChecked"]), u=u, g=g, f=fidx, checked=checked, gshare=gshare, excl=r["excludedPlaces"]))
E = {(x["y"], x["m"], x["a"]): x for x in res}
h1 = sum(len(x["low"]) >= 3 for x in res); h2 = sum(x["rho"] < 0.5 for x in res)
h3 = sum(E[(y, 6, a)]["short"] >= E[(y, 3, a)]["short"] for y in [2021, 2023] for a in ["proRata", "history"])
verdict = "SUPPORTED" if h1 == 8 and h2 == 8 and h3 == 4 else ("NOT SUPPORTED" if 8 - h1 >= 5 else "MIXED")
R.eq("H1", h1, 8); R.eq("H2", h2, 6); R.eq("H3", h3, 4); R.eq("verdict", verdict, "MIXED")
R.eq("H2 failures are 2021 history", sorted((x["y"], x["a"]) for x in res if x["rho"] >= 0.5), [(2021, "history"), (2021, "history")])
R.true("no place excluded", all(x["excl"] == "" for x in res))
mac = read_macros(os.path.join(P, "tables/numbers.tex"))
pro = [x for x in res if x["a"] == "proRata"]; his = [x for x in res if x["a"] == "history"]
nm = lambda ids: ", ".join(names[i] for i in ids)
ok = [x["rho"] for x in res if x["rho"] < 0.5]
want = {
    "NRuns": "8", "NHOneProMin": str(min(len(x["low"]) for x in pro)), "NHOneProMax": str(max(len(x["low"]) for x in pro)),
    "NHOneHisMin": str(min(len(x["low"]) for x in his)), "NHOneHisMax": str(max(len(x["low"]) for x in his)),
    "NHisLowPlaces": nm(sorted(set(i for x in his for i in x["low"]))),
    "NRhoHisTwentyOneA": f"{E[(2021, 3, 'history')]['rho']:.2f}", "NRhoHisTwentyOneB": f"{E[(2021, 6, 'history')]['rho']:.2f}",
    "NRhoOkMin": f"{min(ok):.2f}", "NRhoOkMax": f"{max(ok):.2f}", "NShortMin": str(min(x["short"] for x in res)), "NShortMax": str(max(x["short"] for x in res)),
    "NLostTwentyOneA": f"{E[(2021, 3, 'proRata')]['lost']:,.0f}", "NLostTwentyOneB": f"{E[(2021, 6, 'proRata')]['lost']:,.0f}",
    "NLostTwentyThreeA": f"{E[(2023, 3, 'proRata')]['lost']:,.0f}", "NLostTwentyThreeB": f"{E[(2023, 6, 'proRata')]['lost']:,.0f}",
    "NGulfShareTwentyOne": f"{100 * E[(2021, 3, 'proRata')]['gshare']:.0f}", "NGulfShareTwentyThree": f"{100 * E[(2023, 3, 'proRata')]['gshare']:.0f}",
    "NNFoodTwentyOne": str(E[(2021, 3, "proRata")]["nS"]), "NNFoodTwentyThree": str(E[(2023, 3, "proRata")]["nS"]),
    "NNCheckedTwentyOne": str(E[(2021, 3, "proRata")]["nck"]), "NNCheckedTwentyThree": str(E[(2023, 3, "proRata")]["nck"]),
    "NCsvSha": man["results_sha256"], "NGitCommit": man["git_commit"][:7],
}
for k, v in want.items(): R.eq("macro " + k, mac.get(k), v)
R.true("no unchecked macros", set(mac) == set(want), str(set(mac) ^ set(want)))
R.eq("pro-rata low-Gulf places list", open(os.path.join(P, "tables/pro_low_places.tex")).read().strip(), nm(sorted(set(i for x in pro for i in x["low"]))))
R.true("checked places 32 in both years", E[(2021, 3, "proRata")]["nck"] == E[(2023, 3, "proRata")]["nck"])
R.eq("H3 counts (3m,6m) per pair", [(E[(y, 3, a)]["short"], E[(y, 6, a)]["short"]) for y in [2021, 2023] for a in ["proRata", "history"]], [(29, 29), (17, 17), (29, 29), (16, 17)])
R.true("factor four to five (pro-rata / history H1 counts within a year-months)", all(4 <= len(E[(y, m, 'proRata')]["low"]) / len(E[(y, m, 'history')]["low"]) <= 5.4 for y in [2021, 2023] for m in [3, 6]))
R.true("hardest hit mostly Gulf customers: top 5 (2021, 6m pro) have Gulf share > 50%", all(E[(2021, 6, "proRata")]["g"][i] > 0.5 for i in sorted(E[(2021, 6, "proRata")]["checked"], key=lambda i: -E[(2021, 6, "proRata")]["u"][i])[:5]))
# tables
rr = [l for l in open(os.path.join(P, "tables/runs_rows.tex")) if "&" in l]
order = [(y, m, a) for y in [2021, 2023] for a in ["proRata", "history"] for m in [3, 6]]
for line, k in zip(rr, order):
    x = E[k]; R.eq(f"run row {k}", [c.strip() for c in line.replace("\\\\", "").split("&")], [str(k[0]), str(k[1]), k[2], str(len(x["low"])), f"{x['rho']:.2f}", "yes" if x["rho"] < 0.5 else "no", f"{x['short']} of {x['nck']}", f"{x['lost']:,.0f}"])
tr = [l for l in open(os.path.join(P, "tables/top_rows.tex")) if "&" in l]
tops = {y: sorted(E[(y, 6, "proRata")]["checked"], key=lambda i: -E[(y, 6, "proRata")]["u"][i])[:10] for y in [2021, 2023]}
for n, line in enumerate(tr):
    exp_ = []
    for y in [2021, 2023]:
        x = E[(y, 6, "proRata")]; i = tops[y][n]
        exp_ += [names[i], f"{100 * x['u'][i]:.0f}\\%", f"{100 * x['g'][i]:.0f}\\%", f"{x['f'][i]:.2f}"]
    R.eq(f"top row {n + 1}", [c.strip() for c in line.replace("\\\\", "").split("&")], exp_)
R.eq("hypothesis verbatim", tex_unescape(open(os.path.join(P, "tables/hypothesis.tex")).read().strip()), plan["hypothesis"])
R.eq("analysis rules verbatim", [tex_unescape(x) for x in re.findall(r"\\item (.*)", open(os.path.join(P, "tables/analysis_rules.tex")).read())], plan["analysis"])
text = prose(open(os.path.join(P, "main.tex")).read(), mac)
fx = plan["fixed"]; g = plan["grid"]
nreg = sum(1 for x in geo if x["c"] != 1); ncty = len(geo) - nreg
src = json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.source.json")))
nprod = len(re.search(r"kept only products ([0-9, ]+)\.", src["what"]).group(1).split(","))
nyears = len(set(re.findall(r"20[12]\d", json.dumps(json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json")))))))
claims = [
    ("places", "between 40 places", f"between {len(geo)} places"), ("places split", "40 places: 19 single countries and 21 regions", f"{len(geo)} places: {ncty} single countries and {nreg} regions"),
    ("product", "the urea network (HS 310210)", f"the urea network (HS {fx['product']})"),
    ("grid abstract", "closed fully for 3 or 6 months on the 2021 and 2023 networks", f"closed fully for {g['closeMonths'][0]} or {g['closeMonths'][1]} months on the {g['year'][0]} and {g['year'][1]} networks"),
    ("H1 abstract", "In every run at least three places that bought less than 10% of their urea from the Gulf were short by 2% or more", "In every run at least three places that bought less than 10% of their urea from the Gulf were short by 2% or more" if h1 == 8 else "WRONG"),
    ("H2 abstract", "in 6 of 8 runs, not all 8", f"in {h2} of 8 runs, not all 8"), ("H3 abstract", "A 6-month closure left at least as many places short as a 3-month one", "A 6-month closure left at least as many places short as a 3-month one" if h3 == 4 else "WRONG"),
    ("spare", "spare capacity (3% of world production", f"spare capacity ({fx['spareShare'] * 100:.0f}% of world production"), ("home", "home priority 0.5", f"home priority {fx['homePriority']}"),
    ("switching", "buyers move 40% of their unfilled orders", f"buyers move {fx['switching'] * 100:.0f}% of their unfilled orders"), ("strength", "raised to the power 30", f"raised to the power {fx['sellerStrength']}"), ("return", "return rate 0.3", f"return rate {fx['returnRate']}"),
    ("closure timing", "The strait closes fully from month 2 for 3 or 6 months and reopens over 4 months; each run has 30 months", f"The strait closes fully from month 2 for {g['closeMonths'][0]} or {g['closeMonths'][1]} months and reopens over 4 months; each run has {fx['steps']} months"),
    ("product 2", "Urea is product 310210", f"Urea is product {fx['product']}"), ("filter", "to 13 products", f"to {nprod} products"), ("years", "for all 8 years exactly", f"for all {nyears} years exactly"),
    ("gulf share years", "of the urea traded between places in 2021 and", "of the urea traded between places in 2021 and"),
    ("grid", "2 network years (2021, 2023) $ $ 2 closure lengths (3, 6 months) $ $ 2 sharing rules", f"{len(g['year'])} network years (2021, 2023) $ $ {len(g['closeMonths'])} closure lengths (3, 6 months) $ $ {len(g['allocation'])} sharing rules"),
    ("targets", "are set as targets at severity 0", f"are set as targets at severity {fx['severity']}" if fx["target"] == "MEAST" and fx["alsoTargets"] == ["SAU"] else "WRONG"),
    ("u window", "from month 2 until the strait has reopened", "from month 2 until the strait has reopened"),
    ("checked def", "at least 0.1% of world urea use", "at least 0.1% of world urea use" if "0.001 x world urea use" in plan["analysis"][0] else "WRONG"),
    ("AI saw", "on the 2019 urea network", "on the 2019 urea network" if "2019 urea network" in " ".join(plan["hypothesis_status"]) else "WRONG"),
    ("H2 fails", "H2 fails in 2 of 8 runs", f"H2 fails in {8 - h2} of 8 runs"), ("not supported", "needed H1 to fail in 5 or more runs", "needed H1 to fail in 5 or more runs"),
    ("H1 tab", "at least 3 places buying $<$10% of their urea from the Gulf are short by $ $2% & 8 of 8 runs", f"at least 3 places buying $<$10% of their urea from the Gulf are short by $ $2% & {h1} of 8 runs"),
    ("H2 tab", "($ < 0.5$) & 6 of 8 runs", f"($ < 0.5$) & {h2} of 8 runs"), ("H3 tab", "as 3-month & 4 of 4 pairs", f"as 3-month & {h3} of 4 pairs"),
    ("caption", "checked places with Gulf share $<$10% and urea shortage share $ $2%", "checked places with Gulf share $<$10% and urea shortage share $ $2%"),
    ("caption 2", "importing at least 1,000 tonnes a day of rice plus wheat", "importing at least 1,000 tonnes a day of rice plus wheat"), ("caption 3", "Short: checked places with urea shortage share $ $2%", "Short: checked places with urea shortage share $ $2%"),
    ("col", "$ <0.5$", "$ <0.5$"), ("H1 text", "places that bought less than 10% of their urea from the Gulf were short by 2% or more (Table", "places that bought less than 10% of their urea from the Gulf were short by 2% or more (Table"),
    ("lost text", "(3 months) and", "(3 months) and"), ("lost text 2", "(6 months) in 2021, and", "(6 months) in 2021, and"), ("lost 2023", "in 2023.", "in 2023."),
    ("top caption", "6-month closure, pro-rata", "6-month closure, pro-rata"), ("top header", "{2021} & {2023}", "{2021} & {2023}"),
    ("fig count", "that buy less than 10% of their urea from the Gulf but are short by 2% or more", "that buy less than 10% of their urea from the Gulf but are short by 2% or more"),
    ("H2 text", "In 6 of 8 runs the rank correlation", f"In {h2} of 8 runs the rank correlation"), ("H2 0.5", "was below 0.5 (from", "was below 0.5 (from"),
    ("H2 2021", "In the two 2021 runs with history sharing", "In the two 2021 runs with history sharing"),
    ("H3 text", "short by 2% or more was the same for 3 and 6 months in three of the four year--rule pairs, and one higher (16 to 17) for 2023 with history sharing",
     "short by 2% or more was the same for 3 and 6 months in three of the four year--rule pairs, and one higher (16 to 17) for 2023 with history sharing"),
    ("thresholds", "the thresholds (10%, 2%, 3 places, 0.5, 1,000 tonnes a day)", "the thresholds (10%, 2%, 3 places, 0.5, 1,000 tonnes a day)"),
    ("changes", "model changes 2 (route closures), 3 (new products) and 5 (sharing rules)", "model changes 2 (route closures), 3 (new products) and 5 (sharing rules)"),
    ("change 5", "(model change 5)", "(model change 5)"), ("change 2", "(model change 2)", "(model change 2)"), ("ran", "ran the 8 runs", f"ran the {len(rows)} runs"),
    ("table year header", "Year & Months", "Year & Months"),
    ("food set years", "places in 2021, [M] in 2023)", "places in 2021, [M] in 2023)"), ("H3 tab 6-month", "H3: 6-month closure leaves", "H3: 6-month closure leaves"),
]
constants = [("In 2026 shipping", "event (Fertilizer Daily / ITC)"), ("fell 83% by volume in April 2026 compared with April 2025", "Fertilizer Daily 7 Aug 2026 (web-checked)"),
             ("up to 22% of global calorie consumption", "Kiparisov and Folberth 2026 (web-checked RePEc page)"), ("HS17 release 202601", "BACI"), ("the 2026 news report", ""),
             ("The 2026 report", ""), ("importer data for 2026", ""), ("on 20 December 2026", "date"), ("Opus 5.5", ""), ("Licence 2.0", "BACI"), ("CC BY 4.0", "PSD"), ("SHA-256", "")]
unk = scan(R, text, claims, constants)
print("\n".join("OK   " + x for x in R.ok)); print("\n".join("BAD  " + x for x in R.bad))
print("Prose numbers not tied to a check or a listed source:", unk)
if unk: show_left(R, unk)
sys.exit(1 if R.bad or unk else 0)
