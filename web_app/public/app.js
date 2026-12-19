"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const IS_FILE_PAGE = window.location.protocol === "file:";
const SERVER_HINT = "Start the server from the web_app folder with \"node server.js\", then open http://127.0.0.1:3000.";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString("en-US") : String(value);
}

function formatScore(score) {
  if (typeof score !== "number") {
    return "";
  }
  return score.toFixed(6);
}

function isKnownText(value) {
  if (value === null || value === undefined) {
    return false;
  }
  const text = String(value).trim();
  return text !== "" && text.toLowerCase() !== "unknown";
}

function metaChips(item) {
  const chips = [];
  if (isKnownText(item.year)) {
    chips.push(`<span class="meta-pill meta-pill--year">${escapeHtml(item.year)}</span>`);
  }
  if (isKnownText(item.genre)) {
    chips.push(`<span class="meta-pill">${escapeHtml(item.genre)}</span>`);
  }
  if (isKnownText(item.origin)) {
    chips.push(`<span class="meta-pill">${escapeHtml(item.origin)}</span>`);
  }
  return chips.length > 0 ? `<div class="meta-row">${chips.join("")}</div>` : "";
}

function skeletonMarkup(count) {
  return Array.from({ length: count })
    .map(
      () => `
        <li class="result-skeleton" aria-hidden="true">
          <span class="sk sk--pill"></span>
          <span class="sk sk--title"></span>
          <span class="sk sk--meta"></span>
          <span class="sk sk--line"></span>
          <span class="sk sk--line is-short"></span>
          <span class="sk sk--foot"></span>
        </li>`
    )
    .join("");
}

function renderResults(listElement, results, options = {}) {
  const { showScore = false, footLabel = "" } = options;
  const items = Array.isArray(results) ? results : [];
  listElement.innerHTML = items
    .map((item, index) => {
      const score =
        showScore && typeof item.score === "number"
          ? `<span class="score-pill" title="Cosine similarity score"><span>Similarity</span><strong>${formatScore(item.score)}</strong></span>`
          : "";
      const label = footLabel
        ? `<span class="foot-label">${escapeHtml(footLabel)}</span>`
        : "";
      return `
        <li class="result-card" style="--i: ${Math.min(index, 9)}">
          <div class="result-card__top">
            <span class="rank-badge"><span class="rank-badge__hash">#</span>${String(index + 1).padStart(2, "0")}</span>
            ${score}
          </div>
          <div class="result-card__body">
            <h3 class="result-title">${escapeHtml(item.title || "Untitled")}</h3>
            ${metaChips(item)}
            <p class="snippet">${escapeHtml(item.snippet || "")}</p>
          </div>
          <div class="result-card__foot">
            <span class="doc-id">Doc ${escapeHtml(item.doc_id)}</span>
            ${label}
          </div>
        </li>`;
    })
    .join("");
}

function setLoading(button, loading) {
  if (!button) {
    return;
  }
  const label = $(".btn__label", button);
  if (loading) {
    if (!button.dataset.idleLabel && label) {
      button.dataset.idleLabel = label.textContent;
    }
    button.classList.add("is-loading");
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    if (label) {
      label.textContent = button.dataset.loadingLabel || "Working";
    }
  } else {
    button.classList.remove("is-loading");
    button.disabled = false;
    button.removeAttribute("aria-busy");
    if (label && button.dataset.idleLabel) {
      label.textContent = button.dataset.idleLabel;
    }
  }
}

async function fetchJson(url) {
  if (IS_FILE_PAGE) {
    throw new Error("This page is open as a local file, so it cannot reach the search API. " + SERVER_HINT);
  }

  let response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" }
    });
  } catch (error) {
    throw new Error("The search server did not answer. " + SERVER_HINT);
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("The server sent an unexpected response. " + SERVER_HINT);
  }

  if (!response.ok) {
    throw new Error(data && data.message ? data.message : `Request failed with status ${response.status}.`);
  }
  return data;
}

/* --------------------------------------------------------------------------
   Tabs
   -------------------------------------------------------------------------- */

const tabs = $$(".tab");
const panels = $$(".panel");

function activateTab(tab, moveFocus = false) {
  const target = tab.dataset.tab;
  tabs.forEach((item) => {
    const isActive = item === tab;
    item.classList.toggle("active", isActive);
    item.setAttribute("aria-selected", String(isActive));
    item.tabIndex = isActive ? 0 : -1;
  });
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === target);
  });
  if (moveFocus) {
    tab.focus();
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }
    if (nextIndex !== null) {
      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    }
  });
});

/* --------------------------------------------------------------------------
   Example chips
   -------------------------------------------------------------------------- */

