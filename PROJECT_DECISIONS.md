# PROJECT_DECISIONS.md

**Course:** DSC3101 – Information Retrieval & Web Search
**Project:** Topic 5 – Movie Plot Finder
**Last updated:** 2026-12-19 (Phase 7 complete)

Only decisions that must stay the same across phases are recorded here.
Each decision has an ID so the report and the code comments can refer to it.

Status values: **APPROVED** (team agrees), **PROPOSED** (needs team answer),
**OPEN** (blocked by missing material).

---

## 1. Project Structure

**D-01 – Folder layout: APPROVED**

```
E:\IR\IR Project\
├── (original course files — never changed)
├── archive\wiki_movie_plots_deduped.csv   (original dataset — never changed)
└── Movie_Plot_Finder_Project\
    ├── README.md
    ├── requirements.txt
    ├── FAILURE_ANALYSIS.md
    ├── PROJECT_PROGRESS.md
    ├── COURSE_REFERENCE.md
    ├── PROJECT_DECISIONS.md
    ├── notebooks\        Colab notebooks, one per phase
    ├── data\             movies_subset.csv, cleaned_movies.csv
    ├── index_files\      saved index and doc info
    └── evaluation\       test_queries.csv, qrels.csv, results, metrics
```

Reason: Colab runs the notebooks, and each notebook copies the functions it needs
(the Phase 3 functions are copied with no logic change). There is no shared module
and no `search_engine/` folder. This matches the course habit of one function per
step. No class, no package, no `src/` nesting.

Files are created only when a phase needs them. Empty folders are not created now.

---

## 2. Coding Conventions

**D-02 – Style: APPROVED**
- Plain functions with snake_case names, as in the labs: `process_text`, `build_index`,
  `search`, `boolean_query`, `more_like_this`, `correct_title`, `evaluate`.
- Data structures: `dict`, `list`, `set`. No classes and no custom objects.
- Short comments in simple English above each block.
- Notebooks: Markdown task cell, then a code cell starting with `#@title Solution — ...`.
- `print()` for console output, `pandas` for tables.
- Query text always goes through the same `process_text()` as the documents
  (pattern from Weeks 1–2, `search_term`).

**D-03 – Corrections and changes: APPROVED**
- Do not rename or move original course files.
- Do not rewrite a finished phase. Add a new cell or function, or edit with a note in
  the change log.
- Every phase updates all three documents.

---

## 3. Libraries

**D-04 – Approved library list: APPROVED**

| Library | Use | Justification |
|---------|-----|---------------|
| `re` | tokenization | Used in Weeks 1–2 lab |
| `math` | `log`, `sqrt` | Used in Week 3 lab |
| `pandas` | read/save CSV, tables | Used in all labs |
| `nltk` (`stopwords`, `PorterStemmer`) | stop words, stemming | Used in Weeks 1–2 lab |
| `collections` (`defaultdict`) | index building | Used in Lecture 3 example |
| `json` | save and reload the index | Standard library. No course example; see D-06 |
| `ipywidgets` (optional) | simple search box | Only if the team picks a widget UI (D-07) |

Not allowed for the core: `sklearn.feature_extraction.text.TfidfVectorizer`,
`sklearn.metrics.pairwise.cosine_similarity`, Whoosh, PyLucene, or any ready-made
index or ranking library. The project document requires our own code.

scikit-learn may be used **only** for a comparison in the report, never in place of
our TF-IDF, index or cosine functions.

---

## 4. Data Decisions

**D-05 – Document definition and subset: APPROVED**
- One row of the CSV = one document.
- Document ID = the row index in the subset file (0 … N-1), stored in a `doc_id` column.
  Simple integer IDs sort fast and are easy to explain.
- Indexed text = the `Plot` column only. The title is kept as metadata for display and
  for title spelling correction. Reason: the queries are plot descriptions
  ("robot falls in love"), so the plot must dominate the score. A title boost is a
  possible later small extension, not part of Phase 1.
