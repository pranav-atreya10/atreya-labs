/*
 * SCENARIO for The Ban Domino (research/questions/04-ban-domino). Runs through lab/adapters/agentcountry.js.
 * It does not change agentcountry. It builds agentcountry's own banRule (model change 6) from plain settings, because the
 * lab's CSV writer cannot write an object in the grid, and adds result columns that count the bans.
 *
 * Settings it adds:
 *   theta      a peer bans when its shortage in a step is above theta x its normal use (banRule trigger "shortage")
 *   kPeers     ... or when at least kPeers OTHER peers are banning. 99 = never by imitation (only by shortage)
 *   stocksCase "none" or "psd" (USDA PSD ending stocks, agentcountry stocks: "usda_psd")
 * The peers (big exporters other than the first banner, chosen from 2022 rice / 2021 wheat BACI exports) and the ban length
 * (6 steps) and cut (0.5) are fixed here and ASSUMED.
 *
 * Extra columns: bans (peers that ever banned), banShare (bans / peers), firstBan (first step a peer banned, "" if none),
 * peakBans (most peers banning at once), banSteps (peer-steps spent banning).
 */
const PEERS = {
  "1006": ["SEASIA", "SASIA", "USA", "CHN", "SCONE", "BRA", "SEUR", "WEUR"],
  "1001": ["EEUR", "CAN", "AUS", "USA", "FRA", "BALKAN", "SCONE", "DEU", "IND"],
};
const CASES = ["none", "psd"];

module.exports = {
  about: "First export ban (India rice 2022 or Russia wheat 2021), then peers ban when short or when kPeers others ban; counts the chain.",
  params: ["theta", "kPeers", "stocksCase"],
  settings(settings) {
    const peers = PEERS[settings.product];
    if (!peers) throw new Error("product must be 1006 or 1001");
    if (!CASES.includes(settings.stocksCase)) throw new Error("stocksCase must be none or psd");
    const out = { ...settings };
    out.banRule = { peers, theta: settings.theta, k: settings.kPeers, length: 6, cut: 0.5 };
    if (settings.stocksCase === "psd") out.stocks = "usda_psd";
    return out;
  },
  measure(run, still, net, settings) {
    const peers = PEERS[settings.product].map((id) => run.net.index.get(id));
    const ever = new Set();
    let first = "", peak = 0, steps = 0;
    for (const f of run.frames) {
      const now = peers.filter((i) => f.banned[i]);
      now.forEach((i) => ever.add(i));
      if (now.length && first === "") first = f.step;
      peak = Math.max(peak, now.length);
      steps += now.length;
    }
    return { bans: ever.size, banShare: ever.size / peers.length, firstBan: first, peakBans: peak, banSteps: steps };
  },
};
