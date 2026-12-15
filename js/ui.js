/* js/ui.js
 * Battle HUD and status presentation (Trilingual EN / JA / ZH-Hant, synced with data/moves.json).
 *
 * Patch: numeric-status-hud-2 + cyber-tokusatsu-jp-hud + glass-shatter-dmg-fx + i18n-ja-zh + orientation-unlock + 5-insect-tiers + stronger-dynamo + movelist-riders-sync + movelist-label-hud-sync + dual-battle-scoreboard
 */
(function (g) {
  "use strict";

  const RIDER_META = Object.freeze({
    ichigo: {
      id: "ichigo",
      nameEn: "Kamen Rider Ichigo",
      nameJa: "仮面ライダー1号",
      nameZh: "假面騎士1號",
      maxLp: 3000,
      archetypeEn: "Balanced All-Rounder",
      archetypeJa: "バランス型オールラウンダー",
      archetypeZh: "均衡全能型",
      finisherEn: "Kirimomi Kick / Rider Kick",
      finisherJa: "ライダーきりもみキック / ライダーキック",
      finisherZh: "騎士螺旋踢 / 騎士踢"
    },
    nigo: {
      id: "nigo",
      nameEn: "Kamen Rider Nigo",
      nameJa: "仮面ライダー2号",
      nameZh: "假面騎士2號",
      maxLp: 3300,
      archetypeEn: "Heavy Power",
      archetypeJa: "ヘビーパワー",
      archetypeZh: "重裝力量型",
      finisherEn: "Typhoon Power Break / Rider Punch",
      finisherJa: "タイフーン・パワーブレイク / ライダーパンチ",
      finisherZh: "颱風強力破壞 / 騎士拳"
    },
    v3: {
      id: "v3",
      nameEn: "Kamen Rider V3",
      nameJa: "仮面ライダーV3",
      nameZh: "假面騎士V3",
      maxLp: 3150,
      archetypeEn: "Faint-Lock Speed Demon",
      archetypeJa: "気絶ロック・スピードスター",
      archetypeZh: "暈眩壓制・極速型",
      finisherEn: "V3 Triple Kick",
      finisherJa: "V3トリプルキック",
      finisherZh: "V3三重踢"
    },
    riderman: {
      id: "riderman",
      nameEn: "Riderman",
      nameJa: "ライダーマン",
      nameZh: "騎士人",
      maxLp: 2800,
      archetypeEn: "Low Cost Utility",
      archetypeJa: "低コスト・テクニカル",
      archetypeZh: "低消耗・技巧型",
      finisherEn: "Hook Finisher",
      finisherJa: "スイングアーム・フィニッシャー",
      finisherZh: "繩鉤終結技"
    },
    x: {
      id: "x",
      nameEn: "Kamen Rider X",
      nameJa: "仮面ライダーX",
      nameZh: "假面騎士X",
      maxLp: 2960,
      archetypeEn: "Ridol Weapon Specialist",
      archetypeJa: "ライドル武器スペシャリスト",
      archetypeZh: "萊多爾武器專家",
      finisherEn: "Vacuum Hell Wheel",
      finisherJa: "真空地獄車",
      finisherZh: "真空地獄車"
    },
    amazon: {
      id: "amazon",
      nameEn: "Kamen Rider Amazon",
      nameJa: "仮面ライダーアマゾン",
      nameZh: "假面騎士亞馬遜",
      maxLp: 2700,
      evasionRate: 0.10,
      archetypeEn: "Rushdown / Glass Cannon",
      archetypeJa: "ラッシュダウン / 超火力紙装甲",
      archetypeZh: "猛攻突進 / 高爆發脆皮",
      finisherEn: "Daisetsudan / Amazon Kick",
      finisherJa: "大切断 / アマゾンキック",
      finisherZh: "大切斷 / 亞馬遜踢"
    },
    stronger: {
      id: "stronger",
      nameEn: "Kamen Rider Stronger",
      nameJa: "仮面ライダーストロンガー",
      nameZh: "假面騎士強人",
      maxLp: 3200,
      archetypeEn: "Electro-Cyborg / High Voltage Burst",
      archetypeJa: "電気人間 / 超高圧バースト",
      archetypeZh: "電氣改造人 / 超高壓爆發",
      finisherEn: "Super Electron Drill Kick / Stronger Electro Kick",
      finisherJa: "超電子ドリルキック / ストロンガー電キック",
      finisherZh: "超電子鑽頭踢 / 強人電踢"
    }
  });

  const DIFF_KEY_TO_MULTIPLIER = Object.freeze({
    easy: 1.0,
    hopper: 1.0,
    balanced: 1.25,
    cricket: 1.25,
    defensive: 1.5,
    beetle: 1.5,
    master: 2.0,
    ant: 2.0,
    rider: 2.5
  });

  const I18N_UI = Object.freeze({
    en: {
      statusNames: {
        // Ichigo
        typhoon_speed: "Typhoon Charge",
        charge_speed: "Typhoon Charge",
        charge: "Typhoon Charge",
        focus: "Typhoon Focus",
        typhoon_focus: "Typhoon Focus",
        typhoon_bless: "Typhoon Bless",
        rider_high_jump: "Rider High Jump",

        // Nigo
        red_shutter: "Typhoon Red Shutter",
        typhoon_red_shutter: "Typhoon Red Shutter",
        shutter: "Typhoon Red Shutter",
        power_focus: "Power Focus",
        "power focus": "Power Focus",
        rider_power_jump: "Rider Power Jump",
        battle_cry: "Battle Cry",

        // V3
        double_typhoon_speed: "Accelerator",
        double_typhoon: "Accelerator",
        "double typhoon": "Accelerator",
        accelerator: "Accelerator",
        red_lamp_boost: "Red Lamp Focus",
        red_lamp_focus: "Red Lamp Focus",
        red_lamp: "Red Lamp Focus",
        "red lamp": "Red Lamp Focus",
        v3_focus: "Red Lamp Focus",
        leap: "Leap",

        // Riderman
        accuracy_focus: "Target Lock",
        target_lock: "Target Lock",
        arm_calibration: "Target Lock",
        rope_bind: "Rope Arm Tie-Up",
        rope_tie_up: "Rope Arm Tie-Up",
        bind: "Rope Arm Tie-Up",
        high_leap: "High Leap",
        airborne_evasion: "Airborne Evasion",

        // X
        mercury_atk: "Mercury Overdrive",
        "mercury atk": "Mercury Overdrive",
        mercury_overdrive: "Mercury Overdrive",
        mercury_def: "Mercury Fortification",
        "mercury def": "Mercury Fortification",
        mercury_fortification: "Mercury Fortification",
        kaizorg_vitality: "Kaizorg Vitality",

        // Amazon
        inca_blessing: "Inca Blessing",
        "inca blessing": "Inca Blessing",
        gigi_focus: "Gigi Focus",
        "gigi focus": "Gigi Focus",
        wild_leap: "Wild Leap",
        wild_instinct: "Wild Instinct",
        bleeding: "Bleeding",

        // Stronger
        electro_coat: "Electro-Magnetic Field",
        electro_magnetic_field: "Electro-Magnetic Field",
        electro: "Electro-Magnetic Field",
        electro_dynamo: "Electro Dynamo",
        dynamo: "Electro Dynamo",
        paralyze_shock: "Paralyze Shock",
        shock: "Paralyze Shock",
        war_cry: "War Cry",

        // Shared / Generic
        jump: "Jump",
        airborne_boost: "Airborne Boost",
        air: "Airborne Boost",
        lprecover: "LP Recovery",
        lpRecovery: "LP Recovery",
        lp_recovery: "LP Recovery"
      },
      diffLabels: {
        easy: "Tree-hopper",
        balanced: "Cricket",
        defensive: "Beetle",
        master: "Bullet Ant",
        soul: "Bullet Ant",
        rider: "Rider"
      },
      statLabels: {
        attack: "ATK",
        dAttack: "D-ATK",
        sAttack: "S-ATK",
        armor: "damage taken",
        speed: "charge speed",
        hit: "HIT",
        evs: "EVS",
        hitUnit: "pp",
        evsUnit: "pp",
        lpPerTurn: "LP/turn",
        breaksOnDmg: "breaks on LP damage",
        enableSpecials: "S-Moves unlocked",
        turnShort: "t",
        durationDetail: (t) => `Engine duration remaining: ${t} turns.`,
        periodicDue: "Eligible for this turn's periodic payment.",
        periodicInitial: "No periodic payment on the initial application turn.",
        periodicRule:
          "Regeneration resolves before bleeding. Regeneration cannot revive a fighter at zero LP."
      },
      hud: {
        lp: "LP",
        chi: "CHI",
        faint: "FAINT",
        faintAria: "Faint buildup",
        faintedOverlay: "FAINTED!",
        ko: "KO",
        faintedState: "FAINTED — forced recovery",
        airborneState: (t) => `AIRBORNE · ${t}t`,
        lowChiText: "LOW CHI · damage taken +25% · EVS -25pp",
        lowChiTitle:
          "Below 5 CHI: incoming LP damage is multiplied by 1.25, evasion is reduced by 25 percentage points, and faint buildup is increased.",
        highChiText: "HIGH CHI · ATK +20% · HIT +20pp",
        highChiTitle:
          "Above 14 CHI: the attack resolver can apply +20% damage and +20 percentage points of accuracy. The attack's CHI cost is paid before these checks.",
        specialsLockedText: "S-MOVES LOCKED · Use Electro Dynamo (W+K)",
        specialsLockedTitle:
          "Stronger's S-stance finishers require Electro Dynamo (W+K) to be active.",
        p1PadLabel: "PLAYER 1 [W-A-S-D + I-J-K-L]",
        p2PadLabel: "PLAYER 2 [ARROWS + 1-2-3-5]",
        lockedFlag: "LOCKED!",
        readyText: "READY",
        tapToCharge: "TAP DIRECTION TO CHARGE"
      },
      score: {
        title: "BATTLE SCORE",
        p1Tag: "P1",
        p2Tag: "P2",
        win: "WIN",
        loss: "LOSE",
        draw: "DRAW",
        damageBase: "Damage / Overkill",
        remainingLp: "Remaining LP",
        perfectBonus: "Perfect Win Bonus",
        roundBonus: "Speed Bonus",
        chiScore: "Remaining CHI",
        executionScore: "D & S Executions",
        defenseScore: "Guard Mitigation",
        dizzyScore: "Dizzy Inflicted",
        subtotal: "Subtotal",
        multiplier: "Difficulty",
        total: "TOTAL SCORE",
        closeAria: "Hide score panel"
      }
    },

    ja: {
      statusNames: {
        bleeding: "出血",
        paralyze_shock: "電撃麻痺",
        shock: "電撃麻痺",
        airborne_boost: "空中強化",
        air: "空中強化",
        lprecover: "LP回復",
        lpRecovery: "LP回復",
        lp_recovery: "LP回復"
      },
      diffLabels: {
        easy: "ツノゼミ",
        balanced: "コオロギ",
        defensive: "カブトムシ",
        master: "パラポネラ",
        soul: "パラポネラ",
        rider: "ライダー"
      },
      statLabels: {
        attack: "攻撃力",
        dAttack: "通常攻撃",
        sAttack: "必殺技",
        armor: "被ダメージ",
        speed: "チャージ速度",
        hit: "命中",
        evs: "回避",
        hitUnit: "%",
        evsUnit: "%",
        lpPerTurn: "LP/ターン",
        breaksOnDmg: "被ダメージで解除",
        enableSpecials: "必殺技解放",
        turnShort: "T",
        durationDetail: (t) => `残り持続ターン: ${t}ターン`,
        periodicDue: "このターンに継続効果が発動します。",
        periodicInitial: "付与された最初のターンは継続効果は発動しません。",
        periodicRule:
          "回復は出血ダメージより先に処理されます。LPが0のライダーは回復では復活しません。"
      },
      hud: {
        lp: "LP",
        chi: "氣",
        faint: "気絶",
        faintAria: "気絶ゲージ",
        faintedOverlay: "気絶中！",
        ko: "KO",
        faintedState: "気絶中 ― 強制回復ターン",
        airborneState: (t) => `空中状態 · ${t}T`,
        lowChiText: "氣不足 · 被ダメージ +25% · 回避 -25%",
        lowChiTitle:
          "氣が5未満：受けるLPダメージが1.25倍になり、回避率が25%低下し、気絶値が溜まりやすくなります。",
        highChiText: "氣充満 · 攻撃力 +20% · 命中 +20%",
        highChiTitle:
          "氣が14超：攻撃時にダメージ+20%・命中率+20%のボーナスが適用されます（技の氣コスト消費後に判定）。",
        specialsLockedText: "必殺技ロック中 · エレクトロダイナモ(W+K)で解放",
        specialsLockedTitle:
          "ストロンガーの必殺技（S系統）を使用するには、エレクトロダイナモ（W+K）の発動が必要です。",
        p1PadLabel: "プレイヤー 1 [W-A-S-D + I-J-K-L]",
        p2PadLabel: "プレイヤー 2 [矢印キー + 1-2-3-5]",
        lockedFlag: "確定！",
        readyText: "準備完了",
        tapToCharge: "方向キーでチャージ"
      },
      score: {
        title: "バトルスコア",
        p1Tag: "P1",
        p2Tag: "P2",
        win: "勝利",
        loss: "敗北",
        draw: "引き分け",
        damageBase: "与ダメージ・オーバーキル",
        remainingLp: "残存LP",
        perfectBonus: "パーフェクト勝利",
        roundBonus: "スピードボーナス",
        chiScore: "残存氣",
        executionScore: "D・S技ヒット",
        defenseScore: "ガード軽減",
        dizzyScore: "気絶誘発",
        subtotal: "小計",
        multiplier: "難易度倍率",
        total: "総合スコア",
        closeAria: "スコア表示を閉じる"
      }
    },

    zh: {
      statusNames: {
        bleeding: "出血",
        paralyze_shock: "電擊麻痺",
        shock: "電擊麻痺",
        airborne_boost: "空中強化",
        air: "空中強化",
        lprecover: "LP回復",
        lpRecovery: "LP回復",
        lp_recovery: "LP回復"
      },
      diffLabels: {
        easy: "角蟬",
        balanced: "蟋蟀",
        defensive: "獨角仙",
        master: "子彈蟻",
        soul: "子彈蟻",
        rider: "騎士"
      },
      statLabels: {
        attack: "攻擊力",
        dAttack: "普通攻擊",
        sAttack: "必殺技",
        armor: "受到傷害",
        speed: "蓄力速度",
        hit: "命中",
        evs: "迴避",
        hitUnit: "%",
        evsUnit: "%",
        lpPerTurn: "LP/回合",
        breaksOnDmg: "受LP傷害時解除",
        enableSpecials: "必殺技已解鎖",
        turnShort: "回合",
        durationDetail: (t) => `剩餘持續回合：${t} 回合`,
        periodicDue: "本回合將觸發持續效果。",
        periodicInitial: "賦予效果的首回合不會觸發持續結算。",
        periodicRule:
          "回復效果會在出血傷害之前結算。LP歸零的騎士無法透過回復復活。"
      },
      hud: {
        lp: "LP",
        chi: "氣",
        faint: "暈眩",
        faintAria: "暈眩值",
        faintedOverlay: "暈眩中！",
        ko: "KO",
        faintedState: "暈眩中 — 強制恢復回合",
        airborneState: (t) => `滯空狀態 · ${t}回合`,
        lowChiText: "氣力不足 · 受到傷害 +25% · 迴避 -25%",
        lowChiTitle:
          "氣低於 5：受到的 LP 傷害乘以 1.25 倍，迴避率降低 25%，且更容易累積暈眩值。",
        highChiText: "氣力充盈 · 攻擊力 +20% · 命中 +20%",
        highChiTitle:
          "氣高於 14：攻擊判定時可獲得 +20% 傷害與 +20% 命中率加成（在扣除招式氣消耗後判定）。",
        specialsLockedText: "必殺技鎖定中 · 使用電子發電機 (W+K) 解鎖",
        specialsLockedTitle:
          "強人的 S 系統必殺技需要先啟動電子發電機（W+K）才能使用。",
        p1PadLabel: "玩家 1 [W-A-S-D + I-J-K-L]",
        p2PadLabel: "玩家 2 [方向鍵 + 1-2-3-5]",
        lockedFlag: "已鎖定！",
        readyText: "準備就緒",
        tapToCharge: "點擊方向鍵蓄力"
      },
      score: {
        title: "戰鬥得分",
        p1Tag: "P1",
        p2Tag: "P2",
        win: "勝利",
        loss: "敗北",
        draw: "平手",
        damageBase: "輸出傷害",
        remainingLp: "剩餘血量",
        perfectBonus: "完勝獎勵",
        roundBonus: "速勝獎勵",
        chiScore: "剩餘氣量",
        executionScore: "命中得分",
        defenseScore: "防禦減傷得分",
        dizzyScore: "暈眩得分",
        subtotal: "小計",
        multiplier: "難度分",
        total: "總得分",
        closeAria: "隱藏積分面板"
      }
    }
  });

  // Legacy English move/status aliases -> Updated canonical English names
  const EN_LEGACY_NORMALIZATIONS = Object.freeze([
    ["Mercury Attack", "Mercury Overdrive"],
    ["Mercury Defense", "Mercury Fortification"],
    ["Arm Calibration", "Target Lock"],
    ["V3 Focus", "Red Lamp Focus"],
    ["Cassette Combo", "Rope Arm Hook"],
    ["Standard Guard", "Guard"]
  ]);

  // Fallback & legacy alias tuples: [enTerm, jaTerm, zhHantTerm]
  // (Canonical move & rider names auto-merge from data/moves.json)
  const BASE_TRANSLATION_TERMS = [
    ...Object.values(RIDER_META).flatMap(r => [
      [r.nameEn, r.nameJa, r.nameZh],
      [r.archetypeEn, r.archetypeJa, r.archetypeZh]
    ]),
    ["Typhoon Charge", "タイフーンチャージ", "颱風充能"],
    ["Typhoon Focus", "タイフーン集中", "颱風集中"],
    ["Typhoon Bless", "タイフーンの加護", "颱風祝福"],
    ["Rider High Jump", "ライダー大ジャンプ", "騎士高躍"],
    ["Typhoon Red Shutter", "タイフーン・レッドシャッター", "颱風紅快門"],
    ["Power Focus", "パワー集中", "力量集中"],
    ["Rider Power Jump", "ライダーパワージャンプ", "騎士強力跳躍"],
    ["Battle Cry", "バトルクライ", "戰吼"],
    ["Accelerator", "アクセラレーター", "加速器"],
    ["Red Lamp Focus", "レッドランプ集中", "紅燈集中"],
    ["Target Lock", "ターゲットロック", "目標鎖定"],
    ["Rope Arm Tie-Up", "ロープアーム拘束", "繩索臂束縛"],
    ["Rope Arm Hook", "ロープアーム・フック", "繩索臂鉤擊"],
    ["High Leap", "ハイジャンプ", "高跳躍"],
    ["Airborne Evasion", "空中回避", "空中迴避"],
    ["Mercury Overdrive", "マーキュリー・オーバードライブ", "水銀超載"],
    ["Mercury Fortification", "マーキュリー装甲強化", "水銀裝甲強化"],
    ["Kaizorg Vitality", "カイゾーグの活力", "改造人活力"],
    ["Inca Blessing", "インカの祝福", "印加祝福"],
    ["Gigi Focus", "ギギ集中", "基基集中"],
    ["Wild Leap", "野生の大跳躍", "野性飛躍"],
    ["Wild Instinct", "野生の本能", "野性本能"],
    ["Electro-Magnetic Field", "電磁フィールド", "電磁力場"],
    ["Electro Dynamo", "エレクトロダイナモ", "電子發電機"],
    ["War Cry", "ウォークライ", "戰吼"],
    ["Super Electron Drill Kick", "超電子ドリルキック", "超電子鑽頭踢"],
    ["Airborne Boost", "空中強化", "空中強化"],
    ["Arm Calibration", "ターゲットロック", "目標鎖定"],
    ["Mercury Defense", "マーキュリー装甲強化", "水銀裝甲強化"],
    ["Mercury Attack", "マーキュリー・オーバードライブ", "水銀超載"],
    ["Cassette Combo", "ロープアーム・フック", "繩索臂鉤擊"],
    ["Standard Guard", "ガード", "防禦"],
    ["Paralyze Shock", "電撃麻痺", "電擊麻痺"],
    ["Double Typhoon", "アクセラレーター", "加速器"],
    ["Red Shutter", "タイフーン・レッドシャッター", "颱風紅快門"],
    ["Mercury Atk", "マーキュリー・オーバードライブ", "水銀超載"],
    ["Mercury Def", "マーキュリー装甲強化", "水銀裝甲強化"],
    ["LP Recovery", "LP回復", "LP回復"],
    ["Charge Speed", "タイフーンチャージ", "颱風充能"],
    ["Rope Bind", "ロープアーム拘束", "繩索臂束縛"],
    ["Red Lamp", "レッドランプ集中", "紅燈集中"],
    ["V3 Focus", "レッドランプ集中", "紅燈集中"],
    ["Bleeding", "出血", "出血"],
    ["Punches", "連続パンチ", "連續拳"],
    ["Shutter", "タイフーン・レッドシャッター", "颱風紅快門"],
    ["Dynamo", "エレクトロダイナモ", "電子發電機"],
    ["Electro", "電磁フィールド", "電磁力場"],
    ["Chop", "V3チョップ", "V3手刀"],
    ["Leap", "V3大ジャンプ", "V3大跳躍"],
    ["Jump", "ジャンプ", "跳躍"]
  ];

  // Maps riderId + airborne/jump status IDs to their canonical Jump move names in the Movelist
  const RIDER_AIRBORNE_MOVE_ALIASES = Object.freeze({
    ichigo: [
      "Rider High Jump",
      "ライダー大ジャンプ",
      "騎士高躍",
      "Airborne Boost",
      "空中強化"
    ],
    nigo: [
      "Rider Power Jump",
      "ライダーパワージャンプ",
      "騎士強力跳躍",
      "Airborne Boost",
      "空中強化"
    ],
    v3: [
      "Leap",
      "V3大ジャンプ",
      "V3大跳躍",
      "Airborne Boost",
      "空中強化"
    ],
    riderman: [
      "High Leap",
      "ハイジャンプ",
      "高跳躍",
      "Airborne Evasion",
      "空中回避",
      "空中迴避",
      "Airborne Boost"
    ],
    x: [
      "Jump",
      "ジャンプ",
      "跳躍",
      "Airborne Boost",
      "空中強化"
    ],
    amazon: [
      "Wild Leap",
      "野生の大跳躍",
      "野性飛躍",
      "Airborne Boost",
      "空中強化"
    ],
    stronger: [
      "Jump",
      "ジャンプ",
      "跳躍",
      "Airborne Boost",
      "空中強化"
    ]
  });

  const renderedTags = new WeakMap();
  const riderHitCounters = new Map();
  let lastTrackedRound = null;
  let lastScoreboardSignature = "";
  let dismissedScoreboardSignature = "";
  let translationRegexRules = {
    ja: [],
    zh: []
  };

  const byId = id => document.getElementById(id);

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatInt(val) {
    return Math.round(number(val)).toLocaleString("en-US");
  }

  const EN_LEGACY_REGEX_RULES = Object.freeze(
    EN_LEGACY_NORMALIZATIONS.map(([oldTerm, newTerm]) => [
      new RegExp(`\\b${escapeRegExp(oldTerm)}\\b`, "g"),
      newTerm
    ])
  );

  function compileTermRules(termMap) {
    const sorted = Array.from(termMap.entries()).sort(
      (a, b) => b[0].length - a[0].length
    );
    return sorted.map(([enTerm, targetTerm]) => {
      const escaped = escapeRegExp(enTerm);
      const startsWord = /^[A-Za-z0-9]/.test(enTerm);
      const endsWord = /[A-Za-z0-9]$/.test(enTerm);
      const pattern = `${startsWord ? "\\b" : ""}${escaped}${endsWord ? "\\b" : ""}`;
      return [new RegExp(pattern, "gi"), targetTerm];
    });
  }

  function getMovesLangBlock(riderEntry, lang) {
    if (!riderEntry || typeof riderEntry !== "object") return null;
    if (lang === "ja") return riderEntry.ja || null;
    if (lang === "zh") {
      return (
        riderEntry.zh ||
        riderEntry["zh-Hant"] ||
        riderEntry["zh-HK"] ||
        riderEntry["zh-TW"] ||
        null
      );
    }
    return riderEntry.en || null;
  }

  /** Compiles EN -> JA / ZH-Hant regex rules sorted longest-first from base aliases + data/moves.json. */
  function rebuildTranslationRules(movesData) {
    const maps = {
      ja: new Map(),
      zh: new Map()
    };

    for (const [enTerm, jaTerm, zhTerm] of BASE_TRANSLATION_TERMS) {
      if (!enTerm) continue;
      if (jaTerm) maps.ja.set(enTerm, jaTerm);
      if (zhTerm) maps.zh.set(enTerm, zhTerm);
    }

    if (movesData && typeof movesData === "object") {
      const categories = ["basic", "special", "utilities", "defense"];
      for (const riderEntry of Object.values(movesData)) {
        const enObj = riderEntry?.en;
        if (!enObj) continue;

        for (const lang of ["ja", "zh"]) {
          const targetObj = getMovesLangBlock(riderEntry, lang);
          if (!targetObj) continue;

          if (enObj.name && targetObj.name) {
            maps[lang].set(String(enObj.name).trim(), String(targetObj.name).trim());
          }

          for (const cat of categories) {
            const enMoves = Array.isArray(enObj[cat]) ? enObj[cat] : [];
            const targetMoves = Array.isArray(targetObj[cat]) ? targetObj[cat] : [];
            const len = Math.min(enMoves.length, targetMoves.length);
            for (let i = 0; i < len; i++) {
              const enName = String(enMoves[i]?.name || "").trim();
              const targetName = String(targetMoves[i]?.name || "").trim();
              if (enName && targetName && enName !== targetName) {
                maps[lang].set(enName, targetName);
              }
            }
          }
        }
      }
    }

    translationRegexRules = {
      ja: compileTermRules(maps.ja),
      zh: compileTermRules(maps.zh)
    };
  }

  // Initialize immediately with base terms, then enrich asynchronously from data/moves.json
  rebuildTranslationRules(g.__kfMovesData || null);

  function loadMovesData() {
    if (g.__kfMovesData) return Promise.resolve(g.__kfMovesData);
    if (!g.__kfMovesFetch) {
      g.__kfMovesFetch = fetch("data/moves.json")
        .then(r => {
          if (!r.ok) throw new Error(r.status);
          return r.json();
        })
        .then(raw => {
          const data = raw.movelists || raw;
          g.__kfMovesData = data;
          rebuildTranslationRules(data);
          if (typeof document !== "undefined") syncBattleStaticDOM();
          return data;
        })
        .catch(err => {
          g.__kfMovesFetch = null;
          console.warn("Failed to load data/moves.json in ui.js:", err);
          return null;
        });
    } else {
      g.__kfMovesFetch.then(data => {
        if (data) {
          g.__kfMovesData = data;
          rebuildTranslationRules(data);
          if (typeof document !== "undefined") syncBattleStaticDOM();
        }
      });
    }
    return g.__kfMovesFetch;
  }

  loadMovesData();

  /** Permanently disables and removes any portrait-rotation blocker overlay (fixes PLiCy/browser iframe lock). */
  function disablePortraitOrientationOverlay() {
    const selectors = [
      "#portrait-orientation-overlay",
      ".portrait-orientation-overlay",
      "#orientation-overlay",
      ".orientation-overlay",
      "#rotate-device-overlay",
      ".rotate-device-overlay"
    ];
    document.querySelectorAll(selectors.join(", ")).forEach(el => {
      el.hidden = true;
      el.style.setProperty("display", "none", "important");
      el.style.setProperty("pointer-events", "none", "important");
      el.style.setProperty("visibility", "hidden", "important");
      el.style.setProperty("z-index", "-1", "important");
      if (el.parentNode) {
        el.parentNode.removeChild(el);
      }
    });
  }

  function getLang() {
    const raw =
      g.gameLang ||
      g.gameState?.matchConfig?.lang ||
      g.gameState?.lang ||
      document.documentElement?.lang ||
      "en";
    const lower = String(raw).trim().toLowerCase();
    if (lower.startsWith("ja")) return "ja";
    if (lower.startsWith("zh")) return "zh";
    return "en";
  }

  function isJa() {
    return getLang() === "ja";
  }

  function isZh() {
    return getLang() === "zh";
  }

  function dict() {
    return I18N_UI[getLang()] || I18N_UI.en;
  }

  function number(value, fallback = 0) {
    const result = Number(value);
    return Number.isFinite(result) ? result : fallback;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pretty(value) {
    return String(Math.round(number(value) * 100) / 100);
  }

  function signed(value) {
    const rounded = Math.round(number(value) * 100) / 100;
    return (rounded > 0 ? "+" : "") + rounded;
  }

  function currentRound() {
    return number(
      g.gameState?.presentationRound ?? g.gameState?.core?.round,
      1
    );
  }

  function resetRiderHitCounters() {
    riderHitCounters.clear();
  }

  function translateEnToTarget(text, lang = getLang()) {
    let out = String(text ?? "");
    const rules = translationRegexRules[lang];
    if (!rules) return out;
    for (const [regex, targetTerm] of rules) {
      out = out.replace(regex, targetTerm);
    }
    return out;
  }

  function statusName(id, langOverride = null) {
    const lang = langOverride || getLang();
    const raw = String(id || "").trim();
    const key = raw.toLowerCase();
    const snakeKey = key.replace(/[\s-]+/g, "_");

    if (lang !== "en" && I18N_UI[lang]?.statusNames) {
      const direct =
        I18N_UI[lang].statusNames[raw] ||
        I18N_UI[lang].statusNames[key] ||
        I18N_UI[lang].statusNames[snakeKey];
      if (direct) return direct;
    }

    const enName =
      I18N_UI.en.statusNames[raw] ||
      I18N_UI.en.statusNames[key] ||
      I18N_UI.en.statusNames[snakeKey] ||
      String(raw || (lang === "en" ? "Status" : "状態"))
        .replace(/_/g, " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());

    return lang === "en" ? enName : translateEnToTarget(enName, lang);
  }

  /**
   * Collects candidate movelist text snippets for a specific Rider & buff/move
   * directly from data/moves.json (plus any direct buff description properties).
   */
  function findMovelistSnippetForBuff(riderId, buff) {
    const snippets = [];

    const directText =
      buff?.movelistText ||
      buff?.hudLabel ||
      buff?.labelText ||
      buff?.desc ||
      buff?.description ||
      buff?.effectText;
    if (typeof directText === "string" && directText.trim()) {
      snippets.push(directText.trim());
    }

    const rawId = String(buff?.id || buff?.name || buff?.label || "").trim();
    if (!rawId) return snippets.join(" | ");

    const enName = statusName(rawId, "en");
    const jaName = statusName(rawId, "ja");
    const zhName = statusName(rawId, "zh");
    const snakeId = rawId.toLowerCase().replace(/[\s-]+/g, "_");

    const isAirborneBuff =
      snakeId.includes("jump") ||
      snakeId.includes("leap") ||
      snakeId.includes("air") ||
      Boolean(buff?.airborne || buff?.effects?.airborne);

    const searchNames = new Set(
      [
        rawId,
        enName,
        jaName,
        zhName,
        ...(isAirborneBuff && RIDER_AIRBORNE_MOVE_ALIASES[riderId]
          ? RIDER_AIRBORNE_MOVE_ALIASES[riderId]
          : [])
      ]
        .map(s => String(s || "").trim().toLowerCase())
        .filter(Boolean)
    );

    const riderMoves = g.__kfMovesData?.[riderId];
    if (riderMoves && typeof riderMoves === "object") {
      const categories = ["utilities", "defense", "basic", "special"];
      for (const langKey of Object.keys(riderMoves)) {
        const langBlock = riderMoves[langKey];
        if (!langBlock || typeof langBlock !== "object") continue;
        for (const cat of categories) {
          const list = Array.isArray(langBlock[cat]) ? langBlock[cat] : [];
          for (const move of list) {
            if (!move || typeof move !== "object") continue;
            const moveName = String(move.name || "").trim().toLowerCase();
            if (moveName && searchNames.has(moveName)) {
              const info = [move.effect, move.remarks]
                .filter(v => typeof v === "string" && v.trim())
                .join(" | ");
              if (info) snippets.push(info);
            }
          }
        }
      }
    }

    return snippets.join(" | ");
  }

  /**
   * Parses explicit stat percentages/values from a Movelist description snippet
   * so that any Movelist label update (e.g., ATK +25% -> ATK +30%) is reflected on the HUD.
   */
  function parseMovelistStatOverrides(snippetText) {
    const overrides = {};
    if (!snippetText) return overrides;

    const text = String(snippetText);

    // D-ATK / Normal Attack %
    const dAtkMatch = text.match(
      /(?:\bD-ATK\b|\bD-Attack\b|\bNormal\s+Attack\b|通常攻撃|普通攻擊|D技攻擊)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*%/i
    );
    if (dAtkMatch) overrides.dAttackPercent = Number(dAtkMatch[1]);

    // S-ATK / Special Attack %
    const sAtkMatch = text.match(
      /(?:\bS-ATK\b|\bS-Attack\b|\bSpecial\s+Attack\b|\bFinisher\s+Attack\b|必殺技(?:攻撃力|威力|攻擊力)?|S技攻擊)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*%/i
    );
    if (sAtkMatch) overrides.sAttackPercent = Number(sAtkMatch[1]);

    // General ATK / Attack % (exclude D-ATK and S-ATK prefixes)
    const atkMatch = text.match(
      /(?:^|[^A-Za-z-])(?:\bATK\b|\bAttack\b|攻撃力|攻擊力)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*%/i
    );
    if (atkMatch) overrides.attackPercent = Number(atkMatch[1]);

    // Damage Taken / Armor %
    const armorMatch = text.match(
      /(?:\bdamage\s+taken\b|\bincoming\s+damage\b|被ダメージ|受到傷害|被傷害)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*%/i
    );
    if (armorMatch) overrides.armorPercent = Number(armorMatch[1]);

    // Charge Speed %
    const speedMatch = text.match(
      /(?:\bcharge\s+speed\b|\bspeed\b|チャージ速度|蓄力速度)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*%/i
    );
    if (speedMatch) overrides.speedPercent = Number(speedMatch[1]);

    // HIT / Accuracy (pp or %)
    const hitMatch = text.match(
      /(?:\bHIT\b|\bAccuracy\b|命中(?:率)?)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*(?:pp|%)/i
    );
    if (hitMatch) overrides.accuracyValue = Number(hitMatch[1]);

    // EVS / Evasion (pp or %)
    const evsMatch = text.match(
      /(?:\bEVS\b|\bEvasion\b|回避(?:率)?|迴避(?:率)?)[^+\-\d%]{0,16}([+-]\d+(?:\.\d+)?)\s*(?:pp|%)/i
    );
    if (evsMatch) overrides.evasionValue = Number(evsMatch[1]);

    return overrides;
  }

  function resolveLocalizedRiderName(player, fallbackSlot) {
    if (!player) return fallbackSlot.toUpperCase();
    const lang = getLang();
    const id = String(player.id || player.riderId || "").toLowerCase();
    const movesEntry = id && g.__kfMovesData?.[id];
    const meta = id && RIDER_META[id];

    const movesLangBlock = movesEntry && getMovesLangBlock(movesEntry, lang);
    if (movesLangBlock?.name) return movesLangBlock.name;

    if (meta) {
      if (lang === "ja" && meta.nameJa) return meta.nameJa;
      if (lang === "zh" && meta.nameZh) return meta.nameZh;
      if (lang === "en" && meta.nameEn) return meta.nameEn;
    }

    const rawName = String(player.name || fallbackSlot.toUpperCase());
    if (lang === "en") return rawName;

    const lower = rawName.toLowerCase();
    for (const r of Object.values(RIDER_META)) {
      if (r.nameEn.toLowerCase() === lower) {
        if (lang === "ja") return r.nameJa;
        if (lang === "zh") return r.nameZh;
      }
    }
    return localizeBattleText(rawName);
  }

  function localizeBattleText(input) {
    const raw = String(input ?? "");
    if (!raw) return raw;

    const lang = getLang();

    if (lang === "en") {
      let enOut = raw;
      for (const [regex, replacement] of EN_LEGACY_REGEX_RULES) {
        enOut = enOut.replace(regex, replacement);
      }
      return enOut;
    }

    let out = raw;

    if (lang === "ja") {
      out = out
        .replace(/^(\+?)\s*AIR$/i, "$1空中強化")
        .replace(/^(\+?)\s*CHARGE$/i, "$1タイフーンチャージ")
        .replace(/^(\+?)\s*FOCUS$/i, "$1集中")
        .replace(/^(\+?)\s*SHUTTER$/i, "$1タイフーン・レッドシャッター")
        .replace(/^(\+?)\s*BIND$/i, "$1ロープアーム拘束")
        .replace(/^(\+?)\s*SHOCK$/i, "$1電撃麻痺")
        .replace(/^(\+?)\s*ELECTRO$/i, "$1電磁フィールド")
        .replace(/^(\+?)\s*DYNAMO$/i, "$1エレクトロダイナモ");

      out = translateEnToTarget(out, "ja");

      out = out
        .replace(/\bGET READY!\b/gi, "バトル開始！")
        .replace(/\bREADY FOR BATTLE!\b/gi, "バトル準備完了！")
        .replace(/\bINTERRUPTED!\b/gi, "中断！")
        .replace(/\bINTERRUPTED\b/gi, "中断！")
        .replace(/\bINTERRUPT!\b/gi, "中断！")
        .replace(/\bINTERRUPT\b/gi, "中断！")
        .replace(/\bTAP DIRECTION TO CHARGE\b/gi, "方向キーでチャージ")
        .replace(/\bHOLD DIRECTION TO CHARGE\b/gi, "方向キー長押しでチャージ")
        .replace(/\bPRESS ACTION KEY\b/gi, "アクションキーで決定")
        .replace(/\bLOCKED!\b/gi, "確定！")
        .replace(/\bLOCKED\b/gi, "確定")
        .replace(/\bFAINTED!\b/gi, "気絶中！")
        .replace(/\bGLANCING HIT\b/gi, "かすりヒット")
        .replace(/\bCOUNTER HIT\b/gi, "カウンター")
        .replace(/\bCRITICAL HIT\b/gi, "クリティカル")
        .replace(/\bGUARD BREAK\b/gi, "ガードブレイク")
        .replace(/\bSCRATCH\b/gi, "かすり傷")
        .replace(/\bBLOCKED\b/gi, "ガード")
        .replace(/\bBLOCK\b/gi, "ガード")
        .replace(/\bGUARD\b/gi, "ガード")
        .replace(/\bEVADED\b/gi, "回避")
        .replace(/\bDODGED\b/gi, "回避")
        .replace(/\bMISSED\b/gi, "ミス")
        .replace(/\bMISS\b/gi, "ミス")
        .replace(/\bHEAL\b/gi, "回復")
        .replace(/\bDRAW GAME\b/gi, "引き分け")
        .replace(/\bDOUBLE KO\b/gi, "ダブルKO")
        .replace(/\bTIME OVER\b/gi, "タイムアップ")
        .replace(/\bYOU WIN!\b/gi, "勝利！")
        .replace(/\bYOU LOSE!\b/gi, "敗北…")
        .replace(/\bVICTORY!\b/gi, "勝利！")
        .replace(/\bVICTORY\b/gi, "勝利！")
        .replace(/\bDEFEAT\.\.\./gi, "敗北…")
        .replace(/\bDEFEAT!\b/gi, "敗北…")
        .replace(/\bDEFEAT\b/gi, "敗北…");

      out = out
        .replace(/\bROUND\s+(\d+)\b/gi, "ラウンド $1")
        .replace(/\bTIME:\s*([0-9.]+)s\b/gi, "残り時間: $1秒")
        .replace(/\bPLAYER\s*1\s+WINS!\b/gi, "プレイヤー1の勝利！")
        .replace(/\bPLAYER\s*2\s+WINS!\b/gi, "プレイヤー2の勝利！")
        .replace(/([^\n\r]+?)\s+WINS!\b/gi, "$1 の勝利！")
        .replace(/\bREADY\b/g, "準備完了");

      out = out
        .replace(/\s+uses\s+/gi, " の ")
        .replace(/\s+used\s+/gi, " の ")
        .replace(/\bCHI\b/g, "氣")
        .replace(/\bFAINT\b/g, "気絶");

      return out;
    }

    // Traditional Chinese ("zh")
    out = out
      .replace(/^(\+?)\s*AIR$/i, "$1空中強化")
      .replace(/^(\+?)\s*CHARGE$/i, "$1颱風充能")
      .replace(/^(\+?)\s*FOCUS$/i, "$1集中")
      .replace(/^(\+?)\s*SHUTTER$/i, "$1颱風紅快門")
      .replace(/^(\+?)\s*BIND$/i, "$1繩索臂束縛")
      .replace(/^(\+?)\s*SHOCK$/i, "$1電擊麻痺")
      .replace(/^(\+?)\s*ELECTRO$/i, "$1電磁力場")
      .replace(/^(\+?)\s*DYNAMO$/i, "$1電子發電機");

    out = translateEnToTarget(out, "zh");

    out = out
      .replace(/\bGET READY!\b/gi, "準備戰鬥！")
      .replace(/\bREADY FOR BATTLE!\b/gi, "戰鬥準備就緒！")
      .replace(/\bINTERRUPTED!\b/gi, "被打斷！")
      .replace(/\bINTERRUPTED\b/gi, "被打斷！")
      .replace(/\bINTERRUPT!\b/gi, "打斷！")
      .replace(/\bINTERRUPT\b/gi, "打斷！")
      .replace(/\bTAP DIRECTION TO CHARGE\b/gi, "點擊方向鍵蓄力")
      .replace(/\bHOLD DIRECTION TO CHARGE\b/gi, "按住方向鍵蓄力")
      .replace(/\bPRESS ACTION KEY\b/gi, "按行動鍵確認")
      .replace(/\bLOCKED!\b/gi, "已鎖定！")
      .replace(/\bLOCKED\b/gi, "已鎖定")
      .replace(/\bFAINTED!\b/gi, "暈眩中！")
      .replace(/\bGLANCING HIT\b/gi, "擦傷命中")
      .replace(/\bCOUNTER HIT\b/gi, "反擊命中")
      .replace(/\bCRITICAL HIT\b/gi, "暴擊")
      .replace(/\bGUARD BREAK\b/gi, "破防")
      .replace(/\bSCRATCH\b/gi, "擦傷")
      .replace(/\bBLOCKED\b/gi, "防禦")
      .replace(/\bBLOCK\b/gi, "防禦")
      .replace(/\bGUARD\b/gi, "防禦")
      .replace(/\bEVADED\b/gi, "迴避")
      .replace(/\bDODGED\b/gi, "迴避")
      .replace(/\bMISSED\b/gi, "未命中")
      .replace(/\bMISS\b/gi, "未命中")
      .replace(/\bHEAL\b/gi, "回復")
      .replace(/\bDRAW GAME\b/gi, "平手")
      .replace(/\bDOUBLE KO\b/gi, "雙重KO")
      .replace(/\bTIME OVER\b/gi, "時間到")
      .replace(/\bYOU WIN!\b/gi, "勝利！")
      .replace(/\bYOU LOSE!\b/gi, "敗北…")
      .replace(/\bVICTORY!\b/gi, "勝利！")
      .replace(/\bVICTORY\b/gi, "勝利！")
      .replace(/\bDEFEAT\.\.\./gi, "敗北…")
      .replace(/\bDEFEAT!\b/gi, "敗北…")
      .replace(/\bDEFEAT\b/gi, "敗北…");

    out = out
      .replace(/\bROUND\s+(\d+)\b/gi, "第 $1 回合")
      .replace(/\bTIME:\s*([0-9.]+)s\b/gi, "剩餘時間: $1秒")
      .replace(/\bPLAYER\s*1\s+WINS!\b/gi, "玩家 1 獲勝！")
      .replace(/\bPLAYER\s*2\s+WINS!\b/gi, "玩家 2 獲勝！")
      .replace(/([^\n\r]+?)\s+WINS!\b/gi, "$1 獲勝！")
      .replace(/\bREADY\b/g, "準備就緒");

    out = out
      .replace(/\s+uses\s+/gi, " 使出 ")
      .replace(/\s+used\s+/gi, " 使出 ")
      .replace(/\bCHI\b/g, "氣")
      .replace(/\bFAINT\b/g, "暈眩");

    return out;
  }

  function syncBattleStaticDOM() {
    disablePortraitOrientationOverlay();

    const d = dict();
    const lang = getLang();

    const p1PadLabel = document.querySelector("#p1-controls .pad-label");
    if (p1PadLabel) p1PadLabel.textContent = d.hud.p1PadLabel;

    const p2PadLabel = document.querySelector("#p2-controls .pad-label");
    if (p2PadLabel) p2PadLabel.textContent = d.hud.p2PadLabel;

    const allLockedFlags = new Set(
      Object.values(I18N_UI).map(entry => entry.hud.lockedFlag)
    );
    const nonEnTapToCharge = new Set(
      Object.entries(I18N_UI)
        .filter(([k]) => k !== "en")
        .map(([, entry]) => entry.hud.tapToCharge)
    );

    ["p1", "p2"].forEach(slot => {
      const stunEl = byId(`${slot}-stun-overlay`);
      if (stunEl) stunEl.textContent = d.hud.faintedOverlay;

      const flagEl = byId(`${slot}-action-flag`);
      if (flagEl && allLockedFlags.has(flagEl.textContent.trim())) {
        flagEl.textContent = d.hud.lockedFlag;
      }

      const chargeTextEl = byId(`${slot}-charge-text`);
      if (chargeTextEl) {
        const localized = localizeBattleText(chargeTextEl.textContent);
        if (localized !== chargeTextEl.textContent) {
          chargeTextEl.textContent = localized;
        }
      }
    });

    ["charge-status-display", "p2-charge-status-display"].forEach(id => {
      const el = byId(id);
      if (!el) return;
      if (lang === "en" && nonEnTapToCharge.has(el.textContent.trim())) {
        el.textContent = I18N_UI.en.hud.tapToCharge;
      } else {
        const localized = localizeBattleText(el.textContent);
        if (localized !== el.textContent) {
          el.textContent = localized;
        }
      }
    });

    [
      "turn-display",
      "turn-timer",
      "splash-round-text",
      "splash-names-text",
      "battle-message",
      "center-action-label"
    ].forEach(id => {
      const el = byId(id);
      if (el && el.textContent) {
        const localized = localizeBattleText(el.textContent);
        if (localized !== el.textContent) {
          el.textContent = localized;
        }
      }
    });

    const activeCore = getActiveCoreState();
    if (activeCore?.winner && g.gameState?.matchConfig?.mode !== "survivor") {
      renderBattleScoreboard(activeCore);
    }
  }

  function periodicAmount(buff, field) {
    return Math.max(
      0,
      number(buff?.[field] ?? buff?.effects?.[field])
    );
  }

  function describeStatus(buff, round = currentRound(), riderId = "") {
    const d = dict();
    const s = d.statLabels;
    const effects = buff?.effects || {};
    const remaining = Math.max(0, number(buff?.roundsLeft ?? buff?.duration));
    const parts = [];
    let harmful = false;

    const movelistSnippet = findMovelistSnippetForBuff(riderId, buff);
    const movelistOverrides = parseMovelistStatOverrides(movelistSnippet);

    const multiplicative = [
      ["attack", s.attack, "attackPercent"],
      ["dAttack", s.dAttack, "dAttackPercent"],
      ["sAttack", s.sAttack, "sAttackPercent"],
      ["armor", s.armor, "armorPercent"],
      ["speed", s.speed, "speedPercent"]
    ];

    for (const [field, label, overrideKey] of multiplicative) {
      const rawEffect = effects[field] ?? buff?.[field];
      const hasOverride = Number.isFinite(movelistOverrides[overrideKey]);

      if (rawEffect === undefined && !hasOverride) continue;

      const computedPercent =
        rawEffect !== undefined ? 100 * (number(rawEffect, 1) - 1) : 0;
      const percent = hasOverride
        ? movelistOverrides[overrideKey]
        : computedPercent;

      if (Math.abs(percent) < 0.000001) continue;

      parts.push(`${label} ${signed(percent)}%`);

      if (field === "armor" ? percent > 0 : percent < 0) {
        harmful = true;
      }
    }

    const rawAccuracy = effects.accuracy ?? buff?.accuracy;
    const hasAccOverride = Number.isFinite(movelistOverrides.accuracyValue);
    if ((rawAccuracy !== undefined && number(rawAccuracy) !== 0) || hasAccOverride) {
      const value = hasAccOverride
        ? movelistOverrides.accuracyValue
        : number(rawAccuracy);
      if (Math.abs(value) >= 0.000001) {
        parts.push(`${s.hit} ${signed(value)}${s.hitUnit}`);
        if (value < 0) harmful = true;
      }
    }

    const rawEvasion = effects.evasion ?? buff?.evasion;
    const hasEvsOverride = Number.isFinite(movelistOverrides.evasionValue);
    if ((rawEvasion !== undefined && number(rawEvasion) !== 0) || hasEvsOverride) {
      const rawEvsNum = number(rawEvasion);
      const computedEvs =
        Math.abs(rawEvsNum) <= 1 ? 100 * rawEvsNum : rawEvsNum;
      const value = hasEvsOverride
        ? movelistOverrides.evasionValue
        : computedEvs;
      if (Math.abs(value) >= 0.000001) {
        parts.push(`${s.evs} ${signed(value)}${s.evsUnit}`);
        if (value < 0) harmful = true;
      }
    }

    if (buff?.enableSpecials || effects.enableSpecials) {
      parts.push(s.enableSpecials);
    }

    const regeneration = periodicAmount(buff, "lpRegen");
    const bleeding = periodicAmount(buff, "lpBleed");

    if (regeneration > 0) parts.push(`+${pretty(regeneration)} ${s.lpPerTurn}`);
    if (bleeding > 0) {
      parts.push(`-${pretty(bleeding)} ${s.lpPerTurn}`);
      harmful = true;
    }

    const fragile = Boolean(
      buff?.cancelOnLpDamage ?? effects.cancelOnLpDamage ?? false
    );
    if (fragile) parts.push(s.breaksOnDmg);

    const periodic = regeneration > 0 || bleeding > 0;
    const firstApplied =
      buff?.periodicAppliedRound ?? buff?.appliedRound ?? round - 1;
    const paymentDue = periodic && remaining > 0 && firstApplied < round;

    const name = statusName(buff?.id || buff?.name || buff?.label);

    const text = [
      name,
      parts.length ? parts.join(", ") : "",
      `${pretty(remaining)}${s.turnShort}`
    ].filter(Boolean).join(" · ");

    const details = [
      name,
      ...parts,
      s.durationDetail(pretty(remaining))
    ];

    if (periodic) {
      details.push(paymentDue ? s.periodicDue : s.periodicInitial);
      details.push(s.periodicRule);
    }

    return {
      id: buff?.id || "",
      name,
      text,
      title: details.join("\n"),
      remaining,
      periodic,
      paymentDue,
      fragile,
      harmful,
      regeneration,
      bleeding
    };
  }

  function renderTags(tray, tags) {
    if (!tray) return;

    const signature = JSON.stringify(tags);
    if (renderedTags.get(tray) === signature) return;

    renderedTags.set(tray, signature);
    const fragment = document.createDocumentFragment();

    for (const tag of tags) {
      const element = document.createElement("span");
      element.className = "buff-tag";
      if (tag.className) element.classList.add(tag.className);
      element.textContent = tag.text;
      element.title = tag.title || tag.text;
      fragment.appendChild(element);
    }

    tray.replaceChildren(fragment);
  }

  function resolveControllerInfo(slot, player) {
    const vs = g.vsSelectionState || {};
    const gs = g.gameState || {};

    let isCPU;
    if (typeof player?.isCPU === "boolean") {
      isCPU = player.isCPU;
    } else if (typeof player?.isCpu === "boolean") {
      isCPU = player.isCpu;
    } else if (typeof player?.cpu === "boolean") {
      isCPU = player.cpu;
    } else if (typeof player?.ai === "boolean") {
      isCPU = player.ai;
    } else if (typeof player?.controller === "string") {
      isCPU = player.controller.toLowerCase() === "cpu";
    } else if (typeof gs?.matchConfig?.[`${slot}IsCPU`] === "boolean") {
      isCPU = gs.matchConfig[`${slot}IsCPU`];
    } else if (typeof gs[`${slot}IsCPU`] === "boolean") {
      isCPU = gs[`${slot}IsCPU`];
    } else if (typeof vs[`${slot}IsCPU`] === "boolean") {
      isCPU = vs[`${slot}IsCPU`];
    } else {
      isCPU = false;
    }

    const rawDiff =
      player?.difficulty ||
      player?.cpuDifficulty ||
      player?.aiDifficulty ||
      gs?.matchConfig?.[`${slot}Difficulty`] ||
      gs[`${slot}Difficulty`] ||
      vs[`${slot}Difficulty`] ||
      "balanced";

    const diffAliases = {
      novice: "easy",
      "tree-hopper": "easy",
      tree_hopper: "easy",
      treehopper: "easy",
      balance: "balanced",
      cricket: "balanced",
      defense: "defensive",
      beetle: "defensive",
      "bullet-ant": "master",
      bullet_ant: "master",
      bulletant: "master",
      soul: "master",
      mcts: "rider"
    };

    let diffKey = String(rawDiff).trim().toLowerCase();
    diffKey = diffAliases[diffKey] || diffKey;

    return { isCPU, diffKey };
  }

  function getActiveCoreState() {
    if (g.gameState?.core?.p1 && g.gameState?.core?.p2) {
      return g.gameState.core;
    }
    if (g.gameState?.p1 && g.gameState?.p2) {
      return g.gameState;
    }
    return null;
  }

  function computeSinglePlayerScore(coreState, slot, diffKey, multiplier) {
    if (typeof g.CombatCore?.calculateScore === "function") {
      return g.CombatCore.calculateScore(coreState, {
        slot,
        difficulty: diffKey,
        multiplier
      });
    }

    // Fallback if CombatCore.calculateScore is unavailable
    const foeSlot = slot === "p1" ? "p2" : "p1";
    const self = coreState[slot];
    const foe = coreState[foeSlot];
    const stats = self.scoreStats || {
      damageDealt: Math.max(0, number(foe.maxLp) - number(foe.lp)),
      dsExecutionPts: 0,
      damageReduced: 0,
      dizzyInflicted: 0
    };

    const outcome = !coreState.winner
      ? "in_progress"
      : coreState.winner === "draw"
        ? "draw"
        : coreState.winner === slot
          ? "win"
          : "loss";

    const maxRounds = Math.max(2, number(g.COMBAT_RULES?.MAX_ROUNDS, 40));
    const currentRoundNum = clamp(number(coreState.round, 1), 1, maxRounds);

    const damageBaseScore = Math.round(5000 * (number(stats.damageDealt) / Math.max(1, number(foe.maxLp, 3000))));
    const remainingLpScore = Math.round(4000 * clamp(number(self.lp) / Math.max(1, number(self.maxLp, 3000)), 0, 1));
    const perfectBonus = (outcome === "win" && number(self.lp) >= number(self.maxLp)) ? 2500 : 0;
    const roundBonus = outcome === "win"
      ? Math.round(clamp((maxRounds - currentRoundNum) / (maxRounds - 1), 0, 1) * 3000)
      : 0;
    const maxChi = Math.max(1, number(self.maxChi, g.COMBAT_RULES?.MAX_CHI || 16));
    const remChi = clamp(number(self.chi), 0, maxChi);
    const chiScore = Math.round(remChi * (1 + remChi / maxChi) * 25);
    const executionScore = Math.round(number(stats.dsExecutionPts));
    const defenseScore = Math.round(number(stats.damageReduced) * 10);
    const dizzyScore = number(stats.dizzyInflicted) * 300;

    const subtotal =
      damageBaseScore +
      remainingLpScore +
      perfectBonus +
      roundBonus +
      chiScore +
      executionScore +
      defenseScore +
      dizzyScore;

    const total = Math.round(subtotal * multiplier);

    return {
      outcome,
      total,
      subtotal,
      multiplier,
      stats: { ...stats },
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

  function calculateBothBattleScores(coreState, options = {}) {
    if (!coreState?.p1 || !coreState?.p2) return null;

    const p1Ctrl = resolveControllerInfo("p1", coreState.p1);
    const p2Ctrl = resolveControllerInfo("p2", coreState.p2);

    // Each player's difficulty multiplier reflects the CPU tier of their opponent (1.0x vs Human)
    const p1DiffKey = options.p1Difficulty ?? (p2Ctrl.isCPU ? p2Ctrl.diffKey : "easy");
    const p2DiffKey = options.p2Difficulty ?? (p1Ctrl.isCPU ? p1Ctrl.diffKey : "easy");

    const p1Multiplier = Number(
      options.p1Multiplier ?? (p2Ctrl.isCPU ? (DIFF_KEY_TO_MULTIPLIER[p1DiffKey] ?? 1.0) : 1.0)
    );
    const p2Multiplier = Number(
      options.p2Multiplier ?? (p1Ctrl.isCPU ? (DIFF_KEY_TO_MULTIPLIER[p2DiffKey] ?? 1.0) : 1.0)
    );

    return {
      p1: computeSinglePlayerScore(coreState, "p1", p1DiffKey, p1Multiplier),
      p2: computeSinglePlayerScore(coreState, "p2", p2DiffKey, p2Multiplier)
    };
  }

  function hideBattleScoreboard() {
    lastScoreboardSignature = "";
    dismissedScoreboardSignature = "";
    const panel = byId("kf-battle-scoreboard");
    if (panel) {
      panel.hidden = true;
      panel.style.display = "none";
    }
  }

  function renderBattleScoreboard(coreState = getActiveCoreState(), options = {}) {
    if (!coreState?.p1 || !coreState?.p2 || !coreState?.winner) return null;

    const scores = calculateBothBattleScores(coreState, options);
    if (!scores) return null;

    const lang = getLang();
    const matchSignature = [
      coreState.winner,
      coreState.round,
      coreState.p1.id,
      coreState.p1.lp,
      coreState.p2.id,
      coreState.p2.lp
    ].join("|");

    if (!options.force && dismissedScoreboardSignature === matchSignature) {
      return scores;
    }

    const fullSignature = `${lang}|${matchSignature}|${scores.p1.total}|${scores.p2.total}`;
    let panel = byId("kf-battle-scoreboard");

    if (panel && lastScoreboardSignature === fullSignature && !panel.hidden) {
      return scores;
    }
    lastScoreboardSignature = fullSignature;

    const d = dict();
    const s = d.score;

    const p1Name = resolveLocalizedRiderName(coreState.p1, "p1");
    const p2Name = resolveLocalizedRiderName(coreState.p2, "p2");

    const outcomeLabel = outcome =>
      outcome === "win" ? s.win : outcome === "loss" ? s.loss : s.draw;

    const outcomeClass = outcome =>
      outcome === "win" ? "kf-sb-win" : outcome === "loss" ? "kf-sb-loss" : "kf-sb-draw";

    const rows = [
      [s.damageBase, scores.p1.breakdown.damageBaseScore, scores.p2.breakdown.damageBaseScore],
      [s.remainingLp, scores.p1.breakdown.remainingLpScore, scores.p2.breakdown.remainingLpScore],
      [s.perfectBonus, scores.p1.breakdown.perfectBonus, scores.p2.breakdown.perfectBonus],
      [s.roundBonus, scores.p1.breakdown.roundBonus, scores.p2.breakdown.roundBonus],
      [s.chiScore, scores.p1.breakdown.chiScore, scores.p2.breakdown.chiScore],
      [s.executionScore, scores.p1.breakdown.executionScore, scores.p2.breakdown.executionScore],
      [s.defenseScore, scores.p1.breakdown.defenseScore, scores.p2.breakdown.defenseScore],
      [s.dizzyScore, scores.p1.breakdown.dizzyScore, scores.p2.breakdown.dizzyScore]
    ];

    if (!panel) {
      panel = document.createElement("div");
      panel.id = "kf-battle-scoreboard";
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-label", s.title);
      const host = byId("battle-screen") || document.body;
      host.appendChild(panel);
    }

    panel.innerHTML = `
      <div class="kf-sb-header">
        <span class="kf-sb-title">${escapeHtml(s.title)}</span>
        <button type="button" class="kf-sb-close" aria-label="${escapeHtml(s.closeAria)}">✕</button>
      </div>

      <div class="kf-sb-summary">
        <div class="kf-sb-card kf-sb-p1 ${scores.p1.outcome === "win" ? "is-winner" : ""}">
          <div class="kf-sb-card-top">
            <span class="kf-sb-slot">${escapeHtml(s.p1Tag)}</span>
            <span class="kf-sb-badge ${outcomeClass(scores.p1.outcome)}">${escapeHtml(outcomeLabel(scores.p1.outcome))}</span>
          </div>
          <div class="kf-sb-rider">${escapeHtml(p1Name)}</div>
          <div class="kf-sb-total">${formatInt(scores.p1.total)}</div>
          <div class="kf-sb-mult">${escapeHtml(s.multiplier)} ×${pretty(scores.p1.multiplier)}</div>
        </div>

        <div class="kf-sb-card kf-sb-p2 ${scores.p2.outcome === "win" ? "is-winner" : ""}">
          <div class="kf-sb-card-top">
            <span class="kf-sb-badge ${outcomeClass(scores.p2.outcome)}">${escapeHtml(outcomeLabel(scores.p2.outcome))}</span>
            <span class="kf-sb-slot">${escapeHtml(s.p2Tag)}</span>
          </div>
          <div class="kf-sb-rider">${escapeHtml(p2Name)}</div>
          <div class="kf-sb-total">${formatInt(scores.p2.total)}</div>
          <div class="kf-sb-mult">${escapeHtml(s.multiplier)} ×${pretty(scores.p2.multiplier)}</div>
        </div>
      </div>

      <div class="kf-sb-table">
        ${rows.map(([label, v1, v2]) => `
          <div class="kf-sb-row">
            <span class="kf-sb-val kf-sb-v1">${formatInt(v1)}</span>
            <span class="kf-sb-label">${escapeHtml(label)}</span>
            <span class="kf-sb-val kf-sb-v2">${formatInt(v2)}</span>
          </div>
        `).join("")}
        <div class="kf-sb-row kf-sb-subtotal-row">
          <span class="kf-sb-val kf-sb-v1">${formatInt(scores.p1.subtotal)}</span>
          <span class="kf-sb-label">${escapeHtml(s.subtotal)}</span>
          <span class="kf-sb-val kf-sb-v2">${formatInt(scores.p2.subtotal)}</span>
        </div>
      </div>
    `;

    const closeBtn = panel.querySelector(".kf-sb-close");
    if (closeBtn) {
      closeBtn.onclick = () => {
        dismissedScoreboardSignature = matchSignature;
        panel.hidden = true;
        panel.style.display = "none";
      };
    }

    panel.hidden = false;
    panel.style.display = "block";
    return scores;
  }

  function updatePlayerHUD(slot, player) {
    if (!player) return;

    const cRound = currentRound();
    if (lastTrackedRound !== null && lastTrackedRound !== cRound) {
      resetRiderHitCounters();
    }
    lastTrackedRound = cRound;

    syncBattleStaticDOM();

    const d = dict();
    const h = d.hud;

    const riderId = String(player.id || player.riderId || "").toLowerCase();
    const fallbackMaxLp = RIDER_META[riderId]?.maxLp || 3000;
    const maxLp = Math.max(1, number(player.maxLp, fallbackMaxLp));
    const lp = clamp(number(player.lp), 0, maxLp);

    const maxChi = Math.max(
      1,
      number(player.maxChi, g.COMBAT_RULES?.MAX_CHI || 16)
    );
    const chi = clamp(number(player.chi), 0, maxChi);

    const faintThreshold = Math.max(
      1,
      number(g.COMBAT_RULES?.FAINT_THRESHOLD, 100)
    );
    const faint = clamp(number(player.faintMeter), 0, faintThreshold);

    const lpPercent = (100 * lp) / maxLp;
    const chiPercent = (100 * chi) / maxChi;
    const faintPercent = (100 * faint) / faintThreshold;

    const nameElement = byId(`${slot}-name`);
    const subtextElement = byId(`${slot}-subtext`);
    const lpElement = byId(`${slot}-lp`);
    const chiElement = byId(`${slot}-chi`);
    const chiFill = byId(`${slot}-chi-bar-fill`);

    if (nameElement) {
      nameElement.textContent = resolveLocalizedRiderName(player, slot);
    }

    if (subtextElement) {
      const { isCPU, diffKey } = resolveControllerInfo(slot, player);

      if (isCPU) {
        const label = d.diffLabels[diffKey] || I18N_UI.en.diffLabels[diffKey] || diffKey.toUpperCase();
        subtextElement.textContent = label;
        subtextElement.classList.add("cpu-subtext");
        subtextElement.classList.remove("human-subtext");
        subtextElement.classList.toggle("rider-tier-subtext", diffKey === "rider");
        subtextElement.hidden = false;
      } else {
        subtextElement.textContent = "";
        subtextElement.classList.remove("cpu-subtext", "human-subtext", "rider-tier-subtext");
        subtextElement.hidden = true;
      }
    }

    if (lpElement) {
      lpElement.textContent = `${h.lp} ${pretty(lp)} / ${pretty(maxLp)}`;
      lpElement.classList.toggle("lp-text-danger", lpPercent < 40);
      lpElement.classList.toggle("lp-text-warn", lpPercent >= 40 && lpPercent <= 60);
    }

    document.querySelectorAll(`#${slot}-lp-bar-fill, .${slot}-lp-fill`).forEach(fill => {
      fill.style.width = `${lpPercent}%`;

      if (lpPercent > 60) {
        fill.style.background =
          "linear-gradient(180deg, rgba(255,255,255,0.32) 0%, transparent 45%), " +
          "linear-gradient(90deg, #00994d 0%, #00e676 55%, #69f0ae 100%)";
        fill.style.boxShadow = "0 0 12px rgba(0, 230, 118, 0.55)";
      } else if (lpPercent >= 40) {
        fill.style.background =
          "linear-gradient(180deg, rgba(255,255,255,0.32) 0%, transparent 45%), " +
          "linear-gradient(90deg, #c67c00 0%, #ffbe0b 55%, #ffe169 100%)";
        fill.style.boxShadow = "0 0 12px rgba(255, 190, 11, 0.6)";
      } else {
        fill.style.background =
          "linear-gradient(180deg, rgba(255,255,255,0.32) 0%, transparent 45%), " +
          "linear-gradient(90deg, #8a001d 0%, #ff1e42 55%, #ff6b8b 100%)";
        fill.style.boxShadow = "0 0 14px rgba(255, 30, 66, 0.85)";
      }
    });

    if (chiElement) {
      chiElement.textContent = `${h.chi} ${pretty(chi)} / ${pretty(maxChi)}`;

      chiElement.classList.toggle("chi-text-low", chi < 5);
      chiElement.classList.toggle("chi-text-full", chi > 14);

      chiElement.style.color =
        chi < 5 ? "#ff4d6d" : chi > 14 ? "#ffd166" : "#00f0ff";
    }

    if (chiFill) {
      chiFill.style.width = `${chiPercent}%`;

      chiFill.classList.toggle("chi-bar-low", chi < 5);
      chiFill.classList.toggle("chi-bar-full", chi > 14);

      if (chi < 5) {
        chiFill.style.background =
          "linear-gradient(90deg, #990022 0%, #ff2a55 60%, #ff758f 100%)";
        chiFill.style.boxShadow = "0 0 10px rgba(255, 42, 85, 0.7)";
      } else if (chi > 14) {
        chiFill.style.background =
          "linear-gradient(90deg, #c27800 0%, #ffd166 60%, #fff3b0 100%)";
        chiFill.style.boxShadow = "0 0 12px rgba(255, 209, 102, 0.8)";
      } else {
        chiFill.style.background =
          "linear-gradient(90deg, #006699 0%, #00d2ff 60%, #7df9ff 100%)";
        chiFill.style.boxShadow = "0 0 10px rgba(0, 210, 255, 0.55)";
      }
    }

    const faintText = byId(`${slot}-faint-text`) || byId(`${slot}-faint`);
    if (faintText) {
      faintText.textContent = `${h.faint} ${pretty(faint)} / ${pretty(faintThreshold)}`;
    }

    const hudContainer = document.querySelector(`.${slot}-hud`);
    if (hudContainer) {
      const faintLabel = hudContainer.querySelector(".faint-label");
      if (faintLabel) {
        faintLabel.textContent = `${h.faint} ${Math.round(faintPercent)}%`;
        faintLabel.classList.toggle("faint-danger", faintPercent >= 75);
      }
    }

    document.querySelectorAll(
      `#${slot}-faint-fill, .${slot}-faint-fill, #${slot}-faint-bar-fill`
    ).forEach(element => {
      element.style.width = `${faintPercent}%`;
      element.style.height = "100%";

      element.setAttribute("role", "progressbar");
      element.setAttribute("aria-valuemin", "0");
      element.setAttribute("aria-valuemax", String(faintThreshold));
      element.setAttribute("aria-valuenow", String(faint));
      element.setAttribute("aria-label", h.faintAria);
    });

    const faintOverlay = byId(`${slot}-stun-overlay`);
    if (faintOverlay) {
      faintOverlay.textContent = h.faintedOverlay;
      faintOverlay.hidden = !player.isFainted;
    }

    const stateLabels = [];
    if (lp <= 0) {
      stateLabels.push(h.ko);
    } else if (player.isFainted) {
      stateLabels.push(h.faintedState);
    }

    if (number(player.airborneTicks) > 0) {
      stateLabels.push(h.airborneState(pretty(player.airborneTicks)));
    }

    const statusElement = byId(`${slot}-status`);
    if (statusElement) {
      statusElement.textContent = stateLabels.join(" / ");
      statusElement.hidden = stateLabels.length === 0;
    }

    const tags = [];
    let hasEnableSpecialsBuff = false;

    for (const buff of player.activeBuffs || []) {
      const roundsLeft = number(buff.roundsLeft ?? buff.duration);
      if (!(roundsLeft > 0)) continue;

      if (
        buff.enableSpecials ||
        buff.effects?.enableSpecials ||
        buff.id === "electro_dynamo"
      ) {
        hasEnableSpecialsBuff = true;
      }

      const description = describeStatus(buff, cRound, riderId);

      tags.push({
        text: description.text,
        title: description.title,
        className: description.harmful ? "combat-debuff" : "combat-buff"
      });
    }

    if (riderId === "stronger" && !hasEnableSpecialsBuff) {
      tags.push({
        text: h.specialsLockedText,
        title: h.specialsLockedTitle,
        className: "debuff-low-power"
      });
    }

    if (chi < 5) {
      tags.push({
        text: h.lowChiText,
        title: h.lowChiTitle,
        className: "debuff-low-power"
      });
    } else if (chi > 14) {
      tags.push({
        text: h.highChiText,
        title: h.highChiTitle,
        className: "buff-full-power"
      });
    }

    renderTags(byId(`${slot}-buff-tray`), tags);

    // Automatically show dual-player scores once battle has ended, or clear on fresh match
    const coreState = getActiveCoreState();
    if (coreState) {
      if (coreState.winner) {
        renderBattleScoreboard(coreState);
      } else {
        hideBattleScoreboard();
      }
    }
  }

  function ensureGlassCrackOverlay(box) {
    let overlay = box.querySelector(".glass-crack-overlay");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.className = "glass-crack-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <svg viewBox="0 0 300 300" preserveAspectRatio="none">
        <!-- Translucent fractured glass shards -->
        <polygon points="150,150 112,88 172,74" fill="rgba(210,248,255,0.16)"/>
        <polygon points="150,150 224,106 206,168" fill="rgba(210,248,255,0.12)"/>
        <polygon points="150,150 92,190 136,228" fill="rgba(210,248,255,0.14)"/>
        <polygon points="150,150 64,122 112,88" fill="rgba(255,255,255,0.09)"/>
        <polygon points="150,150 202,220 140,208" fill="rgba(255,255,255,0.11)"/>

        <!-- Primary radial fracture lines -->
        <g stroke="rgba(255,255,255,0.96)" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M150,150 L118,96 L92,42 L65,6" stroke-width="2.7"/>
          <path d="M118,96 L74,78 L16,50" stroke-width="1.9"/>
          <path d="M150,150 L168,82 L195,34 L216,4" stroke-width="2.5"/>
          <path d="M168,82 L224,58 L280,22" stroke-width="1.8"/>
          <path d="M150,150 L216,114 L268,95 L298,78" stroke-width="2.6"/>
          <path d="M216,114 L254,142 L296,158" stroke-width="1.8"/>
          <path d="M150,150 L204,172 L248,218 L294,268" stroke-width="2.5"/>
          <path d="M204,172 L188,232 L205,296" stroke-width="1.9"/>
          <path d="M150,150 L138,212 L114,264 L96,298" stroke-width="2.7"/>
          <path d="M138,212 L82,248 L26,290" stroke-width="1.8"/>
          <path d="M150,150 L88,182 L38,208 L4,228" stroke-width="2.5"/>
          <path d="M88,182 L44,158 L4,144" stroke-width="1.7"/>
          <path d="M150,150 L72,124 L26,98 L2,82" stroke-width="2.6"/>

          <!-- Secondary concentric spiderweb rings -->
          <path d="M132,120 L158,112 L184,132 L176,164 L144,178 L116,166 L112,136 Z" stroke-width="1.6" stroke-opacity="0.9"/>
          <path d="M104,72 L174,64 L228,106 L218,186 L168,228 L102,216 L66,168 L74,108 Z" stroke-width="1.25" stroke-opacity="0.76"/>
          <path d="M62,38 L192,28 L266,88 L256,222 L184,274 L74,258 L28,194 L32,84 Z" stroke-width="0.95" stroke-opacity="0.58"/>
        </g>

        <!-- Impact center starburst -->
        <circle cx="150" cy="150" r="5.5" fill="rgba(255,255,255,0.98)"/>
      </svg>
    `;

    box.appendChild(overlay);
    return overlay;
  }

  function hashRiderId(str) {
    let hash = 2166136261;
    const s = String(str || "rider").toLowerCase();
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed, step) {
    const x = Math.sin(seed + step * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  }

  function triggerGlassCrack(boxOrId, damageAmount = 0, explicitRiderId = null, isSpecialMove = false) {
    const box = typeof boxOrId === "string" ? byId(boxOrId) : boxOrId;
    if (!box) return;

    const overlay = ensureGlassCrackOverlay(box);
    const svg = overlay.querySelector("svg");

    const boxIdStr = typeof boxOrId === "string" ? boxOrId : (box.id || "");
    const slot = boxIdStr.split("-")[0].toLowerCase();
    const player = g.gameState?.[slot] || g.gameState?.core?.[slot];
    const riderId = String(
      explicitRiderId || player?.id || player?.riderId || slot || "rider"
    ).toLowerCase();

    const currentHit = (riderHitCounters.get(riderId) || 0) + 1;
    riderHitCounters.set(riderId, currentHit);

    const seed = hashRiderId(riderId);

    if (svg) {
      const randAngle = seededRandom(seed, currentHit);
      const randFlip = seededRandom(seed + 100, currentHit);

      const deg = Math.floor(randAngle * 360);
      const flipX = randFlip > 0.5 ? -1 : 1;

      svg.style.transform = `scale(${flipX}, 1) rotate(${deg}deg)`;
    }

    overlay.classList.remove("crack-active", "heavy-crack");
    box.classList.remove("victim-hit-shake", "victim-hit-heavy-shake");

    void overlay.offsetWidth;

    const isHeavy = isSpecialMove || number(damageAmount) >= 300;

    if (isHeavy) {
      overlay.classList.add("heavy-crack");
      box.classList.add("victim-hit-heavy-shake");
    } else {
      box.classList.add("victim-hit-shake");
    }

    overlay.classList.add("crack-active");
  }

  function showDamagePopup(boxId, text, type = "damage", isSpecialMove = false) {
    const box = byId(boxId);
    if (!box) return;

    const rawText = String(text ?? "");

    const dmgMatch = rawText.replace(/,/g, "").match(/(-?\d+(?:\.\d+)?)/);
    const dmgValue = dmgMatch ? Math.abs(number(dmgMatch[1], 0)) : 0;

    const validTypes = new Set(["damage", "heal", "miss", "scratch", "block", "info", "special"]);
    const resolvedType = validTypes.has(type) ? type : "info";

    const isSpecial = isSpecialMove || resolvedType === "special";

    if ((resolvedType === "damage" || resolvedType === "scratch" || resolvedType === "special") && dmgValue > 0) {
      triggerGlassCrack(box, dmgValue, null, isSpecial);
    }

    const popup = document.createElement("div");

    popup.classList.add("damage-popup", resolvedType === "special" ? "damage" : resolvedType);
    if (isSpecial || (dmgValue >= 300 && resolvedType === "damage")) {
      popup.classList.add("heavy-dmg");
    }

    const battleScreen = byId("battle-screen") || document.body;

    const boxRect = box.getBoundingClientRect();
    const screenRect = battleScreen.getBoundingClientRect();

    const activeCount = box.querySelectorAll(".damage-popup").length;
    const topOffsetPercent = activeCount > 0 ? Math.min(0.68, 0.42 + activeCount * 0.12) : 0.42;

    const centerX = (boxRect.left + boxRect.width / 2) - screenRect.left;
    const centerY = (boxRect.top + boxRect.height * topOffsetPercent) - screenRect.top;

    popup.style.position = "absolute";
    popup.style.left = `${centerX}px`;
    popup.style.top = `${centerY}px`;
    popup.style.zIndex = "9999";

    popup.textContent = localizeBattleText(rawText);

    battleScreen.appendChild(popup);

    setTimeout(() => popup.remove(), 1450);
  }

  function showBattleBanner(message) {
    const banner = byId("battle-message");
    if (!banner) return;

    const localized = localizeBattleText(String(message || ""));
    banner.textContent = localized;
    banner.style.whiteSpace = "pre-line";
    banner.hidden = !localized;

    const coreState = getActiveCoreState();
    if (coreState?.winner) {
      renderBattleScoreboard(coreState);
    }
  }

  function showActionBanner(message) {
    const banner = byId("center-action-label");
    if (!banner) return;

    const localized = localizeBattleText(String(message || ""));
    banner.textContent = localized;
    banner.hidden = !localized;
  }

  function installBattleTextObserver() {
    if (g.__kfBattleTextObserverInstalled) return;
    g.__kfBattleTextObserverInstalled = true;

    const watchedIds = [
      "turn-display",
      "turn-timer",
      "splash-round-text",
      "splash-names-text",
      "charge-status-display",
      "p2-charge-status-display",
      "p1-charge-text",
      "p2-charge-text",
      "p1-action-flag",
      "p2-action-flag",
      "battle-message",
      "center-action-label"
    ];

    let isMutating = false;

    const observer = new MutationObserver(mutations => {
      if (isMutating) return;
      isMutating = true;
      try {
        for (const m of mutations) {
          const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
          if (!el || !el.textContent) continue;
          const localized = localizeBattleText(el.textContent);
          if (localized !== el.textContent) {
            el.textContent = localized;
          }
        }
        const coreState = getActiveCoreState();
        if (coreState?.winner) {
          renderBattleScoreboard(coreState);
        }
      } finally {
        isMutating = false;
      }
    });

    const attach = () => {
      syncBattleStaticDOM();
      watchedIds.forEach(id => {
        const el = byId(id);
        if (el) {
          observer.observe(el, { childList: true, characterData: true, subtree: true });
        }
      });
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", attach);
    } else {
      attach();
    }
  }

  function installStyles() {
    if (byId("kf-status-hud-styles")) return;

    if (!byId("kf-jp-hud-fonts")) {
      const fontLink = document.createElement("link");
      fontLink.id = "kf-jp-hud-fonts";
      fontLink.rel = "stylesheet";
      fontLink.href =
        "https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,600;0,700;1,700&family=M+PLUS+1p:wght@700;800;900&family=Noto+Sans+JP:wght@700;900&family=Noto+Sans+TC:wght@700;900&family=Orbitron:wght@700;800;900&display=swap";
      (document.head || document.documentElement).appendChild(fontLink);
    }

    const style = document.createElement("style");
    style.id = "kf-status-hud-styles";

    style.textContent = `
      :root {
        --kf-hud-font-display: 'Orbitron', 'Chakra Petch', 'M PLUS 1p', 'Noto Sans TC', 'Noto Sans JP', 'PingFang TC', 'Microsoft JhengHei', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Meiryo', sans-serif;
        --kf-hud-font-ui: 'Chakra Petch', 'M PLUS 1p', 'Noto Sans TC', 'Noto Sans JP', 'PingFang TC', 'Microsoft JhengHei', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', 'Meiryo', sans-serif;
        --kf-p1-cyan: #00f0ff;
        --kf-p2-pink: #ff2a6d;
        --kf-gold: #ffd166;
      }

      /* --- Force-Disable Portrait Orientation Blocker in All Browser/Iframe Contexts --- */
      #portrait-orientation-overlay,
      .portrait-orientation-overlay,
      #orientation-overlay,
      .orientation-overlay,
      #rotate-device-overlay,
      .rotate-device-overlay {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
        z-index: -1 !important;
      }

      #battle-screen,
      #match-transition-screen,
      #loading-screen {
        font-family: var(--kf-hud-font-ui) !important;
        -webkit-font-smoothing: antialiased;
        text-rendering: optimizeLegibility;
      }

      #battle-hud.hud-bar {
        background:
          radial-gradient(circle at 14% 25%, rgba(0, 240, 255, 0.14) 0%, transparent 42%),
          radial-gradient(circle at 86% 25%, rgba(255, 42, 109, 0.14) 0%, transparent 42%),
          linear-gradient(180deg, rgba(11, 16, 29, 0.96) 0%, rgba(6, 9, 17, 0.94) 100%) !important;
        border: 1px solid rgba(0, 240, 255, 0.32) !important;
        border-top: 2px solid rgba(0, 240, 255, 0.65) !important;
        border-radius: 10px !important;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
        padding: 10px 16px !important;
        position: relative;
        overflow: hidden;
      }

      #p1-name,
      #p2-name {
        font-family: var(--kf-hud-font-display) !important;
        font-size: clamp(0.95rem, 1.65vw, 1.3rem) !important;
        font-weight: 900 !important;
        letter-spacing: 0.06em !important;
        line-height: 1.2 !important;
        margin: 0 0 3px 0 !important;
      }

      #p1-name {
        color: #7df9ff !important;
        text-shadow: 0 0 14px rgba(0, 240, 255, 0.45), 0 2px 4px rgba(0, 0, 0, 0.9) !important;
      }

      #p2-name {
        color: #ff8da8 !important;
        text-shadow: 0 0 14px rgba(255, 42, 109, 0.45), 0 2px 4px rgba(0, 0, 0, 0.9) !important;
      }

      .rider-subtext {
        display: inline-flex;
        align-items: center;
        font-family: var(--kf-hud-font-display) !important;
        font-size: clamp(0.58rem, 1.1vw, 0.7rem) !important;
        font-weight: 800 !important;
        letter-spacing: 0.12em !important;
        margin-top: 0;
        margin-bottom: 5px;
        padding: 1px 8px;
        border-radius: 999px;
        text-transform: uppercase;
        min-height: 1.2em;
      }

      .p2-hud .rider-subtext {
        margin-left: auto;
      }

      .rider-subtext.human-subtext {
        color: #00f0ff;
        background: rgba(0, 240, 255, 0.12);
        border: 1px solid rgba(0, 240, 255, 0.35);
      }

      .rider-subtext.cpu-subtext {
        color: #ffd166;
        background: rgba(255, 209, 102, 0.12);
        border: 1px solid rgba(255, 209, 102, 0.4);
        text-shadow: 0 0 8px rgba(255, 209, 102, 0.45);
      }

      .rider-subtext.rider-tier-subtext {
        color: #f3d5ff;
        background: rgba(187, 100, 255, 0.2);
        border: 1px solid rgba(224, 166, 255, 0.65);
        box-shadow: 0 0 10px rgba(187, 100, 255, 0.4);
      }

      .stat-line {
        margin: 2px 0 !important;
      }

      .stat-value-styled,
      #p1-lp,
      #p2-lp,
      #p1-chi,
      #p2-chi {
        font-family: var(--kf-hud-font-display) !important;
        font-variant-numeric: tabular-nums;
        font-size: clamp(0.76rem, 1.25vw, 0.94rem) !important;
        font-weight: 800 !important;
        letter-spacing: 0.06em !important;
        color: #f8fafc !important;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.95), 0 0 8px rgba(0, 240, 255, 0.25) !important;
        filter: none !important;
      }

      #p1-lp.lp-text-warn,
      #p2-lp.lp-text-warn {
        color: #ffd166 !important;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.95), 0 0 10px rgba(255, 209, 102, 0.45) !important;
      }

      #p1-lp.lp-text-danger,
      #p2-lp.lp-text-danger {
        color: #ff5c77 !important;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.95), 0 0 12px rgba(255, 42, 85, 0.65) !important;
      }

      .lp-bar-wrapper {
        position: relative;
        width: 100%;
        height: 15px !important;
        background: linear-gradient(180deg, #05080f 0%, #101726 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.24) !important;
        margin: 3px 0 6px 0 !important;
        border-radius: 4px !important;
        overflow: hidden;
        box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.9), 0 1px 0 rgba(255, 255, 255, 0.06) !important;
        transform: skewX(-14deg);
      }

      .p2-hud .lp-bar-wrapper {
        transform: skewX(14deg);
      }

      .lp-bar-wrapper::after {
        content: "";
        position: absolute;
        inset: 0;
        background-image: repeating-linear-gradient(
          90deg,
          transparent 0,
          transparent calc(10% - 1.5px),
          rgba(5, 8, 15, 0.55) calc(10% - 1.5px),
          rgba(5, 8, 15, 0.55) 10%
        );
        pointer-events: none;
        z-index: 2;
      }

      .lp-bar-fill {
        width: 100%;
        height: 100%;
        border-radius: 2px;
        transition: width 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                    background 0.3s ease,
                    box-shadow 0.3s ease !important;
      }

      .p2-hud .lp-bar-fill {
        margin-left: auto;
      }

      .chi-bar-wrapper {
        position: relative;
        width: 100%;
        height: 10px !important;
        background: linear-gradient(180deg, #05080f 0%, #0d1422 100%) !important;
        border: 1px solid rgba(0, 240, 255, 0.35) !important;
        margin: 3px 0 7px 0 !important;
        border-radius: 3px !important;
        overflow: hidden;
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.9) !important;
        transform: skewX(-14deg);
      }

      .p2-hud .chi-bar-wrapper {
        transform: skewX(14deg);
      }

      .chi-bar-wrapper::after {
        content: "";
        position: absolute;
        inset: 0;
        background-image: repeating-linear-gradient(
          90deg,
          transparent 0,
          transparent calc(6.25% - 1.5px),
          rgba(5, 8, 15, 0.72) calc(6.25% - 1.5px),
          rgba(5, 8, 15, 0.72) 6.25%
        );
        pointer-events: none;
        z-index: 2;
      }

      .chi-bar-fill {
        width: 50%;
        height: 100%;
        transition: width 0.26s cubic-bezier(0.22, 1, 0.36, 1),
                    background 0.25s ease,
                    box-shadow 0.25s ease !important;
      }

      .p2-hud .chi-bar-fill {
        margin-left: auto;
      }

      .faint-bar-wrapper {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 6px 8px !important;
        margin-top: 3px !important;
        width: 100% !important;
        max-width: min(220px, 100%) !important;
      }

      .p2-hud .faint-bar-wrapper {
        margin-left: auto !important;
        flex-direction: row-reverse !important;
      }

      .faint-label {
        font-family: var(--kf-hud-font-display) !important;
        font-variant-numeric: tabular-nums;
        font-size: 0.65rem !important;
        font-weight: 800 !important;
        letter-spacing: 0.08em !important;
        color: #fbbf24 !important;
        white-space: nowrap;
        min-width: 60px;
      }

      .p2-hud .faint-label {
        text-align: right;
      }

      .faint-label.faint-danger {
        color: #ff4d6d !important;
        text-shadow: 0 0 8px rgba(255, 77, 109, 0.7);
      }

      .faint-track {
        flex: 1 1 80px !important;
        width: 100% !important;
        height: 7px !important;
        background: rgba(8, 12, 22, 0.95) !important;
        border: 1px solid rgba(251, 191, 36, 0.45) !important;
        border-radius: 999px !important;
        overflow: hidden !important;
        box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.9) !important;
        position: relative;
      }

      .faint-fill {
        width: 0%;
        height: 100% !important;
        background: linear-gradient(90deg, #f59e0b 0%, #ff2a6d 100%) !important;
        box-shadow: 0 0 8px rgba(255, 42, 109, 0.7) !important;
        border-radius: 999px !important;
        transition: width 0.25s ease !important;
      }

      .p2-hud .faint-fill {
        margin-left: auto;
      }

      .center-hud {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        gap: 4px;
      }

      #turn-display.round-title {
        font-family: var(--kf-hud-font-display) !important;
        font-variant-numeric: tabular-nums;
        font-size: clamp(0.75rem, 1.3vw, 0.95rem) !important;
        font-weight: 800 !important;
        letter-spacing: 0.14em !important;
        color: #ffd166 !important;
        background: rgba(255, 209, 102, 0.1);
        border: 1px solid rgba(255, 209, 102, 0.4);
        border-radius: 999px;
        padding: 3px 14px;
        text-shadow: 0 0 10px rgba(255, 209, 102, 0.4) !important;
      }

      #turn-timer.timer-display {
        font-family: var(--kf-hud-font-display) !important;
        font-variant-numeric: tabular-nums;
        font-size: clamp(0.95rem, 1.75vw, 1.3rem) !important;
        font-weight: 900 !important;
        letter-spacing: 0.08em !important;
        color: #ff4d6d !important;
        text-shadow: 0 0 14px rgba(255, 77, 109, 0.55), 0 2px 4px rgba(0, 0, 0, 0.9) !important;
      }

      #battle-message.battle-banner {
        font-family: var(--kf-hud-font-display) !important;
        font-size: clamp(0.78rem, 1.3vw, 0.95rem) !important;
        font-weight: 800 !important;
        letter-spacing: 0.1em !important;
        color: #ffd166 !important;
        background: linear-gradient(90deg, rgba(10, 15, 28, 0.85) 0%, rgba(24, 34, 58, 0.95) 50%, rgba(10, 15, 28, 0.85) 100%) !important;
        border: 1px solid rgba(255, 209, 102, 0.55) !important;
        border-radius: 8px !important;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.65), 0 0 12px rgba(255, 209, 102, 0.18) !important;
        padding: 5px 14px !important;
      }

      #center-action-label.action-sub-banner {
        font-family: var(--kf-hud-font-display) !important;
        font-weight: 800 !important;
        letter-spacing: 0.08em !important;
        color: #7df9ff !important;
        text-shadow: 0 0 12px rgba(0, 240, 255, 0.55), 0 2px 4px #000 !important;
      }

      .player-box {
        position: relative !important;
        border-radius: 10px !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65) !important;
        overflow: hidden;
      }

      .player-charge-container {
        padding: 4px 6px !important;
        background: rgba(6, 9, 17, 0.92) !important;
        border-top: 1px solid rgba(0, 240, 255, 0.25) !important;
      }

      .player-charge-track {
        height: 20px !important;
        background: rgba(13, 20, 34, 0.95) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 6px !important;
        overflow: hidden !important;
        position: relative;
        box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.85) !important;
      }

      .player-charge-fill {
        height: 100% !important;
        background: linear-gradient(90deg, #0077aa 0%, #00f0ff 65%, #7df9ff 100%) !important;
        box-shadow: 0 0 12px rgba(0, 240, 255, 0.6) !important;
        transition: width 0.1s linear !important;
      }

      #p2-box .player-charge-fill {
        background: linear-gradient(90deg, #a80038 0%, #ff2a6d 65%, #ff8da8 100%) !important;
        box-shadow: 0 0 12px rgba(255, 42, 109, 0.6) !important;
      }

      .player-charge-text {
        font-family: var(--kf-hud-font-display) !important;
        font-size: 0.68rem !important;
        font-weight: 800 !important;
        letter-spacing: 0.14em !important;
        color: #ffffff !important;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95) !important;
      }

      .buff-tray {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
        max-width: 100%;
      }

      .p2-hud .buff-tray {
        justify-content: flex-end;
      }

      .buff-tray .buff-tag {
        font-family: var(--kf-hud-font-ui) !important;
        font-size: clamp(0.6rem, 1.05vw, 0.68rem) !important;
        font-weight: 700 !important;
        letter-spacing: 0.03em;
        padding: 2px 7px !important;
        border-radius: 6px !important;
        max-width: 100%;
        box-sizing: border-box;
        white-space: normal;
        word-break: break-word;
        overflow-wrap: anywhere;
        line-height: 1.25;
        pointer-events: auto;
        backdrop-filter: blur(6px);
      }

      .buff-tray .combat-debuff,
      .buff-tray .debuff-low-power {
        border: 1px solid rgba(255, 107, 130, 0.65) !important;
        color: #ffb3c1 !important;
        background: rgba(68, 14, 28, 0.82) !important;
      }

      .buff-tray .combat-buff {
        border: 1px solid rgba(0, 240, 255, 0.55) !important;
        color: #a5f3fc !important;
        background: rgba(8, 45, 68, 0.82) !important;
      }

      .buff-tray .buff-full-power {
        border: 1px solid rgba(255, 209, 102, 0.7) !important;
        color: #ffe8a3 !important;
        background: rgba(68, 48, 10, 0.85) !important;
      }

      /* --- End-of-Battle Dual-Player Scoreboard --- */
      #kf-battle-scoreboard {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: min(94vw, 660px);
        max-height: min(74vh, 520px);
        overflow-y: auto;
        z-index: 9500;
        background:
          radial-gradient(circle at 18% 12%, rgba(0, 240, 255, 0.14) 0%, transparent 45%),
          radial-gradient(circle at 82% 12%, rgba(255, 42, 109, 0.14) 0%, transparent 45%),
          linear-gradient(180deg, rgba(10, 15, 28, 0.96) 0%, rgba(5, 8, 16, 0.97) 100%);
        border: 1px solid rgba(255, 209, 102, 0.55);
        border-top: 2px solid #ffd166;
        border-radius: 12px;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.88), 0 0 24px rgba(255, 209, 102, 0.2);
        padding: 12px 14px 14px;
        color: #f8fafc;
        font-family: var(--kf-hud-font-ui);
        backdrop-filter: blur(10px);
        animation: kfScoreboardPop 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      @keyframes kfScoreboardPop {
        0% {
          opacity: 0;
          transform: translate(-50%, -44%) scale(0.94);
        }
        100% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
        }
      }

      .kf-sb-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      }

      .kf-sb-title {
        font-family: var(--kf-hud-font-display);
        font-size: clamp(0.85rem, 1.5vw, 1.05rem);
        font-weight: 900;
        letter-spacing: 0.14em;
        color: #ffd166;
        text-shadow: 0 0 10px rgba(255, 209, 102, 0.45);
      }

      .kf-sb-close {
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #cbd5e1;
        border-radius: 6px;
        width: 26px;
        height: 26px;
        font-size: 0.85rem;
        font-weight: 700;
        cursor: pointer;
        line-height: 1;
      }

      .kf-sb-close:hover {
        background: rgba(255, 255, 255, 0.18);
        color: #ffffff;
      }

      .kf-sb-summary {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 10px;
      }

      .kf-sb-card {
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 9px;
        padding: 8px 10px;
      }

      .kf-sb-card.kf-sb-p1 {
        border-left: 3px solid #00f0ff;
        text-align: left;
      }

      .kf-sb-card.kf-sb-p2 {
        border-right: 3px solid #ff2a6d;
        text-align: right;
      }

      .kf-sb-card.is-winner {
        border-color: rgba(255, 209, 102, 0.75);
        box-shadow: 0 0 16px rgba(255, 209, 102, 0.22), inset 0 0 14px rgba(255, 209, 102, 0.08);
      }

      .kf-sb-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 3px;
      }

      .kf-sb-slot {
        font-family: var(--kf-hud-font-display);
        font-size: 0.68rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        color: #94a3b8;
      }

      .kf-sb-badge {
        font-family: var(--kf-hud-font-display);
        font-size: 0.65rem;
        font-weight: 900;
        letter-spacing: 0.1em;
        padding: 1px 7px;
        border-radius: 999px;
      }

      .kf-sb-badge.kf-sb-win {
        color: #1a1200;
        background: #ffd166;
        box-shadow: 0 0 10px rgba(255, 209, 102, 0.6);
      }

      .kf-sb-badge.kf-sb-loss {
        color: #fda4af;
        background: rgba(244, 63, 94, 0.2);
        border: 1px solid rgba(244, 63, 94, 0.45);
      }

      .kf-sb-badge.kf-sb-draw {
        color: #bae6fd;
        background: rgba(56, 189, 248, 0.2);
        border: 1px solid rgba(56, 189, 248, 0.45);
      }

      .kf-sb-rider {
        font-size: clamp(0.76rem, 1.25vw, 0.9rem);
        font-weight: 800;
        color: #e2e8f0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .kf-sb-total {
        font-family: var(--kf-hud-font-display);
        font-variant-numeric: tabular-nums;
        font-size: clamp(1.25rem, 2.4vw, 1.7rem);
        font-weight: 900;
        letter-spacing: 0.04em;
        line-height: 1.15;
        margin-top: 2px;
      }

      .kf-sb-p1 .kf-sb-total {
        color: #7df9ff;
        text-shadow: 0 0 12px rgba(0, 240, 255, 0.45);
      }

      .kf-sb-p2 .kf-sb-total {
        color: #ff8da8;
        text-shadow: 0 0 12px rgba(255, 42, 109, 0.45);
      }

      .kf-sb-mult {
        font-family: var(--kf-hud-font-display);
        font-size: 0.66rem;
        font-weight: 700;
        color: #ffd166;
        opacity: 0.9;
        margin-top: 2px;
      }

      .kf-sb-table {
        display: flex;
        flex-direction: column;
        gap: 3px;
        background: rgba(6, 10, 19, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        padding: 6px 10px;
      }

      .kf-sb-row {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 8px;
        padding: 2px 0;
        border-bottom: 1px dashed rgba(255, 255, 255, 0.07);
        font-size: clamp(0.7rem, 1.15vw, 0.8rem);
      }

      .kf-sb-row:last-child {
        border-bottom: none;
      }

      .kf-sb-subtotal-row {
        margin-top: 2px;
        padding-top: 4px;
        border-top: 1px solid rgba(255, 209, 102, 0.3);
        font-weight: 800;
        color: #ffd166;
      }

      .kf-sb-label {
        text-align: center;
        color: #cbd5e1;
        font-weight: 700;
        letter-spacing: 0.03em;
      }

      .kf-sb-subtotal-row .kf-sb-label {
        color: #ffd166;
      }

      .kf-sb-val {
        font-family: var(--kf-hud-font-display);
        font-variant-numeric: tabular-nums;
        font-weight: 800;
      }

      .kf-sb-v1 {
        text-align: left;
        color: #a5f3fc;
      }

      .kf-sb-v2 {
        text-align: right;
        color: #fecdd3;
      }

      /* Base Glass Crack Overlay Container */
      .glass-crack-overlay {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 26;
        opacity: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        mix-blend-mode: screen;
      }

      .glass-crack-overlay svg {
        width: 108%;
        height: 108%;
        transform-origin: center center;
        filter: drop-shadow(0 0 5px rgba(180, 240, 255, 0.85))
                drop-shadow(0 2px 4px rgba(0, 0, 0, 0.9));
        transition: filter 0.2s ease, width 0.2s ease, height 0.2s ease;
      }

      /* Heavy S-Move Glass Overlay SVG styling */
      .glass-crack-overlay.heavy-crack svg {
        width: 135%;
        height: 135%;
        filter: drop-shadow(0 0 14px rgba(255, 30, 60, 1))
                drop-shadow(0 0 28px rgba(255, 180, 0, 0.9))
                drop-shadow(0 4px 10px rgba(0, 0, 0, 0.98));
      }

      /* Minor Hit Animation (Fast, cyan/white flash, subtle scale expansion) */
      .glass-crack-overlay.crack-active:not(.heavy-crack) {
        animation: kfMinorGlassShatter 0.68s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }

      /* Heavy S-Move Animation (Longer, blood-red explosion flash, massive scale shatter) */
      .glass-crack-overlay.crack-active.heavy-crack {
        animation: kfHeavyGlassShatter 1.25s cubic-bezier(0.12, 0.9, 0.2, 1) forwards;
      }

      /* Minor victim box tremor */
      .victim-hit-shake {
        animation: kfVictimShake 0.32s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
      }

      /* Heavy S-Move violent scaling screen shake */
      .victim-hit-heavy-shake {
        animation: kfVictimHeavyShake 0.58s cubic-bezier(0.22, 1, 0.36, 1) both;
      }

      @keyframes kfMinorGlassShatter {
        0% {
          opacity: 0.9;
          background: rgba(200, 245, 255, 0.22);
          transform: scale(0.88);
        }
        15% {
          opacity: 1;
          background: rgba(120, 220, 255, 0.12);
          transform: scale(1.02);
        }
        100% {
          opacity: 0;
          background: transparent;
          transform: scale(1.05);
        }
      }

      @keyframes kfHeavyGlassShatter {
        0% {
          opacity: 1;
          background: rgba(255, 255, 255, 0.68);
          transform: scale(0.75);
        }
        10% {
          opacity: 1;
          background: rgba(255, 20, 50, 0.38);
          transform: scale(1.28);
        }
        25% {
          opacity: 1;
          background: rgba(255, 140, 0, 0.22);
          transform: scale(1.18);
        }
        70% {
          opacity: 0.85;
          background: transparent;
          transform: scale(1.1);
        }
        100% {
          opacity: 0;
          background: transparent;
          transform: scale(1.32);
        }
      }

      @keyframes kfVictimShake {
        0%, 100% { transform: translate(0, 0) rotate(0deg); }
        20% { transform: translate(-5px, -3px) rotate(-0.8deg); }
        40% { transform: translate(5px, 3px) rotate(0.8deg); }
        60% { transform: translate(-4px, 2px) rotate(-0.4deg); }
        80% { transform: translate(3px, -2px) rotate(0.4deg); }
      }

      @keyframes kfVictimHeavyShake {
        0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg); }
        10% { transform: translate(-14px, -10px) scale(1.06) rotate(-2.5deg); }
        25% { transform: translate(14px, 8px) scale(0.96) rotate(2.5deg); }
        40% { transform: translate(-10px, 9px) scale(1.04) rotate(-1.8deg); }
        55% { transform: translate(10px, -7px) scale(0.98) rotate(1.8deg); }
        70% { transform: translate(-6px, 4px) scale(1.02) rotate(-0.9deg); }
        85% { transform: translate(4px, -3px) scale(1.01) rotate(0.5deg); }
      }

      .damage-popup {
        position: absolute !important;
        transform: translate(-50%, -50%);
        z-index: 9999 !important;
        pointer-events: none !important;
        text-align: center !important;
        white-space: nowrap !important;
        font-family: var(--kf-hud-font-display) !important;
        font-size: clamp(2.4rem, 5.8vw, 4.2rem) !important;
        font-weight: 900 !important;
        font-style: italic !important;
        letter-spacing: 0.04em !important;
        line-height: 1.05 !important;
        background: linear-gradient(180deg, #ffffff 0%, #ffe66d 28%, #ff3b1f 68%, #9e0000 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        -webkit-text-stroke: 2.5px #1a0000 !important;
        filter: drop-shadow(0 4px 0 #000000)
                drop-shadow(0 0 14px rgba(255, 35, 0, 0.95))
                drop-shadow(0 0 28px rgba(255, 180, 0, 0.65)) !important;
        animation: kfStylishDmgPop 1.35s cubic-bezier(0.18, 0.89, 0.32, 1.28) forwards !important;
      }

      .damage-popup.heavy-dmg {
        font-size: clamp(2.9rem, 7vw, 4.9rem) !important;
        background: linear-gradient(180deg, #ffffff 0%, #fff3a1 22%, #ff0044 62%, #6b001b 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        filter: drop-shadow(0 5px 0 #000000)
                drop-shadow(0 0 18px rgba(255, 0, 68, 1))
                drop-shadow(0 0 34px rgba(255, 215, 0, 0.85)) !important;
      }

      .damage-popup.scratch {
        font-size: clamp(1.95rem, 4.6vw, 3.3rem) !important;
        background: linear-gradient(180deg, #ffffff 0%, #ffd166 38%, #ff7b00 85%, #993d00 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        -webkit-text-stroke: 2px #1a0900 !important;
        filter: drop-shadow(0 3px 0 #000000)
                drop-shadow(0 0 12px rgba(255, 140, 0, 0.9)) !important;
      }

      .damage-popup.heal {
        font-size: clamp(1.4rem, 3.6vw, 2.2rem) !important;
        background: linear-gradient(180deg, #ffffff 0%, #a8ffdb 35%, #00e676 78%, #007a3d 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        -webkit-text-stroke: 2px #001f0f !important;
        filter: drop-shadow(0 3px 0 #000000)
                drop-shadow(0 0 14px rgba(0, 230, 118, 0.9)) !important;
      }

      .damage-popup.block {
        font-size: clamp(1.25rem, 2.8vw, 2.6rem) !important;
        background: linear-gradient(180deg, #ffffff 0%, #ffe89e 40%, #f59e0b 85%, #92400e 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        -webkit-text-stroke: 2px #1c0d00 !important;
        filter: drop-shadow(0 3px 0 #000000)
                drop-shadow(0 0 14px rgba(255, 209, 102, 0.85)) !important;
      }

      .damage-popup.miss {
        font-size: clamp(1.25rem, 2.8vw, 2.6rem) !important;
        background: linear-gradient(180deg, #ffffff 0%, #bae6fd 45%, #38bdf8 88%, #0369a1 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        -webkit-text-stroke: 2px #021824 !important;
        filter: drop-shadow(0 3px 0 #000000)
                drop-shadow(0 0 12px rgba(56, 189, 248, 0.85)) !important;
      }

      @keyframes kfStylishDmgPop {
        0% {
          opacity: 0;
          transform: translate(-50%, -18%) scale(0.25) rotate(-8deg);
        }
        16% {
          opacity: 1;
          transform: translate(-50%, -55%) scale(1.28) rotate(3deg);
        }
        32% {
          opacity: 1;
          transform: translate(-50%, -48%) scale(0.96) rotate(-1deg);
        }
        48% {
          opacity: 1;
          transform: translate(-50%, -54%) scale(1.05) rotate(0deg);
        }
        78% {
          opacity: 1;
          transform: translate(-50%, -68%) scale(1);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -95%) scale(0.88);
        }
      }

      .pad-label,
      .charge-status,
      .action-flag,
      .pad-btn {
        font-family: var(--kf-hud-font-display) !important;
      }
    `;

    (document.head || document.documentElement).appendChild(style);
  }

  installStyles();
  disablePortraitOrientationOverlay();
  installBattleTextObserver();

  g.addEventListener("resize", disablePortraitOrientationOverlay);
  g.addEventListener("orientationchange", disablePortraitOrientationOverlay);

  g.UI = {
    ...(g.UI || {}),
    PATCH: "numeric-status-hud-2-i18n-ja-zh-5tiers-stronger-movelist-label-sync-dual-scoreboard",
    RIDER_META,
    updatePlayerHUD,
    showDamagePopup,
    triggerGlassCrack,
    resetRiderHitCounters,
    showBattleBanner,
    showActionBanner,
    describeStatus,
    statusName,
    localizeBattleText,
    syncBattleStaticDOM,
    calculateBothBattleScores,
    renderBattleScoreboard,
    hideBattleScoreboard
  };

  g.updatePlayerHUD = updatePlayerHUD;
  g.showDamagePopup = showDamagePopup;
  g.triggerGlassCrack = triggerGlassCrack;
  g.resetRiderHitCounters = resetRiderHitCounters;
  g.showBattleBanner = showBattleBanner;
  g.showActionBanner = showActionBanner;
  g.localizeBattleText = localizeBattleText;
  g.renderBattleScoreboard = renderBattleScoreboard;
  g.hideBattleScoreboard = hideBattleScoreboard;
})(window);
