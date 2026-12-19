# PROJECT_PROGRESS.md

**Course:** DSC3101 – Information Retrieval & Web Search
**Project:** Topic 5 – Movie Plot Finder
**Team:** 4 students, Faculty of AI & Data Management, Badr University in Assiut
**Last updated:** 2026-12-19 (Phase 7 complete, Phase 8 documentation)

---

## 1. Current Status

| Item | Value |
|------|-------|
| Completed phases | Phase 0 – planning; Phase 1 – dataset preparation; Phase 2 – inverted index; Phase 3 – TF-IDF, cosine ranking and Boolean search; Phase 4 – search interface; Phase 5 – More Like This; Phase 6 – Spelling Correction; Phase 7 – Evaluation |
| Current phase | Phase 7 complete. Notebook 07 executed (8 of 8 code cells, no errors). Evaluation independently verified: 199 genuine cosine scores, 0 ranking mismatches, metrics match the CSV files. |
| Next phase | Phase 8 final documentation in progress. README, requirements.txt, dataset instructions and failure analysis are written. Final report, architecture diagram and live demo remain. |
| Project code written | `notebooks\01_data_preparation.ipynb`, `notebooks\02_inverted_index.ipynb`, `notebooks\03_tfidf_cosine.ipynb`, `notebooks\04_search_interface.ipynb`, `notebooks\05_more_like_this.ipynb`, `notebooks\06_spelling_correction.ipynb`, `notebooks\07_evaluation.ipynb` |
| Tests run | Phase 1 checks, Phase 2 tests, Phase 3 tests, Phase 4 tests, Phase 5 tests, Phase 6 tests and Phase 7 evaluation verification pass (sections 10, 11, 12, 13, 14, 15 and 16). Phase 3 result: 20 of 20 PASS. Phase 4 result: 15 of 15 PASS. Phase 5 result: 15 of 15 PASS. Phase 6 result: 18 of 18 PASS. Phase 7: 0 ranking mismatches; all metrics match. |

---

## 2. Phase Plan and Status

| Phase | Scope | Required course material | Status |
|-------|-------|--------------------------|--------|
| 0 | Inspect all material, map requirements, plan | All available | **DONE** |
| 1 | Subset of 2,500 movies, `process_text()` pipeline, cleaned CSV | Lectures 1–2, Weeks 1–2 lab | **DONE** |
| 2 | Own inverted index: dictionary, df, sorted postings, save and reload as JSON | Lecture 3, Weeks 1–2 Task 15 | **DONE** |
| 3 | Own TF-IDF weights, cosine ranking, Boolean AND/OR | Lectures 3–4, Week 3 lab, Weeks 1–2 Tasks 17–20 | **DONE** – implementation and Colab validation completed |
| 4 | Search interface: query box, top 10 ranked results (title, plot snippet, cosine score), empty query and no-results handling; Colab form + DataFrame | Week 3 lab, Weeks 1–2 Task 21, Lecture 4 cosine | **DONE** – 15 of 15 tests PASS (local Jupyter nbconvert run; Google Colab run pending) |
| 5 | "More like this": document–document cosine from postings and stored norms; no full document vectors | Lectures 4–5, Week 3 lab, D-11, D-17 | **DONE** – 15 of 15 tests PASS (local Jupyter nbconvert run; Google Colab run pending) |
| 6 | Spelling correction for titles with edit distance | Lecture 2 | **DONE** – 18 of 18 tests PASS (local Jupyter nbconvert run; Google Colab run pending) |
| 7 | Evaluation: 10+ queries, qrels, P@10, Recall, MAP | Lecture 5, Week 5 lab | **DONE** – 10 queries, 148 judgments, 199 rows, genuine scores |
| 8 | Final deliverables: report (6–8 pages), architecture diagram, README, requirements.txt, dataset download script/instructions, demo | Project document | **IN PROGRESS** – README, requirements.txt, dataset instructions, failure analysis done; report, diagram, demo pending |
| B | Bonus: K-Means clustering of results | Not in DSC3101 material | **PENDING** – optional bonus only |

Each phase needs team approval before the next phase starts.

Approved phase order: 1 Data Preparation → 2 Inverted Index → 3 TF-IDF & Cosine
Similarity → 4 Search Interface → 5 More Like This → 6 Spelling Correction →
7 Evaluation → 8 Final Deliverables.

### Phase 4 requirements

- Query box.
- Top-10 ranked results.
- Movie title for each result.
- Relevant plot snippet for each result.
- Cosine similarity score for each result.
- Empty query handling: show no results and a short message.
- No-results handling: show a clear message, not an error.
- Simple Google Colab interface with a form and DataFrame results (D-07).

### Phase 5 note

