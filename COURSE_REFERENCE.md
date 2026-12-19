# COURSE_REFERENCE.md

**Course:** DSC3101 – Information Retrieval & Web Search
**Project:** Topic 5 – Movie Plot Finder
**Last updated:** 2026-12-19 (Phase 7 complete)
**Project status:** Phase 7 DONE (evaluation executed and independently verified). Phase 8 documentation in progress: README, requirements.txt, dataset instructions and failure analysis are written.

This file lists the course material that is available now, what each file teaches, and
which project requirement it supports. It is the reference we check before we write code.

---

## 1. Course Material Inventory

All files are in `E:\IR\IR Project`. The dataset is in the subfolder `archive\`.

| # | File | Type | Classification |
|---|------|------|----------------|
| 1 | `Lecture-1.pdf` | PDF, 18 pages | Lecture 1 – Fundamentals of IR |
| 2 | `Lecture-2.pdf` | PDF, 27 pages | Lecture 2 – Advanced Text Processing & Indexing (n-grams, spelling, edit distance, Soundex, query expansion) |
| 3 | `Lecture-3-Indexing.pdf` | PDF, 27 pages | Lecture 3 – Indexing & Index Construction |
| 4 | `Lecture-4-VSM-TF-IDF.pdf` | PDF, 25 pages | Lecture 4 – Vector Space Model & TF-IDF |
| 5 | `Lecture-5-Evaluation.pdf` | PDF, 36 pages | Lecture 5 – Similarity, Evaluation & Biological Databases |
| 6 | `Lecture-6-Web-Search-Crawling.pdf` | PDF, 32 pages | Lecture 6 – Web Search & Crawling |
| 7 | `IR_Week1_Week2_Practical (1).ipynb` | Jupyter notebook | Practical notebook, Weeks 1–2 (text processing + inverted index + Boolean + snippets) |
| 8 | `IR_Week1_Week2_Practical_Enhanced (1).ipynb` | Jupyter notebook | Same lab as #7 with more comments and safer cells |
| 9 | `Week3_Vector_Space_Model_Lab.ipynb` | Jupyter notebook | Practical notebook, Week 3 (TF, DF, IDF, TF-IDF, cosine, ranking) |
| 10 | `Week5_Evaluation_Performance_Analysis.ipynb` | Jupyter notebook | Practical notebook, Week 4/5 (Precision, Recall, F1, P@K, AP, MAP) |
| 11 | `Week3_Vector_Space_Model_Presentation.pdf` | Presentation, 13 slides | Lab 3 slides – VSM |
| 12 | `Week3_Vector_Space_Model_Presentation.md` | Markdown source of #11 | Presentation (text form) |
| 13 | `Week5_Evaluation_Performance_Analysis.pdf` | Presentation, 9 slides | Lab 4 slides – Evaluation |
| 14 | `Week5_Evaluation_Performance_Analysis.md` | Markdown source of #13 | Presentation (text form) |
| 15 | `Crawling.txt` | Jupyter notebook saved with `.txt` extension | Practical lab – web crawler (BFS, robots.txt, saving CSV/JSON) |
| 16 | `Biological_Databases.txt` | Jupyter notebook saved with `.txt` extension | Lab – NCBI, PubMed, GenBank with Biopython |
| 17 | `ir_1.pdf` | PDF, 3 pages | Sheet No. 1 (tutorial sheet) |
| 18 | `DSC3101-Course-Project (1).docx` | Word document | Official project instructions |
| 19 | `DSC4101_Lecture1_IntroToDataMining.pdf` | PDF, 35 pages | Other course (DSC4101) Lecture 1 – data mining overview |
| 20 | `archive/wiki_movie_plots_deduped.csv` | CSV, 81 MB | Dataset – Wikipedia Movie Plots (34,886 rows) |

Notes:
- `Crawling.txt` and `Biological_Databases.txt` are notebooks with a wrong extension.
  I inspected their cells with a read-only script. I did not change them.
- `DSC4101_Lecture1_IntroToDataMining.pdf` belongs to another course (Data Mining).
  It is useful only as background. It is not part of DSC3101.
- No Week 4 notebook was found. The evaluation presentation is labelled "Practical Session 4".

---

## 2. Course Content Analysis

### Lecture 1 – Fundamentals of IR
- Main topics: definition of IR, IR vs databases, components of a search engine
  (crawler, indexer, query processor, ranking, UI), text processing pipeline,
  tokenization, normalization (case folding, accents, punctuation), stop words,
  stemming vs lemmatization, Boolean model, inverted index, VSM overview.
- Libraries named: none (concepts only).
- Useful patterns: the 5-step pipeline `Document → Tokenize → Normalize → Remove stop words → Stem/Lemmatize`.
- Project use: requirement 2 (preprocessing), 4 (inverted index), 5 (ranking).

### Lecture 2 – Advanced Text Processing & Indexing
- Main topics: recap of IR, web crawling loop, ranking algorithms, search UI, n-grams,
  spelling correction, edit distance example, Soundex, Metaphone/Double Metaphone,
  query expansion (thesaurus-based and log-based).
- Libraries named: none in the slides. The "Python Implementation / Spelling Correction"
  slide exists, but its text is an image, so no code is extractable.
- Useful patterns: edit distance is taught as the method for spelling correction.
- Project use: requirement 12 (spelling correction for titles) — concept only.

### Lecture 3 – Indexing & Index Construction
- Main topics: inverted index anatomy (dictionary, df, sorted postings lists),
  index construction in 6 steps, BSBI, SPIMI, MapReduce, dynamic indexing,
  compression (gap encoding, VB codes), positional index.
- Libraries named: NLTK, Whoosh, PyLucene, scikit-learn (a list of tools, not used in code).
- Code shown: small `positional_index.py` example with `defaultdict(list)` and
  `index[term].append((doc_id, plist))`.
- Useful patterns: postings must be **sorted by docID**; dictionary stores **df**;
  building the index in one pass over documents.
- Project use: requirement 4 (our own index with dictionary, df, sorted postings).

### Lecture 4 – Vector Space Model & TF-IDF
- Main topics: Boolean limits, ranked retrieval, term-document matrix,
  document/query vectors, cosine similarity with a worked example,
  TF variants (binary, raw, log `1 + log(tf)`, augmented),
  `df(t)`, `idf(t) = log10(N/df)`, TF-IDF, ranking a query, checkpoints with answers.
- Libraries named: none.
- Useful patterns: all formulas are given with numeric examples. Our own implementation
  can follow these formulas exactly.
- Project use: requirement 5 (TF-IDF, cosine), 6 (ranking), 8 (More Like This uses cosine).

### Lecture 5 – Similarity, Evaluation & Biological Databases
- Main topics: unit-length vector normalization, cosine example, VSM ranking algorithm
  (`O(N×M)` naive, candidate scoring with the inverted index), evaluation framework
  (collection, queries, relevance judgments, metrics), confusion matrix,
  Precision, Recall, P-R trade-off, F1, P@K, AP, MAP with worked examples,
  NCBI/PubMed/GenBank, Biopython extraction.
- Libraries named: Biopython (`Entrez`, `SeqIO`), `time.sleep` for rate limits.
- Useful patterns: AP is computed by averaging precision at each relevant rank;
  MAP is the mean of AP over queries. Candidate scoring uses only postings of query terms.
- Project use: requirement 10 (P@10, Recall, MAP).

### Lecture 6 – Web Search & Crawling
- Main topics: web scale, crawler architecture, BFS/DFS/focused crawling, robots.txt,
  politeness, URL normalization, duplicate detection (hashing, shingles), PageRank,
  HITS, ranking signals, APIs vs scraping, NCBI E-utilities.
- Libraries named: `requests`, `BeautifulSoup`, `Biopython`.
- Useful patterns: polite data collection, saving collected data.
- Project use: none of the core requirements use crawling. Our data is a static Kaggle CSV.

### IR Weeks 1–2 practical notebook (base and Enhanced)
Both notebooks have the same 23 cells (10 tasks with solutions). The Enhanced version
adds comments, a safer `globals()` check, and a standard-dictionary index.
- Main topics: Colab setup, NLTK resources, `process_text()`, PubMed retrieval,
  FASTA parsing, vocabulary, term-document matrix, inverted index, `search_term()`,
  AND/OR/NOT, `parse_boolean_query()`, `show_results()` with a 120-character snippet.
- Libraries: `re`, `pandas`, `nltk` (`stopwords`, `PorterStemmer`, `WordNetLemmatizer`),
  `Bio.Entrez`, `Bio.SeqIO`.
- Key code patterns to reuse:
  - `tokens = re.findall(r"\b\w+\b", text)`
  - `normalized = [t.lower() for t in tokens if t.isalnum()]`
  - `filtered = [t for t in normalized if t not in stop_words]`
  - `stemmed = [stemmer.stem(t) for t in filtered]`
  - `inverted_index[term].add(doc_id)` (a `set`, not a sorted list, and no df)
  - `search_term()` preprocesses the query with the same pipeline
  - `parse_boolean_query()` supports one operator at a time: `NOT x`, `x AND y`, `x OR y`
  - `show_results()` prints `doc_id` and `text[:120]`
- Project use: requirements 2, 4 (partly), 7 (Boolean), 9 (snippet).

### Week 3 VSM lab and slides
- Main topics: normalized TF, `document_frequency()`, `idf = math.log(N / df)`,
  manual TF-IDF table, `TfidfVectorizer`, `cosine_similarity`, `search_index()` with
  `scores.argsort()[-top_k:][::-1]`, Boolean AND comparison.
- Libraries: `math`, `numpy`, `pandas`, `sklearn.feature_extraction.text.TfidfVectorizer`,
  `sklearn.metrics.pairwise.cosine_similarity`.
- Important: the lab uses **scikit-learn** for vectors and similarity. Our project rules
  forbid that for the core. We will write the TF-IDF and cosine code ourselves,
  following the manual formulas in the same lab (sections 3–5).
- Phase 3 note: the implemented TF-IDF follows Lecture 4 formulas exactly
  (`tf_weight = 1 + log10(tf)`, `idf = log10(N / df)`, `tfidf = tf_weight * idf`).
  It does not use the normalized TF and natural logarithm variant from this lab.
- Project use: requirements 5, 6, 9 (ranking and top-k), 8 (cosine base).

### Week 5 evaluation lab and slides
- Main topics: evaluation framework, confusion matrix, Precision, Recall, F1, P@K,
  AP, MAP, fair comparison of Boolean vs VSM.
- Libraries: none cited in the slides.
- Useful patterns: AP = average of precision values at relevant ranks;
  P@K = relevant in top K divided by K.
- Project use: requirement 10.

### Crawling lab (`Crawling.txt`)
- Main topics: BFS crawler with `deque`, `RobotFileParser`, URL normalization,
  `requests.Session`, BeautifulSoup parsing, saving results with
  `df.to_csv(...)` and `json.dump(pages, file, ensure_ascii=False, indent=2)`.
- Project use: the **file saving pattern** is the closest reference for saving our index.
  The crawler itself is not required for our topic.

### Biological Databases lab (`Biological_Databases.txt`)
- Main topics: `Entrez.esearch`, `Entrez.efetch`, XML parsing, FASTA writing, saving reports.
- Project use: general file I/O and structured saving only.

### Sheet No. 1 (`ir_1.pdf`)
- Main topics: browsing vs searching, data types, environment setup,
  a short preprocessing demo. No code beyond `pip install` lines.
- Project use: background only.

### Official project document
- Requirements table, topic table, marking criteria, deliverables, timeline, rules.
- Rule that matters most: "Write your own inverted index, ranking code and (Topic 7)
  Naive Bayes classifier. Libraries such as scikit-learn ... may be used only to compare
  results or for bonus features."
- Topic 5 requires ≥ 2,000 films, "More like this", and spelling correction with edit distance.

---

## 3. Project Requirement Mapping

| Project Requirement | Course Reference | Currently Covered? | Implementation Status |
|---|---|---|---|
| Subset of ≥ 2,000 movies from the Kaggle dataset | Dataset file present; `pd.read_csv` used in Week 3 lab | COVERED (data + pandas basics) | **DONE – Phase 1**, 2,500 selected movies. The dataset is not changed. |
| Dataset reproducibility: download script or clear download instructions | Project document asks for a data file or a download script | No course material | **DONE – Phase 8** (dataset source, download steps and file location in `README.md`) |
| Text preprocessing pipeline | Lecture 1; Weeks 1–2 lab (`process_text`) | COVERED | **DONE – Phase 1** |
| Tokenization | Lecture 1; Weeks 1–2 Task 2 (`re.findall`) | COVERED | **DONE – Phase 1** |
| Case folding | Lecture 1; Weeks 1–2 Task 3 (`t.lower()`) | COVERED | **DONE – Phase 1** |
| Stop-word removal | Lecture 1; Weeks 1–2 Task 4 | COVERED | **DONE – Phase 1** |
| Stemming or lemmatization | Lecture 1; Weeks 1–2 Tasks 5–6 (`PorterStemmer`, `WordNetLemmatizer`) | COVERED | **DONE – Phase 1** (stemming) |
| Own inverted index: dictionary | Lecture 3 (anatomy); Weeks 1–2 Task 15 | COVERED | **DONE – Phase 2** |
| Own inverted index: document frequency (df) | Lecture 3 slide "Dictionary, df, Postings"; Lecture 4 df formula | PARTIALLY COVERED (concept taught, no code that stores df) | **DONE – Phase 2**, own `df` counter |
| Own inverted index: sorted postings | Lecture 3 ("keep every postings list sorted by docID") | PARTIALLY COVERED (lab uses unsorted `set`) | **DONE – Phase 2**, `[doc_id, tf]` sorted |
| Save index to disk and reload it | No IR lecture or lab saves an index. Closest: `json.dump`/`to_csv` in Crawling lab | NOT YET COVERED | **DONE – Phase 2**, JSON (D-06) |
| TF-IDF ranking (own code) | Lecture 4 formulas; Week 3 lab manual TF-IDF | PARTIALLY COVERED (formulas + manual example; the lab search path uses scikit-learn) | **DONE – Phase 3** |
| Cosine similarity (own code) | Lecture 4 and 5 worked examples; Week 3 lab | PARTIALLY COVERED (math taught; code uses scikit-learn) | **DONE – Phase 3** |
| Boolean AND / OR queries | Weeks 1–2 lab, Tasks 17–20 (`&`, `\|`, parser) | COVERED | **DONE – Phase 3** |
| Search interface in Colab: query box, top-10 results | No UI lecture. Snippet: Weeks 1–2 Task 21. Top-k: Week 3 `search_index` | NOT YET COVERED (no interface/UI material) | **DONE – Phase 4** (Colab form + DataFrame, D-07). Local Jupyter run done; Google Colab run pending. |
| Result fields: movie title, relevant plot snippet, cosine similarity score | Title: dataset column. Snippet: Weeks 1–2 Task 21. Score: Week 3 | PARTIALLY COVERED (the three parts exist separately) | **DONE – Phase 4** (D-07) |
| "More like this" (document–document cosine) | Lecture 4/5 cosine; Week 3 lab query–document cosine | PARTIALLY COVERED (cosine taught, doc–doc variant not shown) | **DONE – Phase 5** (local Jupyter run done; Google Colab run pending) |
| Spelling correction for titles with edit distance | Lecture 2, pages 12–15 (spelling correction, Levenshtein example and dynamic programming code) | PARTIALLY COVERED (algorithm and slide image of code taught; no runnable course notebook) | **DONE – Phase 6** (D-12). Local Jupyter run done, 18 of 18 tests PASS; Google Colab run pending. |
| Evaluation with ≥ 10 queries, P@10, Recall, MAP | Lecture 5; Week 5 lab | COVERED | **DONE – Phase 7** (10 queries, 148 judgments, 199 rows with genuine scores; TF-IDF MAP 0.4373, Boolean + Cosine Ranking MAP 0.7733) |
| Bonus: K-Means clustering of results | Only named as a data-mining task in DSC4101 Lecture 1. IR Lectures 1–6 do not teach K-Means | NOT YET COVERED | PENDING (bonus only) |

Phase order set by the team:

1. Phase 1 – Data Preparation (DONE)
2. Phase 2 – Inverted Index (DONE)
3. Phase 3 – TF-IDF and Cosine Similarity (DONE)
4. Phase 4 – Search Interface (DONE; local Jupyter nbconvert run done, Google Colab run pending)
5. Phase 5 – More Like This (DONE; local Jupyter nbconvert run done, Google Colab run pending)
6. Phase 6 – Spelling Correction (DONE; local Jupyter nbconvert run done, Google Colab run pending)
7. Phase 7 – Evaluation (DONE)
8. Phase 8 – Final Deliverables (IN PROGRESS)

Spelling correction is Phase 6. Evaluation is Phase 7. These match in all three project
documents. Phase 6 is DONE. Phase 7 (evaluation) is DONE.

---

## 4. Material Gaps

1. **Index persistence** — no lecture or lab shows how to save and reload an index.
   Phase 2 uses `json.dump` / `json.load` for this (D-06, D-16).
2. **Search interface** — the project document allows Streamlit, Flask or a GUI.
   No course material shows any of these. Colab itself offers forms and `ipywidgets`,
   but neither is taught.
3. **Edit-distance code** — Lecture 2, page 15 shows the dynamic programming code as a
   slide image. There is no runnable course notebook. We wrote the algorithm ourselves
   and follow the slide method exactly (D-12).
4. **Document–document similarity** — the cosine formula is taught for query–document.
   Using it between two documents needs no new concept, but there is no example.
5. **K-Means** — the only mention is a one-line task list in another course.
   The DSC4101 course says Lecture 8 covers clustering. That lecture is not in the folder.

---

## 5. Course Coding Style (to keep in every phase)

Observed in the practical notebooks:
- Plain functions with snake_case names: `process_text`, `search_term`, `and_query`,
  `parse_boolean_query`, `show_results`, `term_frequency`, `document_frequency`, `search_index`.
- Lists, sets, dictionaries and list comprehensions. No classes.
- Beginner-friendly loops with short comments.
- One notebook cell per step, with a Markdown task cell before each solution cell.
- Solution cells start with a `#@title Solution — Task N` comment.
- `print()` for output; `pandas` DataFrames for tables.
- Query text always goes through the same `process_text()` pipeline as documents.

