/*
 * js/scoreboard.js
 * Global Survivor Mode Scoreboard (Top 100 per difficulty; up to 1,000 stored in Google Drive).
 */
(function (g) {
  "use strict";

  const API_URL =
    g.KF_SCOREBOARD_URL ||
    "https://script.google.com/macros/s/AKfycbxuPMhPq9cId0f0hMARi4hJCfGtFy0no_bsyDfeggbc4IsS4TRP6eiy2TeZ_OdT1i6PeQ/exec";

  // Match the exact difficulty IDs used in survivor_mode.js
  const DIFFICULTIES = [
    { id: "easy",   en: "EASY",   ja: "初級", zh: "簡單" },
    { id: "normal", en: "NORMAL", ja: "中級", zh: "普通" },
    { id: "hard",   en: "HARD",   ja: "上級", zh: "困難" }
  ];

  const MAX_NAME_LEN = 8;
  const NAME_REGEX = /^[A-Za-z0-9\-_=+<>!@#$%^&*()]{1,8}$/;
  const STRIP_INVALID_REGEX = /[^A-Za-z0-9\-_=+<>!@#$%^&*()]/g;

  const I18N = {
    en: {
      boardTitle: "SURVIVOR TOP 100",
      signTitle: "VICTORY! SIGN THE SCOREBOARD",
      namePlaceholder: "NAME (MAX 8)",
      rules: "Max 8 chars: A-Z, a-z, 0-9, -_=+<> !@#$%^&*()",
      submit: "SUBMIT SCORE",
      submitting: "SAVING...",
      skip: "SKIP",
      close: "CLOSE",
      loading: "Loading rankings...",
      empty: "No records yet for this difficulty.",
      error: "Could not reach scoreboard server.",
      invalidName: "Enter 1–8 valid characters.",
      savedRank: (r) => `Recorded! Your rank: #${r}`,
      colRank: "#",
      colName: "PLAYER",
      colRider: "RIDER",
      colDefeated: "DEFEATED",
      colScore: "SCORE"
    },
    ja: {
      boardTitle: "サバイバー TOP 100",
      signTitle: "優勝！ランキングに名前を刻め",
      namePlaceholder: "名前 (最大8文字)",
      rules: "最大8文字: 英数字 -_=+<> !@#$%^&*()",
      submit: "記録を送信",
      submitting: "送信中...",
      skip: "スキップ",
      close: "閉じる",
      loading: "ランキング読込中...",
      empty: "この難易度の記録はまだありません。",
      error: "スコアボードに接続できませんでした。",
      invalidName: "1〜8文字の有効な文字を入力してください。",
      savedRank: (r) => `登録完了！あなたの順位: ${r}位`,
      colRank: "順位",
      colName: "プレイヤー",
      colRider: "ライダー",
      colDefeated: "撃破数",
      colScore: "スコア"
    },
    zh: {
      boardTitle: "生存模式 TOP 100",
      signTitle: "勝利！留下你的大名",
      namePlaceholder: "玩家名稱 (最多8字)",
      rules: "最多8字：英數字、-_=+<> 與 !@#$%^&*()",
      submit: "登錄成績",
      submitting: "上傳中...",
      skip: "略過",
      close: "關閉",
      loading: "正在載入排行榜...",
      empty: "此難度尚無任何紀錄。",
      error: "無法連線至排行榜伺服器。",
      invalidName: "請輸入 1–8 個允許的字元。",
      savedRank: (r) => `登錄成功！你的排名：第 ${r} 名`,
      colRank: "名次",
      colName: "玩家",
      colRider: "騎士",
      colDefeated: "擊敗數",
      colScore: "分數"
    }
  };

  function getLang() {
    const lang = String(
      g.gameLang ||
      g.GAME_LANG ||
      g.currentLang ||
      g.gameState?.matchConfig?.lang ||
      document.documentElement?.lang ||
      "en"
    ).toLowerCase();
    if (lang.startsWith("zh")) return "zh";
    if (lang.startsWith("ja")) return "ja";
    return "en";
  }

  function L() {
    return I18N[getLang()] || I18N.en;
  }

  function riderLabel(riderId) {
    const id = String(riderId || "").toLowerCase();
    if (typeof g.UI?.riderName === "function") {
      const localized = g.UI.riderName({ id });
      if (localized) return localized;
    }
    return id ? id.replace(/_/g, " ").toUpperCase() : "-";
  }

  function injectStyles() {
    if (document.getElementById("kf-scoreboard-style")) return;
    const style = document.createElement("style");
    style.id = "kf-scoreboard-style";
    style.textContent = `
      .kf-sb-overlay {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(8, 10, 16, 0.86);
        display: flex; align-items: center; justify-content: center;
        padding: 16px; font-family: system-ui, sans-serif; color: #f4f4f6;
      }
      .kf-sb-card {
        width: 100%; max-width: 680px; max-height: 88vh;
        background: #141824; border: 2px solid #e63946; border-radius: 10px;
        box-shadow: 0 12px 40px rgba(0,0,0,0.65);
        display: flex; flex-direction: column; overflow: hidden;
      }
      .kf-sb-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 14px 18px; background: #1d2335; border-bottom: 1px solid #2f3852;
      }
      .kf-sb-title { margin: 0; font-size: 18px; letter-spacing: 1px; color: #ffd166; }
      .kf-sb-close {
        background: #2f3852; color: #fff; border: none; border-radius: 6px;
        padding: 6px 12px; cursor: pointer; font-weight: 700;
      }
      .kf-sb-tabs {
        display: flex; gap: 8px; padding: 10px 18px; background: #181d2c;
        border-bottom: 1px solid #2f3852; flex-wrap: wrap;
      }
      .kf-sb-tab {
        background: #242b40; color: #c7d0e2; border: 1px solid #394463;
        border-radius: 6px; padding: 6px 14px; cursor: pointer; font-weight: 700;
      }
      .kf-sb-tab.active { background: #e63946; color: #fff; border-color: #ff6b6b; }
      .kf-sb-body { padding: 14px 18px; overflow-y: auto; flex: 1; }
      .kf-sb-table { width: 100%; border-collapse: collapse; font-size: 14px; }
      .kf-sb-table th, .kf-sb-table td {
        padding: 8px 10px; text-align: left; border-bottom: 1px solid #252c40;
      }
      .kf-sb-table th { color: #ffd166; position: sticky; top: 0; background: #141824; }
      .kf-sb-table tr.highlight { background: rgba(255, 209, 102, 0.2); font-weight: 700; }
      .kf-sb-form { display: flex; flex-direction: column; gap: 12px; padding: 18px; }
      .kf-sb-summary {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
        background: #1b2133; padding: 10px; border-radius: 8px; text-align: center;
      }
      .kf-sb-summary strong { display: block; font-size: 18px; color: #ffd166; }
      .kf-sb-input {
        width: 100%; box-sizing: border-box; padding: 12px; font-size: 20px;
        letter-spacing: 2px; text-align: center; font-family: monospace;
        background: #0d1018; color: #fff; border: 2px solid #3d4a6d; border-radius: 8px;
      }
      .kf-sb-hint { font-size: 12px; color: #9aa7c2; text-align: center; }
      .kf-sb-msg { font-size: 13px; text-align: center; min-height: 18px; color: #ff7b7b; }
      .kf-sb-msg.ok { color: #6ee7b7; }
      .kf-sb-actions { display: flex; gap: 10px; justify-content: center; }
      .kf-sb-btn {
        padding: 10px 20px; border: none; border-radius: 6px;
        font-weight: 700; cursor: pointer; font-size: 14px;
      }
      .kf-sb-btn.primary { background: #e63946; color: #fff; }
      .kf-sb-btn.secondary { background: #2f3852; color: #e2e8f0; }
      .kf-sb-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    `;
    document.head.appendChild(style);
  }

  function closeModal() {
    document.getElementById("kf-sb-overlay")?.remove();
  }

  function createOverlay(titleText) {
    injectStyles();
    closeModal();

    const overlay = document.createElement("div");
    overlay.id = "kf-sb-overlay";
    overlay.className = "kf-sb-overlay";

    const card = document.createElement("div");
    card.className = "kf-sb-card";

    const header = document.createElement("div");
    header.className = "kf-sb-header";

    const title = document.createElement("h3");
    title.className = "kf-sb-title";
    title.textContent = titleText;

    const closeBtn = document.createElement("button");
    closeBtn.className = "kf-sb-close";
    closeBtn.textContent = L().close;
    closeBtn.onclick = closeModal;

    header.append(title, closeBtn);
    card.appendChild(header);
    overlay.appendChild(card);

    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) closeModal();
    });

    document.body.appendChild(overlay);
    return { overlay, card };
  }

  async function fetchBoard(difficulty) {
    const url = `${API_URL}?difficulty=${encodeURIComponent(difficulty)}&_t=${Date.now()}`;
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function submitScore({ name, difficulty, rider, defeated, score }) {
    const res = await fetch(API_URL, {
      method: "POST",
      // text/plain avoids CORS preflight issues with Google Apps Script
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ name, difficulty, rider, defeated, score })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function renderTable(container, entries, highlightRank = null, statusBanner = "") {
    container.innerHTML = "";
    const t = L();

    if (statusBanner) {
      const banner = document.createElement("p");
      banner.className = "kf-sb-msg ok";
      banner.textContent = statusBanner;
      container.appendChild(banner);
    }

    if (!entries || !entries.length) {
      const empty = document.createElement("p");
      empty.className = "kf-sb-hint";
      empty.textContent = t.empty;
      container.appendChild(empty);
      return;
    }

    const table = document.createElement("table");
    table.className = "kf-sb-table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    [t.colRank, t.colName, t.colRider, t.colDefeated, t.colScore].forEach(label => {
      const th = document.createElement("th");
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    entries.forEach((entry, index) => {
      const rank = index + 1;
      const tr = document.createElement("tr");
      if (highlightRank && rank === highlightRank) {
        tr.classList.add("highlight");
      }

      const cells = [
        String(rank),
        String(entry.name || ""),
        riderLabel(entry.rider),
        String(entry.defeated ?? 0),
        Number(entry.score || 0).toLocaleString()
      ];

      // Using textContent keeps < and > safe from HTML injection
      cells.forEach(val => {
        const td = document.createElement("td");
        td.textContent = val;
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    container.appendChild(table);
  }

  function openBoard(initialDifficulty = "normal", prefetched = null) {
    const t = L();
    const lang = getLang();
    const { card } = createOverlay(t.boardTitle);

    const tabs = document.createElement("div");
    tabs.className = "kf-sb-tabs";

    const body = document.createElement("div");
    body.className = "kf-sb-body";

    card.append(tabs, body);

    let activeDiff = String(initialDifficulty || DIFFICULTIES[0].id).toLowerCase();

    async function loadDiff(diffId, initialData = null) {
      activeDiff = diffId;
      [...tabs.children].forEach(btn => {
        btn.classList.toggle("active", btn.dataset.diff === diffId);
      });

      if (initialData) {
        renderTable(
          body,
          initialData.entries,
          initialData.rank,
          initialData.rank ? t.savedRank(initialData.rank) : ""
        );
        return;
      }

      body.textContent = t.loading;
      try {
        const data = await fetchBoard(diffId);
        if (activeDiff !== diffId) return;
        if (!data.ok) throw new Error(data.error || "API error");
        renderTable(body, data.entries);
      } catch (err) {
        console.warn("[KFScoreboard] Fetch failed:", err);
        body.textContent = t.error;
      }
    }

    DIFFICULTIES.forEach(diff => {
      const btn = document.createElement("button");
      btn.className = "kf-sb-tab";
      btn.dataset.diff = diff.id;
      btn.textContent = diff[lang] || diff.en;
      btn.onclick = () => loadDiff(diff.id);
      tabs.appendChild(btn);
    });

    loadDiff(activeDiff, prefetched);
  }

  function openSubmitModal({ difficulty = "normal", rider = "ichigo", defeated = 0, score = 0 }) {
    const t = L();
    const { card } = createOverlay(t.signTitle);

    const form = document.createElement("div");
    form.className = "kf-sb-form";

    const summary = document.createElement("div");
    summary.className = "kf-sb-summary";

    [
      [t.colRider, riderLabel(rider)],
      [t.colDefeated, String(defeated)],
      [t.colScore, Number(score || 0).toLocaleString()]
    ].forEach(([label, val]) => {
      const box = document.createElement("div");
      const cap = document.createElement("span");
      cap.textContent = label;
      const strong = document.createElement("strong");
      strong.textContent = val;
      box.append(cap, strong);
      summary.appendChild(box);
    });

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = MAX_NAME_LEN;
    input.className = "kf-sb-input";
    input.placeholder = t.namePlaceholder;
    input.autocomplete = "off";
    input.spellcheck = false;

    const hint = document.createElement("div");
    hint.className = "kf-sb-hint";
    hint.textContent = t.rules;

    const msg = document.createElement("div");
    msg.className = "kf-sb-msg";

    input.addEventListener("input", () => {
      const cleaned = input.value.replace(STRIP_INVALID_REGEX, "").slice(0, MAX_NAME_LEN);
      if (input.value !== cleaned) input.value = cleaned;
      msg.textContent = "";
    });

    const actions = document.createElement("div");
    actions.className = "kf-sb-actions";

    const submitBtn = document.createElement("button");
    submitBtn.className = "kf-sb-btn primary";
    submitBtn.textContent = t.submit;

    const skipBtn = document.createElement("button");
    skipBtn.className = "kf-sb-btn secondary";
    skipBtn.textContent = t.skip;
    skipBtn.onclick = () => openBoard(difficulty);

    async function doSubmit() {
      const name = input.value.trim();
      if (!NAME_REGEX.test(name)) {
        msg.textContent = t.invalidName;
        input.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = t.submitting;
      msg.textContent = "";

      try {
        const res = await submitScore({ name, difficulty, rider, defeated, score });
        if (!res.ok) throw new Error(res.error || "Submit failed");
        openBoard(difficulty, res);
      } catch (err) {
        console.warn("[KFScoreboard] Submit failed:", err);
        msg.textContent = t.error;
        submitBtn.disabled = false;
        submitBtn.textContent = t.submit;
      }
    }

    submitBtn.onclick = doSubmit;
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") doSubmit();
    });

    actions.append(submitBtn, skipBtn);
    form.append(summary, input, hint, msg, actions);
    card.appendChild(form);
    setTimeout(() => input.focus(), 50);
  }

  g.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeModal();
  });

  g.KFScoreboard = {
    openBoard,
    openSubmitModal,
    close: closeModal,
    validateName: (s) => NAME_REGEX.test(String(s || "").trim())
  };
})(window);