D-11 and D-17 are aligned: Phase 5 reuses the approved Lecture 4 TF-IDF formulas, the
existing inverted index, and the stored document norms. It calculates document-to-document
cosine similarity through postings and shared terms. It does not build or store full
document vectors.

- Implementation: `notebooks/05_more_like_this.ipynb` (17 cells).
- Result: top-K similar movies with columns `doc_id, title, snippet, score`.
- The source movie is excluded. Ranking is score descending, then `doc_id` ascending.
- Invalid `doc_id`, zero norms, zero-IDF terms and documents with no shared terms are
  handled safely.
- Interface: Colab form with `source_doc_id = 2209` and `top_k = 5`, plus messages
  "Movie not found." and "No similar movies found." The error branches were inspected
  only; they were not executed.
- Local testing: 15 of 15 PASS in a local Jupyter nbconvert run. A later audit inspected
  the tests but did not rerun them.
- Cleanup: the saved `NameError` output in cell 13 was removed and its `execution_count`
  was set to null. All 17 cell sources are unchanged. New MD5:
  `5aca723055ffedb947c426d67f9f92e9`.
- Google Colab execution has NOT been performed. It is pending.
- Historical note: Phase 6 – Spelling Correction had not started when Phase 5 was completed.

### Phase 6 note

Phase 6 uses the Lecture 2, page 15 dynamic-programming Levenshtein distance.
It compares a title query with the unique movie titles from `doc_info` (D-12).

- Implementation: `notebooks/06_spelling_correction.ipynb` (23 cells: 12 Markdown, 11 code).
- Functions: `build_title_list()`, `levenshtein_distance(s1, s2)`, `correct_title(query_title, title_list, max_distance=2)`.
- Title source: 2,438 unique normalized titles from `doc_info`. Repeated titles keep the smallest `doc_id`.
- Edit operations: insertion, deletion and substitution, each with cost 1. No transposition.
- Maximum accepted distance: 2. Tie-break: smallest `doc_id`.
- Case handling: `strip().lower()`. Punctuation is preserved.
- If no title is within the threshold, the original query is returned unchanged.
- Blank input is handled without an error.
- The corrected query is passed to the existing `run_search()` without changing its code, formulas, ranking or columns.
- Limitation: the search index contains plot terms, not title metadata. Results match plot terms.
- Local testing: 18 of 18 PASS. All 18 tests ran in a local Jupyter nbconvert run on a temporary copy (exit code 0).
- The local setup printed a `pip` not recognized warning, but execution succeeded.
- Google Colab validation has NOT been performed. It is pending.
- MD5: `9f79de53bbfc857ce790f76ea0e9c5a6`.

### Phase 7 note

Phase 7 evaluation is complete and independently verified.

- Implementation: `notebooks/07_evaluation.ipynb` (17 cells, 8 code cells, execution
  counts 1–8, no error outputs). Final saved output: `All summary checks pass: True`.
- Queries: 10 queries in `evaluation/test_queries.csv` (natural-language query and
  Boolean query for each).
- Judgments: `evaluation/qrels.csv` has 148 rows (`qid, doc_id, relevant`): 90 ones
  and 58 zeros, 10 queries, 144 unique documents. MD5 unchanged:
  `b1e7feb6a6903cc6b8838615b34fe551`.
- Test queries MD5 unchanged: `d4045c4857fa0406294a7f10664d1c59`.
- Results: `evaluation/results.csv` has 199 rows (100 TF-IDF, 99 Boolean + Cosine
  Ranking), all with genuine cosine scores at full float precision. MD5:
  `a3afac798648470f25704cdc5fb84f97`.
- Scoring rule: TF-IDF uses the natural-language query. Boolean + Cosine Ranking
  uses the Boolean query as a filter and the natural-language query for cosine
  scores. Ranking: score descending, then ascending `doc_id`.
- Q5 Boolean + Cosine Ranking has 9 results; P@10 keeps denominator 10.
- Notebook 07 checks ranking equality before writing scores. It does not change
  `qrels.csv` or `test_queries.csv` and does not repeat relevance judgments.
- Independent check: max absolute score difference against an independent cosine
  calculation is `9.71445146547012e-17`; score range 0.0132813916641648 to
  0.3590186021313026; 0 ranking mismatches.
- Final summary metrics (match `evaluation/summary_metrics.csv` exactly):
  - TF-IDF: P@10 = 0.5200, Recall = 0.5773, MAP = 0.4373.
  - Boolean + Cosine Ranking: P@10 = 0.7800, Recall = 0.8768, MAP = 0.7733.
- Notebook 07 MD5: `c39f1773a811153b546fd77fe9c3f3cd`.
- Notebooks 01–06 MD5 values are unchanged.

