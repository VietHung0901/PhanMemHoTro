(() => {
  const STORAGE_KEY = "xuong_pixel_art_v1";
  const EMPTY = ".";

  /* 20 mẫu Pixel Art theo 4 chủ đề (mỗi chủ đề 5 mẫu) & 3 cấp độ */
  const TEMPLATES = [
    // 1. Động vật (5 mẫu)
    {
      id: "cat", name: "Mèo con", topic: "Động vật", level: "Dễ",
      palette: { K: "#1e293b", O: "#fb923c", P: "#f472b6", G: "#fde68a" },
      matrix: [
        "K..KK..K",
        ".KKKKKK.",
        ".KO..OK.",
        ".KKKKKK.",
        "..KPPK..",
        ".KKKKKK.",
        ".KGGGGK.",
        "..KKKK.."
      ]
    },
    {
      id: "dog", name: "Chó con", topic: "Động vật", level: "Dễ",
      palette: { K: "#1e293b", B: "#d97706", C: "#fef3c7", R: "#ef4444" },
      matrix: [
        "BB....BB",
        "BBBCCBBB",
        "BCK..KCB",
        ".BCCCCB.",
        "..BCCB..",
        ".BBBBBB.",
        ".BRRRR..",
        "..BBBB.."
      ]
    },
    {
      id: "bunny", name: "Thỏ trắng", topic: "Động vật", level: "Dễ",
      palette: { K: "#1e293b", W: "#ffffff", P: "#f9a8d4", S: "#e2e8f0" },
      matrix: [
        ".KW..WK.",
        ".WP..PW.",
        ".WWWWWW.",
        "WK....KW",
        ".WWWWWW.",
        "..WPPW..",
        ".WWWWWW.",
        "..SSSS.."
      ]
    },
    {
      id: "bear", name: "Gấu nâu", topic: "Động vật", level: "Trung bình",
      palette: { K: "#1e293b", N: "#92400e", L: "#d97706", T: "#fde68a" },
      matrix: [
        "NN....NN",
        "NNNNNNNN",
        "NKN..NKN",
        ".NNNNNN.",
        "..NTTN..",
        ".NNNNNN.",
        ".NLLLLN.",
        "..NNNN.."
      ]
    },
    {
      id: "fish", name: "Cá vàng", topic: "Động vật", level: "Trung bình",
      palette: { K: "#1e293b", Y: "#facc15", O: "#f97316", B: "#38bdf8" },
      matrix: [
        "....YY..",
        "..YYYYY.",
        "YYYKYYYY",
        "OYYYYYYY",
        "YYYKYYYY",
        "..YYYYY.",
        "....YY..",
        "........"
      ]
    },

    // 2. Trái cây (5 mẫu)
    {
      id: "apple", name: "Quả táo", topic: "Trái cây", level: "Dễ",
      palette: { G: "#22c55e", R: "#ef4444", W: "#ffffff", B: "#78350f" },
      matrix: [
        "....GG..",
        "...B....",
        ".RRRRRR.",
        "RRWRRRRR",
        "RRRRRRRR",
        "RRRRRRRR",
        ".RRRRRR.",
        "..RRRR.."
      ]
    },
    {
      id: "strawberry", name: "Dâu tây", topic: "Trái cây", level: "Dễ",
      palette: { G: "#22c55e", R: "#f43f5e", Y: "#fde047" },
      matrix: [
        ".GGGGGG.",
        "..GGGG..",
        ".RRRRRR.",
        "RRYRRRYR",
        "RRRRRRRR",
        ".RRYRRY.",
        "..RRRR..",
        "...RR..."
      ]
    },
    {
      id: "banana", name: "Quả chuối", topic: "Trái cây", level: "Trung bình",
      palette: { B: "#78350f", Y: "#facc15", L: "#fef08a" },
      matrix: [
        ".....BB.",
        "....YY..",
        "...YLY..",
        "..YLY...",
        ".YLY....",
        ".YY.....",
        "BB......",
        "........"
      ]
    },
    {
      id: "watermelon", name: "Dưa hấu", topic: "Trái cây", level: "Trung bình",
      palette: { G: "#15803d", L: "#86efac", R: "#fb7185", K: "#1e293b" },
      matrix: [
        "GGGGGGGG",
        "LLLLLLLL",
        "RRRRRRRR",
        ".RRKRRKR",
        "..RRRR..",
        "...RR...",
        "........",
        "........"
      ]
    },
    {
      id: "orange", name: "Quả cam", topic: "Trái cây", level: "Dễ",
      palette: { G: "#22c55e", O: "#fb923c", Y: "#fed7aa" },
      matrix: [
        "....GG..",
        "...GO...",
        ".OOOOOO.",
        "OOYOOOOO",
        "OOOOOOOO",
        "OOOOOOOO",
        ".OOOOOO.",
        "..OOOO.."
      ]
    },

    // 3. Đồ vật (5 mẫu)
    {
      id: "heart", name: "Trái tim", topic: "Đồ vật", level: "Dễ",
      palette: { R: "#ef4444", P: "#fda4af" },
      matrix: [
        ".RR..RR.",
        "RPRRRRRR",
        "RRRRRRRR",
        "RRRRRRRR",
        ".RRRRRR.",
        "..RRRR..",
        "...RR...",
        "........"
      ]
    },
    {
      id: "star", name: "Ngôi sao", topic: "Đồ vật", level: "Dễ",
      palette: { Y: "#facc15", A: "#f59e0b" },
      matrix: [
        "...YY...",
        "...YY...",
        "YYYYYYYY",
        ".YYYYYY.",
        "..YYYY..",
        ".YY..YY.",
        "YY....YY",
        "........"
      ]
    },
    {
      id: "house", name: "Ngôi nhà", topic: "Đồ vật", level: "Trung bình",
      palette: { R: "#ef4444", W: "#ffffff", B: "#38bdf8", N: "#92400e" },
      matrix: [
        "...RR...",
        "..RRRR..",
        ".RRRRRR.",
        "RRRRRRRR",
        ".WWWWWW.",
        ".WBBWNW.",
        ".WBBWNW.",
        ".WWWWWW."
      ]
    },
    {
      id: "cake", name: "Chiếc bánh", topic: "Đồ vật", level: "Khó",
      palette: { Y: "#facc15", P: "#f472b6", C: "#fbcfe8", B: "#fde68a" },
      matrix: [
        "...YY...",
        "...PP...",
        "..PPPP..",
        ".CCCCCC.",
        "CCCCCCCC",
        ".BBBBBB.",
        ".BBBBBB.",
        "........"
      ]
    },
    {
      id: "computer", name: "Máy tính", topic: "Đồ vật", level: "Khó",
      palette: { S: "#334155", B: "#38bdf8", G: "#94a3b8" },
      matrix: [
        ".SSSSSS.",
        "SBBBBBBS",
        "SBBBBBBS",
        ".SSSSSS.",
        "...GG...",
        "..GGGG..",
        ".GGGGGG.",
        "........"
      ]
    },

    // 4. Thiên nhiên (5 mẫu)
    {
      id: "flower", name: "Bông hoa", topic: "Thiên nhiên", level: "Dễ",
      palette: { P: "#f472b6", Y: "#facc15", G: "#22c55e" },
      matrix: [
        "..PPPP..",
        ".PPYYPP.",
        "..PPPP..",
        "...GG...",
        ".GGGGGG.",
        "...GG...",
        "...GG...",
        "........"
      ]
    },
    {
      id: "tree", name: "Cây xanh", topic: "Thiên nhiên", level: "Trung bình",
      palette: { G: "#16a34a", L: "#4ade80", N: "#78350f" },
      matrix: [
        "...GG...",
        "..GGGG..",
        ".GLGGGL.",
        "GGGGGGGG",
        ".GGGGGG.",
        "...NN...",
        "...NN...",
        "..NNNN.."
      ]
    },
    {
      id: "sun", name: "Mặt trời", topic: "Thiên nhiên", level: "Dễ",
      palette: { Y: "#facc15", O: "#f97316" },
      matrix: [
        "Y..YY..Y",
        ".YYYYYY.",
        "..YYYY..",
        "YYOYYOYY",
        "..YYYY..",
        ".YYYYYY.",
        "Y..YY..Y",
        "........"
      ]
    },
    {
      id: "rainbow", name: "Cầu vồng", topic: "Thiên nhiên", level: "Khó",
      palette: { R: "#ef4444", Y: "#facc15", G: "#22c55e", B: "#3b82f6" },
      matrix: [
        "..RRRR..",
        ".RYYYYR.",
        "RYGGGGYR",
        "RYGBBGYR",
        "RGB..BGR",
        "RB....BR",
        "........",
        "........"
      ]
    },
    {
      id: "cloud", name: "Đám mây", topic: "Thiên nhiên", level: "Khó",
      palette: { B: "#bae6fd", W: "#ffffff", S: "#94a3b8" },
      matrix: [
        "...WW...",
        "..WWWW..",
        ".WWWWWW.",
        "WWWWWWWW",
        "SSSSSSSS",
        "........",
        "........",
        "........"
      ]
    }
  ];

  const PRAISE_LIST = ["Tuyệt vời!", "Bạn sắp hoàn thành rồi!", "Một tác phẩm tuyệt đẹp!", "Cố lên nào họa sĩ nhí!"];

  function createDefaultSave() {
    return {
      score: 0,
      mode: "guided",
      memorySec: 10,
      topicFilter: "all",
      diffFilter: "all",
      currentTplId: TEMPLATES[0].id,
      unlockedIds: [TEMPLATES[0].id, TEMPLATES[1].id, TEMPLATES[5].id, TEMPLATES[10].id, TEMPLATES[15].id],
      completedIds: [],
      savedWorks: [],
      soundOn: true
    };
  }

  let save = createDefaultSave();
  let gridSize = 8;
  let answerMatrix = [];
  let userMatrix = [];
  let paletteList = [];
  let selectedColor = "#ef4444";
  let activeTool = "brush";
  let isDrawing = false;
  let refZoomed = false;
  let refGridOn = true;
  let refHidden = false;
  let undoStack = [];
  let redoStack = [];
  let hintsUsed = 0;
  let memTimer = null;

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  function playSfx(kind = "paint") {
    if (!save.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = kind === "win" ? 920 : 620;
      g.gain.value = 0.04;
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + (kind === "win" ? 0.22 : 0.05));
    } catch (_) {}
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  function restore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) save = { ...createDefaultSave(), ...JSON.parse(raw) };
    } catch (_) {
      save = createDefaultSave();
    }
  }

  function getCurrentTemplate() {
    return TEMPLATES.find((t) => t.id === save.currentTplId) || TEMPLATES[0];
  }

  function createEmptyMatrix(n) {
    return Array.from({ length: n }, () => Array(n).fill(EMPTY));
  }

  function cloneMatrix(m) {
    return m.map((row) => [...row]);
  }

  function resizeMatrix(src, newSize) {
    const out = createEmptyMatrix(newSize);
    for (let r = 0; r < Math.min(src.length, newSize); r++) {
      for (let c = 0; c < Math.min(src[0].length, newSize); c++) {
        out[r][c] = src[r][c];
      }
    }
    return out;
  }

  function pushUndo() {
    undoStack.push(cloneMatrix(userMatrix));
    if (undoStack.length > 30) undoStack.shift();
    redoStack = [];
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    const map = {
      "screen-home": "nav-home",
      "screen-play": "nav-play",
      "screen-gallery": "nav-gallery",
      "screen-guide": "nav-guide"
    };
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    if (map[id]) document.getElementById(map[id]).classList.add("active");

    if (id === "screen-home") renderHome();
    if (id === "screen-gallery") renderGallery();
  }

  function updateHeader() {
    const modeNames = {
      guided: "Tô màu theo mẫu",
      memory: "Thử thách ghi nhớ",
      creative: "Pixel Art sáng tạo",
      levels: "Thử thách theo cấp độ",
      gallery: "Bộ sưu tập"
    };
    const tpl = getCurrentTemplate();
    document.getElementById("hdr-mode").textContent = `Chế độ: ${modeNames[save.mode] || "Tô màu theo mẫu"}`;
    document.getElementById("hdr-level").textContent = save.mode === "creative" ? `Lưới: ${gridSize}×${gridSize}` : `Cấp: ${tpl.level}`;
    document.getElementById("hdr-score").textContent = `⭐ Điểm: ${save.score}`;
  }

  /* Vẽ ma trận lên bất kỳ Canvas nào */
  function renderMatrixToCanvas(canvas, mat, showGrid = false, cellScale = null) {
    const ctx = canvas.getContext("2d");
    const n = mat.length;
    const sizePx = cellScale ? cellScale * n : canvas.width;
    if (cellScale && canvas.width !== sizePx) {
      canvas.width = sizePx;
      canvas.height = sizePx;
    }
    const cell = canvas.width / n;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const val = mat[r][c];
        if (val && val !== EMPTY) {
          ctx.fillStyle = val;
          ctx.fillRect(c * cell, r * cell, Math.ceil(cell), Math.ceil(cell));
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#ffffff" : "#f8fafc";
          ctx.fillRect(c * cell, r * cell, Math.ceil(cell), Math.ceil(cell));
        }
        if (showGrid) {
          ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
          ctx.lineWidth = 1;
          ctx.strokeRect(c * cell + 0.5, r * cell + 0.5, cell - 1, cell - 1);
        }
      }
    }
  }

  /* Chuyển đổi mẫu tranh thành ma trận màu đáp án (không sửa đổi dữ liệu gốc) */
  function buildAnswerMatrixFromTemplate(tpl) {
    const n = tpl.matrix.length;
    return tpl.matrix.map((rowStr) =>
      rowStr.split("").map((ch) => (ch === EMPTY || !tpl.palette[ch] ? EMPTY : tpl.palette[ch]))
    );
  }

  function loadTemplateIntoPlay(tplId) {
    if (memTimer) { clearInterval(memTimer); memTimer = null; }
    save.currentTplId = tplId;
    const tpl = getCurrentTemplate();
    gridSize = tpl.matrix.length;
    answerMatrix = buildAnswerMatrixFromTemplate(tpl);
    userMatrix = createEmptyMatrix(gridSize);
    undoStack = [cloneMatrix(userMatrix)];
    redoStack = [];
    hintsUsed = 0;
    refHidden = false;
    document.getElementById("result-panel").hidden = true;

    paletteList = Object.values(tpl.palette);
    selectedColor = paletteList[0] || "#ef4444";

    const isCreative = save.mode === "creative";
    document.getElementById("ref-panel").hidden = isCreative;
    document.getElementById("creative-tools-box").hidden = !isCreative;
    document.getElementById("creative-color-row").hidden = !isCreative;
    document.getElementById("btn-peek-memory").hidden = save.mode !== "memory";

    if (isCreative) {
      gridSize = Number(document.getElementById("sel-grid-size").value) || 16;
      userMatrix = createEmptyMatrix(gridSize);
      undoStack = [cloneMatrix(userMatrix)];
      selectedColor = document.getElementById("inp-custom-color").value;
    }

    document.getElementById("ref-title").textContent = `${tpl.name} (${tpl.topic})`;
    document.getElementById("board-size-badge").textContent = `${gridSize}×${gridSize}`;

    if (save.mode === "memory") {
      let left = Number(save.memorySec) || 10;
      refHidden = false;
      const veil = document.getElementById("memory-veil");
      veil.hidden = false;
      veil.textContent = `Ghi nhớ trong ${left}s...`;
      memTimer = setInterval(() => {
        left -= 1;
        if (left > 0) {
          veil.textContent = `Ghi nhớ trong ${left}s...`;
        } else {
          clearInterval(memTimer);
          memTimer = null;
          veil.hidden = true;
          refHidden = true;
          renderRefCanvas();
          toast("Đã ẩn hình mẫu! Hãy tô lại theo trí nhớ nhé.");
        }
      }, 1000);
    } else {
      document.getElementById("memory-veil").hidden = true;
    }

    renderPalette();
    renderRefCanvas();
    renderDrawCanvas();
    updateAccuracyHud();
    updateHeader();
    persist();
  }

  function renderRefCanvas() {
    const rc = document.getElementById("ref-canvas");
    const dim = refZoomed ? 300 : 220;
    rc.width = dim;
    rc.height = dim;
    if (refHidden) {
      const ctx = rc.getContext("2d");
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, 0, dim, dim);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Hình mẫu đang ẩn", dim / 2, dim / 2);
      return;
    }
    renderMatrixToCanvas(rc, answerMatrix, refGridOn);
  }

  function renderDrawCanvas() {
    const dc = document.getElementById("draw-canvas");
    dc.width = 384;
    dc.height = 384;
    renderMatrixToCanvas(dc, userMatrix, true);
  }

  function renderPalette() {
    const box = document.getElementById("swatches-grid");
    const colors = save.mode === "creative"
      ? [selectedColor, "#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#8b5cf6", "#ec4899"]
      : paletteList;

    box.innerHTML = colors.map((hex) => `
      <button type="button" class="swatch-btn ${hex.toLowerCase() === selectedColor.toLowerCase() ? "active" : ""}"
        style="background:${hex};" title="Màu ${hex}" data-hex="${hex}"></button>
    `).join("");

    box.querySelectorAll(".swatch-btn").forEach((b) => {
      b.addEventListener("click", () => {
        selectedColor = b.dataset.hex;
        activeTool = "brush";
        document.querySelectorAll(".tool-btn[data-tool]").forEach((t) => t.classList.toggle("active", t.dataset.tool === "brush"));
        renderPalette();
      });
    });
  }

  function updateAccuracyHud() {
    if (save.mode === "creative") {
      document.getElementById("lbl-correct-count").textContent = "Tự do sáng tạo";
      document.getElementById("lbl-percent").textContent = `${gridSize}×${gridSize}`;
      document.getElementById("progress-fill").style.width = "100%";
      document.getElementById("lbl-praise").textContent = "Sáng tạo thoải mái!";
      return;
    }

    let total = 0;
    let matched = 0;
    for (let r = 0; r < answerMatrix.length; r++) {
      for (let c = 0; c < answerMatrix[0].length; c++) {
        const target = answerMatrix[r][c];
        if (target && target !== EMPTY) {
          total += 1;
          if ((userMatrix[r]?.[c] || "").toLowerCase() === target.toLowerCase()) matched += 1;
        }
      }
    }
    const pct = total ? Math.round((matched / total) * 100) : 0;
    document.getElementById("lbl-correct-count").textContent = `${matched} / ${total}`;
    document.getElementById("lbl-percent").textContent = `${pct}%`;
    document.getElementById("progress-fill").style.width = `${pct}%`;
    document.getElementById("lbl-praise").textContent = pct >= 80 ? "Bạn sắp hoàn thành rồi!" : PRAISE_LIST[matched % PRAISE_LIST.length];
  }

  function floodFill(sr, sc, fillVal) {
    const targetVal = userMatrix[sr][sc];
    if (targetVal === fillVal) return;
    const q = [[sr, sc]];
    const seen = new Set([`${sr},${sc}`]);
    while (q.length) {
      const [r, c] = q.shift();
      userMatrix[r][c] = fillVal;
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize) {
          const k = `${nr},${nc}`;
          if (!seen.has(k) && userMatrix[nr][nc] === targetVal) {
            seen.add(k);
            q.push([nr, nc]);
          }
        }
      }
    }
  }

  function paintAtClientPos(clientX, clientY, isInitialClick = false) {
    const dc = document.getElementById("draw-canvas");
    const rect = dc.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((clientX - rect.left) / rect.width) * dc.width;
    const y = ((clientY - rect.top) / rect.height) * dc.height;
    const cell = dc.width / gridSize;
    const c = Math.floor(x / cell);
    const r = Math.floor(y / cell);
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return;

    if (save.mode === "creative" && activeTool === "fill") {
      if (!isInitialClick) return;
      pushUndo();
      floodFill(r, c, selectedColor);
      playSfx("paint");
      renderDrawCanvas();
      return;
    }

    const nextVal = (save.mode === "creative" && activeTool === "eraser") ? EMPTY : selectedColor;
    if (userMatrix[r][c] === nextVal) return;
    userMatrix[r][c] = nextVal;
    playSfx("paint");
    renderDrawCanvas();
    updateAccuracyHud();
  }

  function checkResult() {
    if (save.mode === "creative") {
      toast("Trong chế độ Sáng tạo, bạn có thể Lưu tác phẩm hoặc Tải PNG nhé!");
      return;
    }

    let totalTarget = 0;
    let correctCells = 0;
    let wrongCells = 0;

    for (let r = 0; r < answerMatrix.length; r++) {
      for (let c = 0; c < answerMatrix[0].length; c++) {
        const ans = answerMatrix[r][c];
        const usr = userMatrix[r]?.[c] || EMPTY;
        if (ans && ans !== EMPTY) {
          totalTarget += 1;
          if (usr.toLowerCase() === ans.toLowerCase()) correctCells += 1;
          else if (usr !== EMPTY) wrongCells += 1;
        } else if (usr !== EMPTY) {
          wrongCells += 1;
        }
      }
    }

    const accuracyPct = totalTarget ? Math.round((correctCells / totalTarget) * 100) : 0;
    let earned = Math.round(correctCells * 2);
    if (accuracyPct === 100) earned += 20;
    if (hintsUsed === 0 && accuracyPct >= 80) earned += 10;
    if (save.mode === "memory" && accuracyPct >= 80) earned += 20;

    const tpl = getCurrentTemplate();
    if (accuracyPct >= 80) {
      playSfx("win");
      save.score += earned;
      if (!save.completedIds.includes(tpl.id)) save.completedIds.push(tpl.id);
      const idx = TEMPLATES.findIndex((x) => x.id === tpl.id);
      const nextTpl = TEMPLATES[idx + 1];
      if (nextTpl && !save.unlockedIds.includes(nextTpl.id)) {
        save.unlockedIds.push(nextTpl.id);
      }
      persist();
    }

    const resPanel = document.getElementById("result-panel");
    resPanel.hidden = false;
    renderMatrixToCanvas(document.getElementById("res-ref-canvas"), answerMatrix, false);
    renderMatrixToCanvas(document.getElementById("res-user-canvas"), userMatrix, false);
    document.getElementById("res-stats").innerHTML = `
      <p><strong>${accuracyPct >= 80 ? "🎉 Một tác phẩm tuyệt đẹp!" : "💪 Cố lên nào! Hãy tô thêm cho khớp mẫu nhé."}</strong></p>
      <p>Số ô đúng: <strong>${correctCells} / ${totalTarget}</strong></p>
      <p>Số ô sai / tô dư: <strong>${wrongCells}</strong></p>
      <p>Độ chính xác: <strong>${accuracyPct}%</strong></p>
      <p>Điểm nhận được: <strong>+${accuracyPct >= 80 ? earned : 0}</strong> (Tổng: ${save.score})</p>
    `;
    updateHeader();
  }

  function renderHome() {
    updateHeader();
    document.getElementById("home-score").textContent = String(save.score);
    document.getElementById("home-unlocked").textContent = `${save.unlockedIds.length} / ${TEMPLATES.length}`;
    document.getElementById("home-saved").textContent = String(save.savedWorks.length);
    document.getElementById("memory-opts").hidden = save.mode !== "memory";

    const filtered = TEMPLATES.filter((t) => {
      const okTopic = save.topicFilter === "all" || t.topic === save.topicFilter;
      const okDiff = save.diffFilter === "all" || t.level === save.diffFilter;
      return okTopic && okDiff;
    });

    const grid = document.getElementById("templates-grid");
    grid.innerHTML = filtered.map((t) => {
      const locked = save.mode === "levels" && !save.unlockedIds.includes(t.id);
      return `
        <div class="tpl-card ${locked ? "locked" : ""}" data-tid="${t.id}">
          <canvas class="tpl-thumb" width="72" height="72" id="thumb-${t.id}"></canvas>
          <span class="tpl-name">${locked ? "🔒 " : ""}${t.name}</span>
          <span class="tpl-meta">${t.topic} • ${t.level}</span>
        </div>
      `;
    }).join("");

    filtered.forEach((t) => {
      const c = document.getElementById(`thumb-${t.id}`);
      if (c) renderMatrixToCanvas(c, buildAnswerMatrixFromTemplate(t), false);
    });

    grid.querySelectorAll(".tpl-card").forEach((card) => {
      card.addEventListener("click", () => {
        const tid = card.dataset.tid;
        if (save.mode === "levels" && !save.unlockedIds.includes(tid)) {
          toast("Hãy hoàn thành tranh trước đó để mở khóa nhé!");
          return;
        }
        switchScreen("screen-play");
        loadTemplateIntoPlay(tid);
      });
    });
  }

  function renderGallery() {
    document.getElementById("gallery-summary").textContent =
      `Đã mở khóa: ${save.unlockedIds.length} / ${TEMPLATES.length} tranh • Đã lưu: ${save.savedWorks.length} tác phẩm`;

    const grid = document.getElementById("gallery-grid");
    if (!save.savedWorks.length) {
      grid.innerHTML = `<p class="hero-desc">Chưa có tác phẩm nào được lưu. Hãy vẽ và bấm "Lưu tác phẩm" nhé!</p>`;
      return;
    }

    grid.innerHTML = save.savedWorks.map((w, idx) => `
      <div class="gal-card">
        <canvas width="112" height="112" id="gal-c-${idx}"></canvas>
        <h4>${w.name}</h4>
        <div style="display:flex;gap:6px;justify-content:center;">
          <button type="button" class="mini-btn" data-open-w="${idx}">Xem lại</button>
          <button type="button" class="mini-btn warn" data-del-w="${idx}">Xóa</button>
        </div>
      </div>
    `).join("");

    save.savedWorks.forEach((w, idx) => {
      const c = document.getElementById(`gal-c-${idx}`);
      if (c) renderMatrixToCanvas(c, w.matrix, false);
    });

    grid.querySelectorAll("[data-open-w]").forEach((b) => {
      b.addEventListener("click", () => {
        const w = save.savedWorks[Number(b.dataset.openW)];
        if (!w) return;
        save.mode = "creative";
        gridSize = w.matrix.length;
        userMatrix = cloneMatrix(w.matrix);
        answerMatrix = cloneMatrix(w.matrix);
        undoStack = [cloneMatrix(userMatrix)];
        redoStack = [];
        switchScreen("screen-play");
        document.getElementById("ref-panel").hidden = true;
        document.getElementById("creative-tools-box").hidden = false;
        document.getElementById("creative-color-row").hidden = false;
        document.getElementById("sel-grid-size").value = String(gridSize);
        document.getElementById("inp-work-name").value = w.name;
        renderDrawCanvas();
        updateAccuracyHud();
        updateHeader();
      });
    });

    grid.querySelectorAll("[data-del-w]").forEach((b) => {
      b.addEventListener("click", () => {
        if (!confirm("Bạn có chắc muốn xóa tác phẩm này không?")) return;
        save.savedWorks.splice(Number(b.dataset.delW), 1);
        persist();
        renderGallery();
      });
    });
  }

  function bindEvents() {
    document.getElementById("brand-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-play").addEventListener("click", () => {
      switchScreen("screen-play");
      loadTemplateIntoPlay(save.currentTplId);
    });
    document.getElementById("nav-gallery").addEventListener("click", () => switchScreen("screen-gallery"));
    document.getElementById("nav-guide").addEventListener("click", () => switchScreen("screen-guide"));

    document.getElementById("btn-start-now").addEventListener("click", () => {
      switchScreen("screen-play");
      loadTemplateIntoPlay(save.currentTplId);
    });

    document.getElementById("btn-open-creative").addEventListener("click", () => {
      save.mode = "creative";
      persist();
      switchScreen("screen-play");
      loadTemplateIntoPlay(save.currentTplId);
    });

    document.getElementById("btn-guide-play").addEventListener("click", () => {
      switchScreen("screen-play");
      loadTemplateIntoPlay(save.currentTplId);
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      save.soundOn = !save.soundOn;
      e.target.textContent = `🔊 Âm thanh: ${save.soundOn ? "BẬT" : "TẮT"}`;
      persist();
    });

    document.querySelectorAll(".mode-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const m = chip.dataset.mode;
        if (m === "gallery") {
          switchScreen("screen-gallery");
          return;
        }
        save.mode = m;
        document.querySelectorAll(".mode-chip").forEach((x) => x.classList.toggle("active", x === chip));
        document.getElementById("memory-opts").hidden = save.mode !== "memory";
        persist();
        renderHome();
      });
    });

    document.getElementById("sel-mem-sec").addEventListener("change", (e) => {
      save.memorySec = Number(e.target.value) || 10;
      persist();
    });

    document.querySelectorAll("#topic-filters .filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        save.topicFilter = b.dataset.topic;
        document.querySelectorAll("#topic-filters .filter-btn").forEach((x) => x.classList.toggle("active", x === b));
        renderHome();
      });
    });

    document.querySelectorAll("#diff-filters .filter-btn").forEach((b) => {
      b.addEventListener("click", () => {
        save.diffFilter = b.dataset.diff;
        document.querySelectorAll("#diff-filters .filter-btn").forEach((x) => x.classList.toggle("active", x === b));
        renderHome();
      });
    });

    /* Điều khiển hình mẫu */
    document.getElementById("btn-ref-zoom").addEventListener("click", () => {
      refZoomed = !refZoomed;
      renderRefCanvas();
    });
    document.getElementById("btn-ref-grid").addEventListener("click", () => {
      refGridOn = !refGridOn;
      renderRefCanvas();
    });
    document.getElementById("btn-ref-hide").addEventListener("click", () => {
      refHidden = !refHidden;
      renderRefCanvas();
    });
    document.getElementById("btn-peek-memory").addEventListener("click", () => {
      save.score = Math.max(0, save.score - 5);
      refHidden = false;
      renderRefCanvas();
      updateHeader();
      persist();
      setTimeout(() => { refHidden = true; renderRefCanvas(); }, 2500);
    });

    /* Tương tác vẽ trên bảng lưới (chuột + cảm ứng) */
    const dc = document.getElementById("draw-canvas");
    dc.addEventListener("mousedown", (e) => {
      e.preventDefault();
      pushUndo();
      isDrawing = true;
      paintAtClientPos(e.clientX, e.clientY, true);
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDrawing) return;
      paintAtClientPos(e.clientX, e.clientY, false);
    });
    window.addEventListener("mouseup", () => { isDrawing = false; });

    dc.addEventListener("touchstart", (e) => {
      e.preventDefault();
      pushUndo();
      isDrawing = true;
      if (e.touches[0]) paintAtClientPos(e.touches[0].clientX, e.touches[0].clientY, true);
    }, { passive: false });
    dc.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (!isDrawing || !e.touches[0]) return;
      paintAtClientPos(e.touches[0].clientX, e.touches[0].clientY, false);
    }, { passive: false });
    window.addEventListener("touchend", () => { isDrawing = false; });

    /* Gợi ý, kiểm tra, làm lại, lưu tác phẩm */
    document.getElementById("btn-hint").addEventListener("click", () => {
      for (let r = 0; r < answerMatrix.length; r++) {
        for (let c = 0; c < answerMatrix[0].length; c++) {
          const target = answerMatrix[r][c];
          if (target && target !== EMPTY && (userMatrix[r]?.[c] || "").toLowerCase() !== target.toLowerCase()) {
            pushUndo();
            userMatrix[r][c] = target;
            selectedColor = target;
            hintsUsed += 1;
            renderPalette();
            renderDrawCanvas();
            updateAccuracyHud();
            toast(`💡 Gợi ý đã tô đúng ô (${r + 1}, ${c + 1})`);
            return;
          }
        }
      }
      toast("Tất cả các ô cần tô đã chính xác!");
    });

    document.getElementById("btn-check").addEventListener("click", checkResult);

    document.getElementById("btn-clear-board").addEventListener("click", () => {
      pushUndo();
      userMatrix = createEmptyMatrix(gridSize);
      renderDrawCanvas();
      updateAccuracyHud();
    });

    document.getElementById("btn-save-work").addEventListener("click", () => {
      const nameInp = document.getElementById("inp-work-name").value.trim();
      const tpl = getCurrentTemplate();
      const title = nameInp || `${tpl.name} #${save.savedWorks.length + 1}`;
      save.savedWorks.unshift({
        id: `w_${Date.now()}`,
        name: title,
        matrix: cloneMatrix(userMatrix)
      });
      save.score += 15;
      persist();
      updateHeader();
      toast(`💾 Đã lưu "${title}" vào Bộ sưu tập (+15 điểm)!`);
    });

    /* Công cụ chế độ sáng tạo */
    document.querySelectorAll(".tool-btn[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTool = btn.dataset.tool;
        document.querySelectorAll(".tool-btn[data-tool]").forEach((x) => x.classList.toggle("active", x === btn));
      });
    });

    document.getElementById("inp-custom-color").addEventListener("input", (e) => {
      selectedColor = e.target.value;
      activeTool = "brush";
      renderPalette();
    });

    document.getElementById("sel-grid-size").addEventListener("change", (e) => {
      const nextSz = Number(e.target.value) || 16;
      pushUndo();
      gridSize = nextSz;
      userMatrix = resizeMatrix(userMatrix, nextSz);
      answerMatrix = resizeMatrix(answerMatrix, nextSz);
      document.getElementById("board-size-badge").textContent = `${gridSize}×${gridSize}`;
      renderDrawCanvas();
      updateHeader();
    });

    document.getElementById("btn-undo").addEventListener("click", () => {
      if (undoStack.length <= 1) return;
      redoStack.push(cloneMatrix(userMatrix));
      userMatrix = undoStack.pop();
      renderDrawCanvas();
      updateAccuracyHud();
    });

    document.getElementById("btn-redo").addEventListener("click", () => {
      if (!redoStack.length) return;
      undoStack.push(cloneMatrix(userMatrix));
      userMatrix = redoStack.pop();
      renderDrawCanvas();
      updateAccuracyHud();
    });

    document.getElementById("btn-wipe-all").addEventListener("click", () => {
      if (!confirm("Bạn có chắc muốn xóa toàn bộ bảng vẽ không?")) return;
      pushUndo();
      userMatrix = createEmptyMatrix(gridSize);
      renderDrawCanvas();
      updateAccuracyHud();
    });

    document.getElementById("btn-export-png").addEventListener("click", () => {
      const expCanvas = document.createElement("canvas");
      const scale = 24;
      renderMatrixToCanvas(expCanvas, userMatrix, false, scale);
      const link = document.createElement("a");
      const nm = document.getElementById("inp-work-name").value.trim() || "pixel-art";
      link.download = `${nm}.png`;
      link.href = expCanvas.toDataURL("image/png");
      link.click();
      toast("⬇ Đã tải xuống ảnh PNG!");
    });

    document.getElementById("btn-res-replay").addEventListener("click", () => {
      loadTemplateIntoPlay(save.currentTplId);
    });

    document.getElementById("btn-res-next").addEventListener("click", () => {
      switchScreen("screen-home");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    restore();
    bindEvents();
    renderHome();
  });
})();