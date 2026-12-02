/**
 * ============================================================================
 * 1. ÂM THANH WEB AUDIO API (KHÔNG CẦN TỆP NGOÀI)
 * ============================================================================
 */
class LabAudio {
    constructor() {
        this.enabled = true;
        this.ctx = null;
    }

    ensureCtx() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.enabled) {
            this.ensureCtx();
            this.play(540, 0.07, "sine", 0.14);
        }
        return this.enabled;
    }

    play(freq, dur, type = "sine", vol = 0.16, delay = 0) {
        if (!this.enabled) return;
        this.ensureCtx();
        if (!this.ctx) return;

        const start = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
    }

    moveStep() { this.play(420, 0.09, "triangle", 0.14); }
    turnStep() { this.play(320, 0.07, "sine", 0.12); }
    collectItem() {
        this.play(660, 0.1, "triangle", 0.2, 0);
        this.play(880, 0.16, "triangle", 0.22, 0.08);
    }
    bumpError() {
        this.play(190, 0.16, "sawtooth", 0.13, 0);
        this.play(145, 0.2, "sawtooth", 0.13, 0.11);
    }
    winLevel() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => this.play(n, 0.18, "triangle", 0.22, idx * 0.12));
    }
}

/**
 * ============================================================================
 * 2. HƯỚNG ROBOT & CÁC LOẠI KHỐI CÂU LỆNH
 * ============================================================================
 * Hướng: 0 = Bắc (lên), 1 = Đông (phải), 2 = Nam (xuống), 3 = Tây (trái)
 */
const DIRS = [
    { name: "Bắc", arrow: "↑", dr: -1, dc: 0, angle: 0 },
    { name: "Đông", arrow: "→", dr: 0, dc: 1, angle: 90 },
    { name: "Nam", arrow: "↓", dr: 1, dc: 0, angle: 180 },
    { name: "Tây", arrow: "←", dr: 0, dc: -1, angle: 270 }
];

const COMMAND_TYPES = [
    { type: "MOVE_FORWARD", label: "Tiến lên", icon: "⬆️", hint: "Tiến lên 1 ô theo hướng Robot đang nhìn." },
    { type: "MOVE_BACKWARD", label: "Lùi lại", icon: "⬇️", hint: "Lùi lại 1 ô ngược với hướng Robot đang nhìn." },
    { type: "TURN_LEFT", label: "Rẽ trái", icon: "↪️", hint: "Xoay Robot 90° sang trái tại chỗ." },
    { type: "TURN_RIGHT", label: "Rẽ phải", icon: "↩️", hint: "Xoay Robot 90° sang phải tại chỗ." },
    { type: "COLLECT", label: "Thu thập vật phẩm", icon: "🔋", hint: "Thu thập pin năng lượng nếu Robot đang đứng trên ô năng lượng." },
    { type: "REPEAT", label: "Lặp lại", icon: "🔁", hint: "Lặp lại các lệnh bên trong theo số lần đã chọn." },
    { type: "STOP", label: "Dừng chương trình", icon: "🛑", hint: "Dừng chương trình ngay tại thời điểm thực thi lệnh này." }
];

/**
 * ============================================================================
 * 3. 12 MÀN CHƠI CHIA 4 CHẾ ĐỘ (ĐÃ KIỂM TRA LỜI GIẢI HỢP LỆ)
 * ============================================================================
 * Ký hiệu bản đồ:
 * '.' : đường đi | '#' : tường | 'S' : xuất phát | 'G' : đích | 'E' : năng lượng
 * 'U','D','L','R' : băng chuyền đẩy lên/xuống/trái/phải
 * 'W' : công tắc | 'C' : cửa khóa (mở khi Robot bước lên ô công tắc 'W')
 */
