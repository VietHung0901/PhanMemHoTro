(() => {
  const BEST_KEY = "stilt_walking_best_v1";
  const GOAL_DISTANCE = 1500; // 1500m hoàn thành 5 khu vực

  const ZONES = [
    { name: "Màn 1: Sân tập", start: 0, end: 300 },
    { name: "Màn 2: Làng quê", start: 300, end: 600 },
    { name: "Màn 3: Cầu gỗ", start: 600, end: 900 },
    { name: "Màn 4: Khu vui chơi", start: 900, end: 1200 },
    { name: "Màn 5: Đại thử thách", start: 1200, end: GOAL_DISTANCE }
  ];

  const OBSTACLE_TYPES = [
    "fence",   // 1. Hàng rào thấp
    "puddle",  // 2. Vũng nước
    "bridge",  // 3. Cầu gỗ hẹp
    "crate",   // 4. Thùng gỗ
    "lift",    // 5. Bệ di chuyển
    "seesaw",  // 6. Ván bập bênh
    "slope"    // 7. Đường dốc
  ];

  const POWERUP_TYPES = ["shield", "star", "energy", "boot"];

  /* Âm thanh Web Audio API (có bật/tắt) */
  const Sound = {
    enabled: true,
    ctx: null,
    ensure() {
      if (!this.enabled) return null;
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
    play(kind) {
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const cfg = {
          step:   { f: 240, d: 0.06, t: "triangle" },
          wobble: { f: 165, d: 0.11, t: "sawtooth" },
          hit:    { f: 120, d: 0.16, t: "sawtooth" },
          pickup: { f: 780, d: 0.14, t: "sine" },
          fall:   { f: 190, d: 0.35, t: "sawtooth" },
          win:    { f: 880, d: 0.30, t: "sine" }
        }[kind] || { f: 300, d: 0.08, t: "sine" };

        osc.type = cfg.t;
        osc.frequency.setValueAtTime(cfg.f, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + cfg.d);
      } catch (_) {}
    }
  };

  let bestScore = 0;
  function loadBest() {
    try { bestScore = Number(localStorage.getItem(BEST_KEY) || 0) || 0; } catch (_) { bestScore = 0; }
    document.getElementById("m-best").textContent = String(bestScore);
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(bestScore)); } catch (_) {}
  }

  /* Trạng thái game */
  let state = "start"; // start | playing | paused | ended
  let rafId = null;
  let lastTs = 0;

  let viewW = 780;
  let viewH = 390;
  const groundY = 315;

  let distance = 0; // mét
  let score = 0;
  let speedMult = 1.0;
  let bootTimer = 0;
  let shieldTimer = 0;
  let shakeTime = 0;

  /* Cơ chế thăng bằng & bước chân */
  let balance = 0; // -100 .. 100
  let balanceVel = 0;
  let dangerAccum = 0; // tích lũy khi vượt ngưỡng mất thăng bằng để có độ trễ sửa sai
  let lastStepSide = null; // 'left' | 'right'
  let stepAnimTimer = 0;
  let activeStepSide = "left";
  let leftLegPhase = 0;
  let rightLegPhase = Math.PI;
  let isFallen = false;
  let fallAngle = 0;

  let obstacles = [];
  let powerups = [];
  let particles = []; // bụi khi chạm đất & sáng khi nhặt vật phẩm
  let nextSpawnX = 520;

  /* Input trạng thái (bàn phím + nút cảm ứng giữ liên tục) */
  const ctrl = {
    leanLeft: false,
    leanRight: false,
    stepLeft: false,
    stepRight: false
  };

  function resizeStage() {
    const stage = document.getElementById("canvas-stage");
    const canvas = document.getElementById("stilt-canvas");
    if (!stage || !canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = Math.max(300, stage.clientWidth || 780);
    viewH = Math.max(260, stage.clientHeight || 390);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnDust(x, y, count = 7, color = "#e2e8f0") {
    for (let i = 0; i < count; i++) {
      particles.push({
        x,
        y,
        vx: -40 - Math.random() * 80,
        vy: -25 - Math.random() * 65,
        life: 0.35 + Math.random() * 0.2,
        color,
        r: 3 + Math.random() * 3.5
      });
    }
  }

  function performStep(side) {
    if (state !== "playing" || isFallen) return;
    activeStepSide = side;
    stepAnimTimer = 0.26;
    if (side === "left") leftLegPhase += 1.4;
    else rightLegPhase += 1.4;

    const stiltBottomY = groundY;
    spawnDust(viewW * 0.36 + (side === "left" ? -14 : 14), stiltBottomY, 6, "#cbd5e1");

    if (lastStepSide === side) {
      /* Bước trùng chân liên tiếp -> chao đảo nhẹ */
      balanceVel += (side === "left" ? -38 : 38);
      Sound.play("wobble");
    } else {
      /* Bước luân phiên đúng nhịp -> kéo cân bằng về gần 0 */
      balanceVel += -balance * 0.35 + (side === "left" ? 10 : -10);
      speedMult = Math.min(2.2, speedMult + 0.02);
      Sound.play("step");
    }
    lastStepSide = side;
  }

  function currentZone() {
    return ZONES.find((z) => distance >= z.start && distance < z.end) || ZONES[ZONES.length - 1];
  }

  function spawnWorldEntities() {
    while (nextSpawnX < distance + viewW * 1.4) {
      const z = currentZone();
      const idx = ZONES.indexOf(z);
      const type = OBSTACLE_TYPES[(Math.floor(Math.random() * OBSTACLE_TYPES.length) + idx) % OBSTACLE_TYPES.length];
      const w = type === "bridge" ? 130 : type === "slope" ? 120 : 42;
      const h = type === "puddle" ? 10 : type === "slope" ? 36 : 38;

      obstacles.push({
        x: nextSpawnX,
        y: groundY - h,
        w,
        h,
        type,
        phase: Math.random() * Math.PI * 2,
        passed: false
      });

      if (Math.random() < 0.35) {
        const pType = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
        powerups.push({
          x: nextSpawnX + w * 0.5,
          y: groundY - 82,
          r: 14,
          type: pType,
          collected: false
        });
      }

      const gap = Math.max(230, 360 - idx * 24 + Math.random() * 90);
      nextSpawnX += gap;
    }
  }

  function finishRun(victory, reason) {
    state = "ended";
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (score > bestScore) {
      bestScore = score;
      saveBest();
    }
    Sound.play(victory ? "win" : "fall");

    document.getElementById("end-title").textContent = victory ? "🏆 HOÀN THÀNH 5 KHU VỰC!" : "💥 MẤT THĂNG BẰNG & NGÃ!";
    document.getElementById("end-reason").textContent = reason;
    document.getElementById("end-stats").innerHTML =
      `Điểm số: <strong>${score}</strong> • Kỷ lục: <strong>${bestScore}</strong><br/>` +
      `Quãng đường: <strong>${Math.floor(distance)}m</strong> / ${GOAL_DISTANCE}m`;
    document.getElementById("screen-end").hidden = false;
  }

  function resetGame() {
    distance = 0;
    score = 0;
    speedMult = 1.0;
    bootTimer = 0;
    shieldTimer = 0;
    shakeTime = 0;

    balance = 0;
    balanceVel = 0;
    dangerAccum = 0;
    lastStepSide = null;
    stepAnimTimer = 0;
    isFallen = false;
    fallAngle = 0;

    obstacles = [];
    powerups = [];
    particles = [];
    nextSpawnX = 480;
    spawnWorldEntities();

    document.getElementById("screen-start").hidden = true;
    document.getElementById("screen-pause").hidden = true;
    document.getElementById("screen-end").hidden = true;
  }

  function updateHud() {
    const z = currentZone();
    document.getElementById("zone-label").textContent = z.name;
    document.getElementById("m-score").textContent = String(score);
    document.getElementById("m-dist").textContent = `${Math.floor(distance)}m`;
    document.getElementById("m-speed").textContent = `${speedMult.toFixed(1)}x`;
    document.getElementById("m-best").textContent = String(bestScore);
    document.getElementById("m-balance").textContent = String(Math.round(balance));

    const pct = ((balance + 100) / 200) * 100;
    document.getElementById("balance-needle").style.left = `${Math.max(4, Math.min(96, pct))}%`;

    const absB = Math.abs(balance);
    const stEl = document.getElementById("m-status");
    if (absB < 35) stEl.textContent = "Vùng xanh: An toàn";
    else if (absB < 72) stEl.textContent = "Vùng vàng: Cảnh báo chao đảo";
    else stEl.textContent = "Vùng đỏ: Nguy hiểm sắp ngã!";
  }

  function stepSimulation(dt) {
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (bootTimer > 0) bootTimer = Math.max(0, bootTimer - dt);
    if (shieldTimer > 0) shieldTimer = Math.max(0, shieldTimer - dt);
    if (stepAnimTimer > 0) stepAnimTimer = Math.max(0, stepAnimTimer - dt);

    /* Nút bước chân giữ liên tục */
    if (ctrl.stepLeft && stepAnimTimer <= 0) performStep("left");
    else if (ctrl.stepRight && stepAnimTimer <= 0) performStep("right");

    /* Tốc độ tiến về phía trước tăng theo quãng đường */
    const distBonus = 1 + distance / 2400;
    const bootBonus = bootTimer > 0 ? 1.35 : 1.0;
    const effectiveSpeed = 125 * speedMult * distBonus * bootBonus;
    const dx = effectiveSpeed * dt;

    distance += dx * 0.25;
    score += Math.floor(dx * 0.08);

    if (distance >= GOAL_DISTANCE) {
      updateHud();
      finishRun(true, "Bạn đã đi cà kheo vượt qua cả 5 khu vực!");
      return;
    }

    /* Điều chỉnh hướng nghiêng + lực kéo tự nhiên */
    const leanForce = (ctrl.leanRight ? 135 : 0) - (ctrl.leanLeft ? 135 : 0);
    balanceVel += (leanForce - balance * 0.85) * dt;
    balance += balanceVel * dt;
    balanceVel *= Math.pow(0.25, dt);
    balance = Math.max(-110, Math.min(110, balance));

    /* Ngưỡng nguy hiểm & độ trễ sửa sai */
    if (Math.abs(balance) > 74) {
      dangerAccum += dt;
      if (dangerAccum >= 0.75) {
        isFallen = true;
        fallAngle = balance > 0 ? 1.15 : -1.15;
        updateHud();
        finishRun(false, balance > 0 ? "Nghiêng phải quá giới hạn!" : "Nghiêng trái quá giới hạn!");
        return;
      }
    } else {
      dangerAccum = Math.max(0, dangerAccum - dt * 1.4);
    }

    spawnWorldEntities();

    /* Va chạm chướng ngại vật */
    const playerWorldX = distance * 4 + viewW * 0.36;
    const shieldScale = shieldTimer > 0 ? 0.35 : 1.0;

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.phase += dt * 3;
      const obTop = ob.type === "lift" ? ob.y + Math.sin(ob.phase) * 16 : ob.y;

      if (!ob.passed && playerWorldX > ob.x + ob.w) {
        ob.passed = true;
        score += 25;
      }

      if (playerWorldX + 16 > ob.x && playerWorldX - 16 < ob.x + ob.w) {
        if (ob.type === "puddle") {
          balanceVel += Math.sin(ob.phase) * 45 * shieldScale;
        } else if (ob.type === "seesaw") {
          balance += Math.sin(ob.phase * 1.4) * 24 * dt * 10 * shieldScale;
        } else if (ob.type === "slope") {
          balanceVel += 22 * dt * 10 * shieldScale;
        } else if (ob.type === "bridge") {
          balanceVel += (balance >= 0 ? 18 : -18) * dt * 10 * shieldScale;
        } else if (ob.type === "crate" || ob.type === "fence") {
          if (obTop < groundY - 12 && !ob._hit) {
            ob._hit = true;
            balanceVel += (balance >= 0 ? 68 : -68) * shieldScale;
            shakeTime = 0.22;
            Sound.play("hit");
            spawnDust(viewW * 0.36, groundY - 16, 10, "#fbbf24");
          }
        }
      }

      if (ob.x + ob.w < distance * 4 - 220) {
        obstacles.splice(i, 1);
      }
    }

    /* Thu thập vật phẩm */
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      if (!p.collected && Math.abs(playerWorldX - p.x) < 28) {
        p.collected = true;
        score += 40;
        Sound.play("pickup");
        spawnDust(viewW * 0.36, p.y, 12, "#38bdf8");
        if (p.type === "shield") shieldTimer = 6.0;
        else if (p.type === "star") score += 80;
        else if (p.type === "energy") { balance *= 0.25; balanceVel *= 0.25; }
        else if (p.type === "boot") bootTimer = 4.5;
        powerups.splice(i, 1);
        continue;
      }
      if (p.x < distance * 4 - 220) powerups.splice(i, 1);
    }

    /* Cập nhật hạt bụi */
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 180 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    updateHud();
  }

  function renderScene() {
    const canvas = document.getElementById("stilt-canvas");
    const ctx = canvas.getContext("2d");
    const camOffset = distance * 4 - viewW * 0.36;

    ctx.save();
    if (shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
    }

    /* Bầu trời & mây */
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(1, "#e0f2fe");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let i = 0; i < 5; i++) {
      const cx = (((i * 220 - camOffset * 0.2) % (viewW + 140)) + (viewW + 140)) % (viewW + 140) - 70;
      ctx.beginPath();
      ctx.arc(cx, 58 + (i % 2) * 22, 22, 0, Math.PI * 2);
      ctx.arc(cx + 18, 62 + (i % 2) * 22, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    /* Nhà cửa & cây cối phông nền */
    for (let i = 0; i < 8; i++) {
      const bx = i * 160 - (camOffset * 0.45) % 160;
      ctx.fillStyle = i % 2 === 0 ? "#fde68a" : "#fbcfe8";
      ctx.fillRect(bx, groundY - 56, 56, 56);
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(bx - 6, groundY - 56);
      ctx.lineTo(bx + 28, groundY - 82);
      ctx.lineTo(bx + 62, groundY - 56);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(bx + 92, groundY - 30, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    /* Đường đi kéo dài từ trái sang phải */
    ctx.fillStyle = "#84cc16";
    ctx.fillRect(0, groundY, viewW, viewH - groundY);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, groundY, viewW, 6);

    /* Chướng ngại vật */
    obstacles.forEach((ob) => {
      const sx = ob.x - camOffset;
      if (sx + ob.w < -40 || sx > viewW + 40) return;
      const sy = ob.type === "lift" ? ob.y + Math.sin(ob.phase) * 16 : ob.y;

      if (ob.type === "puddle") {
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(sx, groundY - 6, ob.w, 8);
      } else if (ob.type === "bridge") {
        ctx.fillStyle = "#92400e";
        ctx.fillRect(sx, groundY - 8, ob.w, 10);
      } else if (ob.type === "crate") {
        ctx.fillStyle = "#d97706";
        ctx.fillRect(sx, sy, ob.w, ob.h);
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(sx, sy, ob.w, ob.h);
      } else if (ob.type === "fence") {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(sx + 4, sy, 8, ob.h);
        ctx.fillRect(sx + ob.w - 12, sy, 8, ob.h);
        ctx.fillRect(sx, sy + 10, ob.w, 7);
      } else if (ob.type === "lift") {
        ctx.fillStyle = "#6366f1";
        ctx.fillRect(sx, sy, ob.w, 12);
      } else if (ob.type === "seesaw") {
        ctx.save();
        ctx.translate(sx + ob.w / 2, groundY - 8);
        ctx.rotate(Math.sin(ob.phase * 1.4) * 0.25);
        ctx.fillStyle = "#ec4899";
        ctx.fillRect(-ob.w / 2, -5, ob.w, 10);
        ctx.restore();
      } else if (ob.type === "slope") {
        ctx.fillStyle = "#a16207";
        ctx.beginPath();
        ctx.moveTo(sx, groundY);
        ctx.lineTo(sx + ob.w, groundY - ob.h);
        ctx.lineTo(sx + ob.w, groundY);
        ctx.closePath();
        ctx.fill();
      }
    });

    /* Vật phẩm */
    const pIcon = { shield: "🛡️", star: "⭐", energy: "⚡", boot: "👟" };
    powerups.forEach((p) => {
      const sx = p.x - camOffset;
      if (sx < -30 || sx > viewW + 30) return;
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pIcon[p.type] || "⭐", sx, p.y);
    });

    /* Nhân vật đi cà kheo ở giữa màn hình */
    const px = viewW * 0.36;
    const tiltRad = isFallen ? fallAngle : (balance / 100) * 0.55;
    const bobY = stepAnimTimer > 0 ? -Math.sin((stepAnimTimer / 0.26) * Math.PI) * 8 : Math.sin(performance.now() / 220) * 2.5;

    ctx.save();
    ctx.translate(px, groundY + bobY);
    ctx.rotate(tiltRad);

    const stiltLen = 84;
    const leftOffset = stepAnimTimer > 0 && activeStepSide === "left" ? -12 : -6;
    const rightOffset = stepAnimTimer > 0 && activeStepSide === "right" ? 12 : 6;

    /* Hai chiếc cà kheo dài & chân trái/phải */
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(leftOffset, -28);
    ctx.lineTo(leftOffset, 0);
    ctx.moveTo(rightOffset, -28);
    ctx.lineTo(rightOffset, 0);
    ctx.stroke();

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(leftOffset, -44);
    ctx.lineTo(leftOffset, -24);
    ctx.moveTo(rightOffset, -44);
    ctx.lineTo(rightOffset, -24);
    ctx.stroke();

    /* Thân nhân vật */
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(-14, -stiltLen + 8, 28, 34, 8);
    ctx.fill();

    /* Hai tay dang giữ thăng bằng (vung mạnh khi sắp ngã) */
    const armWave = Math.abs(balance) > 55 ? Math.sin(performance.now() / 65) * 0.45 : 0.15;
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, -stiltLen + 16);
    ctx.lineTo(-36, -stiltLen + 6 + armWave * 24);
    ctx.moveTo(14, -stiltLen + 16);
    ctx.lineTo(36, -stiltLen + 6 - armWave * 24);
    ctx.stroke();

    /* Đầu nhân vật */
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -stiltLen - 4, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (shieldTimer > 0) {
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -45, 52, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    /* Hạt bụi & hiệu ứng */
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function loop(ts) {
    if (state !== "playing") return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    stepSimulation(dt);
    renderScene();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    state = "playing";
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function pauseGame() {
    if (state !== "playing") return;
    state = "paused";
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    document.getElementById("screen-pause").hidden = false;
  }

  function resumeGame() {
    if (state !== "paused") return;
    document.getElementById("screen-pause").hidden = true;
    startLoop();
  }

  function bindControls() {
    window.addEventListener("resize", () => {
      resizeStage();
      renderScene();
    });

    document.getElementById("btn-start").addEventListener("click", () => {
      Sound.ensure();
      resetGame();
      startLoop();
    });

    document.getElementById("btn-pause").addEventListener("click", pauseGame);
    document.getElementById("btn-resume").addEventListener("click", resumeGame);

    const restartAll = () => {
      Sound.ensure();
      resetGame();
      startLoop();
    };
    document.getElementById("btn-restart").addEventListener("click", restartAll);
    document.getElementById("btn-pause-restart").addEventListener("click", restartAll);
    document.getElementById("btn-end-retry").addEventListener("click", restartAll);

    document.getElementById("btn-sound").addEventListener("click", () => {
      Sound.enabled = !Sound.enabled;
      document.getElementById("btn-sound").textContent = `🔊 Âm thanh: ${Sound.enabled ? "BẬT" : "TẮT"}`;
    });

    /* Bàn phím */
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "a" || e.key === "ArrowLeft") ctrl.leanLeft = true;
      if (k === "d" || e.key === "ArrowRight") ctrl.leanRight = true;
      if (k === "w" || e.key === "ArrowUp") {
        if (!e.repeat) performStep("left");
        ctrl.stepLeft = true;
      }
      if (k === "s" || e.key === "ArrowDown") {
        if (!e.repeat) performStep("right");
        ctrl.stepRight = true;
      }
      if (k === "p" || e.key === "Escape") {
        if (state === "playing") pauseGame();
        else if (state === "paused") resumeGame();
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "a" || e.key === "ArrowLeft") ctrl.leanLeft = false;
      if (k === "d" || e.key === "ArrowRight") ctrl.leanRight = false;
      if (k === "w" || e.key === "ArrowUp") ctrl.stepLeft = false;
      if (k === "s" || e.key === "ArrowDown") ctrl.stepRight = false;
    });

    /* 4 nút cảm ứng hỗ trợ giữ liên tục */
    const bindHoldButton = (id, keyName, stepSide = null) => {
      const el = document.getElementById(id);
      const down = (ev) => {
        ev.preventDefault();
        Sound.ensure();
        ctrl[keyName] = true;
        el.classList.add("active");
        if (stepSide) performStep(stepSide);
      };
      const up = () => {
        ctrl[keyName] = false;
        el.classList.remove("active");
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointerleave", up);
      el.addEventListener("pointercancel", up);
    };

    bindHoldButton("pad-lean-l", "leanLeft");
    bindHoldButton("pad-lean-r", "leanRight");
    bindHoldButton("pad-step-l", "stepLeft", "left");
    bindHoldButton("pad-step-r", "stepRight", "right");
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadBest();
    resizeStage();
    bindControls();
    renderScene();
  });
})();