$$(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const panel = chip.closest(".panel");
    const targetSelector = chip.dataset.target;
    const input = targetSelector ? $(targetSelector) : panel ? $("input", panel) : null;
    if (!input || !input.form) {
      return;
    }
    input.value = chip.dataset.query || "";
    input.form.requestSubmit();
  });
});

/* --------------------------------------------------------------------------
   Plot Search
   -------------------------------------------------------------------------- */

let searchRequestId = 0;

function renderSuggestions(container, suggestions) {
  if (!Array.isArray(suggestions) || suggestions.length === 0) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = suggestions
    .map((item) => {
      const links = (item.candidates || [])
        .map(
          (candidate) =>
            `<button class="suggest-link" data-query="${escapeHtml(candidate.term)}" type="button">${escapeHtml(candidate.term)}</button>`
        )
        .join(", ");
      return `<p>Unknown word <strong>${escapeHtml(item.word)}</strong>. Did you mean: ${links}?</p>`;
    })
    .join("");

  $$(".suggest-link", container).forEach((button) => {
    button.addEventListener("click", () => {
      const input = $("#search-input");
      const target = button.closest("p").querySelector("strong");
      const oldWord = target ? target.textContent.toLowerCase() : "";
      const words = input.value.trim().split(/\s+/);
      input.value = words
        .map((word) => (word.toLowerCase() === oldWord ? button.dataset.query : word))
        .join(" ");
      $("#search-form").requestSubmit();
    });
  });
}

$("#search-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || $("button[type='submit']", form);
  const input = $("#search-input");
  const query = input.value.trim();
  const message = $("#search-message");
  const suggestions = $("#search-suggestions");
  const resultsList = $("#search-results");

  message.textContent = "";
  suggestions.innerHTML = "";
  resultsList.innerHTML = "";

  if (!query) {
    message.textContent = "Please enter a search query.";
    input.focus();
    return;
  }

  const requestId = ++searchRequestId;
  resultsList.innerHTML = skeletonMarkup(4);
  resultsList.setAttribute("aria-busy", "true");
  setLoading(button, true);

  try {
    const data = await fetchJson(`/api/search?q=${encodeURIComponent(query)}`);
    if (requestId !== searchRequestId) {
      return;
    }
    message.textContent = data.message || "";
    renderSuggestions(suggestions, data.suggestions);
    renderResults(resultsList, data.results, { showScore: true, footLabel: "TF-IDF cosine" });
  } catch (error) {
    if (requestId !== searchRequestId) {
      return;
    }
    resultsList.innerHTML = "";
    message.textContent = error.message;
  } finally {
    if (requestId === searchRequestId) {
      resultsList.removeAttribute("aria-busy");
      setLoading(button, false);
    }
  }
});

/* --------------------------------------------------------------------------
   Boolean Search
   -------------------------------------------------------------------------- */

let booleanRequestId = 0;

$("#boolean-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || $("button[type='submit']", form);
  const input = $("#boolean-input");
  const query = input.value.trim();
  const message = $("#boolean-message");
  const count = $("#boolean-count");
  const resultsList = $("#boolean-results");

  message.textContent = "";
  count.textContent = "";
  resultsList.innerHTML = "";

  if (!query) {
    message.textContent = "Please enter a Boolean query.";
    input.focus();
    return;
  }

  const requestId = ++booleanRequestId;
  resultsList.innerHTML = skeletonMarkup(3);
  resultsList.setAttribute("aria-busy", "true");
  setLoading(button, true);

  try {
    const data = await fetchJson(`/api/boolean?q=${encodeURIComponent(query)}`);
    if (requestId !== booleanRequestId) {
      return;
    }
    if (!data.valid) {
      resultsList.innerHTML = "";
      message.textContent = data.message || "Unsupported Boolean query.";
      return;
    }
    message.textContent = data.message || "";
    if (data.total > 0) {
      count.textContent = `${formatCount(data.total)} matching ${data.total === 1 ? "movie" : "movies"}.`;
    }
    renderResults(resultsList, data.results, { showScore: false, footLabel: "Boolean match" });
  } catch (error) {
    if (requestId !== booleanRequestId) {
      return;
    }
    resultsList.innerHTML = "";
    message.textContent = error.message;
  } finally {
    if (requestId === booleanRequestId) {
      resultsList.removeAttribute("aria-busy");
      setLoading(button, false);
    }
  }
});

/* --------------------------------------------------------------------------
   More Like This
   -------------------------------------------------------------------------- */

let similarRequestId = 0;

