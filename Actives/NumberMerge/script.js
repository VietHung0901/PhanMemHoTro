(() => {
  const SIZE = 5;
  const BEST_KEY = "number_merge_best_score_v1";
  const SEEN_GUIDE_KEY = "number_merge_seen_guide_v1";

  const TILE_COLORS = {
    2: "#38bdf8",
    4: "#22c55e",
    8: "#f59e0b",
    16: "#f97316",
    32: "#ec4899",
    64: "#8b5cf6",
    128: "#6366f1",
    256: "#14b8a6",
    512: "#e11d48",
    1024: "#ca8a04",
    2048: "#7c3aed"
  };

  let board = [];
  let selected = []; // mảng các tọa độ { r, c } theo thứ tự chọn
  let hinted = [];   // mảng tọa độ gợi ý { r, c }
  let mergedTarget = null; // { r, c, isBig } để chạy hiệu ứng xuất hiện

  let score = 0;
  let bestScore = 0;
  let combo = 0;
  let isPaused = false;
  let isGameOver = false;
  let soundOn = true;
  let undoStack = [];

  function loadBest() {
    try {
      bestScore = Number(localStorage.getItem(BEST_KEY) || 0) || 0;
    } catch (_) {
      bestScore = 0;
    }
  }

  function saveBest() {
    try {
      localStorage.setItem(BEST_KEY, String(bestScore));
    } catch (_) {}
  }

  function showToast(msg) {
    const box = document.getElementById("toast-box");
    box.innerHTML = `<div class="toast-msg">${msg}</div>`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { box.innerHTML = ""; }, 1800);
  }

  function playTone(type) {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const map = { select: 520, merge: 780, combo: 980, invalid: 210 };
      osc.type = type === "invalid" ? "triangle" : "sine";
      osc.frequency.value = map[type] || 600;
      g.gain.value = 0.05;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (type === "merge" ? 0.14 : 0.07));
    } catch (_) {}
  }

  function getTileColor(val) {
    if (TILE_COLORS[val]) return TILE_COLORS[val];
    const hue = (Math.log2(Math.max(2, val)) * 47) % 360;
    return `hsl(${hue}, 82%, 52%)`;
  }

  function randomSpawnValue() {
    const maxVal = getMaxTile();
    const r = Math.random();
    if (maxVal >= 32 && r < 0.15) return 8;
    if (maxVal >= 16 && r < 0.35) return 4;
    if (r < 0.25) return 4;
    return 2;
  }

  function getMaxTile() {
    let m = 2;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c] > m) m = board[r][c];
      }
    }
    return m;
  }

  function cloneBoard() {
    return board.map((row) => [...row]);
  }

  function pushUndoSnapshot() {
    undoStack.push({
      board: cloneBoard(),
      score,
      combo
    });
    if (undoStack.length > 20) undoStack.shift();
  }

  function createFreshBoard() {
    board = Array.from({ length: SIZE }, () =>
      Array.from({ length: SIZE }, () => (Math.random() < 0.72 ? 2 : 4))
    );
    /* Bảo đảm ván mới luôn có ít nhất 1 cặp số liền kề để ghép ngay */
    if (!findAnyValidGroup()) {
      board[0][0] = 2;
      board[0][1] = 2;
    }
    selected = [];
    hinted = [];
    mergedTarget = null;
    score = 0;
    combo = 0;
    isPaused = false;
    isGameOver = false;
    undoStack = [];
    document.getElementById("gameover-modal").hidden = true;
    document.getElementById("pause-modal").hidden = true;
    document.getElementById("combo-banner").hidden = true;
    updateStatus("Chọn từ 2 ô cùng số nằm cạnh nhau rồi ghép!");
    renderAll();
  }

  function updateStatus(txt) {
    document.getElementById("status-bar").textContent = txt;
  }

  function isAdjacent(a, b) {
    return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
  }

  /* Kiểm tra một ô (r, c) có thể thêm vào nhóm đang chọn hay không */
  function canSelectCell(r, c) {
    if (isPaused || isGameOver) return false;
    const val = board[r][c];
    if (!val) return false;

    const alreadyIdx = selected.findIndex((p) => p.r === r && p.c === c);
    if (alreadyIdx !== -1) {
      /* Cho phép bỏ chọn từ ô đó trở đi nếu không phải ô đầu tiên */
      return alreadyIdx > 0;
    }

    if (selected.length === 0) return true;
    const first = selected[0];
    if (board[first.r][first.c] !== val) return false;

    /* Phải nằm liền kề (ngang hoặc dọc) với ít nhất một ô đã chọn trong nhóm */
    return selected.some((p) => isAdjacent(p, { r, c }));
  }

  function handleCellClick(r, c) {
    if (isPaused || isGameOver) return;
    hinted = [];

    const existingIdx = selected.findIndex((p) => p.r === r && p.c === c);
    if (existingIdx !== -1) {
      /* Nếu nhấn lại ô cuối cùng khi đã chọn >= 2 ô: ghép ngay cho tiện thao tác */
      if (existingIdx === selected.length - 1 && selected.length >= 2) {
        performMerge(r, c);
        return;
      }
      /* Nếu nhấn lại ô đầu tiên khi đã chọn >= 2 ô: ghép vào ô đầu */
      if (existingIdx === 0 && selected.length >= 2) {
        performMerge(r, c);
        return;
      }
      selected = selected.slice(0, existingIdx);
      playTone("select");
      renderAll();
      return;
    }

    if (!canSelectCell(r, c)) {
      playTone("invalid");
      showToast("Chỉ chọn các ô cùng số nằm cạnh nhau!");
      return;
    }

    selected.push({ r, c });
    playTone("select");

    if (selected.length >= 2) {
      const unitVal = board[selected[0].r][selected[0].c];
      const totalVal = unitVal * selected.length;
      updateStatus(`Đã chọn ${selected.length} ô (${unitVal}) → Ghép thành ${totalVal}! Nhấn GHÉP SỐ.`);
    } else {
      updateStatus(`Đang chọn số ${board[r][c]}. Hãy chọn thêm ô ${board[r][c]} cạnh bên!`);
    }
    renderAll();
  }

  function performMerge(targetR = null, targetC = null) {
    if (isPaused || isGameOver) return;
    if (selected.length < 2) {
      playTone("invalid");
      showToast("Cần chọn ít nhất 2 ô cùng số cạnh nhau!");
      return;
    }

    pushUndoSnapshot();

    const unitVal = board[selected[0].r][selected[0].c];
    const mergedVal = unitVal * selected.length;
    const dest = (targetR !== null && targetC !== null)
      ? { r: targetR, c: targetC }
      : selected[selected.length - 1];

    /* Xóa các ô đã chọn và đặt giá trị tổng tại ô hợp nhất */
    for (const pos of selected) {
      board[pos.r][pos.c] = 0;
    }
    board[dest.r][dest.c] = mergedVal;

    /* Bổ sung số mới vào các ô trống còn lại (trừ ô vừa hợp nhất) */
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c] === 0 && !(r === dest.r && c === dest.c)) {
          board[r][c] = randomSpawnValue();
        }
      }
    }

    combo += 1;
    const multiplier = Math.min(5, 1 + (combo - 1) * 0.5);
    const gained = Math.round(mergedVal * multiplier);
    score += gained;
    if (score > bestScore) {
      bestScore = score;
      saveBest();
    }

    const isBig = mergedVal >= 64;
    mergedTarget = { r: dest.r, c: dest.c, isBig };
    selected = [];

    const banner = document.getElementById("combo-banner");
    if (combo >= 2) {
      banner.textContent = `🔥 COMBO x${multiplier}! +${gained}`;
      banner.hidden = false;
      playTone("combo");
    } else {
      banner.hidden = true;
      playTone("merge");
    }

    if (isBig) {
      updateStatus(`🌟 Tuyệt vời! Tạo được số lớn ${mergedVal} (+${gained} điểm)!`);
    } else {
      updateStatus(`Ghép thành công ${mergedVal} (+${gained} điểm)!`);
    }

    renderAll();

    if (!findAnyValidGroup()) {
      isGameOver = true;
      document.getElementById("go-summary").textContent =
        `Điểm của bạn: ${score} • Số lớn nhất: ${getMaxTile()} • Kỷ lục: ${bestScore}`;
      document.getElementById("gameover-modal").hidden = false;
    }
  }

  /* Tìm nhóm liên thông >= 2 ô cùng giá trị để gợi ý hoặc kiểm tra hết nước đi */
  function findAnyValidGroup() {
    const visited = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (visited[r][c] || !board[r][c]) continue;
        const val = board[r][c];
        const q = [{ r, c }];
        const group = [];
        visited[r][c] = true;

        while (q.length) {
          const cur = q.shift();
          group.push(cur);
          for (const [dr, dc] of dirs) {
            const nr = cur.r + dr;
            const nc = cur.c + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !visited[nr][nc] && board[nr][nc] === val) {
              visited[nr][nc] = true;
              q.push({ r: nr, c: nc });
            }
          }
        }

        if (group.length >= 2) return group;
      }
    }
    return null;
  }

  function handleHint() {
    if (isPaused || isGameOver) return;
    const grp = findAnyValidGroup();
    if (!grp) {
      updateStatus("Không còn nhóm số nào có thể ghép!");
      return;
    }
    hinted = grp.slice(0, 2);
    selected = [];
    playTone("select");
    updateStatus(`💡 Gợi ý: Hãy ghép các ô số ${board[hinted[0].r][hinted[0].c]} đang nhấp nháy!`);
    renderAll();
  }

  function handleUndo() {
    if (isPaused || !undoStack.length) {
      showToast("Không còn lượt đi để hoàn tác!");
      return;
    }
    const snap = undoStack.pop();
    board = snap.board;
    score = snap.score;
    combo = snap.combo;
    selected = [];
    hinted = [];
    mergedTarget = null;
    isGameOver = false;
    document.getElementById("gameover-modal").hidden = true;
    playTone("select");
    updateStatus("Đã hoàn tác lượt ghép gần nhất.");
    renderAll();
  }

  function renderAll() {
    document.getElementById("val-score").textContent = String(score);
    document.getElementById("val-best").textContent = String(bestScore);
    document.getElementById("val-max-tile").textContent = String(getMaxTile());
    document.getElementById("val-combo").textContent = `x${Math.max(1, 1 + (combo - 1) * 0.5)}`;

    const gridEl = document.getElementById("grid-5x5");
    gridEl.innerHTML = "";

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const val = board[r][c];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tile";
        btn.setAttribute("role", "gridcell");
        btn.textContent = val > 0 ? String(val) : "";
        btn.style.backgroundColor = val > 0 ? getTileColor(val) : "#e2e8f0";

        if (selected.some((p) => p.r === r && p.c === c)) {
          btn.classList.add("selected");
        }
        if (hinted.some((p) => p.r === r && p.c === c)) {
          btn.classList.add("hinted");
        }
        if (mergedTarget && mergedTarget.r === r && mergedTarget.c === c) {
          btn.classList.add("pop-in");
          if (mergedTarget.isBig) btn.classList.add("big-number");
        }

        btn.addEventListener("click", () => handleCellClick(r, c));
        gridEl.appendChild(btn);
      }
    }

    mergedTarget = null;
  }

  function bindEvents() {
    document.getElementById("btn-merge").addEventListener("click", () => performMerge());

    document.getElementById("btn-new-game").addEventListener("click", () => {
      if (score > 0 && !isGameOver) {
        if (!confirm("Bạn có chắc muốn bắt đầu ván chơi mới không?")) return;
      }
      createFreshBoard();
    });

    document.getElementById("btn-undo").addEventListener("click", handleUndo);
    document.getElementById("btn-hint").addEventListener("click", handleHint);

    document.getElementById("btn-pause").addEventListener("click", () => {
      if (isGameOver) return;
      isPaused = true;
      document.getElementById("pause-modal").hidden = false;
    });

    document.getElementById("btn-resume").addEventListener("click", () => {
      isPaused = false;
      document.getElementById("pause-modal").hidden = true;
    });

    document.getElementById("btn-go-restart").addEventListener("click", createFreshBoard);

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      soundOn = !soundOn;
      e.target.textContent = `🔊 Âm thanh: ${soundOn ? "BẬT" : "TẮT"}`;
    });

    const openGuide = () => { document.getElementById("guide-modal").hidden = false; };
    const closeGuide = () => {
      document.getElementById("guide-modal").hidden = true;
      try { localStorage.setItem(SEEN_GUIDE_KEY, "1"); } catch (_) {}
    };

    document.getElementById("btn-guide").addEventListener("click", openGuide);
    document.getElementById("btn-close-guide").addEventListener("click", closeGuide);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !isPaused && !isGameOver && selected.length >= 2) {
        e.preventDefault();
        performMerge();
      } else if (e.key === "Escape") {
        selected = [];
        renderAll();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadBest();
    bindEvents();
    createFreshBoard();

    let seen = false;
    try { seen = localStorage.getItem(SEEN_GUIDE_KEY) === "1"; } catch (_) {}
    if (!seen) {
      document.getElementById("guide-modal").hidden = false;
    }
  });
})();