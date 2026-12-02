/**
 * ============================================================================
 * 1. DỮ LIỆU TỪ KHÓA THEO CHỦ ĐỀ (HỖ TRỢ TIẾNG VIỆT CÓ DẤU)
 * ============================================================================
 */
const TOPICS_DATA = [
    {
        id: "informatics",
        name: "Tin học",
        icon: "💻",
        words: ["MÁY TÍNH", "BÀN PHÍM", "CHUỘT", "MÀN HÌNH", "INTERNET", "PHẦN MỀM", "THƯ MỤC", "MẬT KHẨU", "LẬP TRÌNH", "DỮ LIỆU", "MÁY IN", "TAI NGHE"]
    },
    {
        id: "math",
        name: "Toán học",
        icon: "📐",
        words: ["HÌNH VUÔNG", "TAM GIÁC", "HÌNH TRÒN", "PHÉP CỘNG", "PHÉP TRỪ", "PHÉP NHÂN", "PHÉP CHIA", "PHÂN SỐ", "GÓC VUÔNG", "THƯỚC KẺ", "CHU VI", "DIỆN TÍCH"]
    },
    {
        id: "vietnamese",
        name: "Tiếng Việt",
        icon: "📖",
        words: ["DANH TỪ", "ĐỘNG TỪ", "TÍNH TỪ", "TỪ LÁY", "TỪ GHÉP", "SO SÁNH", "NHÂN HÓA", "CA DAO", "TỤC NGỮ", "CỔ TÍCH", "CHÍNH TẢ", "TẬP ĐỌC"]
    },
    {
        id: "science",
        name: "Khoa học",
        icon: "🔬",
        words: ["MẶT TRỜI", "TRÁI ĐẤT", "MẶT TRĂNG", "KHÔNG KHÍ", "QUANG HỢP", "NAM CHÂM", "CẦU VỒNG", "NHIỆT KẾ", "TÁI CHẾ", "NĂNG LƯỢNG", "ĐIỆN NĂNG", "NÚI LỬA"]
    },
    {
        id: "animals",
        name: "Động vật",
        icon: "🦁",
        words: ["SƯ TỬ", "CÁ HEO", "CÁNH CỤT", "HƯƠU CAO CỔ", "CON VOI", "CHIM CÔNG", "CON ONG", "CÚ MÈO", "CHUỘT TÚI", "LẠC ĐÀ", "CON RÙA", "CON BƯỚM"]
    },
    {
        id: "plants",
        name: "Thực vật",
        icon: "🌻",
        words: ["HOA HỒNG", "HOA SEN", "HƯỚNG DƯƠNG", "CÂY TRE", "CÂY DỪA", "HOA ĐÀO", "HOA MAI", "CÂY PHƯỢNG", "LÁ XANH", "RỄ CÂY", "HẠT GIỐNG", "CÂY BÀNG"]
    },
    {
        id: "objects",
        name: "Đồ vật",
        icon: "🎒",
        words: ["CẶP SÁCH", "BÚT CHÌ", "CỤC TẨY", "QUYỂN VỞ", "ĐỒNG HỒ", "CÁI BÀN", "CÁI GHẾ", "ĐÈN HỌC", "BÌNH NƯỚC", "KÉO THỦ CÔNG", "HỘP BÚT", "BẢNG ĐEN"]
    },
    {
        id: "jobs",
        name: "Nghề nghiệp",
        icon: "👩‍⚕️",
        words: ["GIÁO VIÊN", "BÁC SĨ", "KỸ SƯ", "CÔNG AN", "CỨU HỎA", "PHI CÔNG", "HỌA SĨ", "ĐẦU BẾP", "NÔNG DÂN", "CA SĨ", "THỢ MỘC", "BỘ ĐỘI"]
    }
];

const LEVELS_DATA = [
    { id: "easy",      name: "Dễ",         size: 8,  wordCount: 5,  maxWordLen: 7  },
    { id: "medium",    name: "Trung bình", size: 10, wordCount: 7,  maxWordLen: 9  },
    { id: "hard",      name: "Khó",        size: 12, wordCount: 9,  maxWordLen: 11 },
    { id: "challenge", name: "Thử thách",  size: 15, wordCount: 12, maxWordLen: 14 }
];

// Bảng chữ cái tiếng Việt dùng để điền ngẫu nhiên các ô trống
const VIETNAMESE_ALPHABET = "AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXYÁÀẢÃẠÉÈẺẼẸÍÌỈĨỊÓÒỎÕỌÚÙỦŨỤÝỲỶỸỴ";