function populateMovies(movies, errorMessage) {
  const select = $("#similar-select");
  if (!Array.isArray(movies) || movies.length === 0) {
    select.innerHTML = `<option value="">${escapeHtml(errorMessage || "No movies available")}</option>`;
    return;
  }
  select.innerHTML = movies
    .map(
      (movie) =>
        `<option value="${escapeHtml(movie.doc_id)}">${escapeHtml(movie.title)} (${escapeHtml(movie.year || "n/a")}) — doc ${escapeHtml(movie.doc_id)}</option>`
    )
    .join("");
}

function renderSourceMovie(source) {
  return `
    <div class="source-card">
      <span class="source-card__art" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 5v14M16 5v14M3 9.5h5M3 14.5h5M16 9.5h5M16 14.5h5"/></svg>
      </span>
      <div class="source-card__body">
        <span class="source-card__label">Source movie</span>
        <h3 class="source-card__title">${escapeHtml(source.title || "Untitled")}</h3>
        ${metaChips(source)}
        <p class="snippet">${escapeHtml(source.snippet || "")}</p>
      </div>
      <span class="source-card__id">Doc ${escapeHtml(source.doc_id)}</span>
    </div>`;
}

$("#similar-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || $("button[type='submit']", form);
  const select = $("#similar-select");
  const docId = select.value;
  const source = $("#similar-source");
  const message = $("#similar-message");
  const resultsList = $("#similar-results");

  source.innerHTML = "";
  message.textContent = "";
  resultsList.innerHTML = "";

  if (!docId) {
    message.textContent = "Please choose a movie.";
    select.focus();
    return;
  }

  const requestId = ++similarRequestId;
  resultsList.innerHTML = skeletonMarkup(3);
  resultsList.setAttribute("aria-busy", "true");
  setLoading(button, true);

  try {
    const data = await fetchJson(`/api/similar?doc_id=${encodeURIComponent(docId)}&limit=5`);
    if (requestId !== similarRequestId) {
      return;
    }
    source.innerHTML = renderSourceMovie(data.source || {});
    message.textContent = data.message || "";
    renderResults(resultsList, data.results, { showScore: true, footLabel: "TF-IDF cosine" });
  } catch (error) {
    if (requestId !== similarRequestId) {
      return;
    }
    resultsList.innerHTML = "";
    message.textContent = error.message;
  } finally {
    if (requestId === similarRequestId) {
      resultsList.removeAttribute("aria-busy");
      setLoading(button, false);
    }
  }
});

/* --------------------------------------------------------------------------
   Spelling Correction
   -------------------------------------------------------------------------- */

let titleRequestId = 0;
let vocabRequestId = 0;

function renderSpellLoading(container, text) {
  container.innerHTML = `<div class="result-loader"><span class="result-loader__spinner" aria-hidden="true"></span>${escapeHtml(text)}</div>`;
}

