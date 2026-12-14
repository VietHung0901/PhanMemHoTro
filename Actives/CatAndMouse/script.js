(() => {
    const SAVE_KEY = "cat_and_mouse_maze_save_v1";

    const LEVELS = [
        { id: 1, name: "Khu vườn nhỏ", size: 9, wallColor: "#22c55e", floorColor: "#f0fdf4", timeLimit: 60, mouseSpeed: 3.1, fleeRadius: 3.2 },
        { id: 2, name: "Ngôi nhà bí ẩn", size: 9, wallColor: "#a855f7", floorColor: "#faf5ff", timeLimit: 58, mouseSpeed: 3.3, fleeRadius: 3.5 },
        { id: 3, name: "Nhà kho phô mai", size: 13, wallColor: "#eab308", floorColor: "#fefce8", timeLimit: 70, mouseSpeed: 3.5, fleeRadius: 3.8 },
        { id: 4, name: "Khu rừng xanh", size: 13, wallColor: "#10b981", floorColor: "#ecfdf5", timeLimit: 68, mouseSpeed: 3.7, fleeRadius: 4.0 },
        { id: 5, name: "Mê cung bánh kẹo", size: 13, wallColor: "#ec4899", floorColor: "#fdf2f8", timeLimit: 65, mouseSpeed: 3.9, fleeRadius: 4.2 },
        { id: 6, name: "Thành phố tí hon", size: 17, wallColor: "#3b82f6", floorColor: "#eff6ff", timeLimit: 85, mouseSpeed: 4.1, fleeRadius: 4.5 },
        { id: 7, name: "Hang động", size: 17, wallColor: "#64748b", floorColor: "#f8fafc", timeLimit: 82, mouseSpeed: 4.3, fleeRadius: 4.7 },
        { id: 8, name: "Lâu đài chuột", size: 17, wallColor: "#f97316", floorColor: "#fff7ed", timeLimit: 80, mouseSpeed: 4.5, fleeRadius: 5.0 },
        { id: 9, name: "Mê cung băng giá", size: 21, wallColor: "#06b6d4", floorColor: "#ecfeff", timeLimit: 95, mouseSpeed: 4.7, fleeRadius: 5.2 },
        { id: 10, name: "Thử thách cuối cùng", size: 21, wallColor: "#ef4444", floorColor: "#fef2f2", timeLimit: 90, mouseSpeed: 4.9, fleeRadius: 5.5 }
    ];

    const DIRS = {
        up: { r: -1, c: 0 },
        down: { r: 1, c: 0 },
        left: { r: 0, c: -1 },
        right: { r: 0, c: 1 }
    };

    /* Lưu tiến trình LocalStorage */
    const StorageManager = {
        data: {
            highScore: 0,
            unlockedLevel: 1,
            totalCheese: 0,
            achievements: 0,
            sfx: true,
            bgm: true
        },
        load() {
            try {
                const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
                this.data.highScore = Number(raw.highScore) || 0;
                this.data.unlockedLevel = Math.min(10, Math.max(1, Number(raw.unlockedLevel) || 1));
                this.data.totalCheese = Number(raw.totalCheese) || 0;
                this.data.achievements = Number(raw.achievements) || 0;
                if (typeof raw.sfx === "boolean") this.data.sfx = raw.sfx;
                if (typeof raw.bgm === "boolean") this.data.bgm = raw.bgm;
            } catch (_) { }
            this.refreshHomeSummary();
        },
        save() {
            try {
                localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
            } catch (_) { }
            this.refreshHomeSummary();
        },
        refreshHomeSummary() {
            document.getElementById("home-best").textContent = String(this.data.highScore);
            document.getElementById("home-unlocked").textContent = `${this.data.unlockedLevel}/10`;
            document.getElementById("home-cheese").textContent = String(this.data.totalCheese);
            document.getElementById("home-ach").textContent = String(this.data.achievements);
            document.getElementById("btn-toggle-sfx").textContent = this.data.sfx ? "🔊 BẬT" : "🔇 TẮT";
            document.getElementById("btn-toggle-bgm").textContent = this.data.bgm ? "🎵 BẬT" : "🔇 TẮT";
        }
    };

    /* Âm thanh & nhạc nền Web Audio API */
    const AudioEngine = {
        ctx: null,
        bgmTimer: null,
        bgmStep: 0,
        ensureCtx() {
            try {
                if (!this.ctx) {
                    const Ctx = window.AudioContext || window.webkitAudioContext;
                    this.ctx = new Ctx();
                }
                if (this.ctx.state === "suspended") this.ctx.resume();
                return this.ctx;
            } catch (_) {
                return null;
            }
        },
        playSfx(type) {
            if (!StorageManager.data.sfx) return;
            const ctx = this.ensureCtx();
            if (!ctx) return;
            try {
                const now = ctx.currentTime;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const presets = {
                    step: { f: 260, d: 0.045, t: "triangle", v: 0.03 },
                    wall: { f: 115, d: 0.12, t: "sawtooth", v: 0.05 },
                    pickup: { f: 740, d: 0.11, t: "sine", v: 0.05 },
                    catch: { f: 980, d: 0.25, t: "triangle", v: 0.06 },
                    win: { f: 1046, d: 0.32, t: "sine", v: 0.06 },
                    lose: { f: 180, d: 0.30, t: "sawtooth", v: 0.05 }
                };
                const p = presets[type] || presets.step;
                osc.type = p.t;
                osc.frequency.setValueAtTime(p.f, now);
                gain.gain.setValueAtTime(p.v, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + p.d);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now);
                osc.stop(now + p.d);
            } catch (_) { }
        },
        startBgm() {
            this.stopBgm();
            if (!StorageManager.data.bgm) return;
            const notes = [392, 440, 523, 440, 587, 523, 440, 392];
            this.bgmTimer = setInterval(() => {
                if (!StorageManager.data.bgm || gameState.phase !== "playing") return;
                const ctx = this.ensureCtx();
                if (!ctx) return;
                try {
                    const now = ctx.currentTime;
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(notes[this.bgmStep % notes.length], now);
                    gain.gain.setValueAtTime(0.015, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.17);
                    this.bgmStep += 1;
                } catch (_) { }
            }, 280);
        },
        stopBgm() {
            if (this.bgmTimer) {
                clearInterval(this.bgmTimer);
                this.bgmTimer = null;
            }
        }
    };

    /* Sinh mê cung DFS + kiểm tra liên thông BFS + đặt vật phẩm hợp lệ */
    const MazeGenerator = {
        generate(size) {
            const n = size % 2 === 1 ? size : size + 1;
            const grid = Array.from({ length: n }, () => Array(n).fill(1));

            const carve = (r, c) => {
                grid[r][c] = 0;
                const order = ["up", "down", "left", "right"].sort(() => Math.random() - 0.5);
                for (const d of order) {
                    const nr = r + DIRS[d].r * 2;
                    const nc = c + DIRS[d].c * 2;
                    if (nr > 0 && nr < n - 1 && nc > 0 && nc < n - 1 && grid[nr][nc] === 1) {
                        grid[r + DIRS[d].r][c + DIRS[d].c] = 0;
                        carve(nr, nc);
                    }
                }
            };

            carve(1, 1);

            /* Mở thêm vài ngã rẽ có chọn lọc để tăng tính linh hoạt */
            const extraLoops = Math.floor(n * 0.8);
            for (let i = 0; i < extraLoops; i++) {
                const r = 1 + Math.floor(Math.random() * ((n - 1) / 2)) * 2;
                const c = 1 + Math.floor(Math.random() * ((n - 1) / 2)) * 2;
                const d = ["up", "down", "left", "right"][Math.floor(Math.random() * 4)];
                const wr = r + DIRS[d].r;
                const wc = c + DIRS[d].c;
                if (wr > 0 && wr < n - 1 && wc > 0 && wc < n - 1 && grid[wr][wc] === 1) {
                    grid[wr][wc] = 0;
                }
            }

            const catStart = { r: 1, c: 1 };
            const mouseStart = { r: n - 2, c: n - 2 };
            const exitCell = { r: 1, c: n - 2 };
            grid[catStart.r][catStart.c] = 0;
            grid[mouseStart.r][mouseStart.c] = 0;
            grid[exitCell.r][exitCell.c] = 0;

            /* Kiểm tra tính liên thông bằng BFS */
            const reachable = new Set();
            const q = [`${catStart.r},${catStart.c}`];
            reachable.add(q[0]);
            while (q.length > 0) {
                const cur = q.shift();
                const [cr, cc] = cur.split(",").map(Number);
                for (const k of Object.keys(DIRS)) {
                    const nr = cr + DIRS[k].r;
                    const nc = cc + DIRS[k].c;
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0) {
                        const key = `${nr},${nc}`;
                        if (!reachable.has(key)) {
                            reachable.add(key);
                            q.push(key);
                        }
                    }
                }
            }

            if (!reachable.has(`${mouseStart.r},${mouseStart.c}`) || !reachable.has(`${exitCell.r},${exitCell.c}`)) {
                return this.generate(size);
            }

            const openCells = [];
            for (let r = 1; r < n - 1; r++) {
                for (let c = 1; c < n - 1; c++) {
                    if (grid[r][c] === 0) {
                        const isSpawn = (r === catStart.r && c === catStart.c) || (r === mouseStart.r && c === mouseStart.c);
                        if (!isSpawn) openCells.push({ r, c });
                    }
                }
            }
            openCells.sort(() => Math.random() - 0.5);

            const items = [];
            const itemTypes = ["cheese", "cheese", "cheese", "bell", "fish", "star"];
            const count = Math.min(openCells.length, Math.max(5, Math.floor((n * n) / 28)));
            for (let i = 0; i < count; i++) {
                items.push({
                    r: openCells[i].r,
                    c: openCells[i].c,
                    type: itemTypes[i % itemTypes.length],
                    collected: false
                });
            }

            return { size: n, grid, catStart, mouseStart, exitCell, items };
        }
    };

    /* AI chuột: BFS tìm đường, chạy xa khi mèo gần, hướng tới lối thoát khi mèo xa, chống rung/kẹt */
    const MouseAI = {
        decisionCooldown: 0,
        currentTargetDir: null,
        lastCellKey: "",
        previousCellKey: "",

        bfsNextStep(grid, start, goal) {
            const n = grid.length;
            if (start.r === goal.r && start.c === goal.c) return null;
            const visited = Array.from({ length: n }, () => Array(n).fill(false));
            const parent = Array.from({ length: n }, () => Array(n).fill(null));
            const queue = [{ r: start.r, c: start.c }];
            visited[start.r][start.c] = true;

            while (queue.length > 0) {
                const cur = queue.shift();
                if (cur.r === goal.r && cur.c === goal.c) break;
                for (const [dirName, d] of Object.entries(DIRS)) {
                    const nr = cur.r + d.r;
                    const nc = cur.c + d.c;
                    if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0 && !visited[nr][nc]) {
                        visited[nr][nc] = true;
                        parent[nr][nc] = { r: cur.r, c: cur.c, dir: dirName };
                        queue.push({ r: nr, c: nc });
                    }
                }
            }

            if (!visited[goal.r][goal.c]) return null;
            let step = { r: goal.r, c: goal.c };
            let p = parent[step.r][step.c];
            while (p && !(p.r === start.r && p.c === start.c)) {
                step = { r: p.r, c: p.c };
                p = parent[step.r][step.c];
            }
            return p ? p.dir : null;
        },

        decideMove(dt, maze, mousePos, catPos, fleeRadius) {
            this.decisionCooldown = Math.max(0, this.decisionCooldown - dt);
            const mr = Math.round(mousePos.r);
            const mc = Math.round(mousePos.c);
            const cr = Math.round(catPos.r);
            const cc = Math.round(catPos.c);
            const cellKey = `${mr},${mc}`;

            const distToCat = Math.hypot(mr - cr, mc - cc);
            const scared = distToCat <= fleeRadius;

            if (this.decisionCooldown > 0 && this.currentTargetDir) {
                const d = DIRS[this.currentTargetDir];
                const nr = mr + d.r;
                const nc = mc + d.c;
                if (maze.grid[nr] && maze.grid[nr][nc] === 0) {
                    return { dir: this.currentTargetDir, scared };
                }
            }

            this.decisionCooldown = 0.22;
            const validDirs = Object.entries(DIRS).filter(([, d]) => {
                const nr = mr + d.r;
                const nc = mc + d.c;
                return nr >= 0 && nr < maze.size && nc >= 0 && nc < maze.size && maze.grid[nr][nc] === 0;
            });

            if (validDirs.length === 0) return { dir: null, scared };

            let chosenDir = null;
            if (scared) {
                /* Ưu tiên ô kế tiếp có khoảng cách xa mèo nhất và tránh quay lại ngay ô vừa đi (chống rung qua lại) */
                let bestScore = -Infinity;
                for (const [dirName, d] of validDirs) {
                    const nr = mr + d.r;
                    const nc = mc + d.c;
                    const nextKey = `${nr},${nc}`;
                    let score = Math.hypot(nr - cr, nc - cc) * 10;
                    if (nextKey === this.previousCellKey && validDirs.length > 1) score -= 18;
                    if (score > bestScore) {
                        bestScore = score;
                        chosenDir = dirName;
                    }
                }
            } else {
                /* Khi mèo ở xa, tìm đường tới lối thoát bằng BFS */
                chosenDir = this.bfsNextStep(maze.grid, { r: mr, c: mc }, maze.exitCell);
                if (!chosenDir) {
                    chosenDir = validDirs[Math.floor(Math.random() * validDirs.length)][0];
                }
            }

            if (cellKey !== this.lastCellKey) {
                this.previousCellKey = this.lastCellKey;
                this.lastCellKey = cellKey;
            }
            this.currentTargetDir = chosenDir;
            return { dir: chosenDir, scared };
        }
    };

    /* Trạng thái trò chơi & vòng lặp */
    const gameState = {
        phase: "home", // home | playing | paused | ended
        mode: "adventure", // adventure | timeattack | challenge | survival
        levelIndex: 0,
        score: 0,
        cheeseCount: 0,
        timeLeft: 60,
        fishTimer: 0,
        stepSoundTimer: 0,
        wallCooldown: 0,
        shakeTimer: 0,
        maze: null,
        cat: { r: 1, c: 1, dir: "right", animPhase: 0 },
        mouse: { r: 7, c: 7, dir: "left", animPhase: 0, scared: false },
        particles: [],
        rafId: null,
        lastTs: 0
    };

    function getActiveLevelConfig() {
        const base = LEVELS[gameState.levelIndex] || LEVELS[0];
        if (gameState.mode === "challenge") {
            return {
                ...base,
                size: Math.min(21, base.size + 4),
                mouseSpeed: base.mouseSpeed + 0.7,
                timeLimit: Math.max(45, base.timeLimit - 10)
            };
        }
        if (gameState.mode === "survival") {
            const bonus = Math.min(1.6, gameState.levelIndex * 0.14);
            return {
                ...base,
                mouseSpeed: base.mouseSpeed + bonus,
                timeLimit: 45
            };
        }
        return base;
    }

    function showToast(msg) {
        const el = document.getElementById("toast-banner");
        el.textContent = msg;
        el.hidden = false;
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => { el.hidden = true; }, 1600);
    }

    function spawnParticles(r, c, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count;
            const spd = 28 + Math.random() * 42;
            gameState.particles.push({
                r,
                c,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0.45,
                color
            });
        }
    }

    function resizeCanvasToMaze() {
        const canvas = document.getElementById("maze-canvas");
        const stage = document.getElementById("maze-stage");
        if (!canvas || !stage || !gameState.maze) return;
        const n = gameState.maze.size;
        const maxPx = Math.min(stage.clientWidth - 20 || 560, 560);
        const cellPx = Math.max(18, Math.floor(maxPx / n));
        const totalPx = cellPx * n;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.style.width = `${totalPx}px`;
        canvas.style.height = `${totalPx}px`;
        canvas.width = totalPx * dpr;
        canvas.height = totalPx * dpr;
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initLevel(keepScore = false) {
        const cfg = getActiveLevelConfig();
        const maze = MazeGenerator.generate(cfg.size);
        gameState.maze = maze;
        gameState.cat = { r: maze.catStart.r, c: maze.catStart.c, dir: "right", animPhase: 0 };
        gameState.mouse = { r: maze.mouseStart.r, c: maze.mouseStart.c, dir: "left", animPhase: 0, scared: false };
        gameState.particles = [];
        gameState.timeLeft = cfg.timeLimit;
        gameState.fishTimer = 0;
        gameState.wallCooldown = 0;
        gameState.shakeTimer = 0;
        if (!keepScore) {
            gameState.score = 0;
            gameState.cheeseCount = 0;
        }
        MouseAI.decisionCooldown = 0;
        MouseAI.currentTargetDir = null;
        MouseAI.lastCellKey = "";
        MouseAI.previousCellKey = "";

        document.getElementById("hud-level-name").textContent = `Màn ${cfg.id}: ${cfg.name}`;
        const modeNames = {
            adventure: "Chế độ: Phiêu lưu",
            timeattack: "Chế độ: Đua thời gian",
            challenge: "Chế độ: Thử thách",
            survival: "Chế độ: Sinh tồn"
        };
        document.getElementById("hud-mode-label").textContent = modeNames[gameState.mode] || "Chế độ: Phiêu lưu";
        resizeCanvasToMaze();
        updateHud();
    }

    function updateHud() {
        document.getElementById("hud-score").textContent = String(gameState.score);
        document.getElementById("hud-timer").textContent = `${Math.max(0, Math.ceil(gameState.timeLeft))}s`;
        document.getElementById("hud-cheese").textContent = String(gameState.cheeseCount);
        document.getElementById("buff-fish").textContent = gameState.fishTimer > 0
            ? `🐟 Cá thưởng: Tăng tốc (${gameState.fishTimer.toFixed(1)}s)`
            : "🐟 Cá thưởng: Sẵn sàng";
        document.getElementById("buff-ai").textContent = gameState.mouse.scared
            ? "🐭 Trạng thái chuột: Hoảng sợ chạy trốn!"
            : "🐭 Trạng thái chuột: Đang tìm đường";
    }

    /* Điều khiển mèo (phím mũi tên, WASD, 4 nút ảo trên điện thoại) */
    const InputController = {
        heldDirs: new Set(),
        getDesiredDir() {
            const priority = ["up", "down", "left", "right"];
            for (const d of priority) {
                if (this.heldDirs.has(d)) return d;
            }
            return null;
        },
        setDir(dir, active) {
            if (active) this.heldDirs.add(dir);
            else this.heldDirs.delete(dir);
        },
        clear() {
            this.heldDirs.clear();
        }
    };

    function isWalkableCell(r, c) {
        const n = gameState.maze.size;
        if (r < 0 || r >= n || c < 0 || c >= n) return false;
        return gameState.maze.grid[r][c] === 0;
    }

    function tryMoveEntity(entity, dir, speedCellsPerSec, dt, isCat) {
        if (!dir) return false;
        const d = DIRS[dir];
        const step = speedCellsPerSec * dt;
        const radius = 0.32; // bán kính va chạm tính theo đơn vị ô (nhỏ hơn 0.5 để dễ lách qua ngã rẽ)

        let nr = entity.r;
        let nc = entity.c;

        if (dir === "left" || dir === "right") {
            const laneR = Math.round(entity.r);
            if (!isWalkableCell(laneR, Math.round(entity.c))) {
                entity.r = laneR;
                return false;
            }

            /* Kéo mượt về tâm hàng laneR trước khi rẽ ngang */
            const deltaR = laneR - entity.r;
            if (Math.abs(deltaR) > 0.03) {
                nr += Math.sign(deltaR) * Math.min(Math.abs(deltaR), step * 1.6);
                entity.r = nr;
                entity.dir = dir;
                entity.animPhase += dt * 10;
                return true;
            }
            nr = laneR;

            const sign = dir === "right" ? 1 : -1;
            const targetC = entity.c + sign * step;
            const frontEdgeC = targetC + sign * radius;
            const checkCol = sign > 0 ? Math.floor(frontEdgeC + 0.5) : Math.floor(frontEdgeC + 0.5);

            if (!isWalkableCell(laneR, checkCol)) {
                /* Kẹp sát mép ô đường đi cuối cùng thay vì để chạm vào ô tường */
                const walkableCol = checkCol - sign;
                nc = sign > 0
                    ? Math.min(entity.c, walkableCol + 0.5 - radius)
                    : Math.max(entity.c, walkableCol - 0.5 + radius);

                if (isCat && gameState.wallCooldown <= 0) {
                    gameState.wallCooldown = 0.35;
                    gameState.shakeTimer = 0.18;
                    const stage = document.getElementById("maze-stage");
                    stage.classList.remove("shake");
                    void stage.offsetWidth;
                    stage.classList.add("shake");
                    AudioEngine.playSfx("wall");
                }
                entity.c = nc;
                entity.dir = dir;
                return false;
            }

            nc = targetC;
        } else {
            const laneC = Math.round(entity.c);
            if (!isWalkableCell(Math.round(entity.r), laneC)) {
                entity.c = laneC;
                return false;
            }

            /* Kéo mượt về tâm cột laneC trước khi rẽ dọc */
            const deltaC = laneC - entity.c;
            if (Math.abs(deltaC) > 0.03) {
                nc += Math.sign(deltaC) * Math.min(Math.abs(deltaC), step * 1.6);
                entity.c = nc;
                entity.dir = dir;
                entity.animPhase += dt * 10;
                return true;
            }
            nc = laneC;

            const sign = dir === "down" ? 1 : -1;
            const targetR = entity.r + sign * step;
            const frontEdgeR = targetR + sign * radius;
            const checkRow = Math.floor(frontEdgeR + 0.5);

            if (!isWalkableCell(checkRow, laneC)) {
                const walkableRow = checkRow - sign;
                nr = sign > 0
                    ? Math.min(entity.r, walkableRow + 0.5 - radius)
                    : Math.max(entity.r, walkableRow - 0.5 + radius);

                if (isCat && gameState.wallCooldown <= 0) {
                    gameState.wallCooldown = 0.35;
                    gameState.shakeTimer = 0.18;
                    const stage = document.getElementById("maze-stage");
                    stage.classList.remove("shake");
                    void stage.offsetWidth;
                    stage.classList.add("shake");
                    AudioEngine.playSfx("wall");
                }
                entity.r = nr;
                entity.dir = dir;
                return false;
            }

            nr = targetR;
        }

        /* Đảm bảo ô tâm sau khi di chuyển luôn là ô đường đi */
        if (!isWalkableCell(Math.round(nr), Math.round(nc))) {
            return false;
        }

        entity.r = nr;
        entity.c = nc;
        entity.dir = dir;
        entity.animPhase += dt * 12;
        return true;
    }

    function handleWin() {
        stopGameLoop();
        gameState.phase = "ended";
        AudioEngine.playSfx("catch");
        AudioEngine.playSfx("win");

        const timeBonus = Math.max(0, Math.floor(gameState.timeLeft) * 5);
        gameState.score += timeBonus;
        if (gameState.score > StorageManager.data.highScore) {
            StorageManager.data.highScore = gameState.score;
        }

        if (gameState.mode === "adventure" && gameState.levelIndex + 1 < LEVELS.length) {
            StorageManager.data.unlockedLevel = Math.max(StorageManager.data.unlockedLevel, gameState.levelIndex + 2);
        }
        StorageManager.data.achievements += 1;
        StorageManager.save();

        const stars = gameState.timeLeft > 25 ? "⭐⭐⭐" : gameState.timeLeft > 10 ? "⭐⭐" : "⭐";
        document.getElementById("win-stars").textContent = stars;
        document.getElementById("win-summary").innerHTML =
            `Điểm đạt được: <strong>${gameState.score}</strong> (Thưởng thời gian: +${timeBonus})<br/>` +
            `Phô mai màn này: <strong>${gameState.cheeseCount}</strong> • Thời gian còn lại: <strong>${Math.ceil(gameState.timeLeft)}s</strong>`;
        document.getElementById("btn-next-level").hidden = !(gameState.mode === "adventure" && gameState.levelIndex + 1 < LEVELS.length);
        document.getElementById("modal-win").hidden = false;
    }

    function handleLose(title, reason) {
        stopGameLoop();
        gameState.phase = "ended";
        AudioEngine.playSfx("lose");
        if (gameState.score > StorageManager.data.highScore) {
            StorageManager.data.highScore = gameState.score;
            StorageManager.save();
        }
        document.getElementById("lose-title").textContent = title;
        document.getElementById("lose-reason").textContent = reason;
        document.getElementById("lose-summary").innerHTML =
            `Điểm đạt được: <strong>${gameState.score}</strong> • Kỷ lục: <strong>${StorageManager.data.highScore}</strong>`;
        document.getElementById("modal-lose").hidden = false;
    }

    function stepGame(dt) {
        const cfg = getActiveLevelConfig();
        if (gameState.wallCooldown > 0) gameState.wallCooldown = Math.max(0, gameState.wallCooldown - dt);
        if (gameState.fishTimer > 0) gameState.fishTimer = Math.max(0, gameState.fishTimer - dt);
        if (gameState.shakeTimer > 0) gameState.shakeTimer = Math.max(0, gameState.shakeTimer - dt);

        gameState.timeLeft -= dt;
        if (gameState.timeLeft <= 0) {
            gameState.timeLeft = 0;
            updateHud();
            handleLose("⏰ HẾT GIỜ MẤT RỒI!", "Hết thời gian cho phép mà mèo chưa bắt được chuột.");
            return;
        }

        const desired = InputController.getDesiredDir();
        const catSpeed = gameState.fishTimer > 0 ? 7.4 : 5.2;
        const moved = tryMoveEntity(gameState.cat, desired, catSpeed, dt, true);
        if (moved) {
            gameState.stepSoundTimer -= dt;
            if (gameState.stepSoundTimer <= 0) {
                gameState.stepSoundTimer = 0.22;
                AudioEngine.playSfx("step");
            }
        }

        /* Thu thập vật phẩm */
        for (const item of gameState.maze.items) {
            if (!item.collected && Math.hypot(gameState.cat.r - item.r, gameState.cat.c - item.c) < 0.55) {
                item.collected = true;
                AudioEngine.playSfx("pickup");
                if (item.type === "cheese") {
                    gameState.score += 10;
                    gameState.cheeseCount += 1;
                    StorageManager.data.totalCheese += 1;
                    StorageManager.save();
                    spawnParticles(item.r, item.c, "#facc15", 10);
                    showToast("+10 Phô mai!");
                } else if (item.type === "bell") {
                    gameState.score += 30;
                    spawnParticles(item.r, item.c, "#fbbf24", 12);
                    showToast("+30 Chuông vàng!");
                } else if (item.type === "fish") {
                    gameState.fishTimer = 5.0;
                    spawnParticles(item.r, item.c, "#38bdf8", 12);
                    showToast("🐟 Cá thưởng! Tăng tốc 5 giây!");
                } else if (item.type === "star") {
                    gameState.score += 50;
                    spawnParticles(item.r, item.c, "#a855f7", 14);
                    showToast("⭐ +50 Ngôi sao may mắn!");
                }
            }
        }

        /* AI chuột di chuyển */
        const aiDecision = MouseAI.decideMove(dt, gameState.maze, gameState.mouse, gameState.cat, cfg.fleeRadius);
        gameState.mouse.scared = aiDecision.scared;
        tryMoveEntity(gameState.mouse, aiDecision.dir, cfg.mouseSpeed, dt, false);

        /* Cập nhật hạt sáng */
        for (let i = gameState.particles.length - 1; i >= 0; i--) {
            const p = gameState.particles[i];
            p.r += p.vy * dt * 0.04;
            p.c += p.vx * dt * 0.04;
            p.life -= dt;
            if (p.life <= 0) gameState.particles.splice(i, 1);
        }

        updateHud();

        /* Kiểm tra bắt chuột */
        if (Math.hypot(gameState.cat.r - gameState.mouse.r, gameState.cat.c - gameState.mouse.c) < 0.62) {
            if (gameState.mode === "survival") {
                gameState.score += 100;
                gameState.levelIndex = (gameState.levelIndex + 1) % LEVELS.length;
                AudioEngine.playSfx("catch");
                showToast("🐭 Bắt được chuột! Sang mê cung mới +100 điểm!");
                initLevel(true);
            } else {
                handleWin();
            }
        }
    }

    function renderCanvas() {
        const canvas = document.getElementById("maze-canvas");
        if (!canvas || !gameState.maze) return;
        const ctx = canvas.getContext("2d");
        const maze = gameState.maze;
        const cfg = getActiveLevelConfig();
        const n = maze.size;
        const cell = canvas.clientWidth / n;

        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

        /* Vẽ sàn & tường gạch */
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const x = c * cell;
                const y = r * cell;
                if (maze.grid[r][c] === 1) {
                    ctx.fillStyle = cfg.wallColor;
                    ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
                    ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
                    ctx.lineWidth = 1.5;
                    ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
                } else {
                    ctx.fillStyle = cfg.floorColor;
                    ctx.fillRect(x, y, cell, cell);
                    ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
                    ctx.beginPath();
                    ctx.arc(x + cell * 0.5, y + cell * 0.5, Math.max(1.5, cell * 0.06), 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        /* Vẽ vật phẩm */
        const icons = { cheese: "🧀", bell: "🔔", fish: "🐟", star: "⭐" };
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `${Math.max(12, Math.floor(cell * 0.62))}px sans-serif`;
        maze.items.forEach((it) => {
            if (!it.collected) {
                ctx.fillText(icons[it.type] || "🧀", (it.c + 0.5) * cell, (it.r + 0.5) * cell);
            }
        });

        /* Vẽ chuột xám (tai lớn, đuôi dài, bóng đổ) */
        const mx = (gameState.mouse.c + 0.5) * cell;
        const my = (gameState.mouse.r + 0.5) * cell;
        const mr = cell * 0.34;
        ctx.fillStyle = "rgba(15, 23, 42, 0.2)";
        ctx.beginPath();
        ctx.ellipse(mx, my + mr * 0.75, mr * 0.9, mr * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

        const tailWag = Math.sin(gameState.mouse.animPhase) * 4;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = Math.max(2, cell * 0.07);
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.quadraticCurveTo(mx - mr * 1.1, my + tailWag, mx - mr * 1.35, my - mr * 0.4 + tailWag);
        ctx.stroke();

        ctx.fillStyle = gameState.mouse.scared ? "#cbd5e1" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.arc(mx - mr * 0.45, my - mr * 0.65, mr * 0.36, 0, Math.PI * 2);
        ctx.arc(mx + mr * 0.45, my - mr * 0.65, mr * 0.36, 0, Math.PI * 2);
        ctx.fill();

        /* Vẽ mèo cam (bóng đổ, tai, hoạt ảnh di chuyển) */
        const cx = (gameState.cat.c + 0.5) * cell;
        const cy = (gameState.cat.r + 0.5) * cell + Math.sin(gameState.cat.animPhase) * (cell * 0.05);
        const cr = cell * 0.38;
        ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
        ctx.beginPath();
        ctx.ellipse(cx, (gameState.cat.r + 0.5) * cell + cr * 0.78, cr * 0.95, cr * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = gameState.fishTimer > 0 ? "#fbbf24" : "#f97316";
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#7c2d12";
        ctx.lineWidth = Math.max(1.5, cell * 0.05);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - cr * 0.65, cy - cr * 0.35);
        ctx.lineTo(cx - cr * 0.85, cy - cr * 1.05);
        ctx.lineTo(cx - cr * 0.15, cy - cr * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx + cr * 0.65, cy - cr * 0.35);
        ctx.lineTo(cx + cr * 0.85, cy - cr * 1.05);
        ctx.lineTo(cx + cr * 0.15, cy - cr * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        /* Vẽ hạt sáng */
        gameState.particles.forEach((p) => {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc((p.c + 0.5) * cell, (p.r + 0.5) * cell, Math.max(2, cell * 0.09), 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function gameLoop(ts) {
        if (gameState.phase !== "playing") return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - gameState.lastTs) / 1000));
        gameState.lastTs = ts;
        stepGame(dt);
        renderCanvas();
        gameState.rafId = requestAnimationFrame(gameLoop);
    }

    function startGameLoop() {
        stopGameLoop();
        gameState.phase = "playing";
        gameState.lastTs = performance.now();
        AudioEngine.startBgm();
        gameState.rafId = requestAnimationFrame(gameLoop);
    }

    function stopGameLoop() {
        if (gameState.rafId) {
            cancelAnimationFrame(gameState.rafId);
            gameState.rafId = null;
        }
        AudioEngine.stopBgm();
    }

    function showScreen(id) {
        document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
        document.getElementById(id).classList.add("active");
    }

    function openGameAtLevel(lvlIdx, keepScore = false) {
        document.getElementById("modal-levels").hidden = true;
        document.getElementById("modal-pause").hidden = true;
        document.getElementById("modal-win").hidden = true;
        document.getElementById("modal-lose").hidden = true;
        gameState.levelIndex = lvlIdx;
        showScreen("screen-game");
        initLevel(keepScore);
        startGameLoop();
    }

    function buildLevelsModal() {
        const grid = document.getElementById("levels-grid");
        grid.innerHTML = "";
        LEVELS.forEach((lvl, idx) => {
            const unlocked = idx + 1 <= StorageManager.data.unlockedLevel || gameState.mode !== "adventure";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `lvl-btn${unlocked ? "" : " locked"}`;
            btn.disabled = !unlocked;
            btn.innerHTML = `<strong>Màn ${lvl.id}: ${lvl.name}</strong><span>Lưới ${lvl.size}x${lvl.size} • ${unlocked ? "Đã mở" : "Chưa mở khóa"}</span>`;
            if (unlocked) {
                btn.addEventListener("click", () => openGameAtLevel(idx, false));
            }
            grid.appendChild(btn);
        });
    }

    function bindEvents() {
        document.getElementById("select-mode").addEventListener("change", (e) => {
            gameState.mode = e.target.value;
        });

        document.getElementById("btn-play-now").addEventListener("click", () => {
            AudioEngine.ensureCtx();
            const startIdx = gameState.mode === "adventure" ? StorageManager.data.unlockedLevel - 1 : 0;
            openGameAtLevel(Math.max(0, startIdx), false);
        });

        document.getElementById("btn-open-levels").addEventListener("click", () => {
            buildLevelsModal();
            document.getElementById("modal-levels").hidden = false;
        });
        document.getElementById("btn-close-levels").addEventListener("click", () => {
            document.getElementById("modal-levels").hidden = true;
        });

        document.getElementById("btn-open-guide").addEventListener("click", () => {
            document.getElementById("modal-guide").hidden = false;
        });
        document.getElementById("btn-close-guide").addEventListener("click", () => {
            document.getElementById("modal-guide").hidden = true;
        });

        document.getElementById("btn-open-settings").addEventListener("click", () => {
            StorageManager.refreshHomeSummary();
            document.getElementById("modal-settings").hidden = false;
        });
        document.getElementById("btn-close-settings").addEventListener("click", () => {
            document.getElementById("modal-settings").hidden = true;
            if (gameState.phase === "playing") AudioEngine.startBgm();
        });

        document.getElementById("btn-toggle-sfx").addEventListener("click", () => {
            StorageManager.data.sfx = !StorageManager.data.sfx;
            StorageManager.save();
        });
        document.getElementById("btn-toggle-bgm").addEventListener("click", () => {
            StorageManager.data.bgm = !StorageManager.data.bgm;
            StorageManager.save();
            if (StorageManager.data.bgm && gameState.phase === "playing") AudioEngine.startBgm();
            else AudioEngine.stopBgm();
        });
        document.getElementById("btn-reset-save").addEventListener("click", () => {
            StorageManager.data = { highScore: 0, unlockedLevel: 1, totalCheese: 0, achievements: 0, sfx: true, bgm: true };
            StorageManager.save();
            showToast("Đã đặt lại dữ liệu lưu!");
        });

        document.getElementById("btn-hud-home").addEventListener("click", () => {
            stopGameLoop();
            InputController.clear();
            gameState.phase = "home";
            StorageManager.refreshHomeSummary();
            showScreen("screen-home");
        });

        document.getElementById("btn-hud-pause").addEventListener("click", () => {
            if (gameState.phase !== "playing") return;
            stopGameLoop();
            InputController.clear();
            gameState.phase = "paused";
            document.getElementById("modal-pause").hidden = false;
        });

        document.getElementById("btn-resume-game").addEventListener("click", () => {
            document.getElementById("modal-pause").hidden = true;
            startGameLoop();
        });

        const restartCurrent = () => openGameAtLevel(gameState.levelIndex, false);
        document.getElementById("btn-hud-restart").addEventListener("click", restartCurrent);
        document.getElementById("btn-pause-restart").addEventListener("click", restartCurrent);
        document.getElementById("btn-win-replay").addEventListener("click", restartCurrent);
        document.getElementById("btn-lose-retry").addEventListener("click", restartCurrent);

        document.getElementById("btn-next-level").addEventListener("click", () => {
            const nextIdx = Math.min(LEVELS.length - 1, gameState.levelIndex + 1);
            openGameAtLevel(nextIdx, false);
        });

        const backHomeFromModal = (modalId) => {
            document.getElementById(modalId).hidden = true;
            stopGameLoop();
            InputController.clear();
            gameState.phase = "home";
            StorageManager.refreshHomeSummary();
            showScreen("screen-home");
        };
        document.getElementById("btn-pause-home").addEventListener("click", () => backHomeFromModal("modal-pause"));
        document.getElementById("btn-win-home").addEventListener("click", () => backHomeFromModal("modal-win"));
        document.getElementById("btn-lose-home").addEventListener("click", () => backHomeFromModal("modal-lose"));

        /* Bàn phím: Mũi tên & WASD */
        const keyMap = {
            ArrowUp: "up", w: "up", W: "up",
            ArrowDown: "down", s: "down", S: "down",
            ArrowLeft: "left", a: "left", A: "left",
            ArrowRight: "right", d: "right", D: "right"
        };
        window.addEventListener("keydown", (e) => {
            const dir = keyMap[e.key];
            if (dir) {
                if (gameState.phase === "playing") e.preventDefault();
                InputController.setDir(dir, true);
            }
        });
        window.addEventListener("keyup", (e) => {
            const dir = keyMap[e.key];
            if (dir) InputController.setDir(dir, false);
        });

        /* 4 nút điều hướng điện thoại nhấn giữ liên tục */
        document.querySelectorAll(".dpad-btn").forEach((btn) => {
            const dir = btn.dataset.dir;
            const onDown = (ev) => {
                ev.preventDefault();
                AudioEngine.ensureCtx();
                btn.classList.add("pressed");
                InputController.setDir(dir, true);
            };
            const onUp = (ev) => {
                ev.preventDefault();
                btn.classList.remove("pressed");
                InputController.setDir(dir, false);
            };
            btn.addEventListener("pointerdown", onDown);
            btn.addEventListener("pointerup", onUp);
            btn.addEventListener("pointerleave", onUp);
            btn.addEventListener("pointercancel", onUp);
        });

        window.addEventListener("resize", () => {
            if (gameState.phase !== "home") {
                resizeCanvasToMaze();
                renderCanvas();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        StorageManager.load();
        bindEvents();
    });
})();