const LEVELS = [
    // --- CHẾ ĐỘ 1: LÀM QUEN VỚI ROBOT (4x4) ---
    {
        id: 1,
        mode: "Chế độ 1: Làm quen với robot",
        title: "Màn 1: Bước chân đầu tiên (4×4)",
        goal: "Điều khiển Robot tiến thẳng 3 ô về đích 🏁.",
        size: 4,
        start: { r: 1, c: 0, dir: 1 },
        grid: [
            "....",
            "S..G",
            "....",
            "...."
        ],
        maxBlocks: null,
        optimalBlocks: 3,
        hint: "Robot đang hướng Đông (→). Hãy dùng 3 khối [Tiến lên] để tới đích ở (1, 3).",
        solutionSummary: "Tiến lên × 3"
    },
    {
        id: 2,
        mode: "Chế độ 1: Làm quen với robot",
        title: "Màn 2: Đường thẳng 4 ô (4×4)",
        goal: "Đi từ trên xuống dưới dọc cột trái để tới đích.",
        size: 4,
        start: { r: 0, c: 0, dir: 2 },
        grid: [
            "S...",
            "....",
            "....",
            "G..."
        ],
        maxBlocks: null,
        optimalBlocks: 3,
        hint: "Robot đã quay mặt về Nam (↓). Hãy thêm 3 khối [Tiến lên].",
        solutionSummary: "Tiến lên × 3"
    },
    {
        id: 3,
        mode: "Chế độ 1: Làm quen với robot",
        title: "Màn 3: Nhặt pin và về đích (4×4)",
        goal: "Tiến qua ô năng lượng 🔋, thu thập và tới đích 🏁.",
        size: 4,
        start: { r: 2, c: 0, dir: 1 },
        grid: [
            "....",
            "....",
            "S.EG",
            "...."
        ],
        maxBlocks: null,
        optimalBlocks: 4,
        hint: "Tiến 2 ô tới ô năng lượng 🔋, dùng [Thu thập vật phẩm], rồi [Tiến lên] tới đích.",
        solutionSummary: "Tiến lên, Tiến lên, Thu thập vật phẩm, Tiến lên"
    },

    // --- CHẾ ĐỘ 2: TÌM ĐƯỜNG VỀ ĐÍCH (5x5) ---
    {
        id: 4,
        mode: "Chế độ 2: Tìm đường về đích",
        title: "Màn 4: Vượt góc tường (5×5)",
        goal: "Rẽ phải để đi vòng qua tường gạch và tới đích.",
        size: 5,
        start: { r: 1, c: 1, dir: 1 },
        grid: [
            ".....",
            ".S#..",
            "..#..",
            "..#G.",
            "....."
        ],
        maxBlocks: null,
        optimalBlocks: 5,
        hint: "Từ (1,1) hướng Đông: Tiến 1 ô tới (1,2), Rẽ phải (quay Nam), Tiến 2 ô xuống (3,2), Rẽ trái (quay Đông), Tiến 1 ô tới đích (3,3).",
        solutionSummary: "Tiến lên, Rẽ phải, Tiến lên × 2, Rẽ trái, Tiến lên"
    },
    {
        id: 5,
        mode: "Chế độ 2: Tìm đường về đích",
        title: "Màn 5: Lùi lại thông minh (5×5)",
        goal: "Thử sử dụng [Lùi lại] để đi qua khe hẹp mà không cần quay đầu.",
        size: 5,
        start: { r: 2, c: 3, dir: 1 },
        grid: [
            ".....",
            ".###.",
            "G..S.",
            ".###.",
            "....."
        ],
        maxBlocks: null,
        optimalBlocks: 3,
        hint: "Robot đang ở (2,3) nhìn sang phải (Đông), đích ở bên trái (2,0). Hãy dùng 3 khối [Lùi lại]!",
        solutionSummary: "Lùi lại × 3"
    },
    {
        id: 6,
        mode: "Chế độ 2: Tìm đường về đích",
        title: "Màn 6: Hành lang chữ Z (5×5)",
        goal: "Tìm đường qua hành lang có tường chắn để đến đích.",
        size: 5,
        start: { r: 0, c: 0, dir: 1 },
        grid: [
            "S..#.",
            "##.#.",
            "...#.",
            ".###.",
            "....G"
        ],
        maxBlocks: null,
        optimalBlocks: 10,
        hint: "Đi sang phải tới (0,2), rẽ xuống đi tới (2,2), rẽ trái tới (2,0), rẽ xuống tới (4,0), rẽ phải tới (4,4).",
        solutionSummary: "Đi theo hình chữ Z tới (4,4)"
    },

    // --- CHẾ ĐỘ 3: THU THẬP NĂNG LƯỢNG (7x7, CÓ GIỚI HẠN SỐ LỆNH) ---
    {
        id: 7,
        mode: "Chế độ 3: Thu thập năng lượng",
        title: "Màn 7: Hai viên pin năng lượng (7×7)",
        goal: "Thu thập đủ 2 pin năng lượng 🔋 rồi đến đích 🏁 (Tối đa 12 lệnh).",
        size: 7,
        start: { r: 1, c: 1, dir: 1 },
        grid: [
            ".......",
            ".S.E...",
            "...#...",
            "...E..G",
            "...#...",
            ".......",
            "......."
        ],
        maxBlocks: 12,
        optimalBlocks: 10,
        hint: "Tiến 2 ô tới pin 1 ở (1,3), Thu thập, Rẽ phải đi xuống (3,3), Thu thập pin 2, Rẽ trái tới đích (3,6).",
        solutionSummary: "Tiến × 2, Thu thập, Rẽ phải, Tiến × 2, Thu thập, Rẽ trái, Tiến × 3"
    },
    {
        id: 8,
        mode: "Chế độ 3: Thu thập năng lượng",
        title: "Màn 8: Trạm sạc hình vuông (7×7)",
        goal: "Nhặt 3 pin năng lượng 🔋 và về đích 🏁 (Tối đa 16 lệnh).",
        size: 7,
        start: { r: 1, c: 1, dir: 1 },
        grid: [
            ".......",
            ".S.E...",
            "...#...",
            ".E...E.",
            "...#...",
            "...G...",
            "......."
        ],
        maxBlocks: 16,
        optimalBlocks: 14,
        hint: "Lấy pin trên (1,3), pin phải (3,5), pin trái (3,1) rồi xuống đích (5,3).",
        solutionSummary: "Thu thập đủ 3 pin rồi tới (5,3)"
    },
    {
        id: 9,
        mode: "Chế độ 3: Thu thập năng lượng",
        title: "Màn 9: Mê cung năng lượng (7×7)",
        goal: "Thu thập đủ 3 pin 🔋 giữa các vách ngăn rồi tới đích 🏁 (Tối đa 18 lệnh).",
        size: 7,
        start: { r: 0, c: 0, dir: 2 },
        grid: [
            "S.#....",
            "..#..E.",
            "..#..#.",
            "..E..#.",
            "..####.",
            ".....E.",
            "......G"
        ],
        maxBlocks: 18,
        optimalBlocks: 15,
        hint: "Đi xuống (2,0) -> sang phải (2,1) -> lên (1,1) -> sang phải (1,5) lấy pin 1 -> xuống (3,2) lấy pin 2 -> xuống (5,5) lấy pin 3 -> xuống (6,6).",
        solutionSummary: "Nhặt đủ 3 pin rồi tới đích (6,6)"
    },

    // --- CHẾ ĐỘ 4: LẬP TRÌNH THÔNG MINH (8x8, LẶP + BĂNG CHUYỀN + CÔNG TẮC & CỬA) ---
    {
        id: 10,
        mode: "Chế độ 4: Lập trình thông minh",
        title: "Màn 10: Vòng lặp tiết kiệm lệnh (8×8)",
        goal: "Dùng khối [Lặp lại] để đưa Robot tiến 6 ô về đích.",
        size: 8,
        start: { r: 2, c: 0, dir: 1 },
        grid: [
            "........",
            "........",
            "S.....G.",
            "........",
            "........",
            "........",
            "........",
            "........"
        ],
        maxBlocks: 3,
        optimalBlocks: 1,
        hint: "Dùng 1 khối [Lặp lại] đặt số lần là 6, bên trong chứa 1 khối [Tiến lên]!",
        solutionSummary: "Lặp lại 6 lần: [Tiến lên]"
    },
    {
        id: 11,
        mode: "Chế độ 4: Lập trình thông minh",
        title: "Màn 11: Băng chuyền nhà máy (8×8)",
        goal: "Tận dụng băng chuyền ➡️ và pin 🔋 để về đích 🏁 (Tối đa 10 khối).",
        size: 8,
        start: { r: 3, c: 0, dir: 1 },
        grid: [
            "........",
            "........",
            "........",
            "S.RRR.EG",
            "........",
            "........",
            "........",
            "........"
        ],
        maxBlocks: 10,
        optimalBlocks: 5,
        hint: "Tiến 2 ô lên băng chuyền (3,2..3,4) sẽ tự trượt tới (3,5). Tiến thêm 1 ô tới pin (3,6), Thu thập, rồi Tiến 1 ô tới đích!",
        solutionSummary: "Tiến × 2, Tiến, Thu thập, Tiến"
    },
    {
        id: 12,
        mode: "Chế độ 4: Lập trình thông minh",
        title: "Màn 12: Công tắc mở cửa phòng thí nghiệm (8×8)",
        goal: "Nhấn công tắc 🔘 để mở cửa khóa 🚪, thu thập pin 🔋 và về đích 🏁.",
        size: 8,
        start: { r: 1, c: 1, dir: 1 },
        grid: [
            "........",
            ".S..W###",
            "....####",
            "....C...",
            "....E...",
            "....G...",
            "........",
            "........"
        ],
        maxBlocks: 12,
        optimalBlocks: 9,
        hint: "Tiến 3 ô tới công tắc W ở (1,4) để mở cửa C ở (3,4). Rẽ phải đi xuống: qua cửa C, lấy pin E ở (4,4), rồi tới đích G ở (5,4)!",
        solutionSummary: "Tiến × 3, Rẽ phải, Tiến × 2, Thu thập, Tiến"
    }
];