- Subset: take rows with a non-empty `Plot` of at least 100 characters, then keep the
  first 2,500 rows (target ≥ 2,000 after cleaning). Drop exact duplicate (title, plot)
  pairs, keep the first. Keep films of all origins; do not filter by country.
- **Duplicate titles are kept.** Different films can share a title, so a repeated title
  is not a duplicate. Only a row with the same title **and** the same plot text is removed.
  Phase 1 result: 116 rows in the subset share a title with another row, and all 116 stay.
- Phase 1 result: 34,886 rows → 34,456 rows with a plot of 100 characters or more →
  528 exact copies removed → 33,928 valid rows → first 2,500 kept → 2,500 processed
  documents, 0 empty, vocabulary 18,482 terms.
- Save the subset once to `data/movies_subset.csv` with columns
  `doc_id, title, year, genre, origin, plot`. The original CSV is never modified.
- The selected dataset has 2,500 movies. The existing dataset and the Phase 1
  preprocessing process are not changed.
- Phase 8 adds a download script or clear download instructions (Kaggle link, file name
  `wiki_movie_plots_deduped.csv`, and the steps to rebuild the subset). The project
  document asks for a data file or a download script. The README also gets the note.

**D-06 – Index persistence format: APPROVED (team decision, Phase 1)**
Use `json`, not `pickle`. This format is fixed for Phase 2.
- `index_files/inverted_index.json`: `{"term": {"df": int, "postings": [[doc_id, tf], ...]}}`
  with postings sorted by `doc_id`.
- `index_files/doc_info.json`: doc length, title, year, genre, origin, and the file path
  for each `doc_id`.
Reason: JSON is readable, so the team can show the index during the demo, and
`json.dump` / `json.load` are standard Python. There is no index-saving example in the
course; the closest pattern is `json.dump` in the crawling lab.
Format must not change after Phase 2 without a version note.

**D-07 – Search interface: APPROVED (team decision, Phase 1)**
Phase 4 uses a simple Colab-friendly interface. No Streamlit and no Flask.
A Colab form (`#@param`) or a plain input cell, with DataFrame results:
- a query box for the user query;
- a `search(query, top_k=10)` function that returns the top 10 ranked results;
- the result table shows the movie title, a relevant plot snippet, and the cosine
  similarity score for each result;
- empty query handling: an empty or blank query returns no results and a short message;
- no-results handling: a query with no match shows a clear message, not an error;
- if the team wants buttons, use `ipywidgets` (built into Colab), not Streamlit.
Reason: Streamlit and Flask are not taught, and a web app would add a framework the team
must explain in the demo. The project document accepts a working interface; a widget or
form in Colab is one. A Streamlit demo is a possible later extra, not a requirement of
the plan.

**Phase 4 note (implemented):** `notebooks\04_search_interface.ipynb` implements D-07.
- Query input uses a Google Colab form (`#@param`). `query_input` is a string with
default `""`. `top_k = 10`.
- `run_search()` calls the exact Phase 3 `search()` function. The original cosine
scores and order are kept. The score is rounded to 6 decimals for display only.
- Snippet rule: the first 120 characters of the original `plot` text from
`data/cleaned_movies.csv`, matched by `doc_id` (Weeks 1–2, Task 21).
- Results table columns: `doc_id`, Movie Title, Plot Snippet, Cosine Similarity Score.
- Empty or whitespace-only query: message "Please enter a search query." and no search call.
- No matching results: message "No matching movies found."
- The Phase 3 functions are copied into the notebook with no change.
- Validation: the notebook ran locally with Jupyter nbconvert (exit code 0), and
15 of 15 tests PASS. Google Colab execution is still pending.

---

## 5. Algorithm Decisions

**D-08 – TF-IDF formula: APPROVED**
Follow Lecture 4 exactly:
- `tf(t,d) = count of t in d` (raw count), `tf_weight = 1 + log10(tf)` (log form)
- `idf(t) = log10(N / df(t))`
- `w(t,d) = tf_weight × idf(t)`
- Query vector uses the same weights, with query term count.
Reason: the lecture gives this formula and a worked example, so our numbers can be
checked by hand in the report. Do not use scikit-learn defaults (smoothing, L2 rows).
Cosine divides by both vector lengths, so a separate normalization step is optional;
keep cosine as `dot / (|q| × |d|)` from Lecture 5.

