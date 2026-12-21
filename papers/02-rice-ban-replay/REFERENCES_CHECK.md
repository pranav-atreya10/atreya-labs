# References check: 02-rice-ban-replay paper

Checked 20-21 December 2026 by Claude (AI). The shell cannot reach these hosts, so each was checked with WebFetch (stored or live copy) or web search. Only references already cited with a URL in the question's RESULTS.md / main.json, `research/open-questions.md`, the data source records, or earlier checked papers were used. No author, year or title was written from memory. **Pranav: open each link once before publishing.**

| Key | URL | Where from / how verified | Doubts |
|---|---|---|---|
| `gaulier2010baci` | https://econpapers.repec.org/RePEc:cii:cepidt:2010-23 | Copied unchanged from the earlier papers' entry, checked there (EconPapers record, see papers/07-bloc-split/REFERENCES_CHECK.md) | Not re-fetched now |
| `baci202601` | https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS17_V202601.zip | URL from data/raw/baci/*.source.json; web search on 21 Dec 2026 returned the CEPII BACI pages and release notes 202601 | The 795 MB zip itself was not downloaded; licence from the source record |
| `usdapsd` | https://apps.fas.usda.gov/psdonline/app/index.html#/app/downloads | URL and CC BY 4.0 from data/raw/usda_psd/*.source.json; WebFetch 21 Dec returned the page titled 'PSD Online' | Page is a JavaScript app; the download list itself could not be seen |
| `faostat` | https://www.fao.org/faostat/en/#data/QCL | URL and CC BY 4.0 from data/raw/faostat/*.source.json; WebFetch 21 Dec returned the FAOSTAT site | JavaScript app: the QCL domain name was not visible in the fetched text |
| `usdafas2023ban` | https://www.fas.usda.gov/data/india-india-bans-export-non-basmati-white-rice | From the question's RESULTS.md; WebFetch: title, GAIN report IN2023-0059, quote 'together accounted for nearly 45 percent' | Publication date not shown on the page; 2023 is the ban date |
| `glauber2024lifts` | https://www.ifpri.org/blog/india-lifts-export-restrictions-on-rice/ | From RESULTS.md; WebFetch: Glauber and Mamun, 8 Nov 2024; Sept 2024 ban replaced by minimum price; Oct 2024 floors and duties removed | - |
| `distefano2018shock` | https://pmc.ncbi.nlm.nih.gov/articles/PMC6082532 | From research/open-questions.md; WebFetch: title, four authors, 8 Aug 2018, DOI 10.1371/journal.pone.0200639; web search shows PLOS ONE record | Volume/issue not shown on the page, so left out; a 2021 correction exists (see agentcountry-v4 check) |
| `puma_fsc` | https://github.com/mjpuma/FoodShockCascadeModel | From open-questions.md; WebFetch: repository, modes PTA/RTA/stock-then-split, 'not an empirically settled winner' | Stored copy from Nov 2026; no licence shown; the quote refers to the preferred flood-run mode |