### Phase 8 final deliverables

- Final report of 6–8 pages.
- Architecture diagram.
- Explanation of implementation choices and results.
- `README.md`.
- `requirements.txt`.
- Dataset or dataset download script/instructions. The existing dataset has 2,500 selected
  movies. The dataset and the preprocessing process are not changed.
- Test queries and relevance judgments.
- Seven-minute live demo.
- Every team member must be able to explain the code.

### Dataset reproducibility

The existing dataset contains 2,500 selected movies. Phase 8 must include a download
script or clear download instructions. The existing dataset and the preprocessing process
are not changed.

---

## 3. Phase 1 Output

| Item | Value |
|------|-------|
| Notebook | `notebooks\01_data_preparation.ipynb` (28 cells, 14 code cells) |
| Raw subset file | `data\movies_subset.csv` (3.9 MB, 2,500 rows, 6 columns) |
| Cleaned file | `data\cleaned_movies.csv` (6.2 MB, 2,500 rows, 7 columns) |
| Subset columns | `doc_id, title, year, genre, origin, plot` |
| Cleaned columns | `doc_id, title, year, genre, origin, plot, plot_processed` |
| Pipeline | `process_text()`: regex tokens, lowercase, alnum filter, NLTK stop words, `PorterStemmer` |
| Vocabulary size | 18,482 terms |
| Original dataset | Not changed. Read only. |

---

## 4. Phase 2 Output

| Item | Value |
|------|-------|
| Notebook | `notebooks\02_inverted_index.ipynb` (29 cells, 14 code cells) |
| Input file | `data\cleaned_movies.csv`, column `plot_processed` |
| Index file | `index_files\inverted_index.json` (3.4 MB) |
| Doc info file | `index_files\doc_info.json` (0.28 MB) |
| Index structure | `{"term": {"df": int, "postings": [[doc_id, tf], ...]}}` |
| Doc info fields | `title, year, genre, origin, length` (keys are `"0"` … `"2499"`) |
| Functions | `build_inverted_index`, `build_doc_info`, `save_index`, `load_index`, `check` |
| Documents indexed | 2,500 |
| Unique terms (`df` keys) | 18,482 |
| Total postings | 258,228 |
| Mean `df` | 14.0 |
| Largest `df` | 1,099 (`love`) |
| Terms that appear in one document | 7,747 |
| Shortest / longest document | 7 / 1,501 terms (from Phase 1) |
| Original dataset and Phase 1 files | Not changed. Read only. |

---

## 5. Phase 3 Output

| Item | Value |
|------|-------|
| Notebook | `notebooks\03_tfidf_cosine.ipynb` (Tasks 1–8) |
| Input files | `data\cleaned_movies.csv`, `index_files\inverted_index.json`, `index_files\doc_info.json` |
| Index changes | None. The Phase 2 index format and `doc_id` values are not changed. |
| Validation | Full notebook ran in Google Colab without errors. 20 of 20 tests PASS. |
| Original dataset and Phase 1 / Phase 2 files | Not changed. Read only. |

### Implementation

- Tasks 1–8 completed.
- TF-IDF implementation.
- Document norms calculation.
- Query vector calculation.
- Cosine similarity.
- Candidate document scoring using inverted index postings.
- Ranked search and Top-k.
- Boolean AND using set intersection.
- Boolean OR using set union.
- Python `sorted()` for ranking.

### Confirmed project statistics

| Item | Value |
|------|-------|
| Documents | 2,500 |
| Vocabulary | 18,482 terms |
| Total TF | 363,245 |
| Total postings | 258,228 |

### Important implementation details

- Only document norms are stored in memory.
- No full document vectors are constructed.
- Ranked queries score candidate documents using query-term postings.
- Ranking: descending score, ascending `doc_id` for ties.
- Boolean results are sorted by `doc_id`.
- Exact Phase 1 `process_text()` is reused.
- No NumPy or scikit-learn.
- No `os` import.
- Direct string paths are used.
- Phase 1 and Phase 2 files were not modified.

---

## 6. Phase 4 Output

| Item | Value |
|------|-------|
| Notebook | `notebooks\04_search_interface.ipynb` |
| Input files | `index_files/inverted_index.json`, `index_files/doc_info.json`, `data/cleaned_movies.csv` (for the original plot text) |
| Interface | Google Colab form (`#@param`) for the query input; `top_k = 10` |
| Results table | `doc_id`, Movie Title, Plot Snippet, Cosine Similarity Score |
| Snippet | First 120 characters of the original `plot` text, matched by `doc_id` (Weeks 1–2, Task 21) |
| Empty query | Message: "Please enter a search query." No search call. |
| No results | Message: "No matching movies found." |
| Score | Original Phase 3 cosine score kept. Rounded to 6 decimals for display only. |
| Notebook execution | Executed locally with Jupyter nbconvert: exit code 0, no errors. Google Colab execution is still pending. |
| Tests | 15 of 15 PASS (section 12) |
| Phase 3 files | Not changed. Phase 3 functions are copied into notebook 04 with no change. |
| Phase 5 | DONE – see section 7. |

