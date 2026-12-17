/*
- js/media.js
- Sequential battle-media controller with KFAudio, Glass Shatter FX,
  Preloader Blob hook & hardware decoder cleanup.
 *
- Public compatibility:
-   getTransformFlip()
-   updateCharacterMedia()
-   playCenterVideo()
-   hideCenterScreen()
-   unlockMobileVideos()
 *
- New:
-   playReactionVideo()
-   KFMedia.freezeSides()
-   KFMedia.cancelAll()
-   KFMedia.status()
 */

(function (g) {
  "use strict";

  const VERSION = "sequential-media-2";
  const SLOTS = ["p1", "p2"];
  const VIDEO_IDS = ["p1-video", "p2-video", "center-video"];

  const CONFIG = g.KF_MEDIA_CONFIG = Object.assign({
    LOAD_TIMEOUT_MS: 7000,
    STALL_TIMEOUT_MS: 8000,
    IMAGE_TIMEOUT_MS: 4000,
    DEBUG: false
  }, g.KF_MEDIA_CONFIG || {});

  const tasks = new Map();
  const preferredSources = new Map();

  // Tracks the latest attack executed by each slot ("p1" / "p2")
  const lastAttackBySlot = { p1: null, p2: null };

  let requestNumber = 0;
  let epoch = 0;
  let pendingForeground = 0;
  let queue = Promise.resolve();
  let centerOwner = null;

  const el = id => document.getElementById(id);

  function positive(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  function log(...args) {
    if (CONFIG.DEBUG) console.debug("[KFMedia]", ...args);
  }

  function visible(node, show, display = "block") {
    if (!node) return;
    node.hidden = !show;
    node.style.display = show ? display : "none";
  }

  function pause(video) {
    if (!video) return;
    try {
      video.pause();
    } catch (_) {}
  }

  function clearVideoHandlers(video) {
    if (!video) return;
    video.onplaying = null;
    video.onended = null;
    video.onerror = null;
    video.onloadedmetadata = null;
    video.onloadeddata = null;
    video.oncanplay = null;
    video.oncanplaythrough = null;
    video.ontimeupdate = null;
  }

  function releaseVideoBuffer(video) {
    if (!video) return;
    clearVideoHandlers(video);
    pause(video);
    try {
      video.removeAttribute("src");
      video.load();
    } catch (_) {}
  }

  function prepareVideo(video) {
    if (!video) return;

    // Playback is owned by this controller, not HTML autoplay.
    video.autoplay = false;
    video.removeAttribute("autoplay");

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = "auto";

    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
  }

  function playerFor(slot) {
    return g.gameState?.[slot] || g.gameState?.core?.[slot] || null;
  }

  function riderFor(slot) {
    return String(
      playerFor(slot)?.id || (slot === "p1" ? "ichigo" : "nigo")
    ).toLowerCase();
  }

  function isP2MirrorPalette(slot) {
    return slot === "p2" && riderFor("p1") === riderFor("p2");
  }

  function getTransformFlip(player, slot, move = null) {
    if (move?.unmirrored === true) return "scaleX(1)";

    const rider = String(
      player?.id || (slot === "p1" ? "ichigo" : "nigo")
    ).toLowerCase();

    const nativeFacing =
      move?.sourceFacing ||
      player?.sourceFacing ||
      (rider === "ichigo" ? "left" : "right");

    const wantedFacing = slot === "p1" ? "right" : "left";

    return nativeFacing === wantedFacing
      ? "scaleX(1)"
      : "scaleX(-1)";
  }

  /**
   * Extracts attack direction ("W", "A", "S", or "D") from a move object or video filename.
   */
  function extractAttackDirection(moveOrOptions, videoFile = "") {
    if (moveOrOptions && typeof moveOrOptions === "object") {
      const directDir =
        moveOrOptions.direction ??
        moveOrOptions.dir ??
        moveOrOptions.attackDirection ??
        moveOrOptions.inputDirection ??
        moveOrOptions.moveDirection;

      if (typeof directDir === "string" && /^[WASD]$/i.test(directDir.trim())) {
        return directDir.trim().toUpperCase();
      }

      const keyCandidate =
        moveOrOptions.key ??
        moveOrOptions.input ??
        moveOrOptions.code ??
        moveOrOptions.command ??
        moveOrOptions.id ??
        moveOrOptions.moveId;

      if (typeof keyCandidate === "string") {
        const keyMatch = keyCandidate.trim().match(/^([WASD])(?:[+_-]|[JKIL]\b)/i);
        if (keyMatch) return keyMatch[1].toUpperCase();
      }

      if (!videoFile) {
        videoFile = moveOrOptions.video || moveOrOptions.videoFile || moveOrOptions.file || "";
      }
    } else if (typeof moveOrOptions === "string") {
      const trimmed = moveOrOptions.trim();
      if (/^[WASD]$/i.test(trimmed)) return trimmed.toUpperCase();
      const strMatch = trimmed.match(/^([WASD])(?:[+_-]|[JKIL]\b)/i);
      if (strMatch) return strMatch[1].toUpperCase();
    }

    if (typeof videoFile === "string" && videoFile.trim()) {
      const base = videoFile.trim().split("/").pop() || "";
      const fileMatch = base.match(/^([wasd])[_+-]/i);
      if (fileMatch) return fileMatch[1].toUpperCase();
    }

    return null;
  }

  /**
   * Resolves whether a hit on `defenderSlot` came from a D attack (HIT_PHYSICAL)
   * or a non-D attack (HIT).
   */
  function resolveHitState(defenderSlot, rawState, options = {}) {
    const attackerSlot = defenderSlot === "p1" ? "p2" : "p1";
    const recentAttack = lastAttackBySlot[attackerSlot];

    // 1. Check explicit options or moveObj passed to playReactionVideo / updateCharacterMedia
    const optMove = options?.moveObj || options?.move || options?.attackMove || options;
    let dir =
      extractAttackDirection(optMove, options?.videoFile) ||
      extractAttackDirection(options, options?.videoFile);

    if (!dir && typeof options?.isDAttack === "boolean") {
      return options.isDAttack ? "HIT_PHYSICAL" : "HIT";
    }

    // 2. Check the attack just played by the opponent in playCenterVideo
    if (!dir && recentAttack && (performance.now() - recentAttack.time < 15000)) {
      dir =
        extractAttackDirection(recentAttack.moveObj, recentAttack.videoFile) ||
        extractAttackDirection(recentAttack.options, recentAttack.videoFile);
    }

    // 3. Check the opponent's active move in gameState
    if (!dir) {
      const attacker = playerFor(attackerSlot);
      const gs = g.gameState;
      const candidateMoves = [
        attacker?.currentMove,
        attacker?.selectedMove,
        attacker?.lastMove,
        attacker?.activeMove,
        attacker?.move,
        attacker?.action,
        gs?.currentMove?.[attackerSlot],
        gs?.selectedMoves?.[attackerSlot],
        gs?.moves?.[attackerSlot],
        gs?.actions?.[attackerSlot],
        gs?.[`${attackerSlot}Move`]
      ];

      for (const cand of candidateMoves) {
        dir = extractAttackDirection(cand);
        if (dir) break;
      }
    }

    // Rule: Hit by D attack -> HIT_PHYSICAL (hit_physical.mp4); otherwise -> HIT (hit.mp4)
    if (dir) {
      return dir === "D" ? "HIT_PHYSICAL" : "HIT";
    }

    // 4. Fallback if no move direction context exists
    if (typeof options?.isPhysical === "boolean") {
      return options.isPhysical ? "HIT_PHYSICAL" : "HIT";
    }

    return (rawState === "HIT_PHYSICAL" || rawState === "HIT2")
      ? "HIT_PHYSICAL"
      : "HIT";
  }

  function normalizedState(slot, requested, options = {}) {
    let state = String(requested || "IDLE")
      .replace(/\.(mp4|webm)$/i, "")
      .toUpperCase();

    const aliases = {
      HIT2: "HIT_PHYSICAL",
      PHYSICAL_HIT: "HIT_PHYSICAL",
      HIT_D: "HIT_PHYSICAL",
      D_HIT: "HIT_PHYSICAL",
      BEING_HIT: "HIT",
      BLOCK: "GUARD",
      MISS: "DODGE",
      MID_AIR: "MID-AIR",
      AIRBORNE: "MID-AIR"
    };

    state = aliases[state] || state;

    if (state === "HIT" || state === "HIT_PHYSICAL") {
      return resolveHitState(slot, state, options);
    }

    if (state === "IDLE") {
      const player = playerFor(slot);

      if (player && Number(player.lp) <= 0) {
        state = "KO";
      } else if (player?.isFainted) {
        state = "FAINT";
      } else if (Number(player?.airborneTicks) > 0) {
        state = "MID-AIR";
      }
    }

    return state;
  }

  function filesForState(state) {
    const files = {
      IDLE: ["idle.mp4"],
      HIT: ["hit.mp4"],
      HIT_PHYSICAL: ["hit_physical.mp4", "hit.mp4"],
      GUARD: ["guard.mp4"],
      DODGE: ["dodge.mp4", "guard.mp4"],
      FAINT: ["faint.mp4"],
      KO: ["ko.mp4"],
      "MID-AIR": ["mid-air.mp4", "mid_air.mp4"],

      VICTORY: Math.random() < 0.5
        ? ["victory.mp4", "victory2.mp4"]
        : ["victory2.mp4", "victory.mp4"]
    };

    return files[state] || [`${state.toLowerCase()}.mp4`];
  }

  function candidatePaths(rider, files) {
    const candidates = [];

    for (const item of files) {
      const file = String(item || "").trim();
      if (!file) continue;

      if (/^(blob:|data:|https?:)/i.test(file)) {
        candidates.push(file);
        continue;
      }

      if (file.includes("/")) {
        candidates.push(file);
        const base = file.split("/").pop();
        if (base) {
          candidates.push(
            `assets/videos/${rider}/${base}`,
            `assets/videos/${rider}_${base}`,
            `assets/videos/${base}`
          );
        }
        continue;
      }

      const filename = /\.(mp4|webm)$/i.test(file)
        ? file
        : `${file}.mp4`;

      const lower = filename.toLowerCase();

      candidates.push(
        `assets/videos/${rider}/${filename}`,
        `assets/videos/${rider}_${filename}`,
        `assets/videos/${filename}`
      );

      if (lower !== filename) {
        candidates.push(
          `assets/videos/${rider}/${lower}`,
          `assets/videos/${rider}_${lower}`,
          `assets/videos/${lower}`
        );
      }
    }

    return [...new Set(candidates)];
  }

  function scope(options = {}) {
    const capturedEpoch = epoch;
    const capturedGame = g.gameState;

    return () => (
      epoch === capturedEpoch &&
      g.gameState === capturedGame &&
      !options.signal?.aborted &&
      (
        typeof options.isCurrent !== "function" ||
        options.isCurrent()
      )
    );
  }

  function centerVisible(show) {
    visible(el("center-box"), show, "flex");

    for (const slot of SLOTS) {
      el(`${slot}-box`)?.classList.toggle("blanked", show);
    }

    // The battle banner already displays the action name.
    visible(el("center-action-label"), false);
  }

  function freezeSides() {
    for (const slot of SLOTS) {
      const task = tasks.get(slot);

      if (task?.background) {
        task.controller.abort();
        tasks.delete(slot);
      }

      if (!tasks.get(slot)) {
        pause(el(`${slot}-video`));
      }
    }
  }

  /**
   * Fires a callback at an exact video playback timestamp (in seconds).
   */
  function syncTimestamp(video, targetSeconds, callback) {
    if (!video || typeof callback !== "function") return;
    let fired = false;

    const onTimeUpdate = () => {
      if (!fired && video.currentTime >= targetSeconds) {
        fired = true;
        callback();
        video.removeEventListener("timeupdate", onTimeUpdate);
      }
    };

    video.addEventListener("timeupdate", onTimeUpdate);
  }

  /*
   * Reuses the persistent channel <video> element in the DOM so user-gesture
   * activation and compositor state are never lost across attempts.
   */
  function acquireVideo(task) {
    const id = task.channel === "center"
      ? "center-video"
      : `${task.channel}-video`;

    const video = el(id);
    if (!video) return null;

    clearVideoHandlers(video);
    pause(video);

    video.classList.remove("mirror-flip");
    video.classList.toggle("p2-mirror-palette", Boolean(task.mirrorPalette));
    prepareVideo(video);

    video.loop = Boolean(task.background);
    if (!video.loop) {
      video.removeAttribute("loop");
    }

    video.style.transform = task.transform;
    video.dataset.mediaRequest = String(task.id);
    video.dataset.mediaAttempt = String(task.attempt);

    task.video = video;

    visible(video, true);

    if (task.channel !== "center") {
      visible(el(`${task.channel}-sprite`), false);
    }

    return video;
  }

  /*
   * A single candidate attempt has exactly one completion path.
   */
  function attemptVideo(task, src) {
    task.attempt += 1;

    const attemptToken = task.attempt;
    const requestToken = String(task.id);
    const attemptString = String(attemptToken);

    return new Promise(resolve => {
      let video = null;
      let finished = false;
      let watchdog = null;
      let started = false;
      let playInFlight = false;
      let playRetries = 0;
      let lastTime = 0;
      let lastProgress = performance.now();

      const signal = task.controller.signal;

      const ownsVideoNode = () => (
        Boolean(video) &&
        video.dataset.mediaRequest === requestToken &&
        video.dataset.mediaAttempt === attemptString
      );

      const ownsAttempt = () => (
        !finished &&
        task.valid() &&
        task.attempt === attemptToken &&
        ownsVideoNode()
      );

      function complete(status, error = null) {
        if (finished) return;
        finished = true;

        if (watchdog !== null) {
          clearInterval(watchdog);
          watchdog = null;
        }

        signal.removeEventListener("abort", abort);

        if (ownsVideoNode()) {
          clearVideoHandlers(video);
          if (!task.background || status !== "playing") {
            pause(video);
          }
        }

        log("attempt finished", task.id, attemptToken, status, src);

        resolve({ status, src, error });
      }

      function abort() {
        complete("cancelled");
      }

      function failed(error) {
        if (!ownsAttempt()) {
          complete("cancelled");
          return;
        }

        if (error?.name === "AbortError") {
          if (!task.valid() || signal.aborted) {
            complete("cancelled", error);
            return;
          }

          // Transient play() interruption while loading: allow retry if not exhausted.
          if (playRetries < 3) {
            playRetries += 1;
            playInFlight = false;
            setTimeout(() => {
              if (ownsAttempt() && !started) {
                requestPlay();
              }
            }, 40);
            return;
          }

          complete("error", error);
        } else if (error?.name === "NotAllowedError") {
          // Ensure muted fallback and retry once before giving up as blocked.
          if (video && playRetries < 2) {
            playRetries += 1;
            playInFlight = false;
            video.muted = true;
            video.defaultMuted = true;
            video.setAttribute("muted", "");
            setTimeout(() => {
              if (ownsAttempt() && !started) {
                requestPlay();
              }
            }, 40);
            return;
          }
          complete("blocked", error);
        } else {
          complete("error", error);
        }
      }

      function markPlaying() {
        if (!ownsAttempt()) {
          complete("cancelled");
          return;
        }

        if (!started) {
          started = true;
          playInFlight = false;
          lastTime = video.currentTime;
          lastProgress = performance.now();

          preferredSources.set(task.cacheKey, src);

          log("playing", task.id, attemptToken, src);

          // Reaction hit audio SFX and visual glass shatter integration
          if (task.channel === "p1" || task.channel === "p2") {
            const srcLower = String(src || "").toLowerCase();
            const isHitPhysical = srcLower.includes("hit_physical");
            const isHit = !isHitPhysical && srcLower.includes("hit");

            if (isHitPhysical || isHit) {
              const moveDir = extractAttackDirection(task.moveObj);
              const isHeavy = Boolean(
                task.isSpecial ||
                task.heavy ||
                task.moveObj?.type === "S" ||
                moveDir === "S"
              );

              if (isHitPhysical) {
                syncTimestamp(video, 0.12, () => g.KFAudio?.playHitSFX(false));
              } else {
                syncTimestamp(video, 0.22, () => g.KFAudio?.playHitSFX(isHeavy));
              }

              const triggerCrack = g.triggerGlassCrack || g.UI?.triggerGlassCrack;
              if (typeof triggerCrack === "function") {
                triggerCrack(`${task.channel}-box`, isHeavy ? 350 : 150, null, isHeavy);
              }
            }
          }

          // Background loops resolve as soon as playback is active.
          if (task.background) {
            task.ready({ status: "playing", src });
            complete("playing");
          }
        }
      }

      function requestPlay() {
        if (!ownsAttempt() || started || playInFlight) return;
        playInFlight = true;

        try {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.then === "function") {
            playPromise.then(() => {
              playInFlight = false;
              if (!ownsAttempt()) {
                complete("cancelled");
                return;
              }
              if (!video.paused) {
                markPlaying();
              }
            }).catch(err => {
              playInFlight = false;
              if (!ownsAttempt()) {
                complete("cancelled");
                return;
              }
              // If already playing despite promise rejection, ignore.
              if (started || !video.paused) {
                markPlaying();
                return;
              }
              failed(err);
            });
          } else {
            playInFlight = false;
          }
        } catch (err) {
          playInFlight = false;
          failed(err);
        }
      }

      if (!task.valid()) {
        complete("cancelled");
        return;
      }

      signal.addEventListener("abort", abort, { once: true });

      try {
        video = acquireVideo(task);

        if (!video) {
          complete("unavailable");
          return;
        }

        video.onloadeddata = () => {
          if (!ownsAttempt()) return;
          requestPlay();
        };

        video.oncanplay = () => {
          if (!ownsAttempt()) return;
          requestPlay();
        };

        video.oncanplaythrough = () => {
          if (!ownsAttempt()) return;
          requestPlay();
        };

        video.onplaying = () => {
          markPlaying();
        };

        video.ontimeupdate = () => {
          if (!ownsAttempt()) return;
          if (video.currentTime > 0 && !started) {
            markPlaying();
          }
          if (video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            lastProgress = performance.now();
          }
        };

        video.onended = () => {
          if (!ownsAttempt()) {
            complete("cancelled");
            return;
          }

          if (!task.background) {
            complete("ended");
          }
        };

        video.onerror = () => {
          failed(video.error || new Error("Video loading failed."));
        };

        watchdog = setInterval(() => {
          if (!ownsAttempt()) {
            complete("cancelled");
            return;
          }

          const now = performance.now();

          // Do not count a backgrounded tab as a playback stall.
          if (document.hidden) {
            lastProgress = now;
            lastTime = video.currentTime;
            return;
          }

          if (video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            lastProgress = now;
          }

          if (
            started &&
            !task.background &&
            video.ended
          ) {
            complete("ended");
            return;
          }

          // If browser paused a foreground clip mid-playback without ending, resume it.
          if (
            started &&
            !task.background &&
            video.paused &&
            !video.ended &&
            !playInFlight
          ) {
            requestPlay();
          }

          const limit = started
            ? task.stallMs
            : positive(CONFIG.LOAD_TIMEOUT_MS, 7000);

          if (now - lastProgress >= limit) {
            const error = new Error(
              started ? "Video playback stalled." : "Video loading timed out."
            );

            complete(
              started && !task.background ? "timeout" : "error",
              error
            );
          }
        }, 200);

        // Preloader hook: use pre-buffered RAM Blob URL when available
        const resolvedSrc = g.KFVideoPreloader?.resolve(src) || src;
        video.src = resolvedSrc;
        video.load();
      } catch (error) {
        failed(error);

        if (!finished && !video) complete("error", error);
      }
    });
  }

  function attemptImage(task, src) {
    task.attempt += 1;

    const attemptToken = task.attempt;

    return new Promise(resolve => {
      const image = new Image();
      const signal = task.controller.signal;

      let finished = false;
      let timer = null;

      function complete(status) {
        if (finished) return;
        finished = true;

        if (timer !== null) clearTimeout(timer);

        image.onload = null;
        image.onerror = null;
        signal.removeEventListener("abort", abort);

        resolve({ status, src });
      }

      function abort() {
        complete("cancelled");
      }

      function current() {
        return (
          !finished &&
          task.valid() &&
          task.attempt === attemptToken
        );
      }

      if (!current()) {
        complete("cancelled");
        return;
      }

      signal.addEventListener("abort", abort, { once: true });

      image.onload = () => {
        if (!current()) {
          complete("cancelled");
          return;
        }

        const sprite = el(`${task.channel}-sprite`);

        if (!sprite) {
          complete("unavailable");
          return;
        }

        sprite.onload = null;
        sprite.onerror = null;
        sprite.src = src;
        sprite.classList.add("rider-media");
        sprite.classList.toggle("p2-mirror-palette", Boolean(task.mirrorPalette));
        sprite.style.transform = task.transform;

        pause(el(`${task.channel}-video`));
        visible(el(`${task.channel}-video`), false);
        visible(sprite, true);

        complete("image");
      };

      image.onerror = () => {
        complete(current() ? "error" : "cancelled");
      };

      timer = setTimeout(
        () => complete(current() ? "error" : "cancelled"),
        positive(CONFIG.IMAGE_TIMEOUT_MS, 4000)
      );

      image.src = src;
    });
  }

  function runChannel(channel, spec) {
    const previous = tasks.get(channel);
    if (previous) {
      previous.controller.abort();
      tasks.delete(channel);
    }

    const controller = new AbortController();

    let resolveReady;
    const readyPromise = new Promise(resolve => {
      resolveReady = resolve;
    });

    const slot = spec.slot || channel;

    const task = {
      id: ++requestNumber,
      attempt: 0,
      channel,
      slot,
      mirrorPalette: isP2MirrorPalette(slot),
      background: !!spec.background,
      controller,
      video: null,
      transform: spec.transform,
      cacheKey: spec.cacheKey,
      identity: spec.identity,
      moveObj: spec.moveObj || null,
      isSpecial: Boolean(spec.isSpecial),
      heavy: Boolean(spec.heavy),
      stallMs: positive(
        spec.stallMs,
        positive(CONFIG.STALL_TIMEOUT_MS, 8000)
      ),
      ready: resolveReady,
      readyPromise,
      valid: null
    };

    task.valid = () => (
      tasks.get(channel) === task &&
      !controller.signal.aborted &&
      spec.valid()
    );

    tasks.set(channel, task);

    const externalAbort = () => controller.abort();

    spec.signal?.addEventListener("abort", externalAbort, { once: true });

    if (spec.signal?.aborted) controller.abort();

    const ownershipTimer = setInterval(() => {
      if (!task.valid()) controller.abort();
    }, 100);

    task.done = (async () => {
      let result = { status: "cancelled" };

      try {
        const candidates = [...spec.candidates];
        const preferred = preferredSources.get(task.cacheKey);
        const preferredIndex = candidates.indexOf(preferred);

        if (preferredIndex > 0) {
          candidates.splice(preferredIndex, 1);
          candidates.unshift(preferred);
        }

        for (const src of candidates) {
          if (!task.valid()) {
            result = { status: "cancelled" };
            return result;
          }

          result = await attemptVideo(task, src);

          // If a preloaded Blob or network clip stalled/errored, evict Blob and retry once directly
          if (result.status === "error" && task.valid()) {
            const wasBlob = /^blob:/i.test(g.KFVideoPreloader?.resolve(src) || "");
            if (wasBlob) {
              g.KFVideoPreloader?.evict?.(src);
            }
            releaseVideoBuffer(task.video);
            await new Promise(r => setTimeout(r, 250));
            if (task.valid()) {
              result = await attemptVideo(task, src);
            }
          }

          if (result.status === "error") {
            if (preferredSources.get(task.cacheKey) === src) {
              preferredSources.delete(task.cacheKey);
            }

            // Only this loop advances the candidate list.
            continue;
          }

          if (
            result.status === "playing" ||
            result.status === "ended" ||
            result.status === "cancelled" ||
            result.status === "timeout"
          ) {
            return result;
          }

          // Autoplay restriction or missing DOM:
          // do not misclassify every filename as missing.
          break;
        }

        if (!task.valid()) {
          result = { status: "cancelled" };
          return result;
        }

        console.warn(
          "[KFMedia] Video unavailable; using a portrait or skipping.",
          { channel, candidates: spec.candidates, result }
        );

        if (channel !== "center") {
          const images = [
            `assets/images/icons/${spec.rider}.png`,
            `assets/images/${spec.rider}.png`
          ];

          for (const src of images) {
            result = await attemptImage(task, src);

            if (result.status !== "error") return result;
          }
        }

        result = { status: "unavailable" };
        return result;
      } catch (error) {
        console.warn("[KFMedia] Media request failed:", error);

        result = {
          status: controller.signal.aborted
            ? "cancelled"
            : "unavailable",
          error
        };

        return result;
      } finally {
        clearInterval(ownershipTimer);

        spec.signal?.removeEventListener("abort", externalAbort);

        // Keep background loop alive in the DOM after attemptVideo resolves "playing".
        if (!task.background || result.status !== "playing") {
          controller.abort();
          if (tasks.get(channel) === task) {
            tasks.delete(channel);
          }
        }

        resolveReady(result);
      }
    })();

    return task.background ? readyPromise : task.done;
  }

  function enqueueForeground(work, options = {}) {
    const valid = scope(options);

    pendingForeground += 1;
    freezeSides();

    const job = queue.then(async () => {
      if (!valid()) return { status: "cancelled" };

      freezeSides();
      return work(valid);
    }).catch(error => {
      console.warn("[KFMedia] Foreground request failed:", error);
      return { status: "unavailable", error };
    });

    const completed = job.finally(() => {
      pendingForeground -= 1;
    });

    // A failed job must not poison the queue.
    queue = completed.then(
      () => undefined,
      () => undefined
    );

    return completed;
  }

  function playReactionVideo(slot, stateType = "HIT", options = {}) {
    if (!SLOTS.includes(slot)) {
      return Promise.resolve({ status: "unavailable" });
    }

    const attackerSlot = slot === "p1" ? "p2" : "p1";
    const recentAttack = lastAttackBySlot[attackerSlot];
    const state = normalizedState(slot, stateType, options);

    // Consume the attacker's cached attack context once the defender reacts
    if (lastAttackBySlot[attackerSlot]) {
      lastAttackBySlot[attackerSlot] = null;
    }

    const rider = riderFor(slot);
    const files = filesForState(state);
    const transform = getTransformFlip(playerFor(slot), slot);
    const attackMoveObj =
      options?.moveObj ||
      options?.move ||
      recentAttack?.moveObj ||
      null;

    return enqueueForeground(valid => runChannel(slot, {
      slot,
      rider,
      candidates: candidatePaths(rider, files),
      cacheKey: `${rider}|reaction|${state}`,
      identity: `${rider}|${state}`,
      background: false, // Even FAINT must end when used as a reaction.
      transform,
      moveObj: attackMoveObj,
      isSpecial: Boolean(options?.isSpecial || recentAttack?.options?.isSpecial),
      heavy: Boolean(options?.heavy || recentAttack?.options?.heavy),
      stallMs: options?.stallMs,
      signal: options?.signal,
      valid
    }), options);
  }

  function updateCharacterMedia(slot, stateType = "IDLE", options = {}) {
    if (!SLOTS.includes(slot)) {
      return Promise.resolve({ status: "unavailable" });
    }

    const state = normalizedState(slot, stateType, options);
    const isBackground = ["IDLE", "FAINT", "MID-AIR"].includes(state);

    if (!isBackground || options?.once === true) {
      return playReactionVideo(slot, state, options);
    }

    // Do not let unrelated idle updates interrupt a combat sequence.
    if (
      pendingForeground > 0 ||
      g.gameState?.roundPhase === "RESOLUTION"
    ) {
      return Promise.resolve({ status: "deferred" });
    }

    const rider = riderFor(slot);
    const identity = `${rider}|${state}`;
    const existing = tasks.get(slot);

    if (
      existing?.background &&
      existing.identity === identity &&
      existing.valid() &&
      existing.video &&
      !existing.video.paused
    ) {
      existing.video.classList.toggle("p2-mirror-palette", isP2MirrorPalette(slot));
      return existing.readyPromise;
    }

    const baseValid = scope(options);

    return runChannel(slot, {
      slot,
      rider,
      candidates: candidatePaths(rider, filesForState(state)),
      cacheKey: `${rider}|background|${state}`,
      identity,
      background: true,
      transform: getTransformFlip(playerFor(slot), slot),
      stallMs: options?.stallMs,
      signal: options?.signal,
      valid: () => (
        baseValid() &&
        pendingForeground === 0 &&
        g.gameState?.roundPhase !== "RESOLUTION"
      )
    });
  }

  function playCenterVideo(
    slot,
    videoFile,
    actionName = "",
    maxDurationMs = null,
    moveObj = null,
    options = {}
  ) {
    if (!videoFile) {
      return Promise.resolve({ status: "unavailable" });
    }

    // Record the attacker's move so the subsequent defender hit reaction knows if it was a D attack
    if (SLOTS.includes(slot)) {
      lastAttackBySlot[slot] = {
        slot,
        videoFile,
        actionName,
        moveObj,
        options,
        time: performance.now()
      };
    }

    const rider = riderFor(slot);
    const transform = getTransformFlip(playerFor(slot), slot, moveObj);

    // Shout localized Japanese move callout when special attack begins
    const localizedMove = typeof g.localizeBattleText === "function"
      ? g.localizeBattleText(actionName)
      : actionName;

    if (g.KFAudio?.shout && localizedMove) {
      g.KFAudio.shout(localizedMove, "ja-JP");
    }

    return enqueueForeground(async valid => {
      if (!el("center-box") || !el("center-video")) {
        return { status: "unavailable" };
      }

      if (SLOTS.includes(slot)) {
        lastAttackBySlot[slot] = {
          slot,
          videoFile,
          actionName,
          moveObj,
          options,
          time: performance.now()
        };
      }

      const owner = Symbol("center-request");
      centerOwner = owner;

      centerVisible(true);
      log("center action", actionName);

      try {
        return await runChannel("center", {
          slot,
          rider,
          candidates: candidatePaths(rider, [videoFile]),
          cacheKey: `${rider}|action|${videoFile}`,
          identity: `${rider}|${videoFile}`,
          background: false,
          transform,
          moveObj,

          // Compatibility argument now acts as a no-progress timeout.
          // A healthy clip longer than 8 seconds is not cut short.
          stallMs: options?.stallMs ?? maxDurationMs,

          signal: options?.signal,
          valid
        });
      } finally {
        // Release hardware decoder slot after every center action clip
        releaseVideoBuffer(el("center-video"));

        if (centerOwner === owner) {
          centerOwner = null;
          centerVisible(false);
        }

        // Intentionally NO updateCharacterMedia(..., "IDLE") here.
      }
    }, options);
  }

  function cancelAll() {
    // Invalidates active AND queued requests.
    epoch += 1;
    lastAttackBySlot.p1 = null;
    lastAttackBySlot.p2 = null;

    for (const task of tasks.values()) {
      task.controller.abort();
    }
    tasks.clear();

    for (const id of VIDEO_IDS) {
      const video = el(id);
      if (!video) continue;

      video.classList.remove("p2-mirror-palette");
      releaseVideoBuffer(video);
    }

    centerOwner = null;
    centerVisible(false);
  }

  function hideCenterScreen() {
    if (pendingForeground > 0 && g.gameState?.roundPhase === "RESOLUTION") {
      return;
    }

    const centerTask = tasks.get("center");
    if (centerTask) {
      centerTask.controller.abort();
      tasks.delete("center");
    }

    const video = el("center-video");
    if (video) {
      video.classList.remove("p2-mirror-palette");
      releaseVideoBuffer(video);
    }

    centerOwner = null;
    centerVisible(false);
  }

  function unlockMobileVideos() {
    document.querySelectorAll("video").forEach(prepareVideo);
    return Promise.resolve();
  }

  function status() {
    return {
      version: VERSION,
      pendingForeground,
      active: [...tasks.values()].map(task => ({
        request: task.id,
        attempt: task.attempt,
        channel: task.channel,
        background: task.background,
        source: task.video?.currentSrc || task.video?.src || ""
      })),
      playing: VIDEO_IDS.filter(id => {
        const video = el(id);
        return video && !video.paused && !video.ended;
      })
    };
  }

  g.getTransformFlip = getTransformFlip;
  g.updateCharacterMedia = updateCharacterMedia;
  g.playReactionVideo = playReactionVideo;
  g.playCenterVideo = playCenterVideo;
  g.hideCenterScreen = hideCenterScreen;
  g.unlockMobileVideos = unlockMobileVideos;

  g.KFMedia = {
    VERSION,
    freezeSides,
    cancelAll,
    status
  };

  for (const id of VIDEO_IDS) prepareVideo(el(id));

  g.addEventListener("pagehide", cancelAll);
})(window);
