"""Independent numbers check for papers/08-nowhere-to-switch-test (HS 811292 bundle, NOT gallium). Written separately from
make_figures.py; shares no code with it. Run from the repo root: python3 papers/08-nowhere-to-switch-test/check_numbers.py
Exit code 1 on any mismatch or unchecked prose number.
"""
import csv, json, os, re, subprocess, sys, hashlib
from collections import defaultdict
ROOT = os.getcwd()
Q = os.path.join(ROOT, "research/questions/08-nowhere-to-switch-test"); P = os.path.join(ROOT, "papers/08-nowhere-to-switch-test"); AC = os.path.join(ROOT, "projects/agentcountry")
exec(open(os.path.join(P, "check_lib.py")).read())
R = Report()
raw = open(os.path.join(Q, "output/main.csv"), "rb").read()
man = json.load(open(os.path.join(Q, "output/main.manifest.json"))); plan = json.load(open(os.path.join(Q, "main.json")))
R.eq("csv sha256 = manifest", hashlib.sha256(raw).hexdigest(), man["results_sha256"])
rows = list(csv.DictReader(open(os.path.join(Q, "output/main.csv")))); R.eq("runs", len(rows), 12)
def node(js): return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)
geo = node("const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(g.nodes.map(n=>({id:n.id,name:n.name,c:n.countries.length}))))")
names = {g["id"]: g["name"] for g in geo}
rg_default = node("const o=require('./simulation/js/oil-network.js');process.stdout.write(JSON.stringify(o.ROUTE_GROWTH))")
D = {(float(r["severity"]), float(r["routeGrowth"]), int(r["stockDays"])): r for r in rows}
SE, RG, SD = [0.5, 0.9], [1.2, 1.5, 3.0], [0, 60]
se = lambda s, g, k: float(D[(s, g, k)]["shortElsewhere"]); ps = lambda s, g, k: float(D[(s, g, k)]["passShare"])
R.true("passShare = shortElsewhere / chinaLost", all(abs(float(r["passShare"]) - float(r["shortElsewhere"]) / float(r["chinaLost"])) < 1e-5 for r in rows))
h1 = [ps(s, 1.2, 0) > 0.5 for s in SE]
h2 = {(s, k): (se(s, 1.2, k) > se(s, 1.5, k) > se(s, 3.0, k)) or max(se(s, g, k) for g in RG) < 0.001 for s in SE for k in SD}
h3 = {(s, g): se(s, g, 60) <= 0.75 * se(s, g, 0) or se(s, g, 0) < 0.001 for s in SE for g in RG}
verdict = "SUPPORTED" if all(h1) and all(h2.values()) and all(h3.values()) else ("NOT SUPPORTED" if not any(h1) and not all(h2.values()) else "MIXED")
R.eq("H1", h1, [True, True]); R.eq("H2 series", sum(h2.values()), 3); R.eq("H2 failing series", [k for k, v in h2.items() if not v], [(0.5, 60)]); R.eq("H3", sum(h3.values()), 6); R.eq("verdict", verdict, "MIXED")
f = defaultdict(float); imp = defaultdict(float); fromc = defaultdict(float)
for r in csv.DictReader(open(os.path.join(AC, "data/products/811292-trade/node_flows.csv"))):
    if r["version"] == "corrected" and r["year"] == "2022":
        x = float(r["rate"]); f[r["from_node"]] += x; imp[r["to_node"]] += x
        if r["from_node"] == "CHN": fromc[r["to_node"]] += x