---

## 6. Where Phase 1 Code Comes From

`notebooks\01_data_preparation.ipynb` copies these course cells with no change of logic:

| Phase 1 step | Course source |
|---|---|
| Library imports | Weeks 1–2, Task 1 |
| NLTK resource download | Weeks 1–2, setup cell |
| `process_text()` | Weeks 1–2, Task 7 solution (all four steps, same order) |
| DataFrame display | Weeks 1–2, Task 14; Week 3 lab |
| CSV read and save | Week 3 lab (`pd.read_csv`); Crawling lab (`to_csv`) |

Two small additions have no course cell, and both are plain `pandas`, not a new technique:

1. `drop_duplicates(subset=["Title", "Plot"])` to remove exact copies. The rule is a
   design choice approved by the team (D-05, D-15).
2. `doc_id = row index` and the keep of five metadata columns. The rule is D-05.

No stemming, tokenizing or stop-word code was rewritten. The lab version is used as is.

---

## 7. Where Phase 2 Code Comes From

`notebooks\02_inverted_index.ipynb` uses these course sources:

| Phase 2 step | Course source |
|---|---|
| Index idea: term → documents | Lecture 3, slide "Anatomy of an Inverted Index" |
| Dictionary with `df` | Lecture 3, same slide (dictionary + `df` + postings) |
| Postings sorted by `docID` | Lecture 3, checkpoint 1 tip and the BSBI walkthrough |
| First simple index | Weeks 1–2, Task 15 (`defaultdict(set)`) |
| Term count in one document | Week 3 lab (`document_frequency`, term counting loops) |
| Plain loops and dictionaries | Lecture 3, `positional_index.py` example; all labs |