Note: if a term is in every document, `idf = 0` and the term has weight 0
(Lecture 4 checkpoint). This is expected, not a bug.

**Phase 3 note:** `notebooks\03_tfidf_cosine.ipynb` follows these Lecture 4 `log10`
formulas exactly: `tf_weight = 1 + math.log10(tf)`, `idf = math.log10(N / df)`,
`weight = tf_weight * idf`. It does not use the normalized TF or natural-log variant
from the Week 3 VSM lab.

**D-09 – Index content: APPROVED**
- Stemming (`PorterStemmer`), not lemmatization, because the lab pipeline ends with stemming.
- Remove NLTK English stop words, lowercase, keep alphanumeric tokens only.
- Store `tf` (raw count) in each posting and `df` in the dictionary.
- Postings sorted by `doc_id` (Lecture 3).
- A query term is stemmed before lookup; a term not in the dictionary returns an empty list.

**Phase 3 note:** query preprocessing calls the exact Phase 1 `process_text()` function.
The Phase 2 index and `doc_id` values are used without change. Only document norms are
stored in memory. Full document vectors are not constructed.

**D-10 – Boolean queries: APPROVED**
Start from the lab pattern: `search_term()` returns a set of doc ids, then
`&` for AND and `|` for OR, with a simple parser that supports one operator at a time
(`x AND y`, `x OR y`). That is enough for the requirement.
Boolean results are not ranked. For evaluation, keep Boolean and TF-IDF results separate,
or rank Boolean matches by TF-IDF score (the Week 5 slide warns that AP/MAP need an order).

**Phase 3 note:** Boolean AND uses set intersection and Boolean OR uses set union.
Results are sorted `doc_id` values and are not ranked. `search_term()` and
`boolean_search()` use strict validation: each operand must contain exactly one term.
Only one term, `term1 AND term2`, or `term1 OR term2` is accepted. Parentheses, NOT,
mixed or repeated operators and other unsupported forms return an empty list.

**D-11 – "More like this": APPROVED**
This decision is aligned with D-17. No full document vectors are built or stored.
- Reuse the approved Lecture 4 TF-IDF formulas from D-08.
- Use the existing Phase 2 inverted index and the stored Phase 3 document norms.
- Calculate document-to-document cosine similarity using postings and shared terms
  when needed. Score only documents that share a term with the chosen document.
- Do not construct or store full document vectors.
- Preserve all Phase 3 implementation restrictions (D-17).

`more_like_this(doc_id, top_k=5)` scores the chosen document against the other
documents and returns the best ones, without the document itself. No new maths,
no new library.

**D-12 – Spelling correction: APPROVED (Phase 6 only)**
Lecture 2 teaches spelling correction with edit distance, but the material has no code.
The team approved our own simple dynamic-programming Levenshtein function
(`edit_distance(a, b)`). In Phase 6 we first review the Lecture 2 slides again, then
compare the query title with all titles in a title list, and return the closest title
when its distance is small (for example ≤ 2).
This is the taught algorithm, not an outside technique. Do not add a spell-checker library.
Do not write this code before Phase 6.

**D-13 – Evaluation protocol: APPROVED (implemented in Phase 7)**
- At least 10 queries, written by the team from plot ideas, for example
  "robot falls in love", "heist in a casino".
- Relevance judged by the team from titles and plots. A film is relevant when its plot
  matches the need, not when it only shares one word.
- Build the judgment pool from the top 10 of the TF-IDF run **and** the top 10 of the
  Boolean run, to reduce missed relevant films.
- Save `evaluation/test_queries.csv` (`qid, query`) and `evaluation/qrels.csv`
  (`qid, doc_id, relevant`).
- Compute P@10, Recall, AP, MAP with our own functions, using the Lecture 5 and Week 5
  definitions.
