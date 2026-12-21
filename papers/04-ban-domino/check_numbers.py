"""Independent numbers check for papers/04-ban-domino (written separately from make_figures.py; shares no code with it).
Run from the repo root: python3 papers/04-ban-domino/check_numbers.py
Recomputes every number from output/main.csv, main.json, scenario.js, the manifest, BACI node flows and geography.js,
and compares with numbers.tex, the table files and the prose. Exit code 1 on any mismatch or unchecked prose number.
"""
import csv, json, os, re, subprocess, sys, hashlib
from collections import defaultdict
ROOT = os.getcwd()
Q = os.path.join(ROOT, "research/questions/04-ban-domino"); P = os.path.join(ROOT, "papers/04-ban-domino"); AC = os.path.join(ROOT, "projects/agentcountry")
exec(open(os.path.join(P, "check_lib.py")).read())
R = Report()
raw = open(os.path.join(Q, "output/main.csv"), "rb").read()
man = json.load(open(os.path.join(Q, "output/main.manifest.json"))); plan = json.load(open(os.path.join(Q, "main.json")))
R.eq("csv sha256 = manifest", hashlib.sha256(raw).hexdigest(), man["results_sha256"])
rows = list(csv.DictReader(open(os.path.join(Q, "output/main.csv"))))
R.eq("runs", len(rows), 48)
def node(js): return json.loads(subprocess.run(["node", "-e", js], cwd=AC, capture_output=True, text=True, check=True).stdout)
geo = node("const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(g.nodes.map(n=>({id:n.id,name:n.name,c:n.countries.length}))))")
names = {g["id"]: g["name"] for g in geo}
scen = open(os.path.join(Q, "scenario.js")).read()
peers = {}
for p in ["1006", "1001"]:
    m = re.search(r'"%s":\s*\[([^\]]*)\]' % p, scen); peers[p] = re.findall(r'"(\w+)"', m.group(1))
R.true("ban length 6 and cut 0.5 in scenario", "length: 6, cut: 0.5" in scen)
key = lambda r: (r["product"], r["stocksCase"], float(r["theta"]), int(r["kPeers"]))
D = {key(r): r for r in rows}
B = lambda p, s, t, k: int(D[(p, s, t, k)]["bans"])
TH, KS, ST, PR = [0.005, 0.02, 0.05], [1, 2, 3, 99], ["none", "psd"], ["1006", "1001"]
mono = sum(B(p, s, 0.005, k) >= B(p, s, 0.02, k) >= B(p, s, 0.05, k) for p in PR for k in KS for s in ST)
ends = {(p, s): B(p, s, 0.005, 1) >= len(peers[p]) / 2 and B(p, s, 0.05, 99) <= 1 for p in PR for s in ST}
h2 = sum(B("1006", "psd", t, k) <= 1 for t in [0.02, 0.05] for k in KS)
h3 = sum(B(p, "psd", t, k) <= B(p, "none", t, k) for p in PR for t in TH for k in KS)
H1 = mono == 16 and sum(ends.values()) >= 3
verdict = "SUPPORTED" if H1 and h2 == 8 and h3 == 24 else ("NOT SUPPORTED" if (8 - h2) > 4 or (24 - h3) > 12 or not any(int(r["bans"]) for r in rows) else "MIXED")
R.eq("monotone series", mono, 16); R.eq("endpoint pairs", sum(ends.values()), 2); R.eq("endpoints rice/wheat", [ends[(p, s)] for p in PR for s in ST], [True, True, False, False])
R.eq("H2 runs holding", h2, 4); R.eq("H3 pairs", h3, 24); R.eq("verdict", verdict, "MIXED")
R.true("H2 fails exactly at theta 0.02 (all k), holds at 0.05", all(B("1006", "psd", 0.02, k) > 1 for k in KS) and all(B("1006", "psd", 0.05, k) <= 1 for k in KS))
R.true("wheat: no bans at all", all(int(r["bans"]) == 0 for r in rows if r["product"] == "1001"))
R.true("rice theta 0.05: no bans", all(B("1006", s, 0.05, k) == 0 for s in ST for k in KS))
R.true("rice theta<=0.02 k 1/2: all 8 ban", all(B("1006", s, t, k) == 8 for s in ST for t in [0.005, 0.02] for k in [1, 2]))
R.true("own-shortage bans (k=99): 3/2 none, 2/2 psd", [B("1006", "none", 0.005, 99), B("1006", "none", 0.02, 99), B("1006", "psd", 0.005, 99), B("1006", "psd", 0.02, 99)] == [3, 2, 2, 2])
R.true("k=3: 8 only at theta .005 none; else 2 at theta<=.02", B("1006", "none", 0.005, 3) == 8 and all(B("1006", s, t, 3) == 2 for s, t in [("none", 0.02), ("psd", 0.005), ("psd", 0.02)]))
fb = {(s, t, k): D[("1006", s, t, k)]["firstBan"] for s in ST for t in TH for k in KS}
R.true("first ban month 4 at .005, 6 at .02, none at .05", all(fb[(s, 0.005, k)] == "4" for s in ST for k in KS) and all(fb[(s, 0.02, k)] == "6" for s in ST for k in KS) and all(fb[(s, 0.05, k)] == "" for s in ST for k in KS))
R.true("start step 2", plan["fixed"]["startStep"] == 2)
R.true("theta .02 runs where 2 peers ban are >1 (H2 explanation)", all(B("1006", "psd", 0.02, k) == 2 for k in [3, 99]))
lines_k = all(B("1006", s, t, 1) == B("1006", s, t, 2) for s in ST for t in TH)
same399 = sum(B("1006", s, t, 3) == B("1006", s, t, 99) for s in ST for t in TH)
R.true("k1 = k2 everywhere; k3 = k99 in most (5 of 6) points", lines_k and same399 == 5, f"(k3=k99 in {same399} of 6)")
# shares and exclusions
def shares(prod, year):
    e = defaultdict(float)
    for r in csv.DictReader(open(os.path.join(AC, f"data/products/{prod}-usda_psd/node_flows.csv"))):
        if r["version"] == "corrected" and int(r["year"]) == year: e[r["from_node"]] += float(r["rate"])
    tot = sum(e.values()); return {k: v / tot for k, v in e.items()}