Three parts have no course cell. Each is a small, documented addition:

1. **`tf` inside a posting.** Lecture 3 shows postings as `docID` plus "statistics"; it does
   not write the `tf` field. We count the term with a normal `for` loop, as in the Week 3 lab.
2. **Saving and loading the index.** No IR material saves an index. The closest pattern is
   `json.dump` in the Crawling lab. The decision is D-06.
3. **`doc_info.json`.** A small metadata table. It uses only plain dictionaries and
   `itertuples()`, and the fields come from the Phase 1 columns.

The notebook also explains why we do **not** use BSBI, SPIMI, gap encoding or a positional
index (Lecture 3): 2,500 short plots fit in memory, and the demo needs a readable file.

---

## 8. Where Phase 3 Code Comes From

`notebooks\03_tfidf_cosine.ipynb` uses these course sources:

| Implementation | Course source |
|---|---|
| TF-IDF weights | Lecture 4 |
| Cosine Similarity | Lecture 4 and Lecture 5 |
| Candidate scoring | Lecture 5 |
| Query preprocessing | Weeks 1–2 Practical and Phase 1 |
| Boolean AND/OR | Weeks 1–2 Practical |
| Evaluation concepts | Week 5 Evaluation |

Phase 3 follows the Lecture 4 formulas:

