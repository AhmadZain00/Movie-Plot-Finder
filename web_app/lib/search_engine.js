// Movie Plot Finder backend logic.
// This file reuses the Phase 2 index, the Phase 1 text pipeline,
// the Phase 3 TF-IDF/cosine ranking, the Phase 5 More Like This method
// and the Phase 6 edit-distance title correction.

"use strict";

const fs = require("fs");
const path = require("path");
const stopwords = require("./stopwords");
const porter = require("./porter");

const RESULT_LIMIT = 10;

function tfWeight(tf) {
  return 1 + Math.log10(tf);
}

function idfWeight(df, totalDocs) {
  return Math.log10(totalDocs / df);
}

function tfidfWeight(tf, df, totalDocs) {
  if (tf <= 0 || df <= 0 || totalDocs <= 0) {
    return 0.0;
  }
  return tfWeight(tf) * idfWeight(df, totalDocs);
}

// Same four steps as the Phase 1 process_text() function.
function processText(text) {
  const rawTokens = String(text).match(/[\p{L}\p{N}_]+/gu) || [];
  const normalized = rawTokens
    .map((token) => token.toLowerCase())
    .filter((token) => /^[\p{L}\p{N}]+$/u.test(token));
  const filtered = normalized.filter((token) => !stopwords.has(token));
  return filtered.map((token) => porter.stem(token));
}

function vectorNorm(weights) {
  let total = 0.0;
  for (const weight of Object.values(weights)) {
    total += weight * weight;
  }
  return Math.sqrt(total);
}

// Parse a CSV file with quoted fields, escaped quotes and embedded newlines.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function levenshteinDistance(s1, s2) {
  const rows = s1.length + 1;
  const cols = s2.length + 1;
  const matrix = Array.from({ length: rows }, () => new Array(cols).fill(0));

  for (let i = 0; i < rows; i += 1) {
    matrix[i][0] = i;
  }
  for (let j = 0; j < cols; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[s1.length][s2.length];
}

function rawWordCount(text) {
  return (text.match(/[\p{L}\p{N}_]+/gu) || []).length;
}

function countOccurrences(text, fragment) {
  let count = 0;
  let start = 0;
  while (true) {
    const index = text.indexOf(fragment, start);
    if (index === -1) {
      return count;
    }
    count += 1;
    start = index + fragment.length;
  }
}

class SearchEngine {
  constructor(projectRoot) {
    const indexPath = path.join(projectRoot, "index_files", "inverted_index.json");
    const docInfoPath = path.join(projectRoot, "index_files", "doc_info.json");
    const cleanedPath = path.join(projectRoot, "data", "cleaned_movies.csv");

    this.index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    this.docInfo = JSON.parse(fs.readFileSync(docInfoPath, "utf8"));
    this.totalDocs = Object.keys(this.docInfo).length;
    this.plotTexts = this.loadPlotTexts(cleanedPath);
    this.docNorms = this.calculateDocumentNorms();
    this.titleList = this.buildTitleList();
    this.vocabularyTerms = Object.keys(this.index);
    this.vocabCache = new Map();
  }

  loadPlotTexts(cleanedPath) {
    const rows = parseCsv(fs.readFileSync(cleanedPath, "utf8"));
    const header = rows[0];
    const docIdIndex = header.indexOf("doc_id");
    const plotIndex = header.indexOf("plot");
    const plotTexts = new Map();
    for (let i = 1; i < rows.length; i += 1) {
      const row = rows[i];
      if (row.length <= Math.max(docIdIndex, plotIndex)) {
        continue;
      }
      plotTexts.set(Number(row[docIdIndex]), row[plotIndex]);
    }
    return plotTexts;
  }

  // Phase 3 calculate_document_norms().
  calculateDocumentNorms() {
    const squaredSums = new Map();
    for (const entry of Object.values(this.index)) {
      const df = entry.df;
      for (const [docId, tf] of entry.postings) {
        const weight = tfidfWeight(tf, df, this.totalDocs);
        squaredSums.set(
          docId,
          (squaredSums.get(docId) || 0.0) + weight * weight
        );
      }
    }
    const norms = new Map();
    for (const docIdText of Object.keys(this.docInfo)) {
      const docId = Number(docIdText);
      norms.set(docId, Math.sqrt(squaredSums.get(docId) || 0.0));
    }
    return norms;
  }

