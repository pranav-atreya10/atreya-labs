"""Independent number check for papers/03-clock-runs-out.

Recomputes every number in the paper from the raw run outputs only
(output/main.csv, output/main_strait.csv and their manifests), following the
`analysis` rules in main.json and main_strait.json. It does not read
summary*.json, clocks*.csv, analyze*.py or make_figures.py.

Run from the repository root:  python3 papers/03-clock-runs-out/check_numbers.py
"""
import csv
import json
import statistics
from collections import defaultdict
from pathlib import Path

Q = Path("research/questions/03-clock-runs-out")
DUR = [1, 2, 3, 4, 6, 9, 12]
STOCKS = [0, 15, 30, 60, 90]
M = {0: 0, 15: 0, 30: 1, 60: 2, 90: 3}
DATA = ["reported", "corrected"]
YEARS = [2018, 2020, 2022]
SEV = [0.5, 1.0]
BIG = 99  # stands for "12 or more"


def load(name):
    with open(Q / "output" / name) as f:
        return list(csv.DictReader(f))


def fmt(c):
    return "12+" if c == BIG else str(c)


def clock(rvals, thr):
    """rvals: dict duration -> r. Longest D with r<=thr at D and every shorter D."""
    c = 0
    for d in DUR:
        if rvals[d] <= thr:
            c = d
        else:
            return c
    return BIG


def index(rows, sevcol, durcol, num, den):
    out = {}
    for row in rows:
        key = (row["data"], int(row["year"]), float(row[sevcol]), int(row["stockDays"]), int(row[durcol]))
        d = float(row[den])
        out[key] = (float(row[num]) / d) if d > 0 else 0.0
    return out


def clocks(r, thr):
    return {(dv, y, s, S): clock({d: r[(dv, y, s, S, d)] for d in DUR}, thr)
            for dv in DATA for y in YEARS for s in SEV for S in STOCKS}


def worst_clocks(rows, sevcol, durcol):
    w = {}
    for row in rows:
        w[(row["data"], int(row["year"]), float(row[sevcol]), int(row["stockDays"]), int(row[durcol]))] = float(row["worstMonth"])
    return clocks(w, 0.005)


def tests(cl):
    a = [(dv, y, s, S, cl[(dv, y, s, S)] >= M[S]) for dv in DATA for y in YEARS for s in SEV for S in (30, 60, 90)]
    passA = sum(x[-1] for x in a)
    by = {}
    for name, idx, vals in (("data", 0, DATA), ("year", 1, YEARS), ("sev", 2, SEV)):
        for v in vals:
            sub = [x[-1] for x in a if x[idx] == v]
            by[(name, v)] = (sum(sub), len(sub))
    z = sum(cl[(dv, y, s, 0)] == 0 for dv in DATA for y in YEARS for s in SEV)
    zh = sum(cl[(dv, y, 0.5, 0)] == 0 for dv in DATA for y in YEARS)
    b = [cl[(dv, y, 0.5, S)] >= cl[(dv, y, 1.0, S)] for dv in DATA for y in YEARS for S in STOCKS]
    mono = all(cl[(dv, y, s, STOCKS[i])] <= cl[(dv, y, s, STOCKS[i + 1])]
               for dv in DATA for y in YEARS for s in SEV for i in range(4))
    fails = [x[:4] for x in a if not x[-1]]
    okA = passA >= 0.8 * 36 and all(p > n / 2 for p, n in by.values())
    if okA and z >= 10 and sum(b) >= 0.8 * 30:
        verdict = "supported"
    elif passA <= 0.5 * 36:
        verdict = "not supported"
    else:
        verdict = "mixed"
    bystock = {S: sum(x[-1] for x in a if x[3] == S) for S in (30, 60, 90)}
    return dict(passA=passA, by=by, zero=z, zeroHalf=zh, passB=sum(b), mono=mono, fails=fails,
                verdict=verdict, bystock=bystock)


def rng(vals, dp=1, pct=True):
    k = 100 if pct else 1
    return f"{min(vals) * k:.{dp}f} to {max(vals) * k:.{dp}f}"


def crange(vals):
    lo, hi = min(vals), max(vals)
    return fmt(lo) if lo == hi else f"{fmt(lo)}--{fmt(hi)}"


