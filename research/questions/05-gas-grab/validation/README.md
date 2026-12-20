# Validation: The Gas Grab

Written on 20 December 2026, **before any run** (same rules as `main.json`, "analysis").

1. **Observed (2022 vs 2021).** U.S. EIA, "Global liquefied natural gas trade volumes set a new record in 2022" (5 July 2023, https://www.eia.gov/TodayinEnergy/detail.php?id=57000): Europe's LNG imports (with Turkey) rose 65%; India, Pakistan and Bangladesh together imported 18% less. IEEFA (https://ieefa.org/resources/asias-lower-lng-demand-2022-highlights-challenges-industry-growth) adds that in Pakistan and Bangladesh "an inability to afford LNG cargoes resulted in gas and power shortages".
2. **Compared.** The model's change in South Asia's imports (SASIA + IND) while Europe's demand is up 65%, and the sign of Europe's change. Simple rule to beat: "no change for South Asia".
3. **Fails** unless South Asia's simulated imports fall by 9% to 36% in more than half of the 12 runs with the 65% jump, and Europe's rise in all of them.

Weakness: the demand jump is set from Europe's observed rise, so only South Asia's response is tested; prices, contract defaults and the model's yearly data are not in the model.
