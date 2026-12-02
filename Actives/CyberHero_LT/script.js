const CyberHeroApp = (() => {
  const STORAGE_KEY = "cyber_hero_progress_v1";

  function createDefaultState() {
    return {
      selectedHeroId: "white_hat",
      selectedZoneId: "zone_1",
      completedMissionIds: [],
      unlockedBadgeIds: [],
      xp: 0,
      iq: 10,
      security: 10,
      ethics: 10,
      reputation: 10,
      soundEnabled: true
    };
  }

  let state = createDefaultState();
  let audioCtx = null;

  function playTone(freq = 580, duration = 0.14) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn âm thanh trước tương tác
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Bỏ qua nếu bộ nhớ hạn chế
    }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      state = { ...createDefaultState(), ...parsed };
      evaluateBadges(false);
      return true;
    } catch (_) {
      return false;
    }
  }

  function evaluateBadges(notify = true) {
    let newlyUnlocked = 0;
    for (const b of BADGES_DATA) {
      if (!state.unlockedBadgeIds.includes(b.id) && b.check(state)) {
        state.unlockedBadgeIds.push(b.id);
        newlyUnlocked++;
        if (notify) {
          showToast(`🏅 Mở khóa huy hiệu mới: ${b.title}!`);
        }
      }
    }
    if (newlyUnlocked > 0) {
      playTone(820, 0.2);
      saveProgress();
    }
  }

  function getTotalMissionsCount() {
    return ZONES_DATA.reduce((sum, z) => sum + z.missions.length, 0);
  }

  function getRankByXp(xp) {
    let current = RANKS_DATA[0].name;
    for (const r of RANKS_DATA) {
      if (xp >= r.minXp) current = r.name;
    }
    return current;
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = document.getElementById(screenId);
    if (target) target.classList.add("active");
  }

  function isZoneUnlocked(zoneIndex) {
    if (zoneIndex === 0) return true;
    const prevZone = ZONES_DATA[zoneIndex - 1];
    const doneInPrev = prevZone.missions.filter((m) => state.completedMissionIds.includes(m.id)).length;
    return doneInPrev >= prevZone.missions.length;
  }

  function isMissionUnlocked(zoneIndex, missionIndex) {
    if (!isZoneUnlocked(zoneIndex)) return false;
    if (missionIndex === 0) return true;
    const prevMission = ZONES_DATA[zoneIndex].missions[missionIndex - 1];
    return state.completedMissionIds.includes(prevMission.id);
  }

  function findNextAvailableMission() {
    for (let zIdx = 0; zIdx < ZONES_DATA.length; zIdx++) {
      if (!isZoneUnlocked(zIdx)) break;
      const zone = ZONES_DATA[zIdx];
      for (let mIdx = 0; mIdx < zone.missions.length; mIdx++) {
        const m = zone.missions[mIdx];
        if (isMissionUnlocked(zIdx, mIdx) && !state.completedMissionIds.includes(m.id)) {
          return { zone, mission: m };
        }
      }
    }
    return { zone: ZONES_DATA[0], mission: ZONES_DATA[0].missions[0] };
  }

  function renderHUD() {
    const hero = HEROES_DATA.find((h) => h.id === state.selectedHeroId) || HEROES_DATA[0];
    const rankName = getRankByXp(state.xp);

    document.getElementById("hud-hero-name").textContent = hero.name;
    document.getElementById("hud-hero-name").style.color = hero.colorHex;
    document.getElementById("hud-rank").textContent = rankName;
    document.getElementById("hud-xp").textContent = state.xp;
    document.getElementById("hud-progress").textContent =
      `${state.completedMissionIds.length} / ${getTotalMissionsCount()}`;
    document.getElementById("hud-badges").textContent =
      `${state.unlockedBadgeIds.length} / ${BADGES_DATA.length}`;
    document.getElementById("hud-metrics").textContent =
      `${state.iq} / ${state.security} / ${state.ethics} / ${state.reputation}`;

    document.getElementById("active-hero-card").innerHTML = `
      <div>
        <div class="hero-role" style="color:${hero.colorHex}">${hero.name} • ${hero.role} • Cấp bậc: ${rankName}</div>
        <p class="hero-desc">${hero.description}</p>
      </div>
      <button type="button" class="btn-select-hero" id="btn-quick-switch">Đổi nhân vật</button>
    `;

    document.getElementById("btn-quick-switch")?.addEventListener("click", () => {
      renderHeroes();
      showScreen("screen-heroes");
    });
  }

  function renderHeroes() {
    const grid = document.getElementById("hero-list");
    grid.innerHTML = HEROES_DATA.map((hero) => {
      const unlocked = state.xp >= hero.unlockXp;
      const isSelected = state.selectedHeroId === hero.id;
      return `
        <article class="hero-card ${unlocked ? "" : "locked"}" style="border-color:${isSelected ? hero.colorHex : ""}">
          <div>
            <div class="hero-role" style="color:${hero.colorHex}">${hero.name}</div>
            <h3 style="margin-top:4px;font-size:1.05rem;">${hero.role}</h3>
            <p class="hero-desc">${hero.description}</p>
            <div class="hero-mission-note">${hero.ethicsNote}</div>
          </div>
          <div>
            ${
              unlocked
                ? `<button type="button" class="btn-select-hero ${isSelected ? "active" : ""}" data-hero-id="${hero.id}" style="width:100%">
                     ${isSelected ? "✓ Đang chọn" : "Chọn nhân vật"}
                   </button>`
                : `<div style="font-size:0.84rem;color:#ffb300;">🔒 Cần ${hero.unlockXp} XP để mở khóa</div>`
            }
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-hero-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedHeroId = btn.dataset.heroId;
        saveProgress();
        renderHUD();
        renderHeroes();
        playTone(620, 0.12);
        showToast("Đã lưu lựa chọn nhân vật");
      });
    });
  }

  function renderCollection() {
    const currentRank = getRankByXp(state.xp);
    const wrap = document.getElementById("collection-content");

    const ranksHtml = RANKS_DATA.map((r) => {
      const active = r.name === currentRank;
      const reached = state.xp >= r.minXp;
      return `<span class="rank-pill ${active ? "current" : ""}">${r.name} (${r.minXp} XP)${reached ? " ✓" : ""}</span>`;
    }).join("");

    const badgesHtml = BADGES_DATA.map((b) => {
      const unlocked = state.unlockedBadgeIds.includes(b.id);
      return `
        <article class="badge-card ${unlocked ? "unlocked" : "locked"}">
          <div style="font-weight:700;color:${unlocked ? "#ffb300" : "#8ca3c4"}">
            ${unlocked ? "🏅" : "🔒"} ${b.title}
          </div>
          <p class="muted-small" style="margin-top:6px;">${b.desc}</p>
        </article>
      `;
    }).join("");

    wrap.innerHTML = `
      <section class="hud-panel">
        <h3>BẢNG CHỈ SỐ &amp; CẤP BẬC</h3>
        <p class="muted-small" style="margin-top:6px;">
          XP: <strong>${state.xp}</strong> • IQ: <strong>${state.iq}</strong> • Security: <strong>${state.security}</strong> •
          Ethics: <strong>${state.ethics}</strong> • Reputation: <strong>${state.reputation}</strong>
        </p>
        <div class="rank-list">${ranksHtml}</div>
      </section>
      <section class="hud-panel">
        <h3>HUY HIỆU THÀNH TÍCH (${state.unlockedBadgeIds.length} / ${BADGES_DATA.length})</h3>
        <div class="badges-grid">${badgesHtml}</div>
      </section>
    `;
  }

  function renderSettingsAndStorage() {
    openSubview(
      "CÀI ĐẶT & QUẢN LÝ TIẾN TRÌNH (LOCALSTORAGE)",
      `
        <p class="muted-small">
          Tiến trình của bạn được lưu tự động vào <strong>LocalStorage</strong> trên trình duyệt hiện tại.
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
          <button id="btn-toggle-sound-panel" type="button" class="btn-action">
            Âm thanh: ${state.soundEnabled ? "ĐANG BẬT" : "ĐANG TẮT"}
          </button>
          <button id="btn-open-reset-modal" type="button" class="btn-action danger">
            🗑️ Đặt lại toàn bộ tiến trình
          </button>
        </div>
      `
    );

    document.getElementById("btn-toggle-sound-panel")?.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      saveProgress();
      renderSettingsAndStorage();
      showToast(`Âm thanh: ${state.soundEnabled ? "BẬT" : "TẮT"}`);
    });

    document.getElementById("btn-open-reset-modal")?.addEventListener("click", () => {
      document.getElementById("confirm-modal").hidden = false;
    });
  }

  function renderMap() {
    const zonesGrid = document.getElementById("zones-grid");
    zonesGrid.innerHTML = ZONES_DATA.map((zone, zIdx) => {
      const unlocked = isZoneUnlocked(zIdx);
      const doneCount = zone.missions.filter((m) => state.completedMissionIds.includes(m.id)).length;
      const pct = Math.round((doneCount / zone.missions.length) * 100);
      const isSelected = state.selectedZoneId === zone.id;

      return `
        <article class="zone-card ${unlocked ? "" : "locked"} ${isSelected ? "selected" : ""}" data-zone-id="${zone.id}" data-zone-idx="${zIdx}">
          <div class="zone-top">
            <span class="zone-num">KHU VỰC ${zone.number} / 6</span>
            <span class="zone-tag ${unlocked ? "unlocked" : "locked"}">
              ${unlocked ? "ĐÃ MỞ KHÓA" : "CHƯA MỞ KHÓA"}
            </span>
          </div>
          <h3>${zone.name}</h3>
          <p class="muted-small">${zone.description}</p>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
          <div style="font-size:0.8rem;color:var(--text-muted)">Hoàn thành: ${doneCount} / ${zone.missions.length} nhiệm vụ</div>
        </article>
      `;
    }).join("");

    zonesGrid.querySelectorAll(".zone-card").forEach((card) => {
      card.addEventListener("click", () => {
        const zIdx = Number(card.dataset.zoneIdx);
        if (!isZoneUnlocked(zIdx)) {
          showToast("Hãy hoàn thành toàn bộ nhiệm vụ ở khu vực trước để mở khóa!");
          return;
        }
        state.selectedZoneId = card.dataset.zoneId;
        saveProgress();
        renderMap();
        renderZoneMissions(zIdx);
      });
    });

    const activeZoneIdx = Math.max(0, ZONES_DATA.findIndex((z) => z.id === state.selectedZoneId));
    renderZoneMissions(activeZoneIdx);
  }

  function renderZoneMissions(zoneIdx) {
    const zone = ZONES_DATA[zoneIdx];
    const doneCount = zone.missions.filter((m) => state.completedMissionIds.includes(m.id)).length;

    document.getElementById("selected-zone-title").textContent = `KHU VỰC ${zone.number}: ${zone.name.toUpperCase()}`;
    document.getElementById("selected-zone-desc").textContent = zone.description;
    document.getElementById("selected-zone-progress").textContent = `${doneCount} / ${zone.missions.length} hoàn thành`;

    const listEl = document.getElementById("mission-list");
    listEl.innerHTML = zone.missions.map((mission, mIdx) => {
      const unlocked = isMissionUnlocked(zoneIdx, mIdx);
      const completed = state.completedMissionIds.includes(mission.id);

      return `
        <div class="mission-row ${completed ? "completed" : ""} ${unlocked ? "" : "locked"}">
          <div>
            <strong>${mIdx + 1}. ${mission.title}</strong>
            <p class="muted-small" style="margin-top:3px;">${mission.desc}</p>
            <div class="mission-meta">
              <span class="mechanic-badge">${mission.typeLabel}</span>
              <span>+${mission.xpReward} XP</span>
              <span>${completed ? "✓ Đã hoàn thành" : unlocked ? "● Sẵn sàng" : "🔒 Chưa mở"}</span>
            </div>
          </div>
          <button
            type="button"
            class="btn-action ${unlocked ? "primary" : ""}"
            ${unlocked ? "" : "disabled"}
            data-launch-zone="${zoneIdx}"
            data-launch-mission="${mIdx}"
          >
            ${completed ? "Làm lại" : unlocked ? "Thực hiện" : "Khóa"}
          </button>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll("[data-launch-mission]").forEach((btn) => {
      btn.addEventListener("click", () => {
        launchMission(Number(btn.dataset.launchZone), Number(btn.dataset.launchMission));
      });
    });
  }

  function checkStrongPassword(pw) {
    const hasLen = pw.length >= 10;
    const hasUpper = /[A-Z]/.test(pw);
    const hasLower = /[a-z]/.test(pw);
    const hasNum = /[0-9]/.test(pw);
    const hasSym = /[^A-Za-z0-9]/.test(pw);
    return {
      ok: hasLen && hasUpper && hasLower && hasNum && hasSym,
      summary: `Độ dài >= 10: ${hasLen ? "✓" : "✕"} • Hoa/Thường: ${hasUpper && hasLower ? "✓" : "✕"} • Số: ${hasNum ? "✓" : "✕"} • Ký tự đặc biệt: ${hasSym ? "✓" : "✕"}`
    };
  }

  function launchMission(zoneIdx, missionIdx) {
    const zone = ZONES_DATA[zoneIdx];
    const mission = zone.missions[missionIdx];
    document.getElementById("mission-screen-title").textContent =
      `KHU VỰC ${zone.number} • NHIỆM VỤ ${missionIdx + 1}: ${mission.title.toUpperCase()}`;

    const runner = document.getElementById("mission-runner");
    let interactiveHtml = `<p class="muted-small"><strong>Hướng dẫn:</strong> ${mission.guide}</p>`;

    if (mission.mechanic === "email_audit" && mission.emailSample) {
      interactiveHtml += `
        <div class="sim-email-card">
          <div><strong>Từ (From):</strong> ${mission.emailSample.from}</div>
          <div><strong>Tiêu đề (Subject):</strong> ${mission.emailSample.subject}</div>
          <p style="font-size:0.92rem;line-height:1.5;margin-top:4px;">${mission.emailSample.body}</p>
        </div>
        <div id="multi-choices">
          ${mission.options.map((opt) => `<button type="button" class="choice-pill multi" data-choice="${opt}">${opt}</button>`).join("")}
        </div>
      `;
    } else if (mission.mechanic === "password_lab") {
      interactiveHtml += `
        <div id="multi-choices">
          ${mission.options.map((opt) => `<button type="button" class="choice-pill multi" data-choice="${opt}">${opt}</button>`).join("")}
        </div>
        <div class="password-lab">
          <label for="pw-practice-input" style="font-size:0.88rem;font-weight:700;">Thử tạo mật khẩu mạnh mô phỏng:</label>
          <input id="pw-practice-input" class="cipher-input" type="text" placeholder="Ví dụ: BaoMat#2026!Safe" autocomplete="off" />
          <div id="pw-strength-status" class="muted-small" style="margin-top:8px;">Độ dài >= 10: ✕ • Hoa/Thường: ✕ • Số: ✕ • Ký tự đặc biệt: ✕</div>
        </div>
      `;
    } else if (mission.mechanic === "data_audit" && mission.profileSample) {
      interactiveHtml += `
        <div class="sim-profile-card">
          <div><strong>Hồ sơ thử nghiệm:</strong> ${mission.profileSample.nickname}</div>
          <div class="muted-small">Rà soát các mục thông tin nhạy cảm có nguy cơ lộ lọt không phù hợp.</div>
        </div>
        <div id="multi-choices">
          ${mission.options.map((opt) => `<button type="button" class="choice-pill multi" data-choice="${opt}">${opt}</button>`).join("")}
        </div>
      `;
    } else if (mission.mechanic === "cipher") {
      interactiveHtml += `
        <input id="cipher-answer-input" class="cipher-input" type="text" placeholder="Nhập đáp án chữ hoa..." autocomplete="off" />
      `;
    } else if (mission.mechanic === "ethics") {
      interactiveHtml += `
        <div id="ethics-choices">
          ${mission.options.map((opt) => `<button type="button" class="choice-pill" data-choice="${opt}">${opt}</button>`).join("")}
        </div>
      `;
    } else if (mission.mechanic === "order") {
      const shuffled = [...mission.items].sort(() => Math.random() - 0.5);
      interactiveHtml += `
        <div id="order-container" class="draggable-list">
          ${shuffled.map((item) => `<div class="drag-chip" draggable="true" data-val="${item}">${item}</div>`).join("")}
        </div>
      `;
    } else {
      interactiveHtml += `
        <div id="multi-choices">
          ${mission.options.map((opt) => `<button type="button" class="choice-pill multi" data-choice="${opt}">${opt}</button>`).join("")}
        </div>
      `;
    }

    interactiveHtml += `
      <div style="margin-top:14px;">
        <button id="btn-submit-mission" type="button" class="btn-action primary">Xác nhận hoàn thành</button>
      </div>
    `;

    runner.innerHTML = `
      <h3>${mission.title} <span class="mechanic-badge" style="margin-left:8px;">${mission.typeLabel}</span></h3>
      <p style="margin-top:8px;line-height:1.55;">${mission.desc}</p>
      <div class="runner-box">${interactiveHtml}</div>
      <div id="mission-feedback" class="result-banner" style="display:none;"></div>
    `;

    let selectedEthicsChoice = "";
    const selectedMulti = new Set();

    runner.querySelectorAll(".choice-pill:not(.multi)").forEach((btn) => {
      btn.addEventListener("click", () => {
        runner.querySelectorAll(".choice-pill:not(.multi)").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedEthicsChoice = btn.dataset.choice;
      });
    });

    runner.querySelectorAll(".choice-pill.multi").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.choice;
        if (selectedMulti.has(val)) {
          selectedMulti.delete(val);
          btn.classList.remove("selected");
        } else {
          selectedMulti.add(val);
          btn.classList.add("selected");
        }
      });
    });

    const pwInput = runner.querySelector("#pw-practice-input");
    if (pwInput) {
      pwInput.addEventListener("input", () => {
        const res = checkStrongPassword(pwInput.value);
        runner.querySelector("#pw-strength-status").textContent = res.summary;
      });
    }

    const dragContainer = runner.querySelector("#order-container");
    if (dragContainer) {
      let draggedChip = null;
      dragContainer.querySelectorAll(".drag-chip").forEach((chip) => {
        chip.addEventListener("dragstart", () => { draggedChip = chip; });
        chip.addEventListener("dragover", (e) => {
          e.preventDefault();
          if (draggedChip && draggedChip !== chip) {
            const rect = chip.getBoundingClientRect();
            const before = e.clientX < rect.left + rect.width / 2;
            dragContainer.insertBefore(draggedChip, before ? chip : chip.nextSibling);
          }
        });
      });
    }

    runner.querySelector("#btn-submit-mission").addEventListener("click", () => {
      let passed = false;
      let extraMsg = "";

      if (mission.mechanic === "cipher") {
        const val = (runner.querySelector("#cipher-answer-input")?.value || "").trim().toUpperCase();
        passed = val === mission.answer.toUpperCase();
      } else if (mission.mechanic === "ethics") {
        passed = selectedEthicsChoice === mission.correctSingle;
      } else if (mission.mechanic === "order") {
        const currentOrder = Array.from(runner.querySelectorAll(".drag-chip")).map((c) => c.dataset.val);
        passed = JSON.stringify(currentOrder) === JSON.stringify(mission.correctOrder);
      } else if (mission.mechanic === "password_lab") {
        const expected = [...mission.correctMulti].sort();
        const actual = Array.from(selectedMulti).sort();
        const pwCheck = checkStrongPassword(pwInput?.value || "");
        passed = JSON.stringify(expected) === JSON.stringify(actual) && pwCheck.ok;
        if (!pwCheck.ok) extraMsg = "Hãy đảm bảo mật khẩu thử nghiệm đạt đủ các tiêu chí độ mạnh.";
      } else {
        const expected = [...mission.correctMulti].sort();
        const actual = Array.from(selectedMulti).sort();
        passed = JSON.stringify(expected) === JSON.stringify(actual);
      }

      const fb = runner.querySelector("#mission-feedback");
      fb.style.display = "block";

      if (passed) {
        const firstTime = !state.completedMissionIds.includes(mission.id);
        if (firstTime) {
          state.completedMissionIds.push(mission.id);
          state.xp += mission.xpReward;
          state.iq += mission.stats.iq || 0;
          state.security += mission.stats.security || 0;
          state.ethics += mission.stats.ethics || 0;
          state.reputation += mission.stats.reputation || 0;
          saveProgress();
          evaluateBadges(true);
        }
        renderHUD();
        playTone(680, 0.16);
        fb.className = "result-banner ok";
        fb.innerHTML = `<strong>✓ HOÀN THÀNH NHIỆM VỤ!</strong> ${firstTime ? `+${mission.xpReward} XP đã được lưu.` : "(Đã hoàn thành trước đó)"}<br/>${mission.explanation}`;
        showToast(`Hoàn thành: ${mission.title}`);
      } else {
        playTone(240, 0.18);
        fb.className = "result-banner err";
        fb.innerHTML = `<strong>✕ CHƯA CHÍNH XÁC!</strong> ${extraMsg || "Hãy kiểm tra lại hướng dẫn và thử lại nhé."}`;
      }
    });

    showScreen("screen-mission");
  }

  function openSubview(title, html) {
    document.getElementById("subview-title").textContent = title;
    document.getElementById("subview-content").innerHTML = html;
    showScreen("screen-subview");
  }

  function initMatrixBg() {
    const canvas = document.getElementById("matrix-bg");
    const ctx = canvas.getContext("2d");
    const chars = "01CYBERHEROSECURITY";
    let cols, drops;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.floor(canvas.width / 18);
      drops = Array(cols).fill(1);
    }

    function draw() {
      ctx.fillStyle = "rgba(6, 11, 20, 0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#00e5ff";
      ctx.font = "14px monospace";
      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * 18, drops[i] * 18);
        if (drops[i] * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  function bindMenu() {
    document.querySelectorAll(".btn-back").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.target === "screen-map") renderMap();
        if (btn.dataset.target === "screen-home") renderHUD();
        showScreen(btn.dataset.target);
      });
    });

    document.getElementById("btn-start").addEventListener("click", () => {
      state.selectedZoneId = ZONES_DATA[0].id;
      saveProgress();
      renderMap();
      showScreen("screen-map");
    });

    document.getElementById("btn-continue").addEventListener("click", () => {
      loadProgress();
      const next = findNextAvailableMission();
      state.selectedZoneId = next.zone.id;
      renderHUD();
      renderMap();
      showScreen("screen-map");
      showToast(`Tiếp tục tại ${next.zone.name}: ${next.mission.title}`);
    });

    document.getElementById("btn-choose-hero").addEventListener("click", () => {
      renderHeroes();
      showScreen("screen-heroes");
    });

    document.getElementById("btn-map").addEventListener("click", () => {
      renderMap();
      showScreen("screen-map");
    });

    document.getElementById("btn-collection").addEventListener("click", () => {
      renderCollection();
      showScreen("screen-collection");
    });

    document.getElementById("btn-guide").addEventListener("click", () => {
      openSubview(
        "HƯỚNG DẪN CHƠI AN TOÀN",
        "<p><strong>CYBER HERO</strong> là trò chơi mô phỏng giáo dục về an ninh mạng và đạo đức số. Hoàn thành các nhiệm vụ theo thứ tự để tích lũy XP, mở khóa nhân vật/huy hiệu và tiến độ sẽ tự động lưu qua LocalStorage.</p>"
      );
    });

    document.getElementById("btn-settings").addEventListener("click", () => {
      renderSettingsAndStorage();
    });

    document.getElementById("btn-cancel-reset").addEventListener("click", () => {
      document.getElementById("confirm-modal").hidden = true;
    });

    document.getElementById("btn-confirm-reset").addEventListener("click", () => {
      state = createDefaultState();
      localStorage.removeItem(STORAGE_KEY);
      document.getElementById("confirm-modal").hidden = true;
      renderHUD();
      renderCollection();
      showToast("Đã đặt lại toàn bộ tiến trình về mặc định.");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadProgress();
    renderHUD();
    bindMenu();
    initMatrixBg();
  });
})();