#!/usr/bin/env python3
"""
Analysis of experiments/main_v4.json and experiments/sensitivity_v4.json, exactly by their "analysis" lists.

Run from projects/agentcountry:
    python3 results/agentcountry-v4/analyze.py
It reads experiments/output/main_v4.csv and sensitivity_v4.csv (never changes them) and writes, next to this file:
    summary.json                every number used in RESULTS.md
    tables/*.csv                every breakdown
    figures/*.png               the figures (needs matplotlib)

Rules (copied from the plans, fixed before the runs):
  y  = passedOnPerLostBarrel
  E  = y(switching 0.8) - y(switching 0.2), everything else equal
  D  = E(severity 0.5) - E(severity 0.1), same year, target, data, strength, spare placement
  D > 0.001 counts as positive, D < -0.001 as negative, |D| <= 0.001 as no difference.
  Main test (SAU, RUS, USA; 162 comparisons): supported if positive in >= 80% of them AND in more than half
  of them within every single target, strength, placement, year and data version; not supported if positive
  in 50% or fewer; otherwise mixed. MEAST (54 comparisons) is reported separately with the same rule.
  spareCoverage is used only to describe. No p-values: the runs have no randomness.

The model is an unvalidated prototype. These are statements about the model, not about real countries.
"""
import csv, json, os, re, subprocess, hashlib, statistics
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.normpath(os.path.join(HERE, "..", ".."))
MAIN_CSV = os.path.join(PROJECT, "experiments/output/main_v4.csv")
SENS_CSV = os.path.join(PROJECT, "experiments/output/sensitivity_v4.csv")
MAIN_PLAN = json.load(open(os.path.join(PROJECT, "experiments/main_v4.json")))
SENS_PLAN = json.load(open(os.path.join(PROJECT, "experiments/sensitivity_v4.json")))
TOL = 0.001
TABLES = os.path.join(HERE, "tables"); FIGS = os.path.join(HERE, "figures")
os.makedirs(TABLES, exist_ok=True); os.makedirs(FIGS, exist_ok=True)


def num(v):
    try:
        return float(v)
    except ValueError:
        return v


def load(path):
    return [{k: num(v) for k, v in r.items()} for r in csv.DictReader(open(path))]


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def sign(d):
    return "positive" if d > TOL else ("negative" if d < -TOL else "none")


def r6(x):
    return round(x, 6)


main = load(MAIN_CSV)
sens = load(SENS_CSV)

# ---------------------------------------------------------------- main_v4: E and D
KEYS = ["data", "year", "target", "sellerStrength", "spareWhere"]
y = {}
for r in main:
    k = tuple(r[c] for c in KEYS) + (r["severity"], r["switching"])
    assert k not in y, "duplicate row " + str(k)
    y[k] = r
# every combination must be there
for k in list(y):
    for sev in (0.1, 0.5):
        for sw in (0.2, 0.8):
            assert k[:5] + (sev, sw) in y, "missing " + str(k[:5] + (sev, sw))

comparisons = []
for base in sorted({k[:5] for k in y}, key=str):
    E = {}
    cov = {}
    for sev in (0.1, 0.5):
        hi, lo = y[base + (sev, 0.8)], y[base + (sev, 0.2)]
        E[sev] = hi["passedOnPerLostBarrel"] - lo["passedOnPerLostBarrel"]
        cov[sev] = lo["spareCoverage"]
        assert abs(hi["spareCoverage"] - lo["spareCoverage"]) < 1e-9  # coverage does not depend on switching
    D = E[0.5] - E[0.1]
    row = dict(zip(KEYS, base))
    row.update({"y_sev0.1_sw0.2": y[base + (0.1, 0.2)]["passedOnPerLostBarrel"], "y_sev0.1_sw0.8": y[base + (0.1, 0.8)]["passedOnPerLostBarrel"],
                "y_sev0.5_sw0.2": y[base + (0.5, 0.2)]["passedOnPerLostBarrel"], "y_sev0.5_sw0.8": y[base + (0.5, 0.8)]["passedOnPerLostBarrel"],
                "E_sev0.1": r6(E[0.1]), "E_sev0.5": r6(E[0.5]), "D": r6(D), "sign": sign(D),
                "spareCoverage_sev0.1": cov[0.1], "spareCoverage_sev0.5": cov[0.5]})
    comparisons.append(row)

