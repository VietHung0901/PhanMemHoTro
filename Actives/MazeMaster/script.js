(() => {
  const STORAGE_KEY = "me_cung_tri_tue_master_v1";

  const MODES = [
    { id: "explorer", name: "1. Tập làm nhà thám hiểm", desc: "Điều khiển nhân vật từ START tới FINISH, độ khó tăng dần." },
    { id: "treasure", name: "2. Truy tìm kho báu", desc: "Nhặt chìa khóa & mở rương/cửa khóa trước khi tới đích." },
    { id: "memory", name: "3. Mê cung ký ức", desc: "Quan sát bản đồ 3s/5s/8s rồi ghi nhớ đường đi khi bị che." },
    { id: "obstacle", name: "4. Vượt chướng ngại vật", desc: "Bật công tắc, đi cầu nối, mở cổng khóa đúng thứ tự." },
    { id: "program", name: "5. Lập trình đường đi", desc: "Xếp chuỗi lệnh TIẾN / LÙI / QUAY TRÁI / QUAY PHẢI và chạy." },
    { id: "speed", name: "6. Thử thách tốc độ", desc: "Hoàn thành trước khi hết 30s, 60s hoặc 90s." },
    { id: "journey", name: "7. Hành trình chinh phục", desc: "30 màn qua 5 chủ đề từ 7×7 đến 21×21." }
  ];

  const THEMES = [
    { name: "Rừng xanh", wall: "#14532d", path: "#f0fdf4", accent: "#22c55e" },
    { name: "Kim tự tháp", wall: "#78350f", path: "#fffbeb", accent: "#f59e0b" },
    { name: "Lâu đài", wall: "#312e81", path: "#eef2ff", accent: "#6366f1" },
    { name: "Không gian", wall: "#0f172a", path: "#e0f2fe", accent: "#0ea5e9" },
    { name: "Thành phố tương lai", wall: "#134e4a", path: "#f0fdfa", accent: "#14b8a6" }
  ];

  const BADGES = [
    { id: "b_start", name: "Nhà Thám Hiểm Nhí", check: (d) => d.completedLevels.length >= 1 },
    { id: "b_stars", name: "Sưu Tầm Ngôi Sao", check: (d) => totalStars(d) >= 10 },
    { id: "b_coder", name: "Lập Trình Viên Nhí", check: (d) => d.progWins >= 1 },
    { id: "b_mem", name: "Trí Nhớ Siêu Phàm", check: (d) => d.memWins >= 1 },
    { id: "b_master", name: "Chinh Phục Mê Cung", check: (d) => d.completedLevels.length >= 10 }
  ];

  /* 30 màn chơi qua 5 chủ đề, kích thước tăng dần từ 7x7 tới 21x21 */
  const LEVELS = Array.from({ length: 30 }, (_, i) => {
    const num = i + 1;
    const theme = THEMES[i % THEMES.length];
    let size = 7;
    let diffName = "Rất dễ";
    if (num >= 25) { size = 21; diffName = "Thử thách"; }
    else if (num >= 20) { size = 17; diffName = "Rất khó"; }
    else if (num >= 15) { size = 15; diffName = "Khó"; }
    else if (num >= 9) { size = 11; diffName = "Trung bình"; }
    else if (num >= 4) { size = 9; diffName = "Dễ"; }

    return {
      id: num,
      title: `Màn ${num}`,
      theme,
      size,
      diffName,
      maxCmds: Math.max(18, size * 3)
    };
  });

  function totalStars(d) {
    return Object.values(d.levelStars || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  }

  function createDefaultData() {
    return {
      modeId: "explorer",
      currentLevelId: 1,
      unlockedLevel: 1,
      completedLevels: [],
      levelStars: {},
      totalScore: 0,
      highScore: 0,
      xp: 0,
      progWins: 0,
      memWins: 0,
      memorySec: 5,
      memoryEasy: false,
      speedSec: 60,
      soundOn: true
    };
  }

  let data = createDefaultData();

  /* Trạng thái màn chơi hiện tại */
  let grid = []; // 0=đường, 1=tường/vật cản, 2=chìa khóa, 3=rương kho báu, 4=cửa khóa, 5=công tắc, 6=cầu nối
  let startPos = { r: 1, c: 1 };
  let finishPos = { r: 5, c: 5 };
  let playerPos = { r: 1, c: 1 };
  let dirIdx = 1; // 0=lên, 1=phải, 2=xuống, 3=trái
  let visited = new Set();
  let hintPath = [];
  let hintsLeft = 3;
  let hintsUsed = 0;

  let keysCount = 0;
  let totalKeysInLevel = 0;
  let itemsCollected = 0;
  let bridgeActive = false;
  let gateOpen = false;

  let stepsCount = 0;
  let wrongMoves = 0;
  let elapsedSec = 0;
  let remainingSec = 60;
  let isPaused = false;
  let isWon = false;
  let memoryHidden = false;
  let lastMoveTime = 0;

  let cmdQueue = [];
  let progTimer = null;
  let progStepIdx = 0;
  let progPaused = false;
  let mainTimer = null;
  let memoryTimeout = null;

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  }

  function playSfx(type) {
    if (!data.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const map = { step: 540, item: 840, wall: 165, win: 980, hint: 700 };
      osc.type = type === "wall" ? "sawtooth" : "sine";
      osc.frequency.value = map[type] || 500;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (type === "win" ? 0.28 : 0.08));
    } catch (_) {}
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) data = { ...createDefaultData(), ...JSON.parse(raw) };
    } catch (_) {
      data = createDefaultData();
    }
  }

  function getLevel() {
    return LEVELS.find((l) => l.id === data.currentLevelId) || LEVELS[0];
  }

  function setFeedback(txt) {
    document.getElementById("feedback-box").textContent = txt;
  }

  /* Sinh mê cung bằng DFS trên lưới lẻ (kích thước lẻ >= 7) */
  function generateDfsMaze(size) {
    const n = size % 2 === 1 ? size : size + 1;
    const g = Array.from({ length: n }, () => Array(n).fill(1));
    const dirs = [[-2, 0], [0, 2], [2, 0], [0, -2]];

    function carve(r, c) {
      g[r][c] = 0;
      const shuffled = [...dirs].sort(() => Math.random() - 0.5);
      for (const [dr, dc] of shuffled) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr > 0 && nr < n - 1 && nc > 0 && nc < n - 1 && g[nr][nc] === 1) {
          g[r + dr / 2][c + dc / 2] = 0;
          carve(nr, nc);
        }
      }
    }

    carve(1, 1);
    /* Thêm vài ô mở đường phụ để tạo ngã rẽ tự nhiên */
    for (let k = 0; k < Math.floor(n / 2); k++) {
      const rr = 1 + 2 * Math.floor(Math.random() * ((n - 1) / 2));
      const cc = 1 + 2 * Math.floor(Math.random() * ((n - 1) / 2));
      if (rr + 1 < n - 1 && g[rr + 1][cc] === 1 && Math.random() < 0.45) g[rr + 1][cc] = 0;
    }
    return g;
  }

  /* Kiểm tra khả năng đi từ (sr, sc) tới (tr, tc) bằng BFS */
  function hasBfsPath(g, sr, sc, tr, tc, allowDoor = true, allowBridge = true) {
    const n = g.length;
    const q = [[sr, sc]];
    const seen = new Set([`${sr},${sc}`]);
    const stepDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (q.length) {
      const [r, c] = q.shift();
      if (r === tr && c === tc) return true;
      for (const [dr, dc] of stepDirs) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
        const key = `${nr},${nc}`;
        if (seen.has(key)) continue;
        const cell = g[nr][nc];
        if (cell === 1) continue;
        if (cell === 4 && !allowDoor) continue;
        if (cell === 6 && !allowBridge) continue;
        seen.add(key);
        q.push([nr, nc]);
      }
    }
    return false;
  }

  /* Tìm đường đi ngắn nhất từ vị trí hiện tại tới đích bằng BFS (cho nút GỢI Ý) */
  function findBfsRoute(fromR, fromC) {
    const n = grid.length;
    const prev = new Map();
    const q = [[fromR, fromC]];
    const startKey = `${fromR},${fromC}`;
    prev.set(startKey, null);
    const stepDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (q.length) {
      const [r, c] = q.shift();
      if (r === finishPos.r && c === finishPos.c) {
        const path = [];
        let cur = `${r},${c}`;
        while (cur && cur !== startKey) {
          const [pr, pc] = cur.split(",").map(Number);
          path.unshift({ r: pr, c: pc });
          cur = prev.get(cur);
        }
        return path;
      }
      for (const [dr, dc] of stepDirs) {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
        const nk = `${nr},${nc}`;
        if (prev.has(nk)) continue;
        const cell = grid[nr][nc];
        if (cell === 1) continue;
        if (cell === 4 && keysCount <= 0 && !gateOpen) continue;
        if (cell === 6 && !bridgeActive) continue;
        prev.set(nk, `${r},${c}`);
        q.push([nr, nc]);
      }
    }
    return [];
  }

  /* Đặt vật phẩm & cơ chế bảo đảm mọi vị trí đều tiếp cận được và luôn có lời giải */
  function placeMechanicsOnMaze(g, modeId) {
    const n = g.length;
    const s = { r: 1, c: 1 };
    const f = { r: n - 2, c: n - 2 };
    g[s.r][s.c] = 0;
    g[f.r][f.c] = 0;

    const freeCells = [];
    for (let r = 1; r < n - 1; r++) {
      for (let c = 1; c < n - 1; c++) {
        if (g[r][c] === 0 && !(r === s.r && c === s.c) && !(r === f.r && c === f.c)) {
          if (hasBfsPath(g, s.r, s.c, r, c, true, true)) {
            freeCells.push({ r, c });
          }
        }
      }
    }

    const pickCell = () => {
      if (!freeCells.length) return null;
      const idx = Math.floor(Math.random() * freeCells.length);
      return freeCells.splice(idx, 1)[0];
    };

    let keyTotal = 0;

    if (modeId === "treasure") {
      const kCell = pickCell();
      const dCell = pickCell();
      const cCell = pickCell();
      if (kCell && dCell) {
        g[kCell.r][kCell.c] = 2; // chìa khóa
        g[dCell.r][dCell.c] = 4; // cửa khóa
        keyTotal = 1;
        if (!hasBfsPath(g, s.r, s.c, f.r, f.c, false, true)) {
          g[dCell.r][dCell.c] = 0;
          keyTotal = 0;
        }
      }
      if (cCell) g[cCell.r][cCell.c] = 3; // rương kho báu
    } else if (modeId === "obstacle") {
      const swCell = pickCell();
      const brCell = pickCell();
      const doorCell = pickCell();
      if (swCell && brCell) {
        g[swCell.r][swCell.c] = 5; // công tắc
        g[brCell.r][brCell.c] = 6; // cầu nối
      }
      if (doorCell) {
        const k2 = pickCell();
        if (k2) {
          g[k2.r][k2.c] = 2;
          g[doorCell.r][doorCell.c] = 4;
          keyTotal = 1;
        }
      }
    }

    return { start: s, finish: f, keyTotal };
  }

  function initLevel() {
    stopAllTimers();
    const lvl = getLevel();
    grid = generateDfsMaze(lvl.size);
    const meta = placeMechanicsOnMaze(grid, data.modeId);
    startPos = meta.start;
    finishPos = meta.finish;
    playerPos = { ...startPos };
    dirIdx = 1;
    visited = new Set([`${playerPos.r},${playerPos.c}`]);
    hintPath = [];
    hintsLeft = 3;
    hintsUsed = 0;

    keysCount = 0;
    totalKeysInLevel = meta.keyTotal;
    itemsCollected = 0;
    bridgeActive = false;
    gateOpen = false;

    stepsCount = 0;
    wrongMoves = 0;
    elapsedSec = 0;
    remainingSec = data.modeId === "speed" ? Number(data.speedSec) || 60 : 0;
    isPaused = false;
    isWon = false;
    memoryHidden = false;
    cmdQueue = [];

    document.getElementById("result-card").hidden = true;
    document.getElementById("pause-modal").hidden = true;
    document.getElementById("prog-builder-card").hidden = data.modeId !== "program";

    const missionEl = document.getElementById("mission-text");
    if (data.modeId === "treasure") {
      missionEl.textContent = "Nhặt chìa khóa (🔑), mở rương (🎁) & cửa khóa (🚪) rồi tới FINISH.";
    } else if (data.modeId === "memory") {
      missionEl.textContent = `Quan sát bản đồ trong ${data.memorySec} giây rồi ghi nhớ đường tới FINISH!`;
      memoryTimeout = setTimeout(() => {
        memoryHidden = true;
        drawMaze();
        setFeedback("Bản đồ đã che phủ! Hãy nhớ đường đi tới FINISH.");
      }, (Number(data.memorySec) || 5) * 1000);
    } else if (data.modeId === "obstacle") {
      missionEl.textContent = "Bật công tắc (🔘) để kích hoạt cầu nối (🌉) và vượt qua chướng ngại vật.";
    } else if (data.modeId === "program") {
      missionEl.textContent = `Xếp tối đa ${lvl.maxCmds} lệnh (TIẾN / LÙI / QUAY TRÁI / QUAY PHẢI) rồi chạy chương trình.`;
    } else if (data.modeId === "speed") {
      missionEl.textContent = `Hoàn thành mê cung trước khi hết ${remainingSec} giây!`;
    } else {
      missionEl.textContent = `Chủ đề ${lvl.theme.name} (${lvl.diffName}): Dẫn nhân vật từ START tới FINISH.`;
    }

    mainTimer = setInterval(() => {
      if (isPaused || isWon) return;
      elapsedSec += 1;
      if (data.modeId === "speed") {
        remainingSec = Math.max(0, remainingSec - 1);
        if (remainingSec <= 0) {
          stopAllTimers();
          setFeedback("⏰ Hết giờ rồi! Hãy bấm CHƠI LẠI để thử lại nhé.");
          toast("⏰ Hết thời gian!");
        }
      }
      updateHud();
    }, 1000);

    setFeedback("Sẵn sàng! Điều khiển nhân vật tới ô FINISH.");
    renderJourneyBar();
    renderCmdQueue();
    updateHud();
    drawMaze();
    drawMinimap();
  }

  function stopAllTimers() {
    if (mainTimer) { clearInterval(mainTimer); mainTimer = null; }
    if (memoryTimeout) { clearTimeout(memoryTimeout); memoryTimeout = null; }
    if (progTimer) { clearInterval(progTimer); progTimer = null; }
  }

  function updateHud() {
    const lvl = getLevel();
    const modeObj = MODES.find((m) => m.id === data.modeId) || MODES[0];
    document.getElementById("hud-level-info").textContent = `${lvl.title} • ${lvl.theme.name} (${lvl.size}×${lvl.size})`;
    document.getElementById("hud-mode-info").textContent = `Chế độ: ${modeObj.name}`;

    const secShow = data.modeId === "speed" ? remainingSec : elapsedSec;
    const mm = String(Math.floor(secShow / 60)).padStart(2, "0");
    const ss = String(secShow % 60).padStart(2, "0");
    document.getElementById("hud-timer").textContent = `⏱ ${data.modeId === "speed" ? "Còn" : "Thời gian"}: ${mm}:${ss}`;
    document.getElementById("hud-steps").textContent = `👣 Bước: ${stepsCount}`;

    const curScore = Math.max(0, itemsCollected * 150 + (lvl.id * 50) - stepsCount * 2 - hintsUsed * 40);
    document.getElementById("hud-score").textContent = `⭐ Điểm: ${curScore}`;
    document.getElementById("hud-items").textContent = `🎒 Vật phẩm: ${itemsCollected} | 🔑: ${keysCount}/${totalKeysInLevel}`;
    document.getElementById("hud-hints").textContent = `💡 Gợi ý còn: ${hintsLeft}`;
  }

  /* Di chuyển hợp lệ theo hướng dr, dc */
  function attemptStep(dr, dc) {
    if (isPaused || isWon) return false;
    const now = Date.now();
    if (now - lastMoveTime < 90) return false; // chống nhập liên tục gây chồng chéo
    lastMoveTime = now;

    if (dr === -1) dirIdx = 0;
    else if (dc === 1) dirIdx = 1;
    else if (dr === 1) dirIdx = 2;
    else if (dc === -1) dirIdx = 3;

    const nr = playerPos.r + dr;
    const nc = playerPos.c + dc;
    const n = grid.length;

    if (nr < 0 || nr >= n || nc < 0 || nc >= n) {
      wrongMoves += 1;
      playSfx("wall");
      setFeedback("Biên mê cung! Không thể đi ra ngoài.");
      return false;
    }

    const cell = grid[nr][nc];
    if (cell === 1) {
      wrongMoves += 1;
      playSfx("wall");
      setFeedback("Có tường chắn phía trước! Hãy chọn hướng đi khác.");
      return false;
    }

    if (cell === 4 && !gateOpen) {
      if (keysCount > 0) {
        keysCount -= 1;
        gateOpen = true;
        grid[nr][nc] = 0;
        playSfx("item");
        toast("🔓 Đã mở cửa khóa!");
      } else {
        wrongMoves += 1;
        playSfx("wall");
        setFeedback("Cửa đang khóa! Hãy tìm chìa khóa (🔑) trước nhé.");
        return false;
      }
    }

    if (cell === 6 && !bridgeActive) {
      wrongMoves += 1;
      playSfx("wall");
      setFeedback("Cầu nối chưa kích hoạt! Hãy đi tới công tắc (🔘) trước.");
      return false;
    }

    playerPos = { r: nr, c: nc };
    stepsCount += 1;
    visited.add(`${nr},${nc}`);

    if (cell === 2) {
      keysCount += 1;
      itemsCollected += 1;
      grid[nr][nc] = 0;
      playSfx("item");
      toast("🔑 Nhặt được chìa khóa!");
    } else if (cell === 3) {
      itemsCollected += 1;
      grid[nr][nc] = 0;
      playSfx("item");
      toast("🎁 Mở rương kho báu (+150 điểm)!");
    } else if (cell === 5) {
      bridgeActive = true;
      grid[nr][nc] = 0;
      playSfx("item");
      toast("🌉 Công tắc đã bật, cầu nối đã sẵn sàng!");
    } else {
      playSfx("step");
    }

    /* Cập nhật gợi ý nếu đang hiển thị */
    if (hintPath.length) {
      hintPath = findBfsRoute(playerPos.r, playerPos.c).slice(0, 3);
    }

    updateHud();
    drawMaze();
    drawMinimap();

    if (nr === finishPos.r && nc === finishPos.c) {
      if (data.modeId === "treasure" && keysCount > 0) {
        setFeedback("Vẫn còn chìa khóa chưa dùng, hãy mở cửa trước nhé!");
      }
      handleWin();
    }
    return true;
  }

  function handleWin() {
    if (isWon) return;
    isWon = true;
    stopAllTimers();
    playSfx("win");
    launchFireworks();

    const lvl = getLevel();
    const finalScore = Math.max(100, itemsCollected * 150 + lvl.id * 80 + Math.max(0, 120 - elapsedSec) * 2 - stepsCount * 2 - hintsUsed * 40);
    let stars = 1;
    if (stepsCount <= lvl.size * 4 && hintsUsed <= 1) stars = 2;
    if (stepsCount <= lvl.size * 3 && hintsUsed === 0 && elapsedSec <= lvl.size * 4) stars = 3;

    const earnedXp = stars * 35 + lvl.id * 10;
    if (!data.completedLevels.includes(lvl.id)) data.completedLevels.push(lvl.id);
    if (lvl.id + 1 > data.unlockedLevel && lvl.id < LEVELS.length) data.unlockedLevel = lvl.id + 1;
    data.levelStars[lvl.id] = Math.max(data.levelStars[lvl.id] || 0, stars);
    data.totalScore += finalScore;
    if (finalScore > data.highScore) data.highScore = finalScore;
    data.xp += earnedXp;
    if (data.modeId === "program") data.progWins += 1;
    if (data.modeId === "memory") data.memWins += 1;

    saveProgress();
    renderJourneyBar();

    const resCard = document.getElementById("result-card");
    resCard.hidden = false;
    document.getElementById("res-heading").textContent = `🎉 HOÀN THÀNH ${lvl.title.toUpperCase()}!`;
    document.getElementById("res-stars").textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    document.getElementById("res-stats-list").innerHTML = `
      <li>⏱ Thời gian: <strong>${elapsedSec} giây</strong></li>
      <li>👣 Tổng số bước: <strong>${stepsCount}</strong></li>
      <li>❌ Số lần đi sai: <strong>${wrongMoves}</strong></li>
      <li>💡 Số lần dùng gợi ý: <strong>${hintsUsed}</strong></li>
      <li>🏆 Điểm đạt được: <strong>${finalScore}</strong> (+${earnedXp} XP)</li>
    `;
    setFeedback("Chúc mừng bạn đã tìm thấy lối ra!");
  }

  /* Vẽ mê cung trên Canvas */
  function drawMaze() {
    const canvas = document.getElementById("maze-canvas");
    const ctx = canvas.getContext("2d");
    const lvl = getLevel();
    const n = grid.length;
    const cellPx = Math.floor(canvas.width / n);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x = c * cellPx;
        const y = r * cellPx;
        const v = grid[r][c];
        const isVis = visited.has(`${r},${c}`);

        if (memoryHidden && !(data.memoryEasy && isVis) && !(r === playerPos.r && c === playerPos.c)) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(x, y, cellPx, cellPx);
          ctx.strokeStyle = "#475569";
          ctx.strokeRect(x + 0.5, y + 0.5, cellPx - 1, cellPx - 1);
          continue;
        }

        if (v === 1) {
          ctx.fillStyle = lvl.theme.wall;
        } else if (v === 4) {
          ctx.fillStyle = "#8b5cf6";
        } else if (v === 6) {
          ctx.fillStyle = bridgeActive ? "#06b6d4" : "#94a3b8";
        } else {
          ctx.fillStyle = lvl.theme.path;
        }
        ctx.fillRect(x, y, cellPx, cellPx);

        ctx.strokeStyle = "rgba(15,23,42,0.08)";
        ctx.strokeRect(x + 0.5, y + 0.5, cellPx - 1, cellPx - 1);

        if (r === startPos.r && c === startPos.c) {
          ctx.fillStyle = "rgba(34,197,94,0.28)";
          ctx.fillRect(x + 2, y + 2, cellPx - 4, cellPx - 4);
        }
        if (r === finishPos.r && c === finishPos.c) {
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(x + 3, y + 3, cellPx - 6, cellPx - 6);
          ctx.fillStyle = "#ffffff";
          ctx.font = `bold ${Math.max(9, Math.floor(cellPx * 0.34))}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("EXIT", x + cellPx / 2, y + cellPx / 2);
        }

        if (v === 2 || v === 3 || v === 5) {
          const icon = v === 2 ? "🔑" : v === 3 ? "🎁" : "🔘";
          ctx.font = `${Math.max(11, Math.floor(cellPx * 0.58))}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(icon, x + cellPx / 2, y + cellPx / 2 + 1);
        }
      }
    }

    /* Vẽ gợi ý đường đi BFS */
    hintPath.forEach((pt, idx) => {
      ctx.fillStyle = idx === 0 ? "rgba(245, 158, 11, 0.75)" : "rgba(250, 204, 21, 0.45)";
      ctx.beginPath();
      ctx.arc(pt.c * cellPx + cellPx / 2, pt.r * cellPx + cellPx / 2, cellPx * 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    /* Vẽ nhân vật thám hiểm */
    const px = playerPos.c * cellPx + cellPx / 2;
    const py = playerPos.r * cellPx + cellPx / 2;
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(px, py, cellPx * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0f172a";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `${Math.max(11, Math.floor(cellPx * 0.46))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🦊", px, py + 1);
  }

  function drawMinimap() {
    const mm = document.getElementById("minimap-canvas");
    const ctx = mm.getContext("2d");
    const n = grid.length;
    const s = mm.width / n;
    ctx.clearRect(0, 0, mm.width, mm.height);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) ctx.fillStyle = "#475569";
        else if (r === finishPos.r && c === finishPos.c) ctx.fillStyle = "#ef4444";
        else if (r === playerPos.r && c === playerPos.c) ctx.fillStyle = "#facc15";
        else ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(c * s, r * s, s, s);
      }
    }
  }

  function drawHomePreview() {
    const c = document.getElementById("home-canvas");
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    const sample = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1, 0, 2, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 1, 0, 0, 0, 1, 0, 1],
      [1, 0, 1, 1, 1, 0, 0, 5, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    const sz = 36;
    const ox = 18, oy = 12;
    for (let r = 0; r < sample.length; r++) {
      for (let col = 0; col < sample[0].length; col++) {
        const v = sample[r][col];
        ctx.fillStyle = v === 1 ? "#0284c7" : v === 5 ? "#ef4444" : "#f0fdf4";
        ctx.fillRect(ox + col * sz, oy + r * sz, sz - 2, sz - 2);
        if (v === 2) {
          ctx.font = "18px sans-serif";
          ctx.fillText("⭐", ox + col * sz + 8, oy + r * sz + 24);
        }
      }
    }
    ctx.font = "22px sans-serif";
    ctx.fillText("🦊", ox + sz + 6, oy + sz + 25);
  }

  /* Chế độ 5: Lập trình đường đi */
  const CMD_LABELS = { forward: "⬆ TIẾN", back: "⬇ LÙI", left: "↺ QUAY TRÁI", right: "↻ QUAY PHẢI" };

  function renderCmdQueue() {
    const lvl = getLevel();
    document.getElementById("cmd-limit-info").textContent = `Số lệnh: ${cmdQueue.length} / ${lvl.maxCmds}`;
    document.getElementById("cmd-queue").innerHTML = cmdQueue.map((c, idx) => `
      <span class="cmd-chip">${idx + 1}. ${CMD_LABELS[c]} <button type="button" data-rm="${idx}">×</button></span>
    `).join("");

    document.querySelectorAll("#cmd-queue button[data-rm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cmdQueue.splice(Number(btn.dataset.rm), 1);
        renderCmdQueue();
      });
    });
  }

  function execOneProgramCmd() {
    if (progStepIdx >= cmdQueue.length || isWon) {
      if (progTimer) { clearInterval(progTimer); progTimer = null; }
      if (!isWon) setFeedback("Đã chạy hết chuỗi lệnh nhưng chưa tới FINISH. Hãy chỉnh lại lệnh nhé!");
      return false;
    }
    const cmd = cmdQueue[progStepIdx];
    progStepIdx += 1;

    const deltas = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    if (cmd === "left") {
      dirIdx = (dirIdx + 3) % 4;
      setFeedback(`Lệnh ${progStepIdx}: QUAY TRÁI`);
      drawMaze();
      return true;
    }
    if (cmd === "right") {
      dirIdx = (dirIdx + 1) % 4;
      setFeedback(`Lệnh ${progStepIdx}: QUAY PHẢI`);
      drawMaze();
      return true;
    }
    const [dr, dc] = deltas[dirIdx];
    const mult = cmd === "back" ? -1 : 1;
    const ok = attemptStep(dr * mult, dc * mult);
    if (!ok) {
      if (progTimer) { clearInterval(progTimer); progTimer = null; }
      setFeedback(`Dừng chương trình tại lệnh ${progStepIdx} (${CMD_LABELS[cmd]}): gặp tường hoặc vật cản!`);
      return false;
    }
    return true;
  }

  /* Pháo hoa đơn giản khi chiến thắng */
  function launchFireworks() {
    const fc = document.getElementById("fireworks-canvas");
    const ctx = fc.getContext("2d");
    fc.width = window.innerWidth;
    fc.height = window.innerHeight;
    const colors = ["#f59e0b", "#0ea5e9", "#22c55e", "#ec4899", "#8b5cf6"];
    const parts = Array.from({ length: 65 }, () => ({
      x: fc.width * (0.25 + Math.random() * 0.5),
      y: fc.height * (0.2 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 45,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, fc.width, fc.height);
      parts.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 1;
        if (p.life > 0) {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      if (frame < 55) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, fc.width, fc.height);
    };
    tick();
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    document.getElementById("nav-home").classList.toggle("active", id === "screen-home");
    document.getElementById("nav-game").classList.toggle("active", id === "screen-game");
    document.getElementById("nav-guide").classList.toggle("active", id === "screen-guide");
    if (id === "screen-home") {
      stopAllTimers();
      renderHome();
    }
  }

  function renderHome() {
    document.getElementById("modes-grid").innerHTML = MODES.map((m) => `
      <div class="mode-tile ${data.modeId === m.id ? "active" : ""}" data-mid="${m.id}">
        <strong>${m.name}</strong>
        <p>${m.desc}</p>
      </div>
    `).join("");

    document.querySelectorAll(".mode-tile").forEach((el) => {
      el.addEventListener("click", () => {
        data.modeId = el.dataset.mid;
        saveProgress();
        renderHome();
      });
    });

    document.getElementById("opt-memory-wrap").hidden = data.modeId !== "memory";
    document.getElementById("opt-speed-wrap").hidden = data.modeId !== "speed";
    document.getElementById("sel-memory-sec").value = String(data.memorySec);
    document.getElementById("chk-memory-easy").checked = !!data.memoryEasy;
    document.getElementById("sel-speed-sec").value = String(data.speedSec);

    document.getElementById("stat-completed").textContent = `${data.completedLevels.length} / ${LEVELS.length}`;
    document.getElementById("stat-stars").textContent = `⭐ ${totalStars(data)}`;
    document.getElementById("stat-highscore").textContent = String(data.highScore);
    document.getElementById("stat-xp").textContent = `${data.totalScore} đ • ${data.xp} XP`;

    document.getElementById("home-badges-list").innerHTML = BADGES.map((b) => {
      const ok = b.check(data);
      return `<span class="badge-pill ${ok ? "unlocked" : ""}">${ok ? "🏅" : "🔒"} ${b.name}</span>`;
    }).join("");

    drawHomePreview();
  }

  function renderJourneyBar() {
    document.getElementById("journey-bar").innerHTML = LEVELS.map((l) => {
      const locked = data.modeId === "journey" && l.id > data.unlockedLevel;
      const done = data.completedLevels.includes(l.id);
      const act = l.id === data.currentLevelId;
      return `<button type="button" class="lvl-btn ${act ? "active" : ""} ${done ? "done" : ""} ${locked ? "locked" : ""}" data-lid="${l.id}" ${locked ? "disabled" : ""}>
        ${locked ? "🔒" : done ? "✅" : ""} M${l.id} (${l.size}×${l.size})
      </button>`;
    }).join("");

    document.querySelectorAll(".lvl-btn:not([disabled])").forEach((b) => {
      b.addEventListener("click", () => {
        data.currentLevelId = Number(b.dataset.lid);
        saveProgress();
        initLevel();
      });
    });
  }

  function bindEvents() {
    document.getElementById("brand-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-guide").addEventListener("click", () => switchScreen("screen-guide"));
    document.getElementById("btn-open-guide").addEventListener("click", () => switchScreen("screen-guide"));
    document.getElementById("btn-choose-mode").addEventListener("click", () => {
      document.getElementById("section-modes").scrollIntoView({ behavior: "smooth" });
    });

    const enterGame = () => {
      switchScreen("screen-game");
      initLevel();
    };
    document.getElementById("nav-game").addEventListener("click", enterGame);
    document.getElementById("btn-start-game").addEventListener("click", enterGame);
    document.getElementById("btn-guide-start").addEventListener("click", enterGame);
    document.getElementById("btn-back-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("btn-res-home").addEventListener("click", () => switchScreen("screen-home"));

    document.getElementById("btn-sound-toggle").addEventListener("click", (e) => {
      data.soundOn = !data.soundOn;
      e.target.textContent = `🔊 Âm thanh: ${data.soundOn ? "BẬT" : "TẮT"}`;
      saveProgress();
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      data = createDefaultData();
      stopAllTimers();
      renderHome();
      switchScreen("screen-home");
      toast("Đã đặt lại toàn bộ tiến trình");
    });

    document.getElementById("sel-memory-sec").addEventListener("change", (e) => {
      data.memorySec = Number(e.target.value) || 5; saveProgress();
    });
    document.getElementById("chk-memory-easy").addEventListener("change", (e) => {
      data.memoryEasy = !!e.target.checked; saveProgress();
    });
    document.getElementById("sel-speed-sec").addEventListener("change", (e) => {
      data.speedSec = Number(e.target.value) || 60; saveProgress();
    });

    /* Điều khiển hướng */
    const dirMap = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
    document.querySelectorAll(".dpad-key").forEach((b) => {
      b.addEventListener("click", () => {
        const [dr, dc] = dirMap[b.dataset.dir];
        attemptStep(dr, dc);
      });
    });

    window.addEventListener("keydown", (e) => {
      if (!document.getElementById("screen-game").classList.contains("active")) return;
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") { e.preventDefault(); attemptStep(-1, 0); }
      else if (k === "arrowdown" || k === "s") { e.preventDefault(); attemptStep(1, 0); }
      else if (k === "arrowleft" || k === "a") { e.preventDefault(); attemptStep(0, -1); }
      else if (k === "arrowright" || k === "d") { e.preventDefault(); attemptStep(0, 1); }
    });

    /* Vuốt trên màn hình cảm ứng */
    let touchStartX = 0, touchStartY = 0;
    const stage = document.getElementById("maze-stage");
    stage.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      touchStartX = t.clientX; touchStartY = t.clientY;
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) attemptStep(0, dx > 0 ? 1 : -1);
      else attemptStep(dy > 0 ? 1 : -1, 0);
    }, { passive: true });

    /* Gợi ý BFS */
    document.getElementById("btn-hint").addEventListener("click", () => {
      if (hintsLeft <= 0) {
        toast("Đã hết lượt gợi ý cho màn này!");
        return;
      }
      const route = findBfsRoute(playerPos.r, playerPos.c);
      if (!route.length) {
        setFeedback("Không tìm thấy đường đi trực tiếp. Hãy kiểm tra chìa khóa hoặc công tắc!");
        return;
      }
      hintsLeft -= 1;
      hintsUsed += 1;
      hintPath = route.slice(0, 3);
      playSfx("hint");
      updateHud();
      drawMaze();
      setFeedback(`Gợi ý ${hintPath.length} bước tiếp theo đã được đánh dấu vàng!`);
    });

    /* Chơi lại, Tạm dừng, Màn tiếp theo */
    document.getElementById("btn-restart-level").addEventListener("click", initLevel);
    document.getElementById("btn-res-replay").addEventListener("click", initLevel);

    document.getElementById("btn-pause-game").addEventListener("click", () => {
      if (isWon) return;
      isPaused = true;
      document.getElementById("pause-modal").hidden = false;
    });
    document.getElementById("btn-resume-game").addEventListener("click", () => {
      isPaused = false;
      document.getElementById("pause-modal").hidden = true;
    });

    document.getElementById("btn-res-next").addEventListener("click", () => {
      data.currentLevelId = Math.min(LEVELS.length, data.currentLevelId + 1);
      saveProgress();
      initLevel();
    });

    /* Lập trình đường đi */
    document.querySelectorAll(".cmd-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const lvl = getLevel();
        if (cmdQueue.length >= lvl.maxCmds) {
          toast(`Tối đa ${lvl.maxCmds} lệnh cho màn này!`);
          return;
        }
        cmdQueue.push(b.dataset.cmd);
        renderCmdQueue();
      });
    });

    document.getElementById("btn-prog-clear").addEventListener("click", () => {
      cmdQueue = [];
      renderCmdQueue();
    });

    document.getElementById("btn-prog-reset").addEventListener("click", initLevel);

    document.getElementById("btn-prog-step").addEventListener("click", () => {
      if (!cmdQueue.length) { toast("Hãy thêm lệnh trước!"); return; }
      execOneProgramCmd();
    });

    document.getElementById("btn-prog-run").addEventListener("click", () => {
      if (!cmdQueue.length) { toast("Hãy thêm lệnh trước!"); return; }
      if (progTimer) clearInterval(progTimer);
      progPaused = false;
      progTimer = setInterval(() => {
        if (progPaused || isPaused) return;
        execOneProgramCmd();
      }, 320);
    });

    document.getElementById("btn-prog-pause").addEventListener("click", () => {
      progPaused = !progPaused;
      toast(progPaused ? "Đã tạm dừng chạy lệnh" : "Tiếp tục chạy lệnh");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadProgress();
    bindEvents();
    renderHome();
  });
})();