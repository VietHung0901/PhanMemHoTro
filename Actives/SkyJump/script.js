(() => {
  const STORAGE_KEY = "sky_jump_chinh_phuc_bau_troi_v1";

  const CHARACTERS = [
    { id: "astronaut", name: "Phi hành gia", icon: "🧑‍🚀", cost: 0, color: "#38bdf8" },
    { id: "bunny", name: "Thỏ nhỏ", icon: "🐰", cost: 40, color: "#f472b6" },
    { id: "cat", name: "Mèo con", icon: "🐱", cost: 80, color: "#fb923c" },
    { id: "robot", name: "Robot", icon: "🤖", cost: 120, color: "#64748b" },
    { id: "explorer", name: "Nhà thám hiểm", icon: "🧭", cost: 180, color: "#22c55e" }
  ];

  /* Loại bệ: normal, moving, vanishing, spring, cloud, slippery */
  function createDefaultSave() {
    return {
      bestScore: 0,
      bestAltitude: 0,
      coins: 0,
      unlockedChars: ["astronaut"],
      selectedCharId: "astronaut",
      soundOn: true
    };
  }

  let save = createDefaultSave();

  /* Trạng thái vòng chơi hiện tại */
  let rafId = null;
  let lastFrameTime = 0;
  let gameState = "home"; // home | playing | paused | gameover
  let isNewRecordThisRun = false;

  let viewW = 480;
  let viewH = 640;

  let player = {
    x: 240,
    y: 480,
    w: 38,
    h: 38,
    vx: 0,
    vy: -620,
    anim: "jump", // stand | jump | fall | item
    squash: 1,
    hasShield: false,
    springCharges: 0,
    jetpackTimer: 0,
    magnetTimer: 0
  };

  let cameraY = 0; // tọa độ đỉnh màn hình hiện tại trong thế giới (âm khi bay lên cao)
  let maxClimbPx = 0;
  let currentScore = 0;
  let runCoins = 0;
  let highestGeneratedY = 520;

  let platforms = [];
  let items = []; // { x, y, r, type: 'coin' | 'rocket' | 'jetpack' | 'spring_shoe' | 'shield' | 'magnet', collected: false }
  let particles = []; // { x, y, vx, vy, life, color }
  let bgClouds = [];

  let keys = { left: false, right: false };
  let touchHold = { left: false, right: false };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) save = { ...createDefaultSave(), ...JSON.parse(raw) };
    } catch (_) {
      save = createDefaultSave();
    }
  }

  function writeSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  function playTone(type) {
    if (!save.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const freqs = { jump: 520, land: 340, coin: 880, power: 1040, over: 190 };
      osc.type = type === "over" ? "sawtooth" : "sine";
      osc.frequency.value = freqs[type] || 500;
      g.gain.value = 0.05;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (type === "over" ? 0.25 : 0.08));
    } catch (_) {}
  }

  function getSelectedChar() {
    return CHARACTERS.find((c) => c.id === save.selectedCharId) || CHARACTERS[0];
  }

  function getAltitudeMeters() {
    return Math.max(0, Math.floor(maxClimbPx / 18));
  }

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 60 + Math.random() * 140;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.45 + Math.random() * 0.25,
        color
      });
    }
  }

  function pickPlatformType(altM) {
    const r = Math.random();
    if (altM < 100) {
      if (r < 0.78) return "normal";
      if (r < 0.9) return "cloud";
      return "moving";
    }
    if (altM < 300) {
      if (r < 0.5) return "normal";
      if (r < 0.78) return "moving";
      if (r < 0.9) return "cloud";
      return "slippery";
    }
    if (altM < 500) {
      if (r < 0.36) return "normal";
      if (r < 0.6) return "moving";
      if (r < 0.8) return "vanishing";
      if (r < 0.92) return "cloud";
      return "slippery";
    }
    if (altM < 800) {
      if (r < 0.28) return "normal";
      if (r < 0.5) return "moving";
      if (r < 0.72) return "vanishing";
      if (r < 0.85) return "spring";
      if (r < 0.94) return "cloud";
      return "slippery";
    }
    if (r < 0.24) return "normal";
    if (r < 0.48) return "moving";
    if (r < 0.72) return "vanishing";
    if (r < 0.85) return "spring";
    if (r < 0.93) return "cloud";
    return "slippery";
  }

  function generatePlatformsUpTo(targetY) {
    const pw = 78;
    const ph = 15;
    while (highestGeneratedY > targetY) {
      const altM = Math.max(0, Math.floor(Math.abs(highestGeneratedY - 520) / 18));
      /* Khoảng cách tăng dần theo độ khó nhưng luôn nhỏ hơn tầm nhảy tối đa (~135px) */
      const stepGap = Math.min(108, 56 + Math.min(48, altM * 0.05) + Math.random() * 18);
      const nextY = highestGeneratedY - stepGap;
      const type = pickPlatformType(altM);
      const x = 14 + Math.random() * Math.max(20, viewW - pw - 28);

      const plat = {
        x,
        y: nextY,
        baseX: x,
        w: pw,
        h: ph,
        type,
        dir: Math.random() < 0.5 ? 1 : -1,
        moveSpeed: 55 + Math.min(95, altM * 0.08),
        moveRange: 48 + Math.random() * 42,
        triggered: false,
        breakTimer: 0,
        gone: false,
        cloudHitsLeft: type === "cloud" ? 2 : 99,
        springBounce: 0
      };
      platforms.push(plat);

      /* Sinh đồng xu hoặc vật phẩm hỗ trợ */
      if (Math.random() < 0.42) {
        items.push({
          x: x + pw / 2,
          y: nextY - 22,
          r: 11,
          type: "coin",
          collected: false
        });
      } else if (Math.random() < 0.14) {
        const pool = ["rocket", "jetpack", "spring_shoe", "shield", "magnet"];
        items.push({
          x: x + pw / 2,
          y: nextY - 24,
          r: 13,
          type: pool[Math.floor(Math.random() * pool.length)],
          collected: false
        });
      }

      highestGeneratedY = nextY;
    }
  }

  function initWorld() {
    const canvas = document.getElementById("game-canvas");
    const frame = document.getElementById("canvas-frame");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = Math.max(280, frame.clientWidth || 420);
    viewH = Math.max(420, frame.clientHeight || 620);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cameraY = 0;
    maxClimbPx = 0;
    currentScore = 0;
    runCoins = 0;
    isNewRecordThisRun = false;

    const startPlatY = viewH - 70;
    platforms = [
      {
        x: viewW / 2 - 42,
        y: startPlatY,
        baseX: viewW / 2 - 42,
        w: 84,
        h: 15,
        type: "normal",
        dir: 1,
        moveSpeed: 0,
        moveRange: 0,
        triggered: false,
        breakTimer: 0,
        gone: false,
        cloudHitsLeft: 99,
        springBounce: 0
      }
    ];

    player = {
      x: viewW / 2 - 19,
      y: startPlatY - 40,
      w: 38,
      h: 38,
      vx: 0,
      vy: -640,
      anim: "jump",
      squash: 1,
      hasShield: false,
      springCharges: 0,
      jetpackTimer: 0,
      magnetTimer: 0
    };

    items = [];
    particles = [];
    bgClouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i * 97) % viewW,
      y: (i * 110) % viewH,
      scale: 0.7 + (i % 3) * 0.25,
      speed: 14 + (i % 4) * 6
    }));

    highestGeneratedY = startPlatY - 50;
    generatePlatformsUpTo(-viewH * 1.5);
    updateHud();
  }

  function resizeCanvasOnly() {
    const canvas = document.getElementById("game-canvas");
    const frame = document.getElementById("canvas-frame");
    if (!canvas || !frame) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevW = viewW;
    viewW = Math.max(280, frame.clientWidth || 420);
    viewH = Math.max(420, frame.clientHeight || 620);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (prevW > 0) {
      const ratio = viewW / prevW;
      player.x = Math.max(0, Math.min(viewW - player.w, player.x * ratio));
      platforms.forEach((p) => {
        p.x = Math.max(0, Math.min(viewW - p.w, p.x * ratio));
        p.baseX = p.x;
      });
    }
  }

  function updateHud() {
    const altM = getAltitudeMeters();
    document.getElementById("hud-alt").textContent = `${altM} m`;
    document.getElementById("hud-score").textContent = String(currentScore);
    document.getElementById("hud-best").textContent = String(Math.max(save.bestScore, currentScore));
    document.getElementById("hud-coins").textContent = String(save.coins + runCoins);

    const activeTags = [];
    if (player.jetpackTimer > 0) activeTags.push(`🎒 Bay (${player.jetpackTimer.toFixed(1)}s)`);
    if (player.springCharges > 0) activeTags.push(`👟 Lò xo (${player.springCharges})`);
    if (player.hasShield) activeTags.push("🛡️ Khiên");
    if (player.magnetTimer > 0) activeTags.push(`🧲 Hút xu (${player.magnetTimer.toFixed(1)}s)`);
    document.getElementById("hud-power").textContent = activeTags.length ? activeTags.join(" • ") : "✨ Sẵn sàng";
  }

  function triggerJump(boostMultiplier = 1) {
    const shoeMult = player.springCharges > 0 ? 1.32 : 1;
    if (player.springCharges > 0 && boostMultiplier === 1) {
      player.springCharges -= 1;
    }
    player.vy = -650 * boostMultiplier * shoeMult;
    player.squash = 1.24;
    player.anim = "jump";
    playTone("jump");
  }

  function collectItem(it) {
    it.collected = true;
    spawnParticles(it.x, it.y, "#facc15", 10);

    if (it.type === "coin") {
      runCoins += 1;
      playTone("coin");
    } else if (it.type === "rocket") {
      player.vy = -1280;
      player.anim = "item";
      playTone("power");
    } else if (it.type === "jetpack") {
      player.jetpackTimer = 2.6;
      player.vy = -520;
      player.anim = "item";
      playTone("power");
    } else if (it.type === "spring_shoe") {
      player.springCharges = 4;
      playTone("power");
    } else if (it.type === "shield") {
      player.hasShield = true;
      playTone("power");
    } else if (it.type === "magnet") {
      player.magnetTimer = 7.0;
      playTone("power");
    }
    updateHud();
  }

  function stepPhysics(dt) {
    const gravity = 1480;
    const moveLeft = keys.left || touchHold.left;
    const moveRight = keys.right || touchHold.right;
    const dirInput = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

    /* Quán tính ngang mượt mà */
    const accel = 2500;
    const maxVx = 330;
    if (dirInput !== 0) {
      player.vx += dirInput * accel * dt;
      if (Math.abs(player.vx) > maxVx) player.vx = Math.sign(player.vx) * maxVx;
    } else {
      const friction = 1900 * dt;
      if (Math.abs(player.vx) <= friction) player.vx = 0;
      else player.vx -= Math.sign(player.vx) * friction;
    }

    player.x += player.vx * dt;

    /* Cuộn ngang qua mép trái / phải */
    if (player.x + player.w < 0) player.x = viewW;
    else if (player.x > viewW) player.x = -player.w;

    /* Thời gian hiệu lực vật phẩm */
    if (player.jetpackTimer > 0) {
      player.jetpackTimer = Math.max(0, player.jetpackTimer - dt);
      player.vy = -440;
      player.anim = "item";
    } else {
      player.vy += gravity * dt;
      if (player.vy > 880) player.vy = 880;
      player.anim = player.vy < 0 ? "jump" : "fall";
    }

    if (player.magnetTimer > 0) {
      player.magnetTimer = Math.max(0, player.magnetTimer - dt);
    }

    player.squash += (1 - player.squash) * Math.min(1, dt * 14);

    const prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    const currBottom = player.y + player.h;

    /* Cập nhật bệ di chuyển và bệ biến mất */
    platforms.forEach((p) => {
      if (p.gone) return;
      if (p.type === "moving") {
        const prevX = p.x;
        p.x += p.dir * p.moveSpeed * dt;
        if (p.x < 8) { p.x = 8; p.dir = 1; }
        else if (p.x + p.w > viewW - 8) { p.x = viewW - 8 - p.w; p.dir = -1; }
        /* Mang theo nhân vật nếu đang đứng trên bệ */
        const standing = Math.abs((player.y + player.h) - p.y) < 5 &&
          player.x + player.w > p.x && player.x < p.x + p.w && player.vy >= 0;
        if (standing) {
          player.x += (p.x - prevX);
        }
      }

      if (p.type === "vanishing" && p.triggered) {
        p.breakTimer += dt;
        if (p.breakTimer >= 0.42) {
          p.gone = true;
          spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#f87171", 8);
        }
      }

      if (p.springBounce > 0) p.springBounce = Math.max(0, p.springBounce - dt * 5);

      /* Va chạm chỉ khi đang rơi xuống (vy > 0) và chạm mặt trên của bệ */
      const horizHit = (player.x + player.w * 0.78) > p.x && (player.x + player.w * 0.22) < (p.x + p.w);
      const crossedTop = prevBottom <= p.y + 8 && currBottom >= p.y && player.vy > 0;

      if (horizHit && crossedTop) {
        player.y = p.y - player.h;
        player.squash = 0.75;
        playTone("land");

        if (p.type === "vanishing") {
          p.triggered = true;
          triggerJump(1.0);
        } else if (p.type === "spring") {
          p.springBounce = 1;
          triggerJump(1.52);
        } else if (p.type === "cloud") {
          p.cloudHitsLeft -= 1;
          triggerJump(1.12);
          if (p.cloudHitsLeft <= 0) {
            p.gone = true;
            spawnParticles(p.x + p.w / 2, p.y, "#e0f2fe", 10);
          }
        } else if (p.type === "slippery") {
          player.vx += (player.vx >= 0 ? 1 : -1) * 90;
          triggerJump(1.0);
        } else {
          triggerJump(1.0);
        }
      }
    });

    /* Hút đồng xu khi bật nam châm & kiểm tra nhặt vật phẩm */
    const pxCenter = player.x + player.w / 2;
    const pyCenter = player.y + player.h / 2;
    items.forEach((it) => {
      if (it.collected) return;
      if (player.magnetTimer > 0 && it.type === "coin") {
        const dx = pxCenter - it.x;
        const dy = pyCenter - it.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 165 && dist > 1) {
          it.x += (dx / dist) * 340 * dt;
          it.y += (dy / dist) * 340 * dt;
        }
      }
      if (Math.hypot(pxCenter - it.x, pyCenter - it.y) < it.r + 20) {
        collectItem(it);
      }
    });

    /* Camera cuộn theo nhân vật khi bay lên cao */
    const targetCamY = Math.min(cameraY, player.y - viewH * 0.36);
    if (targetCamY < cameraY) {
      const climbDelta = cameraY - targetCamY;
      cameraY = targetCamY;
      maxClimbPx += climbDelta;
      currentScore = Math.max(currentScore, getAltitudeMeters() * 10);
      generatePlatformsUpTo(cameraY - viewH * 1.4);
    }

    /* Dọn dẹp bệ & vật phẩm nằm xa phía dưới */
    const cullY = cameraY + viewH + 140;
    platforms = platforms.filter((p) => !p.gone && p.y < cullY);
    items = items.filter((it) => !it.collected && it.y < cullY);

    /* Cập nhật hạt hiệu ứng */
    particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
    });
    particles = particles.filter((pt) => pt.life > 0);

    /* Mây trôi nền */
    bgClouds.forEach((cl) => {
      cl.x += cl.speed * dt;
      if (cl.x > viewW + 60) cl.x = -60;
    });

    /* Kiểm tra rơi xuống vực */
    if (player.y > cameraY + viewH + 24) {
      if (player.hasShield) {
        player.hasShield = false;
        player.y = cameraY + viewH * 0.65;
        triggerJump(1.35);
        updateHud();
      } else {
        endGame();
      }
    }

    updateHud();
  }

  function getSkyPaletteByAltitude(altM) {
    if (altM < 250) return ["#38bdf8", "#e0f2fe"]; // Tầng thấp: trời xanh & mây trắng
    if (altM < 550) return ["#0ea5e9", "#fef3c7"]; // Tầng trung: đảo nổi sáng nắng
    if (altM < 900) return ["#fb923c", "#fde68a"]; // Tầng cao: hoàng hôn
    return ["#1e1b4b", "#4c1d95"]; // Tầng rất cao: không gian vũ trụ
  }

  function drawScene() {
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");
    const altM = getAltitudeMeters();
    const [topCol, botCol] = getSkyPaletteByAltitude(altM);

    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    /* Mây trôi */
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    bgClouds.forEach((cl) => {
      const sy = ((cl.y - cameraY * 0.25) % (viewH + 120) + (viewH + 120)) % (viewH + 120) - 60;
      ctx.beginPath();
      ctx.ellipse(cl.x, sy, 32 * cl.scale, 13 * cl.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.save();
    ctx.translate(0, -cameraY);

    /* Vẽ các loại bệ */
    const colorMap = {
      normal: "#22c55e",
      moving: "#3b82f6",
      vanishing: "#f87171",
      spring: "#f59e0b",
      cloud: "#ffffff",
      slippery: "#06b6d4"
    };

    platforms.forEach((p) => {
      let shakeX = 0;
      if (p.type === "vanishing" && p.triggered) {
        shakeX = Math.sin(p.breakTimer * 65) * 4;
      }
      ctx.fillStyle = colorMap[p.type] || "#22c55e";
      ctx.beginPath();
      ctx.roundRect(p.x + shakeX, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
      ctx.stroke();

      if (p.type === "spring") {
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(p.x + p.w * 0.35, p.y - 6 - p.springBounce * 6, p.w * 0.3, 6);
      }
    });

    /* Vẽ vật phẩm & đồng xu */
    const itemIcons = {
      coin: "🪙",
      rocket: "🚀",
      jetpack: "🎒",
      spring_shoe: "👟",
      shield: "🛡️",
      magnet: "🧲"
    };
    items.forEach((it) => {
      if (it.collected) return;
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(itemIcons[it.type] || "⭐", it.x, it.y);
    });

    /* Vẽ hạt hiệu ứng */
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    /* Vẽ nhân vật với hoạt ảnh đứng / nhảy / rơi / dùng vật phẩm */
    const ch = getSelectedChar();
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    const stretchY = player.squash;
    const stretchX = 2 - player.squash;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(stretchX, stretchY);

    ctx.fillStyle = ch.color;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#0f172a";
    ctx.stroke();

    ctx.font = "22px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch.icon, 0, 1);

    if (player.hasShield) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function gameLoop(now) {
    if (gameState !== "playing") return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    stepPhysics(dt);
    drawScene();
    rafId = requestAnimationFrame(gameLoop);
  }

  function startGame() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    document.getElementById("modal-pause").hidden = true;
    document.getElementById("modal-gameover").hidden = true;
    switchScreen("screen-play");
    initWorld();
    gameState = "playing";
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  function pauseGame() {
    if (gameState !== "playing") return;
    gameState = "paused";
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    document.getElementById("modal-pause").hidden = false;
  }

  function resumeGame() {
    if (gameState !== "paused") return;
    document.getElementById("modal-pause").hidden = true;
    gameState = "playing";
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  function endGame() {
    gameState = "gameover";
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    playTone("over");

    const altM = getAltitudeMeters();
    if (currentScore > save.bestScore) {
      save.bestScore = currentScore;
      isNewRecordThisRun = true;
    }
    if (altM > save.bestAltitude) save.bestAltitude = altM;
    save.coins += runCoins;
    writeSave();

    document.getElementById("go-new-record").hidden = !isNewRecordThisRun;
    document.getElementById("go-alt").textContent = `${altM} m`;
    document.getElementById("go-score").textContent = String(currentScore);
    document.getElementById("go-best").textContent = String(save.bestScore);
    document.getElementById("go-coins").textContent = `+${runCoins}`;
    document.getElementById("modal-gameover").hidden = false;
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    if (id === "screen-home") renderHome();
    if (id === "screen-shop") renderShop();
  }

  function renderHome() {
    document.getElementById("home-best").textContent = `${save.bestAltitude} m (${save.bestScore})`;
    document.getElementById("home-coins").textContent = `🪙 ${save.coins}`;
    document.getElementById("home-chars").textContent = `${save.unlockedChars.length} / ${CHARACTERS.length}`;

    const c = document.getElementById("home-preview-canvas");
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.roundRect(95, 145, 90, 16, 8);
    ctx.fill();
    ctx.font = "44px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(getSelectedChar().icon, 140, 125);
  }

  function renderShop() {
    document.getElementById("shop-coins").textContent = `🪙 ${save.coins}`;
    document.getElementById("chars-grid").innerHTML = CHARACTERS.map((ch) => {
      const unlocked = save.unlockedChars.includes(ch.id);
      const chosen = save.selectedCharId === ch.id;
      return `
        <div class="char-card ${chosen ? "active" : ""}">
          <span class="char-face">${ch.icon}</span>
          <h4>${ch.name}</h4>
          <p class="muted" style="font-size:0.78rem;margin-bottom:8px;">
            ${unlocked ? (chosen ? "Đang sử dụng" : "Đã mở khóa") : `Giá: 🪙 ${ch.cost}`}
          </p>
          ${unlocked
            ? `<button type="button" class="btn-sec" data-pick-ch="${ch.id}">${chosen ? "Đang chọn" : "Chọn nhân vật"}</button>`
            : `<button type="button" class="btn-pri" data-buy-ch="${ch.id}" data-cost="${ch.cost}">Mở khóa</button>`}
        </div>
      `;
    }).join("");

    document.querySelectorAll("[data-pick-ch]").forEach((b) => {
      b.addEventListener("click", () => {
        save.selectedCharId = b.dataset.pickCh;
        writeSave();
        renderShop();
      });
    });

    document.querySelectorAll("[data-buy-ch]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.buyCh;
        const cost = Number(b.dataset.cost) || 0;
        if (save.coins < cost) return;
        save.coins -= cost;
        save.unlockedChars.push(id);
        save.selectedCharId = id;
        writeSave();
        renderShop();
      });
    });
  }

  function syncSoundLabels() {
    const txt = `🔊 Âm thanh: ${save.soundOn ? "BẬT" : "TẮT"}`;
    document.getElementById("btn-hud-sound").textContent = save.soundOn ? "🔊" : "🔇";
    document.getElementById("btn-pause-sound").textContent = txt;
  }

  function bindEvents() {
    const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (hasTouch) document.body.classList.add("is-touch");

    window.addEventListener("resize", () => {
      if (gameState === "playing" || gameState === "paused") resizeCanvasOnly();
    });

    document.getElementById("btn-play-now").addEventListener("click", startGame);
    document.getElementById("btn-guide-play").addEventListener("click", startGame);
    document.getElementById("btn-open-shop").addEventListener("click", () => switchScreen("screen-shop"));
    document.getElementById("btn-go-shop").addEventListener("click", () => {
      document.getElementById("modal-gameover").hidden = true;
      switchScreen("screen-shop");
    });
    document.getElementById("btn-shop-back").addEventListener("click", () => {
      if (gameState === "gameover") {
        document.getElementById("modal-gameover").hidden = false;
        switchScreen("screen-play");
      } else {
        switchScreen("screen-home");
      }
    });

    document.getElementById("btn-open-guide").addEventListener("click", () => switchScreen("screen-guide"));

    document.getElementById("btn-pause").addEventListener("click", pauseGame);
    document.getElementById("btn-resume").addEventListener("click", resumeGame);
    document.getElementById("btn-pause-restart").addEventListener("click", startGame);
    document.getElementById("btn-go-restart").addEventListener("click", startGame);

    document.getElementById("btn-pause-home").addEventListener("click", () => {
      document.getElementById("modal-pause").hidden = true;
      gameState = "home";
      switchScreen("screen-home");
    });
    document.getElementById("btn-go-home").addEventListener("click", () => {
      document.getElementById("modal-gameover").hidden = true;
      gameState = "home";
      switchScreen("screen-home");
    });

    const toggleSound = () => {
      save.soundOn = !save.soundOn;
      writeSave();
      syncSoundLabels();
    };
    document.getElementById("btn-hud-sound").addEventListener("click", toggleSound);
    document.getElementById("btn-pause-sound").addEventListener("click", toggleSound);

    /* Bàn phím */
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.left = true;
      else if (k === "arrowright" || k === "d") keys.right = true;
      else if (e.key === "Escape") {
        if (gameState === "playing") pauseGame();
        else if (gameState === "paused") resumeGame();
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.left = false;
      else if (k === "arrowright" || k === "d") keys.right = false;
    });

    /* Cảm ứng giữ liên tục */
    const bindHold = (btnId, side) => {
      const el = document.getElementById(btnId);
      el.addEventListener("touchstart", (e) => { e.preventDefault(); touchHold[side] = true; }, { passive: false });
      el.addEventListener("touchend", (e) => { e.preventDefault(); touchHold[side] = false; }, { passive: false });
      el.addEventListener("touchcancel", () => { touchHold[side] = false; });
      el.addEventListener("mousedown", () => { touchHold[side] = true; });
      window.addEventListener("mouseup", () => { touchHold[side] = false; });
    };
    bindHold("btn-touch-left", "left");
    bindHold("btn-touch-right", "right");
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadSave();
    bindEvents();
    syncSoundLabels();
    renderHome();
  });
})();