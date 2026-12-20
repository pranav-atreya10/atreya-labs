"""Chokepoint tags for every FROM>TO route between the 40 nodes (model change 2).

    python3 src/build_route_tags.py        # needs: pip install searoute (version 1.6.2 was used)

Writes data/route-tags.json (tags plus how each was found) and simulation/js/route-tags.js (tags only, for the model and the page).

METHOD
- The sea path between two points comes from the searoute package (its own sea network; Apache-2.0). searoute also reports which
  passages the path crosses. Those names become tags: ormuz -> hormuz, malacca -> malacca, suez -> suez, babalmandab -> bab-el-mandeb,
  bosporus or dardanelles -> turkish-straits, panama -> panama, south_africa -> cape.
- searoute has no Danish Straits passage. A path counts as crossing them when it has points both inside the Baltic Sea (BALTIC_BOXES)
  and outside the Baltic and the straits themselves (DANISH_BOX). Hand-made boxes: ASSUMED.
- Points. The map markers in geography.js were tried first, but many sit inland and snap to the wrong sea (Russia to the Kara Sea,
  the United States to Lake Superior, Canada to Hudson Bay, Mexico to the Pacific, Germany to the Baltic side of Denmark). So every node
  has hand-picked EXPORT and IMPORT ports below. **These ports were picked by an AI from general knowledge. ASSUMED, to be checked.**
- A route uses the pair (one export port of the seller, one import port of the buyer) with the shortest sea path. ASSUMED.

LIMITS (all ASSUMED)
- Pipelines are not ships. Much crude moves by pipeline (Canada to the US, Russia to China and Europe, Kazakhstan to the Black Sea).
  The model cannot tell pipeline from tanker flow, so every route gets the tags of a sea path, even where the real oil goes by pipe.
- One shortest path per route. Real tankers also choose by size (a loaded VLCC cannot use Panama or Suez), cost and risk. Example:
  searoute sends Venezuela to China through Panama, where real large tankers go round the Cape.
- A region (e.g. MEAST, which includes Oman and Israel) gets one set of ports, so tags are all-or-nothing for the whole region.
"""
import json
import os
import sys
from importlib.metadata import version

import searoute

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# [longitude, latitude]. ASSUMED: picked by an AI (main crude terminals, from general knowledge), not from a dataset.
PORTS = {
    "Dampier": [116.7, -20.6], "Geelong": [144.4, -38.1], "Brisbane": [153.2, -27.4],
    "Sao Sebastiao": [-45.4, -23.8],
    "Vancouver": [-123.0, 49.3], "Come By Chance": [-54.0, 47.8], "Saint John": [-66.0, 45.2], "Levis": [-71.2, 46.8],
    "Qingdao": [120.3, 36.1], "Ningbo": [121.9, 29.9], "Zhanjiang": [110.4, 21.2],
    "Fos": [4.9, 43.4], "Le Havre": [0.1, 49.5],
    "Wilhelmshaven": [8.1, 53.6], "Rostock": [12.1, 54.2], "Trieste": [13.8, 45.6],
    "Sikka": [69.8, 22.5], "Paradip": [86.7, 20.3],
    "Java Sea (marker)": [113.1, -3.1],
    "Chiba": [140.0, 35.5],
    "Dos Bocas": [-93.2, 18.4],
    "Primorsk": [28.7, 60.35], "Novorossiysk": [37.8, 44.7], "Kozmino": [132.9, 42.7],
    "Ras Tanura": [50.2, 26.6],
    "Durban": [31.0, -29.9],
    "Ulsan": [129.4, 35.5],
    "Nampo": [125.4, 38.7],
    "Mailiao": [120.2, 23.8],
    "Ceyhan": [35.9, 36.9], "Aliaga": [26.9, 38.8], "Izmit": [29.8, 40.75],
    "Hound Point": [-3.4, 56.0], "Fawley": [-1.35, 50.8],
    "Mongstad": [5.0, 60.8], "Gothenburg": [11.9, 57.7], "Porvoo": [25.6, 60.3],
    "Butinge": [21.05, 56.05],
    "Rotterdam": [4.1, 51.95],
    "Sines": [-8.9, 37.95], "Cartagena": [-1.0, 37.6], "Augusta": [15.2, 37.2], "Genoa": [8.9, 44.4],
    "Gdansk": [18.7, 54.4],
    "Agioi Theodoroi": [23.1, 37.9], "Constanta": [28.65, 44.15], "Omisalj": [14.55, 45.2],
    "CPC terminal": [37.7, 44.6],
    "Kharg": [50.3, 29.2], "Ashkelon": [34.55, 31.7],
    "Karachi": [67.0, 24.8], "Chittagong": [91.8, 22.3], "Colombo": [79.85, 6.95],
    "Singapore": [103.8, 1.25], "Map Ta Phut": [101.1, 12.65], "Dung Quat": [108.8, 15.4], "Batangas": [121.0, 13.75],
    "Hong Kong": [113.9, 22.3],
    "Marsden Point": [174.5, -35.8], "Port Moresby": [147.2, -9.5],
    "Es Sider": [18.4, 30.6], "Arzew": [-0.3, 35.85], "Sidi Kerir": [29.6, 31.1], "Mohammedia": [-7.4, 33.7],
    "Bonny": [7.2, 4.4], "Abidjan": [-4.0, 5.25], "Tema": [0.0, 5.6],
    "Luanda": [13.2, -8.8], "Djeno": [11.8, -4.9], "Kribi": [9.9, 2.9],
    "Mombasa": [39.7, -4.05], "Dar es Salaam": [39.3, -6.8],
    "Walvis Bay": [14.5, -22.95],
    "Moin": [-83.0, 10.0], "Puerto Barrios": [-88.6, 15.7], "Acajutla": [-89.8, 13.6],
    "Pointe-a-Pierre": [-61.5, 10.3], "Georgetown": [-58.2, 6.8], "Freeport": [-78.7, 26.5], "Santo Domingo": [-69.9, 18.4],
    "Jose": [-64.85, 10.1], "Covenas": [-75.7, 9.4], "Esmeraldas": [-79.7, 1.0], "Callao": [-77.15, -12.05],
    "Bahia Blanca": [-62.3, -38.8], "Quintero": [-71.55, -32.8], "Jose Ignacio": [-54.6, -34.8],
    "Corpus Christi": [-97.2, 27.8], "Houston": [-95.0, 29.7], "Los Angeles": [-118.2, 33.7], "Philadelphia": [-75.1, 39.9],
}

