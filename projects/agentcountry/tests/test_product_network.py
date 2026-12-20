"""Model change 3: the product network builder (src/build_product_network.py) and the filtered BACI check."""
import json
import sys
import unittest
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
import build_product_network as bp  # noqa: E402


class ScreenTest(unittest.TestCase):
    def test_price_rule_is_per_code_and_year(self):
        rows = pd.DataFrame({"t": [2020] * 4 + [2020] * 2, "k": ["100630"] * 4 + ["100610"] * 2, "i": 1, "j": 2,
                             "v": [10.0, 10.0, 10.0, 10.0, 1.0, 1.0], "q": [20.0, 20.0, 20.0, 200.0, 4.0, None]})
        out = bp.screen(rows)
        milled = out[out["k"] == "100630"]
        self.assertEqual(list(milled["reason"]), ["", "", "", "implied price too low"])
        self.assertAlmostEqual(milled["tonnes_corrected"].iloc[3], 20.0)       # value / median price
        self.assertTrue(pd.isna(milled["tonnes_reported"].iloc[3]) is False and milled["tonnes_reported"].iloc[3] == 200.0)
        paddy = out[out["k"] == "100610"]
        self.assertEqual(list(paddy["reason"]), ["", "quantity missing"])    # paddy has its own median (0.25 per tonne)
        self.assertAlmostEqual(paddy["tonnes_corrected"].iloc[1], 4.0)

    def test_eu_split_keeps_the_total(self):
        s = pd.Series({"EU": 100.0, "US": 5.0})
        shares = pd.Series({"FR": 3.0, "IT": 1.0})
        out = bp.split_eu(s, shares)
        self.assertAlmostEqual(out.sum(), 105.0)
        self.assertAlmostEqual(out["FR"], 75.0)
        self.assertNotIn("EU", out.index)


class CommittedFilesTest(unittest.TestCase):
    def test_extracts_match_their_manifest(self):
        self.assertEqual(len(bp.check_extracts()), 2)

    def test_every_product_manifest_matches_its_outputs(self):
        for folder in sorted((ROOT / "data" / "products").glob("*-*")):
            m = json.loads((folder / "manifest.json").read_text())
            for rel, digest in m["outputs"].items():
                self.assertEqual(bp.sha256(ROOT / rel), digest, rel)
            self.assertTrue(m["assumed"] or m["production"] in ("usda_psd", "faostat"), folder.name)

    def test_lng_factor_is_about_1_36_million_m3_per_thousand_tonnes(self):
        _, factor = bp.jodi_lng()
        self.assertTrue(1.3 < factor < 1.45, factor)

    def test_filtered_baci_rebuilds_the_committed_crude_network(self):
        report = json.loads((ROOT / "data" / "raw" / "baci" / "BACI_HS17_filtered.csv.gz.verification.json").read_text())
        self.assertTrue(report["all_years_match"])
        self.assertEqual(sorted(report["years"]), [str(y) for y in range(2017, 2025)])


if __name__ == "__main__":
    unittest.main()