Interface features:

- Query input using Colab `#@param`.
- Top-10 ranked results.
- Movie title, plot snippet, cosine similarity score, and `doc_id`.
- Empty-query handling.
- No-results handling.
- The interface uses the exact Phase 1 `process_text()` and the exact Phase 3 `search()`.
- Document norms are built only once per session.
- No prohibited libraries (no NumPy, scikit-learn, Streamlit or Flask).

New functions in notebook 04:

- `build_plot_texts(cleaned_table)`
- `get_plot_snippet(doc_id, plot_texts, max_chars=120)`
- `run_search(query, index, doc_info_table, doc_norms_table, plot_texts, top_k=10)`

Validation check of the interface branches (on temporary copies of the notebook, deleted after use):

- `detect love`: table shows `doc_id` 2209 with score 0.275071 and the renamed display columns.
- `zzzzunknownterm`: message "No matching movies found."
- Default empty query: message "Please enter a search query."

---

## 7. Phase 5 Output

| Item | Value |
|------|-------|
| Notebook | `notebooks\05_more_like_this.ipynb` (17 cells) |
| Input files | `index_files/inverted_index.json`, `index_files/doc_info.json`, `data/cleaned_movies.csv` (for the original plot text) |
| Method | Document-to-document cosine similarity from postings and shared terms |
| Function | `more_like_this(doc_id, index, doc_info_table, doc_norms_table, top_k=5)` |
| Reuse | Phase 3 TF-IDF formulas and document norms, copied with no logic change; Phase 4 snippet helpers copied with no change |
| Full document vectors | None built or stored |
| Results table | Columns `doc_id, title, snippet, score` |
| Interface | Google Colab form (`#@param`) for `source_doc_id = 2209` and `top_k = 5` |
| Display columns | `doc_id`, Movie Title, Plot Snippet, Cosine Similarity Score. Score is rounded to 6 decimals for display only. |
| Source exclusion and ranking | Source movie excluded; score descending, then `doc_id` ascending for ties |
| Edge cases | Invalid `doc_id`, zero norms, zero-IDF terms and documents with no shared terms are handled safely |
| Notebook execution | Executed locally with Jupyter nbconvert (earlier run): 15 of 15 tests PASS. Google Colab execution is still pending. |
| Interface error branches | "Movie not found." and "No similar movies found." were inspected only, not executed. |
| Cleanup | Saved `NameError` output removed from cell 13; its `execution_count` set to null. 17 cell sources unchanged. MD5: `5aca723055ffedb947c426d67f9f92e9`. |
| Previous notebooks/files | Not changed. |

---

## 8. Phase 6 Output

| Item | Value |
|------|-------|
| Notebook | `notebooks\06_spelling_correction.ipynb` (23 cells) |
| Input files | `index_files/doc_info.json`, `index_files/inverted_index.json` and `data/cleaned_movies.csv` (read only) |
| Algorithm | Dynamic-programming Levenshtein distance from Lecture 2, page 15 |
| Functions | `build_title_list(doc_info_table)`, `levenshtein_distance(s1, s2)`, `correct_title(query_title, title_list, max_distance=2)` |
| Title source | 2,438 unique normalized titles from `doc_info`; repeated titles keep the smallest `doc_id` |
| Edit operations | Insertion, deletion and substitution, cost 1 each; no transposition |
| Threshold | Maximum accepted distance 2 |
| Tie-break | Smallest `doc_id` |
| Case and punctuation | Compare with `strip().lower()`; punctuation preserved |
| No match or blank input | Original query returned unchanged; blank input has no error |
| Search integration | Corrected title passed to the existing `run_search()`; its code, formulas, ranking and columns are not changed |
| Known limitation | The index contains plot terms, not title metadata. Search results match plot terms. |
| Notebook execution | Local Jupyter nbconvert run on a temporary copy: exit code 0, 18 of 18 tests PASS. Google Colab validation is pending. |
| Setup warning | The local setup cell printed the usual `pip` not recognized warning; execution still succeeded. |
| MD5 | `9f79de53bbfc857ce790f76ea0e9c5a6` |
| Previous notebooks/files | Not changed. |

---

## 9. Pending Tasks and Blockers