- `tf_weight = 1 + log10(tf)`
- `idf = log10(N / df)`
- `tfidf = tf_weight * idf`

Do not replace these with the normalized TF and natural logarithm variant from the
Week 3 VSM Lab.

Some Phase 3 parts have no direct course code example. Each is a small, documented
addition:

1. **Storing document norms only.** Only the norm of each document is kept in memory.
   Full document vectors are not built.
2. **Candidate scoring from inverted index postings.** A ranked query scores only the
   documents in the postings of the query terms. It does not scan all 2,500 documents.
3. **Deterministic tie-breaking using `doc_id`.** Ranking uses Python `sorted()`:
   cosine score descending, then `doc_id` ascending.
4. **Strict Boolean query validation.** `search_term()` and `boolean_search()` accept
   only one term, `term1 AND term2`, or `term1 OR term2`. Each operand must contain
   exactly one term. Unsupported forms return an empty list.
5. **Direct string paths without `os`.** The notebook uses direct path strings
   (`data/cleaned_movies.csv`, `index_files/inverted_index.json`,
   `index_files/doc_info.json`) and does not import `os`.

---

## 9. Where Phase 4 Code Comes From

`notebooks\04_search_interface.ipynb` uses these course sources:

| Phase 4 part | Course source |
|---|---|
| Plot snippet = first 120 characters of the original plot | Weeks 1–2 Practical, Task 21 (`show_results`: `text[:120]`) |
| Message when there are no results | Weeks 1–2 Practical, Task 21 ("No matching documents found.") |
| Ranked results table with `doc_id`, text and similarity score | Week 3 VSM Lab, section 8 (`search_index`) |
| Top-k ranked results | Week 3 VSM Lab, section 8; Phase 3 `search()` |
| Cosine similarity score | Lecture 4 and Lecture 5; Phase 3 formulas |
| Query preprocessing | Weeks 1–2 Practical, Task 7; exact Phase 1 `process_text()` |

