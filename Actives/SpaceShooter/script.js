(() => {
  const BEST_KEY = "galaxy_defender_best_score_v1";
  const TOTAL_STAGES = 5;

  const DIFF_MULT = {
    easy:   { hp: 0.8, speed: 0.85, spawn: 1.25 },
    normal: { hp: 1.0, speed: 1.0,  spawn: 1.0 },
    hard:   { hp: 1.35, speed: 1.18, spawn: 0.78 }
  };

  let bestScore = 0;
  let difficulty = "normal";
  let soundOn = true;
  let autoFire = true;

  let viewW = 420;
  let viewH = 560;
  let rafId = null;
  let lastTime = 0;

  let modeState = "start"; // start | playing | paused | ended
  let isPaused = false;

  let score = 0;
  let kills = 0;
  let stage = 1;
  let stageElapsed = 0;
  let bossSpawned = false;
  let shakeTimer = 0;

  /* Các nhóm đối tượng tách biệt */
  let player = {
    x: 210, y: 460, w: 42, h: 46,
    hp: 100, maxHp: 100, lives: 3,
    weapon: "basic", // basic | double | triple | plasma
    shieldTimer: 0,
    bombReadyAt: 0,
    fireCd: 0,
    tilt: 0,
    invulnTimer: 0
  };

  let playerBullets = []; // { x, y, vx, vy, r, dmg, kind }
  let enemyBullets = [];  // { x, y, vx, vy, r, dmg }
  let asteroids = [];     // { x, y, vx, vy, r, hp, rot, vRot, kind: 'small'|'large'|'special' }
  let enemies = [];       // { x, y, vx, vy, r, hp, maxHp, kind: 'scout'|'fighter'|'tank'|'boss', shootCd, reward, phase }
  let powerups = [];      // { x, y, vy, r, type: 'shield'|'health'|'double'|'triple'|'plasma'|'bomb' }
  let particles = [];     // { x, y, vx, vy, life, maxLife, color, size }
  let stars = [];

  let keys = { left: false, right: false, up: false, down: false };
  let pointerDragging = false;

  function loadBest() {
    try { bestScore = Number(localStorage.getItem(BEST_KEY) || 0) || 0; } catch (_) { bestScore = 0; }
    document.getElementById("start-best-score").textContent = String(bestScore);
  }

  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(bestScore)); } catch (_) {}
  }

  function playSfx(kind) {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const f = { shoot: 740, hit: 320, boom: 140, pickup: 980, bomb: 120 };
      osc.type = kind === "boom" || kind === "bomb" ? "sawtooth" : "sine";
      osc.frequency.value = f[kind] || 500;
      g.gain.value = 0.04;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (kind === "bomb" ? 0.25 : 0.07));
    } catch (_) {}
  }

  function spawnParticles(x, y, color, count = 12, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = (55 + Math.random() * 150) * speedScale;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color,
        size: 2.5 + Math.random() * 3
      });
    }
  }

  function showStageBanner(msg) {
    const el = document.getElementById("stage-banner");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showStageBanner._t);
    showStageBanner._t = setTimeout(() => { el.hidden = true; }, 1900);
  }

  function resizeCanvas() {
    const canvas = document.getElementById("game-canvas");
    const box = document.getElementById("stage-viewport");
    if (!canvas || !box) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevW = viewW;
    const prevH = viewH;
    viewW = Math.max(260, box.clientWidth || 420);
    viewH = Math.max(360, box.clientHeight || 560);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (prevW > 0 && prevH > 0) {
      player.x = Math.max(24, Math.min(viewW - 24, (player.x / prevW) * viewW));
      player.y = Math.max(40, Math.min(viewH - 30, (player.y / prevH) * viewH));
    }
  }

  function initStars() {
    stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * viewW,
      y: Math.random() * viewH,
      r: 0.8 + Math.random() * 2.1,
      spd: 28 + Math.random() * 95,
      alpha: 0.35 + Math.random() * 0.65
    }));
  }

  function resetRun() {
    score = 0;
    kills = 0;
    stage = 1;
    stageElapsed = 0;
    bossSpawned = false;
    shakeTimer = 0;
    isPaused = false;

    player = {
      x: viewW / 2,
      y: viewH - 72,
      w: 42,
      h: 46,
      hp: 100,
      maxHp: 100,
      lives: 3,
      weapon: "basic",
      shieldTimer: 0,
      bombReadyAt: 0,
      fireCd: 0,
      tilt: 0,
      invulnTimer: 1.0
    };

    playerBullets = [];
    enemyBullets = [];
    asteroids = [];
    enemies = [];
    powerups = [];
    particles = [];
    initStars();

    document.getElementById("modal-end").hidden = true;
    document.getElementById("btn-pause").hidden = false;
    document.getElementById("btn-resume").hidden = true;
    document.getElementById("boss-hud").hidden = true;
    showStageBanner("MÀN 1: VÙNG KHÔNG GIAN AN TOÀN");
    updateHud(performance.now() / 1000);
  }

  function updateHud(nowSec = 0) {
    document.getElementById("hud-score").textContent = String(score);
    document.getElementById("hud-hp").textContent = String(Math.max(0, Math.ceil(player.hp)));
    document.getElementById("hud-lives").textContent = String(player.lives);
    document.getElementById("hud-stage").textContent = `${stage}/${TOTAL_STAGES}`;
    document.getElementById("hud-hp-fill").style.width = `${Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100))}%`;

    const remBomb = Math.max(0, Math.ceil(player.bombReadyAt - nowSec));
    document.getElementById("bomb-cd").textContent = remBomb > 0 ? `${remBomb}s` : "Sẵn sàng";

    const boss = enemies.find((e) => e.kind === "boss");
    const bossHud = document.getElementById("boss-hud");
    if (boss) {
      bossHud.hidden = false;
      document.getElementById("boss-bar-fill").style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossHud.hidden = true;
    }
  }

  function firePlayerWeapon() {
    const px = player.x;
    const py = player.y - 22;
    playSfx("shoot");

    if (player.weapon === "basic") {
      playerBullets.push({ x: px, y: py, vx: 0, vy: -540, r: 4, dmg: 18, kind: "laser" });
    } else if (player.weapon === "double") {
      playerBullets.push({ x: px - 11, y: py, vx: 0, vy: -560, r: 4, dmg: 15, kind: "laser" });
      playerBullets.push({ x: px + 11, y: py, vx: 0, vy: -560, r: 4, dmg: 15, kind: "laser" });
    } else if (player.weapon === "triple") {
      playerBullets.push({ x: px, y: py - 4, vx: 0, vy: -570, r: 4, dmg: 14, kind: "laser" });
      playerBullets.push({ x: px - 12, y: py, vx: -85, vy: -560, r: 4, dmg: 12, kind: "laser" });
      playerBullets.push({ x: px + 12, y: py, vx: 85, vy: -560, r: 4, dmg: 12, kind: "laser" });
    } else {
      playerBullets.push({ x: px, y: py - 4, vx: 0, vy: -520, r: 9, dmg: 38, kind: "plasma" });
    }
  }

  function triggerEnergyBomb(nowSec) {
    if (modeState !== "playing" || isPaused) return;
    if (nowSec < player.bombReadyAt) return;

    player.bombReadyAt = nowSec + 8;
    shakeTimer = 0.35;
    playSfx("bomb");
    spawnParticles(viewW / 2, viewH / 2, "#f472b6", 28, 1.6);

    enemies.forEach((e) => {
      e.hp -= e.kind === "boss" ? 160 : 999;
      if (e.hp <= 0) {
        kills += 1;
        score += e.reward;
        spawnParticles(e.x, e.y, "#22d3ee", 14);
      }
    });
    enemies = enemies.filter((e) => e.hp > 0);

    asteroids.forEach((a) => {
      spawnParticles(a.x, a.y, "#fbbf24", 10);
      score += 15;
    });
    asteroids = [];
    enemyBullets = [];
    updateHud(nowSec);
  }

  function spawnAsteroid() {
    const dm = DIFF_MULT[difficulty];
    const roll = Math.random();
    const kind = roll < 0.55 ? "small" : roll < 0.85 ? "large" : "special";
    const r = kind === "small" ? 14 : kind === "large" ? 26 : 19;
    const hp = Math.round((kind === "small" ? 20 : kind === "large" ? 55 : 35) * dm.hp);
    asteroids.push({
      x: 24 + Math.random() * Math.max(20, viewW - 48),
      y: -r - 10,
      vx: (Math.random() - 0.5) * 90 * dm.speed,
      vy: (110 + Math.random() * 85 + stage * 14) * dm.speed,
      r,
      hp,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 3.5,
      kind
    });
  }

  function spawnEnemy(forceBoss = false) {
    const dm = DIFF_MULT[difficulty];
    if (forceBoss) {
      enemies.push({
        x: viewW / 2,
        y: 84,
        vx: 75 * dm.speed,
        vy: 0,
        r: 42,
        hp: Math.round(950 * dm.hp),
        maxHp: Math.round(950 * dm.hp),
        kind: "boss",
        shootCd: 1.1,
        reward: 500,
        phase: 0
      });
      showStageBanner("⚠️ TÀU MẸ BOSS XUẤT HIỆN!");
      return;
    }

    const pool = stage <= 1 ? ["scout"] : stage === 2 ? ["scout", "fighter"] : ["scout", "fighter", "tank"];
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const cfg = {
      scout:   { r: 16, hp: 28,  vx: (Math.random() - 0.5) * 140, vy: 115, reward: 25 },
      fighter: { r: 20, hp: 52,  vx: (Math.random() - 0.5) * 120, vy: 82,  reward: 45 },
      tank:    { r: 27, hp: 110, vx: (Math.random() - 0.5) * 60,  vy: 54,  reward: 75 }
    }[kind];

    enemies.push({
      x: 32 + Math.random() * Math.max(20, viewW - 64),
      y: -28,
      vx: cfg.vx * dm.speed,
      vy: cfg.vy * dm.speed,
      r: cfg.r,
      hp: Math.round(cfg.hp * dm.hp),
      maxHp: Math.round(cfg.hp * dm.hp),
      kind,
      shootCd: 1.2 + Math.random() * 1.1,
      reward: cfg.reward,
      phase: Math.random() * 6
    });
  }

  function maybeDropPowerup(x, y) {
    if (Math.random() > 0.24) return;
    const types = ["shield", "health", "double", "triple", "plasma", "bomb"];
    powerups.push({
      x, y,
      vy: 85,
      r: 14,
      type: types[Math.floor(Math.random() * types.length)]
    });
  }

  function damagePlayer(amount, nowSec) {
    if (player.invulnTimer > 0) return;
    if (player.shieldTimer > 0) {
      player.shieldTimer = 0;
      player.invulnTimer = 0.6;
      spawnParticles(player.x, player.y, "#22d3ee", 14);
      return;
    }

    player.hp -= amount;
    player.invulnTimer = 0.85;
    shakeTimer = 0.25;
    playSfx("hit");
    spawnParticles(player.x, player.y, "#f43f5e", 14);

    if (player.hp <= 0) {
      player.lives -= 1;
      if (player.lives > 0) {
        player.hp = player.maxHp;
        player.invulnTimer = 1.6;
        showStageBanner(`Mất 1 lượt — Còn ${player.lives} lượt!`);
      } else {
        player.hp = 0;
        endSession(false, nowSec);
      }
    }
  }

  function endSession(victory, nowSec) {
    modeState = "ended";
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (score > bestScore) {
      bestScore = score;
      saveBest();
    }
    updateHud(nowSec);

    document.getElementById("end-heading").textContent = victory ? "🏆 CHIẾN THẮNG!" : "💥 GAME OVER";
    document.getElementById("end-sub").textContent = victory
      ? "Bạn đã chinh phục 5 màn và tiêu diệt Tàu Mẹ Boss!"
      : "Phi thuyền đã hết lượt. Hãy thử lại nhé!";
    document.getElementById("end-score").textContent = String(score);
    document.getElementById("end-best").textContent = String(bestScore);
    document.getElementById("end-kills").textContent = String(kills);
    document.getElementById("modal-end").hidden = false;
  }

  let astTimer = 0.7;
  let enTimer = 1.2;

  function stepGame(dt, nowSec) {
    const dm = DIFF_MULT[difficulty];
    stageElapsed += dt;
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (player.shieldTimer > 0) player.shieldTimer = Math.max(0, player.shieldTimer - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

    /* Chuyển màn sau mỗi ~14s (Màn 5 xuất hiện Boss) */
    if (stage < TOTAL_STAGES && stageElapsed >= 14) {
      stage += 1;
      stageElapsed = 0;
      const names = ["", "MÀN 1: VÙNG KHÔNG GIAN AN TOÀN", "MÀN 2: VÀNH ĐAI THIÊN THẠCH", "MÀN 3: KHU VỰC NGOÀI HÀNH TINH", "MÀN 4: VÙNG KHÔNG GIAN NGUY HIỂM", "MÀN 5: PHÁO ĐÀI NGÂN HÀ"];
      showStageBanner(names[stage] || `MÀN ${stage}`);
    } else if (stage === TOTAL_STAGES && !bossSpawned && stageElapsed >= 4) {
      bossSpawned = true;
      spawnEnemy(true);
    }

    /* Nền sao chuyển động */
    stars.forEach((s) => {
      s.y += s.spd * dt * (1 + stage * 0.12);
      if (s.y > viewH) { s.y = -4; s.x = Math.random() * viewW; }
    });

    /* Điều khiển phi thuyền bằng bàn phím */
    const spd = 290;
    let dxInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let dyInput = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (dxInput !== 0 || dyInput !== 0) {
      player.x += dxInput * spd * dt;
      player.y += dyInput * spd * dt;
      player.tilt += (dxInput * 0.22 - player.tilt) * Math.min(1, dt * 12);
    } else {
      player.tilt += (0 - player.tilt) * Math.min(1, dt * 10);
    }

    player.x = Math.max(24, Math.min(viewW - 24, player.x));
    player.y = Math.max(36, Math.min(viewH - 28, player.y));

    /* Tự động bắn laser */
    player.fireCd -= dt;
    if (autoFire && player.fireCd <= 0) {
      player.fireCd = player.weapon === "plasma" ? 0.34 : 0.2;
      firePlayerWeapon();
    }

    /* Sinh thiên thạch & phi thuyền địch */
    astTimer -= dt;
    if (astTimer <= 0) {
      spawnAsteroid();
      const baseAst = Math.max(0.45, 1.35 - stage * 0.16);
      astTimer = baseAst * dm.spawn;
    }

    enTimer -= dt;
    if (enTimer <= 0 && (!bossSpawned || enemies.length < 3)) {
      spawnEnemy(false);
      const baseEn = Math.max(0.8, 2.2 - stage * 0.24);
      enTimer = baseEn * dm.spawn;
    }

    /* Đạn người chơi */
    for (let i = playerBullets.length - 1; i >= 0; i--) {
      const b = playerBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > viewW + 20) {
        playerBullets.splice(i, 1);
      }
    }

    /* Đạn địch */
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const eb = enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (Math.hypot(eb.x - player.x, eb.y - player.y) < eb.r + 16) {
        damagePlayer(eb.dmg, nowSec);
        enemyBullets.splice(i, 1);
        continue;
      }
      if (eb.y > viewH + 20 || eb.x < -20 || eb.x > viewW + 20) {
        enemyBullets.splice(i, 1);
      }
    }

    /* Thiên thạch & va chạm */
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rot += a.vRot * dt;
      if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx); }
      if (a.x > viewW - a.r) { a.x = viewW - a.r; a.vx = -Math.abs(a.vx); }

      let hitBullet = false;
      for (let j = playerBullets.length - 1; j >= 0; j--) {
        const b = playerBullets[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) < b.r + a.r) {
          a.hp -= b.dmg;
          spawnParticles(b.x, b.y, "#facc15", 5, 0.7);
          if (b.kind !== "plasma") playerBullets.splice(j, 1);
          hitBullet = true;
          break;
        }
      }

      if (a.hp <= 0) {
        score += a.kind === "large" ? 30 : 15;
        playSfx("boom");
        spawnParticles(a.x, a.y, a.kind === "special" ? "#c084fc" : "#fb923c", 12);
        maybeDropPowerup(a.x, a.y);
        asteroids.splice(i, 1);
        continue;
      }

      if (!hitBullet && Math.hypot(a.x - player.x, a.y - player.y) < a.r + 18) {
        damagePlayer(18, nowSec);
        spawnParticles(a.x, a.y, "#fb923c", 10);
        asteroids.splice(i, 1);
        continue;
      }

      if (a.y > viewH + 40) asteroids.splice(i, 1);
    }

    /* Kẻ địch & Boss */
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.phase += dt * 3;
      if (e.kind === "boss") {
        e.x += e.vx * dt;
        if (e.x < 56) { e.x = 56; e.vx = Math.abs(e.vx); }
        if (e.x > viewW - 56) { e.x = viewW - 56; e.vx = -Math.abs(e.vx); }
        e.y = 84 + Math.sin(e.phase * 0.6) * 14;
      } else {
        e.x += (e.vx + Math.cos(e.phase) * 35) * dt;
        e.y += e.vy * dt;
      }

      if (e.kind === "fighter" || e.kind === "tank" || e.kind === "boss") {
        e.shootCd -= dt;
        if (e.shootCd <= 0) {
          e.shootCd = e.kind === "boss" ? 1.15 : 2.1;
          if (e.kind === "boss") {
            [-95, 0, 95].forEach((vx) => {
              enemyBullets.push({ x: e.x, y: e.y + 24, vx, vy: 225, r: 6, dmg: 14 });
            });
          } else {
            enemyBullets.push({ x: e.x, y: e.y + e.r, vx: 0, vy: 210, r: 5, dmg: 12 });
          }
        }
      }

      for (let j = playerBullets.length - 1; j >= 0; j--) {
        const b = playerBullets[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < b.r + e.r) {
          e.hp -= b.dmg;
          spawnParticles(b.x, b.y, "#22d3ee", 5, 0.7);
          if (b.kind !== "plasma") playerBullets.splice(j, 1);
          break;
        }
      }

      if (e.hp <= 0) {
        const wasBoss = e.kind === "boss";
        kills += 1;
        score += e.reward;
        playSfx("boom");
        spawnParticles(e.x, e.y, "#f472b6", wasBoss ? 32 : 14, wasBoss ? 1.6 : 1);
        maybeDropPowerup(e.x, e.y);
        enemies.splice(i, 1);
        if (wasBoss) {
          endSession(true, nowSec);
          return;
        }
        continue;
      }

      if (Math.hypot(e.x - player.x, e.y - player.y) < e.r + 18) {
        damagePlayer(e.kind === "boss" ? 30 : 20, nowSec);
        if (e.kind !== "boss") enemies.splice(i, 1);
        continue;
      }

      if (e.kind !== "boss" && e.y > viewH + 50) enemies.splice(i, 1);
    }

    /* Vật phẩm */
    for (let i = powerups.length - 1; i >= 0; i--) {
      const p = powerups[i];
      p.y += p.vy * dt;
      if (Math.hypot(p.x - player.x, p.y - player.y) < p.r + 22) {
        score += 30;
        playSfx("pickup");
        spawnParticles(p.x, p.y, "#4ade80", 12);
        if (p.type === "shield") player.shieldTimer = 7.0;
        else if (p.type === "health") player.hp = Math.min(player.maxHp, player.hp + 30);
        else if (p.type === "double") player.weapon = "double";
        else if (p.type === "triple") player.weapon = "triple";
        else if (p.type === "plasma") player.weapon = "plasma";
        else if (p.type === "bomb") player.bombReadyAt = 0;
        powerups.splice(i, 1);
        continue;
      }
      if (p.y > viewH + 30) powerups.splice(i, 1);
    }

    /* Hạt hiệu ứng */
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    updateHud(nowSec);
  }

  function renderFrame() {
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    ctx.save();
    if (shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    /* Nền vũ trụ & tinh vân */
    const sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, "#050816");
    sky.addColorStop(0.55, "#11193b");
    sky.addColorStop(1, "#251347");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.fillStyle = "rgba(168, 85, 247, 0.14)";
    ctx.beginPath();
    ctx.arc(viewW * 0.25, viewH * 0.28, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(34, 211, 238, 0.12)";
    ctx.beginPath();
    ctx.arc(viewW * 0.78, viewH * 0.62, 110, 0, Math.PI * 2);
    ctx.fill();

    /* Ngôi sao */
    stars.forEach((s) => {
      ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    /* Thiên thạch */
    asteroids.forEach((a) => {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.fillStyle = a.kind === "special" ? "#a855f7" : a.kind === "large" ? "#78716c" : "#a8a29e";
      ctx.beginPath();
      ctx.arc(0, 0, a.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e7e5e4";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });

    /* Kẻ địch & Boss */
    const enemyIcons = { scout: "👾", fighter: "🛸", tank: "🛰️", boss: "🐉" };
    enemies.forEach((e) => {
      ctx.font = `${Math.round(e.r * 1.45)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(enemyIcons[e.kind] || "👾", e.x, e.y);
    });

    /* Vật phẩm */
    const pwrIcons = { shield: "🛡️", health: "💚", double: "⚡", triple: "🔱", plasma: "🔮", bomb: "💣" };
    powerups.forEach((p) => {
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(pwrIcons[p.type] || "✨", p.x, p.y);
    });

    /* Đạn người chơi & đạn địch */
    playerBullets.forEach((b) => {
      ctx.fillStyle = b.kind === "plasma" ? "#e879f9" : "#22d3ee";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    enemyBullets.forEach((eb) => {
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2);
      ctx.fill();
    });

    /* Phi thuyền người chơi + động cơ phát sáng + lá chắn */
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.tilt);

    /* Ngọn lửa động cơ */
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(-7, 18);
    ctx.lineTo(0, 29 + Math.random() * 7);
    ctx.lineTo(7, 18);
    ctx.closePath();
    ctx.fill();

    /* Thân phi thuyền */
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 16);
    ctx.lineTo(0, 10);
    ctx.lineTo(-18, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (player.shieldTimer > 0) {
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    /* Hạt hiệu ứng */
    particles.forEach((pt) => {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function loop(ts) {
    if (modeState !== "playing") return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTime) / 1000));
    lastTime = ts;

    if (!isPaused) {
      stepGame(dt, ts / 1000);
    }
    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    if (id === "screen-start") loadBest();
  }

  function startSession() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    switchScreen("screen-play");
    resizeCanvas();
    resetRun();
    modeState = "playing";
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function bindEvents() {
    window.addEventListener("resize", () => {
      if (modeState === "playing") resizeCanvas();
    });

    document.querySelectorAll(".diff-btn").forEach((b) => {
      b.addEventListener("click", () => {
        difficulty = b.dataset.diff;
        document.querySelectorAll(".diff-btn").forEach((x) => x.classList.toggle("active", x === b));
      });
    });

    document.getElementById("btn-start-game").addEventListener("click", startSession);
    document.getElementById("btn-restart").addEventListener("click", startSession);
    document.getElementById("btn-end-retry").addEventListener("click", startSession);

    document.getElementById("btn-end-home").addEventListener("click", () => {
      document.getElementById("modal-end").hidden = true;
      modeState = "start";
      switchScreen("screen-start");
    });

    document.getElementById("btn-pause").addEventListener("click", () => {
      if (modeState !== "playing") return;
      isPaused = true;
      document.getElementById("btn-pause").hidden = true;
      document.getElementById("btn-resume").hidden = false;
      showStageBanner("⏸ TẠM DỪNG");
    });

    document.getElementById("btn-resume").addEventListener("click", () => {
      if (modeState !== "playing") return;
      isPaused = false;
      document.getElementById("btn-pause").hidden = false;
      document.getElementById("btn-resume").hidden = true;
      lastTime = performance.now();
    });

    document.getElementById("btn-bomb").addEventListener("click", () => triggerEnergyBomb(performance.now() / 1000));

    document.getElementById("btn-sound").addEventListener("click", () => {
      soundOn = !soundOn;
      document.getElementById("chk-sound").checked = soundOn;
    });

    document.getElementById("btn-open-guide").addEventListener("click", () => {
      document.getElementById("modal-guide").hidden = false;
    });
    document.getElementById("btn-close-guide").addEventListener("click", () => {
      document.getElementById("modal-guide").hidden = true;
    });

    document.getElementById("btn-open-settings").addEventListener("click", () => {
      document.getElementById("chk-sound").checked = soundOn;
      document.getElementById("chk-autofire").checked = autoFire;
      document.getElementById("modal-settings").hidden = false;
    });
    document.getElementById("btn-close-settings").addEventListener("click", () => {
      soundOn = document.getElementById("chk-sound").checked;
      autoFire = document.getElementById("chk-autofire").checked;
      document.getElementById("modal-settings").hidden = true;
    });

    /* Bàn phím */
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.left = true;
      if (k === "arrowright" || k === "d") keys.right = true;
      if (k === "arrowup" || k === "w") keys.up = true;
      if (k === "arrowdown" || k === "s") keys.down = true;
      if (k === " ") triggerEnergyBomb(performance.now() / 1000);
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") keys.left = false;
      if (k === "arrowright" || k === "d") keys.right = false;
      if (k === "arrowup" || k === "w") keys.up = false;
      if (k === "arrowdown" || k === "s") keys.down = false;
    });

    /* Chuột và chạm/kéo trên điện thoại */
    const canvas = document.getElementById("game-canvas");
    const moveToPointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      player.x = Math.max(24, Math.min(viewW - 24, clientX - rect.left));
      player.y = Math.max(36, Math.min(viewH - 28, clientY - rect.top));
    };

    canvas.addEventListener("mousedown", (e) => { pointerDragging = true; moveToPointer(e.clientX, e.clientY); });
    window.addEventListener("mousemove", (e) => { if (pointerDragging && modeState === "playing") moveToPointer(e.clientX, e.clientY); });
    window.addEventListener("mouseup", () => { pointerDragging = false; });

    canvas.addEventListener("touchstart", (e) => {
      e.preventDefault();
      pointerDragging = true;
      if (e.touches[0]) moveToPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    canvas.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (pointerDragging && e.touches[0]) moveToPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    window.addEventListener("touchend", () => { pointerDragging = false; });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadBest();
    bindEvents();
  });
})();