with open(os.path.join(TABLES, "main_comparisons.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(comparisons[0].keys())); w.writeheader(); w.writerows(comparisons)

GROUPS = ["target", "sellerStrength", "spareWhere", "year", "data"]


def tally(rows):
    n = len(rows)
    pos = sum(r["sign"] == "positive" for r in rows)
    neg = sum(r["sign"] == "negative" for r in rows)
    none = n - pos - neg
    Ds = [r["D"] for r in rows]
    return {"n": n, "positive": pos, "negative": neg, "no_difference": none, "positive_share": r6(pos / n) if n else None,
            "median_D": r6(statistics.median(Ds)), "mean_D": r6(statistics.fmean(Ds)), "min_D": r6(min(Ds)), "max_D": r6(max(Ds)),
            "mean_E_sev0.1": r6(statistics.fmean(r["E_sev0.1"] for r in rows)), "mean_E_sev0.5": r6(statistics.fmean(r["E_sev0.5"] for r in rows)),
            "mean_spareCoverage_sev0.1": r6(statistics.fmean(r["spareCoverage_sev0.1"] for r in rows)),
            "mean_spareCoverage_sev0.5": r6(statistics.fmean(r["spareCoverage_sev0.5"] for r in rows))}


def verdict(rows, expected_n):
    overall = tally(rows)
    assert overall["n"] == expected_n, f"expected {expected_n} comparisons, found {overall['n']}"
    subgroups = []
    for g in GROUPS:
        for v in sorted({r[g] for r in rows}, key=str):
            t = tally([r for r in rows if r[g] == v])
            t.update({"group": g, "value": v, "more_than_half_positive": t["positive"] * 2 > t["n"]})
            subgroups.append(t)
    all_halves = all(s["more_than_half_positive"] for s in subgroups)
    share = overall["positive"] / overall["n"]
    if share >= 0.8 and all_halves:
        v = "supported"
    elif share <= 0.5:
        v = "not supported"
    else:
        v = "mixed"
    failing = [f"{s['group']}={s['value']}" for s in subgroups if not s["more_than_half_positive"]]
    return {"verdict": v, "overall": overall, "positive_share_at_least_0.8": share >= 0.8,
            "every_subgroup_more_than_half": all_halves, "subgroups_not_more_than_half": failing, "subgroups": subgroups}


main_rows = [r for r in comparisons if r["target"] in ("SAU", "RUS", "USA")]
meast_rows = [r for r in comparisons if r["target"] == "MEAST"]
MAIN = verdict(main_rows, 162)
MEAST = verdict(meast_rows, 54)


# Two-way breakdowns (strength x placement, and by target x strength) for the main test, to describe.
def two_way(rows, a, b):
    out = []
    for va in sorted({r[a] for r in rows}, key=str):
        for vb in sorted({r[b] for r in rows}, key=str):
            sub = [r for r in rows if r[a] == va and r[b] == vb]
            if sub:
                t = tally(sub); t.update({a: va, b: vb}); out.append(t)
    return out


def margins(V, rows):
    """How close the verdict is to its thresholds (describes, does not change, the verdict)."""
    o = V["overall"]
    need = -(-8 * o["n"] // 10)  # ceil(0.8 n)
    sub = {f"{s['group']}={s['value']}": s["positive"] - s["n"] // 2 - 1 for s in V["subgroups"]}
    tightest = min(sub, key=sub.get)
    return {"positives_needed_for_80pct": need, "spare_positives_above_80pct": o["positive"] - need,
            "tightest_subgroup": tightest, "spare_positives_in_tightest_subgroup": sub[tightest],
            "positives_with_D_at_most_0.002": sum(1 for r in rows if r["sign"] == "positive" and r["D"] <= 0.002),
            "comparisons_with_abs_D_at_most_0.002": sum(1 for r in rows if abs(r["D"]) <= 0.002)}


MAIN["margins"] = margins(MAIN, main_rows)
MEAST["margins"] = margins(MEAST, meast_rows)

two_ways = {"target_x_year": two_way(main_rows, "target", "year"),
            "target_x_sellerStrength": two_way(main_rows, "target", "sellerStrength"),
            "sellerStrength_x_spareWhere": two_way(main_rows, "sellerStrength", "spareWhere"),
            "target_x_spareWhere": two_way(main_rows, "target", "spareWhere"),
            "MEAST_sellerStrength_x_spareWhere": two_way(meast_rows, "sellerStrength", "spareWhere")}


def write_rows(name, rows, first):
    keys = first + [k for k in rows[0] if k not in first]
    with open(os.path.join(TABLES, name), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=keys); w.writeheader(); w.writerows(rows)


write_rows("main_breakdown.csv", [dict(s, test="main") for s in MAIN["subgroups"]] + [dict(s, test="MEAST") for s in MEAST["subgroups"]], ["test", "group", "value"])
for name, rows in two_ways.items():
    write_rows(f"main_{name}.csv", rows, [k for k in rows[0] if k in GROUPS])

# ---------------------------------------------------------------- sensitivity_v4
# Center: main_v4 rows with the sensitivity plan's fixed settings. Check every shared fixed setting matches.
fixed_s, fixed_m = SENS_PLAN["fixed"], MAIN_PLAN["fixed"]
center_select = {k: fixed_s[k] for k in ("data", "sellerStrength", "spareWhere")}
mismatches = []
for k, v in fixed_s.items():
    if k in center_select:
        continue
    if k in fixed_m:
        if fixed_m[k] != v:
            mismatches.append(f"{k}: sensitivity {v}, main {fixed_m[k]}")
    elif k == "routeGrowth":
        src = open(os.path.join(PROJECT, "simulation/js/oil-network.js")).read()
        default = float(re.search(r"const ROUTE_GROWTH\s*=\s*([\d.]+)", src).group(1))
        if default != v:
            mismatches.append(f"routeGrowth: sensitivity {v}, main uses the default {default}")
    else:
        mismatches.append(f"{k}: in sensitivity only ({v}), main uses the model default")
for k in fixed_m:
    if k not in fixed_s and k not in SENS_PLAN["grid"]:
        mismatches.append(f"{k}: in main only")
route_default = float(re.search(r"const ROUTE_GROWTH\s*=\s*([\d.]+)", open(os.path.join(PROJECT, "simulation/js/oil-network.js")).read()).group(1))

# Recompute the 32 center runs with the sensitivity plan's own fixed settings (routeGrowth given explicitly)
# and check they equal the main_v4 rows. This only reads results; it writes nothing.
js = r"""
const {runOne}=require(process.argv[1]+"/simulation/tools/experiment.js");
const plan=require(process.argv[1]+"/experiments/sensitivity_v4.json"); const out=[];
for (const year of plan.grid.year) for (const target of plan.grid.target) for (const severity of plan.grid.severity) for (const switching of plan.grid.switching)
  out.push({year,target,severity,switching,y:+runOne({...plan.fixed,year,target,severity,switching}).result.passedOnPerLostBarrel.toFixed(6)});
console.log(JSON.stringify(out));
"""
try:
    recomputed = json.loads(subprocess.run(["node", "-e", js, PROJECT], capture_output=True, text=True, check=True).stdout)
    center_check = []
    for c in recomputed:
        mrow = y[(fixed_s["data"], c["year"], c["target"], fixed_s["sellerStrength"], fixed_s["spareWhere"], c["severity"], c["switching"])]
        center_check.append(abs(mrow["passedOnPerLostBarrel"] - c["y"]) < 1e-9)
    center_recomputed = {"runs": len(center_check), "equal_to_main_v4": sum(center_check)}
except Exception as e:  # node missing etc.
    center_recomputed = {"error": str(e)}


def D_of(get):
    """get(severity, switching) -> y. Returns D, E0.1, E0.5."""
    e1 = get(0.1, 0.8) - get(0.1, 0.2)
    e5 = get(0.5, 0.8) - get(0.5, 0.2)
    return e5 - e1, e1, e5


cells = [(yr, t) for yr in SENS_PLAN["grid"]["year"] for t in SENS_PLAN["grid"]["target"]]
center = {}
for yr, t in cells:
    get = lambda sev, sw: y[(fixed_s["data"], yr, t, fixed_s["sellerStrength"], fixed_s["spareWhere"], sev, sw)]["passedOnPerLostBarrel"]
    center[(yr, t)] = D_of(get)

sidx = {}
for r in sens:
    key = (r["varied"], r[r["varied"]], r["year"], r["target"], r["severity"], r["switching"])
    assert key not in sidx
    sidx[key] = r["passedOnPerLostBarrel"]
variants = sorted({(k[0], k[1]) for k in sidx}, key=lambda x: (list(SENS_PLAN["vary"]).index(x[0]), x[1]))
sens_rows = []
for yr, t in cells:
    d0, e01, e05 = center[(yr, t)]
    sens_rows.append({"varied": "(unchanged center, from main_v4)", "value": "", "year": yr, "target": t, "E_sev0.1": r6(e01), "E_sev0.5": r6(e05),
                      "D": r6(d0), "sign": sign(d0), "center_D": r6(d0), "center_sign": sign(d0), "sign_changed": False, "strict_flip": False})
for var, val in variants:
    for yr, t in cells:
        d, e1, e5 = D_of(lambda sev, sw: sidx[(var, val, yr, t, sev, sw)])
        d0 = center[(yr, t)][0]
        s, s0 = sign(d), sign(d0)
        sens_rows.append({"varied": var, "value": val, "year": yr, "target": t, "E_sev0.1": r6(e1), "E_sev0.5": r6(e5), "D": r6(d), "sign": s,
                          "center_D": r6(d0), "center_sign": s0, "sign_changed": s != s0, "strict_flip": {s, s0} == {"positive", "negative"}})
write_rows("sensitivity_comparisons.csv", sens_rows, ["varied", "value", "year", "target"])
changes = [r for r in sens_rows if r["sign_changed"]]

# ---------------------------------------------------------------- figures
figures = []
try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    INK, MUTED, GRID = "#222222", "#666666", "#dddddd"
    COL = {3: "#4C78A8", 30: "#F58518", 300: "#54A24B"}
    PLACE_MARK = {"even": "o", "saudi": "s", "middle_east": "^"}
    plt.rcParams.update({"font.size": 10, "axes.edgecolor": MUTED, "axes.labelcolor": INK, "xtick.color": MUTED, "ytick.color": MUTED})

    # 1. D by target and strength (every comparison is one dot)
    fig, ax = plt.subplots(figsize=(9, 4.8))
    targets = ["SAU", "RUS", "USA", "MEAST"]
    for ti, t in enumerate(targets):
        for si, s in enumerate((3, 30, 300)):
            for pi, p in enumerate(("even", "saudi", "middle_east")):
                sub = [r for r in comparisons if r["target"] == t and r["sellerStrength"] == s and r["spareWhere"] == p]
                xs = [ti + (si - 1) * 0.25 + (pi - 1) * 0.06 for _ in sub]
                ax.scatter(xs, [r["D"] for r in sub], s=14, color=COL[s], marker=PLACE_MARK[p], alpha=0.8,
                           label=(f"strength {s}" if ti == 0 and pi == 0 else None))
    ax.axhspan(-TOL, TOL, color=GRID, zorder=0, label="|D| <= 0.001 (no difference)")
    ax.axhline(0, color=MUTED, lw=0.8)
    ax.axvline(2.5, color=MUTED, lw=0.8, ls=":")
    ax.set_xticks(range(4), ["Saudi Arabia", "Russia", "USA", "Middle East\n(reported separately)"])
    ax.set_ylabel("D = E(50% loss) - E(10% loss)")
    ax.set_title("Each dot is one comparison. Above the grey band = positive (what the hypothesis expects)", fontsize=10, color=INK, loc="left")
    h, l = ax.get_legend_handles_labels()
    from matplotlib.lines import Line2D
    h += [Line2D([], [], marker=m, ls="", color=MUTED) for m in PLACE_MARK.values()]; l += [f"spare: {p}" for p in PLACE_MARK]
    ax.legend(h, l, fontsize=8, ncol=2, frameon=False, loc="best")
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout(); fig.savefig(os.path.join(FIGS, "D_by_target_and_strength.png"), dpi=150); plt.close(fig)
    figures.append("figures/D_by_target_and_strength.png")

    # 2. E at 10% loss vs E at 50% loss
    fig, axes = plt.subplots(1, 4, figsize=(11, 3.8), sharey=False)
    for ax, t in zip(axes, targets):
        for s in (3, 30, 300):
            sub = [r for r in comparisons if r["target"] == t and r["sellerStrength"] == s]
            for r in sub:
                ax.plot([0, 1], [r["E_sev0.1"], r["E_sev0.5"]], color=COL[s], alpha=0.35, lw=0.9)
            ax.plot([0, 1], [statistics.fmean(r["E_sev0.1"] for r in sub), statistics.fmean(r["E_sev0.5"] for r in sub)], color=COL[s], lw=2.5, label=f"strength {s} (mean)")
        ax.axhline(0, color=MUTED, lw=0.8)
        ax.set_xticks([0, 1], ["10% loss", "50% loss"]); ax.set_xlim(-0.2, 1.2)
        ax.set_title(t if t != "MEAST" else "MEAST (separate)", fontsize=10, color=INK)
        ax.spines[["top", "right"]].set_visible(False)
    axes[0].set_ylabel("E = y(80% switching) - y(20%)")
    axes[0].legend(fontsize=7, frameon=False)
    fig.suptitle("Effect of switching E at a small and a large loss. A line going up = positive D", fontsize=10, x=0.01, ha="left")
    fig.tight_layout(); fig.savefig(os.path.join(FIGS, "E_vs_severity.png"), dpi=150); plt.close(fig)
    figures.append("figures/E_vs_severity.png")

    # 3. Sensitivity sign chart
    labels = ["unchanged (main_v4)"] + [f"{v} = {val:g}" for v, val in variants]
    rowsets = [[r for r in sens_rows if r["varied"].startswith("(unchanged")]] + [[r for r in sens_rows if r["varied"] == v and r["value"] == val] for v, val in variants]
    fig, ax = plt.subplots(figsize=(9, 6.5))
    SC = {"positive": "#4C78A8", "none": "#BBBBBB", "negative": "#E45756"}
    for i, rs in enumerate(rowsets):
        for j, (yr, t) in enumerate(cells):
            r = next(x for x in rs if x["year"] == yr and x["target"] == t)
            ax.add_patch(plt.Rectangle((j, i), 0.95, 0.9, color=SC[r["sign"]]))
            ax.text(j + 0.475, i + 0.45, f"{r['D']:+.4f}", ha="center", va="center", fontsize=6.5, color="white" if r["sign"] != "none" else INK)
            if r["sign_changed"]:
                ax.add_patch(plt.Rectangle((j, i), 0.95, 0.9, fill=False, ec=INK, lw=2))
    ax.set_xlim(0, len(cells)); ax.set_ylim(len(rowsets), 0)
    ax.set_xticks([j + 0.475 for j in range(len(cells))], [f"{t}\n{yr}" for yr, t in cells], fontsize=8)
    ax.set_yticks([i + 0.45 for i in range(len(rowsets))], labels, fontsize=8)
    ax.tick_params(length=0)
    for s_ in ax.spines.values(): s_.set_visible(False)
    ax.set_title("Sign of D in the side test (blue positive, red negative, grey |D| <= 0.001).\nBlack frame = sign differs from the unchanged case. Corrected data, strength 30, saudi spare.", fontsize=9, color=INK, loc="left")
    fig.tight_layout(); fig.savefig(os.path.join(FIGS, "sensitivity_signs.png"), dpi=150); plt.close(fig)
    figures.append("figures/sensitivity_signs.png")
except ImportError as e:
    figures.append("not made: " + str(e))

# ---------------------------------------------------------------- summary
graph = json.load(open(os.path.join(PROJECT, "..", "..", "lab/graph/graph.json")))
gnodes = graph["nodes"] if isinstance(graph, dict) else graph
fingerprints = {n["id"]: n.get("code_fingerprint") for n in gnodes if n.get("id") in ("result:agentcountry:main_v4", "result:agentcountry:sensitivity_v4")}
mm = json.load(open(os.path.join(PROJECT, "experiments/output/main_v4.manifest.json")))
sm = json.load(open(os.path.join(PROJECT, "experiments/output/sensitivity_v4.manifest.json")))
summary = {
    "label": "Hypothesis drafted by AI (Claude), approved by Pranav Atreya for an overnight run.",
    "caveat": "The model is an unvalidated prototype. These are statements about the model, not about real countries.",
    "inputs": {
        "main_v4.csv": {"rows": len(main), "sha256": sha256(MAIN_CSV), "manifest_results_sha256": mm["results_sha256"], "git_commit": mm["git_commit"],
                        "uncommitted_changes_flag": mm["uncommitted_changes"], "code": mm["code"]},
        "sensitivity_v4.csv": {"rows": len(sens), "sha256": sha256(SENS_CSV), "manifest_results_sha256": sm["results_sha256"], "git_commit": sm["git_commit"],
                               "uncommitted_changes_flag": sm["uncommitted_changes"], "code": sm["code"]},
    },
    "code_fingerprint_from_lab_graph": fingerprints,
    "rules": {"tolerance": TOL, "positive": "D > 0.001", "negative": "D < -0.001", "no_difference": "|D| <= 0.001",
              "supported": "positive share >= 0.8 and more than half positive in every target, strength, placement, year and data version",
              "not_supported": "positive share <= 0.5", "mixed": "anything else"},
    "main_test": {k: v for k, v in MAIN.items()},
    "meast": {k: v for k, v in MEAST.items()},
    "two_way": two_ways,
    "sensitivity": {
        "center": center_select | {"years": SENS_PLAN["grid"]["year"]},
        "fixed_setting_mismatches_vs_main": mismatches, "routeGrowth_default_in_model": route_default,
        "center_recomputed_with_sensitivity_settings": center_recomputed,
        "comparisons": len(sens_rows) - len(cells), "center_cells": len(cells),
        "center_positive": sum(r["sign"] == "positive" for r in sens_rows[:len(cells)]),
        "sign_changes": [{k: r[k] for k in ("varied", "value", "year", "target", "center_D", "D", "center_sign", "sign", "strict_flip")} for r in changes],
        "n_sign_changes": len(changes), "n_strict_flips": sum(r["strict_flip"] for r in changes),
        "n_sign_changes_where_center_is_no_difference": sum(r["center_sign"] == "none" for r in changes),
        "n_sign_changes_where_variant_is_no_difference": sum(r["sign"] == "none" for r in changes),
        "by_variant": [{"varied": v, "value": val,
                        "positive": sum(r["sign"] == "positive" for r in sens_rows if r["varied"] == v and r["value"] == val),
                        "negative": sum(r["sign"] == "negative" for r in sens_rows if r["varied"] == v and r["value"] == val),
                        "none": sum(r["sign"] == "none" for r in sens_rows if r["varied"] == v and r["value"] == val),
                        "sign_changes": sum(r["sign_changed"] for r in sens_rows if r["varied"] == v and r["value"] == val)} for v, val in variants],
    },
    "figures": figures,
}
json.dump(summary, open(os.path.join(HERE, "summary.json"), "w"), indent=2)

# Markdown tables for RESULTS.md (pasted from this file, so every number comes from this script)
NAMES = {"value": "Group", "target": "Disrupted place", "sellerStrength": "Seller strength", "spareWhere": "Spare placement", "year": "Year", "data": "Data version"}
def fmt(v):
    return str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)
md = []
def table(title, rows, cols):
    md.append(f"#### {title}\n")
    md.append("| " + "".join(NAMES.get(c, c) + " | " for c in cols) + "Comparisons | Positive | No difference | Negative | Share positive | Median D | Smallest D | Largest D | Mean spareCoverage at 10% loss | at 50% loss |")
    md.append("|" + "---|" * (len(cols) + 10))
    for t in rows:
        md.append("| " + "".join(fmt(t[c]) + " | " for c in cols) + f"{t['n']} | {t['positive']} | {t['no_difference']} | {t['negative']} | {t['positive_share']:.1%} | {t['median_D']:+.4f} | {t['min_D']:+.4f} | {t['max_D']:+.4f} | {t['mean_spareCoverage_sev0.1']:.2f} | {t['mean_spareCoverage_sev0.5']:.2f} |")
    md.append("")
for label, V in (("Main test (SAU, RUS, USA)", MAIN), ("Middle East (MEAST), separate", MEAST)):
    table(f"{label}: all", [V["overall"]], [])
    for g in GROUPS:
        if label.startswith("Middle") and g == "target":
            continue
        table(f"{label}: by {NAMES[g].lower()}", [s for s in V["subgroups"] if s["group"] == g], ["value"])
for name, rows in two_ways.items():
    cols = [k for k in rows[0] if k in GROUPS]
    table(name.replace("_x_", " x ").replace("MEAST_", "MEAST: "), rows, cols)
md.append("#### Side test: D for each changed assumption\n")
md.append("| Changed assumption | " + " | ".join(f"{t} {yr}" for yr, t in cells) + " | Sign changes |")
md.append("|---|" + "---|" * (len(cells) + 1))
def cellstr(r):
    mark = {"positive": "+", "negative": "\u2212", "none": "0"}[r["sign"]]
    return f"{r['D']:+.4f} ({mark}){' **changed**' if r['sign_changed'] else ''}"
groups = [("unchanged (from main_v4)", [r for r in sens_rows if r["varied"].startswith("(unchanged")])] + [(f"{v} = {val:g}", [r for r in sens_rows if r["varied"] == v and r["value"] == val]) for v, val in variants]
for lab, rs in groups:
    by = {(r["year"], r["target"]): r for r in rs}
    md.append(f"| {lab} | " + " | ".join(cellstr(by[c]) for c in cells) + f" | {sum(r['sign_changed'] for r in rs)} |")
md.append("")
open(os.path.join(TABLES, "tables_for_results.md"), "w").write("\n".join(md) + "\n")

print("MAIN:", MAIN["verdict"], {k: MAIN["overall"][k] for k in ("n", "positive", "negative", "no_difference", "positive_share", "median_D")})
print("  subgroups not more than half positive:", MAIN["subgroups_not_more_than_half"])
for s in MAIN["subgroups"]:
    print(f"  {s['group']}={s['value']}: {s['positive']}/{s['n']} positive, {s['negative']} negative, median D {s['median_D']}")
print("  margins:", MAIN["margins"])
for name, rows in two_ways.items():
    print(" ", name)
    for t in rows:
        lab = " ".join(f"{k}={t[k]}" for k in t if k in GROUPS)
        print(f"    {lab}: {t['positive']}/{t['n']} pos, {t['negative']} neg, median D {t['median_D']}, cov {t['mean_spareCoverage_sev0.1']}->{t['mean_spareCoverage_sev0.5']}")
print("MEAST:", MEAST["verdict"], {k: MEAST["overall"][k] for k in ("n", "positive", "negative", "no_difference", "positive_share", "median_D")})
print("  subgroups not more than half positive:", MEAST["subgroups_not_more_than_half"])
print("SENSITIVITY: mismatches", mismatches, "| center recomputed", center_recomputed, "| sign changes", len(changes))
for r in changes:
    print(f"  {r['varied']}={r['value']} {r['target']} {r['year']}: {r['center_sign']} ({r['center_D']}) -> {r['sign']} ({r['D']})")

# ---------------------------------------------------------------- RESULTS.md from RESULTS.template.md
def cnt(rows):
    return tally(rows) if rows else {"n": 0, "positive": 0, "negative": 0, "no_difference": 0}


def pick(**kw):
    return cnt([r for r in comparisons if all(r[k] == v for k, v in kw.items())])


usa18, usa3 = pick(target="USA", year=2018.0), pick(target="USA", sellerStrength=3.0)
usa_sa, usa_me, usa_ev = pick(target="USA", spareWhere="saudi"), pick(target="USA", spareWhere="middle_east"), pick(target="USA", spareWhere="even")
s3 = next(s for s in MAIN["subgroups"] if s["group"] == "sellerStrength" and s["value"] == 3.0)
y18 = next(s for s in MAIN["subgroups"] if s["group"] == "year" and s["value"] == 2018.0)
usa = next(s for s in MAIN["subgroups"] if s["group"] == "target" and s["value"] == "USA")
sau18, rus18 = pick(target="SAU", year=2018.0), pick(target="RUS", year=2018.0)
saurus = cnt([r for r in comparisons if r["target"] in ("SAU", "RUS")])
bv = summary["sensitivity"]["by_variant"]
SIGNWORD = {"positive": "positive", "negative": "negative", "none": "no difference"}
flip_rows = "\n".join(f"| {r['varied']} = {r['value']:g} | {r['target']} {int(r['year'])} | {r['center_D']:+.6f} | {r['D']:+.6f} |" for r in changes if r["strict_flip"])
change_rows = "\n".join(f"| {r['varied']} = {r['value']:g} | {r['target']} {int(r['year'])} | {SIGNWORD[r['center_sign']]} ({r['center_D']:+.6f}) | {SIGNWORD[r['sign']]} ({r['D']:+.6f}) |" for r in changes)
names = [f"{b['varied']} {b['value']:g}" for b in bv if b["sign_changes"] == 0]
vals = {
    "main_rows": len(main), "sens_rows": len(sens), "main_commit": mm["git_commit"][:7], "sens_commit": sm["git_commit"][:7],
    "fp_main": (fingerprints.get("result:agentcountry:main_v4") or "not found")[:12], "fp_sens": (fingerprints.get("result:agentcountry:sensitivity_v4") or "not found")[:12],
    "main_sha": sha256(MAIN_CSV), "sens_sha": sha256(SENS_CSV), "main_flag": str(mm["uncommitted_changes"]).lower(), "sens_flag": str(sm["uncommitted_changes"]).lower(),
    "main_verdict": MAIN["verdict"].upper(), "main_pos": MAIN["overall"]["positive"], "main_n": MAIN["overall"]["n"], "main_share": f"{MAIN['overall']['positive_share']:.1%}",
    "main_none": MAIN["overall"]["no_difference"], "main_neg": MAIN["overall"]["negative"], "E1": f"{MAIN['overall']['mean_E_sev0.1']:+.4f}", "E5": f"{MAIN['overall']['mean_E_sev0.5']:+.4f}",
    "main_med": f"{MAIN['overall']['median_D']:+.4f}", "need80": MAIN["margins"]["positives_needed_for_80pct"], "spare80": MAIN["margins"]["spare_positives_above_80pct"],
    "usa_pos": usa["positive"], "usa_n": usa["n"], "usa_need": usa["n"] // 2 + 1,
    "meast_verdict": MEAST["verdict"].upper(), "meast_pos": MEAST["overall"]["positive"], "meast_n": MEAST["overall"]["n"],
    "meast_min": f"{MEAST['overall']['min_D']:+.4f}", "meast_med": f"{MEAST['overall']['median_D']:+.4f}",
    "usa18_pos": usa18["positive"], "usa18_n": usa18["n"], "usa18_neg": usa18["negative"], "usa18_none": usa18["no_difference"],
    "usa3_pos": usa3["positive"], "usa3_n": usa3["n"], "usa3_neg": usa3["negative"],
    "usa_saudi_pos": usa_sa["positive"], "usa_me_pos": usa_me["positive"], "usa_saudi_n": usa_sa["n"], "usa_even_pos": usa_ev["positive"],
    "s3_share": f"{s3['positive_share']:.1%}", "y18_pos": y18["positive"], "y18_n": y18["n"],
    "sau18_pos": sau18["positive"], "sau18_n": sau18["n"], "rus18_pos": rus18["positive"], "rus18_n": rus18["n"],
    "saurus_pos": saurus["positive"], "saurus_n": saurus["n"],
    "cov1": f"{MAIN['overall']['mean_spareCoverage_sev0.1']:.2f}", "cov5": f"{MAIN['overall']['mean_spareCoverage_sev0.5']:.2f}",
    "center_runs": center_recomputed.get("runs"), "center_equal": center_recomputed.get("equal_to_main_v4"),
    "center_pos": summary["sensitivity"]["center_positive"], "usa18_center": f"{center[(2018, 'USA')][0]:+.6f}",
    "sens_comp": summary["sensitivity"]["comparisons"], "n_changes": len(changes), "n_flips": summary["sensitivity"]["n_strict_flips"],
    "n_center_none": summary["sensitivity"]["n_sign_changes_where_center_is_no_difference"],
    "flip_rows": flip_rows, "change_rows": change_rows,
    "ss_changes": sum(b["sign_changes"] for b in bv if b["varied"] == "spareShare"),
    "no_change_list": ", ".join(names[:-1]) + " and " + names[-1] if len(names) > 1 else (names[0] if names else "none"),
    "n_var_changed": sum(b["sign_changes"] > 0 for b in bv), "n_var": len(bv),
    "all_n": len(comparisons), "tables": "\n".join(md),
}
template = open(os.path.join(HERE, "RESULTS.template.md")).read()
open(os.path.join(HERE, "RESULTS.md"), "w").write(template.format(**vals))
print("wrote RESULTS.md")