def main():
    node = load("main.csv")
    st = load("main_strait.csv")
    print("rows", len(node), len(st))
    rN = index(node, "severity", "duration", "lostByOthersChecked", "lostOutput")
    rS = index(st, "closeSeverity", "closeMonths", "lostByOthersChecked", "blockedHormuz")
    rSall = index(st, "closeSeverity", "closeMonths", "lostByOthers", "blockedHormuz")
    cN, cS = clocks(rN, 0.05), clocks(rS, 0.05)

    for name, cl in (("NODE", cN), ("STRAIT", cS)):
        print(f"\n== {name} clocks (5%) ==")
        for s in SEV:
            for dv in DATA:
                for y in YEARS:
                    print(s, dv, y, [fmt(cl[(dv, y, s, S)]) for S in STOCKS])
        t = tests(cl)
        print("TestA", t["passA"], "/36  by", t["by"], "bystock", t["bystock"])
        print("fails", t["fails"])
        print("clock0=0:", t["zero"], "/12 (half", t["zeroHalf"], ")  TestB", t["passB"], "/30  monotone", t["mono"])
        print("VERDICT", t["verdict"])

    # ---- node-shock key numbers
    print("\n== NODE key numbers ==")
    print("r(0d,1m) all groups:", rng([rN[(dv, y, s, 0, 1)] for dv in DATA for y in YEARS for s in SEV]))
    print("r(0d,12m) half:", rng([rN[(dv, y, 0.5, 0, 12)] for dv in DATA for y in YEARS]))
    print("r(0d,12m) full:", rng([rN[(dv, y, 1.0, 0, 12)] for dv in DATA for y in YEARS]))
    print("r(15d,1m) full:", rng([rN[(dv, y, 1.0, 15, 1)] for dv in DATA for y in YEARS]))
    for y in YEARS:
        print(f"r(30d,1m) full {y}:", [round(rN[(dv, y, 1.0, 30, 1)] * 100, 3) for dv in DATA])
    print("r(30d,1m) full 2020/2022:", rng([rN[(dv, y, 1.0, 30, 1)] for dv in DATA for y in (2020, 2022)]))
    print("r(90d,12m) full:", rng([rN[(dv, y, 1.0, 90, 12)] for dv in DATA for y in YEARS]))
    print("r(90d,12m) all sev:", rng([rN[(dv, y, s, 90, 12)] for dv in DATA for y in YEARS for s in SEV]))
    for s in SEV:
        for S in STOCKS:
            print(f"  clock range sev {s} S {S}:", crange([cN[(dv, y, s, S)] for dv in DATA for y in YEARS]))
    lo1 = {}
    for row in node:
        if float(row["severity"]) == 1 and int(row["duration"]) == 1 and int(row["stockDays"]) == 0:
            lo1[(row["data"], int(row["year"]))] = float(row["lostOutput"])
    print("lostOutput 1m full:", lo1)
    same = all(cN[("reported", y, s, S)] == cN[("corrected", y, s, S)] for y in YEARS for s in SEV for S in STOCKS)
    print("data versions give same clock everywhere:", same)
    # 2022 corrected 12m 60d run disclosed in plan
    for row in node:
        if (row["data"], row["year"], float(row["severity"]), row["duration"], row["stockDays"]) == ("corrected", "2022", 1.0, "12", "60"):
            print("disclosed run 2022 corr full 12m 60d: lostByOthers", row["lostByOthers"], "worstMonth", row["worstMonth"])

    # ---- node sensitivity
    print("\n== NODE sensitivity ==")
    wN = worst_clocks(node, "severity", "duration")
    for lab, cl in (("5%", cN), ("2%", clocks(rN, 0.02)), ("10%", clocks(rN, 0.10)), ("worst", wN)):
        med = []
        for S in STOCKS:
            v = sorted(cl[(dv, y, s, S)] for dv in DATA for y in YEARS for s in SEV)
            med.append(fmt(statistics.median(v)) if statistics.median(v) in DUR + [0, BIG] else str(statistics.median(v)))
        full = [crange([cl[(dv, y, 1.0, S)] for dv in DATA for y in YEARS]) for S in STOCKS]
        print(lab, "median", med, "full range", full)

    # ---- strait
    print("\n== STRAIT key numbers ==")
    half = [row for row in st if float(row["closeSeverity"]) == 0.5]
    print("half runs", len(half), "with r=0:", sum(rS[(r_["data"], int(r_["year"]), 0.5, int(r_["stockDays"]), int(r_["closeMonths"]))] == 0 for r_ in half),
          "max lostByOthers half:", max(float(r_["lostByOthers"]) for r_ in half), "max lost half:", max(float(r_["lost"]) for r_ in half))
    print("max lostGulf any run:", max(float(r_["lostGulf"]) for r_ in st))
    hf = [float(r_["hormuzFlow"]) for r_ in st]
    hs = [float(r_["hormuzShare"]) for r_ in st]
    print("hormuzFlow", min(hf), max(hf), "share", min(hs), max(hs))
    for y in YEARS:
        for dv in DATA:
            v = {float(r_["hormuzFlow"]) for r_ in st if r_["year"] == str(y) and r_["data"] == dv}
            print("  flow", y, dv, v)
    b1 = [float(r_["blockedHormuz"]) for r_ in st if float(r_["closeSeverity"]) == 1 and r_["closeMonths"] == "1" and r_["stockDays"] == "0"]
    print("blocked 1m full:", min(b1), max(b1))
    # check blockedHormuz definition: flow*30.4/1000 * sum of closure levels (full months + 4-month linear reopen)
    for r_ in st[:3] + st[-3:]:
        fl = float(r_["hormuzFlow"]); s = float(r_["closeSeverity"]); D = int(r_["closeMonths"])
        print("  blocked", r_["blockedHormuz"], "flow*days*s*D/1000 =", fl * 30.4 * s * D / 1000, "with reopen 4 lin (+1.5..2.0):",
              fl * 30.4 * s * (D + 1.5) / 1000, fl * 30.4 * s * (D + 2) / 1000)
    full = lambda S, D: [rS[(dv, y, 1.0, S, D)] for dv in DATA for y in YEARS]
    for S, D in ((0, 1), (0, 12), (30, 1), (30, 2), (60, 3), (60, 4), (90, 4), (90, 6), (15, 1)):
        print(f"strait full r(S={S},D={D}):", rng(full(S, D)))
    print("2018 r(30,1) strait:", [round(rS[(dv, 2018, 1.0, 30, 1)] * 100, 3) for dv in DATA],
          "node:", [round(rN[(dv, 2018, 1.0, 30, 1)] * 100, 3) for dv in DATA])
    # sens
    print("\n== STRAIT sensitivity (full, range) ==")
    wS = worst_clocks(st, "closeSeverity", "closeMonths")
    for lab, cl in (("5%", cS), ("2%", clocks(rS, 0.02)), ("10%", clocks(rS, 0.10)), ("5% all places", clocks(rSall, 0.05)), ("worst", wS)):
        print(lab, [crange([cl[(dv, y, 1.0, S)] for dv in DATA for y in YEARS]) for S in STOCKS],
              "half all 12+:", all(cl[(dv, y, 0.5, S)] == BIG for dv in DATA for y in YEARS for S in STOCKS))

    # ---- Test C
    print("\n== Test C ==")
    res = {(dv, y, s, S): cS[(dv, y, s, S)] <= cN[(dv, y, s, S)] for dv in DATA for y in YEARS for s in SEV for S in (15, 30, 60, 90)}
    p = sum(res.values())
    ph = sum(v for k, v in res.items() if k[2] == 0.5)
    pf = sum(v for k, v in res.items() if k[2] == 1.0)
    vC = "holds" if p >= 0.8 * 48 else ("fails" if p <= 24 else "mixed")
    print("TestC", p, "/48 half", ph, "full", pf, vC)
    print("fails:", [k for k, v in res.items() if not v])

    # ---- manifests
    print("\n== manifests ==")
    for f in ("main", "main_strait"):
        m = json.load(open(Q / "output" / f"{f}.manifest.json"))
        print(f, m["runs"], m["git_commit"], m["uncommitted_changes"], m["node_version"], m["results_sha256"])
        for k, v in m["code"].items():
            print("   ", k, v)
        print("   excluded", {y: list(v) for y, v in m["excluded_from_place_conclusions"].items()})
    excl = {(r_["year"], r_["excludedPlaces"]) for r_ in node} | {(r_["year"], r_["excludedPlaces"]) for r_ in st}
    print("excludedPlaces column:", sorted(excl))


if __name__ == "__main__":
    main()