| # | Pending item | State |
|---|--------------|-------|
| 1 | Index saving format | **CLOSED** – JSON approved (D-06), used in Phase 2 |
| 2 | Search interface | **CLOSED** – Colab form + DataFrame results (D-07) |
| 3 | Edit-distance code | **CLOSED** – implemented in Phase 6 with the Lecture 2, page 15 algorithm (D-12) |
| 4 | K-Means bonus | **OPEN** – algorithm not taught in DSC3101 |
| 5 | Relevance judgments | **CLOSED** – 148 judgments saved in `evaluation/qrels.csv` (Phase 7) |
| 6 | Phase 2 review | **CLOSED** – team reviewed and approved Phase 2 |
| 7 | Phase 3 review | **CLOSED** – team reviewed and approved Phase 3 |
| 8 | Index format details | **CLOSED** – D-16 approved with the technical content unchanged |
| 9 | Phase 4 review | **CLOSED** – team reviewed and approved Phase 4 |
| 10 | Phase 4 Google Colab run | **WAITING** – notebook ran locally with Jupyter nbconvert; Google Colab run is still pending |
| 11 | Start of Phase 5 | **CLOSED** – team approved Phase 5; notebook implemented, reviewed and cleaned up |
| 12 | Phase 5 Google Colab run | **WAITING** – notebook ran locally with Jupyter nbconvert; Google Colab run is still pending |
| 13 | Start of Phase 6 | **CLOSED** – team approved Phase 6; notebook implemented and approved |
| 14 | Phase 6 Google Colab run | **WAITING** – notebook ran locally with Jupyter nbconvert; Google Colab run is still pending |
| 15 | Start of Phase 7 | **CLOSED** – Phase 7 implemented, executed and verified |
| 16 | Phase 8 documentation | **IN PROGRESS** – README, requirements.txt, dataset instructions and failure analysis done; final report, architecture diagram and live demo pending |

---

## 10. Decisions Still Open

- **D-14 – Bonus K-Means:** no clustering lecture in the material. It stays out of the core plan.
- **D-16 – Phase 2 index details:** APPROVED. Plain `dict` for the index, string keys in
  `doc_info.json`, no positions and no compression. The technical content is unchanged.
- **Phase 3 review:** CLOSED. The team reviewed and approved Phase 3.
- **Phase 4 review:** CLOSED. The team reviewed and approved Phase 4.
- **Phase 4 Colab run:** WAITING. The notebook ran locally with Jupyter nbconvert.
  The Google Colab run is still pending.
- **Phase 5 review:** CLOSED. The team reviewed and approved the Phase 5 logic.
  The cleanup is done. Documentation is updated for Phase 5.
- **Phase 5 Colab run:** WAITING. The notebook ran locally with Jupyter nbconvert.
  The Google Colab run is still pending.
- **Phase 6 review:** CLOSED. The team reviewed and approved Phase 6.
  Documentation is updated for Phase 6.
- **Phase 6 Colab run:** WAITING. The notebook ran locally with Jupyter nbconvert.
  The Google Colab run is still pending.
- **Phase 7 start:** CLOSED. Phase 7 is implemented, executed and verified.
- **Phase 7 judgments:** CLOSED. The team wrote 148 judgments in `evaluation/qrels.csv`.
- **Notebook running place:** notebooks 01 and 02 are written for Google Colab and
  read `/content/wiki_movie_plots_deduped.csv` and `/content/cleaned_movies.csv`.
  Notebooks 03–07 use project-root-relative paths (`data/`, `index_files/`,
  `evaluation/`) and must run with `Movie_Plot_Finder_Project` as the working directory.

---

## 11. Testing Status — Phase 1

Phase 1 checks, run on the real dataset:

| Check | Required | Result |
|-------|----------|--------|
| Rows in the original CSV | – | 34,886 |
| Plots with 100 characters or more | – | 34,456 |
| Exact copies removed (same title AND same plot) | – | 528 |
| Valid movies after filtering | – | 33,928 |
| Size of the subset | 2,500 | 2,500 |
| Final processed documents | at least 2,000 | **2,500 – PASS** |
| Empty processed documents | 0 | **0 – PASS** |
| `doc_id` values | 0 … N-1, no repeats | **0 … 2,499 – PASS** |
| Movies with a shared title kept | kept, not removed | **116 rows, 2,438 unique titles – PASS** |
| Mean tokens per plot | – | 145.3 |
| Smallest / largest token count | – | 7 / 1,501 |
| Stop-word removal spot check | `the` not in tokens | **PASS** |
| Stemming spot check | `friends / running / stories / married` → `friend / run / stori / marri` | **PASS** |
| Manual plot check | read 3 plots raw and processed | **PASS** |

Manual check, `doc_id` 0, *Kansas Saloon Smashers* (1901):

