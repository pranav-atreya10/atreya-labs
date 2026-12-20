"""Check Pranav's filtered BACI file against the committed crude-oil data.

The filtered file (data/raw/baci/BACI_HS17_filtered.csv.gz) was made on Pranav's Mac by a script that read the official
BACI_HS17_V202601.zip and kept only a few product codes. This script takes its crude rows (270900) and runs them through
the SAME rules as src/build_oil_network.py (price screen, barrels per tonne, node mapping, small-route cut), then compares:
  1. every node-to-node flow with data/oil/node_flows.csv (kbd, tonnes, value, number of country pairs)
  2. every replaced quantity with data/oil/replaced_quantities.csv
  3. every simulator route, and each node's demand, with simulation/js/oil-data.js
     (production is read from the committed data/oil/node_balances.csv, because the EIA file is not in this workspace)

Run: python3 src/verify_baci_filtered.py   (writes data/raw/baci/BACI_HS17_filtered.csv.gz.verification.json)
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
import build_oil_network as oil  # noqa: E402

FILTERED = ROOT / "data" / "raw" / "baci" / "BACI_HS17_filtered.csv.gz"
CODES = ROOT / "data" / "raw" / "baci" / "country_codes_V202601.csv"
TOL = 1e-3   # the committed CSVs are written with 4 decimals (3 in replaced_quantities.csv)


def load_filtered(product: str) -> pd.DataFrame:
    rows = pd.read_csv(FILTERED, dtype={"k": "string", "q": "string"})
    rows = rows[rows["k"] == product].copy()
    rows["q"] = pd.to_numeric(rows["q"].str.strip(), errors="coerce")
    return rows


def main() -> None:
    nodes, node_of = oil.load_geography()
    codes = pd.read_csv(CODES, keep_default_na=False)
    iso2 = {**dict(zip(codes["country_code"], codes["country_iso2"])), **oil.ISO2_FIXES}
    names = {**dict(zip(codes["country_code"], codes["country_name"])), 490: "Taiwan (BACI: Other Asia, nes)"}
    raw = load_filtered(oil.PRODUCT)
    old_flows = pd.read_csv(ROOT / "data" / "oil" / "node_flows.csv")
    old_fixes = pd.read_csv(ROOT / "data" / "oil" / "replaced_quantities.csv")
    old_bal = pd.read_csv(ROOT / "data" / "oil" / "node_balances.csv")
    page = json.loads(subprocess.run(["node", "-e", "process.stdout.write(JSON.stringify(require('./simulation/js/oil-data.js')))"],
                                     cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    report = {"file": FILTERED.name, "product": oil.PRODUCT, "rules": "src/build_oil_network.py (same functions, imported)", "years": {}}
    for year in oil.YEARS:
        rows = oil.screen_quantities(raw[raw["t"] == year].reset_index(drop=True))
        rows["exporter"], rows["importer"] = rows["i"].map(names), rows["j"].map(names)
        rows["from_node"], rows["to_node"] = rows["i"].map(iso2).map(node_of), rows["j"].map(iso2).map(node_of)
        rows["kbd"] = rows["tonnes"] * oil.BARRELS_PER_TONNE / oil.days_in(year) / 1000
        good = rows.dropna(subset=["from_node", "to_node"])
        between = good[good["from_node"] != good["to_node"]]
        flows = between.groupby(["from_node", "to_node"], as_index=False).agg(
            kbd=("kbd", "sum"), tonnes=("tonnes", "sum"), value_thousand_usd=("v", "sum"), country_pairs=("i", "size"))
        old = old_flows[old_flows["year"] == year].merge(flows, on=["from_node", "to_node"], how="outer", suffixes=("_old", "_new"), indicator=True)
        only = old[old["_merge"] != "both"]
        both = old[old["_merge"] == "both"]
        diff = {c: float((both[c + "_old"] - both[c + "_new"]).abs().max()) for c in ["kbd", "tonnes", "value_thousand_usd", "country_pairs"]}
        rel = float(((both["tonnes_old"] - both["tonnes_new"]).abs() / both["tonnes_old"].abs().clip(lower=1)).max())
        fixes = rows[rows["reason"] != ""]
        of = old_fixes[old_fixes["year"] == year]
        fix_match = len(fixes) == len(of) and sorted(fixes["reason"]) == sorted(of["reason"]) and \
            abs(fixes["tonnes"].sum() - of["used_tonnes"].sum()) < max(1.0, 1e-6 * of["used_tonnes"].sum())
        # Simulator network: committed production + rebuilt flows, through the same function
        bal = old_bal[old_bal["year"] == year].copy()
        net, _ = oil.simulator_network(year, flows, bal)
        ref = page[str(year)]
        r_old = {(a, b): f for a, b, f in ref["routes"]}
        r_new = {(a, b): f for a, b, f in net["routes"]}
        route_diff = max(abs(r_old.get(k, -1) - r_new.get(k, -1)) for k in set(r_old) | set(r_new))
        demand_diff = max(abs(ref["nodes"][n]["demand"] - net["nodes"][n]["demand"]) for n in ref["nodes"])
        ok = not len(only) and diff["kbd"] <= TOL and diff["country_pairs"] == 0 and fix_match and route_diff <= 0.011 and demand_diff <= 0.011
        report["years"][str(year)] = {
            "source_rows": int(len(rows)), "node_flows_old": int((old_flows["year"] == year).sum()), "node_flows_new": int(len(flows)),
            "flows_only_on_one_side": int(len(only)), "max_abs_diff": diff, "max_rel_diff_tonnes": rel,
            "replaced_quantities_old": int(len(of)), "replaced_quantities_new": int(len(fixes)), "replaced_match": bool(fix_match),
            "simulator_routes_old": len(r_old), "simulator_routes_new": len(r_new), "max_route_diff_kbd": route_diff,
            "max_demand_diff_kbd": demand_diff, "match": bool(ok)}
        print(year, "MATCH" if ok else "DIFFERENT", report["years"][str(year)])
    report["all_years_match"] = all(y["match"] for y in report["years"].values())
    report["note"] = ("Rounding: committed CSVs keep 4 decimals and oil-data.js 2, so differences up to those roundings count as a match. "
                      "Grades and JODI stock days were not rebuilt (the JODI-Oil and EIA raw files are not in this workspace); "
                      "production was taken from the committed node_balances.csv.")
    out = FILTERED.with_name(FILTERED.name + ".verification.json")
    out.write_text(json.dumps(report, indent=2) + "\n")
    print("all years match:", report["all_years_match"], "->", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