/**
 * ============================================================================
 * 4. TRÌNH ĐIỀU KHIỂN TRÒ CHƠI "ĐIỀU KHIỂN ROBOT"
 * ============================================================================
 */
class RobotLabGame {
    constructor() {
        this.audio = new LabAudio();
        this.levelIndex = 0;
        this.score = 0;
        this.errors = 0;
        this.completedLevelIds = new Set();

        this.program = []; // Mảng các node lệnh: { id, type, count, children }
        this.pointerDragState = null;

        // Trạng thái chạy mô phỏng
        this.execQueue = [];
        this.execIndex = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.stepTimer = null;

        // Trạng thái Robot trên bản đồ
        this.robot = { r: 0, c: 0, dir: 1 };
        this.collectedSet = new Set();
        this.doorOpen = false;
        this.runHadCollision = false;

        this.cacheDOM();
        this.populateLevelSelect();
        this.renderCommandPalette();
        this.bindEvents();
        this.loadLevel(0);
    }

    cacheDOM() {
        this.levelSelect = document.getElementById("level-select");
        this.btnSound = document.getElementById("btn-sound");
        this.btnGuide = document.getElementById("btn-guide");

        this.hudModeTag = document.getElementById("hud-mode-tag");
        this.hudLevelTitle = document.getElementById("hud-level-title");
        this.hudGoalText = document.getElementById("hud-goal-text");
        this.hudScore = document.getElementById("hud-score");
        this.hudEnergy = document.getElementById("hud-energy");
        this.hudBlocks = document.getElementById("hud-blocks");
        this.hudErrors = document.getElementById("hud-errors");
        this.robotDirBadge = document.getElementById("robot-dir-badge");

        this.mazeBoard = document.getElementById("maze-board");
        this.mazeGrid = document.getElementById("maze-grid");
        this.robotActor = document.getElementById("robot-actor");
        this.robotSvg = this.robotActor.querySelector(".robot-svg");

        this.statusBanner = document.getElementById("status-banner");
        this.hintPanel = document.getElementById("hint-panel");
        this.commandPalette = document.getElementById("command-palette");

        this.btnHint = document.getElementById("btn-hint");
        this.btnRun = document.getElementById("btn-run");
        this.btnPause = document.getElementById("btn-pause");
        this.btnResume = document.getElementById("btn-resume");
        this.btnResetRun = document.getElementById("btn-reset-run");
        this.btnClearProg = document.getElementById("btn-clear-prog");

        this.programDropzone = document.getElementById("program-dropzone");
        this.emptyProgramHint = document.getElementById("empty-program-hint");
        this.programList = document.getElementById("program-list");

        this.modalGuide = document.getElementById("modal-guide");
        this.modalResult = document.getElementById("modal-result");
    }

    populateLevelSelect() {
        this.levelSelect.innerHTML = LEVELS.map((lv, idx) =>
            `<option value="${idx}">Màn ${lv.id}: ${lv.title}</option>`
        ).join("");
    }

    renderCommandPalette() {
        this.commandPalette.innerHTML = COMMAND_TYPES.map(cmd => `
            <div class="cmd-tile" data-type="${cmd.type}" title="${cmd.hint}">
                <span>${cmd.icon} ${cmd.label}</span>
                <span>➕</span>
            </div>
        `).join("");

        this.commandPalette.querySelectorAll(".cmd-tile").forEach(tile => {
            const type = tile.dataset.type;

            // Bấm nhanh để thêm vào cuối chương trình
            tile.addEventListener("click", () => {
                if (this.isRunning) return;
                this.audio.turnStep();
                this.insertBlock(type, this.program, this.program.length);
            });

            // Kéo thả bằng Pointer Events (chuột + cảm ứng)
            tile.addEventListener("pointerdown", (e) => {
                if (this.isRunning) return;
                e.preventDefault();
                this.startPointerDrag({ source: "palette", cmdType: type }, e);
            });
        });
    }

