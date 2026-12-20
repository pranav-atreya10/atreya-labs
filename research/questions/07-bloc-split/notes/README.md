# Notes: The Bloc Split

Reading notes, ideas and open problems. Put a source link next to every fact.

## 2026-12-20: bloc list (overnight run, Claude)

- Sources for "who sanctioned Russia in 2022": Russia's March 2022 "unfriendly countries" list (Government Order 430-r), as given by
  [Al Jazeera, 8 March 2022](https://www.aljazeera.com/news/2022/3/8/russia-deals-with-unfriendly-countries-require-moscow-approval)
  and [Wikipedia, Unfriendly countries and territories list](https://en.wikipedia.org/wiki/Unfriendly_countries_and_territories_list), both read 2026-12-20 through a web-fetch tool.
- The two agree on the March 2022 members. The Wikipedia copy says Norway was added in August 2023, which conflicts with the March 2022 article (Norway named); NORDIC is West either way.
- Later additions (Bahamas, July 2022; British territories, October 2022) are not used.
- Mapping rule: a region is West if more than half of its member countries are on the list. Region table: see the README ("The bloc list") or `data/blocs.sanctions2022.json` ("regions").
- Problems with the rule: Belarus is inside EEUR (5 of 7 on the list), so it counts as West; Cyprus is inside MEAST (1 of 14), Singapore inside SEASIA, New Zealand inside OCEANIA, so they count as unaligned. A rule weighted by crude trade could differ; it was not tried, to keep the rule mechanical and to avoid choosing a rule after seeing results.
- Idea for later: a bigger East (Russia plus countries a source names as aligned with it, for example Belarus/Iran) would need Belarus and Iran as their own nodes, which is a geography change inside agentcountry.
