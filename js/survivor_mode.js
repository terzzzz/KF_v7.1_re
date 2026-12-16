/* js/survivor_mode.js
- Main Mode Menu (VS Mode / Survivor Mode) & Survivor Gauntlet Engine
- Trilingual (EN / JA / ZH), 70% lost-LP recovery per win, non-mirror gauntlet,
- P1 match score prompt, global Top 100 Scoreboard sign-in on win OR loss,
- final Congratulations screen -> Credits.
 */
(function (g) {
  "use strict";

  const RIDER_READY_IDS = new Set([
    "ichigo",
    "nigo",
    "v3",
    "riderman",
    "x",
    "amazon",
    "stronger"
  ]);

  // Temporarily disabled in live game while videos are still in progress.
  const DISABLED_LIVE_RIDER_IDS = new Set([
    "skyrider",
    "super_1"
  ]);

  const DIFF_OPTIONS = ["easy", "balanced", "defensive", "master", "rider"];

  const DIFF_MULTIPLIERS = Object.freeze({
    easy: 1.0,
    balanced: 1.25,
    defensive: 1.5,
    master: 2.0,
    soul: 2.0,
    rider: 2.5
  });

  const EXTRA_RIDER_NAMES = Object.freeze({
    en: {
      ichigo: "Kamen Rider Ichigo",
      nigo: "Kamen Rider Nigo",
      v3: "Kamen Rider V3",
      riderman: "Riderman",
      x: "Kamen Rider X",
      amazon: "Kamen Rider Amazon",
      stronger: "Kamen Rider Stronger",
      skyrider: "Kamen Rider Skyrider",
      super_1: "Kamen Rider Super-1"
    },
    ja: {
      ichigo: "仮面ライダー1号",
      nigo: "仮面ライダー2号",
      v3: "仮面ライダーV3",
      riderman: "ライダーマン",
      x: "仮面ライダーX",
      amazon: "仮面ライダーアマゾン",
      stronger: "仮面ライダーストロンガー",
      skyrider: "スカイライダー",
      super_1: "仮面ライダースーパー1"
    },
    zh: {
      ichigo: "假面騎士1號",
      nigo: "假面騎士2號",
      v3: "假面騎士V3",
      riderman: "騎士人",
      x: "假面騎士X",
      amazon: "假面騎士亞馬遜",
      stronger: "假面騎士強人",
      skyrider: "天空騎士",
      super_1: "假面騎士Super-1"
    }
  });

  const EXTRA_RIDER_SHORT = Object.freeze({
    en: {
      ichigo: "Ichigo",
      nigo: "Nigo",
      v3: "V3",
      riderman: "Riderman",
      x: "X",
      amazon: "Amazon",
      stronger: "Stronger",
      skyrider: "Skyrider",
      super_1: "Super-1"
    },
    ja: {
      ichigo: "1号",
      nigo: "2号",
      v3: "V3",
      riderman: "ライダーマン",
      x: "X",
      amazon: "アマゾン",
      stronger: "ストロンガー",
      skyrider: "スカイ",
      super_1: "スーパー1"
    },
    zh: {
      ichigo: "1號",
      nigo: "2號",
      v3: "V3",
      riderman: "騎士人",
      x: "X",
      amazon: "亞馬遜",
      stronger: "強人",
      skyrider: "天空",
      super_1: "Super-1"
    }
  });

  const I18N = Object.freeze({
    en: {
      menuTitle: "KAMEN FIGHT",
      menuSubtitle: "SELECT GAME MODE",
      vsTitle: "VS MODE",
      vsBadge: "1V1 BATTLE",
      vsDesc: "Classic single match. Choose both P1 & P2 riders, Human or CPU, and any difficulty tier.",
      survivorTitle: "SURVIVOR MODE",
      survivorBadge: "GAUNTLET",
      survivorDesc: "Pick 1 Rider and battle every other Rider one by one! Regain 70% of lost LP after each victory.",
      howtoBtn: "? HOW TO PLAY",
      creditsBtn: "★ CREDITS",
      scoreboardBtn: "🏆 TOP 100",
      signScoreBtn: "✍ SIGN SCOREBOARD",
      viewBoardBtn: "🏆 VIEW TOP 100",
      backToMenu: "← MENU",
      backBtn: "← BACK",
      confirmP1Btn: "CONFIRM P1 →",
      shuffleBtn: "🔀 SHUFFLE ORDER",
      startSurvivorBtn: "⚔ START SURVIVOR",
      movelistBtn: "📋 MOVELIST",
      survivorPickTitle: "SURVIVOR MODE — PICK PLAYER 1",
      survivorPreviewTitle: "SURVIVOR GAUNTLET — CHALLENGER SEQUENCE",
      p1Label: "PLAYER 1 (CHALLENGER)",
      diffLabel: "CPU DIFFICULTY:",
      diffNoteRider: "Note: Riders without a trained RIDER matrix will fight at BULLET ANT tier.",
      rulesTitle: "SURVIVOR RULES",
      rule1: "No mirror matches — face every other Rider one by one.",
      rule2: "Win a match to regain 70% of your lost LP for the next fight.",
      rule3: "P1 Battle Score accumulates across every victory.",
      rule4: "Defeat the final Rider to claim victory and unlock Credits!",
      quickSelectTitle: "QUICK SELECT PLAYER 1",
      sequenceTitle: (n) => `OPPONENT SEQUENCE (${n} MATCHES)`,
      matchTag: (i, n) => (i === n ? `FINAL MATCH (${i}/${n})` : `MATCH ${i} / ${n}`),
      matchCleared: (i, n) => `MATCH ${i} / ${n} CLEARED!`,
      p1MatchScore: "P1 MATCH SCORE",
      totalScore: "TOTAL SCORE",
      lpRecoveryTitle: "LP RECOVERY (+70% OF LOST LP)",
      lpRemain: "Remaining",
      lpRecovered: "Recovered",
      lpNext: "Next Match LP",
      nextChallenger: "NEXT CHALLENGER",
      nextMatchBtn: "NEXT MATCH →",
      congratsTitle: "CONGRATULATIONS!",
      congratsSub: "ALL RIDERS DEFEATED — SURVIVOR CHAMPION!",
      finalTotalScore: "FINAL TOTAL SCORE",
      matchHistoryTitle: "GAUNTLET RECORD",
      clickForCredits: "★ CLICK TO VIEW CREDITS ★",
      gameOverTitle: "SURVIVOR OVER",
      defeatedAt: (i, n) => `STOPPED AT MATCH ${i} / ${n}`,
      drawAt: (i, n) => `DRAW AT MATCH ${i} / ${n}`,
      matchesClearedCount: (c, n) => `MATCHES CLEARED: ${c} / ${n}`,
      retryBtn: "RETRY SURVIVOR",
      menuBtn: "MAIN MENU",
      scoreRows: {
        damageBase: "Damage / Overkill",
        remainingLp: "Remaining LP",
        perfectBonus: "Perfect Win Bonus",
        roundBonus: "Speed Bonus",
        chiScore: "Remaining CHI",
        executionScore: "D & S Executions",
        defenseScore: "Guard Mitigation",
        dizzyScore: "Dizzy Inflicted",
        multiplier: "Difficulty"
      },
      diffLabels: {
        easy: "TREE-HOPPER",
        balanced: "CRICKET",
        defensive: "BEETLE",
        master: "BULLET ANT",
        soul: "BULLET ANT",
        rider: "RIDER"
      }
    },
    ja: {
      menuTitle: "KAMEN FIGHT",
      menuSubtitle: "ゲームモードを選択",
      vsTitle: "VS モード",
      vsBadge: "1対1対戦",
      vsDesc: "従来のシングルバトル。P1・P2のライダーや難易度・CPU設定を自由に選んで対戦します。",
      survivorTitle: "サバイバーモード",
      survivorBadge: "連続勝ち抜き",
      survivorDesc: "選んだ1人のライダーで他の全ライダーを連続撃破！勝利ごとに失ったLPの70%を回復します。",
      howtoBtn: "? 遊び方",
      creditsBtn: "★ クレジット",
      scoreboardBtn: "🏆 ランキング",
      signScoreBtn: "✍ スコア登録",
      viewBoardBtn: "🏆 TOP 100を見る",
      backToMenu: "← メニュー",
      backBtn: "← 戻る",
      confirmP1Btn: "P1 決定 →",
      shuffleBtn: "🔀 順番をシャッフル",
      startSurvivorBtn: "⚔ サバイバー開始",
      movelistBtn: "📋 技表",
      survivorPickTitle: "サバイバーモード — プレイヤー1を選択",
      survivorPreviewTitle: "サバイバー対戦順プレビュー",
      p1Label: "プレイヤー 1（挑戦者）",
      diffLabel: "CPU難易度:",
      diffNoteRider: "※ ライダーAI未解放の相手はパラポネラ難易度で参戦します。",
      rulesTitle: "サバイバールール",
      rule1: "同キャラ戦（ミラー）なし ― 他の全ライダーと1対1で連戦。",
      rule2: "勝利するたびに、失ったLPの70%を回復して次戦へ。",
      rule3: "P1のバトルスコアが全試合を通じて加算されます。",
      rule4: "最後のライダーを撃破して全制覇＆クレジットを解放！",
      quickSelectTitle: "クイック選択 — プレイヤー1",
      sequenceTitle: (n) => `対戦予定ライダー（全${n}戦）`,
      matchTag: (i, n) => (i === n ? `最終戦 (${i}/${n})` : `第${i}戦 / ${n}`),
      matchCleared: (i, n) => `第${i}戦 / ${n} 勝利！`,
      p1MatchScore: "P1 獲得スコア",
      totalScore: "累計スコア",
      lpRecoveryTitle: "LP回復（減少LPの70%回復）",
      lpRemain: "残存LP",
      lpRecovered: "回復量",
      lpNext: "次戦開始LP",
      nextChallenger: "次の対戦相手",
      nextMatchBtn: "次の試合へ →",
      congratsTitle: "CONGRATULATIONS!",
      congratsSub: "全ライダー撃破 — サバイバー完全制覇！",
      finalTotalScore: "最終トータルスコア",
      matchHistoryTitle: "戦績一覧",
      clickForCredits: "★ クリックしてクレジットを表示 ★",
      gameOverTitle: "SURVIVOR OVER",
      defeatedAt: (i, n) => `第${i}戦 / ${n} で敗退`,
      drawAt: (i, n) => `第${i}戦 / ${n} 引き分け終了`,
      matchesClearedCount: (c, n) => `撃破数: ${c} / ${n}`,
      retryBtn: "もう一度挑戦",
      menuBtn: "メインメニュー",
      scoreRows: {
        damageBase: "与ダメージ・オーバーキル",
        remainingLp: "残存LP",
        perfectBonus: "パーフェクト勝利",
        roundBonus: "スピードボーナス",
        chiScore: "残存氣",
        executionScore: "D・S技ヒット",
        defenseScore: "ガード軽減",
        dizzyScore: "気絶誘発",
        multiplier: "難易度倍率"
      },
      diffLabels: {
        easy: "ツノゼミ",
        balanced: "コオロギ",
        defensive: "カブトムシ",
        master: "パラポネラ",
        soul: "パラポネラ",
        rider: "ライダー"
      }
    },
    zh: {
      menuTitle: "KAMEN FIGHT",
      menuSubtitle: "選擇遊戲模式",
      vsTitle: "VS 對戰模式",
      vsBadge: "1V1 單場對戰",
      vsDesc: "經典單場對戰。自由選擇 P1 與 P2 騎士、玩家/CPU 控制與各種難度等級。",
      survivorTitle: "生存挑戰模式",
      survivorBadge: "車輪連戰",
      survivorDesc: "挑選 1 名騎士作為 P1，逐一挑戰所有其他騎士！每場獲勝後恢復已損失 LP 的 70%。",
      howtoBtn: "? 遊戲說明",
      creditsBtn: "★ 製作名單",
      scoreboardBtn: "🏆 排行榜",
      signScoreBtn: "✍ 登錄排行榜",
      viewBoardBtn: "🏆 查看 TOP 100",
      backToMenu: "← 主選單",
      backBtn: "← 返回",
      confirmP1Btn: "確認 P1 →",
      shuffleBtn: "🔀 重新隨機順序",
      startSurvivorBtn: "⚔ 開始生存戰",
      movelistBtn: "📋 出招表",
      survivorPickTitle: "生存模式 — 選擇玩家 1 騎士",
      survivorPreviewTitle: "生存模式 — 挑戰順序預覽",
      p1Label: "玩家 1（挑戰者）",
      diffLabel: "CPU 難度:",
      diffNoteRider: "註：尚未開放騎士 AI 的對手將以子彈蟻難度出戰。",
      rulesTitle: "生存模式規則",
      rule1: "絕不出現鏡像對戰 — 逐一迎戰所有其他騎士。",
      rule2: "每場獲勝後，恢復「已損失 LP 的 70%」進入下一戰。",
      rule3: "每場勝利後顯示 P1 得分並累積總分。",
      rule4: "擊敗最後一位騎士即可進入通關祝賀畫面並觀看製作名單！",
      quickSelectTitle: "快速選擇玩家 1",
      sequenceTitle: (n) => `挑戰順序列表（共 ${n} 戰）`,
      matchTag: (i, n) => (i === n ? `最終戰 (${i}/${n})` : `第 ${i} 戰 / ${n}`),
      matchCleared: (i, n) => `第 ${i} 戰 / ${n} 勝利！`,
      p1MatchScore: "P1 本場得分",
      totalScore: "累積總分",
      lpRecoveryTitle: "LP 恢復（恢復已損 LP 的 70%）",
      lpRemain: "剩餘 LP",
      lpRecovered: "恢復量",
      lpNext: "下場起始 LP",
      nextChallenger: "下一位對手",
      nextMatchBtn: "前往下一戰 →",
      congratsTitle: "CONGRATULATIONS!",
      congratsSub: "全數騎士擊破 — 生存模式制霸！",
      finalTotalScore: "最終總得分",
      matchHistoryTitle: "連戰紀錄",
      clickForCredits: "★ 點擊查看製作名單 ★",
      gameOverTitle: "SURVIVOR OVER",
      defeatedAt: (i, n) => `止步於第 ${i} 戰 / ${n}`,
      drawAt: (i, n) => `第 ${i} 戰 / ${n} 平手結束`,
      matchesClearedCount: (c, n) => `已擊敗騎士：${c} / ${n}`,
      retryBtn: "重新挑戰",
      menuBtn: "返回主選單",
      scoreRows: {
        damageBase: "傷害 / 超殺得分",
        remainingLp: "剩餘 LP",
        perfectBonus: "完美勝利獎勵",
        roundBonus: "速度獎勵",
        chiScore: "剩餘氣量",
        executionScore: "命中得分",
        defenseScore: "防禦減傷得分",
        dizzyScore: "暈眩得分",
        multiplier: "難度倍率"
      },
      diffLabels: {
        easy: "角蟬",
        balanced: "蟋蟀",
        defensive: "獨角仙",
        master: "子彈蟻",
        soul: "子彈蟻",
        rider: "騎士"
      }
    }
  });

  const state = {
    active: false,
    view: "none", // "none" | "menu" | "pick" | "preview" | "battle" | "overlay"
    p1Index: 0,
    difficulty: "balanced",
    p1Rider: null,
    opponents: [],
    currentIndex: 0,
    currentLp: 0,
    totalScore: 0,
    results: [],
    overlayMode: null, // "victory" | "congrats" | "gameover"
    canAdvanceOverlay: false,
    pendingNextLp: 0,
    scoreSubmitted: false
  };

  function lang() {
    const l = g.gameLang;
    return l === "ja" || l === "zh" ? l : "en";
  }

  function dict() {
    return I18N[lang()] || I18N.en;
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatInt(n) {
    return Math.round(Number(n) || 0).toLocaleString();
  }

  function riderName(rider) {
    if (!rider) return "";
    const id = String(rider.id || "").toLowerCase();
    return EXTRA_RIDER_NAMES[lang()]?.[id] || rider.name || id;
  }

  function riderShortName(rider) {
    if (!rider) return "";
    const id = String(rider.id || "").toLowerCase();
    return EXTRA_RIDER_SHORT[lang()]?.[id] || String(rider.name || id).replace(/^Kamen Rider\s+/i, "");
  }

  function getRiders() {
    return Array.isArray(g.AVAILABLE_RIDERS) && g.AVAILABLE_RIDERS.length > 0
      ? g.AVAILABLE_RIDERS.filter(r => r && !DISABLED_LIVE_RIDER_IDS.has(r.id))
      : [];
  }

  function normalizeIdx(idx, len) {
    if (!len || len <= 0) return 0;
    return ((idx % len) + len) % len;
  }

  function effectiveDifficultyFor(rider, chosenDiff) {
    const d = String(chosenDiff || "balanced").toLowerCase();
    if (d === "rider" && !RIDER_READY_IDS.has(rider?.id)) {
      return "master";
    }
    return DIFF_OPTIONS.includes(d) ? d : "balanced";
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildOpponentSequence(p1Rider) {
    const riders = getRiders();
    // Never vs its own mirror
    const others = riders.filter(r => r && r.id !== p1Rider.id);
    return shuffleArray(others);
  }

  function setScreenVisible(id, visible) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = !visible;
    el.style.display = visible ? "" : "none";
  }

  function hideAllMainScreens() {
    setScreenVisible("loading-screen", false);
    setScreenVisible("mode-menu-screen", false);
    setScreenVisible("survivor-screen", false);
    setScreenVisible("vs-select-screen", false);
    setScreenVisible("match-transition-screen", false);
    setScreenVisible("battle-screen", false);
    hideOverlay();
  }

  function hideOverlay() {
    const overlay = document.getElementById("survivor-overlay");
    if (overlay) {
      overlay.hidden = true;
      overlay.style.display = "none";
      overlay.innerHTML = "";
    }
    state.overlayMode = null;
    state.canAdvanceOverlay = false;
  }

  function openRunScoreSubmit(isVictory, triggerBtn = null) {
    if (!g.KFScoreboard) return;

    if (state.scoreSubmitted) {
      g.KFScoreboard.openBoard(state.difficulty);
      return;
    }

    g.KFScoreboard.openSubmitModal({
      difficulty: state.difficulty,
      rider: state.p1Rider?.id || "ichigo",
      defeated: state.results.length,
      score: Math.round(Number(state.totalScore) || 0),
      isVictory: Boolean(isVictory),
      onSubmitted: () => {
        state.scoreSubmitted = true;
        const btn = triggerBtn || document.getElementById("kf-surv-sign-btn");
        if (btn) {
          btn.textContent = dict().viewBoardBtn;
          btn.classList.remove("is-gold");
        }
      }
    });
  }

  function installStyles() {
    if (document.getElementById("kf-survivor-styles")) return;
    const style = document.createElement("style");
    style.id = "kf-survivor-styles";
    style.textContent = `
      /* === Mode Menu & Survivor Mode Cyber-Tokusatsu Theme === */
      #mode-menu-screen,
      #survivor-screen {
        font-family: var(--kf-font-ui, 'Chakra Petch', 'Noto Sans JP', 'Noto Sans TC', system-ui, sans-serif);
        background:
          radial-gradient(circle at 22% 30%, rgba(0, 240, 255, 0.14) 0%, transparent 45%),
          radial-gradient(circle at 78% 35%, rgba(255, 42, 109, 0.14) 0%, transparent 45%),
          radial-gradient(circle at 50% 10%, rgba(255, 209, 102, 0.10) 0%, transparent 42%),
          linear-gradient(180deg, #060911 0%, #0b101d 60%, #070a12 100%);
        position: fixed;
        inset: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px 16px;
        box-sizing: border-box;
        color: #f1f5f9;
        z-index: 20;
      }

      .kf-menu-wrap {
        width: 100%;
        max-width: 860px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 22px;
      }

      .kf-menu-header {
        text-align: center;
      }

      .kf-menu-title {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(2rem, 5vw, 3.2rem);
        font-weight: 900;
        letter-spacing: 0.16em;
        margin: 0;
        background: linear-gradient(180deg, #ffffff 0%, #99e6ff 55%, #00f0ff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 0 18px rgba(0, 240, 255, 0.45));
      }

      .kf-menu-subtitle {
        margin-top: 6px;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(0.78rem, 1.6vw, 0.95rem);
        letter-spacing: 0.22em;
        color: #ffd166;
        font-weight: 700;
      }

      .kf-mode-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 20px;
      }

      @media (max-width: 680px) {
        .kf-mode-grid {
          grid-template-columns: 1fr;
        }
      }

      .kf-mode-card {
        position: relative;
        cursor: pointer;
        text-align: left;
        padding: 26px 24px;
        border-radius: 16px;
        border: 2px solid rgba(0, 240, 255, 0.45);
        background: linear-gradient(160deg, rgba(16, 26, 46, 0.92) 0%, rgba(8, 12, 24, 0.96) 100%);
        color: #f8fafc;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65), 0 0 20px rgba(0, 240, 255, 0.16);
        transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .kf-mode-card.is-survivor {
        border-color: rgba(255, 209, 102, 0.55);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65), 0 0 22px rgba(255, 174, 0, 0.18);
      }

      .kf-mode-card:hover,
      .kf-mode-card:focus-visible {
        transform: translateY(-4px) scale(1.015);
        border-color: #00f0ff;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.8), 0 0 28px rgba(0, 240, 255, 0.45);
        outline: none;
      }

      .kf-mode-card.is-survivor:hover,
      .kf-mode-card.is-survivor:focus-visible {
        border-color: #ffd166;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.8), 0 0 30px rgba(255, 209, 102, 0.5);
      }

      .kf-mode-badge {
        align-self: flex-start;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 0.7rem;
        font-weight: 800;
        letter-spacing: 0.14em;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(0, 240, 255, 0.16);
        color: #7df9ff;
        border: 1px solid rgba(0, 240, 255, 0.45);
      }

      .kf-mode-card.is-survivor .kf-mode-badge {
        background: rgba(255, 209, 102, 0.16);
        color: #ffd166;
        border-color: rgba(255, 209, 102, 0.55);
      }

      .kf-mode-card h2 {
        margin: 4px 0 0;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(1.3rem, 2.5vw, 1.7rem);
        font-weight: 900;
        letter-spacing: 0.08em;
        color: #ffffff;
      }

      .kf-mode-card p {
        margin: 0;
        font-size: 0.92rem;
        line-height: 1.5;
        color: #cbd5e1;
      }

      .kf-menu-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-top: 4px;
      }

      .kf-menu-pill-btn {
        cursor: pointer;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        padding: 8px 16px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: rgba(15, 23, 42, 0.85);
        color: #e2e8f0;
        transition: all 0.15s ease;
      }

      .kf-menu-pill-btn:hover {
        border-color: #00f0ff;
        color: #00f0ff;
        background: rgba(0, 240, 255, 0.1);
      }

      .kf-menu-pill-btn.is-gold-pill {
        border-color: rgba(255, 209, 102, 0.65);
        color: #ffd166;
      }

      .kf-menu-pill-btn.is-gold-pill:hover {
        border-color: #ffd166;
        background: rgba(255, 209, 102, 0.18);
        color: #ffe58f;
      }

      .kf-menu-pill-btn.is-lang-active {
        border-color: #ffd166;
        color: #060911;
        background: #ffd166;
      }

      /* === Survivor Select & Preview Screen === */
      .kf-surv-wrap {
        width: 100%;
        max-width: 980px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        margin: auto 0;
      }

      .kf-surv-header {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(1.05rem, 2.2vw, 1.55rem);
        font-weight: 900;
        letter-spacing: 0.12em;
        text-align: center;
        color: #ffd166;
        text-shadow: 0 0 16px rgba(255, 209, 102, 0.45);
        margin: 0;
      }

      .kf-surv-grid {
        width: 100%;
        display: grid;
        grid-template-columns: minmax(260px, 340px) minmax(0, 1fr);
        gap: 18px;
        align-items: stretch;
      }

      @media (max-width: 760px) {
        .kf-surv-grid {
          grid-template-columns: 1fr;
        }
      }

      .kf-surv-card {
        background: linear-gradient(165deg, rgba(20, 28, 46, 0.92) 0%, rgba(9, 13, 24, 0.96) 100%);
        border: 2px solid rgba(0, 240, 255, 0.55);
        border-radius: 14px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.6), 0 0 18px rgba(0, 240, 255, 0.15);
      }

      .kf-surv-card.is-right {
        border-color: rgba(255, 209, 102, 0.45);
        align-items: stretch;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.6), 0 0 18px rgba(255, 209, 102, 0.12);
      }

      .kf-surv-card-title {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 0.84rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        color: #00f0ff;
        margin: 0;
        text-transform: uppercase;
      }

      .kf-surv-card.is-right .kf-surv-card-title {
        color: #ffd166;
      }

      .kf-surv-portrait {
        width: 150px;
        height: 150px;
        border-radius: 12px;
        border: 2px solid rgba(0, 240, 255, 0.5);
        background: rgba(6, 10, 20, 0.85);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }

      .kf-surv-portrait img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .kf-surv-rider-name {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 1.08rem;
        font-weight: 800;
        color: #ffffff;
        text-align: center;
        margin: 0;
      }

      .kf-surv-rider-meta {
        font-size: 0.82rem;
        color: #94a3b8;
        text-align: center;
      }

      .kf-surv-cycle-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        width: 100%;
      }

      .kf-surv-arrow-btn {
        cursor: pointer;
        width: 40px;
        height: 36px;
        border-radius: 8px;
        border: 1px solid rgba(0, 240, 255, 0.55);
        background: rgba(0, 240, 255, 0.12);
        color: #ffffff;
        font-size: 1.1rem;
        font-weight: 900;
      }

      .kf-surv-arrow-btn:hover {
        background: rgba(0, 240, 255, 0.28);
      }

      .kf-surv-diff-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 4px;
      }

      .kf-surv-diff-badge {
        cursor: pointer;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 0.78rem;
        font-weight: 800;
        padding: 5px 14px;
        border-radius: 999px;
        border: 1px solid #ffd166;
        background: rgba(255, 209, 102, 0.16);
        color: #ffd166;
      }

      .kf-surv-diff-badge:hover {
        background: rgba(255, 209, 102, 0.3);
      }

      .kf-surv-note {
        font-size: 0.74rem;
        color: #fbbf24;
        text-align: center;
        margin: 0;
      }

      .kf-surv-rules {
        margin: 0;
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 0.88rem;
        color: #cbd5e1;
      }

      .kf-surv-dock {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(74px, 1fr));
        gap: 8px;
        margin-top: 8px;
      }

      .kf-surv-dock-item {
        cursor: pointer;
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.85);
        border-radius: 10px;
        padding: 6px 4px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        color: #e2e8f0;
        font-size: 0.72rem;
        transition: all 0.15s ease;
      }

      .kf-surv-dock-item img {
        width: 46px;
        height: 46px;
        object-fit: contain;
      }

      .kf-surv-dock-item.is-selected {
        border-color: #00f0ff;
        background: rgba(0, 240, 255, 0.16);
        box-shadow: 0 0 12px rgba(0, 240, 255, 0.35);
      }

      /* Preview Sequence Ladder */
      .kf-seq-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 10px;
        max-height: 360px;
        overflow-y: auto;
        padding-right: 4px;
      }

      .kf-seq-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(12, 18, 32, 0.9);
        border: 1px solid rgba(255, 42, 109, 0.35);
      }

      .kf-seq-item.is-final {
        border-color: #ffd166;
        background: linear-gradient(135deg, rgba(50, 32, 10, 0.85), rgba(20, 14, 24, 0.92));
      }

      .kf-seq-item img {
        width: 46px;
        height: 46px;
        object-fit: contain;
        border-radius: 6px;
        background: rgba(0, 0, 0, 0.35);
        flex-shrink: 0;
      }

      .kf-seq-info {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .kf-seq-num {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 0.66rem;
        font-weight: 800;
        color: #ff6b8b;
        letter-spacing: 0.08em;
      }

      .kf-seq-item.is-final .kf-seq-num {
        color: #ffd166;
      }

      .kf-seq-name {
        font-size: 0.84rem;
        font-weight: 700;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .kf-seq-sub {
        font-size: 0.72rem;
        color: #94a3b8;
      }

      .kf-surv-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 12px;
        margin-top: 6px;
      }

      .kf-surv-btn {
        cursor: pointer;
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 0.88rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        padding: 11px 22px;
        border-radius: 10px;
        border: 2px solid rgba(148, 163, 184, 0.45);
        background: rgba(15, 23, 42, 0.9);
        color: #f8fafc;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }

      .kf-surv-btn:hover {
        transform: translateY(-2px);
        border-color: #00f0ff;
      }

      .kf-surv-btn.is-primary {
        border-color: #00f0ff;
        background: linear-gradient(180deg, #7df9ff 0%, #00c8ff 100%);
        color: #060911;
        box-shadow: 0 4px 18px rgba(0, 240, 255, 0.4);
      }

      .kf-surv-btn.is-gold {
        border-color: #ffd166;
        background: linear-gradient(180deg, #ffe58f 0%, #ffae00 100%);
        color: #160c00;
        box-shadow: 0 4px 20px rgba(255, 209, 102, 0.5);
      }

      /* === Post-Match & Congratulations Overlay === */
      #survivor-overlay.survivor-overlay-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9500;
        background: rgba(4, 7, 15, 0.86);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        font-family: var(--kf-font-ui, 'Chakra Petch', 'Noto Sans JP', 'Noto Sans TC', system-ui, sans-serif);
        color: #f8fafc;
      }

      .kf-surv-modal {
        width: 100%;
        max-width: 560px;
        max-height: 92vh;
        overflow-y: auto;
        border-radius: 16px;
        border: 2px solid rgba(0, 240, 255, 0.6);
        background: linear-gradient(165deg, rgba(16, 24, 42, 0.97) 0%, rgba(7, 10, 20, 0.98) 100%);
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.85), 0 0 28px rgba(0, 240, 255, 0.25);
        padding: 22px 20px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .kf-surv-modal.is-congrats {
        border-color: #ffd166;
        box-shadow: 0 16px 50px rgba(0, 0, 0, 0.9), 0 0 36px rgba(255, 209, 102, 0.45);
      }

      .kf-surv-modal.is-gameover {
        border-color: #ff2a6d;
        box-shadow: 0 16px 50px rgba(0, 0, 0, 0.9), 0 0 30px rgba(255, 42, 109, 0.35);
      }

      .kf-surv-modal-title {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: clamp(1.2rem, 3vw, 1.7rem);
        font-weight: 900;
        letter-spacing: 0.1em;
        text-align: center;
        margin: 0;
        color: #7df9ff;
      }

      .kf-surv-modal.is-congrats .kf-surv-modal-title {
        color: #ffd166;
        text-shadow: 0 0 20px rgba(255, 209, 102, 0.65);
      }

      .kf-surv-modal.is-gameover .kf-surv-modal-title {
        color: #ff6b8b;
      }

      .kf-surv-modal-sub {
        text-align: center;
        font-size: 0.9rem;
        color: #cbd5e1;
        margin: -6px 0 0;
      }

      .kf-surv-score-hero {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .kf-surv-score-box {
        background: rgba(10, 16, 30, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 10px;
        padding: 10px 12px;
        text-align: center;
      }

      .kf-surv-score-box.is-gold {
        border-color: rgba(255, 209, 102, 0.55);
      }

      .kf-surv-score-lbl {
        font-size: 0.72rem;
        letter-spacing: 0.08em;
        color: #94a3b8;
        text-transform: uppercase;
      }

      .kf-surv-score-val {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        font-size: 1.45rem;
        font-weight: 900;
        color: #ffffff;
        margin-top: 2px;
      }

      .kf-surv-score-box.is-gold .kf-surv-score-val {
        color: #ffd166;
      }

      .kf-surv-breakdown {
        background: rgba(8, 13, 24, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 10px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 0.82rem;
      }

      .kf-surv-bd-row {
        display: flex;
        justify-content: space-between;
        color: #cbd5e1;
      }

      .kf-surv-bd-row span:last-child {
        font-family: var(--kf-font-display, 'Orbitron', sans-serif);
        color: #7df9ff;
        font-weight: 700;
      }

      .kf-surv-lp-box {
        background: rgba(10, 28, 22, 0.78);
        border: 1px solid rgba(0, 230, 118, 0.45);
        border-radius: 10px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .kf-surv-lp-title {
        font-size: 0.76rem;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #6ee7b7;
      }

      .kf-surv-lp-bar {
        width: 100%;
        height: 12px;
        background: rgba(0, 0, 0, 0.55);
        border-radius: 999px;
        overflow: hidden;
        position: relative;
      }

      .kf-surv-lp-fill-rem {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        background: #00f0ff;
      }

      .kf-surv-lp-fill-rec {
        position: absolute;
        top: 0;
        bottom: 0;
        background: #00e676;
      }

      .kf-surv-lp-nums {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
        font-size: 0.8rem;
        color: #e2e8f0;
      }

      .kf-surv-next-box {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(24, 14, 28, 0.85);
        border: 1px solid rgba(255, 42, 109, 0.45);
      }

      .kf-surv-next-box img {
        width: 52px;
        height: 52px;
        object-fit: contain;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.4);
      }

      .kf-surv-history {
        max-height: 180px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .kf-surv-hist-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        border-radius: 8px;
        background: rgba(15, 23, 42, 0.8);
        font-size: 0.82rem;
      }

      .kf-surv-champ-hero {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }

      .kf-surv-champ-hero img {
        width: 110px;
        height: 110px;
        object-fit: contain;
        border-radius: 12px;
        border: 2px solid #ffd166;
        background: rgba(0, 0, 0, 0.45);
        box-shadow: 0 0 22px rgba(255, 209, 102, 0.45);
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function renderModeMenu() {
    installStyles();
    const container = document.getElementById("mode-menu-screen");
    if (!container) return;

    const d = dict();
    const curLang = lang();

    container.innerHTML = `
      <div class="kf-menu-wrap">
        <div class="kf-menu-header">
          <h1 class="kf-menu-title">${escapeHtml(d.menuTitle)}</h1>
          <div class="kf-menu-subtitle">${escapeHtml(d.menuSubtitle)}</div>
        </div>

        <div class="kf-mode-grid">
          <button type="button" class="kf-mode-card is-vs" id="kf-menu-vs-btn">
            <span class="kf-mode-badge">${escapeHtml(d.vsBadge)}</span>
            <h2>${escapeHtml(d.vsTitle)}</h2>
            <p>${escapeHtml(d.vsDesc)}</p>
          </button>

          <button type="button" class="kf-mode-card is-survivor" id="kf-menu-survivor-btn">
            <span class="kf-mode-badge">${escapeHtml(d.survivorBadge)}</span>
            <h2>${escapeHtml(d.survivorTitle)}</h2>
            <p>${escapeHtml(d.survivorDesc)}</p>
          </button>
        </div>

        <div class="kf-menu-footer">
          <button type="button" class="kf-menu-pill-btn ${curLang === "en" ? "is-lang-active" : ""}" data-kf-lang="en">ENGLISH</button>
          <button type="button" class="kf-menu-pill-btn ${curLang === "ja" ? "is-lang-active" : ""}" data-kf-lang="ja">日本語</button>
          <button type="button" class="kf-menu-pill-btn ${curLang === "zh" ? "is-lang-active" : ""}" data-kf-lang="zh">中文</button>
          <button type="button" class="kf-menu-pill-btn is-gold-pill" id="kf-menu-scoreboard-btn">${escapeHtml(d.scoreboardBtn)}</button>
          <button type="button" class="kf-menu-pill-btn" id="kf-menu-howto-btn">${escapeHtml(d.howtoBtn)}</button>
          <button type="button" class="kf-menu-pill-btn" id="kf-menu-credits-btn">${escapeHtml(d.creditsBtn)}</button>
        </div>
      </div>
    `;

    const vsBtn = container.querySelector("#kf-menu-vs-btn");
    if (vsBtn) vsBtn.onclick = () => openVsMode();

    const survBtn = container.querySelector("#kf-menu-survivor-btn");
    if (survBtn) survBtn.onclick = () => openSurvivorSelect();

    container.querySelectorAll("[data-kf-lang]").forEach(btn => {
      btn.onclick = () => {
        if (typeof g.setGameLanguage === "function") {
          g.setGameLanguage(btn.getAttribute("data-kf-lang"));
        }
      };
    });

    const sbBtn = container.querySelector("#kf-menu-scoreboard-btn");
    if (sbBtn) {
      sbBtn.onclick = () => {
        if (g.KFScoreboard) g.KFScoreboard.openBoard(state.difficulty);
      };
    }

    const howtoBtn = container.querySelector("#kf-menu-howto-btn");
    if (howtoBtn) {
      howtoBtn.onclick = e => {
        if (typeof g.openHowToPlayModal === "function") g.openHowToPlayModal(e);
      };
    }

    const creditsBtn = container.querySelector("#kf-menu-credits-btn");
    if (creditsBtn) {
      creditsBtn.onclick = e => {
        if (typeof g.openCreditsModal === "function") g.openCreditsModal(e);
      };
    }
  }

  function renderSurvivorPick() {
    installStyles();
    const container = document.getElementById("survivor-screen");
    if (!container) return;

    const riders = getRiders();
    if (riders.length === 0) return;

    state.p1Index = normalizeIdx(state.p1Index, riders.length);
    const p1 = riders[state.p1Index];
    const d = dict();
    const diffLabel = d.diffLabels[state.difficulty] || d.diffLabels.balanced;

    container.innerHTML = `
      <div class="kf-surv-wrap">
        <h1 class="kf-surv-header">${escapeHtml(d.survivorPickTitle)}</h1>

        <div class="kf-surv-grid">
          <div class="kf-surv-card">
            <h2 class="kf-surv-card-title">${escapeHtml(d.p1Label)}</h2>
            <div class="kf-surv-portrait">
              <img src="${escapeHtml(p1.icon)}" alt="${escapeHtml(riderName(p1))}">
            </div>
            <h3 class="kf-surv-rider-name">${escapeHtml(riderName(p1))}</h3>
            <div class="kf-surv-rider-meta">MAX LP: ${formatInt(p1.maxLp)}</div>

            <div class="kf-surv-cycle-row">
              <button type="button" class="kf-surv-arrow-btn" id="kf-surv-prev">&lt;</button>
              <button type="button" class="kf-menu-pill-btn" id="kf-surv-movelist">${escapeHtml(d.movelistBtn)}</button>
              <button type="button" class="kf-surv-arrow-btn" id="kf-surv-next">&gt;</button>
            </div>

            <div class="kf-surv-diff-row">
              <span style="font-size:0.8rem;color:#94a3b8;font-weight:700;">${escapeHtml(d.diffLabel)}</span>
              <button type="button" class="kf-surv-diff-badge" id="kf-surv-diff-btn">${escapeHtml(diffLabel)}</button>
            </div>
            ${state.difficulty === "rider" ? `<p class="kf-surv-note">${escapeHtml(d.diffNoteRider)}</p>` : ""}
          </div>

          <div class="kf-surv-card is-right">
            <h2 class="kf-surv-card-title">${escapeHtml(d.rulesTitle)}</h2>
            <ul class="kf-surv-rules">
              <li>${escapeHtml(d.rule1)}</li>
              <li>${escapeHtml(d.rule2)}</li>
              <li>${escapeHtml(d.rule3)}</li>
              <li>${escapeHtml(d.rule4)}</li>
            </ul>

            <h2 class="kf-surv-card-title" style="margin-top:8px;">${escapeHtml(d.quickSelectTitle)}</h2>
            <div class="kf-surv-dock">
              ${riders.map((r, idx) => `
                <button type="button"
                        class="kf-surv-dock-item ${idx === state.p1Index ? "is-selected" : ""}"
                        data-surv-idx="${idx}">
                  <img src="${escapeHtml(r.icon)}" alt="${escapeHtml(riderShortName(r))}">
                  <span>${escapeHtml(riderShortName(r))}</span>
                </button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="kf-surv-actions">
          <button type="button" class="kf-surv-btn" id="kf-surv-menu-btn">${escapeHtml(d.backToMenu)}</button>
          <button type="button" class="kf-surv-btn" id="kf-surv-top100-btn">${escapeHtml(d.scoreboardBtn)}</button>
          <button type="button" class="kf-surv-btn is-primary" id="kf-surv-confirm-p1">${escapeHtml(d.confirmP1Btn)}</button>
        </div>
      </div>
    `;

    container.querySelector("#kf-surv-prev").onclick = () => {
      state.p1Index = normalizeIdx(state.p1Index - 1, riders.length);
      renderSurvivorPick();
    };
    container.querySelector("#kf-surv-next").onclick = () => {
      state.p1Index = normalizeIdx(state.p1Index + 1, riders.length);
      renderSurvivorPick();
    };
    container.querySelector("#kf-surv-movelist").onclick = e => {
      if (typeof g.openMovelistModal === "function") g.openMovelistModal(p1.id, e);
    };
    container.querySelector("#kf-surv-diff-btn").onclick = () => {
      const idx = DIFF_OPTIONS.indexOf(state.difficulty);
      state.difficulty = DIFF_OPTIONS[(idx + 1) % DIFF_OPTIONS.length];
      renderSurvivorPick();
    };
    container.querySelectorAll("[data-surv-idx]").forEach(btn => {
      btn.onclick = () => {
        state.p1Index = normalizeIdx(Number(btn.getAttribute("data-surv-idx")), riders.length);
        renderSurvivorPick();
      };
    });
    container.querySelector("#kf-surv-menu-btn").onclick = () => showModeMenu();
    container.querySelector("#kf-surv-top100-btn").onclick = () => {
      if (g.KFScoreboard) g.KFScoreboard.openBoard(state.difficulty);
    };
    container.querySelector("#kf-surv-confirm-p1").onclick = () => {
      state.p1Rider = p1;
      state.opponents = buildOpponentSequence(p1);
      state.view = "preview";
      renderSurvivorPreview();
    };
  }

  function renderSurvivorPreview() {
    installStyles();
    const container = document.getElementById("survivor-screen");
    if (!container || !state.p1Rider) return;

    const p1 = state.p1Rider;
    const opps = state.opponents;
    const d = dict();

    container.innerHTML = `
      <div class="kf-surv-wrap">
        <h1 class="kf-surv-header">${escapeHtml(d.survivorPreviewTitle)}</h1>

        <div class="kf-surv-grid">
          <div class="kf-surv-card">
            <h2 class="kf-surv-card-title">${escapeHtml(d.p1Label)}</h2>
            <div class="kf-surv-portrait">
              <img src="${escapeHtml(p1.icon)}" alt="${escapeHtml(riderName(p1))}">
            </div>
            <h3 class="kf-surv-rider-name">${escapeHtml(riderName(p1))}</h3>
            <div class="kf-surv-rider-meta">MAX LP: ${formatInt(p1.maxLp)}</div>
            <div class="kf-surv-diff-row">
              <span style="font-size:0.8rem;color:#94a3b8;font-weight:700;">${escapeHtml(d.diffLabel)}</span>
              <span class="kf-surv-diff-badge" style="cursor:default;">${escapeHtml(d.diffLabels[state.difficulty] || d.diffLabels.balanced)}</span>
            </div>
          </div>

          <div class="kf-surv-card is-right">
            <h2 class="kf-surv-card-title">${escapeHtml(d.sequenceTitle(opps.length))}</h2>
            <div class="kf-seq-list">
              ${opps.map((opp, i) => {
                const effDiff = effectiveDifficultyFor(opp, state.difficulty);
                const effLabel = d.diffLabels[effDiff] || effDiff;
                const isFinal = i === opps.length - 1;
                return `
                  <div class="kf-seq-item ${isFinal ? "is-final" : ""}">
                    <img src="${escapeHtml(opp.icon)}" alt="${escapeHtml(riderShortName(opp))}">
                    <div class="kf-seq-info">
                      <span class="kf-seq-num">${escapeHtml(d.matchTag(i + 1, opps.length))}</span>
                      <span class="kf-seq-name">${escapeHtml(riderName(opp))}</span>
                      <span class="kf-seq-sub">LP ${formatInt(opp.maxLp)} · ${escapeHtml(effLabel)}</span>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>

        <div class="kf-surv-actions">
          <button type="button" class="kf-surv-btn" id="kf-surv-back-pick">${escapeHtml(d.backBtn)}</button>
          <button type="button" class="kf-surv-btn" id="kf-surv-shuffle">${escapeHtml(d.shuffleBtn)}</button>
          <button type="button" class="kf-surv-btn is-gold" id="kf-surv-start-run">${escapeHtml(d.startSurvivorBtn)}</button>
        </div>
      </div>
    `;

    container.querySelector("#kf-surv-back-pick").onclick = () => {
      state.view = "pick";
      renderSurvivorPick();
    };
    container.querySelector("#kf-surv-shuffle").onclick = () => {
      state.opponents = buildOpponentSequence(state.p1Rider);
      renderSurvivorPreview();
    };
    container.querySelector("#kf-surv-start-run").onclick = () => {
      startSurvivorRun();
    };
  }

  function startSurvivorRun() {
    if (!state.p1Rider || state.opponents.length === 0) return;

    state.active = true;
    state.currentIndex = 0;
    state.currentLp = Math.max(1, Number(state.p1Rider.maxLp) || 3000);
    state.totalScore = 0;
    state.results = [];
    state.scoreSubmitted = false;
    state.view = "battle";

    startCurrentMatch();
  }

  function startCurrentMatch() {
    const opp = state.opponents[state.currentIndex];
    if (!state.p1Rider || !opp) {
      showModeMenu();
      return;
    }

    if (typeof g.closeCreditsModal === "function") g.closeCreditsModal();
    if (typeof g.closeHowToPlayModal === "function") g.closeHowToPlayModal();
    if (typeof g.closeMovelistModal === "function") g.closeMovelistModal();
    if (g.KFScoreboard) g.KFScoreboard.close();
    if (typeof g.unlockMobileVideos === "function") g.unlockMobileVideos();

    if (typeof g.stopSelectionBGM === "function") g.stopSelectionBGM();
    if (typeof g.playBattleBGM === "function") g.playBattleBGM();

    hideOverlay();
    setScreenVisible("mode-menu-screen", false);
    setScreenVisible("survivor-screen", false);
    setScreenVisible("vs-select-screen", false);

    const effDiff = effectiveDifficultyFor(opp, state.difficulty);
    const matchConfig = {
      mode: "survivor",
      survivorMatchIndex: state.currentIndex,
      survivorTotalMatches: state.opponents.length,
      p1Rider: state.p1Rider,
      p1IsCPU: false,
      p1Difficulty: "balanced",
      p1StartLp: state.currentLp,
      p2Rider: opp,
      p2IsCPU: true,
      p2Difficulty: effDiff,
      lang: g.gameLang || "en"
    };

    if (typeof g.startBattle === "function") {
      g.startBattle(matchConfig);
    }
  }

  function computeP1Score(gs) {
    const core = gs?.core;
    const diffKey = gs?.matchConfig?.p2Difficulty || state.difficulty || "balanced";
    const multiplier = DIFF_MULTIPLIERS[diffKey] ?? 1.25;

    if (core && typeof g.CombatCore?.calculateScore === "function") {
      return g.CombatCore.calculateScore(core, {
        slot: "p1",
        difficulty: diffKey,
        multiplier
      });
    }

    // Fallback calculation matching ui.js
    const self = core?.p1 || gs.p1;
    const foe = core?.p2 || gs.p2;
    const stats = self?.scoreStats || {
      damageDealt: Math.max(0, (foe?.maxLp || 3000) - (foe?.lp || 0)),
      dsExecutionPts: 0,
      damageReduced: 0,
      dizzyInflicted: 0
    };
    const outcome = core?.winner === "p1" ? "win" : core?.winner === "draw" ? "draw" : "loss";
    const maxRounds = Math.max(2, Number(g.COMBAT_RULES?.MAX_ROUNDS) || 40);
    const curRound = Math.max(1, Math.min(maxRounds, Number(core?.round) || 1));
    const damageBaseScore = Math.round(5000 * ((Number(stats.damageDealt) || 0) / Math.max(1, Number(foe?.maxLp) || 3000)));
    const remainingLpScore = Math.round(4000 * Math.max(0, Math.min(1, (Number(self?.lp) || 0) / Math.max(1, Number(self?.maxLp) || 3000))));
    const perfectBonus = outcome === "win" && (Number(self?.lp) || 0) >= (Number(self?.maxLp) || 3000) ? 2500 : 0;
    const roundBonus = outcome === "win" ? Math.round(((maxRounds - curRound) / (maxRounds - 1)) * 3000) : 0;
    const maxChi = Math.max(1, Number(self?.maxChi) || 16);
    const remChi = Math.max(0, Math.min(maxChi, Number(self?.chi) || 0));
    const chiScore = Math.round(remChi * (1 + remChi / maxChi) * 25);
    const executionScore = Math.round(Number(stats.dsExecutionPts) || 0);
    const defenseScore = Math.round((Number(stats.damageReduced) || 0) * 10);
    const dizzyScore = (Number(stats.dizzyInflicted) || 0) * 300;
    const subtotal = damageBaseScore + remainingLpScore + perfectBonus + roundBonus + chiScore + executionScore + defenseScore + dizzyScore;
    return {
      outcome,
      total: Math.round(subtotal * multiplier),
      subtotal,
      multiplier,
      breakdown: {
        damageBaseScore,
        remainingLpScore,
        perfectBonus,
        roundBonus,
        chiScore,
        executionScore,
        defenseScore,
        dizzyScore
      }
    };
  }

  function handleMatchFinished(gs, winner) {
    if (!state.active || gs?.matchConfig?.mode !== "survivor") {
      return false;
    }

    // Hide the default dual-player VS scoreboard so Survivor's P1 score modal takes focus
    if (g.UI && typeof g.UI.hideBattleScoreboard === "function") {
      g.UI.hideBattleScoreboard();
    }
    const defaultSb = document.getElementById("kf-battle-scoreboard");
    if (defaultSb) {
      defaultSb.hidden = true;
      defaultSb.style.display = "none";
    }

    const opp = state.opponents[state.currentIndex];
    const p1Score = computeP1Score(gs);
    const maxLp = Math.max(1, Number(gs?.p1?.maxLp) || Number(state.p1Rider?.maxLp) || 3000);
    const remLp = Math.max(0, Math.min(maxLp, Math.round(Number(gs?.p1?.lp) || 0)));

    state.view = "overlay";
    state.canAdvanceOverlay = false;

    if (winner === "p1") {
      const lostLp = Math.max(0, maxLp - remLp);
      const recoveredLp = Math.round(lostLp * 0.70);
      const nextLp = Math.min(maxLp, Math.max(1, remLp + recoveredLp));

      state.totalScore += Number(p1Score.total) || 0;
      state.pendingNextLp = nextLp;
      state.results.push({
        matchNum: state.currentIndex + 1,
        opponent: opp,
        score: p1Score.total,
        breakdown: p1Score.breakdown,
        multiplier: p1Score.multiplier,
        remainingLp: remLp,
        recoveredLp,
        nextLp,
        maxLp
      });

      const isFinalCleared = state.currentIndex + 1 >= state.opponents.length;
      if (isFinalCleared) {
        renderCongratsOverlay(p1Score);
      } else {
        renderVictoryOverlay(p1Score, remLp, recoveredLp, nextLp, maxLp);
      }
    } else {
      renderGameOverOverlay(winner, p1Score);
    }

    setTimeout(() => {
      state.canAdvanceOverlay = true;
    }, 650);

    return true;
  }

  function renderVictoryOverlay(p1Score, remLp, recoveredLp, nextLp, maxLp) {
    installStyles();
    const overlay = document.getElementById("survivor-overlay");
    if (!overlay) return;

    const d = dict();
    const sr = d.scoreRows;
    const bd = p1Score.breakdown || {};
    const matchNum = state.currentIndex + 1;
    const totalMatches = state.opponents.length;
    const nextOpp = state.opponents[state.currentIndex + 1];
    const remPct = Math.max(0, Math.min(100, (remLp / maxLp) * 100));
    const recPct = Math.max(0, Math.min(100 - remPct, (recoveredLp / maxLp) * 100));

    state.overlayMode = "victory";
    overlay.innerHTML = `
      <div class="kf-surv-modal">
        <h2 class="kf-surv-modal-title">${escapeHtml(d.matchCleared(matchNum, totalMatches))}</h2>

        <div class="kf-surv-score-hero">
          <div class="kf-surv-score-box">
            <div class="kf-surv-score-lbl">${escapeHtml(d.p1MatchScore)}</div>
            <div class="kf-surv-score-val">${formatInt(p1Score.total)}</div>
          </div>
          <div class="kf-surv-score-box is-gold">
            <div class="kf-surv-score-lbl">${escapeHtml(d.totalScore)}</div>
            <div class="kf-surv-score-val">${formatInt(state.totalScore)}</div>
          </div>
        </div>

        <div class="kf-surv-breakdown">
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.damageBase)}</span><span>${formatInt(bd.damageBaseScore)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.remainingLp)}</span><span>${formatInt(bd.remainingLpScore)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.perfectBonus)}</span><span>${formatInt(bd.perfectBonus)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.roundBonus)}</span><span>${formatInt(bd.roundBonus)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.chiScore)}</span><span>${formatInt(bd.chiScore)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.executionScore)}</span><span>${formatInt(bd.executionScore)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.defenseScore)}</span><span>${formatInt(bd.defenseScore)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.dizzyScore)}</span><span>${formatInt(bd.dizzyScore)}</span></div>
          <div class="kf-surv-bd-row"><span>${escapeHtml(sr.multiplier)}</span><span>×${p1Score.multiplier}</span></div>
        </div>

        <div class="kf-surv-lp-box">
          <div class="kf-surv-lp-title">${escapeHtml(d.lpRecoveryTitle)}</div>
          <div class="kf-surv-lp-bar">
            <div class="kf-surv-lp-fill-rem" style="width:${remPct.toFixed(1)}%"></div>
            <div class="kf-surv-lp-fill-rec" style="left:${remPct.toFixed(1)}%;width:${recPct.toFixed(1)}%"></div>
          </div>
          <div class="kf-surv-lp-nums">
            <span>${escapeHtml(d.lpRemain)}: ${formatInt(remLp)}</span>
            <span style="color:#6ee7b7;">+${formatInt(recoveredLp)}</span>
            <span style="font-weight:800;color:#ffffff;">${escapeHtml(d.lpNext)}: ${formatInt(nextLp)} / ${formatInt(maxLp)}</span>
          </div>
        </div>

        ${nextOpp ? `
          <div class="kf-surv-next-box">
            <img src="${escapeHtml(nextOpp.icon)}" alt="${escapeHtml(riderName(nextOpp))}">
            <div>
              <div style="font-size:0.72rem;color:#ff6b8b;font-weight:800;letter-spacing:0.1em;">
                ${escapeHtml(d.nextChallenger)} · ${escapeHtml(d.matchTag(matchNum + 1, totalMatches))}
              </div>
              <div style="font-size:1.02rem;font-weight:800;color:#ffffff;">${escapeHtml(riderName(nextOpp))}</div>
              <div style="font-size:0.78rem;color:#94a3b8;">LP ${formatInt(nextOpp.maxLp)}</div>
            </div>
          </div>
        ` : ""}

        <div class="kf-surv-actions">
          <button type="button" class="kf-surv-btn is-primary" id="kf-surv-next-match-btn">${escapeHtml(d.nextMatchBtn)}</button>
        </div>
      </div>
    `;

    overlay.hidden = false;
    overlay.style.display = "flex";

    const nextBtn = overlay.querySelector("#kf-surv-next-match-btn");
    if (nextBtn) {
      nextBtn.onclick = () => advanceToNextMatch();
    }
  }

  function advanceToNextMatch() {
    if (!state.active || state.overlayMode !== "victory") return;
    state.currentIndex += 1;
    state.currentLp = state.pendingNextLp;
    startCurrentMatch();
  }

  function renderCongratsOverlay(finalMatchScore) {
    installStyles();
    const overlay = document.getElementById("survivor-overlay");
    if (!overlay) return;

    const d = dict();
    const p1 = state.p1Rider;

    state.overlayMode = "congrats";
    overlay.innerHTML = `
      <div class="kf-surv-modal is-congrats" id="kf-surv-congrats-card">
        <h2 class="kf-surv-modal-title">${escapeHtml(d.congratsTitle)}</h2>
        <p class="kf-surv-modal-sub">${escapeHtml(d.congratsSub)}</p>

        <div class="kf-surv-champ-hero">
          <img src="${escapeHtml(p1.icon)}" alt="${escapeHtml(riderName(p1))}">
          <div style="font-family:var(--kf-font-display,'Orbitron',sans-serif);font-weight:800;font-size:1.05rem;">
            ${escapeHtml(riderName(p1))}
          </div>
        </div>

        <div class="kf-surv-score-hero">
          <div class="kf-surv-score-box">
            <div class="kf-surv-score-lbl">${escapeHtml(d.p1MatchScore)}</div>
            <div class="kf-surv-score-val">${formatInt(finalMatchScore.total)}</div>
          </div>
          <div class="kf-surv-score-box is-gold">
            <div class="kf-surv-score-lbl">${escapeHtml(d.finalTotalScore)}</div>
            <div class="kf-surv-score-val">${formatInt(state.totalScore)}</div>
          </div>
        </div>

        <div>
          <div style="font-size:0.74rem;letter-spacing:0.1em;color:#ffd166;font-weight:800;margin-bottom:6px;">
            ${escapeHtml(d.matchHistoryTitle)}
          </div>
          <div class="kf-surv-history">
            ${state.results.map(r => `
              <div class="kf-surv-hist-row">
                <span>#${r.matchNum} ${escapeHtml(riderName(r.opponent))}</span>
                <span style="font-family:var(--kf-font-display,'Orbitron',sans-serif);color:#7df9ff;font-weight:700;">+${formatInt(r.score)}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="kf-surv-actions">
          <button type="button" class="kf-surv-btn ${state.scoreSubmitted ? "" : "is-gold"}" id="kf-surv-sign-btn">
            ${escapeHtml(state.scoreSubmitted ? d.viewBoardBtn : d.signScoreBtn)}
          </button>
          <button type="button" class="kf-surv-btn is-primary" id="kf-surv-credits-btn">${escapeHtml(d.clickForCredits)}</button>
        </div>
      </div>
    `;

    overlay.hidden = false;
    overlay.style.display = "flex";

    const signBtn = overlay.querySelector("#kf-surv-sign-btn");
    if (signBtn) {
      signBtn.onclick = e => {
        e.stopPropagation();
        openRunScoreSubmit(true, signBtn);
      };
    }

    const btn = overlay.querySelector("#kf-surv-credits-btn");
    if (btn) {
      btn.onclick = e => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        finishCongratsToCredits();
      };
    }

    // Automatically invite winner to sign the scoreboard
    if (!state.scoreSubmitted && g.KFScoreboard) {
      setTimeout(() => {
        if (state.overlayMode === "congrats" && !state.scoreSubmitted && !g.KFScoreboard.isOpen?.()) {
          openRunScoreSubmit(true, signBtn);
        }
      }, 450);
    }
  }

  function finishCongratsToCredits() {
    if (state.overlayMode !== "congrats") return;
    if (g.KFScoreboard) g.KFScoreboard.close();
    state.active = false;
    if (g.MatchManager) g.MatchManager.stop();
    if (g.gameState) g.gameState.roundPhase = "IDLE";
    document.querySelectorAll("video").forEach(v => v.pause());
    if (g.hideCenterScreen) g.hideCenterScreen();
    if (g.UI) {
      g.UI.showBattleBanner("");
      g.UI.showActionBanner("");
    }
    if (g.stopBattleBGM) g.stopBattleBGM();
    if (g.playSelectionBGM) g.playSelectionBGM();

    showModeMenu();

    if (typeof g.openCreditsModal === "function") {
      setTimeout(() => g.openCreditsModal(), 40);
    }
  }

  function renderGameOverOverlay(winner, lastMatchScore) {
    installStyles();
    const overlay = document.getElementById("survivor-overlay");
    if (!overlay) return;

    const d = dict();
    const matchNum = state.currentIndex + 1;
    const totalMatches = state.opponents.length;
    const cleared = state.results.length;
    const subtitle = winner === "draw" ? d.drawAt(matchNum, totalMatches) : d.defeatedAt(matchNum, totalMatches);

    state.overlayMode = "gameover";
    overlay.innerHTML = `
      <div class="kf-surv-modal is-gameover">
        <h2 class="kf-surv-modal-title">${escapeHtml(d.gameOverTitle)}</h2>
        <p class="kf-surv-modal-sub">${escapeHtml(subtitle)}</p>

        <div class="kf-surv-score-hero">
          <div class="kf-surv-score-box">
            <div class="kf-surv-score-lbl">${escapeHtml(d.matchesClearedCount(cleared, totalMatches))}</div>
            <div class="kf-surv-score-val">${cleared} / ${totalMatches}</div>
          </div>
          <div class="kf-surv-score-box is-gold">
            <div class="kf-surv-score-lbl">${escapeHtml(d.totalScore)}</div>
            <div class="kf-surv-score-val">${formatInt(state.totalScore)}</div>
          </div>
        </div>

        <div class="kf-surv-actions">
          <button type="button" class="kf-surv-btn ${state.scoreSubmitted ? "" : "is-gold"}" id="kf-surv-sign-btn">
            ${escapeHtml(state.scoreSubmitted ? d.viewBoardBtn : d.signScoreBtn)}
          </button>
          <button type="button" class="kf-surv-btn is-primary" id="kf-surv-retry-btn">${escapeHtml(d.retryBtn)}</button>
          <button type="button" class="kf-surv-btn" id="kf-surv-home-btn">${escapeHtml(d.menuBtn)}</button>
        </div>
      </div>
    `;

    overlay.hidden = false;
    overlay.style.display = "flex";

    const cleanupBattle = () => {
      if (g.KFScoreboard) g.KFScoreboard.close();
      state.active = false;
      if (g.MatchManager) g.MatchManager.stop();
      if (g.gameState) g.gameState.roundPhase = "IDLE";
      document.querySelectorAll("video").forEach(v => v.pause());
      if (g.hideCenterScreen) g.hideCenterScreen();
      if (g.UI) {
        g.UI.showBattleBanner("");
        g.UI.showActionBanner("");
      }
      if (g.stopBattleBGM) g.stopBattleBGM();
      if (g.playSelectionBGM) g.playSelectionBGM();
    };

    const signBtn = overlay.querySelector("#kf-surv-sign-btn");
    if (signBtn) {
      signBtn.onclick = () => openRunScoreSubmit(false, signBtn);
    }

    overlay.querySelector("#kf-surv-retry-btn").onclick = () => {
      cleanupBattle();
      openSurvivorSelect();
    };
    overlay.querySelector("#kf-surv-home-btn").onclick = () => {
      cleanupBattle();
      showModeMenu();
    };

    // Invite player to sign the scoreboard even on defeat / draw
    if (!state.scoreSubmitted && g.KFScoreboard) {
      setTimeout(() => {
        if (state.overlayMode === "gameover" && !state.scoreSubmitted && !g.KFScoreboard.isOpen?.()) {
          openRunScoreSubmit(false, signBtn);
        }
      }, 450);
    }
  }

  function showModeMenu() {
    state.active = false;
    state.view = "menu";
    hideAllMainScreens();
    setScreenVisible("mode-menu-screen", true);
    renderModeMenu();
    if (typeof g.playSelectionBGM === "function") g.playSelectionBGM();
  }

  function openVsMode() {
    state.active = false;
    state.view = "none";
    hideAllMainScreens();
    if (g.vsSelectionState) g.vsSelectionState.step = 1;
    setScreenVisible("vs-select-screen", true);
    if (typeof g.updateSelectionUI === "function") g.updateSelectionUI();
    if (typeof g.playSelectionBGM === "function") g.playSelectionBGM();
  }

  function openSurvivorSelect() {
    state.active = false;
    state.view = "pick";
    hideAllMainScreens();
    setScreenVisible("survivor-screen", true);
    renderSurvivorPick();
    if (typeof g.playSelectionBGM === "function") g.playSelectionBGM();
  }

  function refreshUI() {
    if (state.view === "menu") {
      renderModeMenu();
    } else if (state.view === "pick") {
      renderSurvivorPick();
    } else if (state.view === "preview") {
      renderSurvivorPreview();
    }
  }

  function isActive() {
    return Boolean(state.active);
  }

  // Keyboard convenience for Survivor post-match overlay & L shortcut for Scoreboard
  document.addEventListener("keydown", e => {
    const tag = String(e.target?.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (g.KFScoreboard?.isOpen?.()) return;

    // Press L on menu / pick / preview / run-end overlay to view Top 100
    if (
      (e.key === "l" || e.key === "L") &&
      !e.ctrlKey && !e.metaKey && !e.altKey &&
      ["menu", "pick", "preview", "overlay"].includes(state.view) &&
      g.KFScoreboard
    ) {
      e.preventDefault();
      g.KFScoreboard.openBoard(state.difficulty);
      return;
    }

    if (!state.canAdvanceOverlay || !state.overlayMode) return;
    if (e.key !== "Enter" && e.key !== " ") return;
    if (state.overlayMode === "victory") {
      e.preventDefault();
      advanceToNextMatch();
    } else if (state.overlayMode === "congrats") {
      e.preventDefault();
      finishCongratsToCredits();
    }
  });

  g.SurvivorMode = {
    showModeMenu,
    openVsMode,
    openSurvivorSelect,
    handleMatchFinished,
    refreshUI,
    isActive,
    getState: () => ({ ...state })
  };
})(window);