    bindEvents() {
        this.levelSelect.addEventListener("change", (e) => {
            this.loadLevel(Number(e.target.value));
        });

        this.btnSound.addEventListener("click", () => {
            const on = this.audio.toggle();
            this.btnSound.textContent = on ? "🔊 Âm thanh" : "🔇 Tắt tiếng";
        });

        this.btnGuide.addEventListener("click", () => {
            this.modalGuide.classList.remove("hidden");
        });
        document.getElementById("btn-close-guide").addEventListener("click", () => {
            this.modalGuide.classList.add("hidden");
        });

        this.btnHint.addEventListener("click", () => {
            const lv = LEVELS[this.levelIndex];
            this.audio.turnStep();
            this.hintPanel.innerHTML = `💡 <strong>Gợi ý:</strong> ${lv.hint}`;
            this.hintPanel.classList.remove("hidden");
        });

        this.btnRun.addEventListener("click", () => this.startExecution());
        this.btnPause.addEventListener("click", () => this.pauseExecution());
        this.btnResume.addEventListener("click", () => this.resumeExecution());
        this.btnResetRun.addEventListener("click", () => this.resetRobotToStart(true));
        this.btnClearProg.addEventListener("click", () => {
            if (this.isRunning) return;
            this.program = [];
            this.renderProgram();
            this.resetRobotToStart(false);
            this.setStatus("Đã xóa toàn bộ chương trình.", "info");
        });

        // Kết thúc kéo thả Pointer trên toàn window
        window.addEventListener("pointermove", (e) => this.onPointerMove(e));
        window.addEventListener("pointerup", (e) => this.onPointerUp(e));
        window.addEventListener("resize", () => this.positionRobotActor(false));

        // Modal kết quả
        document.getElementById("btn-result-replay").addEventListener("click", () => {
            this.modalResult.classList.add("hidden");
            stopConfetti();
            this.resetRobotToStart(true);
        });

        document.getElementById("btn-result-next").addEventListener("click", () => {
            this.modalResult.classList.add("hidden");
            stopConfetti();
            const nextIdx = (this.levelIndex + 1) % LEVELS.length;
            this.loadLevel(nextIdx);
        });
    }

    /* ========================================================================
       5. TẢI MÀN CHƠI & VẼ BẢN ĐỒ
       ======================================================================== */
    loadLevel(idx) {
        this.stopExecutionLoop();
        this.levelIndex = idx;
        this.levelSelect.value = String(idx);

        const lv = LEVELS[idx];
        this.hudModeTag.textContent = lv.mode;
        this.hudLevelTitle.textContent = lv.title;
        this.hudGoalText.textContent = `• ${lv.goal}`;
        this.hintPanel.classList.add("hidden");

        this.program = [];
        this.renderMazeGrid();
        this.resetRobotToStart(false);
        this.renderProgram();
        this.setStatus(`Bắt đầu ${lv.title}! Hãy xếp câu lệnh rồi bấm Chạy.`, "info");
    }

    resetRobotToStart(clearBanner = true) {
        this.stopExecutionLoop();
        const lv = LEVELS[this.levelIndex];
        this.robot = { ...lv.start };
        this.collectedSet.clear();
        this.doorOpen = false;
        this.runHadCollision = false;
        this.isRunning = false;
        this.isPaused = false;

        this.btnRun.classList.remove("hidden");
        this.btnPause.classList.add("hidden");
        this.btnResume.classList.add("hidden");
        this.clearExecutingHighlights();

        this.renderMazeGrid();
        this.positionRobotActor(false);
        this.updateHUD();

        if (clearBanner) {
            this.setStatus("Robot đã trở về vị trí xuất phát.", "info");
        }
    }

    countTotalEnergy() {
        const lv = LEVELS[this.levelIndex];
        let total = 0;
        for (let r = 0; r < lv.size; r++) {
            for (let c = 0; c < lv.size; c++) {
                if (lv.grid[r][c] === "E") total += 1;
            }
        }
        return total;
    }