// Bảng màu dịu mắt tô cho các từ đã tìm thấy
const FOUND_PALETTE = [
    { bg: "#bbf7d0", line: "rgba(34, 197, 94, 0.45)" },
    { bg: "#bfdbfe", line: "rgba(59, 130, 246, 0.45)" },
    { bg: "#fbcfe8", line: "rgba(236, 72, 153, 0.42)" },
    { bg: "#fde68a", line: "rgba(245, 158, 11, 0.45)" },
    { bg: "#ddd6fe", line: "rgba(139, 92, 246, 0.45)" },
    { bg: "#fed7aa", line: "rgba(249, 115, 22, 0.45)" },
    { bg: "#a5f3fc", line: "rgba(6, 182, 212, 0.45)" },
    { bg: "#fecdd3", line: "rgba(244, 63, 94, 0.42)" }
];

// 8 hướng hợp lệ: [deltaRow, deltaCol]
const DIRECTIONS_8 = [
    [0, 1],   // 1. Trái sang phải
    [0, -1],  // 2. Phải sang trái
    [1, 0],   // 3. Trên xuống dưới
    [-1, 0],  // 4. Dưới lên trên
    [1, 1],   // 5. Chéo xuống phải
    [1, -1],  // 6. Chéo xuống trái
    [-1, 1],  // 7. Chéo lên phải
    [-1, -1]  // 8. Chéo lên trái
];

/**
 * ============================================================================
 * 2. HỆ THỐNG ÂM THANH WEB AUDIO API (KHÔNG CẦN FILE NGOÀI)
 * ============================================================================
 */
class SoundSystem {
    constructor() {
        this.enabled = true;
        this.ctx = null;
    }

    ensureContext() {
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
            this.ensureContext();
            this.playTone(520, 0.08, "sine", 0.14);
        }
        return this.enabled;
    }

    playTone(freq, duration, type = "sine", volume = 0.18, delay = 0) {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const startTime = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
    }

    playSelectTick(stepIndex = 0) {
        const pitch = 360 + Math.min(stepIndex, 12) * 28;
        this.playTone(pitch, 0.055, "sine", 0.1);
    }

    playWordFound() {
        this.playTone(523.25, 0.12, "triangle", 0.22, 0);
        this.playTone(659.25, 0.12, "triangle", 0.22, 0.08);
        this.playTone(783.99, 0.22, "triangle", 0.25, 0.16);
    }

    playWrong() {
        this.playTone(230, 0.14, "sawtooth", 0.1, 0);
        this.playTone(185, 0.18, "sawtooth", 0.1, 0.1);
    }

    playVictory() {
        const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
        const times = [0, 0.11, 0.22, 0.34, 0.48, 0.62];
        const durs  = [0.11, 0.11, 0.11, 0.15, 0.13, 0.42];
        notes.forEach((n, i) => this.playTone(n, durs[i], "triangle", 0.24, times[i]));
    }
}

/**
 * ============================================================================
 * 3. LỚP ĐIỀU KHIỂN TRÒ CHƠI SĂN TÌM TỪ KHÓA
 * ============================================================================
 */
class WordSearchGame {
    constructor() {
        this.sound = new SoundSystem();

        this.config = {
            topicId: TOPICS_DATA[0].id,
            levelId: LEVELS_DATA[0].id,
            timeLimit: 180
        };

        this.state = {
            gridSize: 8,
            grid: [],
            placedWords: [],
            foundWordIds: new Set(),
            score: 0,
            hintsLeft: 3,
            elapsedSeconds: 0,
            remainingSeconds: 180,
            timerId: null,
            hintTimeoutId: null,
            isPaused: false,
            isGameOver: false,
            isDragging: false,
            startCell: null,
            selectedCells: []
        };

        this.cacheDOM();
        this.renderSetupChoices();
        this.bindEvents();
    }

    cacheDOM() {
        this.setupPanel = document.getElementById("setup-panel");
        this.gameWorkspace = document.getElementById("game-workspace");
        this.topicListEl = document.getElementById("topic-list");
        this.levelListEl = document.getElementById("level-list");
        this.customWordsInput = document.getElementById("custom-words-input");
        this.customWordsStatus = document.getElementById("custom-words-status");
        this.timeLimitSelect = document.getElementById("time-limit-select");

        this.btnHeaderStart = document.getElementById("btn-header-start");
        this.btnStartGame = document.getElementById("btn-start-game");
        this.btnHint = document.getElementById("btn-hint");
        this.hintCountEl = document.getElementById("hint-count");
        this.btnPause = document.getElementById("btn-pause");
        this.btnResume = document.getElementById("btn-resume");
        this.btnReplay = document.getElementById("btn-replay");
        this.btnSound = document.getElementById("btn-sound");
        this.btnChangeTopic = document.getElementById("btn-change-topic");

        this.hudScore = document.getElementById("hud-score");
        this.hudTimeBox = document.getElementById("hud-time-box");
        this.hudTimeLabel = document.getElementById("hud-time-label");
        this.hudTime = document.getElementById("hud-time");
        this.hudFound = document.getElementById("hud-found");
        this.hudTotal = document.getElementById("hud-total");
        this.feedbackBanner = document.getElementById("feedback-banner");

        this.wordBoard = document.getElementById("word-board");
        this.selectionSvg = document.getElementById("selection-svg");
        this.gridCellsEl = document.getElementById("grid-cells");
        this.pauseOverlay = document.getElementById("pause-overlay");
        this.currentTopicTitle = document.getElementById("current-topic-title");
        this.currentLevelBadge = document.getElementById("current-level-badge");
        this.wordListEl = document.getElementById("word-list");

        this.resultModal = document.getElementById("result-modal");
        this.resultEmoji = document.getElementById("result-emoji");
        this.resultTitle = document.getElementById("result-title");
        this.resultMessage = document.getElementById("result-message");
        this.resScore = document.getElementById("res-score");
        this.resTime = document.getElementById("res-time");
        this.resWords = document.getElementById("res-words");
        this.btnModalReplay = document.getElementById("btn-modal-replay");
        this.btnModalMenu = document.getElementById("btn-modal-menu");
    }