W = sum(f.values())
cuts = [1 - se(s, g, 60) / se(s, g, 0) for s in SE for g in RG]; rgc = [1 - se(s, 3.0, 0) / se(s, 1.2, 0) for s in SE]
mac = read_macros(os.path.join(P, "tables/numbers.tex"))
want = {
    "NRuns": "12", "NChnShare": f"{100 * f['CHN'] / W:.0f}", "NBraShare": f"{100 * f['BRA'] / W:.0f}", "NDeuShare": f"{100 * f['DEU'] / W:.0f}", "NUsaShare": f"{100 * f['USA'] / W:.0f}",
    "NWorldKg": f"{W:,.0f}", "NPassLowSev": f"{ps(0.5, 1.2, 0):.2f}", "NPassHighSev": f"{ps(0.9, 1.2, 0):.2f}", "NPassLowSevMax": f"{ps(0.5, 3.0, 0):.2f}", "NPassHighSevMax": f"{ps(0.9, 3.0, 0):.2f}",
    "NRgCutMin": f"{100 * min(rgc):.0f}", "NRgCutMax": f"{100 * max(rgc):.0f}", "NStockCutMin": f"{100 * min(cuts):.0f}", "NStockCutMax": f"{100 * max(cuts):.0f}",
    "NHTwoA": f"{se(0.5, 1.2, 60):.1f}", "NHTwoB": f"{se(0.5, 1.5, 60):.1f}", "NHTwoC": f"{se(0.5, 3.0, 60):.1f}",
    "NPlacesA": D[(0.5, 1.2, 60)]["placesShort"], "NPlacesC": D[(0.5, 3.0, 60)]["placesShort"],
    "NSasiaFromChn": f"{100 * fromc['SASIA'] / imp['SASIA']:.1f}", "NKorFromChn": f"{100 * fromc['KOR'] / imp['KOR']:.0f}", "NEasiaFromChn": f"{100 * fromc['EASIA'] / imp['EASIA']:.0f}", "NIndFromChn": f"{100 * fromc['IND'] / imp['IND']:.0f}",
    "NIndHardMin": f"{100 * min(float(r['hardestShare']) for r in rows):.0f}", "NIndHardMax": f"{100 * max(float(r['hardestShare']) for r in rows):.0f}",
    "NHighSevStockPass": f"{ps(0.9, 1.2, 60):.2f}", "NHighSevStockPassMax": f"{ps(0.9, 3.0, 60):.2f}",
    "NCsvSha": man["results_sha256"], "NGitCommit": man["git_commit"][:7],
}
for k, v in want.items(): R.eq("macro " + k, mac.get(k), v)
R.true("no unchecked macros", set(mac) == set(want), str(set(mac) ^ set(want)))
R.true("India hardest hit in every run", all(r["hardestHit"] == "IND" for r in rows))
R.true("0.9 with stocks: pass between 0.20 and 0.30, max at 1.2", min(ps(0.9, g, 60) for g in RG) == ps(0.9, 3.0, 60) and max(ps(0.9, g, 60) for g in RG) == ps(0.9, 1.2, 60))
R.true("0.5 with stocks: almost removed (<2% of no-stock shortage)", all(se(0.5, g, 60) < 0.02 * se(0.5, g, 0) for g in RG))
R.true("places short rises 6->7->8 in failing series", [int(D[(0.5, g, 60)]["placesShort"]) for g in RG] == [6, 7, 8])
R.true("exactly three places buy >90% from China: EASIA, KOR, SASIA", sorted(i for i in imp if fromc[i] / imp[i] > 0.9) == ["EASIA", "KOR", "SASIA"], str(sorted((i, round(fromc[i] / imp[i], 3)) for i in imp if fromc[i] / imp[i] > 0.9)))
R.eq("route growth default", rg_default, 3)
R.true("no place excluded", all(r["excludedPlaces"] == "" for r in rows))
# tables
rr = [l for l in open(os.path.join(P, "tables/runs_rows.tex")) if "&" in l]; i = 0
for s in SE:
    for k in SD:
        for g in RG:
            r = D[(s, g, k)]; c = [x.strip() for x in rr[i].replace("\\\\", "").split("&")]; i += 1
            R.eq(f"run {s} {g} {k}", c, [f"{s:.1f}", f"{g:g}", str(k), f"{float(r['chinaLost']):,.0f}", f"{float(r['shortElsewhere']):,.1f}", f"{float(r['passShare']):.3f}", r["placesShort"], f"{names[r['hardestHit']]} ({100 * float(r['hardestShare']):.0f}\\%)"])
