/*
 * js/video_preloader.js
 * Matchup-only Blob URL preloader for Kamen Fight.
 * Keeps active P1 & P2 .mp4 clips in RAM for zero-buffer playback and revokes old riders.
 */
(function (g) {
  "use strict";

  const CORE_CLIPS = [
    "idle.mp4",
    "guard.mp4",
    "hit.mp4",
    "hit_physical.mp4",
    "dodge.mp4",
    "punch.mp4",
    "kick.mp4",
    "mid-air.mp4"
  ];

  const EXTRA_STATE_CLIPS = [
    "faint.mp4",
    "ko.mp4",
    "victory.mp4",
    "victory2.mp4"
  ];

  const CONCURRENCY = 3;
  const FETCH_RETRIES = 2;
  const MAX_BLOB_BYTES = 1.8 * 1024 * 1024; // Stream un-trimmed files > 1.8 MB natively
  const MIN_BLOB_BYTES = 1024;              // Reject empty or error-stub payloads

  const blobCache = new Map();
  const inFlight = new Map();

  function normalizePath(path) {
    return String(path || "").trim().replace(/^\.\//, "");
  }

  function extractMoveVideos(movesMap) {
    if (!movesMap || typeof movesMap !== "object") return [];
    const files = [];
    for (const move of Object.values(movesMap)) {
      if (move && typeof move.video === "string" && move.video.trim()) {
        files.push(move.video.trim());
      }
    }
    return [...new Set(files)];
  }

  async function fetchAsBlob(logicalPath, rider) {
    const key = normalizePath(logicalPath);
    if (!key) return null;

    if (blobCache.has(key)) return blobCache.get(key).blobUrl;
    if (inFlight.has(key)) return inFlight.get(key);

    const job = (async () => {
      for (let attempt = 0; attempt <= FETCH_RETRIES; attempt++) {
        try {
          const res = await fetch(key, { cache: "force-cache" });
          if (!res.ok) {
            if (res.status === 404) return null;
            throw new Error(`HTTP ${res.status}`);
          }

          const contentType = String(res.headers.get("content-type") || "").toLowerCase();
          if (contentType.includes("text/html")) {
            res.body?.cancel?.();
            return null;
          }

          const len = Number(res.headers.get("content-length") || 0);
          if (len > MAX_BLOB_BYTES) {
            res.body?.cancel?.();
            return null;
          }

          const blob = await res.blob();
          if (!blob || blob.size < MIN_BLOB_BYTES || blob.size > MAX_BLOB_BYTES) {
            return null;
          }

          const blobUrl = URL.createObjectURL(blob);
          blobCache.set(key, { blobUrl, rider });
          return blobUrl;
        } catch (_) {
          if (attempt < FETCH_RETRIES) {
            await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
          }
        }
      }
      return null;
    })();

    inFlight.set(key, job);
    try {
      return await job;
    } finally {
      inFlight.delete(key);
    }
  }

  async function runQueue(items, onProgress) {
    let index = 0;
    let done = 0;
    const total = items.length;

    async function worker() {
      while (index < total) {
        const current = items[index++];
        await fetchAsBlob(current.path, current.rider);
        done += 1;
        if (typeof onProgress === "function") {
          onProgress(done, total);
        }
      }
    }

    const workers = Array.from(
      { length: Math.min(CONCURRENCY, total) },
      () => worker()
    );
    await Promise.all(workers);
  }

  function pruneExcept(keepRiderIds = []) {
    const keep = new Set(keepRiderIds.map(id => String(id || "").toLowerCase()));
    for (const [key, entry] of blobCache.entries()) {
      if (!keep.has(entry.rider)) {
        try {
          URL.revokeObjectURL(entry.blobUrl);
        } catch (_) {}
        blobCache.delete(key);
      }
    }
  }

  async function preloadMatchup(p1Id, p2Id, options = {}) {
    const riders = [...new Set(
      [p1Id, p2Id].filter(Boolean).map(id => String(id).toLowerCase())
    )];
    if (!riders.length) return;

    pruneExcept(riders);

    const coreItems = [];
    const bgItems = [];

    for (const rider of riders) {
      const seen = new Set();
      for (const file of CORE_CLIPS) {
        seen.add(file);
        coreItems.push({ rider, path: `assets/videos/${rider}/${file}` });
      }

      const moves =
        options.movesByRider?.[rider] ||
        g.gameState?.core?.moves?.[rider === String(p1Id).toLowerCase() ? "p1" : "p2"] ||
        null;

      const extras = [...extractMoveVideos(moves), ...EXTRA_STATE_CLIPS];
      for (const file of extras) {
        if (seen.has(file)) continue;
        seen.add(file);
        bgItems.push({ rider, path: `assets/videos/${rider}/${file}` });
      }
    }

    const maxWaitMs = Number.isFinite(options.maxWaitMs) ? options.maxWaitMs : 8000;
    const corePromise = runQueue(coreItems, options.onProgress);

    await Promise.race([
      corePromise,
      new Promise(r => setTimeout(r, maxWaitMs))
    ]);

    corePromise.then(() => runQueue(bgItems)).catch(() => {});
  }

  function resolve(src) {
    const key = normalizePath(src);
    return blobCache.get(key)?.blobUrl || src;
  }

  function evict(src) {
    const key = normalizePath(src);
    const entry = blobCache.get(key);
    if (!entry) return;
    try {
      URL.revokeObjectURL(entry.blobUrl);
    } catch (_) {}
    blobCache.delete(key);
  }

  function clearAll() {
    pruneExcept([]);
  }

  g.addEventListener("pagehide", clearAll);

  g.KFVideoPreloader = {
    preloadMatchup,
    resolve,
    evict,
    pruneExcept,
    clearAll,
    cachedCount: () => blobCache.size
  };
})(window);