  // Phase 6 build_title_list().
  buildTitleList() {
    const titleList = [];
    const seenTitles = new Set();
    const keys = Object.keys(this.docInfo).sort((a, b) => Number(a) - Number(b));
    for (const docIdText of keys) {
      const docId = Number(docIdText);
      const title = this.docInfo[docIdText].title;
      const titleLower = title.trim().toLowerCase();
      if (seenTitles.has(titleLower)) {
        continue;
      }
      seenTitles.add(titleLower);
      titleList.push({ doc_id: docId, title, title_lower: titleLower });
    }
    return titleList;
  }

  getSnippet(docId, maxChars = 120) {
    const plot = this.plotTexts.get(Number(docId));
    if (!plot) {
      return "";
    }
    return plot.slice(0, maxChars);
  }

  // Phase 3 build_query_vector().
  buildQueryVector(query) {
    const tokens = processText(query);
    const queryCounts = new Map();
    for (const term of tokens) {
      queryCounts.set(term, (queryCounts.get(term) || 0) + 1);
    }
    const queryVector = new Map();
    for (const [term, tf] of queryCounts) {
      if (!Object.hasOwn(this.index, term)) {
        continue;
      }
      const df = this.index[term].df;
      const weight = tfidfWeight(tf, df, this.totalDocs);
      if (weight > 0) {
        queryVector.set(term, weight);
      }
    }
    return { queryVector, queryCounts };
  }

  // Phase 3 score_query().
  scoreQuery(queryVector, queryNorm) {
    const dotProducts = new Map();
    for (const [term, queryWeight] of queryVector) {
      const entry = this.index[term];
      const df = entry.df;
      for (const [docId, tf] of entry.postings) {
        const docWeight = tfidfWeight(tf, df, this.totalDocs);
        dotProducts.set(
          docId,
          (dotProducts.get(docId) || 0.0) + queryWeight * docWeight
        );
      }
    }
    const scores = [];
    for (const [docId, dotProduct] of dotProducts) {
      const documentNorm = this.docNorms.get(docId) || 0.0;
      const score =
        queryNorm > 0 && documentNorm > 0
          ? dotProduct / (queryNorm * documentNorm)
          : 0.0;
      scores.push([docId, score]);
    }
    return scores;
  }

  // Phase 3 search() plus the Phase 4 display fields.
  search(query, topK = RESULT_LIMIT) {
    if (topK <= 0) {
      return [];
    }
    const { queryVector } = this.buildQueryVector(query);
    const queryNorm = vectorNorm(Object.fromEntries(queryVector));
    if (queryVector.size === 0 || queryNorm <= 0) {
      return [];
    }
    const scores = this.scoreQuery(queryVector, queryNorm);
    scores.sort((a, b) => {
      if (a[1] !== b[1]) {
        return b[1] - a[1];
      }
      return a[0] - b[0];
    });

    const results = [];
    for (const [docId, score] of scores.slice(0, topK)) {
      const info = this.docInfo[String(docId)];
      if (!info) {
        continue;
      }
      results.push({
        doc_id: docId,
        title: info.title,
        year: info.year,
        genre: info.genre,
        origin: info.origin,
        snippet: this.getSnippet(docId),
        score
      });
    }
    return results;
  }

  searchWithSuggestions(query) {
    const trimmed = String(query || "").trim();
    if (!trimmed) {
      return {
        results: [],
        suggestions: [],
        message: "Please enter a search query."
      };
    }
    const results = this.search(trimmed, RESULT_LIMIT);
    const suggestions = this.suggestVocabulary(trimmed);
    return {
      results,
      suggestions,
      message:
        results.length === 0 ? "No matching movies found." : ""
    };
  }