- Report the numbers in a table and add a short failure analysis.

**Phase 7 note:** the protocol was implemented in `notebooks/07_evaluation.ipynb`.
The 10 queries and 148 judgments are in `evaluation/test_queries.csv` and
`evaluation/qrels.csv`. Metrics are in `evaluation/per_query_metrics.csv` and
`evaluation/summary_metrics.csv`. The failure analysis is in `FAILURE_ANALYSIS.md`.

**D-14 – Bonus K-Means: OPEN (bonus only)**
Not taught in DSC3101. The only mention is a task list in another course.
Do not implement now. If a clustering lecture appears, check it first, then decide.
Core requirements always come first.

**D-15 – Rules from the Phase 0 review: APPROVED**
- The official project document is `DSC3101-Course-Project (1).docx`. Earlier text said
  `DSC4101`. That was a mistake and it is corrected in `COURSE_REFERENCE.md`.
- Do not remove a film only because its title repeats. See D-05.
- Phase 1 must show at least 2,000 valid movies after filtering and copy removal.
- Original course files and the original dataset stay unchanged.
- No extra technique or library goes in without asking the team first.

**D-16 – Phase 2 index details: APPROVED**
These are the small choices inside the approved D-06 and D-09 format:

- The index is a plain `dict`, so the saved JSON has the exact D-06 shape.
  `defaultdict` is used only in the learning cell (Task 4), as in the lab.
- One posting is `[doc_id, tf]`. `tf` is the raw count of the term in that document.
  `df` is the number of postings, that is, the number of documents with the term.
- Documents are read in `doc_id` order, so postings are built already sorted.
  No second sort step is needed, and test 3 checks this.
- `doc_info.json` keys are strings (`"0"` … `"2499"`) because JSON keys are text.
  Fields: `title`, `year`, `genre`, `origin`, `length`. `length` = number of indexed terms.
  A lookup converts the posting `doc_id` with `str(doc_id)`.
- One pass over the documents, no BSBI or SPIMI, because the collection fits in memory.
- No positions and no compression. Phrase search and smaller files are not needed now.
- The manual test term is `detect` (`df` = 125), because it is frequent enough to test
  and short enough to read by eye.
- Result: 18,482 terms, 258,228 postings, `inverted_index.json` 3.4 MB,
  `doc_info.json` 0.28 MB.

**D-17 – Phase 3 implementation decisions: APPROVED**

1. Store only document norms in memory.
2. Do not construct full document vectors.
3. Score ranked-search candidates using query-term postings.
4. Use `sorted()` for ranking.
5. Ranking order: descending cosine score, ascending `doc_id` for ties.
6. Boolean AND uses set intersection.
7. Boolean OR uses set union.
8. Boolean results are sorted by `doc_id` and are not ranked.
9. Use the exact Phase 1 `process_text()` for query preprocessing.
10. Repeated query terms follow the existing D-08 weighting decision.
11. Reject unsupported Boolean query structures.
12. Each Boolean operand must contain exactly one term.
13. Unsupported queries return an empty list.
14. Use direct string paths; no `os` import.
15. No NumPy or scikit-learn in the core implementation.

**Alignment note:** D-11 ("More like this", Phase 5) uses the same rules: the existing
inverted index, the stored document norms, and document-to-document cosine through
postings and shared terms. No full document vectors are built or stored. D-11 and D-17
no longer contradict each other.

**Phase 6 implementation note (2026-12-18):**
- New notebook: `notebooks\06_spelling_correction.ipynb` (23 cells: 12 Markdown, 11 code).
- New functions: `build_title_list(doc_info_table)`,
  `levenshtein_distance(s1, s2)`, `correct_title(query_title, title_list, max_distance=2)`.
- Algorithm: dynamic-programming Levenshtein distance from Lecture 2, page 15. It uses
  insertion, deletion and substitution, each with cost 1, and no transposition. The slide
  name `levenshtein_distance(s1, s2)` is used. D-12 text mentions the planned name
  `edit_distance(a, b)`; the logic is the approved dynamic-programming Levenshtein.