Actual implementation approach:

1. The Phase 3 functions (`tf_weight`, `idf_weight`, `tfidf_weight`,
   `calculate_document_norms`, `process_text`, `vector_norm`, `build_query_vector`,
   `cosine_similarity`, `score_query`, `search`) are copied into notebook 04 with no change.
2. `doc_norms` is built only once with `calculate_document_norms`.
3. `build_plot_texts()` maps `doc_id` to the original `plot` text from
   `data/cleaned_movies.csv`. `get_plot_snippet()` returns the first 120 characters.
4. `run_search()` calls the exact Phase 3 `search()` function (default `top_k=10`) and adds
   the snippet. It returns the columns `doc_id`, `title`, `snippet`, `score`.
5. The interface is a Google Colab form (`#@param`) for `query_input` with `top_k = 10`.
   The display table shows `doc_id`, Movie Title, Plot Snippet, Cosine Similarity Score.
   The score is rounded to 6 decimals for display only. The stored score is not changed.
6. Empty or whitespace-only query shows "Please enter a search query." and does not call search.
   A query with no match shows "No matching movies found."

No course material shows a Colab form, a `#@param` field or a DataFrame search interface.
The interface style is the approved team decision D-07. No UI framework is used.

Execution status:

- The notebook was executed locally with Jupyter nbconvert: exit code 0, no errors.
- Phase 4 tests: 15 of 15 PASS.
- **Google Colab execution has not been run yet. It is still pending.**