# node: (export ports, import ports). ASSUMED.
NODE_PORTS = {
    "AUS": (["Dampier"], ["Geelong", "Brisbane"]),
    "BRA": (["Sao Sebastiao"], ["Sao Sebastiao"]),
    "CAN": (["Vancouver", "Come By Chance"], ["Saint John", "Levis"]),
    "CHN": (["Qingdao", "Ningbo", "Zhanjiang"], ["Qingdao", "Ningbo", "Zhanjiang"]),
    "FRA": (["Fos", "Le Havre"], ["Fos", "Le Havre"]),
    "DEU": (["Wilhelmshaven"], ["Wilhelmshaven", "Rostock", "Trieste"]),
    "IND": (["Sikka", "Paradip"], ["Sikka", "Paradip"]),
    "IDN": (["Java Sea (marker)"], ["Java Sea (marker)"]),
    "JPN": (["Chiba"], ["Chiba"]),
    "MEX": (["Dos Bocas"], ["Dos Bocas"]),
    "RUS": (["Primorsk", "Novorossiysk", "Kozmino"], ["Primorsk", "Novorossiysk", "Kozmino"]),
    "SAU": (["Ras Tanura"], ["Ras Tanura"]),
    "ZAF": (["Durban"], ["Durban"]),
    "KOR": (["Ulsan"], ["Ulsan"]),
    "PRK": (["Nampo"], ["Nampo"]),
    "TWN": (["Mailiao"], ["Mailiao"]),
    "TUR": (["Ceyhan"], ["Aliaga", "Izmit"]),
    "GBR": (["Hound Point"], ["Hound Point", "Fawley"]),
    "USA": (["Corpus Christi", "Houston"], ["Houston", "Los Angeles", "Philadelphia"]),
    "NORDIC": (["Mongstad"], ["Mongstad", "Gothenburg", "Porvoo"]),
    "BALTIC": (["Butinge"], ["Butinge"]),
    "WEUR": (["Rotterdam"], ["Rotterdam"]),
    "SEUR": (["Sines", "Cartagena", "Augusta", "Genoa"], ["Sines", "Cartagena", "Augusta", "Genoa"]),
    "EEUR": (["Gdansk"], ["Gdansk"]),
    "BALKAN": (["Agioi Theodoroi", "Constanta", "Omisalj"], ["Agioi Theodoroi", "Constanta", "Omisalj"]),
    "CASIA": (["CPC terminal"], ["CPC terminal"]),
    "MEAST": (["Kharg"], ["Kharg", "Ashkelon"]),
    "SASIA": (["Karachi"], ["Karachi", "Chittagong", "Colombo"]),
    "SEASIA": (["Singapore", "Map Ta Phut", "Dung Quat", "Batangas"], ["Singapore", "Map Ta Phut", "Dung Quat", "Batangas"]),
    "EASIA": (["Hong Kong"], ["Hong Kong"]),
    "OCEANIA": (["Port Moresby"], ["Marsden Point", "Port Moresby"]),
    "NAFR": (["Es Sider", "Arzew", "Sidi Kerir"], ["Es Sider", "Arzew", "Sidi Kerir", "Mohammedia"]),
    "WAFR": (["Bonny", "Abidjan", "Tema"], ["Bonny", "Abidjan", "Tema"]),
    "CAFR": (["Luanda", "Djeno", "Kribi"], ["Luanda", "Djeno", "Kribi"]),
    "EAFR": (["Mombasa", "Dar es Salaam"], ["Mombasa", "Dar es Salaam"]),
    "SAFR": (["Walvis Bay"], ["Walvis Bay"]),
    "CAMER": (["Moin", "Puerto Barrios", "Acajutla"], ["Moin", "Puerto Barrios", "Acajutla"]),
    "CARIB": (["Pointe-a-Pierre", "Georgetown", "Freeport", "Santo Domingo"], ["Pointe-a-Pierre", "Georgetown", "Freeport", "Santo Domingo"]),
    "ANDEAN": (["Jose", "Covenas", "Esmeraldas", "Callao"], ["Jose", "Covenas", "Esmeraldas", "Callao"]),
    "SCONE": (["Bahia Blanca", "Quintero", "Jose Ignacio"], ["Bahia Blanca", "Quintero", "Jose Ignacio"]),
}