sh = {"1006": shares("1006", 2022), "1001": shares("1001", 2021)}
excl_w = set(r["excludedPlaces"] for r in rows if r["product"] == "1001"); excl_r = set(r["excludedPlaces"] for r in rows if r["product"] == "1006")
R.eq("rice excluded", excl_r, {""}); R.eq("wheat excluded sets", len(excl_w), 1)
ew = list(excl_w)[0].split("+")
rice = [r for r in rows if r["product"] == "1006"]; wheat = [r for r in rows if r["product"] == "1001"]
L = lambda rs, s: [float(r["lostByOthersChecked"]) for r in rs if r["stocksCase"] == s]
mac = read_macros(os.path.join(P, "tables/numbers.tex"))
want = {
    "NRuns": "48", "NNPeerRice": str(len(peers["1006"])), "NNPeerWheat": str(len(peers["1001"])),
    "NRiceNoneMin": f"{min(L(rice, 'none')):,.0f}", "NRiceNoneMax": f"{max(L(rice, 'none')):,.0f}", "NRicePsdMin": f"{min(L(rice, 'psd')):,.0f}", "NRicePsdMax": f"{max(L(rice, 'psd')):,.0f}",
    "NWheatNone": f"{L(wheat, 'none')[0]:,.0f}", "NWheatPsd": f"{L(wheat, 'psd')[0]:,.0f}", "NWheatNoneUnique": str(len(set(L(wheat, 'none')))), "NWheatPsdUnique": str(len(set(L(wheat, 'psd')))),
    "NWheatExcluded": ", ".join(names[i] for i in ew), "NWheatExPeers": " and ".join(names[i] for i in peers["1001"] if i in ew),
    "NIndShare": f"{100 * sh['1006']['IND']:.0f}", "NRusShare": f"{100 * sh['1001']['RUS']:.0f}",
    "NFullChainNone": f"{float(D[('1006', 'none', 0.005, 1)]['lostByOthersChecked']):,.0f}", "NNoBanNone": f"{float(D[('1006', 'none', 0.05, 1)]['lostByOthersChecked']):,.0f}",
    "NChainRatio": f"{float(D[('1006', 'none', 0.005, 1)]['lostByOthersChecked']) / float(D[('1006', 'none', 0.05, 1)]['lostByOthersChecked']):.1f}",
    "NCsvSha": man["results_sha256"], "NGitCommit": man["git_commit"][:7],
}
for k, v in want.items(): R.eq("macro " + k, mac.get(k), v)
R.true("no unchecked macros", set(mac) == set(want), str(set(mac) ^ set(want)))
R.true("max/min of rice-none shortage are the full chain / no-ban runs", max(L(rice, "none")) == float(D[("1006", "none", 0.005, 1)]["lostByOthersChecked"]) and min(L(rice, "none")) == float(D[("1006", "none", 0.05, 1)]["lostByOthersChecked"]))
R.true("wheat shortage identical in every run (per stock case)", len(set(L(wheat, "none"))) == 1 and len(set(L(wheat, "psd"))) == 1)
# tables
rr = [l for l in open(os.path.join(P, "tables/rice_rows.tex")) if "&" in l]
i = 0
for s in ST:
    for k in KS:
        cells = [x.strip() for x in rr[i].replace("\\\\", "").split("&")]; i += 1
        exp_ = ["none" if s == "none" else "PSD", "99 (none)" if k == 99 else str(k)]
        for t in TH:
            r = D[("1006", s, t, k)]
            exp_ += [r["bans"], r["firstBan"] or "--", f"{float(r['lostByOthersChecked']):,.0f}"]
        R.eq(f"rice row {s} k={k}", cells, exp_)
