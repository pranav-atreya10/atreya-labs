"""Model change 3: build the network for a product other than crude oil, for the same 40 nodes, 2017-2024.

    python3 src/build_product_network.py --product 1006 --production usda_psd
    python3 src/build_product_network.py --all            # every product and production source below
    python3 src/build_product_network.py --extract        # (re)write the committed extracts from the raw FAOSTAT and JODI-Gas files

Crude oil (270900) is still built by src/build_oil_network.py (production from U.S. EIA). `--product 270900` runs that script.

Sources, each kept separate in the outputs:
  trade       CEPII BACI HS17, tonnes (q) and value (v). By default from data/raw/baci/BACI_HS17_filtered.csv.gz
              (Pranav's filtered copy of the official zip; its crude rows rebuild data/oil exactly, see src/verify_baci_filtered.py)
  production  one reader per source (--production):
                faostat   FAOSTAT QCL, element 5510 Production. Rice is PADDY there: it is turned into milled rice with the
                          USDA PSD milling rate of that country and year, or the PSD world rate (milled / rough production)
                          for countries PSD does not cover.
                usda_psd  USDA PSD "Production" (rice is already milled). The EU is one row in PSD: it is split between EU
                          members by their FAOSTAT production shares (ASSUMED, stated in the manifest).
                jodi_gas  LNG: JODI-Gas LNG exports (EXPLNG), million m3 turned into tonnes with a factor worked out from JODI
                          rows that report both m3 and tonnes. Countries without 12 reported months use their BACI exports (ASSUMED).
                trade     NO production source: production = the place's exports to other places in BACI (ASSUMED rule).
                          Then a place's use equals its imports. Goods made and used at home are left out of the model.
  checks      rice and wheat: USDA PSD Domestic Consumption grades the derived use; PSD Ending Stocks give stock days.
              LNG: JODI-Gas LNG imports grade the BACI imports. Other products: nothing to check against ("unchecked").

Rules, the same as crude oil where they apply (src/build_oil_network.py):
  1. BACI code 490 ("Other Asia, nes") is Taiwan.
  2. "corrected" quantities: a quantity is replaced when it is missing, or when its implied price is below half or above twice
     that year's value-weighted median price FOR ITS 6-DIGIT CODE. The replacement is value / median price. Every one is logged.
     "reported" quantities: exactly as in BACI; missing ones are left out.
  3. Use is DERIVED: production + imports - exports. If it comes out negative, use is 0 and the gap is reported.
  4. Checks never change a number. They only grade how far the derived numbers can be trusted.
Market years (USDA PSD) are treated as the calendar year they start in (ASSUMED).
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import subprocess
import sys
import zipfile
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW, OUT = ROOT / "data" / "raw", ROOT / "data" / "products"
JS_OUT = ROOT / "simulation" / "js" / "data"
BACI_FILTERED = RAW / "baci" / "BACI_HS17_filtered.csv.gz"
BACI_CODES = RAW / "baci" / "country_codes_V202601.csv"
FAOSTAT_ZIP = RAW / "faostat" / "Production_Crops_Livestock_E_All_Data.zip"
PSD_ZIP = RAW / "usda_psd" / "psd_grains_pulses_csv.zip"
JODI_GAS_ZIP = RAW / "jodi_gas" / "GAS_world_NewFormat.zip"
FAOSTAT_EXTRACT = OUT / "faostat_extract.csv"
JODI_GAS_EXTRACT = OUT / "jodi_gas_lng_extract.csv"
YEARS = range(2017, 2025)
EXTRACT_YEARS = range(2015, 2025)
PRICE_LOW, PRICE_HIGH = 0.5, 2.0
GRADES = [(0.15, "good"), (0.30, "fair")]
MIN_COVERAGE = 0.8
ISO2_FIXES = {490: "TW", 516: "NA"}
# M49 codes where BACI uses a different number (BACI follows UN Comtrade's reporter codes)
M49_FIXES = {250: "FR", 578: "NO", 356: "IN", 756: "CH", 840: "US", 158: "TW", 710: "ZA"}
EU27 = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split()
PSD_NAMES = {"Bolivia": "BO", "Bosnia and Herzegovina": "BA", "Brunei": "BN", "Burma": "MM", "Congo (Brazzaville)": "CG",
             "Congo (Kinshasa)": "CD", "Cote d'Ivoire": "CI", "Dominican Republic": "DO", "Gambia, The": "GM", "Hong Kong": "HK",
             "Korea, North": "KP", "Korea, South": "KR", "Laos": "LA", "Moldova": "MD", "Reunion": "RE", "Russia": "RU",
             "Taiwan": "TW", "Tanzania": "TZ", "Turkey": "TR", "United States": "US", "Vietnam": "VN"}

# Each product: codes summed into it, unit, and which production sources exist here.
PRODUCTS = {
    "1006": {"name": "rice (milled equivalent)", "codes": ["100610", "100620", "100630", "100640"], "paddy": "100610",
             "unit": "tonnes a day (milled equivalent)", "volume_unit": "thousand tonnes", "per_tonne": 1.0, "divisor": 1000,
             "min_flow": 10.0, "productions": ["usda_psd", "faostat"], "faostat_item": 27, "psd": "Rice, Milled", "target": "IND",
             "assumed": ["Husked (brown) rice 100620 and broken rice 100640 are counted tonne for tonne as milled rice (ASSUMED; brown rice "
                         "loses some weight when milled). Paddy 100610 is turned into milled rice with the USDA PSD world milling rate of that year."]},
    "1001": {"name": "wheat and meslin", "codes": ["100111", "100119", "100191", "100199"],
             "unit": "tonnes a day", "volume_unit": "thousand tonnes", "per_tonne": 1.0, "divisor": 1000,
             "min_flow": 10.0, "productions": ["usda_psd", "faostat"], "faostat_item": 15, "psd": "Wheat", "target": "RUS", "assumed": []},
    "271111": {"name": "liquefied natural gas (LNG)", "codes": ["271111"],
               "unit": "tonnes of LNG a day", "volume_unit": "thousand tonnes of LNG", "per_tonne": 1.0, "divisor": 1000,
               "min_flow": 10.0, "productions": ["jodi_gas", "trade"], "target": "USA",
               "assumed": ["LNG production of a place = its LNG exports (liquefaction for home use is ignored), from JODI-Gas where all 12 "
                           "months are reported, otherwise its BACI exports (ASSUMED)."]},
    "310210": {"name": "urea", "codes": ["310210"], "unit": "tonnes a day", "volume_unit": "thousand tonnes", "per_tonne": 1.0,
               "divisor": 1000, "min_flow": 10.0, "productions": ["trade"], "target": "RUS", "assumed": []},
    "310420": {"name": "potassium chloride (potash)", "codes": ["310420"], "unit": "tonnes a day", "volume_unit": "thousand tonnes",
               "per_tonne": 1.0, "divisor": 1000, "min_flow": 10.0, "productions": ["trade"], "target": "CAN", "assumed": []},
    "811292": {"name": "gallium, germanium, hafnium, indium, niobium, rhenium and vanadium, unwrought, waste, scrap, powders",
               "codes": ["811292"], "unit": "kilograms a day", "volume_unit": "tonnes", "per_tonne": 1000.0, "divisor": 1000,
               "min_flow": 1.0, "productions": ["trade"], "target": "CHN",
               "assumed": ["WARNING: HS17 811292 BUNDLES SEVEN METALS (gallium, germanium, hafnium, indium, niobium, rhenium, vanadium). "
                           "It is NOT gallium. Any use of it as 'gallium' is an ASSUMPTION that the bundle moves like gallium."]},
}
TRADE_RULE = ("ASSUMED (no production source in this repository): production of a place = its BACI exports to other places, so its use "
              "= its imports. Goods made and used at home are left out, so every place looks more dependent on trade than it is.")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def check_source(path: Path) -> dict:
    note = json.loads(path.with_name(path.name + ".source.json").read_text())
    if note["sha256"] != sha256(path):
        raise ValueError(f"{path.name} does not match its saved source record")
    return {"file": str(path.relative_to(ROOT)), "url": note["url"], "sha256": note["sha256"], "retrieved_at": note["retrieved_at"]}


def load_geography() -> tuple[list[dict], dict[str, str]]:
    script = "const g=require('./simulation/js/geography.js');process.stdout.write(JSON.stringify(g.nodes))"
    nodes = json.loads(subprocess.run(["node", "-e", script], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    return nodes, {c: n["id"] for n in nodes for c in n["countries"] + n["territories"]}


def days_in(year: int) -> int:
    return 366 if year % 4 == 0 else 365


def baci_codes() -> tuple[dict, dict]:
    codes = pd.read_csv(BACI_CODES, keep_default_na=False)
    iso2 = {**dict(zip(codes["country_code"], codes["country_iso2"])), **ISO2_FIXES}
    names = {**dict(zip(codes["country_code"], codes["country_name"])), 490: "Taiwan (BACI: Other Asia, nes)"}
    return iso2, names


# ---------- extracts (raw -> small committed files) ----------
def m49_to_iso2() -> dict[int, str]:
    iso2, _ = baci_codes()
    out = {code: i for code, i in iso2.items() if isinstance(i, str) and len(i) == 2}
    out.update(M49_FIXES)
    return out


def write_extracts() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    m49 = m49_to_iso2()
    with zipfile.ZipFile(FAOSTAT_ZIP) as z:
        d = pd.read_csv(z.open("Production_Crops_Livestock_E_All_Data_NOFLAG.csv"), encoding="latin-1", dtype={"Area Code (M49)": str})
    d = d[d["Item Code"].isin([27, 15]) & (d["Element Code"] == 5510)]
    d["m49"] = d["Area Code (M49)"].str.strip("'").astype(int)
    d["iso2"] = d["m49"].map(m49)
    d = d[d["Area Code"] < 5000]                                # FAO region totals have codes of 5000 and more
    d = d[d["Area Code"] != 351]                                # "China" = mainland + Hong Kong + Macao + Taiwan, counted separately
    keep = ["Area Code", "Area Code (M49)", "Area", "iso2", "Item Code", "Item", "Element Code", "Unit"] + [f"Y{y}" for y in EXTRACT_YEARS]
    d[keep].sort_values(["Item Code", "Area"]).to_csv(FAOSTAT_EXTRACT, index=False, float_format="%.0f")
    with zipfile.ZipFile(JODI_GAS_ZIP) as z:
        g = pd.read_csv(z.open("STAGING_world_NewFormat.csv"), keep_default_na=False)
    g = g[g["FLOW_BREAKDOWN"].isin(["EXPLNG", "IMPLNG"]) & g["UNIT_MEASURE"].isin(["M3", "KTONS"])].copy()
    g["year"] = g["TIME_PERIOD"].str[:4].astype(int)
    g = g[g["year"].isin(list(EXTRACT_YEARS))]
    g["OBS_VALUE"] = pd.to_numeric(g["OBS_VALUE"], errors="coerce")
    factor = lng_factor(g)
    # Only yearly totals and the number of months reported are kept, not JODI's monthly rows
    yearly = g.dropna(subset=["OBS_VALUE"]).groupby(["REF_AREA", "year", "FLOW_BREAKDOWN", "UNIT_MEASURE"])["OBS_VALUE"].agg(total="sum", months="count").reset_index()
    yearly.to_csv(JODI_GAS_EXTRACT, index=False, float_format="%.3f")
    note = {"made_by": "src/build_product_network.py --extract", "from": {FAOSTAT_ZIP.name: sha256(FAOSTAT_ZIP), JODI_GAS_ZIP.name: sha256(JODI_GAS_ZIP)},
            "outputs": {FAOSTAT_EXTRACT.name: sha256(FAOSTAT_EXTRACT), JODI_GAS_EXTRACT.name: sha256(JODI_GAS_EXTRACT)},
            "faostat": "FAOSTAT QCL, items 27 Rice (paddy) and 15 Wheat, element 5510 Production (t), 2015-2024, countries only (region totals "
                       "and the 'China' total removed). Licence CC BY 4.0. Cite: FAO. 2025. FAOSTAT: Crops and livestock products. Accessed 20 December 2026.",
            "lng_m3_per_kt": factor,
            "lng_m3_per_kt_method": "million m3 per thousand tonnes of LNG = sum of m3 / sum of thousand tonnes over JODI-Gas LNG rows (country-month-flow) that report "
                                    "both units above 0, 2015-2024, leaving out countries whose own ratio is outside 1 to 2 (units mixed up).",
            "jodi_gas": "JODI-Gas World Database, LNG exports and imports (EXPLNG, IMPLNG): YEARLY totals by country and unit (million m3, thousand tonnes) "
                        "and the number of months reported, 2015-2024 (JODI's monthly rows are not republished). "
                        "Cite: International Energy Forum (IEF). Joint Organizations Data Initiative (JODI) Database, www.jodidata.org, accessed 20 December 2026."}
    (OUT / "extracts.manifest.json").write_text(json.dumps(note, indent=2) + "\n")
    print("wrote", FAOSTAT_EXTRACT.relative_to(ROOT), JODI_GAS_EXTRACT.relative_to(ROOT))


def check_extracts() -> list[dict]:
    """The extracts are committed. When the raw files are here too, the extracts must match them."""
    note = json.loads((OUT / "extracts.manifest.json").read_text())
    for name, digest in note["outputs"].items():
        if sha256(OUT / name) != digest:
            raise ValueError(f"{name} was changed after it was extracted")
    for raw in (FAOSTAT_ZIP, JODI_GAS_ZIP):
        if raw.exists() and note["from"][raw.name] != sha256(raw):
            raise ValueError(f"{raw.name} is not the file the extracts were made from: run --extract")
    return [{"file": str((OUT / n).relative_to(ROOT)), "sha256": d, "extracted_from": note["from"]} for n, d in note["outputs"].items()]


# ---------- readers ----------
def load_trade(codes: list[str]) -> pd.DataFrame:
    rows = pd.read_csv(BACI_FILTERED, dtype={"k": "string", "q": "string"})
    rows = rows[rows["k"].isin(codes)].copy()
    rows["q"] = pd.to_numeric(rows["q"].str.strip(), errors="coerce")
    return rows


def screen(rows: pd.DataFrame) -> pd.DataFrame:
    """Rule 2, per year and per 6-digit code. The median is weighted by value."""
    parts = []
    for _, g in rows.groupby(["t", "k"]):
        g = g.copy()
        price = g["v"] / g["q"]
        ranked = pd.DataFrame({"p": price, "v": g["v"]}).dropna().sort_values("p")
        median = ranked.loc[ranked["v"].cumsum() >= ranked["v"].sum() / 2, "p"].iloc[0] if len(ranked) else float("nan")
        g["reason"] = ""
        g.loc[price < PRICE_LOW * median, "reason"] = "implied price too low"
        g.loc[price > PRICE_HIGH * median, "reason"] = "implied price too high"
        g.loc[g["q"].isna(), "reason"] = "quantity missing"
        g["tonnes_corrected"] = g["q"].where(g["reason"] == "", g["v"] / median)
        g["tonnes_reported"] = g["q"]
        g["implied_usd_per_tonne"], g["median_usd_per_tonne"] = price * 1000, median * 1000
        parts.append(g)
    return pd.concat(parts, ignore_index=True)


def load_psd() -> pd.DataFrame:
    with zipfile.ZipFile(PSD_ZIP) as z:
        d = pd.read_csv(z.open("psd_grains_pulses.csv"))
    d = d[d["Market_Year"].isin(list(YEARS))]
    iso2, names = baci_codes()
    by_name = {n.lower(): i for c, n in names.items() for i in [iso2.get(c)] if isinstance(i, str) and len(i) == 2}
    d["iso2"] = d["Country_Name"].map(lambda n: PSD_NAMES.get(n) or ("EU" if n == "European Union" else by_name.get(n.lower())))
    return d


def psd_series(psd: pd.DataFrame, commodity: str, attribute: str, year: int) -> pd.Series:
    """iso2 -> tonnes (or the milling rate). The EU row stays as 'EU'."""
    s = psd[(psd["Commodity_Description"] == commodity) & (psd["Attribute_Description"] == attribute) & (psd["Market_Year"] == year)]
    s = s.dropna(subset=["iso2"]).groupby("iso2")["Value"].sum()
    return s if attribute.startswith("Milling") else s * 1000.0


def world_milling_rate(psd: pd.DataFrame, year: int) -> float:
    milled = psd_series(psd, "Rice, Milled", "Production", year).sum()
    rough = psd_series(psd, "Rice, Milled", "Rough Production", year).sum()
    return float(milled / rough)


def faostat_series(item: int, year: int) -> pd.Series:
    d = pd.read_csv(FAOSTAT_EXTRACT, keep_default_na=False, na_values=[""])
    d = d[d["Item Code"] == item].dropna(subset=["iso2"])
    return d.groupby("iso2")[f"Y{year}"].sum().fillna(0.0)


def split_eu(series: pd.Series, shares: pd.Series) -> pd.Series:
    """ASSUMED: an EU total in PSD is shared out between EU members by their FAOSTAT production shares."""
    if "EU" not in series.index:
        return series
    out = series.drop("EU")
    w = shares.reindex(EU27).fillna(0.0)
    w = w / w.sum() if w.sum() > 0 else pd.Series(1 / len(EU27), index=EU27)
    return pd.concat([out, series["EU"] * w]).groupby(level=0).sum()


def lng_factor(g: pd.DataFrame) -> float:
    """Million m3 of gas per thousand tonnes of LNG, from JODI rows (country-month-flow) that report both units."""
    both = g.pivot_table(index=["REF_AREA", "TIME_PERIOD", "FLOW_BREAKDOWN"], columns="UNIT_MEASURE", values="OBS_VALUE").dropna()
    both = both[(both["KTONS"] > 0) & (both["M3"] > 0)]
    by_country = both.groupby(level=0).apply(lambda x: x["M3"].sum() / x["KTONS"].sum())
    sane = by_country[(by_country > 1.0) & (by_country < 2.0)].index     # leaves out countries whose units are clearly mixed up
    both = both[both.index.get_level_values(0).isin(sane)]
    return float(both["M3"].sum() / both["KTONS"].sum())


def jodi_lng() -> tuple[dict, float]:
    """Per year: (exports, imports) Series iso2 -> tonnes of LNG, only countries with all 12 months. And the m3-per-tonne factor."""
    g = pd.read_csv(JODI_GAS_EXTRACT, keep_default_na=False)
    m3_per_kt = json.loads((OUT / "extracts.manifest.json").read_text())["lng_m3_per_kt"]
    out = {}
    for year in YEARS:
        y = g[g["year"] == year]
        def yearly(flow: str) -> pd.Series:
            """Million m3 turned into tonnes, or thousand tonnes: whichever is larger, because JODI often fills the unit a country
            does not use with zeros (for example Taiwan reports LNG imports in thousand tonnes and 0 in m3)."""
            def full(unit: str) -> pd.Series:
                r = y[(y["FLOW_BREAKDOWN"] == flow) & (y["UNIT_MEASURE"] == unit) & (y["months"] == 12)]
                return r.set_index("REF_AREA")["total"]
            m3, kt = full("M3") / m3_per_kt * 1000.0, full("KTONS") * 1000.0
            return pd.concat([m3, kt], axis=1).max(axis=1)
        out[year] = (yearly("EXPLNG"), yearly("IMPLNG"))
    return out, m3_per_kt


# ---------- building ----------
def grade(gap: float | None, coverage: float) -> str:
    if gap is None or coverage < MIN_COVERAGE:
        return "unchecked"
    return next((name for limit, name in GRADES if abs(gap) <= limit), "poor")


def build(product: str, production: str) -> dict:
    cfg = PRODUCTS[product]
    if production not in cfg["productions"]:
        raise SystemExit(f"Production source {production} is not available for {product}: use one of {cfg['productions']}")
    sources = [check_source(p) for p in (BACI_FILTERED, BACI_CODES)]
    nodes, node_of = load_geography()
    iso2, names = baci_codes()
    trade = screen(load_trade(cfg["codes"]))
    trade["from_iso"], trade["to_iso"] = trade["i"].map(iso2), trade["j"].map(iso2)
    trade["from_node"], trade["to_node"] = trade["from_iso"].map(node_of), trade["to_iso"].map(node_of)
    psd = None
    if "psd" in cfg:
        sources.append(check_source(PSD_ZIP))
        psd = load_psd()
    if production in ("faostat", "usda_psd") or product == "271111":
        sources += check_extracts()
    lng, m3_per_kt = (jodi_lng() if product == "271111" else (None, None))
    assumed = list(cfg["assumed"])
    if production == "trade":
        assumed.append(TRADE_RULE)
    if production == "usda_psd":
        assumed.append("USDA PSD reports the EU as one: its production, consumption and stocks are shared out between EU members by their "
                       "FAOSTAT production shares (ASSUMED). PSD market years are treated as calendar years (ASSUMED).")
    if production == "faostat" and product == "1006":
        assumed.append("FAOSTAT rice is paddy. It is turned into milled rice with each country's USDA PSD milling rate for that market year, "
                       "or the PSD world rate (milled / rough production) where PSD has none.")
    versions = {"corrected": {}, "reported": {}}
    all_flows, all_balances, summary = [], [], []
    for year in YEARS:
        rows = trade[trade["t"] == year].copy()
        milling = world_milling_rate(psd, year) if product == "1006" else None
        fao = faostat_series(cfg["faostat_item"], year) if "faostat_item" in cfg else None
        # Production by country (tonnes a year), then by node
        if production == "faostat":
            made = fao.copy()
            if product == "1006":
                rate = psd_series(psd, cfg["psd"], "Milling Rate (.9999)", year) / 10000.0
                if "EU" in rate.index:                                   # the EU's one milling rate is used for each member
                    rate = pd.concat([rate.drop("EU"), pd.Series(rate["EU"], index=[c for c in EU27 if c not in rate.index])])
                made = made * rate.where(rate > 0).reindex(made.index).fillna(milling)
        elif production == "usda_psd":
            made = split_eu(psd_series(psd, cfg["psd"], "Production", year), fao)
        for version in ("corrected", "reported"):
            col = "tonnes_" + version
            r = rows.dropna(subset=[col]).copy()
            factor = r["k"].map(lambda k: milling if product == "1006" and k == cfg["paddy"] else 1.0)
            r["rate"] = r[col] * factor * cfg["per_tonne"] / days_in(year)             # unit a day
            good = r.dropna(subset=["from_node", "to_node"])
            between = good[good["from_node"] != good["to_node"]]
            flows = between.groupby(["from_node", "to_node"], as_index=False).agg(rate=("rate", "sum"), tonnes=(col, "sum"),
                                                                                  value_thousand_usd=("v", "sum"), country_pairs=("i", "size"))
            x_all, m_all = flows.groupby("from_node")["rate"].sum(), flows.groupby("to_node")["rate"].sum()
            c_x, c_m = good.groupby("from_iso")["rate"].sum(), good.groupby("to_iso")["rate"].sum()
            per_day = lambda s: s * cfg["per_tonne"] / days_in(year)
            if production == "trade":
                node_made = {n["id"]: float(x_all.get(n["id"], 0.0)) for n in nodes}
                prod_src = {n["id"]: "BACI exports (ASSUMED rule)" for n in nodes}
            elif production == "jodi_gas":
                jx = lng[year][0]
                node_made, prod_src = {}, {}
                for n in nodes:
                    members = [c for c, v in node_of.items() if v == n["id"]]
                    from_jodi = [c for c in members if c in jx.index]
                    exp_in = between[between["from_node"] == n["id"]]
                    rest = float(exp_in[~exp_in["from_iso"].isin(from_jodi)]["rate"].sum())
                    node_made[n["id"]] = float(per_day(jx.reindex(from_jodi).sum())) + rest
                    jshare = float(per_day(jx.reindex(from_jodi).sum())) / node_made[n["id"]] if node_made[n["id"]] > 0 else 0.0
                    prod_src[n["id"]] = f"JODI-Gas LNG exports {jshare:.0%}, BACI exports (ASSUMED) {1 - jshare:.0%}"
            else:
                pm = per_day(made)
                node_made = {n["id"]: float(sum(pm.get(c, 0.0) for c, v in node_of.items() if v == n["id"])) for n in nodes}
                prod_src = {n["id"]: production for n in nodes}
            # Checks: reference use (rice, wheat) or reference imports (LNG)
            ref, stocks = {}, {}
            if psd is not None:
                # PSD has one EU row: EU members are left unchecked (a share-out would only check the share-out)
                cons = psd_series(psd, cfg["psd"], "Domestic Consumption", year).drop("EU", errors="ignore")
                ends = psd_series(psd, cfg["psd"], "Ending Stocks", year).drop("EU", errors="ignore")
                ref, stocks = per_day(cons), ends          # stocks are an amount (tonnes x per_tonne), not a rate
                stocks = stocks * cfg["per_tonne"]
            balance = []
            for n in nodes:
                nid = n["id"]
                members = [c for c, v in node_of.items() if v == nid]
                x, m = float(x_all.get(nid, 0.0)), float(m_all.get(nid, 0.0))
                use = node_made[nid] + m - x
                gap, coverage, stock_days, checked_what = None, 0.0, None, ""
                if psd is not None:
                    cmade = per_day(made) if production != "trade" else pd.Series(dtype=float)
                    use_of = {c: max(0.0, float(cmade.get(c, 0.0)) + float(c_m.get(c, 0.0)) - float(c_x.get(c, 0.0))) for c in members}
                    total = sum(use_of.values())
                    checked = [c for c in members if c in ref.index and ref[c] > 0]
                    coverage = sum(use_of[c] for c in checked) / total if total > 0 else 0.0
                    reported = float(sum(ref[c] for c in checked))
                    gap = sum(use_of[c] for c in checked) / reported - 1 if reported > 0 else None
                    stocked = [c for c in checked if c in stocks.index]
                    s_use = sum(ref[c] for c in stocked)
                    if s_use > 0 and (sum(use_of[c] for c in stocked) / total if total > 0 else 0) >= MIN_COVERAGE:
                        stock_days = float(sum(stocks[c] for c in stocked) / s_use)   # amount / (amount a day) = days
                    checked_what = "derived use vs USDA PSD domestic consumption"
                elif lng is not None:
                    # LNG is regasified and used where it lands, so a place's LNG use should be close to its LNG imports in JODI
                    jx, jm = per_day(lng[year][0]), per_day(lng[year][1])
                    use_of = {c: max(0.0, (float(jx[c]) if c in jx.index else float(c_x.get(c, 0.0))) + float(c_m.get(c, 0.0)) - float(c_x.get(c, 0.0)))
                              if production == "jodi_gas" else float(c_m.get(c, 0.0)) for c in members}
                    weight = {c: float(c_m.get(c, 0.0)) + float(c_x.get(c, 0.0)) for c in members}
                    total = sum(weight.values())
                    checked = [c for c in members if c in jm.index or c in jx.index]
                    coverage = sum(weight[c] for c in checked) / total if total > 0 else 0.0
                    reported = float(sum(jm[c] for c in checked if c in jm.index))
                    used = sum(use_of[c] for c in checked)
                    gap = used / reported - 1 if reported > 0 else (None if used < cfg["min_flow"] else float("inf"))
                    checked_what = "derived LNG use vs JODI-Gas LNG imports"
                g = "nothing to check against" if (psd is None and lng is None) else grade(gap, coverage)
                if (psd is not None or lng is not None) and use < cfg["min_flow"]:
                    g = "no use"
                balance.append({"year": year, "version": version, "node": nid, "production": node_made[nid], "production_source": prod_src[nid],
                                "imports": m, "exports": x, "use_derived": max(0.0, use), "balance_gap": max(0.0, -use),
                                "check": checked_what, "coverage": coverage, "gap_vs_check": gap, "stock_days": stock_days, "grade": g})
            bal = pd.DataFrame(balance)
            kept = flows[flows["rate"] >= cfg["min_flow"]]
            routes = [[r.from_node, r.to_node, round(float(r.rate), 2)] for r in kept.itertuples()]
            blank = lambda v, k=3: None if v is None or pd.isna(v) else round(float(v), k)
            out_nodes = {}
            for b in bal.itertuples():
                u = b.production + sum(f for a, c, f in routes if c == b.node) - sum(f for a, c, f in routes if a == b.node)
                out_nodes[b.node] = {"demand": round(max(0.0, u), 2), "gap": round(max(0.0, -u), 2), "produced": round(b.production, 2),
                                     "grade": b.grade, "vsCheck": None if b.gap_vs_check is None or pd.isna(b.gap_vs_check) or b.gap_vs_check == float("inf") else round(float(b.gap_vs_check), 3), "stockDays": blank(b.stock_days, 0)}
            versions[version][str(year)] = {"nodes": out_nodes, "routes": routes}
            flows.insert(0, "version", version)
            flows.insert(0, "year", year)
            all_flows.append(flows)
            all_balances.append(bal)
            summary.append({"year": year, "version": version, "source_rows": len(rows), "quantities_replaced": int((rows["reason"] != "").sum()),
                            "rows_without_quantity": int(rows["q"].isna().sum()),
                            "value_share_replaced": float(rows.loc[rows["reason"] != "", "v"].sum() / rows["v"].sum()),
                            "world_trade_between_nodes": float(between["rate"].sum()), "inside_nodes": float(good["rate"].sum() - between["rate"].sum()),
                            "unmapped": float(r["rate"].sum() - good["rate"].sum()), "dropped_small_routes": float(flows["rate"].sum() - kept["rate"].sum()),
                            "routes_kept": len(routes), "world_production": float(bal["production"].sum()), "balance_gap": float(bal["balance_gap"].sum()),
                            "use_share_graded_good": float(bal.loc[bal["grade"] == "good", "use_derived"].sum() / bal["use_derived"].sum()) if bal["use_derived"].sum() > 0 else 0.0,
                            "milling_rate_world": milling})
    key = f"{product}-{production}"
    folder = OUT / key
    folder.mkdir(parents=True, exist_ok=True)
    pd.concat(all_flows).to_csv(folder / "node_flows.csv", index=False, float_format="%.4f")
    pd.concat(all_balances).to_csv(folder / "node_balances.csv", index=False, float_format="%.4f")
    fixes = trade[trade["reason"] != ""].copy()
    fixes["exporter"], fixes["importer"] = fixes["i"].map(names), fixes["j"].map(names)
    fixes[["t", "k", "exporter", "importer", "v", "q", "tonnes_corrected", "implied_usd_per_tonne", "median_usd_per_tonne", "reason"]].rename(
        columns={"t": "year", "v": "value_thousand_usd", "q": "reported_tonnes", "tonnes_corrected": "used_tonnes"}).to_csv(folder / "replaced_quantities.csv", index=False, float_format="%.3f")
    pd.DataFrame(summary).to_csv(folder / "yearly_summary.csv", index=False, float_format="%.4f")
    meta = {"product": product, "production": production, "name": cfg["name"], "hs17": cfg["codes"], "unit": cfg["unit"],
            "volumeUnit": cfg["volume_unit"], "volumeDivisor": cfg["divisor"], "target": cfg["target"], "minRoute": cfg["min_flow"],
            "assumed": assumed, "lngM3PerKt": m3_per_kt,
            "stocks": "usda_psd" if psd is not None else None}
    JS_OUT.mkdir(parents=True, exist_ok=True)
    page = JS_OUT / f"{key}.js"
    page.write_text(f"/* GENERATED by src/build_product_network.py --product {product} --production {production}. Do not edit.\n"
                    f" * {cfg['name']}, {cfg['unit']}. Trade: CEPII BACI HS17 (Etalab 2.0). Production: {production}. See data/products/{key}/manifest.json.\n */\n"
                    "(function (root) {\n  const data = " + json.dumps({"meta": meta, "versions": versions}, separators=(",", ":")) + ";\n"
                    f"  root.PRODUCT_DATA = root.PRODUCT_DATA || {{}};\n  root.PRODUCT_DATA[{json.dumps(key)}] = data;\n"
                    "  if (typeof module !== \"undefined\") module.exports = data;\n})(typeof window !== \"undefined\" ? window : globalThis);\n")
    files = [folder / n for n in ("node_flows.csv", "node_balances.csv", "replaced_quantities.csv", "yearly_summary.csv")] + [page]
    (folder / "manifest.json").write_text(json.dumps({
        "schema": "product-network-v1", **meta, "price_screen": [PRICE_LOW, PRICE_HIGH], "grades": {"good": GRADES[0][0], "fair": GRADES[1][0], "min_coverage": MIN_COVERAGE},
        "derived": "Use = production + BACI imports - BACI exports. Not measured.", "geography_sha256": sha256(ROOT / "simulation" / "js" / "geography.js"),
        "sources": sources, "builder_sha256": sha256(Path(__file__)), "outputs": {str(f.relative_to(ROOT)): sha256(f) for f in files}}, indent=2) + "\n")
    print(key, pd.DataFrame(summary)[lambda s: s["version"] == "corrected"].drop(columns=["version"]).round(1).to_string(index=False))
    return meta


def main(argv: list[str]) -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--product")
    p.add_argument("--production")
    p.add_argument("--all", action="store_true")
    p.add_argument("--extract", action="store_true")
    a = p.parse_args(argv)
    if a.extract:
        return write_extracts()
    if a.product == "270900":
        if a.production not in (None, "eia"):
            raise SystemExit("Crude oil uses EIA production only")
        sys.path.insert(0, str(ROOT / "src"))
        import build_oil_network
        return build_oil_network.main()
    todo = [(k, s) for k, c in PRODUCTS.items() for s in c["productions"]] if a.all else [(a.product, a.production or PRODUCTS[a.product]["productions"][0])]
    for product, production in todo:
        if product not in PRODUCTS:
            raise SystemExit(f"Unknown product {product}: use one of 270900, {', '.join(PRODUCTS)}")
        build(product, production)


if __name__ == "__main__":
    main(sys.argv[1:])