    renderSetupChoices() {
        this.topicListEl.innerHTML = TOPICS_DATA.map(topic => `
            <div class="topic-item ${topic.id === this.config.topicId ? "active" : ""}" data-topic="${topic.id}">
                <span class="t-icon">${topic.icon}</span>
                <span class="t-name">${topic.name}</span>
            </div>
        `).join("");

        this.levelListEl.innerHTML = LEVELS_DATA.map(lvl => `
            <div class="level-item ${lvl.id === this.config.levelId ? "active" : ""}" data-level="${lvl.id}">
                <strong>${lvl.name} (${lvl.size} × ${lvl.size})</strong>
                <span>${lvl.wordCount} từ khóa</span>
            </div>
        `).join("");
    }

    bindEvents() {
        this.topicListEl.addEventListener("click", (e) => {
            const item = e.target.closest("[data-topic]");
            if (!item) return;
            this.config.topicId = item.dataset.topic;
            this.renderSetupChoices();
            this.sound.playTone(440, 0.06, "sine", 0.12);
        });

        this.levelListEl.addEventListener("click", (e) => {
            const item = e.target.closest("[data-level]");
            if (!item) return;
            this.config.levelId = item.dataset.level;
            this.renderSetupChoices();
            this.sound.playTone(490, 0.06, "sine", 0.12);
        });

        this.customWordsInput.addEventListener("input", () => {
            const parsed = this.parseCustomWords(this.customWordsInput.value);
            if (parsed.length > 0) {
                this.customWordsStatus.textContent = `Đã nhận diện ${parsed.length} từ khóa tùy chỉnh hợp lệ.`;
                this.customWordsStatus.style.color = "#059669";
            } else {
                this.customWordsStatus.textContent = "Để trống nếu dùng chủ đề có sẵn phía trên.";
                this.customWordsStatus.style.color = "#64748b";
            }
        });

        const handleStart = () => {
            this.sound.ensureContext();
            this.config.timeLimit = Number(this.timeLimitSelect.value);
            this.startNewGame();
        };

        this.btnHeaderStart.addEventListener("click", handleStart);
        this.btnStartGame.addEventListener("click", handleStart);
        this.btnReplay.addEventListener("click", () => this.startNewGame());
        this.btnModalReplay.addEventListener("click", () => this.startNewGame());

        const backToSetup = () => {
            this.stopTimers();
            stopConfetti();
            this.resultModal.classList.add("hidden");
            this.gameWorkspace.classList.add("hidden");
            this.setupPanel.classList.remove("hidden");
            this.btnHeaderStart.classList.remove("hidden");
        };

        this.btnChangeTopic.addEventListener("click", backToSetup);
        this.btnModalMenu.addEventListener("click", backToSetup);

        this.btnPause.addEventListener("click", () => this.setPaused(true));
        this.btnResume.addEventListener("click", () => this.setPaused(false));

        this.btnHint.addEventListener("click", () => this.useHint());

        this.btnSound.addEventListener("click", () => {
            const isOn = this.sound.toggle();
            this.btnSound.innerHTML = isOn ? "<span>🔊 Âm thanh</span>" : "<span>🔇 Tắt tiếng</span>";
            this.btnSound.classList.toggle("muted", !isOn);
        });

        // POINTER EVENTS CHO THAO TÁC KÉO MƯỢT MÀ TRÊN CHUỘT VÀ CẢM ỨNG
        this.wordBoard.addEventListener("pointerdown", (e) => this.onPointerDown(e));
        window.addEventListener("pointermove", (e) => this.onPointerMove(e));
        window.addEventListener("pointerup", (e) => this.onPointerUp(e));
        window.addEventListener("pointercancel", (e) => this.onPointerUp(e));
        window.addEventListener("resize", () => this.redrawAllSvgLines());
    }