- Raw: "A bartender is working at a saloon, serving drinks to customers…"
- Tokens: `['bartend', 'work', 'saloon', 'serv', 'drink', 'custom', 'fill', ...]`
- `the`, `is`, `at`, `to` are gone. Verb forms are stems (`working` → `work`).

Note: one document has only 7 tokens. It is not empty, so it stays. The reason is a
short plot of about 100 characters. Phase 2 gives this document `length = 7`.

---

## 12. Testing Status — Phase 2

All 10 required tests were run on the real data. The result is **10 of 10 PASS**.

| # | Test | Result |
|---|------|--------|
| 1 | Number of indexed documents = 2,500 | **PASS** (2,500) |
| 2 | Every posting refers to an existing `doc_id` | **PASS** |
| 3 | Postings sorted by ascending `doc_id` | **PASS** |
| 4 | No duplicate `doc_id` inside one term's postings | **PASS** |
| 5 | `df` equals the number of postings | **PASS** |
| 6 | `tf` values are positive integers | **PASS** |
| 7 | Unique term count equals the dictionary size | **PASS** (18,482) |
| 8 | Manual term `detect` has correct postings and `tf` | **PASS** |
| 9 | Saved JSON files load successfully | **PASS** |
| 10 | Reloaded index equals the in-memory index | **PASS** |

Test 8 in detail:

- Term: `detect`, `df` = 125.
- The index gives 125 postings. A direct count over the 2,500 `plot_processed` texts
  gives the same 125 `doc_id` values in the same order.
- The posting with the largest `tf` is `doc_id` 874, *The Bat Whispers*, `tf` = 5.
  A direct count of `detect` in that document's text also gives 5.

Sample entries:

| Term | `df` | First postings |
|------|------|----------------|
| `love` | 1,099 | `[[25, 1], [31, 1], [32, 2], [33, 2], [37, 1]]` |
| `detect` | 125 | `[[28, 1], [209, 1], [247, 1], [259, 1], [262, 1]]` |
| `space` | 11 | `[[221, 1], [1160, 1], [1279, 1], [1443, 1], [1501, 1]]` |

---

## 13. Testing Status — Phase 3

All 20 tests were run in Google Colab on the real project files. The result is **20 of 20 PASS**.

| # | Test | Result |
|---|------|--------|
| 1 | Exactly 2,500 indexed documents | **PASS** |
| 2 | Exactly 18,482 vocabulary terms | **PASS** |
| 3 | TF-IDF manual check: `detect` in `doc_id` 874 (`df` = 125, `tf` = 5, weight = 2.21041) | **PASS** |
| 4 | All document norms are non-negative | **PASS** |
| 5 | Identical nonzero vectors give cosine 1 | **PASS** |
| 6 | No shared terms give cosine 0 | **PASS** |
| 7 | Cosine scores are between 0 and 1 | **PASS** |
| 8 | Ranked results are sorted by score and `doc_id` tie-break | **PASS** |
| 9 | Top-k respects the requested limit | **PASS** |
| 10 | Empty queries return no results | **PASS** |
| 11 | Unknown query terms are handled correctly | **PASS** |
| 12 | A query with only zero-IDF terms returns no ranked results | **PASS** |
| 13 | Boolean AND returns the correct intersection (52) | **PASS** |
| 14 | Boolean OR returns the correct union (136) | **PASS** |
| 15 | Boolean results are sorted by `doc_id` | **PASS** |
| 16 | Query preprocessing uses the exact Phase 1 function | **PASS** |
| 17 | No scikit-learn or NumPy imports | **PASS** |
| 18 | `search_term` rejects multi-term operands | **PASS** |
| 19 | `boolean_search` rejects multi-term operands | **PASS** |
| 20 | `boolean_search` rejects unsupported query forms | **PASS** |

---

## 14. Testing Status — Phase 4

All 15 Phase 4 tests were run on the real project files. The result is **15 of 15 PASS**.
The notebook ran locally with Jupyter nbconvert (exit code 0, no errors).
**Google Colab execution is still pending.**