---

## 10. Where Phase 5 Code Comes From

`notebooks\05_more_like_this.ipynb` uses these course sources:

| Phase 5 part | Course source |
|---|---|
| TF-IDF and document norms | Lecture 4 pages 13, 14, 17; Phase 3 functions copied unchanged |
| Cosine similarity between two documents | Lecture 4 page 9; Lecture 5 pages 5–6 |
| Score only documents that share a term | Lecture 5 pages 7 and 9 (candidate scoring from postings) |
| Ranked results table with `doc_id`, text and score | Week 3 VSM Lab, section 8 |
| Plot snippet = first 120 characters of the original plot | Weeks 1–2 Practical, Task 21; Phase 4 `get_plot_snippet()` |
| Colab form `#@param` and display | Phase 4 interface; decision D-07 |

Actual implementation approach:

1. The Phase 3 functions (`tf_weight`, `idf_weight`, `tfidf_weight`,
   `calculate_document_norms`, `vector_norm`, `cosine_similarity`) are copied into
   notebook 05. The logic is unchanged; `cosine_similarity` has a comment-only addition
   ("Used in the tests.").
2. `doc_norms` is built only once with `calculate_document_norms`.
3. The Phase 4 snippet helpers (`build_plot_texts`, `get_plot_snippet`) are copied
   with no change.