tr = [l for l in open(os.path.join(P, "tables/trade_rows.tex")) if "&" in l]
te = sorted(f, key=lambda x: -f[x])[:6]; ti = sorted(imp, key=lambda x: -imp[x])[:6]
for line, a, b in zip(tr, te, ti):
    R.eq(f"trade row {a}/{b}", [x.strip() for x in line.replace("\\\\", "").split("&")], [names[a], f"{100 * f[a] / W:.0f}\\%", names[b], f"{100 * imp[b] / W:.0f}\\%", f"{100 * fromc[b] / imp[b]:.0f}\\%"])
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
    ("severities", "China cut its exports by 50% or 90% for 12 months", f"China cut its exports by {g['severity'][0] * 100:.0f}% or {g['severity'][1] * 100:.0f}% for {fx['duration']} months"),
    ("growth", "could grow to 1.2, 1.5 or 3 times", "could grow to " + ", ".join(f"{x:g}" for x in g["routeGrowth"][:2]) + f" or {g['routeGrowth'][2]:g} times"),
    ("stocks", "held 0 or 60 days of stocks", f"held {g['stockDays'][0]} or {g['stockDays'][1]} days of stocks"),
    ("rg abstract", "from 1.2 to 3 times) and, in one series", "from 1.2 to 3 times) and, in one series" if sum(not v for v in h2.values()) == 1 else "WRONG"),
    ("bundle code", "HS code 811292, which bundles seven metals", f"HS code {fx['product']}, which bundles seven metals"), ("CEPII 2022", "In CEPII BACI for 2022", f"In CEPII BACI for {fx['year']}"),
    ("spare", "spare capacity (3% of world production", f"spare capacity ({fx['spareShare'] * 100:.0f}% of world production"), ("home", "home priority 0.5", f"home priority {fx['homePriority']}"),
    ("switching", "buyers move 40% of their unfilled orders", f"buyers move {fx['switching'] * 100:.0f}% of their unfilled orders"), ("strength", "raised to the power 30", f"raised to the power {fx['sellerStrength']}"), ("return", "return rate 0.3", f"return rate {fx['returnRate']}"),
    ("timing", "(0.5 or 0.9), from month 2 for 12 months, then back over 4 months; each run has 30 months", f"({g['severity'][0]} or {g['severity'][1]}), from month {fx['startStep']} for {fx['duration']} months, then back over {fx['repair']} months; each run has {fx['steps']} months"),
    ("rg values", "(1.2, 1.5 or 3 times; 3 is the model's usual value)", f"(1.2, 1.5 or 3 times; {rg_default} is the model's usual value)"),
    ("product", "Product 811292 is measured", "Product 811292 is measured"), ("filter", "to 13 products", f"to {nprod} products"), ("years", "for all 8 years exactly", f"for all {nyears} years exactly"),
    ("world trade year", "In 2022 the bundle's trade", f"In {fx['year']} the bundle's trade"), ("stocks", "(0 or 60, \\textbf{assumed})", "(0 or 60, \\textbf{assumed})"),
    ("table caption year", "HS 811292 in BACI, 2022", "HS 811292 in BACI, 2022"),
    ("grid", "2 severities (0.5, 0.9, both \\textbf{assumed}) $ $ 3 route-growth caps (1.2, 1.5, 3) $ $ 2 stock levels (0, 60 days), all on the 2022 network", f"{len(g['severity'])} severities (0.5, 0.9, both \\textbf{{assumed}}) $ $ {len(g['routeGrowth'])} route-growth caps (1.2, 1.5, 3) $ $ {len(g['stockDays'])} stock levels (0, 60 days), all on the {fx['year']} network"),
    ("AI saw", "of HS 811292 in 2022", "of HS 811292 in 2022"),
    ("H1 tab", "route growth 1.2, no stocks: passShare $>$ 0.5 at both severities", "route growth 1.2, no stocks: passShare $>$ 0.5 at both severities"),
    ("H2 tab", "in every series & 3 of 4 series", f"in every series & {sum(h2.values())} of 4 series"), ("H3 tab", "H3: 60 days of stocks cut shortage elsewhere by at least 25% & 6 of 6 pairs", f"H3: 60 days of stocks cut shortage elsewhere by at least 25% & {sum(h3.values())} of 6 pairs"),
    ("short def", "short by at least 2% of their use in some month", "short by at least 2% of their use in some month"),
    ("H1 text", "With routes able to grow only 20% and no stocks", "With routes able to grow only 20% and no stocks"), ("H1 cuts", "at the 50% cut, and", "at the 50% cut, and"), ("H1 cuts 2", "at the 90% cut (Table", "at the 90% cut (Table"),
    ("rg text", "Raising route growth from 1.2 to 3 cut", "Raising route growth from 1.2 to 3 cut"), ("spare 3 again", "small (3% of world production)", f"small ({fx['spareShare'] * 100:.0f}% of world production)"),
    ("H2 fail", "at the 50% cut with 60 days of stocks", "at the 50% cut with 60 days of stocks"),
    ("H3 text", "they almost removed the 50% cut, and at the 90% cut", "they almost removed the 50% cut, and at the 90% cut"),
    ("12-month", "a 12-month cut of half of China's exports is mostly bridged by two months of stocks", f"a {fx['duration']}-month cut of half of China's exports is mostly bridged by two months of stocks"),
    ("caption", "Dotted line: the 0.5 of H1", "Dotted line: the 0.5 of H1"), ("8-digit", "national 8-digit codes", "national 8-digit codes"),
    ("limits", "60 days for every place, and cuts of 50% and 90%", "60 days for every place, and cuts of 50% and 90%"), ("thresholds", "the 0.5 and 25% thresholds", "the 0.5 and 25% thresholds"),
    ("changes", "model change 3 (new products) and model change 6", "model change 3 (new products) and model change 6"), ("ran", "ran the 12 runs", f"ran the {len(rows)} runs"),
    ("Sixty", "Sixty days of stocks", "Sixty days of stocks"),
    ("caption runs", "All 12 runs", f"All {len(rows)} runs"), ("three places 90", "Three places bought more than 90% of their imports", "Three places bought more than 90% of their imports"),
]
constants = [("as China did with gallium from 2023", "USGS"), ("accounted for 99% of worldwide primary low-purity gallium", "USGS MCS 2025 (web-checked)"), ("in August 2023", "USGS"),
             ("in December 2024", "USGS"), ("fell 94% in 2025 from 2024", "CSIS 11 May 2026 (web-checked)"), ("below 5% from about 38% in 2022", "CSIS"), ("in April 2026", "CSIS"),
             ("HS code 811292 (gallium", ""), ("HS 811292", ""), ("HS17 release 202601", "BACI"), ("August 2023 controls", "USGS"), ("on 20 December 2026", "date"), ("Opus 5.5", ""), ("Licence 2.0", "BACI"), ("SHA-256", "")]
unk = scan(R, text, claims, constants)
print("\n".join("OK   " + x for x in R.ok)); print("\n".join("BAD  " + x for x in R.bad))
print("Prose numbers not tied to a check or a listed source:", unk)
if unk: show_left(R, unk)
sys.exit(1 if R.bad or unk else 0)
