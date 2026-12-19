// Simple Node.js server for Movie Plot Finder.
// It serves the static website and a small JSON API backed by the
// existing project index, doc_info and cleaned_movies.csv files.

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { SearchEngine, processText } = require("./lib/search_engine");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "127.0.0.1";
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_FILES = [
  path.join("index_files", "inverted_index.json"),
  path.join("index_files", "doc_info.json"),
  path.join("data", "cleaned_movies.csv")
];

// Find the project folder from the server file location, not from the folder
// where the terminal happens to be. This keeps data loading stable when the
// server is started as "node server.js", "node web_app/server.js" or "npm start".
function resolveProjectRoot() {
  const candidates = [
    process.env.MOVIE_PLOT_FINDER_ROOT,
    path.resolve(__dirname, ".."),
    process.cwd(),
    path.resolve(process.cwd(), "..")
  ]
    .filter(Boolean)
    .map((candidate) => path.resolve(candidate));

  const uniqueCandidates = [...new Set(candidates)];
  const found = uniqueCandidates.find((root) =>
    DATA_FILES.every((file) => fs.existsSync(path.join(root, file)))
  );
  if (!found) {
    throw new Error(
      `Project data files were not found. Checked: ${uniqueCandidates.join(", ")}`
    );
  }
  return found;
}

let PROJECT_ROOT;
let engine;
try {
  PROJECT_ROOT = resolveProjectRoot();
  engine = new SearchEngine(PROJECT_ROOT);
} catch (error) {
  console.error("Could not load project data:", error.message);
  process.exit(1);
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

function serveStatic(res, pathname) {
  const relativePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.join(PUBLIC_DIR, relativePath);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Content-Length": content.length,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(content);
  });
}

function handleApi(req, res, url) {
  const pathname = url.pathname;
  const params = url.searchParams;

  if (pathname === "/api/status") {
    return sendJson(res, 200, engine.status());
  }

  if (pathname === "/api/movies") {
    const movies = Object.keys(engine.docInfo)
      .map(Number)
      .sort((a, b) => a - b)
      .map((docId) => {
        const info = engine.docInfo[String(docId)];
        return { doc_id: docId, title: info.title, year: info.year };
      });
    return sendJson(res, 200, { movies });
  }

  if (pathname === "/api/search") {
    const query = params.get("q") || "";
    return sendJson(res, 200, engine.searchWithSuggestions(query));
  }

  if (pathname === "/api/boolean") {
    const query = params.get("q") || "";
    const parsed = engine.booleanSearch(query);
    if (!parsed.valid) {
      return sendJson(res, 200, {
        valid: false,
        total: 0,
        results: [],
        message: parsed.message
      });
    }
    return sendJson(res, 200, engine.booleanSearchWithRows(query));
  }

  if (pathname === "/api/similar") {
    const docId = Number(params.get("doc_id"));
    const limit = Math.max(1, Math.min(20, Number(params.get("limit")) || 5));
    if (!Number.isInteger(docId)) {
      return sendJson(res, 400, { message: "Invalid movie id." });
    }
    const info = engine.docInfo[String(docId)];
    if (!info) {
      return sendJson(res, 404, { message: "Movie not found." });
    }
    const results = engine.moreLikeThis(docId, limit);
    return sendJson(res, 200, {
      source: {
        doc_id: docId,
        title: info.title,
        year: info.year,
        snippet: engine.getSnippet(docId)
      },
      results,
      message: results.length === 0 ? "No similar movies found." : ""
    });
  }

  if (pathname === "/api/spell/title") {
    const query = params.get("q") || "";
    return sendJson(res, 200, engine.correctTitle(query));
  }

  if (pathname === "/api/spell/vocab") {
    const query = params.get("q") || "";
    return sendJson(res, 200, {
      query,
      tokens: processText(query),
      suggestions: engine.suggestVocabulary(query)
    });
  }

  return sendJson(res, 404, { message: "API route not found." });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  if (url.pathname.startsWith("/api/")) {
    try {
      handleApi(req, res, url);
    } catch (error) {
      console.error("API error:", error);
      sendJson(res, 500, { message: "Server error." });
    }
    return;
  }
  serveStatic(res, url.pathname);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the other server or start with PORT=4000.`);
  } else {
    console.error("Server error:", error.message);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`Movie Plot Finder web app: http://${HOST}:${PORT}`);
  console.log(`Project data root: ${PROJECT_ROOT}`);
  console.log(
    `Loaded ${engine.totalDocs} documents and ${engine.vocabularyTerms.length} terms.`
  );
});