4. `more_like_this(doc_id, index, doc_info_table, doc_norms_table, top_k=5)` makes one
   pass over the index to find the source terms. It adds each shared term to
   `dot_products` from the postings. No full document vectors are built or stored.
5. Zero-IDF terms and zero-norm documents are skipped. The source movie is excluded.
6. Ranking: score descending, then `doc_id` ascending for ties. The result table has
   columns `doc_id`, `title`, `snippet`, `score`.
7. The interface is a Google Colab form (`#@param`) for `source_doc_id = 2209` and
   `top_k = 5`. The display shows `doc_id`, Movie Title, Plot Snippet and Cosine
   Similarity Score. The score is rounded to 6 decimals for display only.
8. Unknown `doc_id`: message "Movie not found.". No results: message
   "No similar movies found." These two branches were inspected only, not executed.

No course material shows document-to-document cosine code. The loop over postings is our
own simple bridge, as in Phase 3. The design follows D-11 and D-17. No new library is used.

Execution status:

- The notebook was executed locally with Jupyter nbconvert (earlier run): 15 of 15 tests PASS.
- A later audit inspected the tests and did not rerun them.
- Cleanup removed the saved `NameError` output from cell 13 and set `execution_count` to
  null. No code was changed. New MD5: `5aca723055ffedb947c426d67f9f92e9`.
- **Google Colab execution has not been run yet. It is still pending.**

---

## 11. Where Phase 6 Code Comes From