  // Phase 3 search_term().
  searchTerm(term) {
    const rawWords = term.match(/[\p{L}\p{N}_]+/gu) || [];
    if (rawWords.length !== 1) {
      return new Set();
    }
    const processed = processText(term);
    if (processed.length !== 1) {
      return new Set();
    }
    const entry = Object.hasOwn(this.index, processed[0])
      ? this.index[processed[0]]
      : null;
    if (!entry) {
      return new Set();
    }
    const docIds = new Set();
    for (const [docId] of entry.postings) {
      docIds.add(docId);
    }
    return docIds;
  }

  // Phase 3 boolean_search(), strict validation preserved.
  booleanSearch(query) {
    const cleaned = String(query || "").trim();
    if (!cleaned) {
      return {
        valid: true,
        docIds: [],
        message: "Please enter a Boolean query."
      };
    }
    if (cleaned.includes("(") || cleaned.includes(")")) {
      return this.invalidBoolean();
    }
    const upper = cleaned.toUpperCase();
    const hasAnd = upper.includes(" AND ");
    const hasOr = upper.includes(" OR ");
    if (hasAnd && hasOr) {
      return this.invalidBoolean();
    }
    if (countOccurrences(upper, " AND ") > 1 || countOccurrences(upper, " OR ") > 1) {
      return this.invalidBoolean();
    }

    let docIds;
    if (hasAnd || hasOr) {
      const operator = hasAnd ? " AND " : " OR ";
      const offset = hasAnd ? 5 : 4;
      const index = upper.indexOf(operator);
      const term1 = cleaned.slice(0, index).trim();
      const term2 = cleaned.slice(index + offset).trim();
      if (rawWordCount(term1) !== 1 || rawWordCount(term2) !== 1) {
        return this.invalidBoolean();
      }
      const set1 = this.searchTerm(term1);
      const set2 = this.searchTerm(term2);
      docIds = hasAnd
        ? new Set([...set1].filter((id) => set2.has(id)))
        : new Set([...set1, ...set2]);
    } else {
      docIds = this.searchTerm(cleaned);
    }

    return {
      valid: true,
      docIds: [...docIds].sort((a, b) => a - b),
      message: ""
    };
  }

  invalidBoolean() {
    return {
      valid: false,
      docIds: [],
      message:
        "Unsupported Boolean query. Use one term, term1 AND term2, or term1 OR term2."
    };
  }

  booleanSearchWithRows(query) {
    const parsed = this.booleanSearch(query);
    if (!parsed.valid || parsed.docIds.length === 0) {
      return {
        valid: parsed.valid,
        total: 0,
        results: [],
        message: parsed.message || "No matching movies found."
      };
    }
    const results = parsed.docIds
      .map((docId) => {
        const info = this.docInfo[String(docId)];
        if (!info) {
          return null;
        }
        return {
          doc_id: docId,
          title: info.title,
          year: info.year,
          genre: info.genre,
          origin: info.origin,
          snippet: this.getSnippet(docId)
        };
      })
      .filter(Boolean);
    return { valid: true, total: results.length, results, message: "" };
  }

  // Phase 5 more_like_this(), same postings scan and stored norms.
  moreLikeThis(docId, topK = 5) {
    if (topK <= 0 || !Object.hasOwn(this.docInfo, String(docId))) {
      return [];
    }
    const sourceNorm = this.docNorms.get(Number(docId)) || 0.0;
    if (sourceNorm <= 0) {
      return [];
    }

    const dotProducts = new Map();
    for (const entry of Object.values(this.index)) {
      const df = entry.df;
      const postings = entry.postings;

      let sourceTf = 0;
      for (const [postingDocId, tf] of postings) {
        if (postingDocId === docId) {
          sourceTf = tf;
          break;
        }
      }
      if (sourceTf === 0) {
        continue;
      }
      const sourceWeight = tfidfWeight(sourceTf, df, this.totalDocs);
      if (sourceWeight <= 0) {
        continue;
      }
      for (const [postingDocId, tf] of postings) {
        if (postingDocId === docId) {
          continue;
        }
        const documentWeight = tfidfWeight(tf, df, this.totalDocs);
        dotProducts.set(
          postingDocId,
          (dotProducts.get(postingDocId) || 0.0) + sourceWeight * documentWeight
        );
      }
    }

    const scores = [];
    for (const [candidateId, dotProduct] of dotProducts) {
      const candidateNorm = this.docNorms.get(candidateId) || 0.0;
      if (candidateNorm <= 0) {
        continue;
      }
      scores.push([candidateId, dotProduct / (sourceNorm * candidateNorm)]);
    }
    scores.sort((a, b) => {
      if (a[1] !== b[1]) {
        return b[1] - a[1];
      }
      return a[0] - b[0];
    });

    const results = [];
    for (const [candidateId, score] of scores.slice(0, topK)) {
      const info = this.docInfo[String(candidateId)];
      if (!info) {
        continue;
      }
      results.push({
        doc_id: candidateId,
        title: info.title,
        year: info.year,
        genre: info.genre,
        origin: info.origin,
        snippet: this.getSnippet(candidateId),
        score
      });
    }
    return results;
  }

