const CyberLabApp = (() => {
  const STORAGE_KEY = "cyber_lab_complete_v1";

  function defaultRoomScores() {
    const map = {};
    for (const r of LAB_ROOMS) map[r.id] = 0;
    return map;
  }

  function createDefaultState() {
    return {
      heroId: "white_hat",
      mode: "training",
      selectedRoomId: LAB_ROOMS[0].id,
      selectedMissionId: LAB_ROOMS[0].missions[0].id,
      completedMissions: [],
      unlockedBadges: [],
      xp: 0,
      roomScores: defaultRoomScores(),
      stats: {
        technicalSkill: 10,
        securityKnowledge: 10,
        ethics: 10,
        reputation: 10
      },
      logs: ["[HỆ THỐNG] Khởi tạo CYBER LAB – Hóa Thân Hacker Thực Hành (8 phòng • 40 nhiệm vụ)."],
      /* Trạng thái tương tác từng phòng */
      phishingHandled: {}, // emailId -> true (nếu xử lý đúng)
      forensicsSolved: {}, // caseId -> true
      defenseConfig: {
        firewallOn: true,
        ruleExternal: "BLOCK",
        ruleWeb: "ALLOW",
        dataProtection: "BACKUP_ENCRYPT",
        anomalyHandled: false,
        restored: false
      },
      privacyItems: [
        { id: "pr_name", label: "Tên hiển thị / biệt danh", sensitive: false, visibility: "PUBLIC", group: "Cộng đồng" },
        { id: "pr_cccd", label: "Số CCCD / giấy tờ định danh", sensitive: true, visibility: "PRIVATE", group: "Không chia sẻ" },
        { id: "pr_addr", label: "Địa chỉ nhà chi tiết", sensitive: true, visibility: "PRIVATE", group: "Không chia sẻ" },
        { id: "pr_otp", label: "Mã xác thực OTP / mật khẩu", sensitive: true, visibility: "PRIVATE", group: "Không chia sẻ" },
        { id: "pr_notes", label: "Ghi chú thực hành nhóm", sensitive: false, visibility: "GROUP", group: "Nhóm học tập" }
      ],
      hacktivistState: {
        sourceChoice: "official",
        verified: false,
        orderSteps: ["Thu thập nguồn gốc & ngữ cảnh", "Đối chiếu nhiều nguồn uy tín", "Công bố kèm bằng chứng minh bạch"],
        posterTheme: "cyan",
        posterTitle: "CẢNH GIÁC LỪA ĐẢO & BẢO VỆ DỮ LIỆU SỐ",
        posterMessage: "Không bấm link lạ, không chia sẻ OTP và luôn kiểm chứng trước khi lan truyền.",
        posterPublished: false
      }
    };
  }

  let state = createDefaultState();
  let challengeTimer = null;
  let challengeSeconds = 90;

  /* Trạng thái bộ nhớ Terminal */
  const vfs = {
    cwd: "/home/cyber",
    tree: {
      "/home/cyber": {
        type: "dir",
        children: {
          "readme.txt": { type: "file", content: "Chào mừng đến Hacker Terminal. Dùng lệnh: help, ls, pwd, cd, mkdir, touch, cat, cp, mv, clear" },
          "alert.log": { type: "file", content: "[WARN] Phát hiện 6 lần đăng nhập sai lúc 02:14 từ 198.51.100.44" },
          "logs": {
            type: "dir",
            children: {
              "system.log": { type: "file", content: "Kernel OK - Firewall Active" }
            }
          }
        }
      }
    }
  };
  let cmdHistory = [];
  let histIndex = -1;
  let commandsUsed = new Set();
  let passwordScore = 0;
  let twoFaVerified = false;

  /* Trạng thái Network Lab */
  let netNodes = [
    { id: "n_pc", type: "PC", name: "PC-01", ip: "192.168.1.10", status: "Online", x: 35, y: 40 },
    { id: "n_sw", type: "Switch", name: "SW-CORE", ip: "192.168.1.1", status: "Online", x: 210, y: 120 },
    { id: "n_rt", type: "Router", name: "RT-GW", ip: "192.168.1.254", status: "Online", x: 390, y: 50 }
  ];
  let netLinks = [
    { from: "n_pc", to: "n_sw" },
    { from: "n_sw", to: "n_rt" }
  ];
  let netSelectedId = null;
  let netCheckedOk = false;

  function addLog(text) {
    const time = new Date().toLocaleTimeString("vi-VN", { hour12: false });
    state.logs.unshift(`[${time}] ${text}`);
    if (state.logs.length > 80) state.logs.length = 80;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      state = {
        ...def,
        ...parsed,
        roomScores: { ...defaultRoomScores(), ...(parsed.roomScores || {}) },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        defenseConfig: { ...def.defenseConfig, ...(parsed.defenseConfig || {}) },
        hacktivistState: { ...def.hacktivistState, ...(parsed.hacktivistState || {}) }
      };
      if (Array.isArray(parsed.privacyItems) && parsed.privacyItems.length) {
        state.privacyItems = parsed.privacyItems;
      }
      checkBadges(false);
    } catch (_) {
      state = createDefaultState();
    }
  }

  function getRank(xp) {
    let current = RANKS[0].name;
    for (const r of RANKS) {
      if (xp >= r.minXp) current = r.name;
    }
    return current;
  }

  function checkBadges(notify = true) {
    let added = false;
    for (const b of BADGES) {
      if (!state.unlockedBadges.includes(b.id) && b.check(state)) {
        state.unlockedBadges.push(b.id);
        added = true;
        addLog(`🏅 Mở khóa huy hiệu: ${b.name}`);
        if (notify) toast(`🏅 Huy hiệu mới: ${b.name}`);
      }
    }
    if (added) saveState();
  }

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  function resetChallengeTimer() {
    if (challengeTimer) {
      clearInterval(challengeTimer);
      challengeTimer = null;
    }
    const badge = document.getElementById("hub-timer-badge");
    if (!badge) return;
    if (state.mode !== "challenge") {
      badge.hidden = true;
      return;
    }
    badge.hidden = false;
    challengeSeconds = 90;
    const renderTime = () => {
      const m = String(Math.floor(challengeSeconds / 60)).padStart(2, "0");
      const s = String(challengeSeconds % 60).padStart(2, "0");
      badge.textContent = `⏱ ${m}:${s}`;
    };
    renderTime();
    challengeTimer = setInterval(() => {
      challengeSeconds--;
      if (challengeSeconds <= 0) {
        challengeSeconds = 90;
        toast("⏱ Hết lượt đếm giờ Challenge — làm mới đồng hồ 90s!");
      }
      renderTime();
    }, 1000);
  }

  function switchView(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(viewId)?.classList.add("active");
    document.querySelectorAll(".nav-btn[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });
    if (viewId === "view-hub") {
      renderHub();
      resetChallengeTimer();
    }
    if (viewId === "view-heroes") renderHeroCards("manage-hero-grid");
    if (viewId === "view-logs") renderLogs();
  }

  function renderHeroCards(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = HEROES.map((h) => {
      const picked = state.heroId === h.id;
      return `
        <article class="hero-role-card ${picked ? "picked" : ""}" style="--role-color:${h.color}" data-pick-hero="${h.id}">
          <div>
            <div class="hero-avatar">${h.code}</div>
            <div style="font-size:0.75rem;font-weight:800;color:${h.color}">${h.name}</div>
            <h3 style="font-size:1rem;margin-top:2px;">${h.role}</h3>
            <p class="muted" style="margin-top:8px;">${h.desc}</p>
          </div>
          <div class="muted" style="font-size:0.8rem;">
            Huy hiệu riêng: <strong style="color:#ffb300;">${h.badge}</strong>
            <div style="margin-top:8px;font-weight:700;color:${picked ? "#00e676" : "#8aa3c7"}">
              ${picked ? "✓ Đang chọn" : "Nhấn để chọn nhân vật"}
            </div>
          </div>
        </article>
      `;
    }).join("");

    container.querySelectorAll("[data-pick-hero]").forEach((card) => {
      card.addEventListener("click", () => {
        state.heroId = card.dataset.pickHero;
        const heroObj = HEROES.find((x) => x.id === state.heroId);
        addLog(`Chọn nhân vật ${heroObj.name} (${heroObj.role}).`);
        saveState();
        renderHeroCards("welcome-hero-grid");
        renderHeroCards("manage-hero-grid");
        if (document.getElementById("view-hub").classList.contains("active")) renderHub();
        toast(`Đã chọn nhân vật ${heroObj.name}`);
      });
    });
  }

  function renderHub() {
    const hero = HEROES.find((h) => h.id === state.heroId) || HEROES[0];
    const rank = getRank(state.xp);
    const totalMissions = LAB_ROOMS.reduce((s, r) => s + r.missions.length, 0);

    document.getElementById("hub-mode-badge").textContent =
      state.mode === "training" ? "TRAINING MODE • CÓ HƯỚNG DẪN" : "CHALLENGE MODE • ÍT GỢI Ý";

    document.getElementById("player-profile-panel").innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <div class="hero-avatar" style="--role-color:${hero.color};margin:0;">${hero.code}</div>
        <div>
          <div style="font-weight:800;color:${hero.color}">${hero.name}</div>
          <div class="muted" style="font-size:0.82rem;">Cấp bậc: <strong style="color:#00e676">${rank}</strong></div>
        </div>
      </div>
      <div class="stat-grid-mini">
        <div class="mini-stat"><span>XP TỔNG</span><strong>${state.xp}</strong></div>
        <div class="mini-stat"><span>NHIỆM VỤ</span><strong>${state.completedMissions.length}/${totalMissions}</strong></div>
        <div class="mini-stat"><span>TECH SKILL</span><strong>${state.stats.technicalSkill}</strong></div>
        <div class="mini-stat"><span>SEC KNOW</span><strong>${state.stats.securityKnowledge}</strong></div>
        <div class="mini-stat"><span>ETHICS</span><strong>${state.stats.ethics}</strong></div>
        <div class="mini-stat"><span>REPUTATION</span><strong>${state.stats.reputation}</strong></div>
      </div>
    `;

    const room = LAB_ROOMS.find((r) => r.id === state.selectedRoomId) || LAB_ROOMS[0];
    const mission = room.missions.find((m) => m.id === state.selectedMissionId) || room.missions[0];
    const isDone = state.completedMissions.includes(mission.id);

    document.getElementById("active-mission-panel").innerHTML = `
      <h3>NHIỆM VỤ ĐANG CHỌN</h3>
      <p style="margin-top:8px;font-weight:700;color:#00f0ff">${room.code}: ${mission.title}</p>
      <p class="muted" style="margin-top:4px;">${mission.context}</p>
      <p class="muted" style="margin-top:6px;"><strong>Mục tiêu:</strong> ${mission.goal}</p>
      ${
        state.mode === "training"
          ? `<p class="muted" style="margin-top:6px;color:#00e676;"><strong>Hướng dẫn Training:</strong> Thao tác đúng yêu cầu trên bàn lab phía dưới rồi bấm Xác nhận / Kiểm tra nhiệm vụ.</p>`
          : `<p class="muted" style="margin-top:6px;color:#ffb300;"><strong>Challenge Mode:</strong> Gợi ý ẩn bớt, tự thao tác và hoàn thành trước khi hết giờ.</p>`
      }
      <div style="margin-top:10px;font-size:0.8rem;color:#8aa3c7;">
        Trạng thái: <strong style="color:${isDone ? "#00e676" : "#ffb300"}">${isDone ? "✓ Đã hoàn thành (có thể chơi lại)" : "Đang thực hiện"}</strong>
      </div>
    `;

    document.getElementById("badges-preview-panel").innerHTML = `
      <h3>HUY HIỆU (${state.unlockedBadges.length}/${BADGES.length})</h3>
      <div class="badges-mini-list">
        ${BADGES.map((b) => {
          const ok = state.unlockedBadges.includes(b.id);
          return `
            <div class="badge-row ${ok ? "unlocked" : ""}">
              <strong>${ok ? "🏅" : "🔒"} ${b.name}</strong>
              <div class="muted" style="font-size:0.78rem;margin-top:2px;">${b.desc}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("rooms-grid").innerHTML = LAB_ROOMS.map((r) => {
      const doneInRoom = r.missions.filter((m) => state.completedMissions.includes(m.id)).length;
      const active = r.id === room.id;
      return `
        <article class="room-card ${active ? "active" : ""}" data-room-id="${r.id}">
          <div class="room-top">
            <span>${r.code}</span>
            <span>${doneInRoom}/${r.missions.length} NV</span>
          </div>
          <h4>${r.name}</h4>
          <p class="muted" style="font-size:0.8rem;">${r.shortDesc}</p>
          <div class="muted" style="font-size:0.78rem;margin-top:8px;color:#00f0ff;">
            Điểm phòng: <strong>${state.roomScores[r.id] || 0}</strong>
          </div>
        </article>
      `;
    }).join("");

    document.querySelectorAll(".room-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.selectedRoomId = card.dataset.roomId;
        const pickedRoom = LAB_ROOMS.find((x) => x.id === state.selectedRoomId);
        state.selectedMissionId = pickedRoom.missions[0].id;
        addLog(`Mở ${pickedRoom.code} – ${pickedRoom.name}.`);
        saveState();
        renderHub();
      });
    });

    document.getElementById("workbench-room-title").textContent = `${room.code}: ${room.name.toUpperCase()}`;
    document.getElementById("workbench-room-desc").textContent = room.shortDesc;
    document.getElementById("workbench-room-score").textContent = `Điểm phòng: ${state.roomScores[room.id] || 0}`;

    document.getElementById("room-missions-list").innerHTML = room.missions.map((m, idx) => {
      const done = state.completedMissions.includes(m.id);
      const sel = m.id === mission.id;
      return `
        <button type="button" class="mission-tab ${sel ? "selected" : ""} ${done ? "done" : ""}" data-mission-id="${m.id}">
          <div><strong>${idx + 1}. ${m.title}</strong></div>
          <div class="muted" style="font-size:0.76rem;margin-top:2px;">+${m.xp} XP • ${done ? "✓ Đã xong" : "Chưa xong"}</div>
        </button>
      `;
    }).join("");

    document.querySelectorAll(".mission-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.selectedMissionId = tab.dataset.missionId;
        saveState();
        renderHub();
      });
    });

    renderRoomStage(room, mission);
  }

  function rewardMission(room, mission, explanationText) {
    const firstTime = !state.completedMissions.includes(mission.id);
    if (firstTime) {
      state.completedMissions.push(mission.id);
      state.xp += mission.xp;
      state.roomScores[room.id] = (state.roomScores[room.id] || 0) + mission.xp;
      state.stats.technicalSkill += mission.skill;
      state.stats.securityKnowledge += mission.sec;
      state.stats.ethics += mission.ethics;
      state.stats.reputation += mission.rep;
      addLog(`Hoàn thành "${mission.title}" tại ${room.name} (+${mission.xp} XP).`);
      toast(`✓ Hoàn thành ${mission.title} (+${mission.xp} XP)`);
    } else {
      addLog(`Chơi lại & xác nhận "${mission.title}" tại ${room.name}.`);
      toast(`✓ Xác nhận hoàn thành lại: ${mission.title}`);
    }
    checkBadges(true);
    saveState();
    renderHub();
    const fb = document.getElementById("stage-feedback");
    if (fb) {
      fb.className = "feedback-box ok";
      fb.innerHTML = `<strong>✓ ĐẠT YÊU CẦU NHIỆM VỤ!</strong> ${explanationText}`;
    }
  }

  function showStageError(msg) {
    const fb = document.getElementById("stage-feedback");
    if (!fb) return;
    fb.className = "feedback-box err";
    fb.innerHTML = `<strong>✕ CHƯA ĐẠT:</strong> ${msg}`;
  }

  /* ================== CÁC PHÒNG THỰC HÀNH (GIAI ĐOẠN 3–6) ================== */

  function getCurrentDirObj() {
    const parts = vfs.cwd.split("/").filter(Boolean);
    let cur = vfs.tree["/home/cyber"];
    for (let i = 2; i < parts.length; i++) {
      if (cur.children && cur.children[parts[i]]) cur = cur.children[parts[i]];
    }
    return cur;
  }

  function execTerminalCmd(raw) {
    const line = raw.trim();
    if (!line) return "";
    cmdHistory.push(line);
    histIndex = cmdHistory.length;
    const tokens = line.split(/\s+/);
    const cmd = tokens[0].toLowerCase();
    const arg1 = tokens[1] || "";
    const arg2 = tokens[2] || "";
    commandsUsed.add(cmd);

    const dir = getCurrentDirObj();

    if (cmd === "help") {
      return "Lệnh hỗ trợ: help, clear, ls, pwd, cd <dir>, mkdir <dir>, touch <file>, cat <file>, cp <src> <dst>, mv <src> <dst>";
    }
    if (cmd === "clear") {
      const scr = document.getElementById("term-screen");
      if (scr) scr.textContent = "";
      return "";
    }
    if (cmd === "pwd") return vfs.cwd;
    if (cmd === "ls") {
      const names = Object.keys(dir.children || {});
      return names.length ? names.join("   ") : "(thư mục trống)";
    }
    if (cmd === "cd") {
      if (!arg1 || arg1 === "/home/cyber" || arg1 === "~") {
        vfs.cwd = "/home/cyber";
        return vfs.cwd;
      }
      if (arg1 === "..") {
        if (vfs.cwd !== "/home/cyber") {
          const arr = vfs.cwd.split("/");
          arr.pop();
          vfs.cwd = arr.join("/") || "/home/cyber";
        }
        return vfs.cwd;
      }
      if (dir.children && dir.children[arg1] && dir.children[arg1].type === "dir") {
        vfs.cwd = `${vfs.cwd}/${arg1}`;
        return vfs.cwd;
      }
      return `cd: không tìm thấy thư mục '${arg1}'`;
    }
    if (cmd === "mkdir") {
      if (!arg1) return "mkdir: thiếu tên thư mục";
      dir.children[arg1] = { type: "dir", children: {} };
      return `Đã tạo thư mục '${arg1}'`;
    }
    if (cmd === "touch") {
      if (!arg1) return "touch: thiếu tên tệp";
      dir.children[arg1] = { type: "file", content: `Nội dung mô phỏng của ${arg1}` };
      return `Đã tạo tệp '${arg1}'`;
    }
    if (cmd === "cat") {
      if (!arg1) return "cat: thiếu tên tệp";
      const item = dir.children?.[arg1];
      if (!item || item.type !== "file") return `cat: không đọc được '${arg1}'`;
      return item.content;
    }
    if (cmd === "cp") {
      if (!arg1 || !arg2) return "cp: cú pháp cp <nguon> <dich>";
      const src = dir.children?.[arg1];
      if (!src || src.type !== "file") return `cp: không tìm thấy tệp '${arg1}'`;
      dir.children[arg2] = { type: "file", content: src.content };
      return `Đã sao chép '${arg1}' -> '${arg2}'`;
    }
    if (cmd === "mv") {
      if (!arg1 || !arg2) return "mv: cú pháp mv <nguon> <dich>";
      const src = dir.children?.[arg1];
      if (!src) return `mv: không tìm thấy '${arg1}'`;
      dir.children[arg2] = src;
      delete dir.children[arg1];
      return `Đã chuyển '${arg1}' -> '${arg2}'`;
    }
    return `Không nhận diện lệnh '${cmd}'. Gõ 'help' để xem danh sách lệnh.`;
  }

  function evaluatePassword(pw) {
    const commonWeak = ["123456", "12345678", "password", "qwerty", "abc123", "111111"];
    const hasLen10 = pw.length >= 10;
    const hasUpper = /[A-Z]/.test(pw);
    const hasLower = /[a-z]/.test(pw);
    const hasNum = /[0-9]/.test(pw);
    const hasSym = /[^A-Za-z0-9]/.test(pw);
    const isCommon = commonWeak.includes(pw.toLowerCase());
    const hasRepeat = /(.)\1\1/.test(pw);
    const hasYear = /(19|20)\d{2}/.test(pw);

    let score = 0;
    if (pw.length >= 8) score += 20;
    if (hasLen10) score += 20;
    if (hasUpper) score += 15;
    if (hasLower) score += 15;
    if (hasNum) score += 15;
    if (hasSym) score += 15;
    if (isCommon || hasRepeat) score = Math.min(score, 20);
    if (hasYear) score = Math.max(0, score - 15);

    const warnings = [];
    if (!hasLen10) warnings.push("Nên dùng tối thiểu 10 ký tự.");
    if (!hasUpper || !hasLower) warnings.push("Kết hợp cả chữ hoa và chữ thường.");
    if (!hasNum || !hasSym) warnings.push("Thêm chữ số và ký tự đặc biệt.");
    if (isCommon) warnings.push("Phát hiện mật khẩu phổ biến dễ đoán!");
    if (hasRepeat) warnings.push("Phát hiện chuỗi ký tự lặp lại!");
    if (hasYear) warnings.push("Tránh gắn năm/ngày quen thuộc.");

    return { score, warnings };
  }

  function renderRoomStage(room, mission) {
    const stage = document.getElementById("interactive-stage");
    stage.innerHTML = `
      <div class="mission-brief">
        <strong>Nhiệm vụ: ${mission.title}</strong> (+${mission.xp} XP)
        <p class="muted" style="margin-top:4px;">${mission.context} — <em>Mục tiêu: ${mission.goal}</em></p>
      </div>
      <div id="room-tool-body"></div>
      <div id="stage-feedback" class="feedback-box" style="display:none;"></div>
    `;
    const body = document.getElementById("room-tool-body");

    /* PHÒNG 1: HACKER TERMINAL */
    if (room.id === "room_terminal") {
      body.innerHTML = `
        <div class="lab-box">
          <p class="muted" style="margin-bottom:8px;">
            Gợi ý lệnh: <code>help</code>, <code>pwd</code>, <code>ls</code>, <code>cd</code>, <code>mkdir</code>, <code>touch</code>, <code>cat</code>, <code>cp</code>, <code>mv</code>, <code>clear</code>. (Dùng mũi tên ↑/↓ để xem lịch sử lệnh)
          </p>
          <div id="term-screen" class="terminal-screen">[cyber@lab ~]$ Gõ 'help' để bắt đầu thực hành...\n</div>
          <div class="terminal-row">
            <span class="terminal-prompt" id="term-prompt">${vfs.cwd} $</span>
            <input id="term-input" type="text" class="input-dark" placeholder="Nhập lệnh giả lập..." autocomplete="off" />
            <button type="button" class="btn-action primary" id="btn-term-run">Chạy</button>
          </div>
          <div style="margin-top:12px;">
            <button type="button" class="btn-action" id="btn-check-term">Kiểm tra nhiệm vụ Terminal</button>
          </div>
        </div>
      `;
      const input = document.getElementById("term-input");
      const screen = document.getElementById("term-screen");
      const runLine = () => {
        const val = input.value;
        if (!val.trim()) return;
        screen.textContent += `${vfs.cwd} $ ${val}\n`;
        const out = execTerminalCmd(val);
        if (out) screen.textContent += `${out}\n`;
        document.getElementById("term-prompt").textContent = `${vfs.cwd} $`;
        screen.scrollTop = screen.scrollHeight;
        input.value = "";
      };
      document.getElementById("btn-term-run").addEventListener("click", runLine);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") runLine();
        if (e.key === "ArrowUp" && cmdHistory.length) {
          histIndex = Math.max(0, histIndex - 1);
          input.value = cmdHistory[histIndex] || "";
        }
        if (e.key === "ArrowDown" && cmdHistory.length) {
          histIndex = Math.min(cmdHistory.length, histIndex + 1);
          input.value = cmdHistory[histIndex] || "";
        }
      });
      document.getElementById("btn-check-term").addEventListener("click", () => {
        const ok = (mission.checkCmd || []).every((c) => commandsUsed.has(c));
        if (ok) {
          rewardMission(room, mission, "Bạn đã sử dụng đúng lệnh Terminal theo yêu cầu nhiệm vụ.");
        } else {
          showStageError(`Hãy thực thi các lệnh: ${(mission.checkCmd || []).join(", ")} trong Terminal.`);
        }
      });
    }

    /* PHÒNG 2: PASSWORD LAB */
    else if (room.id === "room_password") {
      body.innerHTML = `
        <div class="lab-box">
          <label for="pw-sim-input" class="muted"><strong>Nhập mật khẩu giả lập (không được lưu lại):</strong></label>
          <input id="pw-sim-input" type="text" class="input-dark" style="margin-top:6px;" placeholder="Thử gõ mật khẩu mẫu..." autocomplete="off" />
          <div class="meter-bar"><div id="pw-meter-fill" class="meter-fill"></div></div>
          <div id="pw-eval-text" class="muted">Điểm đánh giá: 0/100</div>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn-action" id="btn-sim-2fa">Mô phỏng xác thực 2FA (OTP)</button>
            <span id="twofa-status" class="muted">2FA: ${twoFaVerified ? "✓ Đã xác minh" : "Chưa xác minh"}</span>
          </div>
          <div style="margin-top:12px;">
            <button type="button" class="btn-action primary" id="btn-check-pw">Kiểm tra nhiệm vụ Password Lab</button>
          </div>
        </div>
      `;
      const pwInput = document.getElementById("pw-sim-input");
      const updateMeter = () => {
        const res = evaluatePassword(pwInput.value);
        passwordScore = res.score;
        const fill = document.getElementById("pw-meter-fill");
        fill.style.width = `${res.score}%`;
        fill.style.background = res.score >= 80 ? "#00e676" : res.score >= 50 ? "#ffb300" : "#ff3b5c";
        const label = res.score >= 80 ? "Mạnh" : res.score >= 50 ? "Trung bình" : "Yếu";
        document.getElementById("pw-eval-text").innerHTML =
          `Điểm đánh giá: <strong>${res.score}/100 (${label})</strong> • ${res.warnings.length ? res.warnings.join(" ") : "Đạt tiêu chuẩn mật khẩu an toàn."}`;
      };
      pwInput.addEventListener("input", updateMeter);
      document.getElementById("btn-sim-2fa").addEventListener("click", () => {
        const code = String(Math.floor(100000 + Math.random() * 900000));
        twoFaVerified = true;
        document.getElementById("twofa-status").innerHTML = `<strong style="color:#00e676">✓ Đã xác minh mã OTP: ${code}</strong>`;
        toast(`OTP giả lập: ${code}`);
      });
      document.getElementById("btn-check-pw").addEventListener("click", () => {
        if (mission.minScore && passwordScore < mission.minScore) {
          showStageError(`Mật khẩu hiện đạt ${passwordScore}/100, cần tối thiểu ${mission.minScore}/100.`);
          return;
        }
        if (mission.require2fa && !twoFaVerified) {
          showStageError("Hãy nhấn 'Mô phỏng xác thực 2FA (OTP)' trước khi kiểm tra.");
          return;
        }
        rewardMission(room, mission, "Mật khẩu và cấu hình bảo vệ tài khoản đạt chuẩn.");
      });
    }

    /* PHÒNG 3: PHISHING LAB (16 EMAIL) */
    else if (room.id === "room_phishing") {
      let currentEmail = PHISHING_EMAILS[0];
      const correctTotal = Object.keys(state.phishingHandled).length;
      body.innerHTML = `
        <div class="lab-box">
          <div class="muted" style="margin-bottom:8px;">
            Hộp thư giả lập (<strong>16 email</strong>) • Đã xử lý đúng: <strong style="color:#00e676">${correctTotal}</strong> / ${mission.targetCount} yêu cầu
          </div>
          <div class="split-grid">
            <div class="scroll-list">
              ${PHISHING_EMAILS.map((em) => {
                const done = !!state.phishingHandled[em.id];
                return `
                  <button type="button" class="list-item-btn ${em.id === currentEmail.id ? "active" : ""} ${done ? "flagged" : ""}" data-mail-id="${em.id}">
                    <div><strong>[${em.level}] ${em.subject}</strong></div>
                    <div class="muted" style="font-size:0.75rem;">${done ? "✓ Đã phân loại đúng" : em.from}</div>
                  </button>
                `;
              }).join("")}
            </div>
            <div id="mail-detail-pane" class="mission-brief" style="margin:0;"></div>
          </div>
        </div>
      `;

      const renderMail = (mail) => {
        currentEmail = mail;
        const pane = document.getElementById("mail-detail-pane");
        pane.innerHTML = `
          <div><strong>Người gửi:</strong> ${mail.from}</div>
          <div style="margin-top:4px;"><strong>Tiêu đề:</strong> ${mail.subject}</div>
          <div style="margin-top:4px;"><strong>Liên kết:</strong> <code>${mail.link}</code></div>
          <p style="margin-top:8px;line-height:1.5;">${mail.body}</p>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-danger" id="btn-mark-phish">🚩 Đánh dấu Lừa đảo (Phishing)</button>
            <button type="button" class="btn-action" id="btn-mark-safe">✓ Xác nhận Email Hợp lệ</button>
          </div>
          <div id="mail-action-note" class="muted" style="margin-top:8px;"></div>
        `;
        const decide = (pickedPhishing) => {
          const ok = pickedPhishing === mail.isPhishing;
          const note = document.getElementById("mail-action-note");
          if (ok) {
            state.phishingHandled[mail.id] = true;
            saveState();
            note.innerHTML = `<strong style="color:#00e676">✓ Chính xác!</strong> ${mail.clue}`;
            const countNow = Object.keys(state.phishingHandled).length;
            if (countNow >= mission.targetCount) {
              rewardMission(room, mission, `Bạn đã xử lý chính xác ${countNow} email.`);
            }
          } else {
            note.innerHTML = `<strong style="color:#ff9fb0">✕ Chưa khớp!</strong> Gợi ý: ${mail.clue}`;
          }
        };
        document.getElementById("btn-mark-phish").addEventListener("click", () => decide(true));
        document.getElementById("btn-mark-safe").addEventListener("click", () => decide(false));
      };

      renderMail(currentEmail);
      body.querySelectorAll("[data-mail-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          body.querySelectorAll("[data-mail-id]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const m = PHISHING_EMAILS.find((x) => x.id === btn.dataset.mailId);
          if (m) renderMail(m);
        });
      });
    }

    /* PHÒNG 4: DIGITAL FORENSICS (6 HỒ SƠ) */
    else if (room.id === "room_forensics") {
      let activeCase = FORENSICS_CASES[0];
      let sortAsc = true;
      let queryStr = "";
      const solvedCount = Object.keys(state.forensicsSolved).length;

      body.innerHTML = `
        <div class="lab-box">
          <div class="muted" style="margin-bottom:8px;">
            Kho hồ sơ điều tra (<strong>6 hồ sơ</strong>) • Đã hoàn tất kết luận: <strong style="color:#00e676">${solvedCount}</strong> / ${mission.targetCases}
          </div>
          <div class="split-grid">
            <div class="scroll-list">
              ${FORENSICS_CASES.map((c) => {
                const done = !!state.forensicsSolved[c.id];
                return `
                  <button type="button" class="list-item-btn ${c.id === activeCase.id ? "active" : ""} ${done ? "flagged" : ""}" data-case-id="${c.id}">
                    <strong>${c.title}</strong>
                    <div class="muted" style="font-size:0.75rem;">${done ? "✓ Đã kết luận" : "Chưa kết luận"}</div>
                  </button>
                `;
              }).join("")}
            </div>
            <div id="forensics-pane" class="mission-brief" style="margin:0;"></div>
          </div>
        </div>
      `;

      const renderCase = (c) => {
        activeCase = c;
        const pane = document.getElementById("forensics-pane");
        const filteredFiles = [...c.files]
          .filter((f) => `${f.name} ${f.attr} ${f.time}`.toLowerCase().includes(queryStr.toLowerCase()))
          .sort((a, b) => (sortAsc ? a.time.localeCompare(b.time) : b.time.localeCompare(a.time)));

        pane.innerHTML = `
          <h4>${c.title}</h4>
          <p class="muted" style="margin-top:4px;">${c.summary}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            <input id="for-search" type="text" class="input-dark" style="max-width:220px;" placeholder="Tìm tệp / thuộc tính..." value="${queryStr}" />
            <button type="button" class="btn-action" id="btn-for-sort">Thời gian: ${sortAsc ? "Tăng dần ↑" : "Giảm dần ↓"}</button>
          </div>
          <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
            ${filteredFiles.map((f) => `
              <div class="badge-row ${f.suspicious ? "unlocked" : ""}">
                <strong>${f.name}</strong> <span class="muted">(${f.time} • ${f.size})</span>
                <div class="muted" style="font-size:0.8rem;">Thuộc tính: ${f.attr} ${f.suspicious ? "• [Bất thường]" : ""}</div>
              </div>
            `).join("")}
          </div>
          <div class="muted" style="margin-top:10px;"><strong>Ghép nối bằng chứng:</strong></div>
          <div id="for-ev-list" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
            ${c.evidenceOptions.map((ev) => `<button type="button" class="btn-action ev-chip" data-ev="${ev}">${ev}</button>`).join("")}
          </div>
          <div style="margin-top:12px;">
            <button type="button" class="btn-action primary" id="btn-for-conclude">Đưa ra kết luận hồ sơ</button>
          </div>
        `;

        const pickedEv = new Set();
        pane.querySelectorAll(".ev-chip").forEach((chip) => {
          chip.addEventListener("click", () => {
            const v = chip.dataset.ev;
            if (pickedEv.has(v)) {
              pickedEv.delete(v);
              chip.style.borderColor = "";
            } else {
              pickedEv.add(v);
              chip.style.borderColor = "#00e676";
            }
          });
        });

        pane.querySelector("#for-search").addEventListener("input", (e) => {
          queryStr = e.target.value;
          renderCase(activeCase);
        });
        pane.querySelector("#btn-for-sort").addEventListener("click", () => {
          sortAsc = !sortAsc;
          renderCase(activeCase);
        });
        pane.querySelector("#btn-for-conclude").addEventListener("click", () => {
          const exp = [...c.correctEvidence].sort();
          const act = Array.from(pickedEv).sort();
          if (JSON.stringify(exp) !== JSON.stringify(act)) {
            showStageError("Hãy chọn đúng nhóm bằng chứng bất thường trước khi kết luận.");
            return;
          }
          state.forensicsSolved[c.id] = true;
          saveState();
          const nowSolved = Object.keys(state.forensicsSolved).length;
          if (nowSolved >= mission.targetCases) {
            rewardMission(room, mission, `${c.conclusion} (Đã hoàn tất ${nowSolved} hồ sơ).`);
          } else {
            toast(`✓ Đã kết luận ${c.title} (${nowSolved}/${mission.targetCases})`);
            renderHub();
          }
        });
      };

      renderCase(activeCase);
      body.querySelectorAll("[data-case-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = FORENSICS_CASES.find((x) => x.id === btn.dataset.caseId);
          if (found) renderCase(found);
        });
      });
    }

    /* PHÒNG 5: NETWORK LAB */
    else if (room.id === "room_network") {
      const deviceTypes = ["PC", "Laptop", "Router", "Switch", "Server", "Máy in"];
      body.innerHTML = `
        <div class="lab-box">
          <div class="net-toolbar">
            ${deviceTypes.map((t) => `<button type="button" class="btn-action" data-add-dev="${t}">+ ${t}</button>`).join("")}
            <button type="button" class="btn-action primary" id="btn-check-net">Kiểm tra mạng</button>
          </div>
          <p class="muted" style="margin-bottom:8px;">
            Kéo thả thiết bị để di chuyển. Nhấn vào 2 thiết bị liên tiếp để nối/gỡ dây kết nối.
          </p>
          <div id="net-canvas" class="net-canvas">
            <svg id="net-wires" class="net-wires"></svg>
          </div>
          <div id="net-config-box" class="mission-brief" style="margin-top:10px;"></div>
        </div>
      `;

      const canvas = document.getElementById("net-canvas");
      const svg = document.getElementById("net-wires");

      const redrawNet = () => {
        canvas.querySelectorAll(".net-node").forEach((n) => n.remove());
        svg.innerHTML = "";
        for (const lk of netLinks) {
          const a = netNodes.find((x) => x.id === lk.from);
          const b = netNodes.find((x) => x.id === lk.to);
          if (!a || !b) continue;
          const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", a.x + 36);
          line.setAttribute("y1", a.y + 16);
          line.setAttribute("x2", b.x + 36);
          line.setAttribute("y2", b.y + 16);
          line.setAttribute("stroke", "#00f0ff");
          line.setAttribute("stroke-width", "2.5");
          svg.appendChild(line);
        }

        netNodes.forEach((node) => {
          const el = document.createElement("div");
          el.className = `net-node ${netSelectedId === node.id ? "selected-link" : ""}`;
          el.style.left = `${node.x}px`;
          el.style.top = `${node.y}px`;
          el.textContent = `${node.type}: ${node.name} (${node.ip})`;

          let dragging = false;
          let moved = false;
          let ox = 0, oy = 0;

          el.addEventListener("mousedown", (e) => {
            dragging = true;
            moved = false;
            ox = e.clientX - node.x;
            oy = e.clientY - node.y;
          });
          window.addEventListener("mousemove", (e) => {
            if (!dragging) return;
            moved = true;
            node.x = Math.max(6, Math.min(canvas.clientWidth - 150, e.clientX - ox));
            node.y = Math.max(6, Math.min(canvas.clientHeight - 40, e.clientY - oy));
            redrawNet();
          });
          window.addEventListener("mouseup", () => { dragging = false; });

          el.addEventListener("click", () => {
            if (moved) return;
            renderConfig(node);
            if (!netSelectedId) {
              netSelectedId = node.id;
            } else if (netSelectedId === node.id) {
              netSelectedId = null;
            } else {
              const existsIdx = netLinks.findIndex(
                (l) => (l.from === netSelectedId && l.to === node.id) || (l.from === node.id && l.to === netSelectedId)
              );
              if (existsIdx >= 0) netLinks.splice(existsIdx, 1);
              else netLinks.push({ from: netSelectedId, to: node.id });
              netSelectedId = null;
              netCheckedOk = false;
            }
            redrawNet();
          });

          canvas.appendChild(el);
        });
      };

      const renderConfig = (node) => {
        document.getElementById("net-config-box").innerHTML = `
          <strong>Cấu hình thiết bị (${node.type}):</strong>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px;">
            <input id="cfg-name" class="input-dark" value="${node.name}" placeholder="Tên thiết bị" />
            <input id="cfg-ip" class="input-dark" value="${node.ip}" placeholder="Địa chỉ IP" />
            <select id="cfg-st" class="select-dark">
              <option value="Online" ${node.status === "Online" ? "selected" : ""}>Online</option>
              <option value="Offline" ${node.status === "Offline" ? "selected" : ""}>Offline</option>
            </select>
          </div>
        `;
        document.getElementById("cfg-name")?.addEventListener("input", (e) => { node.name = e.target.value; redrawNet(); });
        document.getElementById("cfg-ip")?.addEventListener("input", (e) => { node.ip = e.target.value; redrawNet(); });
        document.getElementById("cfg-st")?.addEventListener("change", (e) => { node.status = e.target.value; });
      };

      body.querySelectorAll("[data-add-dev]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const t = btn.dataset.addDev;
          const idx = netNodes.length + 1;
          netNodes.push({
            id: `n_${Date.now()}_${idx}`,
            type: t,
            name: `${t.slice(0, 3).toUpperCase()}-${idx}`,
            ip: `192.168.1.${10 + idx}`,
            status: "Online",
            x: 30 + ((idx * 55) % 340),
            y: 35 + ((idx * 45) % 190)
          });
          netCheckedOk = false;
          redrawNet();
        });
      });

      document.getElementById("btn-check-net").addEventListener("click", () => {
        if (netNodes.length < (mission.minNodes || 2) || netLinks.length < (mission.minLinks || 1)) {
          showStageError(`Sơ đồ cần tối thiểu ${mission.minNodes || 2} thiết bị và ${mission.minLinks || 1} kết nối.`);
          return;
        }
        netCheckedOk = true;
        rewardMission(room, mission, `Sơ đồ mạng có ${netNodes.length} thiết bị và ${netLinks.length} kết nối hợp lệ.`);
      });

      redrawNet();
      if (netNodes[0]) renderConfig(netNodes[0]);
    }

    /* PHÒNG 6: DEFENSE LAB */
    else if (room.id === "room_defense") {
      const dc = state.defenseConfig;
      const calcSafety = () => {
        let s = 20;
        if (dc.firewallOn) s += 25;
        if (dc.ruleExternal === "BLOCK") s += 15;
        if (dc.dataProtection === "BACKUP_ENCRYPT") s += 15;
        if (dc.anomalyHandled) s += 15;
        if (dc.restored) s += 10;
        return Math.min(100, s);
      };
      const safety = calcSafety();

      body.innerHTML = `
        <div class="lab-box">
          <div class="pill-info" style="display:inline-block;margin-bottom:10px;">
            Bảng trạng thái an toàn: <strong style="color:#00e676">${safety}/100</strong> (${safety >= 80 ? "AN TOÀN CAO" : "CẦN TĂNG CƯỜNG"})
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn-action" id="btn-fw-toggle">Tường lửa: ${dc.firewallOn ? "ĐANG BẬT" : "ĐANG TẮT"}</button>
            <label class="muted">Kết nối ngoài lạ:
              <select id="sel-rule-ext" class="select-dark" style="width:auto;margin-left:4px;">
                <option value="BLOCK" ${dc.ruleExternal === "BLOCK" ? "selected" : ""}>CHẶN (BLOCK)</option>
                <option value="ALLOW" ${dc.ruleExternal === "ALLOW" ? "selected" : ""}>CHO PHÉP (ALLOW)</option>
              </select>
            </label>
            <label class="muted">Bảo vệ dữ liệu:
              <select id="sel-data-prot" class="select-dark" style="width:auto;margin-left:4px;">
                <option value="BACKUP_ENCRYPT" ${dc.dataProtection === "BACKUP_ENCRYPT" ? "selected" : ""}>Sao lưu + Mã hóa</option>
                <option value="NONE" ${dc.dataProtection === "NONE" ? "selected" : ""}>Chưa cấu hình</option>
              </select>
            </label>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
            <button type="button" class="btn-action" id="btn-fix-anom">
              ${dc.anomalyHandled ? "✓ Đã chặn hoạt động bất thường" : "Phát hiện & chặn hoạt động bất thường"}
            </button>
            <button type="button" class="btn-action" id="btn-restore-sys">
              ${dc.restored ? "✓ Hệ thống đã khôi phục" : "Khôi phục hệ thống"}
            </button>
            <button type="button" class="btn-action primary" id="btn-check-def">Kiểm tra cấu hình phòng thủ</button>
          </div>
        </div>
      `;

      document.getElementById("btn-fw-toggle").addEventListener("click", () => {
        dc.firewallOn = !dc.firewallOn; saveState(); renderRoomStage(room, mission);
      });
      document.getElementById("sel-rule-ext").addEventListener("change", (e) => {
        dc.ruleExternal = e.target.value; saveState(); renderRoomStage(room, mission);
      });
      document.getElementById("sel-data-prot").addEventListener("change", (e) => {
        dc.dataProtection = e.target.value; saveState(); renderRoomStage(room, mission);
      });
      document.getElementById("btn-fix-anom").addEventListener("click", () => {
        dc.anomalyHandled = true; saveState(); renderRoomStage(room, mission);
      });
      document.getElementById("btn-restore-sys").addEventListener("click", () => {
        dc.restored = true; saveState(); renderRoomStage(room, mission);
      });
      document.getElementById("btn-check-def").addEventListener("click", () => {
        const nowScore = calcSafety();
        if (mission.requireFirewall && (!dc.firewallOn || dc.ruleExternal !== "BLOCK")) {
          showStageError("Hãy bật Tường lửa và đặt kết nối ngoài lạ ở chế độ CHẶN (BLOCK).");
          return;
        }
        if (mission.requireBackup && dc.dataProtection !== "BACKUP_ENCRYPT") {
          showStageError("Hãy chọn phương án Sao lưu + Mã hóa.");
          return;
        }
        if (mission.requireAnomalyFix && !dc.anomalyHandled) {
          showStageError("Hãy nhấn 'Phát hiện & chặn hoạt động bất thường'.");
          return;
        }
        if (mission.requireRestore && !dc.restored) {
          showStageError("Hãy nhấn 'Khôi phục hệ thống'.");
          return;
        }
        if (mission.minSafety && nowScore < mission.minSafety) {
          showStageError(`Điểm an toàn hiện là ${nowScore}/100, cần tối thiểu ${mission.minSafety}/100.`);
          return;
        }
        rewardMission(room, mission, `Bảng trạng thái an toàn đạt ${nowScore}/100.`);
      });
    }

    /* PHÒNG 7: PRIVACY LAB */
    else if (room.id === "room_privacy") {
      const calcPrivacy = () => {
        let pts = 0;
        for (const it of state.privacyItems) {
          if (it.sensitive && it.visibility === "PRIVATE" && it.group === "Không chia sẻ") pts += 25;
          else if (!it.sensitive && it.visibility !== "PUBLIC") pts += 12.5;
          else if (!it.sensitive && it.visibility === "PUBLIC") pts += 12.5;
        }
        return Math.min(100, Math.round(pts));
      };
      const privScore = calcPrivacy();

      body.innerHTML = `
        <div class="lab-box">
          <div class="pill-info" style="display:inline-block;margin-bottom:10px;">
            Điểm đánh giá quyền riêng tư: <strong style="color:#00e676">${privScore}/100</strong>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${state.privacyItems.map((it) => `
              <div class="badge-row ${it.sensitive ? "unlocked" : ""}" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <strong>${it.label}</strong>
                  <div class="muted" style="font-size:0.78rem;">${it.sensitive ? "Nhạy cảm (không nên công khai)" : "Thông tin cơ bản"}</div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <select class="select-dark pr-vis" data-id="${it.id}" style="width:auto;">
                    <option value="PRIVATE" ${it.visibility === "PRIVATE" ? "selected" : ""}>Riêng tư</option>
                    <option value="GROUP" ${it.visibility === "GROUP" ? "selected" : ""}>Nhóm được chọn</option>
                    <option value="PUBLIC" ${it.visibility === "PUBLIC" ? "selected" : ""}>Công khai</option>
                  </select>
                  <select class="select-dark pr-grp" data-id="${it.id}" style="width:auto;">
                    <option value="Không chia sẻ" ${it.group === "Không chia sẻ" ? "selected" : ""}>Không chia sẻ</option>
                    <option value="Nhóm học tập" ${it.group === "Nhóm học tập" ? "selected" : ""}>Nhóm học tập</option>
                    <option value="Cộng đồng" ${it.group === "Cộng đồng" ? "selected" : ""}>Cộng đồng</option>
                  </select>
                </div>
              </div>
            `).join("")}
          </div>
          <div style="margin-top:12px;">
            <button type="button" class="btn-action primary" id="btn-check-priv">Kiểm tra đánh giá quyền riêng tư</button>
          </div>
        </div>
      `;

      body.querySelectorAll(".pr-vis").forEach((sel) => {
        sel.addEventListener("change", () => {
          const item = state.privacyItems.find((x) => x.id === sel.dataset.id);
          if (item) { item.visibility = sel.value; saveState(); renderRoomStage(room, mission); }
        });
      });
      body.querySelectorAll(".pr-grp").forEach((sel) => {
        sel.addEventListener("change", () => {
          const item = state.privacyItems.find((x) => x.id === sel.dataset.id);
          if (item) { item.group = sel.value; saveState(); renderRoomStage(room, mission); }
        });
      });
      document.getElementById("btn-check-priv").addEventListener("click", () => {
        const nowPriv = calcPrivacy();
        if (mission.minPrivacy && nowPriv < mission.minPrivacy) {
          showStageError(`Điểm quyền riêng tư hiện là ${nowPriv}/100, cần tối thiểu ${mission.minPrivacy}/100.`);
          return;
        }
        rewardMission(room, mission, `Cấu hình quyền riêng tư đạt ${nowPriv}/100.`);
      });
    }

    /* PHÒNG 8: HACKTIVIST LAB */
    else if (room.id === "room_hacktivist") {
      const hs = state.hacktivistState;
      body.innerHTML = `
        <div class="lab-box">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
            <div>
              <label class="muted"><strong>1. Phân tích nguồn tin:</strong></label>
              <select id="hs-source" class="select-dark" style="margin-top:4px;">
                <option value="official" ${hs.sourceChoice === "official" ? "selected" : ""}>Nguồn chính thống &amp; có đối chiếu</option>
                <option value="rumor" ${hs.sourceChoice === "rumor" ? "selected" : ""}>Tin đồn chưa kiểm chứng</option>
              </select>
              <button type="button" class="btn-action" id="btn-hs-verify" style="margin-top:8px;">
                ${hs.verified ? "✓ Đã kiểm chứng nguồn" : "Xác nhận kiểm chứng"}
              </button>
            </div>
            <div>
              <label class="muted"><strong>2. Sắp xếp bằng chứng:</strong></label>
              <div id="hs-order-box" style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
                ${hs.orderSteps.map((stText, i) => `
                  <div class="badge-row" style="display:flex;justify-content:space-between;align-items:center;">
                    <span>${i + 1}. ${stText}</span>
                    <button type="button" class="btn-action hs-up" data-idx="${i}" ${i === 0 ? "disabled" : ""}>↑</button>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:12px;">
            <div>
              <label class="muted"><strong>Mẫu áp phích:</strong></label>
              <select id="hs-theme" class="select-dark" style="margin-top:4px;">
                <option value="cyan" ${hs.posterTheme === "cyan" ? "selected" : ""}>Xanh Neon Cyber</option>
                <option value="green" ${hs.posterTheme === "green" ? "selected" : ""}>Xanh Lá Cộng Đồng</option>
                <option value="amber" ${hs.posterTheme === "amber" ? "selected" : ""}>Cảnh Báo Vàng Hổ Phách</option>
              </select>
            </div>
            <div>
              <label class="muted"><strong>Tiêu đề áp phích:</strong></label>
              <input id="hs-title" class="input-dark" style="margin-top:4px;" value="${hs.posterTitle}" />
            </div>
            <div>
              <label class="muted"><strong>Thông điệp tuyên truyền:</strong></label>
              <input id="hs-msg" class="input-dark" style="margin-top:4px;" value="${hs.posterMessage}" />
            </div>
          </div>

          <div class="poster-preview theme-${hs.posterTheme}">
            <div style="font-size:0.75rem;font-weight:800;letter-spacing:1px;color:#00f0ff;">CHIẾN DỊCH AN TOÀN SỐ • CYBER LAB</div>
            <h3 style="margin-top:6px;">${hs.posterTitle}</h3>
            <p style="margin-top:6px;line-height:1.5;">${hs.posterMessage}</p>
          </div>

          <div style="margin-top:12px;">
            <button type="button" class="btn-action primary" id="btn-check-hs">Xuất bản &amp; kiểm tra nhiệm vụ</button>
          </div>
        </div>
      `;

      document.getElementById("hs-source").addEventListener("change", (e) => {
        hs.sourceChoice = e.target.value; saveState();
      });
      document.getElementById("btn-hs-verify").addEventListener("click", () => {
        hs.verified = true; saveState(); renderRoomStage(room, mission);
      });
      body.querySelectorAll(".hs-up").forEach((b) => {
        b.addEventListener("click", () => {
          const i = Number(b.dataset.idx);
          if (i > 0) {
            const tmp = hs.orderSteps[i - 1];
            hs.orderSteps[i - 1] = hs.orderSteps[i];
            hs.orderSteps[i] = tmp;
            saveState();
            renderRoomStage(room, mission);
          }
        });
      });
      document.getElementById("hs-theme").addEventListener("change", (e) => {
        hs.posterTheme = e.target.value; saveState(); renderRoomStage(room, mission);
      });
      document.getElementById("hs-title").addEventListener("input", (e) => {
        hs.posterTitle = e.target.value;
      });
      document.getElementById("hs-msg").addEventListener("input", (e) => {
        hs.posterMessage = e.target.value;
      });

      document.getElementById("btn-check-hs").addEventListener("click", () => {
        const expectedOrder = [
          "Thu thập nguồn gốc & ngữ cảnh",
          "Đối chiếu nhiều nguồn uy tín",
          "Công bố kèm bằng chứng minh bạch"
        ];
        if (mission.requireVerify && (hs.sourceChoice !== "official" || !hs.verified)) {
          showStageError("Hãy chọn Nguồn chính thống & có đối chiếu và nhấn Xác nhận kiểm chứng.");
          return;
        }
        if (mission.requireOrder && JSON.stringify(hs.orderSteps) !== JSON.stringify(expectedOrder)) {
          showStageError("Hãy sắp xếp đúng thứ tự: Thu thập nguồn gốc -> Đối chiếu nhiều nguồn -> Công bố kèm bằng chứng.");
          return;
        }
        if (mission.minMsgLen && (hs.posterMessage || "").trim().length < mission.minMsgLen) {
          showStageError(`Thông điệp cần có ít nhất ${mission.minMsgLen} ký tự.`);
          return;
        }
        hs.posterPublished = true;
        saveState();
        rewardMission(room, mission, "Chiến dịch và áp phích an toàn số đã được xuất bản.");
      });
    }
  }

  function renderLogs() {
    const el = document.getElementById("activity-log-list");
    el.innerHTML = state.logs.map((line) => `<div class="log-row">${line}</div>`).join("");
  }

  function initMatrix() {
    const canvas = document.getElementById("matrix-canvas");
    const ctx = canvas.getContext("2d");
    const glyph = "01CYBERLAB";
    let cols, drops;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.floor(canvas.width / 18);
      drops = Array(cols).fill(1);
    }

    function step() {
      ctx.fillStyle = "rgba(5, 10, 20, 0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#00f0ff";
      ctx.font = "13px monospace";
      for (let i = 0; i < drops.length; i++) {
        const ch = glyph[Math.floor(Math.random() * glyph.length)];
        ctx.fillText(ch, i * 18, drops[i] * 18);
        if (drops[i] * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      requestAnimationFrame(step);
    }

    resize();
    window.addEventListener("resize", resize);
    step();
  }

  function bindEvents() {
    document.querySelectorAll(".nav-btn[data-view], .btn-secondary[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll(".mode-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.mode = chip.dataset.mode;
        document.querySelectorAll(".mode-chip").forEach((c) => c.classList.toggle("selected", c === chip));
        addLog(`Chuyển sang chế độ ${state.mode.toUpperCase()}.`);
        saveState();
        toast(`Chế độ: ${state.mode.toUpperCase()}`);
      });
    });

    document.getElementById("btn-mode-toggle")?.addEventListener("click", () => {
      state.mode = state.mode === "training" ? "challenge" : "training";
      document.getElementById("btn-mode-toggle").textContent = `Chế độ: ${state.mode.toUpperCase()}`;
      addLog(`Chuyển sang chế độ ${state.mode.toUpperCase()}.`);
      saveState();
      renderHub();
      resetChallengeTimer();
    });

    document.getElementById("btn-enter-lab")?.addEventListener("click", () => {
      addLog("Vào Trung tâm Cyber Lab.");
      saveState();
      switchView("view-hub");
    });

    document.getElementById("btn-reset-prompt")?.addEventListener("click", () => {
      document.getElementById("reset-modal").hidden = false;
    });

    document.getElementById("btn-cancel-reset")?.addEventListener("click", () => {
      document.getElementById("reset-modal").hidden = true;
    });

    document.getElementById("btn-confirm-reset")?.addEventListener("click", () => {
      state = createDefaultState();
      localStorage.removeItem(STORAGE_KEY);
      document.getElementById("reset-modal").hidden = true;
      document.getElementById("btn-mode-toggle").textContent = "Chế độ: TRAINING";
      renderHeroCards("welcome-hero-grid");
      renderHeroCards("manage-hero-grid");
      renderHub();
      resetChallengeTimer();
      toast("Đã đặt lại toàn bộ tiến trình.");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    document.getElementById("btn-mode-toggle").textContent = `Chế độ: ${state.mode.toUpperCase()}`;
    document.querySelectorAll(".mode-chip").forEach((c) => c.classList.toggle("selected", c.dataset.mode === state.mode));
    renderHeroCards("welcome-hero-grid");
    renderHeroCards("manage-hero-grid");
    bindEvents();
    initMatrix();
  });
})();