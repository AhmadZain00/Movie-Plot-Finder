# Failure Analysis

Evidence source: `evaluation/results.csv`, `evaluation/qrels.csv`,
`evaluation/per_query_metrics.csv` and `evaluation/summary_metrics.csv`.
No query or example below is invented.

## Overall result

| Method | Mean P@10 | Mean Recall | MAP |
|---|---:|---:|---:|
| TF-IDF | 0.5200 | 0.5773 | 0.4373 |
| Boolean + Cosine Ranking | 0.7800 | 0.8768 | 0.7733 |

Boolean + Cosine Ranking scores higher on all three measures. The Boolean filter
removes movies that do not contain the required terms before cosine ranking.

## Weak TF-IDF queries

### Q3: "a prisoner escapes from prison" (`prison AND escape`)

- TF-IDF: P@10 = 0.20, Recall = 0.2857, AP = 0.0694. It retrieves 2 of 7 relevant
  movies, at ranks 5 and 7.
- Boolean + Cosine Ranking: P@10 = 0.70, Recall = 1.00, AP = 0.7870.
- Relevant pool movies missed by TF-IDF: `309` *Convict 13*, `689` *The Godless
  Girl*, `2137` *Bad Guy*, `2241` *San Quentin*, `2397` *Prison Break*.
- Observation: the long free-text query gives weight to general words. Boolean
  matching on the two key terms finds all 7 relevant movies.

### Q6: "a kidnapping leads to a rescue" (`kidnap AND rescue`)

- TF-IDF: P@10 = 0.30, Recall = 0.30, AP = 0.1208. It retrieves 3 of 10 relevant
  movies, at ranks 3, 4 and 8.
- Boolean + Cosine Ranking: P@10 = 1.00, Recall = 1.00, AP = 1.0000.
- Relevant pool movies missed by TF-IDF: `285` *The Roaring Road*, `362` *The
  Adventures of Tarzan*, `970` *Oh Sailor Behave*, `1259` *Chandu the Magician*,
  `1404` *Three on a Match*, `1719` *Miss Fane's Baby Is Stolen*, `2336`
  *Everybody's Doing It*.
- Observation: this is the largest gap between the methods. The Boolean query
  requires both key terms, while TF-IDF can rank movies with only one strong term.

### Q10: "a spy goes on a secret mission" (`spy AND secret`)

- TF-IDF: P@10 = 0.40, Recall = 0.40, AP = 0.2540. It retrieves 4 of 10 relevant
  movies, at ranks 1, 3, 7 and 9.
- Boolean + Cosine Ranking: P@10 = 0.70, Recall = 0.70, AP = 0.5782.
- Relevant pool movies missed by TF-IDF: `708` *The Mysterious Lady*, `1145` *Mata
  Hari*, `1428` *After Tonight*, `1942` *Rendezvous*, `2011` *Crack-Up*, `2058`
  *Love on the Run*.
- Observation: plot wording varies. Some relevant spy movies do not use the exact
  query words with a high TF-IDF weight.

### Q8: "a king or queen faces a political crisis" (`king OR queen`)

- TF-IDF: P@10 = 0.40, Recall = 0.6667, AP = 0.5139. It misses two relevant movies:
  `1342` *My Pal, the King* and `1560` *Queen Christina*.
- Boolean + Cosine Ranking: P@10 = 0.60, Recall = 1.00, AP = 0.7287.
- Observation: the OR filter includes movies with either term. TF-IDF ranks by the
  full natural-language query, so some relevant royal movies fall below the top 10.

## Weak Boolean query

### Q5: "a house appears to be haunted" (`ghost AND house`)

- Boolean + Cosine Ranking returns only 9 results. Both methods retrieve 6 of 10
  relevant movies, and both have P@10 = 0.60.
- TF-IDF: AP = 0.6000, hits at ranks 1–6. Boolean + Cosine Ranking: AP = 0.5240,
  hits at ranks 1, 2, 4, 5, 6 and 7.
- Observation: the Boolean filter is stricter and leaves a shorter list. The
  relevant movies that are found appear at lower ranks, so AP is lower even though
  P@10 is the same. P@10 keeps denominator 10 when only 9 results are returned.

## Other limitations

- Recall is relative to the judged pool for each query, not all 2,500 movies. A
  movie not in the pool is not counted as missed.
- The Boolean query is fixed per query and uses only one AND or OR operator. It does
  not cover every possible wording of the information need.
- Spelling correction applies to movie titles, but the index stores plot terms, not
  title metadata.
- The evaluation has 10 queries and 148 judgments. Small changes in one query can
  change the mean values.