pr = [l for l in open(os.path.join(P, "tables/peers_rows.tex")) if "&" in l]
for line, (p, lab, first) in zip(pr, [("1006", "Rice, 2022", "IND"), ("1001", "Wheat, 2021", "RUS")]):
    cells = [x.strip() for x in line.replace("\\\\", "").split("&")]
    R.eq(f"peers row {lab}", cells, [lab, f"{names[first]} ({100 * sh[p][first]:.0f}\\%)", ", ".join(f"{names[x]} ({100 * sh[p].get(x, 0):.0f}\\%)" for x in peers[p])])
R.true("peers are the largest other exporters (rice: top 8 excl. IND; wheat: top 9 excl. RUS)",
       set(peers["1006"]) == set(sorted((k for k in sh["1006"] if k != "IND"), key=lambda k: -sh["1006"][k])[:8]) and
       set(peers["1001"]) == set(sorted((k for k in sh["1001"] if k != "RUS"), key=lambda k: -sh["1001"][k])[:9]),
       "(by corrected export rate in that year)")
R.eq("hypothesis verbatim", tex_unescape(open(os.path.join(P, "tables/hypothesis.tex")).read().strip()), plan["hypothesis"])
R.eq("analysis rules verbatim", [tex_unescape(x) for x in re.findall(r"\\item (.*)", open(os.path.join(P, "tables/analysis_rules.tex")).read())], plan["analysis"])
# prose
text = prose(open(os.path.join(P, "main.tex")).read(), mac)
fx = plan["fixed"]
nreg = sum(1 for g in geo if g["c"] != 1); ncty = len(geo) - nreg
src = json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.source.json")))
nprod = len(re.search(r"kept only products ([0-9, ]+)\.", src["what"]).group(1).split(","))
ver = json.load(open(os.path.join(AC, "data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json")))
nyears = len(set(re.findall(r"20[12]\d", json.dumps(ver))))
g = plan["grid"]
claims = [
    ("places", "between 40 places", f"between {len(geo)} places"), ("places split", "40 places: 19 single countries and 21 regions", f"{len(geo)} places: {ncty} single countries and {nreg} regions"),
    ("severity both cases", "India cuts its rice exports by 45% (2022 network) and Russia cuts its wheat exports by an assumed 45% (2021 network)", f"India cuts its rice exports by {fx['severity'] * 100:.0f}% (2022 network) and Russia cuts its wheat exports by an assumed {fx['severity'] * 100:.0f}% (2021 network)"),
    ("ban length/cut (abstract)", "a peer bans exports for 6 months, halving them", "a peer bans exports for 6 months, halving them"),
    ("abstract chain", "With $ $ at 0.005 or 0.02 and easy imitation ($k$ = 1 or 2), all 8 rice peers end up banning", "With $ $ at 0.005 or 0.02 and easy imitation ($k$ = 1 or 2), all 8 rice peers end up banning"),
    ("abstract none", "with $ $ = 0.05 none does", "with $ $ = 0.05 none does"),
    ("spare", "spare capacity (3% of world production", f"spare capacity ({fx['spareShare'] * 100:.0f}% of world production"), ("home", "home priority 0.5", f"home priority {fx['homePriority']}"),
    ("switching", "buyers move 40% of their unfilled orders", f"buyers move {fx['switching'] * 100:.0f}% of their unfilled orders"), ("strength", "raised to the power 30", f"raised to the power {fx['sellerStrength']}"),
    ("return", "return rate 0.3", f"return rate {fx['returnRate']}"),
    ("timing", "here by 45%, from month 2 for 12 months, then back over 2 months; each run has 30 months", f"here by {fx['severity'] * 100:.0f}%, from month {fx['startStep']} for {fx['duration']} months, then back over {fx['repair']} months; each run has {fx['steps']} months"),
    ("k=99", "$k = 99$ means ``never by imitation''", "$k = 99$ means ``never by imitation''"), ("ban length", "A ban lasts 6 months", "A ban lasts 6 months"),
    ("assumptions", "the length of 6 months and the cut of 50%", "the length of 6 months and the cut of 50%"),
    ("products", "Rice is product 1006 (milled equivalent) on the 2022 network and wheat is product 1001 on the 2021 network (2021 because", "Rice is product 1006 (milled equivalent) on the 2022 network and wheat is product 1001 on the 2021 network (2021 because"),
    ("wheat 2022", "graded poor for wheat in 2022", "graded poor for wheat in 2022" if "RUS is graded poor for wheat in 2022" in " ".join(plan["notes"]) else "WRONG"),
    ("filter", "to 13 products", f"to {nprod} products"), ("years", "for all 8 years exactly", f"for all {nyears} years exactly"),
    ("grade limit", "more than 30% away from USDA PSD domestic consumption", "more than 30% away from USDA PSD domestic consumption"),
    ("rice none excluded", "none for rice in 2022", "none for rice in 2022" if excl_r == {""} else "WRONG"),
    ("grid", "2 cases (rice with India, wheat with Russia) $ $ 3 values of $ $ (0.005, 0.02, 0.05) $ $ 4 values of $k$ (1, 2, 3, 99) $ $ 2 stock cases", f"2 cases (rice with India, wheat with Russia) $ $ {len(g['theta'])} values of $ $ ({', '.join(str(x) for x in g['theta'])}) $ $ {len(g['kPeers'])} values of $k$ ({', '.join(str(x) for x in g['kPeers'])}) $ $ {len(g['stocksCase'])} stock cases"),
    ("not-supported line", "needed H2 to fail in \\emph{more than} 4 of its 8 runs; it failed in exactly 4", f"needed H2 to fail in \\emph{{more than}} 4 of its 8 runs; it failed in exactly {8 - h2}"),
    ("H1a", "16 of 16 series", f"{mono} of 16 series"), ("H1b", "in at least 3 of 4 product--stock pairs & 2 of 4 (rice both", f"in at least 3 of 4 product--stock pairs & {sum(ends.values())} of 4 (rice both"),
    ("H1b endpoints wording", "half the peers ban at $ $ 0.005, $k$ 1; at most 1 at $ $ 0.05, $k$ 99)", "half the peers ban at $ $ 0.005, $k$ 1; at most 1 at $ $ 0.05, $k$ 99)"),
    ("H2 table", "$ $ 0.02 and 0.05: at most 1 peer bans & 4 of 8 runs", f"$ $ 0.02 and 0.05: at most 1 peer bans & {h2} of 8 runs"),
    ("H3 table", "24 of 24 pairs", f"{h3} of 24 pairs"), ("verdict row", "H2 failed in 4 runs (``not supported'' needed more than 4)", f"H2 failed in {8 - h2} runs (``not supported'' needed more than 4)"),
    ("theta .05 none", "At $ $ = 0.05 no rice peer ever banned", "At $ $ = 0.05 no rice peer ever banned"),
    ("own-shortage", "At $ $ = 0.005 and 0.02, two peers (three at $ $ = 0.005 without stocks) became short enough", "At $ $ = 0.005 and 0.02, two peers (three at $ $ = 0.005 without stocks) became short enough"),
    ("k 1 2 all 8", "with $k$ = 1 or 2, the first own-shortage bans were enough to pull in all 8 peers", "with $k$ = 1 or 2, the first own-shortage bans were enough to pull in all 8 peers"),
    ("k 99/3", "with $k$ = 99 nobody imitated, and with $k$ = 3 the chain started only when three peers banned on their own, which happened once ($ $ = 0.005, no stocks)", "with $k$ = 99 nobody imitated, and with $k$ = 3 the chain started only when three peers banned on their own, which happened once ($ $ = 0.005, no stocks)"),
    ("first ban", "The first peer ban came in month 4 at $ $ = 0.005 and in month 6 at $ $ = 0.02, that is two and four months after India's ban began in month 2", "The first peer ban came in month 4 at $ $ = 0.005 and in month 6 at $ $ = 0.02, that is two and four months after India's ban began in month 2"),
    ("caption first", "India's starts in month 2", f"India's starts in month {fx['startStep']}"),
    ("caption lines", "Lines for $k$ = 1 and 2 coincide, and so do $k$ = 3 and 99 in most places", "Lines for $k$ = 1 and 2 coincide, and so do $k$ = 3 and 99 in most places"),
    ("full chain", "(all 8 ban at $ $ = 0.005 with $k$ = 1 or 2)", "(all 8 ban at $ $ = 0.005 with $k$ = 1 or 2)"),
    ("rice runs", "all 24 rice runs", f"all {len(rice)} rice runs"), ("H3 text", "H3 held in all 24 pairs", f"H3 held in all {h3} pairs"),
    ("stocks .005", "At $ $ = 0.005 without stocks, three peers banned on their own; with stocks, two did", "At $ $ = 0.005 without stocks, three peers banned on their own; with stocks, two did"),
    ("k3 decided", "With $k$ = 3 that difference decided everything: 8 bans without stocks, 2 with", "With $k$ = 3 that difference decided everything: 8 bans without stocks, 2 with"),
    ("k12 two", "With $k$ = 1 or 2, two own-shortage bans", "With $k$ = 1 or 2, two own-shortage bans"),
    ("H2 at .02", "H2 failed in all four runs at $ $ = 0.02: with $k$ = 1 or 2 all 8 peers banned, and with $k$ = 3 or 99 the two own-shortage bans", "H2 failed in all four runs at $ $ = 0.02: with $k$ = 1 or 2 all 8 peers banned, and with $k$ = 3 or 99 the two own-shortage bans"),
    ("wheat runs", "In all 24 wheat runs", f"In all {len(wheat)} wheat runs"),
    ("wheat 0.5%", "short by even 0.5% of its normal use in a month", "short by even 0.5% of its normal use in a month" if all(int(r["bans"]) == 0 for r in wheat if float(r["theta"]) == 0.005) else "WRONG"),
    ("wheat endpoint", "at $ $ = 0.005 and $k$ = 1, fewer than half the peers banned (none did)", "at $ $ = 0.005 and $k$ = 1, fewer than half the peers banned (none did)"),
    ("threshold place", "(between 2% and 5% shortage)", "(between 2% and 5% shortage)"),
    ("discussion", "In the model, no peer bans only at $ $ = 0.05; at $ $ = 0.005 or 0.02 at least two peers ban in every setting, and all eight do when $k$ is 1 or 2", "In the model, no peer bans only at $ $ = 0.05; at $ $ = 0.005 or 0.02 at least two peers ban in every setting, and all eight do when $k$ is 1 or 2"),
    ("limits", "the 6-month length and the 50% cut", "the 6-month length and the 50% cut"),
    ("limits 45", "India's 45% is USDA's share for two bans together, and Russia's 45% is assumed", "India's 45% is USDA's share for two bans together, and Russia's 45% is assumed"),
    ("model changes", "model change 3 (new products) and model change 6", "model change 3 (new products) and model change 6"), ("ban rule header", "(model change 6)", "(model change 6)"),
    ("ran", "ran the 48 runs", f"ran the {len(rows)} runs"),
    ("table header thetas", "{$ $ = 0.005} & {$ $ = 0.02} & {$ $ = 0.05}", "{$ $ = " + "} & {$ $ = ".join(str(t) for t in g["theta"]) + "}"),
]
R.true("at theta <= 0.02 at least two peers ban in every rice setting", all(B("1006", s, t, k) >= 2 for s in ST for t in [0.005, 0.02] for k in KS))
constants = [
    ("For India's rice, 45%", "USDA FAS GAIN IN2023-0059 (web-checked)"), ("India's 2022 rice exports covered by its 2022--23 bans", "USDA FAS"),
    ("From the start of 2022 to 2 June 2022", "World Bank blog (web-checked)"), ("135 policy measures", "World Bank blog"), ("74 of them", "World Bank blog"),
    ("from 3 to 16 by early April 2022", "IFPRI blog 13 Apr 2022"), ("about 17% of traded calories", "IFPRI blog"), ("in 2008 the count reached 35", "IFPRI blog"),
    ("in 2008--10 data", "WTO ERSD-2012-08 page"), ("HS17 release 202601", "BACI"), ("wheat in 2021", "plan year"), ("India 2023 ban", "event"),
    ("(2007--08 rice, 2010--11 wheat, 2022)", "question README"), ("on 20 December 2026", "date"), ("Opus 5.5", "model"), ("Licence 2.0", "BACI"), ("CC BY 4.0", "PSD"), ("SHA-256", ""),
    ("% in 2022 in this network", "macro"), ("% in 2021)", "macro"),
]
unk = scan(R, text, claims, constants)
print("\n".join("OK   " + x for x in R.ok)); print("\n".join("BAD  " + x for x in R.bad))
print("Prose numbers not tied to a check or a listed source:", unk)
if unk: show_left(R, unk)
sys.exit(1 if R.bad or unk else 0)