`notebooks\06_spelling_correction.ipynb` uses these course sources:

| Phase 6 part | Course source |
|---|---|
| Edit distance = minimum insertions, deletions and substitutions | Lecture 2, page 12 |
| Levenshtein example: "kitten" → "sitting" = 3 | Lecture 2, page 14 |
| Dynamic programming function `levenshtein_distance(s1, s2)` | Lecture 2, page 15 |
| Spelling correction for titles with edit distance | Official project document, Topic 5; decision D-12 |
| Search and snippet functions | Phase 1/3/4 functions copied into notebook 06 with no logic change |

Actual implementation approach:

1. `build_title_list(doc_info_table)` reads `doc_info` and builds 2,438 unique normalized
   titles. It keeps the smallest `doc_id` when a normalized title repeats. It does not
   change `doc_info`.
2. `levenshtein_distance(s1, s2)` follows the Lecture 2, page 15 matrix method exactly:
   first row and column are `0, 1, 2, ...`; each cell is the minimum of deletion,
   insertion and substitution; every edit costs 1; no transposition; final cell returned.
   Plain Python lists and loops only.
3. `correct_title(query_title, title_list, max_distance=2)` handles blank input, compares
   with `strip().lower()`, preserves punctuation, accepts distances up to 2, and breaks
   ties with the smallest `doc_id`. If no title is within the threshold, it returns the
   original query unchanged.
4. The corrected title is passed to the existing Phase 4 `run_search()` function without
   changing its source code, formulas, ranking or result columns. `doc_norms` is built
   once. Phase 1/3/4 search functions are copied with no logic change.
5. Limitation: the inverted index contains plot terms, not title metadata (D-05).
   The corrected title is searched as plot terms.

No spelling-correction library is used. No new library is used.

Execution status:

- The notebook was executed locally with Jupyter nbconvert on a temporary copy:
  exit code 0, **18 of 18 tests PASS**. All 18 tests were executed.
- The local setup printed the usual `pip` not recognized warning; execution succeeded.
- **Google Colab validation has not been performed yet. It is still pending.**
- New MD5: `9f79de53bbfc857ce790f76ea0e9c5a6`.

---

## 12. Where Phase 7 Code Comes From

`notebooks/07_evaluation.ipynb` uses these course sources:

| Phase 7 part | Course source |
|---|---|
| Evaluation framework: queries, relevance judgments, pool | Lecture 5; Week 5 lab |
| Precision@10, Recall, AP, MAP | Lecture 5; Week 5 lab |
| TF-IDF and cosine ranking | Phase 3 functions copied with no change; Lecture 4 |
| Boolean filter and cosine ranking | Phase 3 Boolean functions; Lecture 4 and 5 |

Actual implementation approach:

1. The notebook loads the index, `doc_info`, 10 queries, 148 judgments and 199
   result rows.
2. TF-IDF ranks with the natural-language query using the Phase 3 functions.
3. Boolean + Cosine Ranking uses the Boolean query as a filter and the natural-language
   query for cosine scores. Ranking is score descending, then ascending `doc_id`.
4. The notebook checks that recalculated rankings match the existing order in
   `results.csv` before it writes the genuine cosine scores.
5. It computes P@10, Recall and AP per query, then mean P@10, mean Recall and MAP.
6. `qrels.csv` and `test_queries.csv` are not changed.

Execution status:

- Notebook 07 executed with 8 of 8 code cells and no errors. Saved output:
  `All summary checks pass: True`.
- Independent verification: 199 numeric scores, 0 ranking mismatches, max absolute
  score difference `9.71445146547012e-17`, all per-query and summary metrics match.
- Final result: TF-IDF P@10 0.5200, Recall 0.5773, MAP 0.4373; Boolean + Cosine
  Ranking P@10 0.7800, Recall 0.8768, MAP 0.7733.
- MD5 of notebook 07: `c39f1773a811153b546fd77fe9c3f3cd`.
- Notebooks 01–06 are unchanged.