- Correction source: unique normalized titles from `doc_info` (2,438 titles). Repeated
  titles keep the smallest `doc_id`.
- Approved threshold: maximum accepted distance 2.
- Approved tie-breaking: smallest `doc_id`.
- Approved case handling: compare with `strip().lower()`. Punctuation is preserved.
  No extra normalization is added.
- If no candidate is within the threshold, the original query is returned unchanged.
  Blank input is handled without an error.
- The corrected title is passed to the existing Phase 4 `run_search()` function. Its
  source code, formulas, ranking and result columns are not changed. Phase 1/3/4 search
  functions are copied with no logic change.
- Limitation: the index contains plot terms, not title metadata. The corrected title is
  searched as plot terms.
- Local result: all 18 tests ran in a local Jupyter nbconvert run on a temporary copy:
  exit code 0, 18 of 18 PASS. The local setup printed the usual `pip` not recognized
  warning, but execution succeeded.
- Google Colab validation has NOT been performed. It is pending.
- New MD5: `9f79de53bbfc857ce790f76ea0e9c5a6`.
- D-01 to D-17 are not changed. D-14 (K-Means bonus) remains OPEN and optional.
- Historical note: Phase 7 (Evaluation) had not started when Phase 6 was completed.

**Phase 7 implementation note (2026-12-19):**
- New notebook: `notebooks/07_evaluation.ipynb` (17 cells, 8 code cells). It was
  executed with no errors and saved output `All summary checks pass: True`.
- Evaluation files: `evaluation/test_queries.csv` (10 queries),
  `evaluation/qrels.csv` (148 judgments, schema `qid, doc_id, relevant`),
  `evaluation/results.csv` (199 rows with genuine cosine scores).
- `qrels.csv` and `test_queries.csv` were not modified. MD5 values:
  `b1e7feb6a6903cc6b8838615b34fe551` and `d4045c4857fa0406294a7f10664d1c59`.
- `results.csv` MD5: `a3afac798648470f25704cdc5fb84f97`. It keeps all identifiers and
  rankings; only genuine cosine scores were added. Notebook 07 checks ranking equal
  equality before writing scores.
- Scoring: TF-IDF uses the natural-language query. Boolean + Cosine Ranking uses the
  Boolean query as a filter and the natural-language query for cosine scores.
- Ranking: score descending, then ascending `doc_id`. Q5 Boolean has 9 results;
  P@10 keeps denominator 10.
- Verified summary metrics: TF-IDF P@10 = 0.5200, Recall = 0.5773, MAP = 0.4373;
  Boolean + Cosine Ranking P@10 = 0.7800, Recall = 0.8768, MAP = 0.7733.
- Notebook 07 MD5: `c39f1773a811153b546fd77fe9c3f3cd`. Notebooks 01–06 are unchanged.
- Bonus K-Means remains out of scope and OPEN.

**Phase 5 implementation note (2026-12-18):**
- New notebook: `notebooks\05_more_like_this.ipynb` (17 cells).
- New function: `more_like_this(doc_id, index, doc_info_table, doc_norms_table, top_k=5)`.
- The Phase 3 TF-IDF, norm and cosine functions are copied from Phase 3 with no logic
  change. `cosine_similarity` has a comment-only addition ("Used in the tests.").
- The Phase 4 snippet helpers `build_plot_texts` and `get_plot_snippet` are copied with
  no change.
- Document-to-document cosine uses the existing inverted index postings and the stored
  `doc_norms`. No full document vectors are built or stored.
- The source movie is excluded. Ranking: score descending, then `doc_id` ascending.
- Results table columns: `doc_id`, `title`, `snippet`, `score`.
- Interface: Colab form for `source_doc_id = 2209` and `top_k = 5`. Messages: "Movie not
  found." and "No similar movies found." The two error branches were inspected only;
  they were not executed.
- Local result: 15 of 15 tests PASS in an earlier local Jupyter nbconvert run. A later
  audit inspected the tests and did not rerun them.
