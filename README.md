# Movie Plot Finder

DSC3101 – Information Retrieval & Web Search, Topic 5.

Movie Plot Finder is a search system for movie plots. It reads a natural-language
description of a plot and returns the most similar movies. It also supports Boolean
search, "More like this" for a selected movie, spelling correction for titles, and
evaluation with Precision@10, Recall and MAP. A browser web app in `web_app/`
provides these features with a Node.js backend that uses the same project data.

## Main features

- Text preprocessing: lowercase, tokenization, stop-word removal and Porter stemming.
- Inverted index built with plain Python: dictionary, document frequency, sorted
  postings `[doc_id, tf]`. Saved as JSON and loaded again.
- TF-IDF ranking with cosine similarity. The code follows the Lecture 4 formulas.
- Boolean AND / OR search with strict query validation.
- Search interface in `04_search_interface.ipynb` (Colab form, top-10 results with
  `doc_id`, title, 120-character plot snippet and cosine score).
- "More like this" document-to-document cosine ranking in `05_more_like_this.ipynb`.
- Title spelling correction with dynamic-programming Levenshtein distance in
  `06_spelling_correction.ipynb`.
- Evaluation in `07_evaluation.ipynb`: 10 queries, 148 relevance judgments, P@10,
  Recall, AP and MAP for TF-IDF and Boolean + Cosine Ranking.
- Web app in `web_app/`: HTML, CSS and JavaScript front end with a Node.js backend.
  It gives Plot Search (Top 10), Boolean Search, More Like This and Spelling
  Correction (title correction and query word suggestions) in the browser.

## Dataset

- Source: Kaggle dataset **Wikipedia Movie Plots** by JustinR
  (`jrobischon/wiki_movie_plots`), file `wiki_movie_plots_deduped.csv`.
  URL: https://www.kaggle.com/datasets/jrobischon/wikipedia-movie-plots
- The full file contains 34,886 rows. It has columns `Release Year`, `Title`,
  `Origin/Ethnicity`, `Director`, `Cast`, `Genre`, `Wiki Page` and `Plot`.
- The copy used by this project is `archive/wiki_movie_plots_deduped.csv`
  (in the parent folder of `Movie_Plot_Finder_Project`). It is read only and never
  changed.
- Phase 1 selects 2,500 movies from this file and saves `data/movies_subset.csv` and
  `data/cleaned_movies.csv`.

### If the dataset is missing

1. Open https://www.kaggle.com/datasets/jrobischon/wikipedia-movie-plots and download
   `wiki_movie_plots_deduped.csv` (or use the Kaggle download command).
2. Place the file at `archive/wiki_movie_plots_deduped.csv` in the parent folder of
   this project, so the folder layout matches the table below.
3. For notebook 01 in Google Colab, upload the file to `/content/` (the notebook reads
   `/content/wiki_movie_plots_deduped.csv`).
4. Re-run notebook 01 to rebuild `data/movies_subset.csv` and
   `data/cleaned_movies.csv`. Then run notebooks 02–07 in order.

## Project folder structure

```
E:\IR\IR Project\
├── archive\
│   └── wiki_movie_plots_deduped.csv      original dataset (read only)
└── Movie_Plot_Finder_Project\
    ├── README.md                         this file
    ├── requirements.txt                  external Python packages
    ├── PROJECT_PROGRESS.md               phase progress and test results
    ├── PROJECT_DECISIONS.md              project decisions D-01 to D-17
    ├── COURSE_REFERENCE.md               course material and requirement mapping
    ├── FAILURE_ANALYSIS.md               evidence-based failure analysis
    ├── data\
    │   ├── movies_subset.csv             2,500 selected movies
    │   └── cleaned_movies.csv            2,500 movies with plot_processed
    ├── index_files\
    │   ├── inverted_index.json           inverted index
    │   └── doc_info.json                 title, year, genre, origin, length
    ├── evaluation\
    │   ├── test_queries.csv              10 queries
    │   ├── qrels.csv                     148 relevance judgments
    │   ├── results.csv                   199 ranked rows with cosine scores
    │   ├── per_query_metrics.csv         per-query P@10, Recall, AP
    │   ├── summary_metrics.csv           mean P@10, Recall, MAP
    │   └── README.txt                    evaluation notes
    ├── notebooks\
    │   ├── 01_data_preparation.ipynb
    │   ├── 02_inverted_index.ipynb
    │   ├── 03_tfidf_cosine.ipynb
    │   ├── 04_search_interface.ipynb
    │   ├── 05_more_like_this.ipynb
    │   ├── 06_spelling_correction.ipynb
    │   └── 07_evaluation.ipynb
    └── web_app\
        ├── package.json                  Node.js app metadata and start script
        ├── server.js                     HTTP server and JSON API routes
        ├── lib\
        │   ├── search_engine.js          search, Boolean, More Like This, spelling
        │   ├── porter.js                 NLTK-compatible Porter stemmer
        │   └── stopwords.js              198 NLTK English stop words
        └── public\
            ├── index.html                web page layout and tabs
            ├── styles.css                page styles
            └── app.js                    browser logic and API calls
```