| # | Test | Result |
|---|------|--------|
| 1 | Query `detect love` returns `doc_id` 2209 with score about 0.275071 | **PASS** (`doc_id=2209, score=0.275071`) |
| 2 | Maximum 10 results are returned | **PASS** (returned=10) |
| 3 | Results have `doc_id`, `title`, `snippet` and `score` columns | **PASS** |
| 4 | Title and snippet belong to the correct `doc_id` | **PASS** (10 rows checked) |
| 5 | Snippets are non-empty and at most 120 characters | **PASS** (lengths 120, 110, then 120) |
| 6 | Cosine scores are between 0 and 1 | **PASS** |
| 7 | Results are ranked by score descending and `doc_id` ascending | **PASS** |
| 8 | Empty query returns an empty DataFrame | **PASS** (0 rows) |
| 9 | Whitespace-only query returns an empty DataFrame | **PASS** (0 rows) |
| 10 | Unknown query `zzzzunknownterm` returns no results | **PASS** (0 rows) |
| 11 | Mixed known and unknown terms return the known-term results | **PASS** (10 rows, first doc 2209) |
| 12 | Query preprocessing uses the exact Phase 1 `process_text()` | **PASS** (5/5 rows) |
| 13 | No prohibited libraries are imported | **PASS** |
| 14 | Document norms exist for 2,500 docs and do not change during search | **PASS** |
| 15 | `run_search` keeps the exact Phase 3 scores and order | **PASS** (no rounding inside) |

Confirmed values for `detect love`:

- First result: `doc_id` 2209, *Love Under Fire*, score 0.275071.
- Next results: `doc_id` 852 (0.243033), `doc_id` 2277 (0.233127).

---

## 15. Testing Status — Phase 5

All 15 Phase 5 tests PASS in the earlier local Jupyter nbconvert run.
A later audit inspected the tests but did not rerun them. The cleanup made no code changes
and did not rerun the notebook. **Google Colab execution is still pending.**

| # | Test | Result |
|---|------|--------|
| 1 | Valid `doc_id` 2209 returns `doc_id` 1260 with score about 0.213156; result columns are `doc_id, title, snippet, score` | **PASS** |
| 2 | Invalid `doc_id` values (−1, 2500, 9999) return an empty DataFrame | **PASS** |
| 3 | The source movie is excluded from its own results | **PASS** |
| 4 | Hand cosine check on a synthetic index gives 0.70710678 | **PASS** |
| 5 | Results are sorted by score descending; top 3 are 1260, 1317, 1575 | **PASS** |
| 6 | A tie goes to the smaller `doc_id`; documents with no shared term are excluded | **PASS** |
| 7 | Cosine scores are between 0 and 1 | **PASS** |
| 8 | A zero-norm source document returns an empty DataFrame | **PASS** |
| 9 | Zero-IDF terms give weight 0 and no candidates | **PASS** |
| 10 | Real `doc_id` 0: documents with no shared term are excluded | **PASS** |
| 11 | Top-k limit is respected; large `top_k` returns all candidates | **PASS** |
| 12 | Title and 120-character snippet belong to the correct `doc_id` | **PASS** |
| 13 | The call does not change the index or the document norms | **PASS** |
| 14 | No full document vectors are stored; only document norms | **PASS** |
| 15 | No prohibited libraries are imported | **PASS** |

Confirmed output for `doc_id` 2209 (top 5):

- 1260 *Charlie Chan's Chance* 0.213156
- 1317 *Love in High Gear* 0.176765
- 1575 *The Solitaire Man* 0.161405
- 286 *A Rogue's Romance* 0.155759
- 982 *Raffles* 0.141355

---

## 16. Testing Status — Phase 6

All 18 Phase 6 tests were executed in a local Jupyter nbconvert run of a temporary copy.
Exit code 0. **18 of 18 PASS.** No test was only inspected.
**Google Colab validation has NOT been performed. It is still pending.**

| # | Test | Result |
|---|------|--------|
| 1 | `levenshtein_distance("kitten", "sitting") == 3` | **PASS** (value=3) |
| 2 | Identical strings return 0 | **PASS** (value=0) |
| 3 | One substitution costs 1 | **PASS** (value=1) |
| 4 | One insertion costs 1 | **PASS** (value=1) |
| 5 | One deletion costs 1 | **PASS** (value=1) |
| 6 | Empty string distance equals the other string length | **PASS** (values 3, 3) |
| 7 | Transposition costs 2 | **PASS** (value=2) |
| 8 | Exact existing title remains unchanged | **PASS** (*Love Under Fire*) |
| 9 | One-character typo is corrected | **PASS** (`Love Undr Fire` → `Love Under Fire`) |
| 10 | Distance exactly 2 is accepted | **PASS** (`Lov Under Fir` → `Love Under Fire`) |
| 11 | Distance greater than 2 is rejected and original is kept | **PASS** (`Luv Undr Fire` unchanged) |
| 12 | Equal-distance candidates use the smallest `doc_id` | **PASS** (`Hat` → `Bat`, doc_id 2 before doc_id 5) |
| 13 | Uppercase query matches using lowercase normalization | **PASS** (`LOVE UNDER FIRE` → `Love Under Fire`) |
| 14 | Blank query is handled without an error | **PASS** (spaces and empty string unchanged) |
| 15 | Title word absent from the plot index is still corrected | **PASS** (`Bluebeard's Eighth Wif` → `Bluebeard's Eighth Wife`) |
| 16 | Multi-word title is corrected | **PASS** (`Kansas Saloon Smasher` → `Kansas Saloon Smashers`) |
| 17 | `doc_info`, index and title list are not changed | **PASS** (2,500 docs, 18,482 terms, 2,438 titles) |
| 18 | No prohibited libraries are imported | **PASS** |

