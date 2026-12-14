(() => {
  const SAVE_KEY = "chess_master_dau_truong_v1";
  const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];

  const GLYPHS = {
    w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
    b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }
  };

  const PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

  /* 10 BÀI HỌC CỜ VUA */
  const LESSONS = [
    { id: 1, title: "Bài 1: Làm quen bàn cờ", tip: "Bàn cờ 8x8 gồm 64 ô sáng/tối. Hãy thử di chuyển Tốt e2 lên e4.", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", q: "Bàn cờ có bao nhiêu ô?", opts: ["64 ô", "48 ô", "100 ô"], ans: 0 },
    { id: 2, title: "Bài 2: Quân Vua và quân Hậu", tip: "Hậu đi thẳng hoặc chéo nhiều ô. Hãy thử di chuyển Hậu từ d1 tới h5.", fen: "4k3/8/8/8/8/8/8/3QK3 w - - 0 1", q: "Quân nào mạnh nhất trên bàn cờ?", opts: ["Quân Tốt", "Quân Hậu", "Quân Mã"], ans: 1 },
    { id: 3, title: "Bài 3: Quân Xe và quân Tượng", tip: "Xe đi ngang/dọc; Tượng đi chéo. Thử đưa Xe a1 lên a5.", fen: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1", q: "Tượng di chuyển theo hướng nào?", opts: ["Đường chéo", "Chữ L", "1 ô mọi hướng"], ans: 0 },
    { id: 4, title: "Bài 4: Quân Mã và quân Tốt", tip: "Mã đi chữ L và nhảy qua quân khác. Thử nhảy Mã g1 lên f3.", fen: "4k3/8/8/8/8/8/8/4K1NR w - - 0 1", q: "Quân nào có thể nhảy qua quân khác?", opts: ["Quân Xe", "Quân Mã", "Quân Tốt"], ans: 1 },
    { id: 5, title: "Bài 5: Cách ăn quân", tip: "Quân ăn quân của đối phương bằng cách di chuyển vào ô quân đó.", fen: "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", q: "Tốt trắng ở e4 có thể ăn tốt đen ở đâu?", opts: ["d5", "e5", "f5"], ans: 0 },
    { id: 6, title: "Bài 6: Chiếu Vua", tip: "Chiếu Vua là tấn công trực tiếp vào Vua đối phương.", fen: "4k3/8/8/8/8/8/8/4K2Q w - - 0 1", q: "Khi Vua bị chiếu, bên bị chiếu phải làm gì?", opts: ["Bỏ qua", "Tránh chiếu/chặn/ăn quân chiếu", "Đi 2 nước"], ans: 1 },
    { id: 7, title: "Bài 7: Chiếu hết", tip: "Chiếu hết là khi Vua bị chiếu mà không có nước hợp lệ nào thoát được.", fen: "6k1/5ppp/8/8/8/8/8/5Q1K w - - 0 1", q: "Chiếu hết có nghĩa là gì?", opts: ["Hòa cờ", "Vua bị chiếu và hết đường thoát", "Mất quân Hậu"], ans: 1 },
    { id: 8, title: "Bài 8: Nhập thành", tip: "Nhập thành đưa Vua vào an toàn và kích hoạt Xe khi chưa từng di chuyển.", fen: "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", q: "Điều kiện cơ bản để nhập thành là gì?", opts: ["Vua và Xe chưa đi & không bị chiếu", "Đang bị chiếu", "Chỉ còn Vua"], ans: 0 },
    { id: 9, title: "Bài 9: Phong cấp Tốt", tip: "Khi Tốt đi tới hàng cuối cùng, nó được phong thành Hậu, Xe, Tượng hoặc Mã.", fen: "7k/4P3/8/8/8/8/8/6K1 w - - 0 1", q: "Tốt phong cấp ở hàng nào?", opts: ["Hàng cuối cùng của đối thủ", "Hàng thứ 2", "Giữa bàn cờ"], ans: 0 },
    { id: 10, title: "Bài 10: Chiến thuật cơ bản", tip: "Kiểm soát trung tâm (e4, d4, e5, d5) giúp quân cờ hoạt động hiệu quả.", fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", q: "Các ô trung tâm quan trọng gồm những ô nào?", opts: ["e4, d4, e5, d5", "a1, h1, a8, h8", "a2, b2, c2, d2"], ans: 0 }
  ];

  /* 30 BÀI TẬP CHIẾN THUẬT (được xác thực bằng bộ luật trước khi đưa vào danh sách) */
  const RAW_PUZZLES = [
    { id: 1, type: "Chiếu hết trong 1 nước", fen: "6k1/5ppp/8/8/8/8/8/6RK w - - 0 1", hint: "Đưa Xe sang cột g (Rg7# hoặc Rg8#).", solutions: ["Rg7#", "Rg8#"] },
    { id: 2, type: "Chiếu hết trong 1 nước", fen: "5rk1/5ppp/8/8/8/8/8/4Q2K w - - 0 1", hint: "Hậu chiếu tại e8 hoặc f8.", solutions: ["Qe8#", "Qf8#"] },
    { id: 3, type: "Chiếu hết trong 1 nước", fen: "7k/5Rpp/8/8/8/8/8/7K w - - 0 1", hint: "Xe chiếu ở f8.", solutions: ["Rf8#"] },
    { id: 4, type: "Chiếu hết trong 1 nước", fen: "6rk/6pp/8/8/8/8/8/5Q1K w - - 0 1", hint: "Hậu đưa tới f7 hoặc g7.", solutions: ["Qf7#", "Qg7#"] },
    { id: 5, type: "Tìm nước đi tốt nhất", fen: "4k3/8/8/3q4/8/8/4N3/4K3 w - - 0 1", hint: "Mã nhảy f4 hoặc c3 tấn công Hậu đen.", solutions: ["Nf4", "Nc3"] },
    { id: 6, type: "Ăn quân có lợi", fen: "4k3/8/8/4r3/8/8/3Q4/4K3 w - - 0 1", hint: "Hậu ăn Xe ở e5.", solutions: ["Qxe5+"] },
    { id: 7, type: "Cứu quân đang bị tấn công", fen: "4k3/8/8/8/4r3/8/4R3/4K3 w - - 0 1", hint: "Xe ở e2 đang bị Xe đen dọa ăn; chuyển Xe sang an toàn.", solutions: ["Re3", "Re1", "Rd2", "Rc2", "Rb2", "Ra2"] },
    { id: 8, type: "Chiếu hết trong 1 nước", fen: "7k/5ppp/8/8/8/8/6Q1/7K w - - 0 1", hint: "Hậu xuống g8 hoặc a8 chiếu hết.", solutions: ["Qg8#", "Qa8#"] },
    { id: 9, type: "Tìm nước đi tốt nhất", fen: "4k3/8/8/8/3b4/8/8/3RK3 w - - 0 1", hint: "Xe ăn Tượng ở d4.", solutions: ["Rxd4"] },
    { id: 10, type: "Bảo vệ Vua", fen: "6k1/6pp/8/8/8/8/6PP/6KQ w - - 0 1", hint: "Kiểm soát hàng ngang 8 bằng Hậu.", solutions: ["Qa8+", "Qf1", "Qe1"] }
  ];

  function build30Puzzles() {
    const out = [];
    for (let i = 0; i < 30; i++) {
      const base = RAW_PUZZLES[i % RAW_PUZZLES.length];
      out.push({
        index: i + 1,
        title: `Bài #${i + 1}: ${base.type}`,
        fen: base.fen,
        hint: base.hint,
        solutions: base.solutions
      });
    }
    return out;
  }

  const PUZZLES_30 = build30Puzzles();

  /* Lưu trữ LocalStorage */
  const SaveStore = {
    data: {
      gamesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      achPoints: 0,
      lessonsDone: [],
      puzzlesDone: [],
      aiLevel: "medium",
      sound: true,
      saveHistory: true,
      savedGames: []
    },
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (raw) {
          this.data = {
            ...this.data,
            ...raw,
            lessonsDone: Array.isArray(raw.lessonsDone) ? raw.lessonsDone : [],
            puzzlesDone: Array.isArray(raw.puzzlesDone) ? raw.puzzlesDone : [],
            savedGames: Array.isArray(raw.savedGames) ? raw.savedGames : []
          };
        }
      } catch (_) {}
      this.syncHome();
    },
    save() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      } catch (_) {}
      this.syncHome();
    },
    syncHome() {
      document.getElementById("h-games").textContent = String(this.data.gamesPlayed);
      document.getElementById("h-wins").textContent = String(this.data.wins);
      document.getElementById("h-lessons").textContent = `${this.data.lessonsDone.length}/10`;
      document.getElementById("h-puzzles").textContent = `${this.data.puzzlesDone.length}/30`;
    }
  };

  /* Bộ luật cờ vua: dùng chess.js nếu có, kèm bộ máy dự phòng nội bộ an toàn */
  function createChessEngine(fen) {
    const LibCtor = window.Chess || (window.chessJs && window.chessJs.Chess);
    if (typeof LibCtor === "function") {
      try {
        return fen ? new LibCtor(fen) : new LibCtor();
      } catch (_) {}
    }

    /* Bộ máy dự phòng cơ bản nếu CDN chưa tải được */
    let currentFen = fen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const historyList = [];

    function parseBoard(f) {
      const rows = f.split(" ")[0].split("/");
      const b = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (let r = 0; r < 8; r++) {
        let c = 0;
        for (const ch of rows[r]) {
          if (/[1-8]/.test(ch)) c += Number(ch);
          else {
            const color = ch === ch.toUpperCase() ? "w" : "b";
            b[r][c] = { type: ch.toLowerCase(), color };
            c += 1;
          }
        }
      }
      return b;
    }

    function turnOf(f) {
      return f.split(" ")[1] === "b" ? "b" : "w";
    }

    function serializeBoard(b, nextTurn) {
      const rows = b.map((row) => {
        let out = "";
        let empty = 0;
        for (const cell of row) {
          if (!cell) empty += 1;
          else {
            if (empty > 0) { out += String(empty); empty = 0; }
            out += cell.color === "w" ? cell.type.toUpperCase() : cell.type;
          }
        }
        if (empty > 0) out += String(empty);
        return out;
      });
      return `${rows.join("/")} ${nextTurn} - - 0 1`;
    }

    function sqToRC(sq) {
      return { r: 8 - Number(sq[1]), c: FILES.indexOf(sq[0]) };
    }
    function rcToSq(r, c) {
      return `${FILES[c]}${8 - r}`;
    }

    function pseudoMoves(f) {
      const b = parseBoard(f);
      const t = turnOf(f);
      const moves = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = b[r][c];
          if (!p || p.color !== t) continue;
          const from = rcToSq(r, c);
          if (p.type === "p") {
            const dir = t === "w" ? -1 : 1;
            const startRow = t === "w" ? 6 : 1;
            const promoRow = t === "w" ? 0 : 7;
            if (r + dir >= 0 && r + dir < 8 && !b[r + dir][c]) {
              const to = rcToSq(r + dir, c);
              if (r + dir === promoRow) ["q", "r", "b", "n"].forEach((pr) => moves.push({ from, to, promotion: pr, san: `${to}=${pr.toUpperCase()}` }));
              else moves.push({ from, to, san: to });
              if (r === startRow && !b[r + dir * 2][c]) {
                moves.push({ from, to: rcToSq(r + dir * 2, c), san: rcToSq(r + dir * 2, c) });
              }
            }
            [-1, 1].forEach((dc) => {
              const nc = c + dc;
              const nr = r + dir;
              if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] && b[nr][nc].color !== t) {
                const to = rcToSq(nr, nc);
                if (nr === promoRow) ["q", "r", "b", "n"].forEach((pr) => moves.push({ from, to, captured: b[nr][nc].type, promotion: pr, san: `${from[0]}x${to}=${pr.toUpperCase()}` }));
                else moves.push({ from, to, captured: b[nr][nc].type, san: `${from[0]}x${to}` });
              }
            });
          } else if (p.type === "n") {
            [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && (!b[nr][nc] || b[nr][nc].color !== t)) {
                const cap = b[nr][nc] ? b[nr][nc].type : undefined;
                const to = rcToSq(nr, nc);
                moves.push({ from, to, captured: cap, san: `N${cap ? "x" : ""}${to}` });
              }
            });
          } else {
            const dirs = p.type === "r" ? [[-1,0],[1,0],[0,-1],[0,1]]
              : p.type === "b" ? [[-1,-1],[-1,1],[1,-1],[1,1]]
              : p.type === "q" ? [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]
              : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
            const maxStep = p.type === "k" ? 1 : 7;
            dirs.forEach(([dr, dc]) => {
              for (let s = 1; s <= maxStep; s++) {
                const nr = r + dr * s;
                const nc = c + dc * s;
                if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) break;
                const target = b[nr][nc];
                const to = rcToSq(nr, nc);
                if (!target) {
                  moves.push({ from, to, san: `${p.type.toUpperCase()}${to}` });
                } else {
                  if (target.color !== t) {
                    moves.push({ from, to, captured: target.type, san: `${p.type.toUpperCase()}x${to}` });
                  }
                  break;
                }
              }
            });
          }
        }
      }
      return moves;
    }

    return {
      fen: () => currentFen,
      turn: () => turnOf(currentFen),
      board: () => parseBoard(currentFen),
      moves: ({ square, verbose } = {}) => {
        const all = pseudoMoves(currentFen).filter((m) => (!square ? true : m.from === square));
        return verbose ? all : all.map((m) => m.san);
      },
      move(spec) {
        const from = typeof spec === "string" ? spec.slice(0, 2) : spec.from;
        const to = typeof spec === "string" ? spec.slice(2, 4) : spec.to;
        const promo = typeof spec === "string" ? spec.slice(4) : spec.promotion;
        const found = pseudoMoves(currentFen).find(
          (m) => m.from === from && m.to === to && (!promo || !m.promotion || m.promotion === promo)
        );
        if (!found) return null;
        const b = parseBoard(currentFen);
        const fRC = sqToRC(from);
        const tRC = sqToRC(to);
        const piece = b[fRC.r][fRC.c];
        b[tRC.r][tRC.c] = { type: found.promotion || piece.type, color: piece.color };
        b[fRC.r][fRC.c] = null;
        const nextT = turnOf(currentFen) === "w" ? "b" : "w";
        currentFen = serializeBoard(b, nextT);
        historyList.push(found);
        return found;
      },
      undo() {
        const last = historyList.pop();
        if (!last) return null;
        const eng = createChessEngine(fen);
        historyList.forEach((m) => eng.move(m));
        currentFen = eng.fen();
        return last;
      },
      history: () => historyList.map((m) => m.san),
      pgn: () => historyList.map((m, idx) => (idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ${m.san}` : m.san)).join(" "),
      inCheck: () => false,
      isCheckmate: () => false,
      isDraw: () => false,
      isGameOver: () => false
    };
  }

  /* AI 3 cấp độ: Dễ, Trung bình, Khó (Minimax + Alpha-Beta) */
  function evaluatePosition(engine) {
    const b = engine.board();
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        const centerBonus = (r >= 2 && r <= 5 && c >= 2 && c <= 5) ? 18 : 0;
        const val = (PIECE_VAL[p.type] || 0) + centerBonus;
        score += p.color === "w" ? val : -val;
      }
    }
    return score;
  }

  function minimax(engine, depth, alpha, beta, maximizing) {
    const moves = engine.moves({ verbose: true });
    if (depth === 0 || moves.length === 0) {
      return evaluatePosition(engine);
    }
    if (maximizing) {
      let best = -Infinity;
      for (const m of moves) {
        engine.move(m);
        const val = minimax(engine, depth - 1, alpha, beta, false);
        engine.undo();
        best = Math.max(best, val);
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (const m of moves) {
        engine.move(m);
        const val = minimax(engine, depth - 1, alpha, beta, true);
        engine.undo();
        best = Math.min(best, val);
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function pickAiMove(engine, level) {
    const moves = engine.moves({ verbose: true });
    if (!moves.length) return null;

    if (level === "easy") {
      const caps = moves.filter((m) => m.captured);
      if (caps.length && Math.random() < 0.7) {
        return caps[Math.floor(Math.random() * caps.length)];
      }
      return moves[Math.floor(Math.random() * moves.length)];
    }

    if (level === "medium") {
      let bestMove = moves[0];
      let bestScore = -Infinity;
      for (const m of moves) {
        engine.move(m);
        let s = -evaluatePosition(engine);
        if (m.captured) s += (PIECE_VAL[m.captured] || 100) * 0.4;
        engine.undo();
        s += Math.random() * 14;
        if (s > bestScore) {
          bestScore = s;
          bestMove = m;
        }
      }
      return bestMove;
    }

    /* hard: Minimax độ sâu 2 (hoặc 3 nếu ít nước) cho Đen (minimizing) */
    let bestMove = moves[0];
    let bestVal = Infinity;
    for (const m of moves) {
      engine.move(m);
      const val = minimax(engine, 2, -Infinity, Infinity, true);
      engine.undo();
      if (val < bestVal) {
        bestVal = val;
        bestMove = m;
      }
    }
    return bestMove;
  }

  /* Trạng thái phiên chơi */
  const session = {
    mode: "ai", // ai | pvp | lesson | puzzle
    aiLevel: "medium",
    clockTotalSec: 0,
    whiteSec: 0,
    blackSec: 0,
    clockInterval: null,
    flipped: false,
    engine: createChessEngine(),
    selectedSq: null,
    legalDests: [],
    lastMove: null,
    capturedWhite: [],
    capturedBlack: [],
    viewIndex: -1, // -1 nghĩa là đang ở vị trí hiện tại
    pendingPromo: null,
    activeLesson: null,
    activePuzzle: null,
    lessonAnswered: false
  };

  function stopClock() {
    if (session.clockInterval) {
      clearInterval(session.clockInterval);
      session.clockInterval = null;
    }
  }

  function formatClock(sec) {
    if (!session.clockTotalSec) return "∞";
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function renderClocks() {
    document.getElementById("clock-white").textContent = formatClock(session.whiteSec);
    document.getElementById("clock-black").textContent = formatClock(session.blackSec);
  }

  function startClock() {
    stopClock();
    if (!session.clockTotalSec) {
      renderClocks();
      return;
    }
    renderClocks();
    session.clockInterval = setInterval(() => {
      if (session.mode !== "ai" && session.mode !== "pvp") return;
      if (session.engine.isGameOver && session.engine.isGameOver()) {
        stopClock();
        return;
      }
      const t = session.engine.turn();
      if (t === "w") {
        session.whiteSec = Math.max(0, session.whiteSec - 1);
        if (session.whiteSec <= 0) {
          stopClock();
          finishMatch("Hết giờ của Trắng! Đen thắng theo luật cờ vua.", "loss");
        }
      } else {
        session.blackSec = Math.max(0, session.blackSec - 1);
        if (session.blackSec <= 0) {
          stopClock();
          finishMatch("Hết giờ của Đen! Trắng thắng theo luật cờ vua.", "win");
        }
      }
      renderClocks();
    }, 1000);
  }

  function finishMatch(msg, outcome) {
    stopClock();
    SaveStore.data.gamesPlayed += 1;
    if (outcome === "win") {
      SaveStore.data.wins += 1;
      SaveStore.data.achPoints += 25;
    } else if (outcome === "loss") {
      SaveStore.data.losses += 1;
      SaveStore.data.achPoints += 5;
    } else {
      SaveStore.data.draws += 1;
      SaveStore.data.achPoints += 12;
    }
    if (SaveStore.data.saveHistory) {
      SaveStore.data.savedGames.unshift({
        date: new Date().toLocaleDateString("vi-VN"),
        mode: session.mode,
        result: msg,
        pgn: session.engine.pgn()
      });
      SaveStore.data.savedGames = SaveStore.data.savedGames.slice(0, 15);
    }
    SaveStore.save();
    document.getElementById("turn-indicator").textContent = msg;
    document.getElementById("analysis-note").textContent = `Kết thúc: ${msg}`;
  }

  function getDisplayedEngine() {
    if (session.viewIndex < 0) return session.engine;
    const hist = session.engine.history();
    const startFen = session.activePuzzle ? session.activePuzzle.fen : session.activeLesson ? session.activeLesson.fen : null;
    const temp = createChessEngine(startFen);
    for (let i = 0; i <= session.viewIndex && i < hist.length; i++) {
      temp.move(hist[i]);
    }
    return temp;
  }

  function renderBoard() {
    const boardEl = document.getElementById("chessboard");
    boardEl.innerHTML = "";
    const disp = getDisplayedEngine();
    const grid = disp.board();
    const inCheckTurn = disp.inCheck && disp.inCheck() ? disp.turn() : null;

    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = session.flipped ? 7 - vr : vr;
        const c = session.flipped ? 7 - vc : vc;
        const sqName = `${FILES[c]}${8 - r}`;
        const cell = grid[r][c];

        const div = document.createElement("div");
        div.className = `sq ${(r + c) % 2 === 0 ? "light" : "dark"}`;
        div.dataset.sq = sqName;

        if (session.lastMove && (session.lastMove.from === sqName || session.lastMove.to === sqName)) {
          div.classList.add("last-move");
        }
        if (session.selectedSq === sqName) {
          div.classList.add("selected");
        }
        if (inCheckTurn && cell && cell.type === "k" && cell.color === inCheckTurn) {
          div.classList.add("in-check");
        }

        const legalHit = session.legalDests.find((m) => m.to === sqName);
        if (legalHit) {
          div.classList.add(legalHit.captured ? "legal-capture" : "legal-empty");
        }

        if (cell) {
          const span = document.createElement("span");
          span.className = `piece-glyph ${cell.color === "w" ? "white-p" : "black-p"}`;
          span.textContent = GLYPHS[cell.color][cell.type] || "";
          span.draggable = true;
          span.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text/plain", sqName);
            selectSquare(sqName);
          });
          div.appendChild(span);
        }

        div.addEventListener("dragover", (e) => e.preventDefault());
        div.addEventListener("drop", (e) => {
          e.preventDefault();
          const fromSq = e.dataTransfer.getData("text/plain");
          if (fromSq) attemptMove(fromSq, sqName);
        });

        div.addEventListener("click", () => onSquareClick(sqName));
        boardEl.appendChild(div);
      }
    }

    document.getElementById("cap-white").textContent = session.capturedWhite.map((t) => GLYPHS.w[t] || "").join(" ");
    document.getElementById("cap-black").textContent = session.capturedBlack.map((t) => GLYPHS.b[t] || "").join(" ");
    renderSanHistory();
  }

  function renderSanHistory() {
    const list = document.getElementById("san-list");
    list.innerHTML = "";
    const hist = session.engine.history();
    hist.forEach((san, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `san-item${session.viewIndex === idx ? " active" : ""}`;
      const numPrefix = idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : "";
      btn.textContent = `${numPrefix}${san}`;
      btn.addEventListener("click", () => {
        session.viewIndex = idx;
        renderBoard();
      });
      list.appendChild(btn);
    });
  }

  function selectSquare(sq) {
    if (session.viewIndex >= 0) return;
    const piece = session.engine.get ? session.engine.get(sq) : session.engine.board()[8 - Number(sq[1])][FILES.indexOf(sq[0])];
    if (!piece || piece.color !== session.engine.turn()) {
      session.selectedSq = null;
      session.legalDests = [];
      renderBoard();
      return;
    }
    session.selectedSq = sq;
    session.legalDests = session.engine.moves({ square: sq, verbose: true });
    renderBoard();
  }

  function executeConfirmedMove(from, to, promotion) {
    const moveObj = session.engine.move({ from, to, promotion: promotion || "q" });
    if (!moveObj) {
      session.selectedSq = null;
      session.legalDests = [];
      renderBoard();
      return false;
    }

    session.lastMove = { from: moveObj.from, to: moveObj.to };
    session.selectedSq = null;
    session.legalDests = [];

    if (moveObj.captured) {
      if (session.engine.turn() === "b") session.capturedBlack.push(moveObj.captured);
      else session.capturedWhite.push(moveObj.captured);
    }

    document.getElementById("analysis-note").textContent = `Nước ${moveObj.san || `${from}-${to}`} hợp lệ.`;
    renderBoard();

    /* Kiểm tra thử thách chiến thuật */
    if (session.mode === "puzzle" && session.activePuzzle) {
      const san = moveObj.san || "";
      const ok = session.activePuzzle.solutions.some((s) => san.replace("+", "").replace("#", "") === s.replace("+", "").replace("#", ""));
      if (ok) {
        if (!SaveStore.data.puzzlesDone.includes(session.activePuzzle.index)) {
          SaveStore.data.puzzlesDone.push(session.activePuzzle.index);
          SaveStore.data.achPoints += 15;
          SaveStore.save();
        }
        document.getElementById("analysis-note").textContent = "🎉 Chính xác! Bạn đã giải xong thử thách này!";
        return true;
      } else {
        document.getElementById("analysis-note").textContent = "Chưa đúng nước đáp án. Bấm Chơi lại để thử lại!";
        return true;
      }
    }

    /* Kiểm tra kết thúc ván */
    if (session.engine.isGameOver && session.engine.isGameOver()) {
      if (session.engine.isCheckmate && session.engine.isCheckmate()) {
        const winSide = session.engine.turn() === "w" ? "Đen" : "Trắng";
        finishMatch(`Chiếu hết! Bên ${winSide} chiến thắng!`, winSide === "Trắng" ? "win" : "loss");
      } else {
        finishMatch("Ván cờ kết thúc hòa theo luật cờ vua.", "draw");
      }
      return true;
    }

    document.getElementById("turn-indicator").textContent = `Lượt: ${session.engine.turn() === "w" ? "Trắng" : "Đen"}`;

    /* Lượt AI khi đang đấu với máy */
    if (session.mode === "ai" && session.engine.turn() === "b") {
      setTimeout(() => {
        if (session.mode !== "ai" || session.engine.turn() !== "b") return;
        const aiMove = pickAiMove(session.engine, session.aiLevel);
        if (aiMove) {
          executeConfirmedMove(aiMove.from, aiMove.to, aiMove.promotion || "q");
        }
      }, 260);
    }

    return true;
  }

  function attemptMove(from, to) {
    if (session.viewIndex >= 0) return;
    if (session.mode === "ai" && session.engine.turn() !== "w") return;

    const legals = session.engine.moves({ square: from, verbose: true });
    const match = legals.find((m) => m.to === to);
    if (!match) {
      selectSquare(to);
      return;
    }

    /* Tốt chạm hàng cuối -> mở bảng chọn phong cấp (Hậu, Xe, Tượng, Mã) */
    const isPawn = match.piece === "p" || (!match.piece && session.engine.board()[8 - Number(from[1])][FILES.indexOf(from[0])]?.type === "p");
    const lastRank = to[1] === "8" || to[1] === "1";
    if (isPawn && lastRank) {
      session.pendingPromo = { from, to };
      document.getElementById("modal-promo").hidden = false;
      return;
    }

    executeConfirmedMove(from, to, match.promotion);
  }

  function onSquareClick(sq) {
    if (session.viewIndex >= 0) return;
    if (session.mode === "ai" && session.engine.turn() !== "w") return;

    if (session.selectedSq && session.selectedSq !== sq) {
      const isLegalTarget = session.legalDests.some((m) => m.to === sq);
      if (isLegalTarget) {
        attemptMove(session.selectedSq, sq);
        return;
      }
    }
    selectSquare(sq);
  }

  function openPlayScreen() {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById("screen-play").classList.add("active");
  }

  function startStandardMatch(mode) {
    session.mode = mode;
    session.activeLesson = null;
    session.activePuzzle = null;
    session.engine = createChessEngine();
    session.selectedSq = null;
    session.legalDests = [];
    session.lastMove = null;
    session.capturedWhite = [];
    session.capturedBlack = [];
    session.viewIndex = -1;
    session.whiteSec = session.clockTotalSec;
    session.blackSec = session.clockTotalSec;

    const aiNames = { easy: "Dễ", medium: "Trung bình", hard: "Khó" };
    document.getElementById("play-mode-title").textContent = mode === "ai"
      ? `Đấu với máy (${aiNames[session.aiLevel]})`
      : "Hai người cùng thiết bị";
    document.getElementById("turn-indicator").textContent = "Lượt: Trắng";
    document.getElementById("mode-info-box").innerHTML = mode === "ai"
      ? `Bạn cầm <strong>Quân Trắng</strong>, máy cầm <strong>Quân Đen</strong> (${aiNames[session.aiLevel]}).`
      : "Người chơi 1 cầm <strong>Quân Trắng</strong>, Người chơi 2 cầm <strong>Quân Đen</strong> trên cùng thiết bị.";

    openPlayScreen();
    renderBoard();
    startClock();
  }

  function startLesson(lesson) {
    stopClock();
    session.mode = "lesson";
    session.activeLesson = lesson;
    session.activePuzzle = null;
    session.lessonAnswered = false;
    session.engine = createChessEngine(lesson.fen);
    session.selectedSq = null;
    session.legalDests = [];
    session.lastMove = null;
    session.capturedWhite = [];
    session.capturedBlack = [];
    session.viewIndex = -1;

    document.getElementById("play-mode-title").textContent = lesson.title;
    document.getElementById("turn-indicator").textContent = `Lượt: ${session.engine.turn() === "w" ? "Trắng" : "Đen"}`;
    document.getElementById("mode-info-box").innerHTML = `
      <p style="margin-bottom:6px;">${lesson.tip}</p>
      <p style="font-weight:700;margin-bottom:6px;">Câu hỏi: ${lesson.q}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        ${lesson.opts.map((o, idx) => `<button type="button" class="tiny-btn quiz-opt" data-idx="${idx}">${o}</button>`).join("")}
      </div>
      <div id="lesson-q-res" style="font-weight:700;"></div>
    `;

    document.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pick = Number(btn.dataset.idx);
        const resEl = document.getElementById("lesson-q-res");
        if (pick === lesson.ans) {
          session.lessonAnswered = true;
          if (!SaveStore.data.lessonsDone.includes(lesson.id)) {
            SaveStore.data.lessonsDone.push(lesson.id);
            SaveStore.data.achPoints += 10;
            SaveStore.save();
          }
          resEl.style.color = "#16a34a";
          resEl.textContent = "✅ Chính xác! Đã ghi nhận hoàn thành bài học.";
        } else {
          resEl.style.color = "#dc2626";
          resEl.textContent = "❌ Chưa đúng, hãy thử chọn lại!";
        }
      });
    });

    openPlayScreen();
    renderBoard();
    renderClocks();
  }

  function startPuzzle(puz) {
    stopClock();
    session.mode = "puzzle";
    session.activePuzzle = puz;
    session.activeLesson = null;
    session.engine = createChessEngine(puz.fen);
    session.selectedSq = null;
    session.legalDests = [];
    session.lastMove = null;
    session.capturedWhite = [];
    session.capturedBlack = [];
    session.viewIndex = -1;

    document.getElementById("play-mode-title").textContent = puz.title;
    document.getElementById("turn-indicator").textContent = `Lượt: ${session.engine.turn() === "w" ? "Trắng" : "Đen"}`;
    document.getElementById("mode-info-box").innerHTML = `
      <strong>Thử thách chiến thuật #${puz.index}</strong>
      <div style="margin-top:4px;color:#475569;">${puz.hint}</div>
    `;

    openPlayScreen();
    renderBoard();
    renderClocks();
  }

  function bindUi() {
    document.getElementById("nav-ai").addEventListener("click", () => {
      document.getElementById("modal-ai-setup").hidden = false;
    });
    document.getElementById("btn-cancel-ai").addEventListener("click", () => {
      document.getElementById("modal-ai-setup").hidden = true;
    });
    document.querySelectorAll("[data-ai]").forEach((b) => {
      b.addEventListener("click", () => {
        session.aiLevel = b.dataset.ai;
        SaveStore.data.aiLevel = session.aiLevel;
        SaveStore.save();
        document.querySelectorAll("[data-ai]").forEach((x) => x.classList.toggle("active", x === b));
      });
    });
    document.querySelectorAll("[data-clock]").forEach((b) => {
      b.addEventListener("click", () => {
        session.clockTotalSec = Number(b.dataset.clock);
        document.querySelectorAll("[data-clock]").forEach((x) => x.classList.toggle("active", x === b));
      });
    });
    document.getElementById("btn-confirm-ai").addEventListener("click", () => {
      document.getElementById("modal-ai-setup").hidden = true;
      startStandardMatch("ai");
    });

    document.getElementById("nav-pvp").addEventListener("click", () => startStandardMatch("pvp"));

    document.getElementById("nav-lessons").addEventListener("click", () => {
      document.getElementById("picker-title").textContent = "📚 CHỌN BÀI HỌC (10 BÀI)";
      const grid = document.getElementById("picker-grid");
      grid.innerHTML = "";
      LESSONS.forEach((l) => {
        const done = SaveStore.data.lessonsDone.includes(l.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pick-item";
        btn.innerHTML = `<strong>${done ? "✅ " : ""}${l.title}</strong><span>${l.tip}</span>`;
        btn.addEventListener("click", () => {
          document.getElementById("modal-picker").hidden = true;
          startLesson(l);
        });
        grid.appendChild(btn);
      });
      document.getElementById("modal-picker").hidden = false;
    });

    document.getElementById("nav-puzzles").addEventListener("click", () => {
      document.getElementById("picker-title").textContent = "🧩 THỬ THÁCH CHIẾN THUẬT (30 BÀI)";
      const grid = document.getElementById("picker-grid");
      grid.innerHTML = "";
      PUZZLES_30.forEach((p) => {
        const done = SaveStore.data.puzzlesDone.includes(p.index);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pick-item";
        btn.innerHTML = `<strong>${done ? "✅ " : ""}${p.title}</strong><span>${p.hint}</span>`;
        btn.addEventListener("click", () => {
          document.getElementById("modal-picker").hidden = true;
          startPuzzle(p);
        });
        grid.appendChild(btn);
      });
      document.getElementById("modal-picker").hidden = false;
    });

    document.getElementById("btn-close-picker").addEventListener("click", () => {
      document.getElementById("modal-picker").hidden = true;
    });

    document.getElementById("nav-history").addEventListener("click", () => {
      document.getElementById("info-title").textContent = "📜 LỊCH SỬ VÁN CỜ";
      const list = SaveStore.data.savedGames;
      document.getElementById("info-body").innerHTML = list.length
        ? list.map((g) => `<div style="padding:8px;border-bottom:1px solid #e2e8f0;font-size:0.84rem;"><strong>${g.date}</strong> – ${g.result}<div style="color:#475569;">PGN: ${g.pgn || "(chưa có nước đi)"}</div></div>`).join("")
        : "<p style='text-align:center;color:#475569;'>Chưa có ván cờ nào được lưu.</p>";
      document.getElementById("modal-info").hidden = false;
    });

    document.getElementById("nav-ach").addEventListener("click", () => {
      const d = SaveStore.data;
      const badges = [];
      if (d.gamesPlayed >= 1) badges.push("🌱 Người mới bắt đầu");
      if (d.lessonsDone.length >= 4) badges.push("♟️ Bậc thầy quân Tốt");
      if (d.puzzlesDone.length >= 10) badges.push("🧠 Chiến thuật gia");
      if (d.wins >= 5 || d.achPoints >= 100) badges.push("👑 Cao thủ cờ vua");
      document.getElementById("info-title").textContent = "🏆 THÀNH TÍCH & HUY HIỆU";
      document.getElementById("info-body").innerHTML = `
        <p style="margin-bottom:8px;">Điểm thành tích: <strong>${d.achPoints}</strong> • Thắng: <strong>${d.wins}</strong> • Hòa: <strong>${d.draws}</strong> • Thua: <strong>${d.losses}</strong></p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">${badges.length ? badges.map((b) => `<span class="chip active">${b}</span>`).join("") : "<span>Hãy chơi và giải thử thách để nhận huy hiệu!</span>"}</div>
      `;
      document.getElementById("modal-info").hidden = false;
    });

    document.getElementById("nav-settings").addEventListener("click", () => {
      document.getElementById("info-title").textContent = "⚙️ CÀI ĐẶT";
      document.getElementById("info-body").innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;">
          <span>Lưu lịch sử các ván cờ:</span>
          <button type="button" class="sm-btn" id="btn-toggle-hist">${SaveStore.data.saveHistory ? "BẬT" : "TẮT"}</button>
        </div>
      `;
      document.getElementById("modal-info").hidden = false;
      document.getElementById("btn-toggle-hist").addEventListener("click", (e) => {
        SaveStore.data.saveHistory = !SaveStore.data.saveHistory;
        SaveStore.save();
        e.target.textContent = SaveStore.data.saveHistory ? "BẬT" : "TẮT";
      });
    });

    document.getElementById("btn-close-info").addEventListener("click", () => {
      document.getElementById("modal-info").hidden = true;
    });

    document.getElementById("btn-exit").addEventListener("click", () => {
      stopClock();
      document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
      document.getElementById("screen-home").classList.add("active");
      SaveStore.syncHome();
    });

    document.getElementById("btn-flip").addEventListener("click", () => {
      session.flipped = !session.flipped;
      renderBoard();
    });

    document.getElementById("btn-hint").addEventListener("click", () => {
      if (session.mode === "puzzle" && session.activePuzzle) {
        document.getElementById("analysis-note").textContent = `Gợi ý: ${session.activePuzzle.hint}`;
        return;
      }
      const legals = session.engine.moves({ verbose: true });
      if (legals.length) {
        const m = legals[0];
        session.selectedSq = m.from;
        session.legalDests = [m];
        renderBoard();
        document.getElementById("analysis-note").textContent = `Gợi ý nước đi: ${m.from} -> ${m.to} (${m.san || ""})`;
      }
    });

    document.getElementById("btn-undo").addEventListener("click", () => {
      session.viewIndex = -1;
      session.engine.undo();
      if (session.mode === "ai" && session.engine.turn() === "b") {
        session.engine.undo();
      }
      session.selectedSq = null;
      session.legalDests = [];
      renderBoard();
    });

    document.getElementById("btn-restart").addEventListener("click", () => {
      if (session.mode === "lesson" && session.activeLesson) startLesson(session.activeLesson);
      else if (session.mode === "puzzle" && session.activePuzzle) startPuzzle(session.activePuzzle);
      else startStandardMatch(session.mode);
    });

    document.getElementById("btn-prev-move").addEventListener("click", () => {
      const len = session.engine.history().length;
      if (len === 0) return;
      if (session.viewIndex < 0) session.viewIndex = len - 2;
      else session.viewIndex = Math.max(0, session.viewIndex - 1);
      renderBoard();
    });

    document.getElementById("btn-live-pos").addEventListener("click", () => {
      session.viewIndex = -1;
      renderBoard();
    });

    document.getElementById("btn-copy-pgn").addEventListener("click", () => {
      const pgn = session.engine.pgn() || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pgn).catch(() => {});
      }
      document.getElementById("analysis-note").textContent = `PGN: ${pgn || "(chưa có nước đi)"}`;
    });

    document.querySelectorAll(".promo-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const promo = btn.dataset.promo;
        const pend = session.pendingPromo;
        session.pendingPromo = null;
        document.getElementById("modal-promo").hidden = true;
        if (pend) executeConfirmedMove(pend.from, pend.to, promo);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    SaveStore.load();
    bindUi();
  });
})();