## Installation

Python 3 is required. The core uses only the Python standard library, `pandas` and
`nltk`. NumPy and scikit-learn are not used in the core implementation.

```bash
cd "E:/IR/IR Project/Movie_Plot_Finder_Project"
pip install -r requirements.txt
```

NLTK stop words are downloaded by the notebooks with
`nltk.download('stopwords')`.

`google.colab.files` is imported by notebooks 01 and 02. It is part of Google Colab
and is not listed in `requirements.txt`.

## Web app

The web app uses HTML, CSS and JavaScript in the browser. The backend is Node.js
with only the built-in `http`, `fs` and `path` modules. It has no npm dependencies,
so `npm install` is not needed. It reads the existing files
`index_files/inverted_index.json`, `index_files/doc_info.json` and
`data/cleaned_movies.csv` at startup. It does not change these files.

Node.js version tested: `v24.21.0`.

```bash
cd "E:/IR/IR Project/Movie_Plot_Finder_Project/web_app"
node server.js
```

Open http://127.0.0.1:3000 in a browser. To use another port, set `PORT`:

```bash
PORT=4000 node server.js
```

The web app has four tabs:

- **Plot Search**: natural-language query, Top 10 results with title, year, genre,
  origin, 120-character plot snippet and cosine score. Unknown query words show
  vocabulary suggestions.
- **Boolean Search**: one term, `term1 AND term2`, or `term1 OR term2`. Results are
  sorted by `doc_id` ascending. Other syntax is rejected with a message.
- **More Like This**: choose a movie and get the Top 5 similar movies by TF-IDF
  cosine similarity.
- **Spelling Correction**: correct a movie title with Levenshtein distance up to 2,
  or get known index words close to unknown query words (distance up to 2).

The server also exposes JSON API routes: `/api/status`, `/api/movies`,
`/api/search?q=...`, `/api/boolean?q=...`, `/api/similar?doc_id=...&limit=5`,
`/api/spell/title?q=...` and `/api/spell/vocab?q=...`.

The web app does not use the Python notebooks or `requirements.txt`. Do not add Node
packages to `requirements.txt`.

## How to run the notebooks

Start Jupyter from the project root:

```bash
cd "E:/IR/IR Project/Movie_Plot_Finder_Project"
jupyter notebook
```

- Notebooks 03–07 use project-root-relative paths (`data/...`, `index_files/...`,
  `evaluation/...`). Run them with `Movie_Plot_Finder_Project` as the working
  directory.
- Notebooks 01 and 02 are written for Google Colab. They expect the original dataset
  at `/content/wiki_movie_plots_deduped.csv` and the cleaned file at
  `/content/cleaned_movies.csv`, and upload them with `files.upload()`. Upload the
  needed CSV in Colab, then run the notebook from the top.
- For a local `jupyter nbconvert` run, the working directory must be the project
  root. A default nbconvert run from `notebooks/` fails with
  `FileNotFoundError: 'index_files/inverted_index.json'` because the relative paths
  do not resolve.
- Run the notebooks in order: 01 → 02 → 03 → 04 → 05 → 06 → 07. Notebook 07 rewrites
  `evaluation/results.csv` with the genuine cosine scores. Notebooks 01–06 must not be
  changed after approval.

## How to use the evaluation

Open `notebooks/07_evaluation.ipynb` from the project root and run all cells. The
notebook:

1. Loads the index, `doc_info`, `test_queries.csv`, `qrels.csv` and `results.csv`.
2. Recomputes cosine rankings with the Phase 3 functions for both methods.
3. Checks that the rankings match the existing `results.csv` order.
4. Writes the genuine cosine scores into `evaluation/results.csv`.
5. Computes per-query and summary metrics and compares them with
   `per_query_metrics.csv` and `summary_metrics.csv`.

Do not edit `qrels.csv` or `test_queries.csv` when running the evaluation.

## Evaluation results

| Method | Mean P@10 | Mean Recall | MAP |
|---|---:|---:|---:|
| TF-IDF | 0.5200 | 0.5773 | 0.4373 |
| Boolean + Cosine Ranking | 0.7800 | 0.8768 | 0.7733 |

- 10 queries, 148 judgments (90 relevant, 58 non-relevant), 199 ranked rows.
- Recall is relative to the judged pool for each query, not all 2,500 movies.
- Q5 Boolean + Cosine Ranking returns 9 results; P@10 still divides by 10.
- See `FAILURE_ANALYSIS.md` for the query-level weak results.

## Technologies and libraries actually used

- Python 3 standard library: `json`, `math`, `re`, `collections` (`defaultdict`).
- `pandas` for CSV reading and DataFrame tables.
- `nltk` for English stop words and `PorterStemmer`.
- `google.colab` in notebooks 01 and 02 only (Colab environment).
- Node.js built-in modules `http`, `fs` and `path` for the web app backend
  (Node.js `v24.21.0`; no npm dependencies).
- Plain HTML, CSS and JavaScript for the web app front end.
- No NumPy, scikit-learn, Streamlit or Flask in the core implementation.