function renderTitleResult(data) {
  if (data.matched) {
    const changed = data.corrected !== data.input;
    const input = data.input === null || data.input === undefined ? "" : String(data.input);
    const arrow = `<svg class="correction__arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
    return `
      <span class="result-eyebrow">${changed ? "Corrected title" : "Title check"}</span>
      <div class="correction">
        ${changed ? `<span class="correction__from">${escapeHtml(input)}</span>${arrow}` : ""}
        <span class="correction__to">${escapeHtml(data.corrected)}</span>
      </div>
      <div class="pill-row">
        <span class="info-pill info-pill--good">${changed ? "Corrected" : "Already correct"}</span>
        <span class="info-pill">Edit distance <strong>${escapeHtml(data.distance)}</strong></span>
        ${data.doc_id !== undefined ? `<span class="info-pill">Doc <strong>${escapeHtml(data.doc_id)}</strong></span>` : ""}
        ${data.year ? `<span class="info-pill">Year <strong>${escapeHtml(data.year)}</strong></span>` : ""}
      </div>`;
  }

  if (data.distance !== null && data.distance !== undefined) {
    return `
      <p class="spell-note">No title found within distance 2.</p>
      <p class="spell-copy">Closest title is at edit distance <strong>${escapeHtml(data.distance)}</strong>. The input stays unchanged: <strong>${escapeHtml(data.corrected)}</strong></p>`;
  }

  return '<p class="spell-note">Please enter a movie title.</p>';
}

function renderVocabResult(data) {
  const tokens = Array.isArray(data.tokens) ? data.tokens : [];
  const tokenChips = tokens.length
    ? tokens.map((token) => `<span class="token">${escapeHtml(token)}</span>`).join("")
    : '<span class="token token--empty">(none)</span>';
  let html = `
    <div class="token-row">
      <span class="result-eyebrow">Processed query words</span>
      <div class="token-list">${tokenChips}</div>
    </div>`;

  if (!Array.isArray(data.suggestions) || data.suggestions.length === 0) {
    html += '<p class="spell-note spell-note--ok">No unknown words need correction.</p>';
    return html;
  }

  html += `<div class="vocab-list">${data.suggestions
    .map((item) => {
      const candidates = (item.candidates || [])
        .map(
          (candidate) =>
            `<span class="candidate"><strong>${escapeHtml(candidate.term)}</strong><span>distance ${escapeHtml(candidate.distance)} · ${escapeHtml(candidate.df)} ${candidate.df === 1 ? "movie" : "movies"}</span></span>`
        )
        .join(" ");
      return `
        <div class="vocab-item">
          <span class="vocab-item__word">Unknown word <strong>${escapeHtml(item.word)}</strong></span>
          ${candidates || '<span class="candidate candidate--none">no close known words</span>'}
        </div>`;
    })
    .join("")}</div>`;
  return html;
}

$("#title-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || $("button[type='submit']", form);
  const input = $("#title-input");
  const query = input.value.trim();
  const result = $("#title-result");
  result.innerHTML = "";

  if (!query) {
    result.innerHTML = '<p class="spell-note">Please enter a movie title.</p>';
    input.focus();
    return;
  }

  const requestId = ++titleRequestId;
  setLoading(button, true);
  renderSpellLoading(result, "Checking title...");

  try {
    const data = await fetchJson(`/api/spell/title?q=${encodeURIComponent(query)}`);
    if (requestId !== titleRequestId) {
      return;
    }
    result.innerHTML = renderTitleResult(data);
  } catch (error) {
    if (requestId !== titleRequestId) {
      return;
    }
    result.innerHTML = `<p class="spell-note">${escapeHtml(error.message)}</p>`;
  } finally {
    if (requestId === titleRequestId) {
      setLoading(button, false);
    }
  }
});

$("#vocab-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = event.submitter || $("button[type='submit']", form);
  const input = $("#vocab-input");
  const query = input.value.trim();
  const result = $("#vocab-result");
  result.innerHTML = "";

  if (!query) {
    result.innerHTML = '<p class="spell-note">Please enter a query.</p>';
    input.focus();
    return;
  }

  const requestId = ++vocabRequestId;
  setLoading(button, true);
  renderSpellLoading(result, "Finding suggestions...");

  try {
    const data = await fetchJson(`/api/spell/vocab?q=${encodeURIComponent(query)}`);
    if (requestId !== vocabRequestId) {
      return;
    }
    result.innerHTML = renderVocabResult(data);
  } catch (error) {
    if (requestId !== vocabRequestId) {
      return;
    }
    result.innerHTML = `<p class="spell-note">${escapeHtml(error.message)}</p>`;
  } finally {
    if (requestId === vocabRequestId) {
      setLoading(button, false);
    }
  }
});

/* --------------------------------------------------------------------------
   Initial data load
   -------------------------------------------------------------------------- */

function renderStatus(status) {
  $("#stat-documents").textContent = formatCount(status.documents);
  $("#stat-terms").textContent = formatCount(status.terms);
  $("#stat-titles").textContent = formatCount(status.titles);
  const engineStatus = $("#engine-status");
  engineStatus.dataset.state = "ready";
  $("#engine-status-text").textContent = "Engine online";
}

function showDataAlert(error) {
  const alert = $("#data-alert");
  const message = error && error.message ? error.message : "The page could not reach the search API.";
  alert.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4 3.5 19h17L12 4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 9.5v4.5M12 16.8v.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <div><strong>Project data is unavailable.</strong><span>${escapeHtml(message)}</span></div>`;
  alert.hidden = false;

  const engineStatus = $("#engine-status");
  engineStatus.dataset.state = "error";
  $("#engine-status-text").textContent = "Data unavailable";
  $("#stat-documents").textContent = "—";
  $("#stat-terms").textContent = "—";
  $("#stat-titles").textContent = "—";
}

(async function init() {
  const [statusResult, moviesResult] = await Promise.allSettled([
    fetchJson("/api/status"),
    fetchJson("/api/movies")
  ]);

  if (statusResult.status === "fulfilled") {
    renderStatus(statusResult.value);
  } else {
    showDataAlert(statusResult.reason);
  }

  if (moviesResult.status === "fulfilled") {
    populateMovies(moviesResult.value.movies);
  } else {
    const message = moviesResult.reason && moviesResult.reason.message
      ? moviesResult.reason.message
      : "The movie list could not be loaded.";
    populateMovies([], "Movie list unavailable");
    $("#similar-message").textContent = message;
  }
})();
