/*
 * GENERAL NETWORK BUILDER (model change 3, new commodities). One builder for every product.
 *   buildNetwork(year, { product, production, data, routeGrowth, routeTags })
 * product "270900" (crude oil, the default) is passed straight to buildOilNetwork in oil-network.js, so every existing plan
 * and test gives exactly the same network. Every other product loads simulation/js/data/<product>-<production>.js, which
 * src/build_product_network.py writes. See docs/model-changes-overnight.md, "Change 3".
 *
 * From data:   trade (CEPII BACI HS17), production (FAOSTAT, USDA PSD or JODI-Gas, depending on the product).
 * Worked out:  use = production + imports - exports.
 * ASSUMED:     the network settings (the same as crude oil's), how far a route can grow, and for some products the production
 *              rule itself (production = exports). Each product's manifest lists what is assumed. Every month of a year looks the same.
 */
(function (root) {
  const isNode = typeof module !== "undefined";
  const oil = isNode ? require("./oil-network.js") : root.OilNetwork;
  const geography = isNode ? require("./geography.js") : root.GEOGRAPHY;
  const routeTags = isNode ? require("./route-tags.js") : root.ROUTE_TAGS;

  /** Every product, its production sources (the first is the builder's default) and its quantity versions. */
  const PRODUCTS = {
    "270900": { name: "crude oil", productions: ["eia"], dataVersions: oil.DATA_VERSIONS, stocks: "jodi" },
    "1006": { name: "rice (milled equivalent)", productions: ["usda_psd", "faostat"], dataVersions: ["corrected", "reported"], stocks: "usda_psd" },
    "1001": { name: "wheat", productions: ["usda_psd", "faostat"], dataVersions: ["corrected", "reported"], stocks: "usda_psd" },
    "271111": { name: "LNG", productions: ["jodi_gas", "trade"], dataVersions: ["corrected", "reported"], stocks: null },
    "310210": { name: "urea", productions: ["trade"], dataVersions: ["corrected", "reported"], stocks: null },
    "310420": { name: "potash (potassium chloride)", productions: ["trade"], dataVersions: ["corrected", "reported"], stocks: null },
    "811292": { name: "HS 811292 (gallium AND six other metals, bundled)", productions: ["trade"], dataVersions: ["corrected", "reported"], stocks: null },
  };
  const OIL = "270900";
  const isOil = (product) => product === undefined || product === OIL;

  const loaded = {};
  /** The generated data file for a product and production source. */
  function productData(product, production) {
    const spec = PRODUCTS[product];
    if (!spec) throw new Error("Unknown product " + product + " (one of " + Object.keys(PRODUCTS).join(", ") + ")");
    const source = production === undefined ? spec.productions[0] : production;
    if (!spec.productions.includes(source)) throw new Error("Product " + product + " has no production source " + source + " (one of " + spec.productions.join(", ") + ")");
    const key = product + "-" + source;
    if (!loaded[key]) loaded[key] = isNode ? require("./data/" + key + ".js") : (root.PRODUCT_DATA || {})[key];
    if (!loaded[key]) throw new Error("Data for " + key + " is not loaded");
    return loaded[key];
  }

  /**
   * Places left out of conclusions about single places: for crude oil, oil-network.js's list. For other products, any place
   * graded "poor" that year in ANY quantity version (its derived use is more than 30% away from the check, see the product's manifest).
   */
  function unreliableIn(year, product, production) {
    if (isOil(product)) return oil.unreliableIn(year);
    const d = productData(product, production), out = {};
    for (const { id } of geography.nodes) if (Object.values(d.versions).some((v) => v[year] && v[year].nodes[id].grade === "poor"))
      out[id] = `Graded poor in ${year} for ${d.meta.name} in at least one version of the quantities: its derived use is more than 30% away from the check (${d.meta.stocks ? "USDA PSD domestic consumption" : "JODI-Gas LNG imports"}).`;
    return out;
  }

  function tagsOf(from, to) {
    const tags = routeTags[from + ">" + to];
    if (!tags) throw new Error("No route tags for " + from + ">" + to);
    return tags.slice();
  }

  function buildNetwork(year, options) {
    const { product, production, ...rest } = options || {};
    if (isOil(product)) {
      if (production !== undefined && production !== "eia") throw new Error("Crude oil production comes from EIA only");
      return oil.buildOilNetwork(year, rest);
    }
    for (const key of Object.keys(rest)) if (!["routeGrowth", "data", "routeTags"].includes(key)) throw new Error("Unknown network option " + key);
    const d = productData(product, production), spec = PRODUCTS[product];
    const version = rest.data || "corrected";
    if (!spec.dataVersions.includes(version)) throw new Error("Product " + product + " has no data version " + version + " (one of " + spec.dataVersions.join(", ") + ")");
    const source = d.versions[version][year];
    if (!source) throw new Error("No " + d.meta.name + " data for " + year);
    const growth = rest.routeGrowth !== undefined ? rest.routeGrowth : oil.ROUTE_GROWTH, tagged = !!rest.routeTags;
    if (!(growth >= 1)) throw new Error("routeGrowth must be 1 or more");
    const unreliable = unreliableIn(year, product, d.meta.production);
    const net = new Map(geography.nodes.map((n) => [n.id, 0]));
    for (const [from, to, flow] of source.routes) { net.set(from, net.get(from) - flow); net.set(to, net.get(to) + flow); }
    const countries = geography.nodes.slice().sort((a, b) => (a.name < b.name ? -1 : 1)).map((n) => {
      const q = source.nodes[n.id];
      return Object.assign({ demand: Math.max(0, q.produced + net.get(n.id)), quality: q }, n);
    });
    return {
      label: d.meta.name + " " + year, real: true, year, product, production: d.meta.production, data: version,
      excluded: Object.keys(unreliable), issues: unreliable, impossible: [], unit: d.meta.unit,
      volumeUnit: d.meta.volumeUnit, volumeDivisor: d.meta.volumeDivisor, assumed: d.meta.assumed, scale: 40, directShare: 0.01,
      settings: Object.assign({}, oil.SETTINGS, { target: d.meta.target }), countries,
      routes: source.routes.map(([from, to, flow]) => (tagged ? [from, to, flow, flow * growth, tagsOf(from, to)] : [from, to, flow, flow * growth])),
    };
  }

  /** The data file (relative to simulation/js) a product and source use, for fingerprints. null for crude oil. */
  function dataFileOf(product, production) {
    if (isOil(product)) return null;
    return "data/" + product + "-" + (production === undefined ? PRODUCTS[product].productions[0] : production) + ".js";
  }

  const api = { buildNetwork, unreliableIn, productData, dataFileOf, isOil, PRODUCTS, OIL };
  root.Network = api;
  if (isNode) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