    /**
     * Chuẩn hóa tiếng Việt có dấu (Unicode NFC + chữ hoa)
     */
    normalizeDisplayWord(raw) {
        return raw.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleUpperCase("vi-VN");
    }

    normalizeBoardWord(displayWord) {
        return displayWord.normalize("NFC").replace(/\s+/g, "").toLocaleUpperCase("vi-VN");
    }

    parseCustomWords(rawText) {
        if (!rawText || !rawText.trim()) return [];
        const parts = rawText.split(/[,;\n]+/);
        const uniqueMap = new Map();

        for (const p of parts) {
            const display = this.normalizeDisplayWord(p);
            const clean = this.normalizeBoardWord(display);
            if (clean.length >= 2 && clean.length <= 15 && !uniqueMap.has(clean)) {
                uniqueMap.set(clean, { display, clean });
            }
        }
        return Array.from(uniqueMap.values());
    }

    shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    /**
     * ========================================================================
     * 4. THUẬT TOÁN TẠO BẢNG CHỮ CÁI (ĐẢM BẢO 100% ĐẶT THÀNH CÔNG TỪ KHÓA)
     * ========================================================================
     */
    startNewGame() {
        this.stopTimers();
        stopConfetti();
        this.resultModal.classList.add("hidden");
        this.pauseOverlay.classList.add("hidden");

        const level = LEVELS_DATA.find(l => l.id === this.config.levelId) || LEVELS_DATA[0];
        const topic = TOPICS_DATA.find(t => t.id === this.config.topicId) || TOPICS_DATA[0];

        let candidateWords = this.parseCustomWords(this.customWordsInput.value);
        let activeTopicTitle = "✏️ Từ khóa tùy chỉnh";

        if (candidateWords.length === 0) {
            activeTopicTitle = `${topic.icon} Chủ đề: ${topic.name}`;
            const validTopicWords = topic.words
                .map(w => {
                    const display = this.normalizeDisplayWord(w);
                    return { display, clean: this.normalizeBoardWord(display) };
                })
                .filter(w => w.clean.length <= level.maxWordLen);

            candidateWords = this.shuffleArray(validTopicWords).slice(0, level.wordCount);
        } else {
            candidateWords = candidateWords
                .filter(w => w.clean.length <= level.size)
                .slice(0, Math.min(candidateWords.length, 15));
        }

        // Sắp xếp từ dài đặt trước để tối ưu không gian lưới
        candidateWords.sort((a, b) => b.clean.length - a.clean.length);

        const boardResult = this.generateVerifiedBoard(level.size, candidateWords);

        this.state = {
            gridSize: level.size,
            grid: boardResult.grid,
            placedWords: boardResult.placedWords,
            foundWordIds: new Set(),
            score: 0,
            hintsLeft: 3,
            elapsedSeconds: 0,
            remainingSeconds: this.config.timeLimit,
            timerId: null,
            hintTimeoutId: null,
            isPaused: false,
            isGameOver: false,
            isDragging: false,
            startCell: null,
            selectedCells: []
        };

        this.setupPanel.classList.add("hidden");
        this.btnHeaderStart.classList.add("hidden");
        this.gameWorkspace.classList.remove("hidden");

        this.currentTopicTitle.textContent = activeTopicTitle;
        this.currentLevelBadge.textContent = `${level.name} (${level.size} × ${level.size})`;
        this.hudTimeBox.classList.remove("warning");
        this.setFeedback("✨ Kéo chuột hoặc lướt ngón tay qua các chữ cái thẳng hàng để nối thành từ khóa!", "normal");

        this.renderBoard();
        this.renderWordList();
        this.updateHUD();
        this.startTimer();
    }

