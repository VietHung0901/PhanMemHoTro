(() => {
  const STORAGE_KEY = "kbb_dai_chien_doi_dau_v1";
  const MOVES = ["scissors", "rock", "paper"];
  const MOVE_LABEL = { scissors: "KÉO", rock: "BÚA", paper: "BAO" };

  /* Luật chơi: Kéo thắng Bao, Bao thắng Búa, Búa thắng Kéo */
  function evaluateWinner(m1, m2) {
    if (!m1 && !m2) return "draw";
    if (m1 && !m2) return "p1";
    if (!m1 && m2) return "p2";
    if (m1 === m2) return "draw";
    if (
      (m1 === "scissors" && m2 === "paper") ||
      (m1 === "paper" && m2 === "rock") ||
      (m1 === "rock" && m2 === "scissors")
    ) {
      return "p1";
    }
    return "p2";
  }

  /* Âm thanh Web Audio API (chỉ khởi tạo/phát sau tương tác của người dùng) */
  const AudioEngine = {
    enabled: true,
    unlocked: false,
    ctx: null,
    unlock() {
      this.unlocked = true;
      if (!this.enabled) return;
      try {
        if (!this.ctx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          this.ctx = new Ctx();
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
      } catch (_) {}
    },
    play(cue) {
      if (!this.enabled || !this.unlocked || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const map = {
          select:    { f: 640, d: 0.08, t: "sine" },
          countdown: { f: 480, d: 0.11, t: "triangle" },
          prepare:   { f: 330, d: 0.14, t: "sine" },
          throw:     { f: 780, d: 0.10, t: "triangle" },
          impact:    { f: 145, d: 0.18, t: "sawtooth" },
          win:       { f: 880, d: 0.22, t: "sine" },
          lose:      { f: 220, d: 0.22, t: "triangle" },
          draw:      { f: 520, d: 0.16, t: "sine" },
          combo:     { f: 1060, d: 0.26, t: "sine" }
        };
        const cfg = map[cue] || map.select;
        osc.type = cfg.t;
        osc.frequency.setValueAtTime(cfg.f, now);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.d);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + cfg.d);
      } catch (_) {}
    }
  };

  /* Lưu trữ LocalStorage */
  let stats = { total: 0, win: 0, lose: 0, draw: 0, bestStreak: 0 };
  function loadStorage() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      stats = {
        total: Number(raw.total) || 0,
        win: Number(raw.win) || 0,
        lose: Number(raw.lose) || 0,
        draw: Number(raw.draw) || 0,
        bestStreak: Number(raw.bestStreak) || 0
      };
      if (typeof raw.sound === "boolean") AudioEngine.enabled = raw.sound;
    } catch (_) {}
    syncStatsModal();
    syncSoundButton();
  }
  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stats, sound: AudioEngine.enabled }));
    } catch (_) {}
  }
  function syncStatsModal() {
    document.getElementById("s-total").textContent = String(stats.total);
    document.getElementById("s-win").textContent = String(stats.win);
    document.getElementById("s-lose").textContent = String(stats.lose);
    document.getElementById("s-draw").textContent = String(stats.draw);
    document.getElementById("s-best").textContent = String(stats.bestStreak);
  }
  function syncSoundButton() {
    document.getElementById("btn-sound").textContent = `🔊 Âm thanh: ${AudioEngine.enabled ? "BẬT" : "TẮT"}`;
  }

  /* Trạng thái chế độ & bộ đếm thời gian */
  let mode = "ai"; // ai | two-player | survival | tournament
  let diff = "normal"; // easy | normal | hard
  let goalScore = 5; // 3 | 5 | 10

  let score1 = 0;
  let score2 = 0;
  let streak1 = 0;
  let streak2 = 0;
  let pickHistory1 = [];

  let choice1 = null;
  let choice2 = null;
  let canChoose = false;
  let matchOver = false;

  let timers = [];
  let ticker = null;

  function purgeTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    if (ticker) {
      clearInterval(ticker);
      ticker = null;
    }
  }

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function startCountdownClock(durationSec) {
    if (ticker) clearInterval(ticker);
    const el = document.getElementById("timer-readout");
    const endAt = performance.now() + durationSec * 1000;
    el.textContent = `${durationSec.toFixed(1)}s`;
    ticker = setInterval(() => {
      const rem = Math.max(0, (endAt - performance.now()) / 1000);
      el.textContent = `${rem.toFixed(1)}s`;
      if (rem <= 0) {
        clearInterval(ticker);
        ticker = null;
      }
    }, 100);
  }

  function applyHandState(el, pose, state) {
    el.dataset.pose = pose;
    el.classList.remove("state-idle", "state-prepare", "state-throw", "state-impact", "state-win", "state-lose", "state-draw");
    el.classList.add(`state-${state}`);
  }

  function playBurstEffect(color = "#facc15", count = 16) {
    const fx = document.getElementById("fx-layer");
    fx.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "spark-piece";
      const angle = (Math.PI * 2 * i) / count;
      const dist = 55 + Math.random() * 68;
      const size = 7 + Math.random() * 6;
      dot.style.left = "50%";
      dot.style.top = "52%";
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.background = color;
      dot.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      fx.appendChild(dot);
    }
    const ring = document.getElementById("center-ring");
    ring.classList.remove("burst");
    void ring.offsetWidth;
    ring.classList.add("burst");
  }

  function playScreenShake() {
    const wrap = document.getElementById("arena-wrapper");
    wrap.classList.remove("shake");
    void wrap.offsetWidth;
    wrap.classList.add("shake");
  }

  function updateScoreboard() {
    document.getElementById("score-p1").textContent = String(score1);
    document.getElementById("score-p2").textContent = String(score2);
    document.getElementById("streak-p1").textContent = String(streak1);
    document.getElementById("streak-p2").textContent = String(streak2);
  }

  function getAiMove() {
    if (diff === "hard" && pickHistory1.length >= 2) {
      const tally = { scissors: 0, rock: 0, paper: 0 };
      pickHistory1.forEach((m) => { tally[m] = (tally[m] || 0) + 1; });
      const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
      const counter = top === "rock" ? "paper" : top === "paper" ? "scissors" : "rock";
      if (Math.random() < 0.65) return counter;
    }
    return MOVES[Math.floor(Math.random() * MOVES.length)];
  }

  function setChoicesEnabled(enabled, pickedMove = null) {
    document.querySelectorAll(".pick-btn").forEach((btn) => {
      btn.disabled = !enabled;
      btn.classList.toggle("selected", Boolean(pickedMove && btn.dataset.choice === pickedMove));
    });
  }

  /* Giai đoạn 1: CHỌN CHIÊU (3 giây) */
  function beginRound() {
    purgeTimers();
    if (matchOver) return;

    choice1 = null;
    choice2 = null;
    canChoose = true;

    const hl = document.getElementById("hand-left");
    const hr = document.getElementById("hand-right");
    document.getElementById("btn-next-turn").hidden = true;
    document.getElementById("countdown-pop").hidden = true;
    document.getElementById("privacy-curtain").hidden = true;

    applyHandState(hl, "rock", "idle");
    applyHandState(hr, "rock", "idle");
    setChoicesEnabled(true, null);

    document.getElementById("phase-badge").textContent = "1. CHỌN CHIÊU (3s)";
    document.getElementById("tag-left").textContent = "Đang chọn...";
    document.getElementById("tag-right").textContent = mode === "two-player" ? "Chờ..." : "Bí mật";
    document.getElementById("feed-msg").textContent = mode === "two-player"
      ? "Người chơi 1 chọn trước, sau đó đến Người chơi 2!"
      : "Chọn KÉO, BÚA hoặc BAO trong 3 giây!";

    startCountdownClock(3);

    later(() => {
      canChoose = false;
      setChoicesEnabled(false, choice1);
      if (mode !== "two-player" && !choice2) {
        choice2 = getAiMove();
      }
      phaseCountdown();
    }, 3000);
  }

  /* Giai đoạn 2: ĐẾM NGƯỢC 3–2–1 (2 giây) */
  function phaseCountdown() {
    document.getElementById("phase-badge").textContent = "2. ĐẾM NGƯỢC (2s)";
    document.getElementById("feed-msg").textContent = "3... 2... 1...";
    startCountdownClock(2);

    const pop = document.getElementById("countdown-pop");
    const step = (digit, delay) => {
      later(() => {
        pop.hidden = false;
        pop.textContent = String(digit);
        pop.style.animation = "none";
        void pop.offsetWidth;
        pop.style.animation = "popFade 0.62s ease-out forwards";
        AudioEngine.play("countdown");
      }, delay);
    };

    step(3, 0);
    step(2, 650);
    step(1, 1300);

    later(() => {
      pop.hidden = true;
      phasePrepare();
    }, 2000);
  }

  /* Giai đoạn 3: CHUẨN BỊ (1 giây) */
  function phasePrepare() {
    document.getElementById("phase-badge").textContent = "3. CHUẨN BỊ (1s)";
    document.getElementById("feed-msg").textContent = "Hai bàn tay nắm chặt, rung nhẹ chuẩn bị!";
    startCountdownClock(1);
    applyHandState(document.getElementById("hand-left"), "rock", "prepare");
    applyHandState(document.getElementById("hand-right"), "rock", "prepare");
    AudioEngine.play("prepare");

    later(phaseThrowAndImpact, 1000);
  }

  /* Giai đoạn 4: RA CHIÊU & VA CHẠM (1 giây) */
  function phaseThrowAndImpact() {
    const final1 = choice1 || "rock";
    const final2 = choice2 || getAiMove();
    choice1 = final1;
    choice2 = final2;

    const hl = document.getElementById("hand-left");
    const hr = document.getElementById("hand-right");

    document.getElementById("phase-badge").textContent = "4. RA CHIÊU (1s)";
    document.getElementById("feed-msg").textContent = "RA CHIÊU!";
    startCountdownClock(1);

    applyHandState(hl, final1, "throw");
    applyHandState(hr, final2, "throw");
    AudioEngine.play("throw");

    later(() => {
      applyHandState(hl, final1, "impact");
      applyHandState(hr, final2, "impact");
      playScreenShake();
      playBurstEffect("#22d3ee", 14);
      AudioEngine.play("impact");
    }, 450);

    later(() => phaseReveal(final1, final2), 1000);
  }

  /* Giai đoạn 5: CÔNG BỐ KẾT QUẢ (2 giây) */
  function phaseReveal(m1, m2) {
    const hl = document.getElementById("hand-left");
    const hr = document.getElementById("hand-right");
    const res = evaluateWinner(m1, m2);

    document.getElementById("phase-badge").textContent = "5. CÔNG BỐ (2s)";
    document.getElementById("tag-left").textContent = MOVE_LABEL[m1];
    document.getElementById("tag-right").textContent = MOVE_LABEL[m2];
    startCountdownClock(2);

    if (mode !== "two-player") {
      pickHistory1.push(m1);
      stats.total += 1;
    }

    if (res === "p1") {
      score1 += 1;
      streak1 += 1;
      streak2 = 0;
      applyHandState(hl, m1, "win");
      applyHandState(hr, m2, "lose");
      playBurstEffect("#facc15", 24);
      AudioEngine.play(streak1 >= 3 ? "combo" : "win");

      let comboText = "";
      if (streak1 >= 5) comboText = " — SIÊU COMBO!";
      else if (streak1 >= 3) comboText = " — COMBO!";

      document.getElementById("feed-msg").textContent = `CHIẾN THẮNG!${comboText} (+1 điểm)`;
      if (mode !== "two-player") {
        stats.win += 1;
        if (streak1 > stats.bestStreak) stats.bestStreak = streak1;
      }
    } else if (res === "p2") {
      score2 += 1;
      streak2 += 1;
      streak1 = 0;
      applyHandState(hl, m1, "lose");
      applyHandState(hr, m2, "win");
      playBurstEffect("#f472b6", 14);
      AudioEngine.play("lose");
      document.getElementById("feed-msg").textContent = "THẤT BẠI! Chưa có điểm ở lượt này.";
      if (mode !== "two-player") stats.lose += 1;
    } else {
      streak1 = 0;
      streak2 = 0;
      applyHandState(hl, m1, "draw");
      applyHandState(hr, m2, "draw");
      playBurstEffect("#34d399", 14);
      AudioEngine.play("draw");
      document.getElementById("feed-msg").textContent = "HÒA! Cả hai cùng ra một chiêu.";
      if (mode !== "two-player") stats.draw += 1;
    }

    updateScoreboard();
    if (mode !== "two-player") {
      saveStorage();
      syncStatsModal();
    }

    later(() => phaseRest(res), 2000);
  }

  /* Giai đoạn 6: NGHỈ GIỮA LƯỢT (2 giây) */
  function phaseRest(res) {
    if (mode === "tournament" && (score1 >= goalScore || score2 >= goalScore)) {
      matchOver = true;
      const wonTour = score1 >= goalScore;
      openSummary(
        wonTour ? "🏆 VÔ ĐỊCH GIẢI ĐẤU!" : "THẤT BẠI GIẢI ĐẤU",
        wonTour ? "Bạn đã đạt điểm mục tiêu trước đối thủ!" : "Đối thủ đã chạm mốc điểm trước.",
        `Tỷ số: <strong>${score1} - ${score2}</strong> (Mục tiêu ${goalScore} điểm)`
      );
      return;
    }

    if (mode === "survival" && res === "p2") {
      matchOver = true;
      openSummary(
        "KẾT THÚC ĐẤU SINH TỒN",
        "Chuỗi sinh tồn đã dừng lại ở lượt này.",
        `Chuỗi thắng đạt được: <strong>${streak1}</strong> • Kỷ lục: <strong>${stats.bestStreak}</strong>`
      );
      return;
    }

    document.getElementById("phase-badge").textContent = "6. NGHỈ GIỮA LƯỢT (2s)";
    document.getElementById("feed-msg").textContent = `Điểm hiện tại: ${score1} - ${score2}. Chuẩn bị lượt mới!`;
    document.getElementById("btn-next-turn").hidden = false;
    startCountdownClock(2);

    if (document.getElementById("chk-auto").checked) {
      later(beginRound, 2000);
    }
  }

  function openSummary(title, desc, detailHtml) {
    purgeTimers();
    document.getElementById("sum-title").textContent = title;
    document.getElementById("sum-desc").textContent = desc;
    document.getElementById("sum-detail").innerHTML = detailHtml;
    document.getElementById("modal-summary").hidden = false;
  }

  function onChoiceClicked(move) {
    AudioEngine.unlock();
    if (!canChoose || matchOver) return;
    AudioEngine.play("select");

    if (mode === "two-player") {
      if (!choice1) {
        choice1 = move;
        setChoicesEnabled(false, null);
        document.getElementById("tag-left").textContent = "Đã chọn (ẩn)";
        document.getElementById("curtain-title").textContent = "ĐẾN LƯỢT NGƯỜI CHƠI 2!";
        document.getElementById("privacy-curtain").hidden = false;
        return;
      }
      if (!choice2) {
        choice2 = move;
        canChoose = false;
        setChoicesEnabled(false, null);
        document.getElementById("tag-right").textContent = "Đã chọn (ẩn)";
        document.getElementById("feed-msg").textContent = "Cả hai đã chọn xong! Bắt đầu đếm ngược...";
        purgeTimers();
        phaseCountdown();
      }
      return;
    }

    if (!choice1) {
      choice1 = move;
      if (!choice2) choice2 = getAiMove();
      canChoose = false;
      setChoicesEnabled(false, move);
      document.getElementById("tag-left").textContent = "Đã khóa";
      document.getElementById("feed-msg").textContent = `Bạn đã chọn ${MOVE_LABEL[move]}! Chờ đếm ngược...`;
    }
  }

  function resetMatch() {
    purgeTimers();
    score1 = 0;
    score2 = 0;
    streak1 = 0;
    streak2 = 0;
    pickHistory1 = [];
    matchOver = false;
    document.getElementById("modal-summary").hidden = true;

    const diffLabel = diff === "easy" ? "Dễ" : diff === "hard" ? "Khó" : "Bình thường";
    const modeTexts = {
      ai: `Đấu với máy (${diffLabel})`,
      "two-player": "Hai người cùng thiết bị",
      survival: `Đấu sinh tồn (${diffLabel})`,
      tournament: `Giải đấu (${goalScore} điểm)`
    };
    document.getElementById("mode-pill").textContent = modeTexts[mode];
    document.getElementById("name-p2").textContent = mode === "two-player" ? "Người chơi 2" : `Máy (${diffLabel})`;
    document.getElementById("avatar-p2").textContent = mode === "two-player" ? "🦹" : "🤖";

    updateScoreboard();
    beginRound();
  }

  function bindUi() {
    document.querySelectorAll(".pick-btn").forEach((btn) => {
      btn.addEventListener("click", () => onChoiceClicked(btn.dataset.choice));
    });

    document.getElementById("btn-reveal-p2").addEventListener("click", () => {
      AudioEngine.unlock();
      document.getElementById("privacy-curtain").hidden = true;
      canChoose = true;
      setChoicesEnabled(true, null);
      document.getElementById("feed-msg").textContent = "Người chơi 2 hãy chọn KÉO, BÚA hoặc BAO!";
    });

    document.getElementById("btn-next-turn").addEventListener("click", () => {
      AudioEngine.unlock();
      beginRound();
    });

    document.getElementById("btn-restart").addEventListener("click", () => {
      AudioEngine.unlock();
      resetMatch();
    });

    document.getElementById("btn-sound").addEventListener("click", () => {
      AudioEngine.enabled = !AudioEngine.enabled;
      if (AudioEngine.enabled) AudioEngine.unlock();
      saveStorage();
      syncSoundButton();
    });

    /* Modal Chế độ */
    document.getElementById("btn-open-mode").addEventListener("click", () => {
      document.getElementById("modal-mode").hidden = false;
    });
    document.getElementById("btn-close-mode").addEventListener("click", () => {
      document.getElementById("modal-mode").hidden = true;
      resetMatch();
    });

    document.querySelectorAll(".mode-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.mode;
        document.querySelectorAll(".mode-opt").forEach((x) => x.classList.toggle("active", x === btn));
      });
    });

    document.querySelectorAll("[data-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        diff = btn.dataset.diff;
        document.querySelectorAll("[data-diff]").forEach((x) => x.classList.toggle("active", x === btn));
      });
    });

    document.querySelectorAll("[data-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goalScore = Number(btn.dataset.goal);
        document.querySelectorAll("[data-goal]").forEach((x) => x.classList.toggle("active", x === btn));
      });
    });

    /* Modal Thống kê */
    document.getElementById("btn-open-stats").addEventListener("click", () => {
      syncStatsModal();
      document.getElementById("modal-stats").hidden = false;
    });
    document.getElementById("btn-close-stats").addEventListener("click", () => {
      document.getElementById("modal-stats").hidden = true;
    });

    /* Modal Tổng kết */
    document.getElementById("btn-sum-replay").addEventListener("click", resetMatch);
    document.getElementById("btn-sum-mode").addEventListener("click", () => {
      document.getElementById("modal-summary").hidden = true;
      document.getElementById("modal-mode").hidden = false;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadStorage();
    bindUi();
    resetMatch();
  });
})();