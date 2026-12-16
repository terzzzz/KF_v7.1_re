/*
 * js/vs_loader.js
 * 1. VS Pre-Match Loading Screen (loads P1 & P2 videos + RIDER-tier matrix if needed -> Press Any Key)
 * 2. Pre-Match Slogan Intro ("LET THE SPAR BEGIN!" -> "FIGHT!") before Turn 1
 * 3. 6th, 7th, and 8th second Turn-Timer Warning SFX + Visual Pulse
 * 4. Simple Draw Game Announcement & Return to Character Selection (VS Mode)
 */
(function (g) {
  "use strict";

  const I18N = {
    en: {
      loadingMedia: "LOADING BATTLE FOOTAGE…",
      loadingRival: "CALIBRATING RIVAL…",
      readyPrompt: "PRESS ANY KEY OR CLICK TO START",
      slogan1: "LET THE SPAR BEGIN!",
      slogan2: "FIGHT!",
      drawTitle: "DRAW GAME",
      drawSub: "50 TURNS REACHED — RETURNING TO CHARACTER SELECT"
    },
    ja: {
      loadingMedia: "バトル映像を読み込み中…",
      loadingRival: "対戦相手を準備中…",
      readyPrompt: "いずれかのキーを押すかクリックして開始",
      slogan1: "準備！",
      slogan2: "手合わせ開始！",
      drawTitle: "DRAW GAME",
      drawSub: "50ターン経過 — キャラクター選択へ戻ります"
    },
    zh: {
      loadingMedia: "正在載入戰鬥影片…",
      loadingRival: "正在準備對手資料…",
      readyPrompt: "按任意鍵或點擊螢幕開始",
      slogan1: "準備！",
      slogan2: "切磋開始！",
      drawTitle: "DRAW GAME",
      drawSub: "已達 50 回合上限 — 返回角色選擇畫面"
    }
  };

  let audioCtx = null;

  function getLang() {
    const l = String(g.gameLang || document.documentElement?.lang || "en").toLowerCase();
    if (l.startsWith("zh")) return "zh";
    if (l.startsWith("ja")) return "ja";
    return "en";
  }

  function L() {
    return I18N[getLang()] || I18N.en;
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function riderDisplayName(rider) {
    if (!rider) return "";
    if (typeof g.UI?.riderName === "function") {
      const name = g.UI.riderName(rider);
      if (name) return name;
    }
    return rider.name || String(rider.id || "").toUpperCase();
  }

  /* =========================================================================
   * Web Audio Arcade SFX (Slogan Intro + 6th / 7th / 8th Second Warnings)
   * ========================================================================= */
  function getAudioCtx() {
    const Ctx = g.AudioContext || g.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({ freq = 660, freqEnd = null, duration = 0.12, type = "triangle", gainPeak = 0.22 } = {}) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;

      const volScale = typeof g.currentVolume === "number" && Number.isFinite(g.currentVolume)
        ? Math.max(0.15, Math.min(1, g.currentVolume * 1.4))
        : 0.6;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak * volScale, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {}
  }

  function playSloganSFX(beat) {
    if (beat === 1) {
      // Ready wind-up sweep
      playTone({ freq: 440, freqEnd: 880, duration: 0.24, type: "triangle", gainPeak: 0.22 });
    } else {
      // Spar ignition chord
      playTone({ freq: 880, freqEnd: 1320, duration: 0.28, type: "sawtooth", gainPeak: 0.20 });
      setTimeout(() => playTone({ freq: 1175, duration: 0.22, type: "triangle", gainPeak: 0.18 }), 70);
    }
  }

  function playTimerWarningSFX(elapsedSec) {
    if (elapsedSec === 6) {
      playTone({ freq: 740, duration: 0.09, type: "square", gainPeak: 0.14 });
    } else if (elapsedSec === 7) {
      playTone({ freq: 988, duration: 0.09, type: "square", gainPeak: 0.18 });
      setTimeout(() => playTone({ freq: 988, duration: 0.08, type: "square", gainPeak: 0.16 }), 110);
    } else if (elapsedSec === 8) {
      playTone({ freq: 1175, freqEnd: 520, duration: 0.24, type: "sawtooth", gainPeak: 0.22 });
    }
  }

  /* =========================================================================
   * Shared Styles
   * ========================================================================= */
  function injectStyles() {
    if (document.getElementById("kf-vs-loader-styles")) return;
    const style = document.createElement("style");
    style.id = "kf-vs-loader-styles";
    style.textContent = `
      #kf-vs-loader-screen {
        position: fixed; inset: 0; z-index: 9800;
        background:
          radial-gradient(circle at 22% 45%, rgba(0, 240, 255, 0.22) 0%, transparent 48%),
          radial-gradient(circle at 78% 45%, rgba(255, 42, 109, 0.22) 0%, transparent 48%),
          linear-gradient(180deg, #060911 0%, #0b1120 60%, #05070e 100%);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 20px; box-sizing: border-box; color: #f8fafc;
        font-family: var(--kf-font-ui, 'Chakra Petch', 'Noto Sans JP', 'Noto Sans TC', system-ui, sans-serif);
      }
      .kf-vsl-card {
        width: min(94vw, 760px);
        background: rgba(11, 16, 30, 0.92);
        border: 2px solid rgba(0, 240, 255, 0.5);
        border-radius: 18px;
        padding: 26px 22px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.85), 0 0 32px rgba(0, 240, 255, 0.2);
        display: flex; flex-direction: column; align-items: center; gap: 18px;
      }
      .kf-vsl-matchup {
        width: 100%; display: grid; grid-template-columns: 1fr auto 1fr;
        align-items: center; gap: 14px; text-align: center;
      }
      .kf-vsl-fighter {
        display: flex; flex-direction: column; align-items: center; gap: 8px;
      }
      .kf-vsl-fighter img {
        width: clamp(92px, 18vw, 148px); height: clamp(92px, 18vw, 148px);
        object-fit: contain; border-radius: 14px;
        background: rgba(6, 10, 20, 0.9); padding: 6px;
      }
      .kf-vsl-fighter.is-p1 img { border: 2px solid #00f0ff; box-shadow: 0 0 20px rgba(0, 240, 255, 0.35); }
      .kf-vsl-fighter.is-p2 img { border: 2px solid #ff2a6d; box-shadow: 0 0 20px rgba(255, 42, 109, 0.35); }
      .kf-vsl-name {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(0.85rem, 2vw, 1.12rem); font-weight: 900; letter-spacing: 0.06em;
      }
      .kf-vsl-vs {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(1.6rem, 4vw, 2.5rem); font-weight: 900; font-style: italic;
        color: #ffd166; text-shadow: 0 0 18px rgba(255, 209, 102, 0.65);
      }
      .kf-vsl-progress-wrap { width: 100%; max-width: 520px; }
      .kf-vsl-status-row {
        display: flex; justify-content: space-between; align-items: center;
        margin-bottom: 6px; font-size: 0.82rem; font-weight: 700; letter-spacing: 0.1em;
        color: #cbd5e1; font-family: var(--kf-font-display, 'Orbitron', sans-serif);
      }
      .kf-vsl-bar {
        width: 100%; height: 14px; border-radius: 999px;
        background: #060a14; border: 1.5px solid rgba(0, 240, 255, 0.55);
        overflow: hidden; padding: 2px; box-sizing: border-box;
      }
      .kf-vsl-fill {
        width: 4%; height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #00c8ff 0%, #7df9ff 50%, #ffd166 100%);
        transition: width 0.18s ease-out;
      }
      .kf-vsl-press-key {
        margin-top: 6px; padding: 12px 26px; border-radius: 999px;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(0.85rem, 2vw, 1.05rem); font-weight: 900; letter-spacing: 0.12em;
        color: #160c00; background: linear-gradient(180deg, #ffe58f 0%, #ffae00 100%);
        border: 2px solid #fff3c4; box-shadow: 0 0 24px rgba(255, 209, 102, 0.65);
        cursor: pointer; animation: kfVslPulse 1.15s ease-in-out infinite;
      }
      @keyframes kfVslPulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 18px rgba(255, 209, 102, 0.55); }
        50% { transform: scale(1.04); box-shadow: 0 0 32px rgba(255, 209, 102, 0.95); }
      }

      /* === Pre-Match Slogan & Draw Announcement Overlay === */
      #kf-battle-callout-overlay {
        position: fixed; inset: 0; z-index: 9700;
        background: rgba(4, 7, 15, 0.62);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        gap: 10px; padding: 16px; text-align: center;
        pointer-events: all;
      }
      .kf-callout-main {
        font-family: var(--kf-font-display, 'Orbitron', 'Noto Sans JP', 'Noto Sans TC', sans-serif);
        font-size: clamp(2.1rem, 8.2vw, 4.8rem); font-weight: 900; font-style: italic;
        letter-spacing: 0.08em;
        color: #7df9ff;
        text-shadow: 0 0 28px rgba(0, 240, 255, 0.85), 0 6px 20px rgba(0, 0, 0, 0.95);
        animation: kfCdPop 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .kf-callout-main.is-gold {
        color: #ffd166;
        text-shadow: 0 0 34px rgba(255, 209, 102, 0.95), 0 6px 24px rgba(0, 0, 0, 0.95);
      }
      .kf-callout-sub {
        font-family: var(--kf-font-ui, 'Chakra Petch', 'Noto Sans JP', 'Noto Sans TC', sans-serif);
        font-size: clamp(0.9rem, 2.2vw, 1.2rem); font-weight: 700;
        letter-spacing: 0.14em; color: #e2e8f0;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.95);
      }
      @keyframes kfCdPop {
        0% { transform: scale(1.55); opacity: 0; }
        40% { transform: scale(0.96); opacity: 1; }
        100% { transform: scale(1); opacity: 1; }
      }

      /* === Timer Urgent Pulse (6th–8th sec) === */
      #turn-timer.kf-timer-urgent {
        color: #ff4d6d !important;
        text-shadow: 0 0 14px rgba(255, 77, 109, 0.85) !important;
        animation: kfTimerShake 0.32s ease-in-out;
      }
      @keyframes kfTimerShake {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.16); }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  /* =========================================================================
   * 1. VS Pre-Match Loading Screen -> Press Any Key
   * ========================================================================= */
  async function runLoadingScreen(matchConfig) {
    injectStyles();
    const t = L();
    const p1 = matchConfig?.p1Rider || { id: "ichigo", name: "Kamen Rider Ichigo", icon: "assets/images/icons/ichigo.png" };
    const p2 = matchConfig?.p2Rider || { id: "nigo", name: "Kamen Rider Nigo", icon: "assets/images/icons/nigo.png" };
    const isMirror = p1.id === p2.id;

    document.getElementById("kf-vs-loader-screen")?.remove();

    const screen = document.createElement("div");
    screen.id = "kf-vs-loader-screen";
    screen.innerHTML = `
      <div class="kf-vsl-card">
        <div class="kf-vsl-matchup">
          <div class="kf-vsl-fighter is-p1">
            <img src="${escapeHtml(p1.icon)}" alt="${escapeHtml(riderDisplayName(p1))}">
            <div class="kf-vsl-name">${escapeHtml(riderDisplayName(p1))}</div>
          </div>
          <div class="kf-vsl-vs">VS</div>
          <div class="kf-vsl-fighter is-p2">
            <img class="${isMirror ? "p2-mirror-palette" : ""}" src="${escapeHtml(p2.icon)}" alt="${escapeHtml(riderDisplayName(p2))}">
            <div class="kf-vsl-name">${escapeHtml(riderDisplayName(p2))}</div>
          </div>
        </div>

        <div class="kf-vsl-progress-wrap">
          <div class="kf-vsl-status-row">
            <span id="kf-vsl-status">${escapeHtml(t.loadingMedia)}</span>
            <span id="kf-vsl-pct">0%</span>
          </div>
          <div class="kf-vsl-bar">
            <div id="kf-vsl-fill" class="kf-vsl-fill"></div>
          </div>
        </div>

        <button type="button" id="kf-vsl-ready-btn" class="kf-vsl-press-key" hidden>
          ${escapeHtml(t.readyPrompt)}
        </button>
      </div>
    `;
    document.body.appendChild(screen);

    const statusEl = screen.querySelector("#kf-vsl-status");
    const pctEl = screen.querySelector("#kf-vsl-pct");
    const fillEl = screen.querySelector("#kf-vsl-fill");
    const readyBtn = screen.querySelector("#kf-vsl-ready-btn");

    const setProgress = (pct, label) => {
      const val = Math.max(0, Math.min(100, Math.round(pct)));
      if (fillEl) fillEl.style.width = `${val}%`;
      if (pctEl) pctEl.textContent = `${val}%`;
      if (label && statusEl) statusEl.textContent = label;
    };

    const needsMatrix =
      (matchConfig?.p1IsCPU && String(matchConfig.p1Difficulty).toLowerCase() === "rider") ||
      (matchConfig?.p2IsCPU && String(matchConfig.p2Difficulty).toLowerCase() === "rider");

    const videoWeight = needsMatrix ? 85 : 100;

    if (g.KFVideoPreloader?.preloadMatchup) {
      await g.KFVideoPreloader.preloadMatchup(p1.id, p2.id, {
        maxWaitMs: 12000,
        onProgress: (done, total) => {
          const ratio = total > 0 ? done / total : 1;
          setProgress(ratio * videoWeight, t.loadingMedia);
        }
      });
    } else {
      setProgress(videoWeight, t.loadingMedia);
    }

    if (needsMatrix) {
      setProgress(videoWeight + 5, t.loadingRival);
      try {
        const jobs = [];
        if (g.MatrixStorage?.loadMatchupMatrix) {
          if (matchConfig.p1IsCPU && String(matchConfig.p1Difficulty).toLowerCase() === "rider") {
            jobs.push(g.MatrixStorage.loadMatchupMatrix(p1.id, p2.id));
          }
          if (matchConfig.p2IsCPU && String(matchConfig.p2Difficulty).toLowerCase() === "rider") {
            jobs.push(g.MatrixStorage.loadMatchupMatrix(p2.id, p1.id));
          }
        }
        if (g.SoulAgent?.ready) {
          jobs.push(g.SoulAgent.ready());
        }
        await Promise.race([
          Promise.allSettled(jobs),
          new Promise(r => setTimeout(r, 8000))
        ]);
      } catch (_) {}
    }

    setProgress(100, "READY");
    if (readyBtn) readyBtn.hidden = false;

    await new Promise(resolve => {
      let done = false;
      const finish = (ev) => {
        if (done) return;
        if (ev?.type === "keydown" && ["Shift", "Control", "Alt", "Meta"].includes(ev.key)) return;
        done = true;
        if (ev?.preventDefault) ev.preventDefault();
        g.removeEventListener("keydown", finish, true);
        screen.removeEventListener("pointerdown", finish, true);
        getAudioCtx();
        if (typeof g.unlockMobileVideos === "function") g.unlockMobileVideos();
        screen.remove();
        resolve();
      };

      setTimeout(() => {
        g.addEventListener("keydown", finish, true);
        screen.addEventListener("pointerdown", finish, true);
      }, 180);
    });
  }

  /* =========================================================================
   * 2. Pre-Match Slogan Overlay ("LET THE SPAR BEGIN!" -> "FIGHT!")
   * ========================================================================= */
  async function playBattleSlogan() {
    injectStyles();
    document.getElementById("kf-battle-callout-overlay")?.remove();
    const t = L();

    const overlay = document.createElement("div");
    overlay.id = "kf-battle-callout-overlay";
    document.body.appendChild(overlay);

    const beats = [
      { label: t.slogan1, beat: 1, ms: 950, isGold: false },
      { label: t.slogan2, beat: 2, ms: 850, isGold: true }
    ];

    for (const item of beats) {
      overlay.innerHTML = `<div class="kf-callout-main ${item.isGold ? "is-gold" : ""}">${escapeHtml(item.label)}</div>`;
      playSloganSFX(item.beat);
      await new Promise(r => setTimeout(r, item.ms));
    }

    overlay.remove();
  }

  /* =========================================================================
   * 3. Simple Draw Game Announcement -> Return to Character Selection (VS)
   * ========================================================================= */
  async function showDrawAnnouncement(subtitleText = "") {
    injectStyles();
    document.getElementById("kf-battle-callout-overlay")?.remove();
    const t = L();

    const overlay = document.createElement("div");
    overlay.id = "kf-battle-callout-overlay";
    overlay.innerHTML = `
      <div class="kf-callout-main is-gold">${escapeHtml(t.drawTitle)}</div>
      ${subtitleText ? `<div class="kf-callout-sub">${escapeHtml(subtitleText)}</div>` : ""}
    `;
    document.body.appendChild(overlay);
    playTone({ freq: 520, freqEnd: 390, duration: 0.32, type: "triangle", gainPeak: 0.22 });

    await new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        overlay.removeEventListener("pointerdown", finish);
        overlay.remove();
        resolve();
      };
      const timer = setTimeout(finish, 2200);
      overlay.addEventListener("pointerdown", finish);
    });
  }

  async function handleVsDrawReturn() {
    const t = L();
    await showDrawAnnouncement(t.drawSub);

    if (g.MatchManager?.stop) g.MatchManager.stop();
    if (g.KFMedia?.cancelAll) g.KFMedia.cancelAll();
    if (g.gameState) g.gameState.roundPhase = "IDLE";

    document.querySelectorAll("video").forEach(v => {
      try { v.pause(); } catch (_) {}
    });

    if (typeof g.hideCenterScreen === "function") g.hideCenterScreen();
    if (g.UI) {
      if (typeof g.UI.hideBattleScoreboard === "function") g.UI.hideBattleScoreboard();
      g.UI.showBattleBanner("");
      g.UI.showActionBanner("");
    }
    const defaultSb = document.getElementById("kf-battle-scoreboard");
    if (defaultSb) {
      defaultSb.hidden = true;
      defaultSb.style.display = "none";
    }

    if (typeof g.stopBattleBGM === "function") g.stopBattleBGM();

    const battleScreen = document.getElementById("battle-screen");
    const transitionScreen = document.getElementById("match-transition-screen");
    const selectScreen = document.getElementById("vs-select-screen");

    if (battleScreen) {
      battleScreen.hidden = true;
      battleScreen.style.display = "none";
    }
    if (transitionScreen) {
      transitionScreen.hidden = true;
      transitionScreen.style.display = "none";
    }
    if (g.vsSelectionState) g.vsSelectionState.step = 1;
    if (selectScreen) {
      selectScreen.hidden = false;
      selectScreen.style.display = "";
    }
    if (typeof g.updateSelectionUI === "function") g.updateSelectionUI();
    if (typeof g.playSelectionBGM === "function") g.playSelectionBGM();
  }

  /* =========================================================================
   * 4. Auto-Watcher for #turn-timer (Fires SFX at 6th, 7th, and 8th Second)
   * ========================================================================= */
  let timerObserver = null;
  let fired6 = false;
  let fired7 = false;
  let fired8 = false;

  function resetTurnTimerAlerts() {
    fired6 = false;
    fired7 = false;
    fired8 = false;
    document.getElementById("turn-timer")?.classList.remove("kf-timer-urgent");
  }

  function installTurnTimerWatcher() {
    if (timerObserver) return;
    const timerEl = document.getElementById("turn-timer");
    if (!timerEl || typeof MutationObserver === "undefined") return;

    timerObserver = new MutationObserver(() => {
      const text = String(timerEl.textContent || "");
      const m = text.match(/(\d+(?:\.\d+)?)\s*s/i);
      if (!m) {
        resetTurnTimerAlerts();
        return;
      }

      const rem = parseFloat(m[1]);
      if (!Number.isFinite(rem)) return;

      if (rem > 3.5) {
        resetTurnTimerAlerts();
        return;
      }

      if (rem <= 2.05 && rem > 1.05 && !fired6) {
        fired6 = true;
        timerEl.classList.add("kf-timer-urgent");
        playTimerWarningSFX(6);
      } else if (rem <= 1.05 && rem > 0.05 && !fired7) {
        fired7 = true;
        timerEl.classList.remove("kf-timer-urgent");
        void timerEl.offsetWidth;
        timerEl.classList.add("kf-timer-urgent");
        playTimerWarningSFX(7);
      } else if (rem <= 0.05 && !fired8) {
        fired8 = true;
        playTimerWarningSFX(8);
      }
    });

    timerObserver.observe(timerEl, { childList: true, characterData: true, subtree: true });
  }

  document.addEventListener("DOMContentLoaded", installTurnTimerWatcher);

  g.KFMatchIntro = {
    runLoadingScreen,
    playBattleSlogan,
    playRoundOneCountdown: playBattleSlogan,
    showDrawAnnouncement,
    handleVsDrawReturn,
    playTimerWarningSFX,
    resetTurnTimerAlerts,
    installTurnTimerWatcher
  };
})(window);