    generateVerifiedBoard(size, wordObjects) {
        let bestPlaced = [];
        let bestGrid = null;

        for (let attempt = 0; attempt < 25; attempt++) {
            const grid = Array.from({ length: size }, () => Array(size).fill(""));
            const placed = [];

            const ordered = attempt === 0 ? wordObjects : this.shuffleArray(wordObjects);

            const backtrack = (idx) => {
                if (idx >= ordered.length) return true;
                const wordObj = ordered[idx];
                const chars = Array.from(wordObj.clean);

                const placements = [];
                for (let r = 0; r < size; r++) {
                    for (let c = 0; c < size; c++) {
                        for (const [dr, dc] of DIRECTIONS_8) {
                            const endR = r + dr * (chars.length - 1);
                            const endC = c + dc * (chars.length - 1);
                            if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

                            let canPlace = true;
                            let overlapScore = 0;
                            const cells = [];

                            for (let k = 0; k < chars.length; k++) {
                                const nr = r + dr * k;
                                const nc = c + dc * k;
                                const existing = grid[nr][nc];
                                if (existing !== "" && existing !== chars[k]) {
                                    canPlace = false;
                                    break;
                                }
                                if (existing === chars[k]) overlapScore += 2;
                                cells.push({ r: nr, c: nc });
                            }

                            if (canPlace) {
                                placements.push({ r, c, dr, dc, cells, score: overlapScore + Math.random() });
                            }
                        }
                    }
                }

                // Ưu tiên các vị trí có giao cắt chữ cái giống nhau + ngẫu nhiên
                placements.sort((a, b) => b.score - a.score);

                for (const p of placements) {
                    const changed = [];
                    for (let k = 0; k < chars.length; k++) {
                        const { r, c } = p.cells[k];
                        if (grid[r][c] === "") {
                            grid[r][c] = chars[k];
                            changed.push({ r, c });
                        }
                    }

                    placed.push({
                        id: `word_${idx}`,
                        display: wordObj.display,
                        clean: wordObj.clean,
                        cells: p.cells,
                        color: FOUND_PALETTE[idx % FOUND_PALETTE.length]
                    });

                    if (backtrack(idx + 1)) return true;

                    placed.pop();
                    for (const pos of changed) {
                        grid[pos.r][pos.c] = "";
                    }
                }

                return false;
            };

            if (backtrack(0)) {
                bestGrid = grid;
                bestPlaced = placed;
                break;
            }
        }

        // Trường hợp cực hiếm nếu giáo viên nhập quá nhiều từ quá dài cho bảng nhỏ
        if (!bestGrid) {
            bestGrid = Array.from({ length: size }, () => Array(size).fill(""));
            bestPlaced = [];
            wordObjects.forEach((wordObj, idx) => {
                const chars = Array.from(wordObj.clean);
                for (let r = 0; r < size; r++) {
                    let ok = false;
                    for (let c = 0; c < size; c++) {
                        for (const [dr, dc] of DIRECTIONS_8) {
                            const endR = r + dr * (chars.length - 1);
                            const endC = c + dc * (chars.length - 1);
                            if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
                            const cells = [];
                            let valid = true;
                            for (let k = 0; k < chars.length; k++) {
                                const nr = r + dr * k;
                                const nc = c + dc * k;
                                if (bestGrid[nr][nc] !== "" && bestGrid[nr][nc] !== chars[k]) {
                                    valid = false;
                                    break;
                                }
                                cells.push({ r: nr, c: nc });
                            }
                            if (valid) {
                                cells.forEach((pos, k) => { bestGrid[pos.r][pos.c] = chars[k]; });
                                bestPlaced.push({
                                    id: `word_${idx}`,
                                    display: wordObj.display,
                                    clean: wordObj.clean,
                                    cells,
                                    color: FOUND_PALETTE[idx % FOUND_PALETTE.length]
                                });
                                ok = true;
                                break;
                            }
                        }
                        if (ok) break;
                    }
                    if (ok) break;
                }
            });
        }

        // Điền chữ cái ngẫu nhiên vào các ô trống còn lại
        const alphabetChars = Array.from(VIETNAMESE_ALPHABET);
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (bestGrid[r][c] === "") {
                    bestGrid[r][c] = alphabetChars[Math.floor(Math.random() * alphabetChars.length)];
                }
            }
        }

        return { grid: bestGrid, placedWords: bestPlaced };
    }

    /**
     * ========================================================================
     * 5. HIỂN THỊ BẢNG CHỮ CÁI & DANH SÁCH TỪ KHÓA
     * ========================================================================
     */
    renderBoard() {
        const size = this.state.gridSize;
        this.gridCellsEl.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        this.gridCellsEl.style.gridTemplateRows = `repeat(${size}, 1fr)`;

        const fontSizeMap = { 8: "clamp(1.15rem, 3.2vw, 1.7rem)", 10: "clamp(1rem, 2.6vw, 1.45rem)", 12: "clamp(0.88rem, 2.1vw, 1.25rem)", 15: "clamp(0.75rem, 1.7vw, 1.05rem)" };
        const cellFontSize = fontSizeMap[size] || "1.2rem";

        let html = "";
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                html += `<div class="letter-cell" data-r="${r}" data-c="${c}" style="font-size: ${cellFontSize};">${this.state.grid[r][c]}</div>`;
            }
        }
        this.gridCellsEl.innerHTML = html;
        this.selectionSvg.innerHTML = "";
    }

    renderWordList() {
        this.wordListEl.innerHTML = this.state.placedWords.map(w => {
            const isFound = this.state.foundWordIds.has(w.id);
            return `
                <li class="word-item ${isFound ? "completed" : ""}" id="listitem-${w.id}">
                    <span>${w.display}</span>
                    <span class="word-status">${isFound ? "✅ Đã tìm" : `${Array.from(w.clean).length} chữ`}</span>
                </li>
            `;
        }).join("");
    }

    getCellElement(r, c) {
        return this.gridCellsEl.querySelector(`.letter-cell[data-r="${r}"][data-c="${c}"]`);
    }

    /**
     * ========================================================================
     * 6. CƠ CHẾ KÉO CHUỘT & CẢM ỨNG POINTER EVENTS (8 HƯỚNG HỢP LỆ)
     * ========================================================================
     */
    getCellFromPoint(clientX, clientY) {
        const el = document.elementFromPoint(clientX, clientY);
        if (!el) return null;
        const cell = el.closest(".letter-cell");
        if (!cell || !this.gridCellsEl.contains(cell)) return null;
        return {
            r: Number(cell.dataset.r),
            c: Number(cell.dataset.c)
        };
    }

    onPointerDown(e) {
        if (this.state.isPaused || this.state.isGameOver) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;

        const cellPos = this.getCellFromPoint(e.clientX, e.clientY);
        if (!cellPos) return;

        this.sound.ensureContext();
        this.state.isDragging = true;
        this.state.startCell = cellPos;
        this.state.selectedCells = [cellPos];

        this.highlightSelection();
        this.sound.playSelectTick(0);
    }

    onPointerMove(e) {
        if (!this.state.isDragging || this.state.isPaused || this.state.isGameOver) return;

        const currentPos = this.getCellFromPoint(e.clientX, e.clientY);
        if (!currentPos || !this.state.startCell) return;

        const lineCells = this.computeValidLineCells(this.state.startCell, currentPos);
        if (!lineCells) return;

        const prevLen = this.state.selectedCells.length;
        const isSame = prevLen === lineCells.length &&
            lineCells.every((cell, idx) => cell.r === this.state.selectedCells[idx].r && cell.c === this.state.selectedCells[idx].c);

        if (!isSame) {
            this.state.selectedCells = lineCells;
            this.highlightSelection();
            this.sound.playSelectTick(lineCells.length - 1);
        }
    }

    onPointerUp() {
        if (!this.state.isDragging) return;
        this.state.isDragging = false;

        if (this.state.selectedCells.length >= 2) {
            this.validateSelectedWord();
        } else {
            this.clearSelectionHighlight();
        }

        this.state.startCell = null;
        this.state.selectedCells = [];
    }

    /**
     * Tính toán đường thẳng hợp lệ theo 8 hướng (ngang, dọc, chéo 45 độ)
     * Tự động bám góc gần nhất khi người chơi kéo tay hơi lệch
     */
    computeValidLineCells(start, end) {
        const dr = end.r - start.r;
        const dc = end.c - start.c;

        if (dr === 0 && dc === 0) {
            return [{ r: start.r, c: start.c }];
        }

        // Tính góc kéo và làm tròn về bội số của 45 độ (8 hướng)
        const angle = Math.atan2(dr, dc);
        const octant = Math.round(angle / (Math.PI / 4));
        const normOctant = ((octant % 8) + 8) % 8;

        const OCTANT_DIRS = [
            [0, 1],   // 0: Phải
            [1, 1],   // 1: Chéo xuống phải
            [1, 0],   // 2: Xuống
            [1, -1],  // 3: Chéo xuống trái
            [0, -1],  // 4: Trái
            [-1, -1], // 5: Chéo lên trái
            [-1, 0],  // 6: Lên
            [-1, 1]   // 7: Chéo lên phải
        ];

        const [stepR, stepC] = OCTANT_DIRS[normOctant];
        const steps = Math.max(Math.abs(dr), Math.abs(dc));
        const cells = [];

        for (let k = 0; k <= steps; k++) {
            const nr = start.r + stepR * k;
            const nc = start.c + stepC * k;
            if (nr < 0 || nr >= this.state.gridSize || nc < 0 || nc >= this.state.gridSize) break;
            cells.push({ r: nr, c: nc });
        }

        return cells;
    }

    highlightSelection() {
        this.gridCellsEl.querySelectorAll(".letter-cell.selecting").forEach(el => el.classList.remove("selecting"));
        this.state.selectedCells.forEach(pos => {
            const el = this.getCellElement(pos.r, pos.c);
            if (el) el.classList.add("selecting");
        });
        this.redrawAllSvgLines();
    }

    clearSelectionHighlight() {
        this.gridCellsEl.querySelectorAll(".letter-cell.selecting").forEach(el => el.classList.remove("selecting"));
        this.redrawAllSvgLines();
    }

    /**
     * Vẽ đường nối SVG mượt mà qua tâm các ô chữ đã tìm thấy và đang kéo
     */
    redrawAllSvgLines() {
        const boardRect = this.wordBoard.getBoundingClientRect();
        if (boardRect.width === 0) return;

        let svgContent = "";

        const buildLineMarkup = (cells, strokeColor, strokeWidth) => {
            if (!cells || cells.length === 0) return "";
            const firstEl = this.getCellElement(cells[0].r, cells[0].c);
            const lastEl = this.getCellElement(cells[cells.length - 1].r, cells[cells.length - 1].c);
            if (!firstEl || !lastEl) return "";

            const r1 = firstEl.getBoundingClientRect();
            const r2 = lastEl.getBoundingClientRect();

            const x1 = r1.left - boardRect.left + r1.width / 2;
            const y1 = r1.top - boardRect.top + r1.height / 2;
            const x2 = r2.left - boardRect.left + r2.width / 2;
            const y2 = r2.top - boardRect.top + r2.height / 2;

            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" />`;
        };

        const sampleCell = this.getCellElement(0, 0);
        const strokeW = sampleCell ? Math.max(18, sampleCell.getBoundingClientRect().width * 0.68) : 26;

        // Vẽ các từ đã tìm thấy
        this.state.placedWords.forEach(w => {
            if (this.state.foundWordIds.has(w.id)) {
                svgContent += buildLineMarkup(w.cells, w.color.line, strokeW);
            }
        });

        // Vẽ đường đang kéo hiện tại
        if (this.state.isDragging && this.state.selectedCells.length > 0) {
            svgContent += buildLineMarkup(this.state.selectedCells, "rgba(250, 204, 21, 0.55)", strokeW);
        }

        this.selectionSvg.innerHTML = svgContent;
    }

    /**
     * Kiểm tra chuỗi chữ cái được chọn (hỗ trợ cả chiều thuận và chiều ngược)
     */
    validateSelectedWord() {
        const selectedChars = this.state.selectedCells.map(pos => this.state.grid[pos.r][pos.c]);
        const forwardStr = selectedChars.join("");
        const backwardStr = [...selectedChars].reverse().join("");

        const matchedWord = this.state.placedWords.find(w =>
            !this.state.foundWordIds.has(w.id) &&
            (w.clean === forwardStr || w.clean === backwardStr)
        );

        this.clearSelectionHighlight();

        if (matchedWord) {
            this.state.foundWordIds.add(matchedWord.id);
            const earned = Array.from(matchedWord.clean).length * 25 + 50;
            this.state.score += earned;

            // Tô màu các ô chữ của từ vừa tìm thấy
            matchedWord.cells.forEach(pos => {
                const cellEl = this.getCellElement(pos.r, pos.c);
                if (cellEl) {
                    cellEl.classList.remove("hint-glow");
                    cellEl.classList.add("found", "pop-celebrate");
                    cellEl.style.backgroundColor = matchedWord.color.bg;
                    setTimeout(() => cellEl.classList.remove("pop-celebrate"), 500);
                }
            });

            this.redrawAllSvgLines();
            this.renderWordList();
            this.updateHUD();
            this.sound.playWordFound();
            this.setFeedback(`🎉 Tuyệt vời! Em đã tìm thấy từ "${matchedWord.display}" (+${earned} điểm)!`, "success");

            if (this.state.foundWordIds.size >= this.state.placedWords.length) {
                setTimeout(() => this.finishGame(true), 600);
            }
        } else {
            this.sound.playWrong();
            this.wordBoard.classList.add("shake-wrong");
            setTimeout(() => this.wordBoard.classList.remove("shake-wrong"), 400);
            this.setFeedback(`❌ "${forwardStr}" chưa phải từ khóa cần tìm. Thử lại nhé!`, "error");
        }
    }

    /**
     * ========================================================================
     * 7. TÍNH NĂNG GỢI Ý, ĐỒNG HỒ & KẾT THÚC
     * ========================================================================
     */
    useHint() {
        if (this.state.isPaused || this.state.isGameOver || this.state.hintsLeft <= 0) return;

        const remainingWords = this.state.placedWords.filter(w => !this.state.foundWordIds.has(w.id));
        if (remainingWords.length === 0) return;

        this.state.hintsLeft -= 1;
        this.updateHUD();

        const targetWord = remainingWords[Math.floor(Math.random() * remainingWords.length)];

        // Xóa hiệu ứng gợi ý cũ nếu có
        if (this.state.hintTimeoutId) clearTimeout(this.state.hintTimeoutId);
        this.gridCellsEl.querySelectorAll(".hint-glow").forEach(el => el.classList.remove("hint-glow"));

        // Làm nổi bật vị trí từ trong 2.4 giây (không tự đánh dấu hoàn thành)
        targetWord.cells.forEach(pos => {
            const el = this.getCellElement(pos.r, pos.c);
            if (el) el.classList.add("hint-glow");
        });

        this.sound.playTone(660, 0.14, "sine", 0.2, 0);
        this.sound.playTone(880, 0.18, "sine", 0.2, 0.1);
        this.setFeedback(`💡 Gợi ý: Hãy nhìn các ô đang phát sáng cho từ "${targetWord.display}"!`, "normal");

        this.state.hintTimeoutId = setTimeout(() => {
            targetWord.cells.forEach(pos => {
                const el = this.getCellElement(pos.r, pos.c);
                if (el) el.classList.remove("hint-glow");
            });
        }, 2400);
    }

    startTimer() {
        this.stopTimers();
        this.state.timerId = setInterval(() => {
            if (this.state.isPaused || this.state.isGameOver) return;

            this.state.elapsedSeconds += 1;

            if (this.config.timeLimit > 0) {
                this.state.remainingSeconds -= 1;
                if (this.state.remainingSeconds <= 15) {
                    this.hudTimeBox.classList.add("warning");
                }
                if (this.state.remainingSeconds <= 0) {
                    this.state.remainingSeconds = 0;
                    this.updateHUD();
                    this.finishGame(false);
                    return;
                }
            }

            this.updateHUD();
        }, 1000);
    }

    stopTimers() {
        if (this.state.timerId) {
            clearInterval(this.state.timerId);
            this.state.timerId = null;
        }
        if (this.state.hintTimeoutId) {
            clearTimeout(this.state.hintTimeoutId);
            this.state.hintTimeoutId = null;
        }
    }

    setPaused(paused) {
        if (this.state.isGameOver) return;
        this.state.isPaused = paused;
        this.pauseOverlay.classList.toggle("hidden", !paused);
        this.sound.playTone(paused ? 330 : 520, 0.08, "sine", 0.15);
    }

    formatTime(sec) {
        const m = Math.floor(sec / 60).toString().padStart(2, "0");
        const s = (sec % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    }

    updateHUD() {
        this.hudScore.textContent = this.state.score.toLocaleString("vi-VN");
        this.hudFound.textContent = this.state.foundWordIds.size;
        this.hudTotal.textContent = this.state.placedWords.length;
        this.hintCountEl.textContent = this.state.hintsLeft;
        this.btnHint.disabled = this.state.hintsLeft <= 0;

        if (this.config.timeLimit > 0) {
            this.hudTimeLabel.textContent = "Còn lại";
            this.hudTime.textContent = this.formatTime(this.state.remainingSeconds);
        } else {
            this.hudTimeLabel.textContent = "Thời gian";
            this.hudTime.textContent = this.formatTime(this.state.elapsedSeconds);
        }
    }

    setFeedback(text, type = "normal") {
        this.feedbackBanner.textContent = text;
        this.feedbackBanner.className = "feedback-banner";
        if (type === "success") this.feedbackBanner.classList.add("success");
        if (type === "error") this.feedbackBanner.classList.add("error");
    }

    finishGame(isVictory) {
        this.state.isGameOver = true;
        this.stopTimers();

        if (isVictory) {
            const timeBonus = this.config.timeLimit > 0 ? this.state.remainingSeconds * 3 : Math.max(0, 180 - this.state.elapsedSeconds) * 2;
            this.state.score += timeBonus;
            this.updateHUD();

            this.sound.playVictory();
            startConfetti();

            this.resultEmoji.textContent = "🏆";
            this.resultTitle.textContent = "CHÚC MỪNG CHIẾN THẮNG!";
            this.resultMessage.textContent = "Em thật tinh mắt và thông minh! Toàn bộ từ khóa đã được tìm thấy!";
        } else {
            this.sound.playWrong();
            this.resultEmoji.textContent = "⏰";
            this.resultTitle.textContent = "HẾT THỜI GIAN RỒI!";
            this.resultMessage.textContent = "Cố gắng lên nhé, chỉ còn một chút nữa thôi! Hãy thử lại nào!";
        }

        this.resScore.textContent = this.state.score.toLocaleString("vi-VN");
        this.resTime.textContent = this.formatTime(this.state.elapsedSeconds);
        this.resWords.textContent = `${this.state.foundWordIds.size} / ${this.state.placedWords.length}`;

        this.resultModal.classList.remove("hidden");
    }
}

/**
 * ============================================================================
 * 8. HIỆU ỨNG PHÁO GIẤY CHIẾN THẮNG (CANVAS CONFETTI)
 * ============================================================================
 */
let confettiFrameId = null;

function startConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = ["#2563eb", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#ef4444"];
    const particles = Array.from({ length: 110 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: Math.random() * 10 + 6,
        h: Math.random() * 6 + 4,
        color: palette[Math.floor(Math.random() * palette.length)],
        vy: Math.random() * 3.5 + 2,
        vx: Math.random() * 2 - 1,
        angle: Math.random() * 360,
        spin: Math.random() * 8 - 4
    }));

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of particles) {
            p.y += p.vy;
            p.x += p.vx;
            p.angle += p.spin;
            if (p.y > canvas.height) {
                p.y = -12;
                p.x = Math.random() * canvas.width;
            }
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.angle * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        }
        confettiFrameId = requestAnimationFrame(draw);
    }
    draw();
}

function stopConfetti() {
    if (confettiFrameId) {
        cancelAnimationFrame(confettiFrameId);
        confettiFrameId = null;
    }
    const canvas = document.getElementById("confetti-canvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.wordSearchApp = new WordSearchGame();
});