---

## 17. Change Log

| Date | Phase | Change |
|------|-------|--------|
| 2026-12-09 | 0 | Created the project folder and the three planning documents |
| 2026-12-09 | 1 | Added `notebooks\01_data_preparation.ipynb`, `data\movies_subset.csv`, `data\cleaned_movies.csv` |
| 2026-12-09 | 1 | Team approved D-06 (JSON), D-07 (Colab form) and D-12 (own edit distance, Phase 6) |
| 2026-12-09 | 1 | Corrected the official project document name to `DSC3101-Course-Project (1).docx` |
| 2026-12-09 | 1 | Duplicate titles are kept; only exact title + plot copies are removed |
| 2026-12-09 | 2 | Team reviewed and approved Phase 1; approved the start of Phase 2 |
| 2026-12-09 | 2 | Added `notebooks\02_inverted_index.ipynb` (29 cells) |
| 2026-12-09 | 2 | Built `index_files\inverted_index.json` and `index_files\doc_info.json` |
| 2026-12-09 | 2 | Ran 10 index tests: 10 of 10 pass |
| 2026-12-09 | 2 | Added D-16 with the Phase 2 index details |
| 2026-12-17 | 3 | Added `notebooks\03_tfidf_cosine.ipynb` (Tasks 1–8): own TF-IDF, document norms, cosine, ranked search, Boolean AND/OR |
| 2026-12-17 | 3 | Ran all 20 Phase 3 tests in Google Colab: 20 of 20 pass. Added strict Boolean query validation. |
| 2026-12-17 | 3 | Updated all three project documents for Phase 3. Closed the Phase 2 review and D-16 items. |
| 2026-12-17 | Docs | Documentation alignment only: Evaluation set to Phase 7 everywhere; D-11 aligned with D-17; Phase 4 requirements listed in D-07; Phase 8 deliverables and dataset reproducibility listed. No code, CSV, or index file changed. |
| 2026-12-17 | 4 | Added `notebooks\04_search_interface.ipynb`: Colab `#@param` query input, top-10 results (`doc_id`, movie title, 120-character plot snippet, cosine score), empty-query and no-results handling. |
| 2026-12-17 | 4 | Ran the notebook locally with Jupyter nbconvert: exit code 0, 15 of 15 Phase 4 tests PASS. Google Colab execution is still pending. |
| 2026-12-17 | 4 | Updated the three project documents for Phase 4. Closed the Phase 3 and Phase 4 reviews. Phase 5 remains NOT STARTED. |
| 2026-12-18 | 5 | Added `notebooks\05_more_like_this.ipynb` (17 cells): document-to-document cosine from postings and stored norms, top-K results, Colab form. |
| 2026-12-18 | 5 | Local Jupyter nbconvert run (earlier): 15 of 15 Phase 5 tests PASS. A later audit inspected the tests and did not rerun them. Google Colab execution is still pending. |
| 2026-12-18 | 5 | Cleanup: removed the saved `NameError` output from cell 13 and set `execution_count` to null. No code change. New MD5: `5aca723055ffedb947c426d67f9f92e9`. |
| 2026-12-18 | 5 | Updated the three project documents for Phase 5. Closed Phase 5 review. Phase 6 remains NOT STARTED. |
| 2026-12-18 | 6 | Added `notebooks\06_spelling_correction.ipynb` (23 cells): Lecture 2, page 15 dynamic-programming Levenshtein distance, unique title list from `doc_info`, `correct_title()`, search demo with the existing `run_search()`. |
| 2026-12-18 | 6 | Ran all 18 Phase 6 tests in a local Jupyter nbconvert run on a temporary copy: exit code 0, 18 of 18 PASS. Google Colab validation is still pending. |
| 2026-12-18 | 6 | Updated the three project documents for Phase 6. Closed Phase 6 review. Phase 7 remains NOT STARTED. MD5 of notebook 06: `9f79de53bbfc857ce790f76ea0e9c5a6`. |
| 2026-12-19 | 7 | Completed Phase 7: executed `notebooks/07_evaluation.ipynb`, wrote 199 genuine cosine scores to `evaluation/results.csv`, verified all rankings and metrics. |
| 2026-12-19 | 8 | Added `README.md`, `requirements.txt` and `FAILURE_ANALYSIS.md`; updated `evaluation/README.txt` and the three project documents for Phase 7 completion. |
