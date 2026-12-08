(() => {
  const STORAGE_KEY = "my_dream_room_v1";

  const CATALOG = [
    { id: "bed", name: "Giường xinh", icon: "🛏️", cat: "furniture", defaultColor: "#fbcfe8" },
    { id: "desk", name: "Bàn học", icon: "🪑", cat: "furniture", defaultColor: "#fed7aa" },
    { id: "bookshelf", name: "Kệ sách", icon: "📚", cat: "furniture", defaultColor: "#fde68a" },
    { id: "wardrobe", name: "Tủ đồ", icon: "🗄️", cat: "furniture", defaultColor: "#ddd6fe" },
    { id: "lamp", name: "Đèn bàn", icon: "💡", cat: "decor", defaultColor: "#fef08a" },
    { id: "painting", name: "Tranh treo", icon: "🖼️", cat: "decor", defaultColor: "#bae6fd" },
    { id: "rug", name: "Thảm êm", icon: "🧶", cat: "decor", defaultColor: "#bbf7d0" },
    { id: "window", name: "Cửa sổ", icon: "🪟", cat: "decor", defaultColor: "#e0f2fe" },
    { id: "plant", name: "Cây xanh", icon: "🪴", cat: "nature", defaultColor: "#86efac" },
    { id: "pet", name: "Thú cưng", icon: "🐶", cat: "nature", defaultColor: "#ffedd5" }
  ];

  const CHALLENGES = [
    {
      id: "c1",
      title: "Thử thách 1: Góc học tập ấm áp",
      desc: "Đặt ít nhất 1 Bàn học và 1 Đèn bàn vào phòng.",
      check: (items) => items.some((i) => i.type === "desk") && items.some((i) => i.type === "lamp")
    },
    {
      id: "c2",
      title: "Thử thách 2: Phòng ngủ mơ ước",
      desc: "Đặt Giường xinh và có ít nhất 3 món đồ trong phòng.",
      check: (items) => items.some((i) => i.type === "bed") && items.length >= 3
    },
    {
      id: "c3",
      title: "Thử thách 3: Góc thiên nhiên xanh",
      desc: "Đặt ít nhất 1 Cây xanh hoặc Thú cưng vào căn phòng.",
      check: (items) => items.some((i) => i.type === "plant" || i.type === "pet")
    },
    {
      id: "c4",
      title: "Thử thách 4: Trang trí rực rỡ",
      desc: "Đặt Tranh treo hoặc Thảm êm và có ít nhất 4 món đồ.",
      check: (items) => items.some((i) => i.type === "painting" || i.type === "rug") && items.length >= 4
    },
    {
      id: "c5",
      title: "Thử thách 5: Đổi sắc màu cá tính",
      desc: "Đổi màu một món đồ sang tông màu khác màu mặc định ban đầu.",
      check: (items) => items.some((i) => i.color && i.color.toLowerCase() !== i.defaultColor.toLowerCase())
    },
    {
      id: "c6",
      title: "Thử thách 6: Nhà thiết kế nhí",
      desc: "Sắp xếp ít nhất 6 món đồ để căn phòng thật sinh động.",
      check: (items) => items.length >= 6
    }
  ];

  const ROOM_THEMES = {
    pastel_peach: { wall: "#fef3c7", floor: "#fde68a" },
    mint_sky: { wall: "#e0f2fe", floor: "#ccfbf1" },
    lavender_sun: { wall: "#ede9fe", floor: "#fef9c3" }
  };

  function createDefaultSave() {
    return {
      score: 0,
      completedChallenges: [],
      activeChallengeId: "c1",
      savedRooms: [],
      currentRoom: {
        theme: "pastel_peach",
        wallColor: "#fef3c7",
        floorColor: "#fde68a",
        items: [
          { uid: "init_1", type: "bed", name: "Giường xinh", icon: "🛏️", color: "#fbcfe8", defaultColor: "#fbcfe8", x: 60, y: 185, rot: 0, scale: 1 },
          { uid: "init_2", type: "plant", name: "Cây xanh", icon: "🪴", color: "#86efac", defaultColor: "#86efac", x: 420, y: 210, rot: 0, scale: 1 }
        ]
      }
    };
  }

  let save = createDefaultSave();
  let selectedUid = null;
  let activeCat = "all";
  let undoStack = [];
  let redoStack = [];

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2200);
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
    undoStack = [JSON.stringify(save.currentRoom)];
    redoStack = [];
  }

  function pushUndo() {
    undoStack.push(JSON.stringify(save.currentRoom));
    if (undoStack.length > 25) undoStack.shift();
    redoStack = [];
  }

  function getSelectedItem() {
    return save.currentRoom.items.find((i) => i.uid === selectedUid) || null;
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");

    const mapBtn = {
      "screen-home": "nav-home",
      "screen-design": "nav-design",
      "screen-challenges": "nav-challenges",
      "screen-collection": "nav-collection",
      "screen-guide": "nav-guide"
    };
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    if (mapBtn[id]) document.getElementById(mapBtn[id]).classList.add("active");

    if (id === "screen-home") renderHome();
    if (id === "screen-design") renderDesign();
    if (id === "screen-challenges") renderChallenges();
    if (id === "screen-collection") renderCollection();
  }

  function renderHome() {
    document.getElementById("home-saved-count").textContent = String(save.savedRooms.length);
    document.getElementById("home-chal-count").textContent = `${save.completedChallenges.length} / ${CHALLENGES.length}`;
    document.getElementById("home-score").textContent = String(save.score);
  }

  function renderCatalog() {
    const list = activeCat === "all" ? CATALOG : CATALOG.filter((x) => x.cat === activeCat);
    const grid = document.getElementById("catalog-items-grid");
    grid.innerHTML = list.map((it) => `
      <div class="furn-card" data-fid="${it.id}">
        <span class="furn-icon">${it.icon}</span>
        <span class="furn-name">${it.name}</span>
      </div>
    `).join("");

    grid.querySelectorAll(".furn-card").forEach((card) => {
      card.addEventListener("click", () => {
        const base = CATALOG.find((x) => x.id === card.dataset.fid);
        if (!base) return;
        pushUndo();
        const canvas = document.getElementById("room-canvas");
        const maxX = Math.max(40, (canvas.clientWidth || 560) - 90);
        const newObj = {
          uid: `obj_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          type: base.id,
          name: base.name,
          icon: base.icon,
          color: base.defaultColor,
          defaultColor: base.defaultColor,
          x: Math.floor(40 + Math.random() * (maxX - 40)),
          y: Math.floor(80 + Math.random() * 240),
          rot: 0,
          scale: 1
        };
        save.currentRoom.items.push(newObj);
        selectedUid = newObj.uid;
        persist();
        renderDesign();
        toast(`Đã thêm ${base.name}`);
      });
    });
  }

  function renderInspector() {
    const sel = getSelectedItem();
    const label = document.getElementById("sel-item-label");
    const colorInp = document.getElementById("inp-item-color");
    if (!sel) {
      label.textContent = "Nhấn vào một món đồ trong phòng để chỉnh sửa.";
      return;
    }
    label.textContent = `Đang chọn: ${sel.name} (Xoay ${sel.rot}° • Cỡ ${Math.round(sel.scale * 100)}%)`;
    colorInp.value = sel.color || sel.defaultColor;
  }

  function renderActiveChallengeBox() {
    const ch = CHALLENGES.find((c) => c.id === save.activeChallengeId) || CHALLENGES[0];
    const done = save.completedChallenges.includes(ch.id);
    document.getElementById("active-challenge-box").innerHTML = `
      <div style="font-weight:800;font-size:0.88rem;color:#0f172a;">${done ? "✅ " : ""}${ch.title}</div>
      <p class="muted-small" style="margin-top:4px;">${ch.desc}</p>
    `;
  }

  function renderRoomCanvas() {
    const room = save.currentRoom;
    const canvas = document.getElementById("room-canvas");
    canvas.style.setProperty("--wall-bg", room.wallColor);
    canvas.style.setProperty("--floor-bg", room.floorColor);
    canvas.innerHTML = "";

    room.items.forEach((item) => {
      const el = document.createElement("div");
      el.className = `room-obj ${item.uid === selectedUid ? "selected" : ""}`;
      el.style.left = `${item.x}px`;
      el.style.top = `${item.y}px`;
      el.style.background = item.color || item.defaultColor;
      el.style.transform = `rotate(${item.rot || 0}deg) scale(${item.scale || 1})`;
      el.innerHTML = `<span class="obj-emoji">${item.icon}</span><span class="obj-cap">${item.name}</span>`;

      const startDrag = (clientX, clientY) => {
        selectedUid = item.uid;
        renderInspector();
        canvas.querySelectorAll(".room-obj").forEach((n) => n.classList.remove("selected"));
        el.classList.add("selected");
        pushUndo();

        const ox = clientX - item.x;
        const oy = clientY - item.y;

        const onMove = (mx, my) => {
          const maxX = Math.max(0, canvas.clientWidth - el.offsetWidth);
          const maxY = Math.max(0, canvas.clientHeight - el.offsetHeight);
          item.x = Math.max(0, Math.min(maxX, mx - ox));
          item.y = Math.max(0, Math.min(maxY, my - oy));
          el.style.left = `${item.x}px`;
          el.style.top = `${item.y}px`;
        };

        const handleMouseMove = (ev) => onMove(ev.clientX, ev.clientY);
        const handleMouseUp = () => {
          window.removeEventListener("mousemove", handleMouseMove);
          window.removeEventListener("mouseup", handleMouseUp);
          persist();
        };
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);

        const handleTouchMove = (ev) => {
          if (ev.touches[0]) onMove(ev.touches[0].clientX, ev.touches[0].clientY);
        };
        const handleTouchEnd = () => {
          window.removeEventListener("touchmove", handleTouchMove);
          window.removeEventListener("touchend", handleTouchEnd);
          persist();
        };
        window.addEventListener("touchmove", handleTouchMove, { passive: true });
        window.addEventListener("touchend", handleTouchEnd);
      };

      el.addEventListener("mousedown", (e) => {
        e.preventDefault();
        startDrag(e.clientX, e.clientY);
      });

      el.addEventListener("touchstart", (e) => {
        if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });

      canvas.appendChild(el);
    });
  }

  function renderDesign() {
    document.getElementById("inp-wall-color").value = save.currentRoom.wallColor;
    document.getElementById("inp-floor-color").value = save.currentRoom.floorColor;
    document.querySelectorAll(".theme-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.roomTheme === save.currentRoom.theme);
    });
    renderCatalog();
    renderRoomCanvas();
    renderInspector();
    renderActiveChallengeBox();
  }

  function renderChallenges() {
    const box = document.getElementById("challenge-list");
    box.innerHTML = CHALLENGES.map((c) => {
      const done = save.completedChallenges.includes(c.id);
      return `
        <div class="chal-card ${done ? "done" : ""}">
          <h4>${done ? "✅ " : "🎯 "}${c.title}</h4>
          <p class="muted-small" style="margin:6px 0 10px;">${c.desc}</p>
          <button type="button" class="btn-pri" data-do-chal="${c.id}">Làm thử thách này</button>
        </div>
      `;
    }).join("");

    box.querySelectorAll("[data-do-chal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        save.activeChallengeId = btn.dataset.doChal;
        persist();
        switchScreen("screen-design");
      });
    });
  }

  function renderCollection() {
    const grid = document.getElementById("collection-grid");
    if (!save.savedRooms.length) {
      grid.innerHTML = `<p class="muted-small">Bạn chưa lưu căn phòng nào. Hãy vào khu vực Thiết kế và bấm "Lưu căn phòng" nhé!</p>`;
      return;
    }

    grid.innerHTML = save.savedRooms.map((r, idx) => `
      <div class="col-card">
        <h4>${r.name || `Căn phòng #${idx + 1}`}</h4>
        <p class="muted-small" style="margin:4px 0 10px;">Số món đồ: ${r.items.length}</p>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn-pri" data-load-idx="${idx}">Mở phòng</button>
          <button type="button" class="tool-btn danger" data-del-idx="${idx}">Xóa</button>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll("[data-load-idx]").forEach((b) => {
      b.addEventListener("click", () => {
        const picked = save.savedRooms[Number(b.dataset.loadIdx)];
        if (!picked) return;
        pushUndo();
        save.currentRoom = JSON.parse(JSON.stringify(picked));
        selectedUid = save.currentRoom.items[0]?.uid || null;
        persist();
        switchScreen("screen-design");
        toast("Đã mở căn phòng từ Bộ sưu tập");
      });
    });

    grid.querySelectorAll("[data-del-idx]").forEach((b) => {
      b.addEventListener("click", () => {
        save.savedRooms.splice(Number(b.dataset.delIdx), 1);
        persist();
        renderCollection();
        toast("Đã xóa phòng khỏi Bộ sưu tập");
      });
    });
  }

  function bindEvents() {
    document.getElementById("brand-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-design").addEventListener("click", () => switchScreen("screen-design"));
    document.getElementById("nav-challenges").addEventListener("click", () => switchScreen("screen-challenges"));
    document.getElementById("nav-collection").addEventListener("click", () => switchScreen("screen-collection"));
    document.getElementById("nav-guide").addEventListener("click", () => switchScreen("screen-guide"));

    document.getElementById("btn-start-design").addEventListener("click", () => switchScreen("screen-design"));
    document.getElementById("btn-home-challenges").addEventListener("click", () => switchScreen("screen-challenges"));
    document.getElementById("btn-home-collection").addEventListener("click", () => switchScreen("screen-collection"));
    document.getElementById("btn-home-guide").addEventListener("click", () => switchScreen("screen-guide"));
    document.getElementById("btn-guide-go").addEventListener("click", () => switchScreen("screen-design"));

    document.getElementById("btn-reset-save").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      save = createDefaultSave();
      selectedUid = null;
      renderHome();
      switchScreen("screen-home");
      toast("Đã đặt lại toàn bộ tiến trình");
    });

    document.querySelectorAll(".cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat;
        document.querySelectorAll(".cat-btn").forEach((x) => x.classList.toggle("active", x === btn));
        renderCatalog();
      });
    });

    document.querySelectorAll(".theme-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.dataset.roomTheme;
        const th = ROOM_THEMES[key];
        if (!th) return;
        pushUndo();
        save.currentRoom.theme = key;
        save.currentRoom.wallColor = th.wall;
        save.currentRoom.floorColor = th.floor;
        persist();
        renderDesign();
      });
    });

    document.getElementById("inp-wall-color").addEventListener("input", (e) => {
      pushUndo();
      save.currentRoom.wallColor = e.target.value;
      persist();
      renderRoomCanvas();
    });

    document.getElementById("inp-floor-color").addEventListener("input", (e) => {
      pushUndo();
      save.currentRoom.floorColor = e.target.value;
      persist();
      renderRoomCanvas();
    });

    /* Chỉnh sửa món đồ */
    document.getElementById("inp-item-color").addEventListener("input", (e) => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      sel.color = e.target.value;
      persist();
      renderRoomCanvas();
    });

    document.getElementById("btn-rot-left").addEventListener("click", () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      sel.rot = ((Number(sel.rot) || 0) - 15) % 360;
      persist(); renderRoomCanvas(); renderInspector();
    });

    document.getElementById("btn-rot-right").addEventListener("click", () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      sel.rot = ((Number(sel.rot) || 0) + 15) % 360;
      persist(); renderRoomCanvas(); renderInspector();
    });

    document.getElementById("btn-scale-up").addEventListener("click", () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      sel.scale = Math.min(1.6, Number(((sel.scale || 1) + 0.15).toFixed(2)));
      persist(); renderRoomCanvas(); renderInspector();
    });

    document.getElementById("btn-scale-down").addEventListener("click", () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      sel.scale = Math.max(0.65, Number(((sel.scale || 1) - 0.15).toFixed(2)));
      persist(); renderRoomCanvas(); renderInspector();
    });

    document.getElementById("btn-bring-front").addEventListener("click", () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      save.currentRoom.items = save.currentRoom.items.filter((x) => x.uid !== sel.uid);
      save.currentRoom.items.push(sel);
      persist(); renderRoomCanvas();
    });

    document.getElementById("btn-delete-item").addEventListener("click", () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      save.currentRoom.items = save.currentRoom.items.filter((x) => x.uid !== sel.uid);
      selectedUid = save.currentRoom.items[0]?.uid || null;
      persist(); renderRoomCanvas(); renderInspector();
    });

    document.getElementById("btn-undo").addEventListener("click", () => {
      if (!undoStack.length) return;
      redoStack.push(JSON.stringify(save.currentRoom));
      save.currentRoom = JSON.parse(undoStack.pop());
      persist(); renderDesign();
    });

    document.getElementById("btn-redo").addEventListener("click", () => {
      if (!redoStack.length) return;
      undoStack.push(JSON.stringify(save.currentRoom));
      save.currentRoom = JSON.parse(redoStack.pop());
      persist(); renderDesign();
    });

    document.getElementById("btn-clear-room").addEventListener("click", () => {
      pushUndo();
      save.currentRoom.items = [];
      selectedUid = null;
      persist(); renderRoomCanvas(); renderInspector();
      toast("Đã dọn trống căn phòng");
    });

    document.getElementById("btn-save-room").addEventListener("click", () => {
      const copy = JSON.parse(JSON.stringify(save.currentRoom));
      copy.name = `Căn phòng #${save.savedRooms.length + 1}`;
      save.savedRooms.unshift(copy);
      save.score += 25;
      persist();
      toast("💾 Đã lưu căn phòng vào Bộ sưu tập (+25 điểm)!");
    });

    document.getElementById("btn-verify-challenge").addEventListener("click", () => {
      const ch = CHALLENGES.find((c) => c.id === save.activeChallengeId) || CHALLENGES[0];
      if (!ch.check(save.currentRoom.items)) {
        toast("Chưa đủ yêu cầu thử thách — hãy đặt thêm đồ hoặc đổi màu nhé!");
        return;
      }
      if (!save.completedChallenges.includes(ch.id)) {
        save.completedChallenges.push(ch.id);
        save.score += 100;
      }
      const next = CHALLENGES.find((x) => !save.completedChallenges.includes(x.id));
      if (next) save.activeChallengeId = next.id;
      persist();
      renderActiveChallengeBox();
      toast(`🎉 Hoàn thành ${ch.title} (+100 điểm)!`);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    restore();
    bindEvents();
    renderHome();
  });
})();