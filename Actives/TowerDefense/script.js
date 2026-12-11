(() => {
  const TOTAL_WAVES = 10;
  const GUIDE_KEY = "td_vuong_quoc_phong_thu_guide_v1";

  const TOWER_SPECS = {
    archer: {
      name: "Tháp Cung Thủ",
      icon: "🏹",
      cost: 60,
      color: "#16a34a",
      range: 135,
      fireRate: 1.35, // phát / giây
      damage: 22,
      splash: 0,
      slow: 0
    },
    mage: {
      name: "Tháp Pháp Sư",
      icon: "🔮",
      cost: 100,
      color: "#7c3aed",
      range: 175,
      fireRate: 0.65,
      damage: 52,
      splash: 0,
      slow: 0
    },
    frost: {
      name: "Tháp Băng",
      icon: "❄️",
      cost: 80,
      color: "#0284c7",
      range: 130,
      fireRate: 1.0,
      damage: 12,
      splash: 0,
      slow: 0.45
    },
    cannon: {
      name: "Tháp Đại Bác",
      icon: "💣",
      cost: 130,
      color: "#ea580c",
      range: 135,
      fireRate: 0.55,
      damage: 44,
      splash: 62,
      slow: 0
    }
  };

  const ENEMY_SPECS = {
    goblin: { name: "Goblin", icon: "👺", hp: 55, speed: 74, reward: 14, dmg: 1, radius: 14, color: "#4ade80" },
    orc:    { name: "Orc",    icon: "👹", hp: 145, speed: 44, reward: 22, dmg: 2, radius: 18, color: "#f87171" },
    bat:    { name: "Dơi quỷ",icon: "🦇", hp: 65, speed: 98, reward: 18, dmg: 1, radius: 14, color: "#a78bfa" },
    golem:  { name: "Golem",  icon: "🪨", hp: 260, speed: 32, reward: 32, dmg: 3, radius: 21, color: "#94a3b8" },
    dragon: { name: "Rồng Bóng Tối", icon: "🐉", hp: 900, speed: 38, reward: 100, dmg: 10, radius: 28, color: "#e11d48" }
  };

  /* Thành phần logic tách rõ: Bản đồ, Wave, Tháp, Quái vật, Đạn & Hiệu ứng */
  const MapModule = {
    /* Tọa độ chuẩn hóa theo tỷ lệ bản đồ (0..1) để responsive mượt mà */
    normWaypoints: [
      [0.04, 0.24],
      [0.28, 0.24],
      [0.28, 0.72],
      [0.56, 0.72],
      [0.56, 0.28],
      [0.80, 0.28],
      [0.80, 0.62],
      [0.94, 0.62]
    ],
    normBuildSpots: [
      [0.16, 0.44], [0.41, 0.52], [0.41, 0.86],
      [0.68, 0.50], [0.68, 0.14], [0.16, 0.10],
      [0.89, 0.42], [0.89, 0.80]
    ],
    getWaypoints(w, h) {
      return this.normWaypoints.map(([nx, ny]) => ({ x: nx * w, y: ny * h }));
    },
    getBuildSpots(w, h) {
      return this.normBuildSpots.map(([nx, ny], idx) => ({ id: idx, x: nx * w, y: ny * h }));
    }
  };

  let viewW = 820;
  let viewH = 480;
  let rafId = null;
  let lastTs = 0;

  let gold = 200;
  let castleHp = 20;
  let score = 0;
  let kills = 0;
  let builtCount = 0;

  let waveNumber = 0; // 0..10
  let waveActive = false;
  let waveSpawnQueue = [];
  let waveTotalCount = 0;
  let spawnCooldown = 0;

  let speedMult = 1;
  let isPaused = false;
  let isEnded = false;
  let soundOn = true;

  let selectedBuildType = null; // 'archer' | 'mage' | 'frost' | 'cannon' | null
  let inspectedTowerId = null;

  let towers = [];      // { id, spotId, type, x, y, level, angle, cd, flashTimer }
  let enemies = [];     // { id, type, x, y, hp, maxHp, speed, baseSpeed, reward, dmg, radius, wpIdx, slowTimer, hitFlash }
  let projectiles = []; // { x, y, vx, vy, speed, targetId, damage, splash, slow, color, kind }
  let effects = [];     // { x, y, r, maxR, life, color, text }
  let nextEntityId = 1;

  function playSfx(kind) {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const map = { build: 620, upgrade: 880, shoot: 520, kill: 760, wave: 920, win: 1040, lose: 180 };
      osc.type = kind === "lose" ? "triangle" : "sine";
      osc.frequency.value = map[kind] || 500;
      g.gain.value = 0.045;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (_) {}
  }

  function showBanner(msg, ms = 1800) {
    const el = document.getElementById("banner-toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showBanner._t);
    showBanner._t = setTimeout(() => { el.hidden = true; }, ms);
  }

  function getTowerStats(t) {
    const spec = TOWER_SPECS[t.type];
    const lvlScale = 1 + (t.level - 1) * 0.42;
    return {
      damage: Math.round(spec.damage * lvlScale),
      range: Math.round(spec.range * (1 + (t.level - 1) * 0.12)),
      fireRate: spec.fireRate * (1 + (t.level - 1) * 0.14),
      upgradeCost: t.level < 3 ? Math.round(spec.cost * (t.level * 0.85)) : null,
      sellValue: Math.round(spec.cost * 0.65 * t.level)
    };
  }

  /* Wave Builder cho 10 đợt quái vật */
  const WaveManager = {
    buildQueueForWave(wNum) {
      const q = [];
      const hpMult = 1 + (wNum - 1) * 0.16;
      const pushE = (type, count, interval) => {
        for (let i = 0; i < count; i++) q.push({ type, interval, hpMult });
      };

      if (wNum === 1) pushE("goblin", 5, 1.15);
      else if (wNum <= 3) pushE("goblin", 6 + wNum * 2, 0.95);
      else if (wNum <= 5) {
        pushE("goblin", 5, 0.85);
        pushE("orc", 3 + (wNum - 3), 1.3);
        pushE("bat", 3 + (wNum - 3), 0.9);
      } else if (wNum <= 7) {
        pushE("orc", 5, 1.1);
        pushE("bat", 5, 0.8);
        pushE("golem", 2 + (wNum - 6), 1.6);
      } else if (wNum <= 9) {
        pushE("goblin", 5, 0.7);
        pushE("bat", 5, 0.7);
        pushE("orc", 4, 1.0);
        pushE("golem", 3, 1.4);
      } else {
        pushE("orc", 4, 0.9);
        pushE("golem", 3, 1.3);
        pushE("dragon", 1, 2.0);
      }
      return q;
    },

    startNextWave() {
      if (isEnded || waveActive) return;
      if (waveNumber >= TOTAL_WAVES) return;
      waveNumber += 1;
      waveSpawnQueue = this.buildQueueForWave(waveNumber);
      waveTotalCount = waveSpawnQueue.length;
      spawnCooldown = 0.25;
      waveActive = true;
      playSfx("wave");
      showBanner(waveNumber === 10 ? "🐉 ĐỢT 10: BOSS RỒNG BÓNG TỐI XUẤT HIỆN!" : `🌊 Đợt ${waveNumber} bắt đầu!`);
      updateHud();
    }
  };

  function resizeCanvas() {
    const canvas = document.getElementById("game-canvas");
    const box = document.getElementById("canvas-box");
    if (!canvas || !box) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevW = viewW;
    const prevH = viewH;
    viewW = Math.max(300, box.clientWidth || 780);
    viewH = Math.max(320, box.clientHeight || 480);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (prevW > 0 && prevH > 0) {
      const rx = viewW / prevW;
      const ry = viewH / prevH;
      towers.forEach((t) => { t.x *= rx; t.y *= ry; });
      enemies.forEach((e) => { e.x *= rx; e.y *= ry; });
      projectiles.forEach((p) => { p.x *= rx; p.y *= ry; });
    }
  }

  function updateHud() {
    document.getElementById("hud-gold").textContent = String(gold);
    document.getElementById("hud-hp").textContent = String(castleHp);
    document.getElementById("hud-wave").textContent = `${waveNumber}/${TOTAL_WAVES}`;
    document.getElementById("hud-score").textContent = String(score);

    const remaining = enemies.length + waveSpawnQueue.length;
    const doneRatio = waveTotalCount > 0 ? Math.max(0, Math.min(100, ((waveTotalCount - remaining) / waveTotalCount) * 100)) : 0;
    document.getElementById("wave-progress-fill").style.width = `${doneRatio}%`;
    document.getElementById("wave-status-txt").textContent = waveActive
      ? `Đợt ${waveNumber}/${TOTAL_WAVES} — Quái còn lại: ${remaining}`
      : waveNumber >= TOTAL_WAVES
        ? "Đã hoàn tất toàn bộ 10 đợt!"
        : `Sẵn sàng gọi Đợt ${waveNumber + 1}/${TOTAL_WAVES}`;

    document.getElementById("btn-next-wave").disabled = waveActive || waveNumber >= TOTAL_WAVES || isEnded;
    renderInspector();
  }

  function renderInspector() {
    const card = document.getElementById("inspector-card");
    const t = towers.find((item) => item.id === inspectedTowerId);
    if (!t) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    const st = getTowerStats(t);
    document.getElementById("insp-title").textContent = `${TOWER_SPECS[t.type].icon} ${TOWER_SPECS[t.type].name}`;
    document.getElementById("insp-level").textContent = `Cấp ${t.level}/3`;
    document.getElementById("insp-dmg").textContent = String(st.damage);
    document.getElementById("insp-range").textContent = String(st.range);
    document.getElementById("insp-up-cost").textContent = st.upgradeCost ? `🪙 ${st.upgradeCost}` : "Tối đa";
    document.getElementById("insp-sell-val").textContent = String(st.sellValue);

    const upBtn = document.getElementById("btn-upgrade");
    upBtn.disabled = !st.upgradeCost || gold < st.upgradeCost;
  }

  function handleCanvasTap(clientX, clientY) {
    if (isEnded) return;
    const rect = document.getElementById("game-canvas").getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    /* 1. Kiểm tra nhấn trúng tháp đã xây */
    const clickedTower = towers.find((t) => Math.hypot(t.x - x, t.y - y) <= 24);
    if (clickedTower) {
      inspectedTowerId = clickedTower.id;
      selectedBuildType = null;
      document.querySelectorAll(".tower-card").forEach((c) => c.classList.remove("selected"));
      updateHud();
      return;
    }

    inspectedTowerId = null;

    /* 2. Nếu đang chọn loại tháp để xây: kiểm tra bệ xây hợp lệ */
    if (selectedBuildType) {
      const spots = MapModule.getBuildSpots(viewW, viewH);
      const spot = spots.find((s) => Math.hypot(s.x - x, s.y - y) <= 26);
      if (!spot) {
        showBanner("Chỉ xây tháp trên các bệ xây (không chắn đường đi)!");
        updateHud();
        return;
      }
      if (towers.some((t) => t.spotId === spot.id)) {
        showBanner("Vị trí này đã có tháp!");
        updateHud();
        return;
      }
      const spec = TOWER_SPECS[selectedBuildType];
      if (gold < spec.cost) {
        showBanner("Không đủ vàng để xây tháp này!");
        updateHud();
        return;
      }

      gold -= spec.cost;
      builtCount += 1;
      towers.push({
        id: nextEntityId++,
        spotId: spot.id,
        type: selectedBuildType,
        x: spot.x,
        y: spot.y,
        level: 1,
        angle: 0,
        cd: 0,
        flashTimer: 0.25
      });
      effects.push({ x: spot.x, y: spot.y, r: 8, maxR: 34, life: 0.28, color: spec.color, text: "" });
      playSfx("build");
      showBanner(`Đã xây ${spec.name}!`);
      updateHud();
      return;
    }

    updateHud();
  }

  function stepSimulation(dt) {
    const wps = MapModule.getWaypoints(viewW, viewH);

    /* Sinh quái vật theo đợt */
    if (waveActive) {
      spawnCooldown -= dt;
      if (waveSpawnQueue.length > 0 && spawnCooldown <= 0) {
        const nextItem = waveSpawnQueue.shift();
        const spec = ENEMY_SPECS[nextItem.type];
        const startPt = wps[0];
        enemies.push({
          id: nextEntityId++,
          type: nextItem.type,
          x: startPt.x,
          y: startPt.y,
          hp: Math.round(spec.hp * nextItem.hpMult),
          maxHp: Math.round(spec.hp * nextItem.hpMult),
          speed: spec.speed,
          baseSpeed: spec.speed,
          reward: spec.reward,
          dmg: spec.dmg,
          radius: spec.radius,
          wpIdx: 1,
          slowTimer: 0,
          hitFlash: 0
        });
        spawnCooldown = nextItem.interval;
      } else if (waveSpawnQueue.length === 0 && enemies.length === 0) {
        waveActive = false;
        score += waveNumber * 50;
        gold += 25;
        if (waveNumber >= TOTAL_WAVES) {
          finishGame(true);
          return;
        }
        showBanner(`🎉 Hoàn thành Đợt ${waveNumber}! +25 vàng chuẩn bị.`);
      }
    }

    /* Cập nhật quái vật di chuyển dọc tuyến đường cố định */
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.slowTimer > 0) {
        e.slowTimer = Math.max(0, e.slowTimer - dt);
        e.speed = e.baseSpeed * 0.55;
      } else {
        e.speed = e.baseSpeed;
      }
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

      const targetWp = wps[e.wpIdx];
      if (!targetWp) {
        castleHp = Math.max(0, castleHp - e.dmg);
        enemies.splice(i, 1);
        if (castleHp <= 0) {
          finishGame(false);
          return;
        }
        continue;
      }

      const dx = targetWp.x - e.x;
      const dy = targetWp.y - e.y;
      const dist = Math.hypot(dx, dy);
      const step = e.speed * dt;
      if (dist <= step) {
        e.x = targetWp.x;
        e.y = targetWp.y;
        e.wpIdx += 1;
      } else if (dist > 0) {
        e.x += (dx / dist) * step;
        e.y += (dy / dist) * step;
      }
    }

    /* Tháp tự động nhắm mục tiêu còn sống và bắn đạn */
    towers.forEach((t) => {
      if (t.flashTimer > 0) t.flashTimer = Math.max(0, t.flashTimer - dt);
      t.cd -= dt;
      const st = getTowerStats(t);
      const spec = TOWER_SPECS[t.type];

      let target = null;
      let bestDist = Infinity;
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - t.x, e.y - t.y);
        if (d <= st.range && d < bestDist) {
          bestDist = d;
          target = e;
        }
      }

      if (target) {
        t.angle = Math.atan2(target.y - t.y, target.x - t.x);
        if (t.cd <= 0) {
          t.cd = 1 / Math.max(0.2, st.fireRate);
          projectiles.push({
            x: t.x,
            y: t.y,
            targetId: target.id,
            lastX: target.x,
            lastY: target.y,
            speed: 340,
            damage: st.damage,
            splash: spec.splash,
            slow: spec.slow,
            color: spec.color,
            type: t.type
          });
          playSfx("shoot");
        }
      }
    });

    /* Cập nhật đạn & va chạm */
    const applyDamageToEnemy = (enemy, dmg, slowAmt) => {
      enemy.hp -= dmg;
      enemy.hitFlash = 0.12;
      if (slowAmt > 0) enemy.slowTimer = 2.2;
      if (enemy.hp <= 0) {
        gold += enemy.reward;
        score += enemy.reward * 5;
        kills += 1;
        effects.push({ x: enemy.x, y: enemy.y, r: 6, maxR: 28, life: 0.25, color: "#facc15", text: `+${enemy.reward}🪙` });
        playSfx("kill");
      }
    };

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      const tgt = enemies.find((e) => e.id === p.targetId && e.hp > 0);
      const tx = tgt ? tgt.x : p.lastX;
      const ty = tgt ? tgt.y : p.lastY;
      if (tgt) { p.lastX = tgt.x; p.lastY = tgt.y; }

      const dx = tx - p.x;
      const dy = ty - p.y;
      const dist = Math.hypot(dx, dy);
      const moveDist = p.speed * dt;

      if (dist <= moveDist + 8) {
        if (p.splash > 0) {
          effects.push({ x: tx, y: ty, r: 10, maxR: p.splash, life: 0.3, color: "#fb923c", text: "" });
          enemies.forEach((e) => {
            if (e.hp > 0 && Math.hypot(e.x - tx, e.y - ty) <= p.splash) {
              applyDamageToEnemy(e, p.damage, p.slow);
            }
          });
        } else if (tgt) {
          applyDamageToEnemy(tgt, p.damage, p.slow);
        }
        projectiles.splice(i, 1);
      } else if (dist > 0) {
        p.x += (dx / dist) * moveDist;
        p.y += (dy / dist) * moveDist;
      }
    }

    enemies = enemies.filter((e) => e.hp > 0);

    /* Cập nhật hiệu ứng */
    for (let i = effects.length - 1; i >= 0; i--) {
      const ef = effects[i];
      ef.life -= dt;
      ef.r += ((ef.maxR - ef.r) * Math.min(1, dt * 10));
      if (ef.life <= 0) effects.splice(i, 1);
    }

    updateHud();
  }

  function renderMapAndEntities() {
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");

    /* 1. Cỏ xanh & trang trí tự nhiên */
    ctx.fillStyle = "#86efac";
    ctx.fillRect(0, 0, viewW, viewH);

    /* Hồ nước & cây bụi trang trí */
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.ellipse(viewW * 0.14, viewH * 0.84, 54, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "22px sans-serif";
    ctx.fillText("🌲", viewW * 0.07, viewH * 0.62);
    ctx.fillText("🌳", viewW * 0.48, viewH * 0.14);
    ctx.fillText("🪨", viewW * 0.90, viewH * 0.20);

    /* 2. Con đường uốn lượn & Lâu đài ở cuối đường */
    const wps = MapModule.getWaypoints(viewW, viewH);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 42;
    ctx.beginPath();
    wps.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
    ctx.stroke();

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.restore();

    const lastWp = wps[wps.length - 1];
    ctx.font = "36px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🏰", lastWp.x, lastWp.y - 6);

    /* 3. Các vị trí xây tháp */
    const spots = MapModule.getBuildSpots(viewW, viewH);
    spots.forEach((s) => {
      const occupied = towers.some((t) => t.spotId === s.id);
      if (!occupied) {
        ctx.fillStyle = selectedBuildType ? "rgba(250, 204, 21, 0.72)" : "rgba(255, 255, 255, 0.75)";
        ctx.beginPath();
        ctx.arc(s.x, s.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    /* 4. Tháp & tầm bắn của tháp đang chọn */
    towers.forEach((t) => {
      const spec = TOWER_SPECS[t.type];
      const st = getTowerStats(t);
      if (t.id === inspectedTowerId) {
        ctx.fillStyle = "rgba(2, 132, 199, 0.14)";
        ctx.strokeStyle = "#0284c7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(t.x, t.y, st.range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = t.flashTimer > 0 ? "#fef08a" : spec.color;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#0f172a";
      ctx.stroke();

      ctx.rotate(t.angle);
      ctx.font = "20px sans-serif";
      ctx.fillText(spec.icon, 0, 1);
      ctx.restore();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(`Lv.${t.level}`, t.x, t.y + 27);
    });

    /* 5. Quái vật & thanh máu */
    enemies.forEach((e) => {
      const spec = ENEMY_SPECS[e.type];
      ctx.save();
      ctx.translate(e.x, e.y);
      if (e.slowTimer > 0) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.font = `${e.radius * 1.5}px sans-serif`;
      ctx.fillText(spec.icon, 0, 1);

      /* Thanh máu */
      const bw = Math.max(24, e.radius * 1.6);
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(-bw / 2, -e.radius - 10, bw, 5);
      ctx.fillStyle = ratio > 0.45 ? "#22c55e" : "#ef4444";
      ctx.fillRect(-bw / 2, -e.radius - 10, bw * ratio, 5);
      ctx.restore();
    });

    /* 6. Đạn */
    projectiles.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.splash > 0 ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
    });

    /* 7. Hiệu ứng nổ / nâng cấp / thưởng vàng */
    effects.forEach((ef) => {
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.r, 0, Math.PI * 2);
      ctx.stroke();
      if (ef.text) {
        ctx.fillStyle = "#b45309";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText(ef.text, ef.x, ef.y - 16);
      }
    });
  }

  function finishGame(won) {
    isEnded = true;
    playSfx(won ? "win" : "lose");
    if (won) {
      for (let i = 0; i < 6; i++) {
        effects.push({
          x: viewW * (0.2 + i * 0.12),
          y: viewH * (0.25 + (i % 2) * 0.15),
          r: 10,
          maxR: 65,
          life: 0.7,
          color: ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6"][i % 4],
          text: "🎆"
        });
      }
      renderMapAndEntities();
    }
    document.getElementById("end-title").textContent = won ? "🏆 CHIẾN THẮNG VƯƠNG QUỐC!" : "💔 LÂU ĐÀI THẤT THỦ!";
    document.getElementById("end-msg").textContent = won
      ? "Bạn đã vượt qua cả 10 đợt quái vật và bảo vệ lâu đài an toàn!"
      : "Quái vật đã tiến vào lâu đài. Hãy thử lại và bố trí tháp hợp lý hơn nhé!";
    document.getElementById("end-score").textContent = String(score);
    document.getElementById("end-kills").textContent = String(kills);
    document.getElementById("end-built").textContent = String(builtCount);
    document.getElementById("end-modal").hidden = false;
  }

  function gameLoop(ts) {
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!isPaused && !isEnded) {
      stepSimulation(rawDt * speedMult);
    }
    renderMapAndEntities();
    rafId = requestAnimationFrame(gameLoop);
  }

  function resetMatch() {
    gold = 200;
    castleHp = 20;
    score = 0;
    kills = 0;
    builtCount = 0;
    waveNumber = 0;
    waveActive = false;
    waveSpawnQueue = [];
    waveTotalCount = 0;
    spawnCooldown = 0;
    speedMult = 1;
    isPaused = false;
    isEnded = false;
    selectedBuildType = null;
    inspectedTowerId = null;
    towers = [];
    enemies = [];
    projectiles = [];
    effects = [];

    document.getElementById("end-modal").hidden = true;
    document.getElementById("btn-pause").hidden = false;
    document.getElementById("btn-resume").hidden = true;
    document.getElementById("btn-speed").textContent = "⚡ Tốc độ: 1x";
    document.querySelectorAll(".tower-card").forEach((c) => c.classList.remove("selected"));
    updateHud();
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);

    document.querySelectorAll(".tower-card").forEach((card) => {
      card.addEventListener("click", () => {
        const type = card.dataset.tower;
        if (selectedBuildType === type) {
          selectedBuildType = null;
          card.classList.remove("selected");
        } else {
          selectedBuildType = type;
          inspectedTowerId = null;
          document.querySelectorAll(".tower-card").forEach((c) => c.classList.remove("selected"));
          card.classList.add("selected");
        }
        updateHud();
      });
    });

    const canvas = document.getElementById("game-canvas");
    canvas.addEventListener("click", (e) => handleCanvasTap(e.clientX, e.clientY));

    document.getElementById("btn-next-wave").addEventListener("click", () => WaveManager.startNextWave());

    document.getElementById("btn-pause").addEventListener("click", () => {
      if (isEnded) return;
      isPaused = true;
      document.getElementById("btn-pause").hidden = true;
      document.getElementById("btn-resume").hidden = false;
      showBanner("⏸ Đã tạm dừng");
    });

    document.getElementById("btn-resume").addEventListener("click", () => {
      isPaused = false;
      document.getElementById("btn-pause").hidden = false;
      document.getElementById("btn-resume").hidden = true;
      showBanner("▶ Tiếp tục chiến đấu!");
    });

    document.getElementById("btn-speed").addEventListener("click", (e) => {
      speedMult = speedMult === 1 ? 2 : 1;
      e.target.textContent = `⚡ Tốc độ: ${speedMult}x`;
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      soundOn = !soundOn;
      e.target.textContent = `🔊 Âm thanh: ${soundOn ? "BẬT" : "TẮT"}`;
    });

    document.getElementById("btn-upgrade").addEventListener("click", () => {
      const t = towers.find((item) => item.id === inspectedTowerId);
      if (!t || t.level >= 3) return;
      const st = getTowerStats(t);
      if (!st.upgradeCost || gold < st.upgradeCost) return;
      gold -= st.upgradeCost;
      t.level += 1;
      t.flashTimer = 0.35;
      effects.push({ x: t.x, y: t.y, r: 10, maxR: 42, life: 0.35, color: "#22c55e", text: `Lv.${t.level}!` });
      playSfx("upgrade");
      updateHud();
    });

    document.getElementById("btn-sell").addEventListener("click", () => {
      const idx = towers.findIndex((item) => item.id === inspectedTowerId);
      if (idx === -1) return;
      const st = getTowerStats(towers[idx]);
      gold += st.sellValue;
      towers.splice(idx, 1);
      inspectedTowerId = null;
      playSfx("build");
      updateHud();
    });

    document.getElementById("btn-end-restart").addEventListener("click", resetMatch);

    document.getElementById("btn-guide").addEventListener("click", () => {
      document.getElementById("guide-modal").hidden = false;
    });
    document.getElementById("btn-close-guide").addEventListener("click", () => {
      document.getElementById("guide-modal").hidden = true;
      try { localStorage.setItem(GUIDE_KEY, "1"); } catch (_) {}
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    resizeCanvas();
    bindEvents();
    resetMatch();

    let seenGuide = false;
    try { seenGuide = localStorage.getItem(GUIDE_KEY) === "1"; } catch (_) {}
    if (!seenGuide) {
      document.getElementById("guide-modal").hidden = false;
    }

    lastTs = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  });
})();