# The Ban Domino: When does one country's export ban set off a chain of bans?

> **Status: proposed.** Nothing has been run yet. Ratings are the research team's judgment, not results.
> Graph node: `rq:food-a` (look it up with `node lab/graph/graph.js show rq:food-a`).

| | |
|---|---|
| Rank | 4 of 10 |
| Area | food |
| Fits agentcountry | small change |
| Feasibility | Medium |
| Novelty | High |
| Test against | 2007-08 rice, 2010-11 wheat, 2022 food bans; India 2023 rice as contained case |
| Data | BACI (HS 1001, 1005, 1006); USDA PSD; IFPRI Food & Fertilizer Export Restrictions Tracker |

**In one line:** Make export bans endogenous (stock threshold or peer-ban rule) and find the tipping point between contained bans and cascades

**What has to change in agentcountry:** Add one exporter decision rule that triggers a ban shock when stocks fall below theta or k peers have banned; sweep theta and k in plan files

## Full write-up

From `research/open-questions.md`. Links there point to the sources.

**Why it is still open.** Bans spread. From January to early June 2022 the World Bank counted 135 food and fertilizer trade measures, 74 of them export restrictions, and warned of a "multiplier effect" ([World Bank](https://blogs.worldbank.org/en/psd/how-export-restrictions-are-impacting-global-food-prices)). In IFPRI's tracker, countries with food export restrictions rose **from 3 to 16 by early April 2022**, covering about 17% of traded calories. In 2008 the count went from 8 to 35 by summer ([IFPRI](https://www.ifpri.org/blog/bad-worse-how-export-restrictions-exacerbate-global-food-security)). Yet the cascade models the team found treat bans as fixed inputs, not decisions that react to prices and to other countries' bans ([FSC GitHub](https://github.com/mjpuma/FoodShockCascadeModel)). A pharmaceutical model triggers bans at a supply threshold, but that threshold is **"not calibrated to observed history"** ([arXiv 2606.00896](https://arxiv.org/pdf/2606.00896)).

**Closest work.** The regression evidence of Giordani, Rocha and Ruta that bans beget bans ([WTO ERSD-2012-08](https://www.wto.org/english/res_e/reser_e/ersd201208_e.htm)). It measures contagion but does not simulate it on the real network.

**Data and limits.** BACI wheat, maize and rice; USDA PSD stocks; IFPRI tracker ban dates (strong from 2022, licence and format not checked). An unread paper suggests ban triggers can be estimated from prices and inflation ([AGRIS](https://agris.fao.org/search/en/records/67237ee7b605bda15e0b6965)).

**Architecture fit: small change.** It uses the commodity swap from The Rice Ban Replay plus **one new exporter rule**: ban (convert the exports to a shock) when domestic stocks fall below θ, or when k peer exporters have already banned. Plan files sweep θ and k to find the tipping point between a contained ban and a cascade.

**Validation, ratings and novelty check.** Validate on 2007–08 rice, 2010–11 wheat and 2022. India's 2023 rice ban is the contained case the model must *not* blow up. Feasibility is Medium and novelty High. This is the biggest novelty risk in the food area: search "endogenous export restrictions agent-based" and read "When Policy Responses Make Things Worse" ([ADB](https://www.adb.org/publications/when-policy-responses-make-things-worse-the-case-of-export-restrictions-on-agricultural-products)) before committing.

## What runs today

Updated 20 December 2026 (afternoon), after model change 3 (new products) was built.

- **Runs now:** rice and wheat networks (change 3), export-only first bans and the peer ban rule (change 6), USDA PSD stocks (change 4). The main plan ran (48 runs): **mixed** (see `RESULTS.md`). Rice has a sharp tipping point in the model; wheat never cascades. Hypothesis drafted by AI (Claude), approved by Pranav Atreya; the model is an unvalidated prototype and the ban rule's numbers are assumed.
- **Still missing:** a stock-based trigger run (`trigger: "stock"` exists but was not used), maize (HS 1005, not in the filtered BACI file), the real ban dates (IFPRI tracker) for a validation test, and a record of which peers ban.

## Before claiming anything is new

Read "What must be checked before claiming anything is new" in `research/open-questions.md`, and search for papers newer than December 2026.

## Next steps

- [ ] Read the closest existing work and write notes in `notes/`
- [ ] Check every dataset's licence, years covered and download (add each to the lab graph)
- [ ] Write the hypothesis in `plan.draft.json` **yourself**, before running anything
- [ ] Make the smallest change to agentcountry listed above, in the agentcountry project, with tests
- [ ] Run a smoke plan, then the main plan through `node lab/run.js`
- [ ] Test against the real event in `validation/` before claiming any finding
