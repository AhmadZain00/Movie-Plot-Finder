Movie Plot Finder – Phase 7 Evaluation Outputs

Phase 7 is complete. Notebook 07 and all evaluation files were independently checked.

Files:
- test_queries.csv: the 10 approved queries (qid, query, boolean_query).
- qrels.csv: 148 binary relevance judgments (qid, doc_id, relevant).
- results.csv: 199 ranked rows for TF-IDF and Boolean + Cosine Ranking
  (qid, method, rank, doc_id, score). All score values are genuine cosine scores at
  full float precision, written by Notebook 07.
- per_query_metrics.csv: P@10, Recall, and AP for each query and method.
- summary_metrics.csv: mean P@10, mean Recall, and MAP by method.

Summary metrics:
- TF-IDF: P@10 = 0.5200, Recall = 0.5773, MAP = 0.4373.
- Boolean + Cosine Ranking: P@10 = 0.7800, Recall = 0.8768, MAP = 0.7733.

Validation:
- 10 queries.
- 148 judged query-document pairs (90 relevant, 58 non-relevant).
- 144 unique documents.
- All qid/doc_id pairs in the extracted pool have exactly one binary judgment.
- Q5 Boolean + Cosine Ranking returns 9 results; P@10 keeps denominator 10.
- Both methods use the natural-language query for cosine scores. Boolean queries act
  only as a filter for the Boolean + Cosine Ranking method.
- Rankings: score descending, then doc_id ascending for ties.
- qrels.csv and test_queries.csv were not changed in Phase 7.

Metric definitions:
- P@10 = relevant retrieved in first 10 / 10.
- Recall = relevant retrieved / all relevant documents in that query's judged pool.
- AP = sum of precision at each relevant retrieved rank / all relevant documents in
  that query's judged pool.
- MAP = mean AP across the 10 queries for a method.

Important limitations:
- Recall is pool-relative, not recall over all 2,500 movies.
- The relevance judgments cover the extracted pool only.
- See ../FAILURE_ANALYSIS.md for the query-level failure analysis.