- Cleanup: the saved `NameError` output in cell 13 was removed and its `execution_count`
  was set to null. All 17 cell sources are unchanged. New MD5:
  `5aca723055ffedb947c426d67f9f92e9`.
- Google Colab execution is still pending.
- D-08, D-11, D-17 and the Phase 3 formulas are not changed.
- Historical note: Phase 6 (spelling correction) had not started when Phase 5 was completed.

**Phase 4 implementation note (2026-12-17):**
- New notebook: `notebooks\04_search_interface.ipynb`.
- New functions: `build_plot_texts(cleaned_table)`, `get_plot_snippet(doc_id, plot_texts, max_chars=120)`,
  `run_search(query, index, doc_info_table, doc_norms_table, plot_texts, top_k=10)`.
- All Phase 3 functions used by the interface are copied with no change.
- Document norms are built only once per session.
- D-08 and D-17 (TF-IDF formulas and Phase 3 implementation) are not changed.
- The 120-character snippet rule and the Colab `#@param` interface are recorded in the
  Phase 4 note under D-07.
- Phase 4 result: 15 of 15 tests PASS in a local Jupyter nbconvert run.
  Google Colab execution is still pending.
- Historical note: Phase 5 ("More like this") had not started when Phase 4 was completed.

**Documentation alignment note (2026-12-17):**
- Evaluation is Phase 7 in all three project documents.
- Spelling correction stays in Phase 6 (D-12).
- Phase 4 requirements are listed in D-07.
- Phase 5 follows D-11 and D-17.
- Phase 8 deliverables: final report of 6–8 pages, architecture diagram, explanation of
  implementation choices and results, `README.md`, `requirements.txt`, dataset download
  script or clear instructions, test queries and relevance judgments, seven-minute live
  demo, and every team member can explain the code.
- D-01 to D-17 keep their original technical content.
- Phase 4 implementation details are recorded under D-07 and in the Phase 4 note above.


---

## 6. Decisions That Must Not Change Later

1. Document ID = row index of the subset file. All saved files use it.
2. The index file format in D-06 and the field names in it.
3. `process_text()` is the only text pipeline. Every phase calls it.
4. Own TF-IDF and cosine code. No library replacement.
5. One notebook per phase, named `01_...`, `02_...`, in `notebooks\`.
6. Original course files and the original dataset stay untouched.
7. Duplicate titles are data, not errors. Only exact title + plot copies are removed.
8. `data\movies_subset.csv` and `data\cleaned_movies.csv` are the only Phase 1 inputs
   for later phases. Later phases do not read the original CSV again.
9. Only document norms are stored in memory. Full document vectors are not constructed.
10. Each Boolean operand contains exactly one term. Unsupported Boolean forms return
    an empty list.

---

## 7. Approved Phase 7 Queries Q8–Q10 (2026-12-18)

The user explicitly approved the following Phase 7 queries on 2026-12-18.
The natural-language and Boolean queries are recorded exactly as approved.
Q8 uses `OR`, not `AND`.
No earlier or conflicting Q8 wording is used.

| QID | Natural-language query | Boolean query |
|---|---|---|
| Q8 | a king or queen faces a political crisis | king OR queen |
| Q9 | cowboys work on a ranch | cowboy AND ranch |
| Q10 | a spy goes on a secret mission | spy AND secret |

Confirmation:
- Q8 uses `king OR queen`.
- Q9 uses `cowboy AND ranch`.
- Q10 uses `spy AND secret`.
- Q1–Q7 are not changed.
- `evaluation/qrels.csv` is not changed.
- No relevance judgment is recorded in this section.
- No metric is calculated in this section.
- Historical note: at the time of this section, `evaluation/test_queries.csv` did
  not exist yet because the exact Q1–Q10 wording was still being approved.
- Current status (2026-12-19): `evaluation/test_queries.csv` exists and contains all
  10 queries with columns `qid, query, boolean_query`. `qrels.csv` is unchanged.