PASSAGE_TAGS = {"ormuz": "hormuz", "malacca": "malacca", "suez": "suez", "babalmandab": "bab-el-mandeb", "bosporus": "turkish-straits",
                "dardanelles": "turkish-straits", "panama": "panama", "south_africa": "cape"}
TAGS = ["hormuz", "malacca", "suez", "bab-el-mandeb", "turkish-straits", "panama", "danish-straits", "cape"]
# (lon_min, lon_max, lat_min, lat_max). ASSUMED.
BALTIC_BOXES = [(13.5, 30.5, 53.5, 61.0), (17.0, 25.5, 60.0, 66.0), (10.0, 13.5, 53.8, 54.7)]  # main Baltic, Gulf of Bothnia, Kiel and Mecklenburg Bays
DANISH_BOX = (9.5, 13.5, 54.7, 58.0)  # Kattegat, Oresund, the Belts


def inside(point, box):
    return box[0] <= point[0] <= box[1] and box[2] <= point[1] <= box[3]


def path(a, b, cache={}):
    key = (a, b)
    if key not in cache:
        try:
            r = searoute.searoute(PORTS[a], PORTS[b], return_passages=True)
            cache[key] = (r.properties["length"], r.properties.get("traversed_passages", []), r.geometry["coordinates"])
        except TypeError:
            # searoute 1.6.2 fails when both ports snap to the same point of its network: the path is then (almost) empty.
            print("same network point:", a, b, file=sys.stderr)
            cache[key] = (0.0, [], [PORTS[a], PORTS[b]])
    return cache[key]


def tags_of(passages, coords):
    found = {PASSAGE_TAGS[p] for p in passages if p in PASSAGE_TAGS}
    baltic = [any(inside(c, box) for box in BALTIC_BOXES) for c in coords]
    outside = [not b and not inside(c, DANISH_BOX) for b, c in zip(baltic, coords)]
    if any(baltic) and any(outside):
        found.add("danish-straits")
    return [t for t in TAGS if t in found]


def main():
    nodes = list(NODE_PORTS)
    assert len(nodes) == 40
    routes = {}
    for f in nodes:
        for t in nodes:
            if f == t:
                continue
            best = min(((path(a, b), a, b) for a in NODE_PORTS[f][0] for b in NODE_PORTS[t][1]), key=lambda x: x[0][0])
            (km, passages, coords), a, b = best
            routes[f + ">" + t] = {"tags": tags_of(passages, coords), "from_port": a, "to_port": b, "km": round(km), "searoute_passages": sorted(passages)}
    out = {
        "about": "Chokepoint tags for every FROM>TO route between the 40 nodes. Made by src/build_route_tags.py. Ports and the shortest-pair rule are ASSUMED (picked by an AI). See data/route-tags.source.json.",
        "searoute_version": version("searoute"),
        "tags": TAGS,
        "ports": PORTS,
        "node_ports": {k: {"export": v[0], "import": v[1]} for k, v in NODE_PORTS.items()},
        "routes": routes,
    }
    with open(os.path.join(ROOT, "data", "route-tags.json"), "w") as fh:
        json.dump(out, fh, indent=1, sort_keys=False)
        fh.write("\n")
    tags = {k: v["tags"] for k, v in routes.items()}
    with open(os.path.join(ROOT, "simulation", "js", "route-tags.js"), "w") as fh:
        fh.write("// GENERATED by src/build_route_tags.py from searoute " + version("searoute") + ". Do not edit by hand.\n")
        fh.write("// Chokepoint tags for every FROM>TO route. Ports and method are ASSUMED: see data/route-tags.source.json.\n")
        fh.write("(function (root) {\n  const ROUTE_TAGS = " + json.dumps(tags, separators=(",", ":")) + ";\n")
        fh.write('  root.ROUTE_TAGS = ROUTE_TAGS;\n  if (typeof module !== "undefined") module.exports = ROUTE_TAGS;\n})(typeof window !== "undefined" ? window : globalThis);\n')
    counts = {t: sum(t in v for v in tags.values()) for t in TAGS}
    print(len(tags), "routes;", counts, file=sys.stderr)


if __name__ == "__main__":
    main()