  // Phase 6 correct_title().
  correctTitle(queryTitle, maxDistance = 2) {
    if (queryTitle === null || queryTitle === undefined) {
      return { input: queryTitle, corrected: queryTitle, matched: false, distance: null };
    }
    if (String(queryTitle).trim() === "") {
      return { input: queryTitle, corrected: queryTitle, matched: false, distance: null };
    }
    const queryLower = String(queryTitle).trim().toLowerCase();
    let bestTitle = null;
    let bestDistance = null;
    let bestDocId = null;

    for (const item of this.titleList) {
      const distance = levenshteinDistance(queryLower, item.title_lower);
      if (bestDistance === null || distance < bestDistance) {
        bestDistance = distance;
        bestTitle = item.title;
        bestDocId = item.doc_id;
      } else if (distance === bestDistance && item.doc_id < bestDocId) {
        bestTitle = item.title;
        bestDocId = item.doc_id;
      }
    }
    if (bestTitle === null || bestDistance > maxDistance) {
      return {
        input: queryTitle,
        corrected: queryTitle,
        matched: false,
        distance: bestDistance
      };
    }
    const info = this.docInfo[String(bestDocId)];
    return {
      input: queryTitle,
      corrected: bestTitle,
      matched: true,
      changed: bestTitle !== queryTitle,
      distance: bestDistance,
      doc_id: bestDocId,
      year: info ? info.year : null
    };
  }

  // Suggest vocabulary terms for query words whose processed form is unknown.
  // Uses the same edit distance and threshold as title correction.
  suggestVocabulary(query, maxDistance = 2) {
    const rawTokens = String(query || "").match(/[\p{L}\p{N}_]+/gu) || [];
    const seen = new Set();
    const suggestions = [];

    for (const rawToken of rawTokens) {
      const word = rawToken.toLowerCase();
      if (seen.has(word) || stopwords.has(word)) {
        continue;
      }
      seen.add(word);
      if (!/^[\p{L}\p{N}]+$/u.test(word)) {
        continue;
      }
      const stemmed = porter.stem(word);
      if (Object.hasOwn(this.index, stemmed)) {
        continue;
      }

      let cacheKey = word;
      let candidates = this.vocabCache.get(cacheKey);
      if (!candidates) {
        candidates = [];
        const scored = [];
        for (const term of this.vocabularyTerms) {
          const distance = levenshteinDistance(word, term);
          if (distance <= maxDistance) {
            scored.push([term, distance]);
          }
        }
        scored.sort((a, b) => {
          if (a[1] !== b[1]) {
            return a[1] - b[1];
          }
          return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
        });
        candidates = scored.slice(0, 5).map(([term, distance]) => ({
          term,
          distance,
          df: this.index[term].df
        }));
        this.vocabCache.set(cacheKey, candidates);
      }
      if (candidates.length > 0) {
        suggestions.push({ word, candidates });
      }
    }
    return suggestions;
  }

  status() {
    return {
      documents: this.totalDocs,
      terms: this.vocabularyTerms.length,
      titles: this.titleList.length
    };
  }
}

module.exports = { SearchEngine, processText, levenshteinDistance, parseCsv };