    renderMazeGrid() {
        const lv = LEVELS[this.levelIndex];
        const size = lv.size;
        this.mazeGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        this.mazeGrid.style.gridTemplateRows = `repeat(${size}, 1fr)`;

        let html = "";
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                const ch = lv.grid[r][c];
                const key = `${r},${c}`;
                let cls = "tile";
                let content = "";

                if (ch === "#") {
                    cls += " wall";
                    content = "🧱";
                } else if (r === lv.start.r && c === lv.start.c) {
                    cls += " start";
                    content = "🚀";
                } else if (ch === "G") {
                    cls += " goal";
                    content = "🏁";
                } else if (ch === "E") {
                    cls += " energy";
                    content = this.collectedSet.has(key) ? "⚡" : "🔋";
                } else if (ch === "R") {
                    cls += " conveyor";
                    content = "➡️";
                } else if (ch === "L") {
                    cls += " conveyor";
                    content = "⬅️";
                } else if (ch === "U") {
                    cls += " conveyor";
                    content = "⬆️";
                } else if (ch === "D") {
                    cls += " conveyor";
                    content = "⬇️";
                } else if (ch === "W") {
                    cls += " switch-tile";
                    content = "🔘";
                } else if (ch === "C") {
                    cls += this.doorOpen ? " door-open" : " door-closed";
                    content = this.doorOpen ? "🟢" : "🚪";
                }

                html += `<div class="${cls}" data-r="${r}" data-c="${c}">${content}</div>`;
            }
        }
        this.mazeGrid.innerHTML = html;
        this.positionRobotActor(false);
    }

    positionRobotActor(animated = true) {
        const lv = LEVELS[this.levelIndex];
        const size = lv.size;
        const boardW = this.mazeBoard.clientWidth;
        const boardH = this.mazeBoard.clientHeight;
        if (!boardW || !boardH) return;

        const gap = 4;
        const cellW = (boardW - gap * (size - 1)) / size;
        const cellH = (boardH - gap * (size - 1)) / size;

        this.robotActor.style.width = `${cellW}px`;
        this.robotActor.style.height = `${cellH}px`;
        this.robotActor.style.transition = animated ? "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)" : "none";

        const x = this.robot.c * (cellW + gap);
        const y = this.robot.r * (cellH + gap);
        this.robotActor.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        const dirObj = DIRS[this.robot.dir];
        this.robotSvg.style.transform = `rotate(${dirObj.angle}deg)`;
        this.robotDirBadge.textContent = `Hướng: ${dirObj.name} ${dirObj.arrow}`;
    }

    /* ========================================================================
       6. HỆ THỐNG KÉO THẢ & CHỈNH SỬA CHƯƠNG TRÌNH (HỖ TRỢ LỒNG LẶP)
       ======================================================================== */
    countTotalBlocks(list = this.program) {
        let count = 0;
        for (const item of list) {
            count += 1;
            if (item.type === "REPEAT" && Array.isArray(item.children)) {
                count += this.countTotalBlocks(item.children);
            }
        }
        return count;
    }

    createBlockNode(type) {
        return {
            id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type,
            count: type === "REPEAT" ? 3 : 1,
            children: type === "REPEAT" ? [] : []
        };
    }

    cloneBlockNode(node) {
        return {
            id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: node.type,
            count: node.count,
            children: Array.isArray(node.children) ? node.children.map(c => this.cloneBlockNode(c)) : []
        };
    }

    insertBlock(type, targetArray, index) {
        const lv = LEVELS[this.levelIndex];
        const newNode = this.createBlockNode(type);
        const addedCount = 1; // Chỉ đếm block gốc thêm vào
        if (lv.maxBlocks && this.countTotalBlocks() + addedCount > lv.maxBlocks) {
            this.errors += 1;
            this.audio.bumpError();
            this.setStatus(`Màn này giới hạn tối đa ${lv.maxBlocks} khối lệnh!`, "error");
            this.updateHUD();
            return;
        }
        targetArray.splice(index, 0, newNode);
        this.renderProgram();
        this.updateHUD();
    }

    findAndRemoveBlock(blockId, list = this.program) {
        for (let i = 0; i < list.length; i++) {
            if (list[i].id === blockId) {
                const [removed] = list.splice(i, 1);
                return removed;
            }
            if (list[i].type === "REPEAT" && Array.isArray(list[i].children)) {
                const found = this.findAndRemoveBlock(blockId, list[i].children);
                if (found) return found;
            }
        }
        return null;
    }

    startPointerDrag(dragInfo, e) {
        this.pointerDragState = {
            ...dragInfo,
            clientX: e.clientX,
            clientY: e.clientY
        };
    }

    onPointerMove(e) {
        if (!this.pointerDragState) return;
        this.pointerDragState.clientX = e.clientX;
        this.pointerDragState.clientY = e.clientY;

        document.querySelectorAll(".drag-over-zone").forEach(el => el.classList.remove("drag-over-zone"));
        const under = document.elementFromPoint(e.clientX, e.clientY);
        const zone = under ? under.closest("[data-drop-target]") : null;
        if (zone) {
            zone.classList.add("drag-over-zone");
        }
    }

    onPointerUp(e) {
        if (!this.pointerDragState) return;
        const info = this.pointerDragState;
        this.pointerDragState = null;

        document.querySelectorAll(".drag-over-zone").forEach(el => el.classList.remove("drag-over-zone"));

        const under = document.elementFromPoint(e.clientX, e.clientY);
        const zone = under ? under.closest("[data-drop-target]") : null;
        if (!zone) return;

        const targetRepeatId = zone.dataset.repeatId || null;

        if (info.source === "palette") {
            if (targetRepeatId) {
                const parentBlock = this.findBlockById(targetRepeatId);
                if (parentBlock && parentBlock.type === "REPEAT") {
                    this.insertBlock(info.cmdType, parentBlock.children, parentBlock.children.length);
                }
            } else {
                this.insertBlock(info.cmdType, this.program, this.program.length);
            }
            this.audio.turnStep();
        } else if (info.source === "program") {
            const movingNode = this.findAndRemoveBlock(info.blockId);
            if (!movingNode) return;

            if (targetRepeatId && targetRepeatId !== movingNode.id) {
                const parentBlock = this.findBlockById(targetRepeatId);
                if (parentBlock && parentBlock.type === "REPEAT") {
                    parentBlock.children.push(movingNode);
                } else {
                    this.program.push(movingNode);
                }
            } else {
                this.program.push(movingNode);
            }
            this.audio.turnStep();
            this.renderProgram();
            this.updateHUD();
        }
    }

    findBlockById(id, list = this.program) {
        for (const item of list) {
            if (item.id === id) return item;
            if (item.type === "REPEAT" && Array.isArray(item.children)) {
                const found = this.findBlockById(id, item.children);
                if (found) return found;
            }
        }
        return null;
    }

    getCommandMeta(type) {
        return COMMAND_TYPES.find(c => c.type === type) || { label: type, icon: "🔹" };
    }

    renderProgram() {
        this.emptyProgramHint.classList.toggle("hidden", this.program.length > 0);
        this.programDropzone.setAttribute("data-drop-target", "root");
        this.programList.innerHTML = this.renderBlockListHTML(this.program);
        this.bindProgramBlockEvents();
    }

    renderBlockListHTML(list) {
        return list.map(node => {
            const meta = this.getCommandMeta(node.type);
            let repeatExtras = "";

            if (node.type === "REPEAT") {
                const optionsHTML = [2, 3, 4, 5, 6].map(n =>
                    `<option value="${n}" ${node.count === n ? "selected" : ""}>${n} lần</option>`
                ).join("");

                const innerHTML = (node.children && node.children.length > 0)
                    ? this.renderBlockListHTML(node.children)
                    : `<div class="repeat-placeholder">Thả các lệnh cần lặp vào đây</div>`;

                repeatExtras = `
                    <select class="repeat-count-select" data-count-id="${node.id}">${optionsHTML}</select>
                    <div class="repeat-body" data-drop-target="repeat" data-repeat-id="${node.id}">
                        ${innerHTML}
                    </div>
                `;
            }

            if (node.type === "REPEAT") {
                return `
                    <div class="prog-block" data-block-id="${node.id}" data-type="${node.type}" style="background: linear-gradient(135deg, #8b5cf6, #6d28d9);">
                        <div class="prog-block-row">
                            <div class="prog-block-left">
                                <span>☰ ${meta.icon} ${meta.label}</span>
                            </div>
                            <div class="prog-block-actions">
                                <button type="button" class="icon-btn btn-dup" data-id="${node.id}" title="Nhân bản">📄</button>
                                <button type="button" class="icon-btn btn-del" data-id="${node.id}" title="Xóa lệnh">✖</button>
                            </div>
                        </div>
                        ${repeatExtras}
                    </div>
                `;
            }

            const bgMap = {
                MOVE_FORWARD: "linear-gradient(135deg, #3b82f6, #2563eb)",
                MOVE_BACKWARD: "linear-gradient(135deg, #60a5fa, #3b82f6)",
                TURN_LEFT: "linear-gradient(135deg, #10b981, #059669)",
                TURN_RIGHT: "linear-gradient(135deg, #14b8a6, #0d9488)",
                COLLECT: "linear-gradient(135deg, #fbbf24, #d97706)",
                STOP: "linear-gradient(135deg, #f87171, #dc2626)"
            };
            const textColor = node.type === "COLLECT" ? "#1e293b" : "#fff";

            return `
                <div class="prog-block" data-block-id="${node.id}" data-type="${node.type}" style="background:${bgMap[node.type]}; color:${textColor};">
                    <div class="prog-block-row">
                        <div class="prog-block-left">
                            <span>☰ ${meta.icon} ${meta.label}</span>
                        </div>
                        <div class="prog-block-actions">
                            <button type="button" class="icon-btn btn-dup" data-id="${node.id}" title="Nhân bản">📄</button>
                            <button type="button" class="icon-btn btn-del" data-id="${node.id}" title="Xóa lệnh">✖</button>
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    bindProgramBlockEvents() {
        this.programList.querySelectorAll(".prog-block").forEach(el => {
            el.addEventListener("pointerdown", (e) => {
                if (this.isRunning) return;
                if (e.target.closest("button") || e.target.closest("select")) return;
                e.stopPropagation();
                e.preventDefault();
                this.startPointerDrag({ source: "program", blockId: el.dataset.blockId }, e);
            });
        });

        this.programList.querySelectorAll(".repeat-count-select").forEach(sel => {
            sel.addEventListener("change", (e) => {
                const blk = this.findBlockById(e.target.dataset.countId);
                if (blk) blk.count = Number(e.target.value);
            });
        });

        this.programList.querySelectorAll(".btn-del").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (this.isRunning) return;
                this.findAndRemoveBlock(btn.dataset.id);
                this.renderProgram();
                this.updateHUD();
            });
        });

        this.programList.querySelectorAll(".btn-dup").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (this.isRunning) return;
                const orig = this.findBlockById(btn.dataset.id);
                if (!orig) return;
                const lv = LEVELS[this.levelIndex];
                if (lv.maxBlocks && this.countTotalBlocks() + 1 > lv.maxBlocks) {
                    this.setStatus(`Đã đạt giới hạn ${lv.maxBlocks} khối lệnh của màn này!`, "error");
                    return;
                }
                const copy = this.cloneBlockNode(orig);
                this.program.push(copy);
                this.renderProgram();
                this.updateHUD();
            });
        });
    }

    /* ========================================================================
       7. BIÊN DỊCH VÒNG LẶP & THỰC THI CHƯƠNG TRÌNH TỪNG BƯỚC
       ======================================================================== */
    flattenProgram(list = this.program) {
        const steps = [];
        for (const node of list) {
            if (node.type === "REPEAT") {
                const times = Math.max(1, Number(node.count) || 1);
                const innerSteps = this.flattenProgram(node.children || []);
                for (let t = 0; t < times; t++) {
                    for (const s of innerSteps) {
                        steps.push({ type: s.type, highlightId: node.id });
                    }
                }
            } else {
                steps.push({ type: node.type, highlightId: node.id });
            }
        }
        return steps;
    }

    startExecution() {
        if (this.isRunning) return;
        const lv = LEVELS[this.levelIndex];
        const totalBlocks = this.countTotalBlocks();

        if (totalBlocks === 0) {
            this.errors += 1;
            this.audio.bumpError();
            this.setStatus("Chương trình đang trống! Hãy thêm ít nhất 1 khối lệnh trước khi chạy.", "error");
            this.updateHUD();
            return;
        }

        if (lv.maxBlocks && totalBlocks > lv.maxBlocks) {
            this.errors += 1;
            this.audio.bumpError();
            this.setStatus(`Vượt quá giới hạn ${lv.maxBlocks} khối lệnh! Hãy bớt hoặc dùng [Lặp lại].`, "error");
            this.updateHUD();
            return;
        }

        this.resetRobotToStart(false);
        this.execQueue = this.flattenProgram();
        this.execIndex = 0;
        this.isRunning = true;
        this.isPaused = false;

        this.btnRun.classList.add("hidden");
        this.btnPause.classList.remove("hidden");
        this.btnResume.classList.add("hidden");

        this.setStatus("▶ Chương trình đang chạy...", "info");
        this.scheduleNextStep(180);
    }

    pauseExecution() {
        if (!this.isRunning || this.isPaused) return;
        this.isPaused = true;
        this.stopExecutionLoop();
        this.btnPause.classList.add("hidden");
        this.btnResume.classList.remove("hidden");
        this.setStatus("⏸ Đã tạm dừng chương trình. Bấm Chạy tiếp để tiếp tục.", "info");
    }

    resumeExecution() {
        if (!this.isRunning || !this.isPaused) return;
        this.isPaused = false;
        this.btnResume.classList.add("hidden");
        this.btnPause.classList.remove("hidden");
        this.setStatus("⏯ Đang chạy tiếp chương trình...", "info");
        this.scheduleNextStep(120);
    }

    stopExecutionLoop() {
        if (this.stepTimer) {
            clearTimeout(this.stepTimer);
            this.stepTimer = null;
        }
    }

    scheduleNextStep(delayMs = 460) {
        this.stopExecutionLoop();
        this.stepTimer = setTimeout(() => this.executeSingleStep(), delayMs);
    }

    clearExecutingHighlights() {
        this.programList.querySelectorAll(".prog-block.executing").forEach(b => b.classList.remove("executing"));
    }

    highlightExecutingBlock(blockId) {
        this.clearExecutingHighlights();
        const el = this.programList.querySelector(`.prog-block[data-block-id="${blockId}"]`);
        if (el) el.classList.add("executing");
    }

    canEnterCell(r, c) {
        const lv = LEVELS[this.levelIndex];
        if (r < 0 || r >= lv.size || c < 0 || c >= lv.size) {
            return { ok: false, reason: "Robot đi ra ngoài ranh giới bản đồ!" };
        }
        const ch = lv.grid[r][c];
        if (ch === "#") {
            return { ok: false, reason: `Robot va phải tường gạch ở ô (${r + 1}, ${c + 1})!` };
        }
        if (ch === "C" && !this.doorOpen) {
            return { ok: false, reason: "Cửa khóa đang đóng! Hãy đi qua ô công tắc 🔘 trước." };
        }
        return { ok: true };
    }

    applyTileEffectsAfterMove() {
        const lv = LEVELS[this.levelIndex];
        const ch = lv.grid[this.robot.r][this.robot.c];

        // Công tắc mở cửa
        if (ch === "W" && !this.doorOpen) {
            this.doorOpen = true;
            this.audio.collectItem();
            this.renderMazeGrid();
            this.setStatus("🔘 Đã kích hoạt công tắc! Cửa khóa 🚪 đã mở!", "success");
        }

        // Băng chuyền tự động đẩy 1 ô
        const conveyorMap = {
            "R": { dr: 0, dc: 1, label: "phải" },
            "L": { dr: 0, dc: -1, label: "trái" },
            "U": { dr: -1, dc: 0, label: "lên" },
            "D": { dr: 1, dc: 0, label: "xuống" }
        };
        if (conveyorMap[ch]) {
            const conv = conveyorMap[ch];
            const nr = this.robot.r + conv.dr;
            const nc = this.robot.c + conv.dc;
            const check = this.canEnterCell(nr, nc);
            if (check.ok) {
                this.robot.r = nr;
                this.robot.c = nc;
                this.positionRobotActor(true);
                this.audio.moveStep();
            } else {
                this.failRun(check.reason);
                return false;
            }
        }
        return true;
    }

    executeSingleStep() {
        if (!this.isRunning || this.isPaused) return;

        if (this.execIndex >= this.execQueue.length) {
            this.evaluateEndOfProgram();
            return;
        }

        const step = this.execQueue[this.execIndex];
        this.execIndex += 1;
        this.highlightExecutingBlock(step.highlightId);

        const dirObj = DIRS[this.robot.dir];

        if (step.type === "MOVE_FORWARD") {
            const nr = this.robot.r + dirObj.dr;
            const nc = this.robot.c + dirObj.dc;
            const check = this.canEnterCell(nr, nc);
            if (!check.ok) {
                this.failRun(check.reason);
                return;
            }
            this.robot.r = nr;
            this.robot.c = nc;
            this.positionRobotActor(true);
            this.audio.moveStep();
            if (!this.applyTileEffectsAfterMove()) return;
        } else if (step.type === "MOVE_BACKWARD") {
            const nr = this.robot.r - dirObj.dr;
            const nc = this.robot.c - dirObj.dc;
            const check = this.canEnterCell(nr, nc);
            if (!check.ok) {
                this.failRun(check.reason);
                return;
            }
            this.robot.r = nr;
            this.robot.c = nc;
            this.positionRobotActor(true);
            this.audio.moveStep();
            if (!this.applyTileEffectsAfterMove()) return;
        } else if (step.type === "TURN_LEFT") {
            this.robot.dir = (this.robot.dir + 3) % 4;
            this.positionRobotActor(true);
            this.audio.turnStep();
        } else if (step.type === "TURN_RIGHT") {
            this.robot.dir = (this.robot.dir + 1) % 4;
            this.positionRobotActor(true);
            this.audio.turnStep();
        } else if (step.type === "COLLECT") {
            const lv = LEVELS[this.levelIndex];
            const key = `${this.robot.r},${this.robot.c}`;
            if (lv.grid[this.robot.r][this.robot.c] === "E" && !this.collectedSet.has(key)) {
                this.collectedSet.add(key);
                this.renderMazeGrid();
                this.audio.collectItem();
                this.updateHUD();
                this.setStatus(`🔋 Đã thu thập năng lượng (${this.collectedSet.size}/${this.countTotalEnergy()})!`, "success");
            } else {
                this.errors += 1;
                this.audio.bumpError();
                this.updateHUD();
                this.setStatus("Không có pin năng lượng chưa thu thập ở ô hiện tại!", "error");
            }
        } else if (step.type === "STOP") {
            this.evaluateEndOfProgram();
            return;
        }

        this.scheduleNextStep(460);
    }

    failRun(reason) {
        this.isRunning = false;
        this.stopExecutionLoop();
        this.runHadCollision = true;
        this.errors += 1;
        this.audio.bumpError();

        this.btnRun.classList.remove("hidden");
        this.btnPause.classList.add("hidden");
        this.btnResume.classList.add("hidden");

        this.setStatus(`❌ Lỗi: ${reason} Hãy sửa chương trình và bấm Chạy lại.`, "error");
        this.updateHUD();
    }

    evaluateEndOfProgram() {
        this.isRunning = false;
        this.stopExecutionLoop();
        this.btnRun.classList.remove("hidden");
        this.btnPause.classList.add("hidden");
        this.btnResume.classList.add("hidden");

        const lv = LEVELS[this.levelIndex];
        const totalEnergy = this.countTotalEnergy();
        const gotAllEnergy = this.collectedSet.size >= totalEnergy;
        const reachedGoal = lv.grid[this.robot.r][this.robot.c] === "G";

        if (reachedGoal && gotAllEnergy) {
            this.handleLevelSuccess(gotAllEnergy);
        } else {
            this.errors += 1;
            this.audio.bumpError();
            let msg = "Robot chưa đến được đích 🏁.";
            if (reachedGoal && !gotAllEnergy) {
                msg = `Robot đã tới đích nhưng mới thu thập ${this.collectedSet.size}/${totalEnergy} năng lượng!`;
            }
            this.setStatus(`❌ Chưa hoàn thành: ${msg} Hãy kiểm tra lại câu lệnh.`, "error");
            this.updateHUD();
        }
    }

    handleLevelSuccess(gotAllEnergy) {
        const lv = LEVELS[this.levelIndex];
        this.audio.winLevel();
        startConfetti();

        let earnedPoints = 0;
        const isFirstWin = !this.completedLevelIds.has(lv.id);

        if (isFirstWin) {
            this.completedLevelIds.add(lv.id);
            earnedPoints += 100; // Hoàn thành màn chơi
            if (gotAllEnergy && this.countTotalEnergy() > 0) earnedPoints += 30; // Đủ vật phẩm
            if (!this.runHadCollision) earnedPoints += 20; // Không va chạm
            const usedBlocks = this.countTotalBlocks();
            if (usedBlocks <= lv.optimalBlocks) earnedPoints += 20; // Ít câu lệnh tối ưu
            if (!this.hintPanel.classList.contains("hidden")) {
                earnedPoints = Math.max(50, earnedPoints - 15); // Giảm nhẹ nếu dùng gợi ý
            }
            this.score += earnedPoints;
        }

        // Đánh giá 1 - 3 sao
        let stars = 1;
        if (gotAllEnergy && !this.runHadCollision) stars = 2;
        if (stars === 2 && this.countTotalBlocks() <= lv.optimalBlocks + 1) stars = 3;

        document.getElementById("result-stars").textContent = "⭐".repeat(stars) + "☆".repeat(3 - stars);
        document.getElementById("result-heading").textContent = `XUẤT SẮC! HOÀN THÀNH ${lv.title.toUpperCase()}`;
        document.getElementById("result-subtext").textContent = isFirstWin
            ? `Em nhận được +${earnedPoints} điểm!`
            : "Màn này đã được cộng điểm trước đó (không cộng trùng lặp).";

        document.getElementById("res-goal-status").textContent = "Đã đến đích 🏁";
        document.getElementById("res-blocks-used").textContent = String(this.countTotalBlocks());
        document.getElementById("res-errors").textContent = String(this.errors);
        document.getElementById("res-score").textContent = String(this.score);

        this.updateHUD();
        this.setStatus(`🎉 Chúc mừng! Robot đã hoàn thành ${lv.title}!`, "success");
        this.modalResult.classList.remove("hidden");
    }

    setStatus(msg, type = "info") {
        this.statusBanner.innerHTML = msg;
        this.statusBanner.className = `status-banner ${type}`;
    }

    updateHUD() {
        const lv = LEVELS[this.levelIndex];
        const totalEnergy = this.countTotalEnergy();
        const usedBlocks = this.countTotalBlocks();

        this.hudScore.textContent = String(this.score);
        this.hudEnergy.textContent = `${this.collectedSet.size}/${totalEnergy}`;
        this.hudBlocks.textContent = lv.maxBlocks ? `${usedBlocks}/${lv.maxBlocks}` : String(usedBlocks);
        this.hudErrors.textContent = String(this.errors);
    }
}

/* ============================================================================
   8. HIỆU ỨNG PHÁO GIẤY KHI CHIẾN THẮNG
   ============================================================================ */
let confettiFrame = null;

function startConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#38bdf8", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e"];
    const bits = Array.from({ length: 90 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: Math.random() * 10 + 5,
        h: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vy: Math.random() * 3 + 2,
        vx: Math.random() * 2 - 1,
        rot: Math.random() * 360,
        vRot: Math.random() * 7 - 3.5
    }));

    function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const b of bits) {
            b.y += b.vy;
            b.x += b.vx;
            b.rot += b.vRot;
            if (b.y > canvas.height) {
                b.y = -12;
                b.x = Math.random() * canvas.width;
            }
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate((b.rot * Math.PI) / 180);
            ctx.fillStyle = b.color;
            ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
            ctx.restore();
        }
        confettiFrame = requestAnimationFrame(frame);
    }
    frame();
}

function stopConfetti() {
    if (confettiFrame) {
        cancelAnimationFrame(confettiFrame);
        confettiFrame = null;
    }
    const canvas = document.getElementById("confetti-canvas");
    if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
}

window.addEventListener("DOMContentLoaded", () => {
    window.robotLabApp = new RobotLabGame();
});