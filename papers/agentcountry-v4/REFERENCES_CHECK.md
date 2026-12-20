# References check: agentcountry v4 paper

Checked 20 December 2026 by Claude (AI) during the overnight run. **WebFetch was not available in this session** (every page fetch was refused by the permission system, and the shell cannot reach arXiv, Crossref or the publishers). So every check below is a **WebSearch result that showed the exact page** (title and URL). No page was opened and read. Search results showed titles and URLs, but usually **not author lists**, so author names are given only where a search result showed them; otherwise the bib entry uses the surname already recorded in the repository plus "others" (printed "et al.").

Pranav: before sharing, open each URL and complete the author lists.

## Kept

| Key | URL / DOI | Where it came from | How verified | Uncertain |
|---|---|---|---|---|
| `gaulier2010baci` | https://cepii.fr/CEPII/en/publications/wp/abstract.asp?NoDoc=2726 ; PDF https://imap.cepii.fr/PDF_PUB/wp/2010/wp2010-23.pdf | Project README "Sources" | WebSearch showed the CEPII abstract page, RePEc `cii:cepidt:2010-23` and SSRN page titled "BACI: International Trade Database at the Product-Level (the 1994-2007 Version)" | Authors given as initials, copied from the project README (first names not shown in search results) |
| `baci202601` | https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS17_V202601.zip | `data/raw/baci/BACI_HS17_V202601.zip.source.json` (with sha256) | URL recorded in the repo by the download; not re-fetched (800 MB) | Licence (Etalab 2.0) as stated in the README, not re-checked |
| `eia2026intl` | https://api.eia.gov/bulk/INTL.zip ; https://www.eia.gov/opendata/bulk-downloads.php | `data/raw/eia/INTL.zip.source.json` | URL recorded by the download; WebSearch showed the EIA bulk-download pages | none |
| `jodi2026oil` | https://www.jodidata.org/oil/database/data-downloads.aspx | `data/raw/jodi/*.csv.source.json` (file URLs under jodidata.org) | WebSearch showed the JODI-Oil "Data Downloads" page | Publisher named as International Energy Forum, from the project README |
| `wei2024resilience` | https://arxiv.org/abs/2406.11467 | `research/open-questions.md` | WebSearch showed the arXiv page and an SSRN page titled "... by Na Wei, Wen-Jie Xie, Wei-Xing Zhou" | A journal version appears to exist (ScienceDirect, *Energy*, pii S0360544224039525); not cited because its details were not seen |
| `kang2024cascading` | DOI 10.1371/journal.pone.0299833 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC10906889/ | `research/open-questions.md` | WebSearch showed the PMC, PubMed (38427673) and PLOS ONE pages, title "The potential for cascading failures in the international trade network" | Full author list not seen (repo says "Kang et al."); year 2024 inferred from PMID/repo search, not shown on a page |
| `verschuur2025chokepoints` | DOI 10.1038/s41467-025-65403-w ; https://www.nature.com/articles/s41467-025-65403-w | `research/open-questions.md` | WebSearch showed nature.com, PubMed and IDEAS pages titled "Systemic impacts of disruptions at maritime chokepoints"; IDEAS URL shows volume 16, 2025 | Full author list not seen (repo says "Verschuur et al.") |
| `distefano2018shock` | DOI 10.1371/journal.pone.0200639 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC6082532 | `research/open-questions.md` | WebSearch showed the PLOS ONE and PubMed (30089103) pages, title "Shock transmission in the International Food Trade Network"; a 2021 correction also exists | Full author list not seen; year 2018 inferred (PMID range, ResearchGate listing), not shown on a page |
| `fosch2026diversification` | https://arxiv.org/abs/2603.01740 | `research/open-questions.md` | WebSearch showed the arXiv page titled "Diversification of global food trade partners increased inequalities in the exposure to shock risks" | Full author list not seen (repo says "Fosch et al."); year 2026 from the arXiv number |
| `puma_fsc` | https://github.com/mjpuma/FoodShockCascadeModel | `research/open-questions.md` | WebSearch showed the GitHub repository page; owner page shows "mjpuma (Dr. Michael J. Puma)" | No date; repo licence not recorded (open-questions.md says no licence shown) |
| `larooij2025validation` | DOI 10.1007/s10462-025-11412-6 ; arXiv 2504.03274 | `research/open-questions.md` (arXiv link) | WebSearch showed the arXiv page, the Springer *Artificial Intelligence Review* page and a PMC copy, title "Validation is the central challenge for generative social simulation: a critical review of LLMs in agent-based modeling" | First names not seen (repo says "Larooij & Törnberg"); journal year 2025 inferred from the DOI |

## Dropped (not cited)

Every other source in `research/open-questions.md` (NY Fed, ADB, Oxford "Roundabout", IEA, Hormuz Tracker, Dallas Fed, BCG, CSIS, Devetak et al., etc.) was not cited, because it is not needed for this paper's narrow claim and was not checked. Natural Earth (used only for the map page) was not cited because it does not enter the experiment.

## Claims made about cited works

The paper describes the cited works only by what their titles say, plus two statements copied from `research/open-questions.md` and attributed to "our project notes": that Wei et al. model no rerouting or adaptive behaviour, and that Verschuur et al. assume their loss parameters. These two were not re-checked against the papers in this session.
