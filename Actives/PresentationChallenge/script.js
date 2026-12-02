(() => {
  const STORAGE_KEY = "nha_thiet_ke_trinh_chieu_nhi_v1";

  const MODES = [
    { id: "tan_binh", name: "1. Tân binh trình chiếu", desc: "Tạo, thêm, xóa, nhân bản và đổi thứ tự slide." },
    { id: "noi_dung", name: "2. Phù thủy nội dung", desc: "Nhập tiêu đề, nội dung, hộp văn bản, cỡ chữ, màu và căn lề." },
    { id: "thiet_ke", name: "3. Nghệ sĩ thiết kế", desc: "Chủ đề, màu nền, hình ảnh, biểu tượng, hình dạng & sắp xếp." },
    { id: "hieu_ung", name: "4. Phù thủy hiệu ứng", desc: "Hiệu ứng xuất hiện, nhấn mạnh, biến mất, thứ tự và chuyển tiếp." },
    { id: "dien_gia", name: "5. Diễn giả nhí", desc: "Trình chiếu từ đầu/hiện tại, chuyển slide và thuyết trình." },
    { id: "tham_tu", name: "6. Thám tử slide", desc: "Phát hiện và sửa lỗi tiêu đề, chữ nhỏ, màu khó đọc, bố cục." }
  ];

  const BADGES = [
    { id: "b1", name: "Khởi Tạo Slide", check: (s) => s.completedIds.length >= 1 },
    { id: "b2", name: "Nhà Sắp Xếp Slide", check: (s) => s.slides.length >= 3 || s.completedIds.length >= 4 },
    { id: "b3", name: "Đạo Diễn Hiệu ứng", check: (s) => s.completedIds.length >= 8 },
    { id: "b4", name: "Diễn Giả Tự Tin", check: (s) => s.presentationsCount >= 1 },
    { id: "b5", name: "Nhà Thiết Kế Tài Ba", check: (s) => s.completedIds.length >= 20 }
  ];

  const SAMPLE_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="96" viewBox="0 0 140 96"><rect width="140" height="96" rx="12" fill="#e0f2fe"/><circle cx="106" cy="24" r="12" fill="#facc15"/><path d="M12 78 L52 38 L86 78 Z" fill="#22c55e"/><path d="M62 78 L96 46 L128 78 Z" fill="#16a34a"/></svg>'
  );

  function makeObj(partial) {
    return {
      id: `o_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "text", // "text" | "image" | "shape" | "icon" | "table" | "chart"
      text: "Văn bản mới",
      src: SAMPLE_IMG,
      shape: "rect", // "rect" | "circle"
      icon: "⭐",
      x: 80,
      y: 80,
      w: 220,
      h: 56,
      rot: 0,
      fontFamily: "'Be Vietnam Pro', sans-serif",
      fontSize: 18,
      bold: false,
      italic: false,
      underline: false,
      color: "#0f172a",
      bgColor: "transparent",
      align: "left",
      animType: "none", // "none" | "appear" | "emphasis" | "exit"
      animOrder: 1,
      ...partial
    };
  }

  function makeSlide(title = "Tiêu đề slide", sub = "Nội dung slide", bg = "#ffffff") {
    return {
      id: `s_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      bg,
      transition: "fade", // "none" | "fade" | "slide"
      transSpeed: "0.4s",
      objects: [
        makeObj({ type: "text", text: title, x: 60, y: 36, w: 500, h: 52, fontSize: 24, bold: true, animOrder: 1 }),
        makeObj({ type: "text", text: sub, x: 60, y: 105, w: 500, h: 90, fontSize: 16, animOrder: 2 })
      ]
    };
  }

  /* 20 nhiệm vụ tăng dần độ khó */
  const MISSIONS = [
    { id: "m1", mode: "tan_binh", title: "Nhiệm vụ 1: Tạo slide đầu tiên", desc: "Nhập tiêu đề 'XIN CHÀO CÁC BẠN' và tên người thực hiện.", hint: "Nhấn đúp vào ô tiêu đề để gõ XIN CHÀO CÁC BẠN và thêm tên bạn.", seed: () => [makeSlide("XIN CHÀO CÁC BẠN", "Người thực hiện: Bạn nhỏ lớp 3")], check: (st) => {
      const txt = allText(st);
      return txt.includes("XIN CHÀO CÁC BẠN") && txt.length >= 25;
    }},
    { id: "m2", mode: "tan_binh", title: "Nhiệm vụ 2: Giới thiệu bản thân (3 slide)", desc: "Tạo đủ 3 slide: Tiêu đề, Giới thiệu bản thân và Sở thích.", hint: "Bấm '+ Mới' ở cột SLIDES để tạo đủ 3 trang chiếu.", seed: () => [makeSlide("Giới thiệu bản thân", "Slide 1: Tiêu đề")], check: (st) => st.slides.length >= 3 },
    { id: "m3", mode: "tan_binh", title: "Nhiệm vụ 3: Nhân bản & sắp xếp slide", desc: "Có ít nhất 2 slide và đổi vị trí slide bằng kéo thả hoặc nhân bản.", hint: "Nhấn 'Nhân bản' hoặc kéo thả một hình thu nhỏ slide sang vị trí khác.", seed: () => [makeSlide("Trang A", "Nội dung A"), makeSlide("Trang B", "Nội dung B")], check: (st) => st.slides.length >= 2 && st.reorderedOrDuped },
    { id: "m4", mode: "tan_binh", title: "Nhiệm vụ 4: Dọn dẹp slide dư", desc: "Xóa bớt slide sao cho còn đúng 2 slide gọn gàng.", hint: "Chọn slide dư và bấm nút 'Xóa' ở cuối cột SLIDES.", seed: () => [makeSlide("Slide 1", "A"), makeSlide("Slide 2", "B"), makeSlide("Slide dư", "C")], check: (st) => st.slides.length === 2 },

    { id: "m5", mode: "noi_dung", title: "Nhiệm vụ 5: Tiêu đề in đậm & căn giữa", desc: "In đậm và căn giữa đối tượng tiêu đề trên slide.", hint: "Chọn hộp tiêu đề, mở tab '1. Trang chủ' và bấm 'B' cùng '⬍ Giữa'.", seed: () => [makeSlide("NGÀY HỘI ĐỌC SÁCH", "Cùng nhau đọc sách mỗi ngày")], check: (st) => {
      const o = st.slides[0]?.objects?.[0];
      return !!(o && o.bold && o.align === "center");
    }},
    { id: "m6", mode: "noi_dung", title: "Nhiệm vụ 6: Chèn hộp văn bản mới", desc: "Chèn thêm một hộp văn bản mới trên slide hiện tại.", hint: "Vào tab '2. Chèn' và bấm '+ Hộp văn bản'.", seed: () => [makeSlide("Ghi chú lớp học", "Nội dung chính")], check: (st) => {
      return (st.slides[0]?.objects.filter((x) => x.type === "text").length || 0) >= 3;
    }},
    { id: "m7", mode: "noi_dung", title: "Nhiệm vụ 7: Đổi màu chữ & chữ nghiêng", desc: "Đổi màu chữ khác màu đen mặc định và bật in nghiêng cho một văn bản.", hint: "Chọn đối tượng chữ, bấm 'I' và đổi màu chữ trên tab '1. Trang chủ'.", seed: () => [makeSlide("Mùa xuân tươi đẹp", "Hoa đào nở rộ khắp sân trường")], check: (st) => {
      return st.slides[0].objects.some((x) => x.type === "text" && x.italic && x.color !== "#0f172a");
    }},
    { id: "m8", mode: "noi_dung", title: "Nhiệm vụ 8: Cỡ chữ lớn nổi bật", desc: "Đặt cỡ chữ từ 24 trở lên cho tiêu đề chính.", hint: "Chọn tiêu đề và chọn cỡ chữ 24 hoặc 32 ở tab '1. Trang chủ'.", seed: () => [makeSlide("CHỦ ĐỀ THÁNG", "Học vui - Sống khỏe")], check: (st) => {
      const o = st.slides[0]?.objects?.[0];
      return !!(o && Number(o.fontSize) >= 24);
    }},

    { id: "m9", mode: "thiet_ke", title: "Nhiệm vụ 9: Thế giới động vật (Hình ảnh)", desc: "Tạo slide giới thiệu loài vật và chèn hình ảnh minh họa.", hint: "Mở tab '2. Chèn' và bấm '+ Hình ảnh'.", seed: () => [makeSlide("Chú voi con ở rừng xanh", "Voi có vòi dài và đôi tai lớn")], check: (st) => {
      return st.slides.some((s) => s.objects.some((o) => o.type === "image"));
    }},
    { id: "m10", mode: "thiet_ke", title: "Nhiệm vụ 10: Bảo vệ môi trường (Màu nền)", desc: "Đổi màu nền slide sang tông màu xanh/tươi sáng khác trắng.", hint: "Mở tab '3. Thiết kế' và chọn màu nền khác #ffffff.", seed: () => [makeSlide("Bảo vệ môi trường", "Không xả rác bừa bãi")], check: (st) => {
      return st.slides.some((s) => s.bg && s.bg.toLowerCase() !== "#ffffff");
    }},
    { id: "m11", mode: "thiet_ke", title: "Nhiệm vụ 11: Hình dạng & Biểu tượng", desc: "Chèn thêm hình dạng và biểu tượng vào slide.", hint: "Ở tab '2. Chèn', bấm '+ Hình dạng' và '+ Biểu tượng'.", seed: () => [makeSlide("Trang trí sáng tạo", "Kết hợp hình khối và biểu tượng")], check: (st) => {
      const objs = st.slides[0]?.objects || [];
      return objs.some((o) => o.type === "shape") && objs.some((o) => o.type === "icon");
    }},
    { id: "m12", mode: "thiet_ke", title: "Nhiệm vụ 12: Bảng hoặc Biểu đồ trên slide", desc: "Chèn một bảng hoặc biểu đồ đơn giản vào slide.", hint: "Mở tab '2. Chèn' và bấm '+ Bảng' hoặc '+ Biểu đồ'.", seed: () => [makeSlide("Thống kê lớp học", "Dữ liệu trực quan")], check: (st) => {
      return st.slides[0].objects.some((o) => o.type === "table" || o.type === "chart");
    }},

    { id: "m13", mode: "hieu_ung", title: "Nhiệm vụ 13: Phù thủy hiệu ứng xuất hiện", desc: "Thiết lập hiệu ứng Xuất hiện cho một đối tượng trên slide.", hint: "Chọn đối tượng, vào tab '5. Hoạt hình' và chọn 'Xuất hiện'.", seed: () => [makeSlide("Hiệu ứng xuất hiện", "Chào mừng khán giả")], check: (st) => {
      return st.slides[0].objects.some((o) => o.animType === "appear");
    }},
    { id: "m14", mode: "hieu_ung", title: "Nhiệm vụ 14: Nhấn mạnh & Biến mất", desc: "Thiết lập hiệu ứng Nhấn mạnh hoặc Biến mất cho đối tượng.", hint: "Ở tab '5. Hoạt hình', chọn 'Nhấn mạnh' hoặc 'Biến mất'.", seed: () => [makeSlide("Điểm nhấn bài học", "Ghi nhớ quy tắc an toàn")], check: (st) => {
      return st.slides[0].objects.some((o) => o.animType === "emphasis" || o.animType === "exit");
    }},
    { id: "m15", mode: "hieu_ung", title: "Nhiệm vụ 15: Hiệu ứng chuyển tiếp slide", desc: "Chọn hiệu ứng chuyển tiếp 'Trượt (slide)' cho slide hiện tại.", hint: "Mở tab '4. Chuyển tiếp' và chọn kiểu 'Trượt (slide)'.", seed: () => [makeSlide("Chuyển cảnh mượt mà", "Sang trang mới")], check: (st) => {
      return st.slides.some((s) => s.transition === "slide");
    }},
    { id: "m16", mode: "hieu_ung", title: "Nhiệm vụ 16: Thứ tự xuất hiện đối tượng", desc: "Đặt thứ tự xuất hiện số 2 cho đối tượng thứ hai.", hint: "Chọn đối tượng thứ hai và đặt Thứ tự xuất hiện = 2 ở tab '5. Hoạt hình'.", seed: () => [makeSlide("Bước 1", "Bước 2")], check: (st) => {
      const o2 = st.slides[0]?.objects?.[1];
      return !!(o2 && Number(o2.animOrder) === 2);
    }},

    { id: "m17", mode: "dien_gia", title: "Nhiệm vụ 17: Diễn giả nhí mở màn", desc: "Mở chế độ trình chiếu (tab '6. Trình chiếu') để thuyết trình.", hint: "Mở tab '6. Trình chiếu' và bấm '▶ Trình chiếu từ đầu'.", seed: () => [makeSlide("Bài thuyết trình của em", "Tự tin chia sẻ trước lớp")], check: (st) => st.presentationsCount >= 1 },
    { id: "m18", mode: "dien_gia", title: "Nhiệm vụ 18: Thuyết trình bộ 2 slide", desc: "Có 2 slide và chạy chế độ trình chiếu.", hint: "Kiểm tra 2 slide rồi mở chế độ trình chiếu.", seed: () => [makeSlide("Mở đầu", "Chào thầy cô và các bạn"), makeSlide("Kết thúc", "Cảm ơn đã lắng nghe!")], check: (st) => st.slides.length >= 2 && st.presentationsCount >= 1 },

    { id: "m19", mode: "tham_tu", title: "Nhiệm vụ 19: Sửa slide thiếu tiêu đề & chữ nhỏ", desc: "Sửa dòng chữ nhỏ (12px) thành cỡ >= 20 và in đậm làm tiêu đề.", hint: "Chọn dòng chữ nhỏ, tăng cỡ chữ lên 20+ và bấm 'B'.", seed: () => {
      const s = makeSlide("tieu de nho", "Chi tiết");
      s.objects[0].fontSize = 12;
      s.objects[0].bold = false;
      return [s];
    }, check: (st) => {
      const o = st.slides[0]?.objects?.[0];
      return !!(o && o.bold && Number(o.fontSize) >= 20);
    }},
    { id: "m20", mode: "tham_tu", title: "Nhiệm vụ cuối: NHÀ THIẾT KẾ TÀI BA", desc: "Tạo ít nhất 3 slide, có hình ảnh, có hiệu ứng chuyển tiếp và chạy trình chiếu.", hint: "Đủ >= 3 slide, có chèn hình ảnh, đặt hiệu ứng chuyển tiếp và bấm Trình chiếu.", seed: () => [makeSlide("Dự án tổng kết", "Nhà thiết kế trình chiếu nhí")], check: (st) => {
      const hasImg = st.slides.some((s) => s.objects.some((o) => o.type === "image"));
      const hasTrans = st.slides.some((s) => s.transition !== "none");
      return st.slides.length >= 3 && hasImg && hasTrans && st.presentationsCount >= 1;
    }}
  ];

  function allText(st) {
    return st.slides.map((s) => s.objects.map((o) => o.text || "").join(" ")).join(" ");
  }

  function createDefaultState() {
    return {
      modeId: "tan_binh",
      missionId: "m1",
      ribbonTab: "home",
      xp: 0,
      completedIds: [],
      presentationsCount: 0,
      reorderedOrDuped: false,
      slides: [makeSlide("XIN CHÀO CÁC BẠN", "Bắt đầu thiết kế slide của bạn")],
      activeSlideIdx: 0,
      selectedObjId: null,
      lastScoreReport: null
    };
  }

  let state = createDefaultState();
  let undoStack = [];
  let redoStack = [];
  let presIdx = 0;

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state = { ...createDefaultState(), ...JSON.parse(raw) };
      if (!Array.isArray(state.slides) || !state.slides.length) {
        state.slides = [makeSlide()];
        state.activeSlideIdx = 0;
      }
    } catch (_) {
      state = createDefaultState();
    }
  }

  function pushUndo() {
    undoStack.push(JSON.stringify(state.slides));
    if (undoStack.length > 25) undoStack.shift();
    redoStack = [];
  }

  function currentSlide() {
    return state.slides[state.activeSlideIdx] || state.slides[0];
  }

  function selectedObject() {
    const sl = currentSlide();
    return sl.objects.find((o) => o.id === state.selectedObjId) || sl.objects[0] || null;
  }

  function setGuide(mood, text, emoji = "🦉") {
    document.getElementById("home-guide-title").textContent = mood;
    document.getElementById("home-guide-msg").textContent = text;
    document.getElementById("home-guide-face").textContent = emoji;
    document.getElementById("studio-guide-mood").textContent = mood;
    document.getElementById("studio-guide-text").textContent = text;
    document.getElementById("studio-guide-face").textContent = emoji;
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    document.getElementById("btn-tab-home").classList.toggle("active", id === "screen-home");
    document.getElementById("btn-tab-studio").classList.toggle("active", id === "screen-studio");
    document.getElementById("btn-tab-project").classList.toggle("active", id === "screen-project");
    if (id === "screen-home") renderHome();
    if (id === "screen-studio") renderStudio();
  }

  function renderHome() {
    document.getElementById("home-modes-grid").innerHTML = MODES.map((m) => {
      const sel = state.modeId === m.id;
      const ms = MISSIONS.filter((x) => x.mode === m.id);
      const done = ms.filter((x) => state.completedIds.includes(x.id)).length;
      return `
        <div class="mode-card ${sel ? "selected" : ""}" data-mode="${m.id}">
          <div style="font-weight:800;color:#c2410c;">${m.name}</div>
          <p class="muted" style="font-size:0.82rem;">${m.desc}</p>
          <div style="font-size:0.78rem;font-weight:700;color:#16a34a;margin-top:8px;">Đã xong: ${done}/${ms.length}</div>
        </div>
      `;
    }).join("");

    document.querySelectorAll(".mode-card").forEach((c) => {
      c.addEventListener("click", () => {
        state.modeId = c.dataset.mode;
        const m = MISSIONS.find((x) => x.mode === state.modeId);
        if (m) applyMission(m.id);
        saveState();
        renderHome();
      });
    });

    const lv = Math.floor(state.xp / 200) + 1;
    document.getElementById("home-stats-grid").innerHTML = `
      <div class="stat-box"><span>Cấp độ hiện tại</span><strong>Cấp ${lv}</strong></div>
      <div class="stat-box"><span>Điểm kinh nghiệm</span><strong>${state.xp} XP</strong></div>
      <div class="stat-box"><span>Nhiệm vụ hoàn thành</span><strong>${state.completedIds.length}/${MISSIONS.length}</strong></div>
      <div class="stat-box"><span>Lượt trình chiếu</span><strong>${state.presentationsCount}</strong></div>
    `;

    document.getElementById("home-badges-grid").innerHTML = BADGES.map((b) => {
      const ok = b.check(state);
      return `<span class="badge-chip ${ok ? "earned" : ""}">${ok ? "🏅" : "🔒"} ${b.name}</span>`;
    }).join("");
  }

  function getMission() {
    return MISSIONS.find((m) => m.id === state.missionId) || MISSIONS[0];
  }

  function applyMission(missionId) {
    const m = MISSIONS.find((x) => x.id === missionId) || MISSIONS[0];
    state.missionId = m.id;
    state.modeId = m.mode;
    state.slides = typeof m.seed === "function" ? m.seed() : [makeSlide()];
    state.activeSlideIdx = 0;
    state.selectedObjId = state.slides[0]?.objects?.[0]?.id || null;
    state.reorderedOrDuped = false;
    undoStack = [JSON.stringify(state.slides)];
    redoStack = [];
    document.getElementById("task-hint-box").hidden = true;
    document.getElementById("result-box").hidden = true;
    saveState();
  }

  function updateTaskProgress() {
    const m = getMission();
    const ok = !!m.check(state);
    const pct = ok ? 100 : 40;
    document.getElementById("task-prog-fill").style.width = `${pct}%`;
    document.getElementById("task-prog-text").textContent = `Tiến độ: ${ok ? "100% (Đủ điều kiện)" : "Đang thực hiện"}`;
    document.getElementById("task-score-label").textContent = `Điểm: ${ok ? "100/100" : "--/100"}`;
    document.getElementById("task-req-list").innerHTML = `
      <li class="${ok ? "done" : ""}">${ok ? "✅" : "⬜"} ${m.desc}</li>
    `;
  }

  function renderRibbonBody() {
    const body = document.getElementById("ribbon-body");
    const sl = currentSlide();
    const obj = selectedObject();
    const tab = state.ribbonTab;

    document.querySelectorAll(".r-tab").forEach((b) => b.classList.toggle("active", b.dataset.ribbon === tab));

    if (tab === "home") {
      body.innerHTML = `
        <button type="button" class="mini-btn ok" id="rb-new-slide">+ Slide mới</button>
        <select id="rb-layout" class="ribbon-select">
          <option value="title_body">Bố cục: Tiêu đề &amp; Nội dung</option>
          <option value="center_hero">Bố cục: Tiêu đề giữa</option>
        </select>
        <select id="rb-font" class="ribbon-select">
          <option value="'Be Vietnam Pro', sans-serif">Be Vietnam Pro</option>
          <option value="Arial, sans-serif">Arial</option>
          <option value="'Times New Roman', serif">Times New Roman</option>
        </select>
        <select id="rb-size" class="ribbon-select">
          <option value="14">14pt</option>
          <option value="18">18pt</option>
          <option value="24">24pt</option>
          <option value="32">32pt</option>
        </select>
        <button type="button" class="mini-btn" id="rb-bold"><b>B</b></button>
        <button type="button" class="mini-btn" id="rb-italic"><i>I</i></button>
        <button type="button" class="mini-btn" id="rb-under"><u>U</u></button>
        <input type="color" id="rb-color" class="ribbon-color" value="${obj?.color || "#0f172a"}" title="Màu chữ" />
        <button type="button" class="mini-btn" data-al="left">⬅ Trái</button>
        <button type="button" class="mini-btn" data-al="center">⬍ Giữa</button>
        <button type="button" class="mini-btn" data-al="right">➡ Phải</button>
      `;
      document.getElementById("rb-new-slide").addEventListener("click", () => {
        pushUndo();
        state.slides.push(makeSlide(`Slide ${state.slides.length + 1}`, "Nội dung mới"));
        state.activeSlideIdx = state.slides.length - 1;
        saveState();
        renderStudio();
      });
      document.getElementById("rb-layout").addEventListener("change", (e) => {
        pushUndo();
        if (e.target.value === "center_hero" && sl.objects[0]) {
          sl.objects[0].x = 70; sl.objects[0].y = 110; sl.objects[0].align = "center";
        }
        saveState(); renderStudio();
      });
      document.getElementById("rb-font").addEventListener("change", (e) => {
        if (!obj) return; pushUndo(); obj.fontFamily = e.target.value; saveState(); renderStudio();
      });
      document.getElementById("rb-size").addEventListener("change", (e) => {
        if (!obj) return; pushUndo(); obj.fontSize = Number(e.target.value); saveState(); renderStudio();
      });
      document.getElementById("rb-bold").addEventListener("click", () => {
        if (!obj) return; pushUndo(); obj.bold = !obj.bold; saveState(); renderStudio();
      });
      document.getElementById("rb-italic").addEventListener("click", () => {
        if (!obj) return; pushUndo(); obj.italic = !obj.italic; saveState(); renderStudio();
      });
      document.getElementById("rb-under").addEventListener("click", () => {
        if (!obj) return; pushUndo(); obj.underline = !obj.underline; saveState(); renderStudio();
      });
      document.getElementById("rb-color").addEventListener("input", (e) => {
        if (!obj) return; pushUndo(); obj.color = e.target.value; saveState(); renderStudio();
      });
      body.querySelectorAll("[data-al]").forEach((b) => {
        b.addEventListener("click", () => {
          if (!obj) return; pushUndo(); obj.align = b.dataset.al; saveState(); renderStudio();
        });
      });
    } else if (tab === "insert") {
      body.innerHTML = `
        <button type="button" class="mini-btn" id="ins-txt">+ Hộp văn bản</button>
        <button type="button" class="mini-btn" id="ins-img">+ Hình ảnh</button>
        <button type="button" class="mini-btn" id="ins-shp">+ Hình dạng</button>
        <button type="button" class="mini-btn" id="ins-ico">+ Biểu tượng</button>
        <button type="button" class="mini-btn" id="ins-tbl">+ Bảng</button>
        <button type="button" class="mini-btn" id="ins-cht">+ Biểu đồ</button>
      `;
      const addItem = (item) => {
        pushUndo();
        sl.objects.push(item);
        state.selectedObjId = item.id;
        saveState();
        renderStudio();
      };
      document.getElementById("ins-txt").addEventListener("click", () => addItem(makeObj({ type: "text", text: "Hộp văn bản mới" })));
      document.getElementById("ins-img").addEventListener("click", () => addItem(makeObj({ type: "image", src: SAMPLE_IMG, w: 150, h: 105 })));
      document.getElementById("ins-shp").addEventListener("click", () => addItem(makeObj({ type: "shape", shape: "rect", bgColor: "#38bdf8", w: 110, h: 70 })));
      document.getElementById("ins-ico").addEventListener("click", () => addItem(makeObj({ type: "icon", icon: "🌟", fontSize: 36, w: 60, h: 60 })));
      document.getElementById("ins-tbl").addEventListener("click", () => addItem(makeObj({ type: "table", text: "Mục | Số lượng\nHoa | 12\nCây | 8", w: 220, h: 90, bgColor: "#f8fafc" })));
      document.getElementById("ins-cht").addEventListener("click", () => addItem(makeObj({ type: "chart", text: "Biểu đồ: Toán (9) • Văn (8) • Tin (10)", w: 250, h: 70, bgColor: "#eff6ff" })));
    } else if (tab === "design") {
      body.innerHTML = `
        <label style="font-size:0.82rem;font-weight:700;">Màu nền:
          <input type="color" id="ds-bg" class="ribbon-color" value="${sl.bg || "#ffffff"}" />
        </label>
        <button type="button" class="mini-btn" data-theme="#fef9c3">Chủ đề Nắng Vàng</button>
        <button type="button" class="mini-btn" data-theme="#dcfce7">Chủ đề Xanh Lá</button>
        <button type="button" class="mini-btn" data-theme="#e0f2fe">Chủ đề Xanh Biển</button>
        <button type="button" class="mini-btn ok" id="ds-apply-all">Áp dụng tất cả slide</button>
      `;
      document.getElementById("ds-bg").addEventListener("input", (e) => {
        pushUndo(); sl.bg = e.target.value; saveState(); renderStudio();
      });
      body.querySelectorAll("[data-theme]").forEach((b) => {
        b.addEventListener("click", () => {
          pushUndo(); sl.bg = b.dataset.theme; saveState(); renderStudio();
        });
      });
      document.getElementById("ds-apply-all").addEventListener("click", () => {
        pushUndo();
        state.slides.forEach((s) => { s.bg = sl.bg; });
        saveState(); renderStudio(); toast("Đã áp dụng màu nền cho toàn bộ slide");
      });
    } else if (tab === "transitions") {
      body.innerHTML = `
        <select id="tr-type" class="ribbon-select">
          <option value="none" ${sl.transition === "none" ? "selected" : ""}>Không chuyển tiếp</option>
          <option value="fade" ${sl.transition === "fade" ? "selected" : ""}>Mờ dần (fade)</option>
          <option value="slide" ${sl.transition === "slide" ? "selected" : ""}>Trượt (slide)</option>
        </select>
        <select id="tr-spd" class="ribbon-select">
          <option value="0.3s" ${sl.transSpeed === "0.3s" ? "selected" : ""}>Nhanh (0.3s)</option>
          <option value="0.6s" ${sl.transSpeed === "0.6s" ? "selected" : ""}>Vừa (0.6s)</option>
        </select>
        <button type="button" class="mini-btn ok" id="tr-all">Áp dụng mọi slide</button>
      `;
      document.getElementById("tr-type").addEventListener("change", (e) => {
        sl.transition = e.target.value; saveState(); updateTaskProgress();
      });
      document.getElementById("tr-spd").addEventListener("change", (e) => {
        sl.transSpeed = e.target.value; saveState();
      });
      document.getElementById("tr-all").addEventListener("click", () => {
        state.slides.forEach((s) => { s.transition = sl.transition; s.transSpeed = sl.transSpeed; });
        saveState(); updateTaskProgress(); toast("Đã áp dụng chuyển tiếp cho mọi slide");
      });
    } else if (tab === "animations") {
      body.innerHTML = `
        <select id="an-type" class="ribbon-select">
          <option value="none" ${obj?.animType === "none" ? "selected" : ""}>Không hiệu ứng</option>
          <option value="appear" ${obj?.animType === "appear" ? "selected" : ""}>Xuất hiện</option>
          <option value="emphasis" ${obj?.animType === "emphasis" ? "selected" : ""}>Nhấn mạnh</option>
          <option value="exit" ${obj?.animType === "exit" ? "selected" : ""}>Biến mất</option>
        </select>
        <label style="font-size:0.82rem;font-weight:700;">Thứ tự:
          <input type="number" id="an-ord" class="ribbon-select" style="width:60px;" min="1" max="10" value="${obj?.animOrder || 1}" />
        </label>
        <button type="button" class="mini-btn" id="an-rot">+ Xoay 15°</button>
      `;
      document.getElementById("an-type").addEventListener("change", (e) => {
        if (!obj) return; pushUndo(); obj.animType = e.target.value; saveState(); updateTaskProgress();
      });
      document.getElementById("an-ord").addEventListener("change", (e) => {
        if (!obj) return; pushUndo(); obj.animOrder = Number(e.target.value) || 1; saveState(); updateTaskProgress();
      });
      document.getElementById("an-rot").addEventListener("click", () => {
        if (!obj) return; pushUndo(); obj.rot = (Number(obj.rot || 0) + 15) % 360; saveState(); renderStudio();
      });
    } else if (tab === "slideshow") {
      body.innerHTML = `
        <button type="button" class="btn-pri" id="sl-from-start">▶ Trình chiếu từ đầu</button>
        <button type="button" class="btn-sec" id="sl-from-cur">▷ Từ slide hiện tại</button>
      `;
      document.getElementById("sl-from-start").addEventListener("click", () => openSlideshow(0));
      document.getElementById("sl-from-cur").addEventListener("click", () => openSlideshow(state.activeSlideIdx));
    }
  }

  function renderStudio() {
    const m = getMission();
    const modeObj = MODES.find((x) => x.id === m.mode) || MODES[0];

    document.getElementById("task-mode-badge").textContent = modeObj.name;
    document.getElementById("task-title").textContent = m.title;
    document.getElementById("task-desc").textContent = m.desc;

    document.getElementById("mission-strip").innerHTML = MISSIONS.map((x, idx) => {
      const act = x.id === m.id;
      const done = state.completedIds.includes(x.id);
      return `<button type="button" class="m-pill ${act ? "active" : ""} ${done ? "done" : ""}" data-mid="${x.id}">
        ${done ? "✓ " : ""}NV ${idx + 1}
      </button>`;
    }).join("");

    document.querySelectorAll(".m-pill").forEach((b) => {
      b.addEventListener("click", () => {
        applyMission(b.dataset.mid);
        renderStudio();
        setGuide("Nhiệm vụ mới", `Bắt đầu ${getMission().title}!`, "😊");
      });
    });

    /* Danh sách slide bên trái */
    const thumbs = document.getElementById("slide-thumbs");
    thumbs.innerHTML = state.slides.map((s, idx) => {
      const tText = s.objects.find((o) => o.type === "text")?.text || `Slide ${idx + 1}`;
      return `
        <div class="thumb-item ${idx === state.activeSlideIdx ? "active" : ""}" draggable="true" data-sidx="${idx}">
          <strong>Slide ${idx + 1}</strong>
          <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#475569;margin-top:3px;">${tText}</div>
        </div>
      `;
    }).join("");

    let dragSrcIdx = null;
    thumbs.querySelectorAll(".thumb-item").forEach((item) => {
      const idx = Number(item.dataset.sidx);
      item.addEventListener("click", () => {
        state.activeSlideIdx = idx;
        state.selectedObjId = state.slides[idx]?.objects?.[0]?.id || null;
        saveState();
        renderStudio();
      });
      item.addEventListener("dragstart", () => { dragSrcIdx = idx; });
      item.addEventListener("dragover", (e) => e.preventDefault());
      item.addEventListener("drop", () => {
        if (dragSrcIdx === null || dragSrcIdx === idx) return;
        pushUndo();
        const [moved] = state.slides.splice(dragSrcIdx, 1);
        state.slides.splice(idx, 0, moved);
        state.activeSlideIdx = idx;
        state.reorderedOrDuped = true;
        saveState();
        renderStudio();
        updateTaskProgress();
      });
    });

    /* Vùng thiết kế ở giữa */
    const sl = currentSlide();
    const canvas = document.getElementById("slide-canvas");
    canvas.style.background = sl.bg || "#ffffff";
    canvas.innerHTML = "";

    sl.objects.forEach((o) => {
      const el = document.createElement("div");
      el.className = `slide-obj ${o.id === state.selectedObjId ? "selected" : ""}`;
      el.style.left = `${o.x}px`;
      el.style.top = `${o.y}px`;
      el.style.width = `${o.w}px`;
      el.style.height = `${o.h}px`;
      el.style.transform = `rotate(${o.rot || 0}deg)`;
      el.style.fontFamily = o.fontFamily;
      el.style.fontSize = `${o.fontSize}px`;
      el.style.fontWeight = o.bold ? "700" : "400";
      el.style.fontStyle = o.italic ? "italic" : "normal";
      el.style.textDecoration = o.underline ? "underline" : "none";
      el.style.color = o.color;
      el.style.textAlign = o.align || "left";
      if (o.bgColor && o.bgColor !== "transparent") el.style.background = o.bgColor;

      if (o.type === "image") {
        el.innerHTML = `<img src="${o.src}" alt="Ảnh slide" style="width:100%;height:100%;object-fit:contain;pointer-events:none;" />`;
      } else if (o.type === "icon") {
        el.innerHTML = `<div style="width:100%;height:100%;display:grid;place-items:center;">${o.icon || "⭐"}</div>`;
      } else if (o.type === "shape") {
        el.style.borderRadius = o.shape === "circle" ? "50%" : "8px";
      } else {
        const inner = document.createElement("div");
        inner.className = "obj-text-edit";
        inner.contentEditable = "true";
        inner.textContent = o.text || "";
        inner.addEventListener("input", () => {
          o.text = inner.textContent;
          saveState();
          updateTaskProgress();
        });
        el.appendChild(inner);
      }

      const handle = document.createElement("div");
      handle.className = "resize-handle";
      el.appendChild(handle);

      /* Kéo di chuyển đối tượng */
      el.addEventListener("mousedown", (e) => {
        if (e.target === handle) return;
        state.selectedObjId = o.id;
        renderRibbonBody();
        canvas.querySelectorAll(".slide-obj").forEach((x) => x.classList.remove("selected"));
        el.classList.add("selected");

        if (e.target.classList.contains("obj-text-edit") && document.activeElement === e.target) return;
        pushUndo();
        const sx = e.clientX - o.x;
        const sy = e.clientY - o.y;
        const onMove = (ev) => {
          o.x = Math.max(0, Math.min(canvas.clientWidth - o.w, ev.clientX - sx));
          o.y = Math.max(0, Math.min(canvas.clientHeight - o.h, ev.clientY - sy));
          el.style.left = `${o.x}px`;
          el.style.top = `${o.y}px`;
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          saveState();
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });

      /* Kéo đổi kích thước */
      handle.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        pushUndo();
        const startX = e.clientX, startY = e.clientY;
        const startW = o.w, startH = o.h;
        const onMove = (ev) => {
          o.w = Math.max(40, startW + (ev.clientX - startX));
          o.h = Math.max(32, startH + (ev.clientY - startY));
          el.style.width = `${o.w}px`;
          el.style.height = `${o.h}px`;
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          saveState();
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });

      canvas.appendChild(el);
    });

    renderRibbonBody();
    updateTaskProgress();
  }

  /* Trình chiếu */
  function openSlideshow(startIdx = 0) {
    presIdx = Math.max(0, Math.min(state.slides.length - 1, startIdx));
    state.presentationsCount += 1;
    saveState();
    updateTaskProgress();
    document.getElementById("slideshow-overlay").hidden = false;
    renderPresSlide(true);
  }

  function renderPresSlide(playAnims = true) {
    const sl = state.slides[presIdx];
    const box = document.getElementById("pres-slide");
    box.style.background = sl.bg || "#ffffff";
    document.getElementById("pres-counter").textContent = `Slide ${presIdx + 1} / ${state.slides.length}`;

    const sortedObjs = [...sl.objects].sort((a, b) => (a.animOrder || 1) - (b.animOrder || 1));
    box.innerHTML = sortedObjs.map((o, idx) => {
      const fxClass = playAnims && o.animType && o.animType !== "none" ? `fx-${o.animType}` : "";
      const delay = playAnims ? `${idx * 0.25}s` : "0s";
      const style = `left:${(o.x / 640) * 100}%;top:${(o.y / 360) * 100}%;width:${(o.w / 640) * 100}%;height:${(o.h / 360) * 100}%;transform:rotate(${o.rot || 0}deg);font-family:${o.fontFamily};font-size:${o.fontSize}px;font-weight:${o.bold ? 700 : 400};font-style:${o.italic ? "italic" : "normal"};text-decoration:${o.underline ? "underline" : "none"};color:${o.color};text-align:${o.align || "left"};animation-delay:${delay};${o.bgColor && o.bgColor !== "transparent" ? `background:${o.bgColor};` : ""}`;
      if (o.type === "image") return `<div class="slide-obj ${fxClass}" style="${style}"><img src="${o.src}" style="width:100%;height:100%;object-fit:contain;" /></div>`;
      if (o.type === "icon") return `<div class="slide-obj ${fxClass}" style="${style}display:grid;place-items:center;">${o.icon}</div>`;
      return `<div class="slide-obj ${fxClass}" style="${style}">${o.text || ""}</div>`;
    }).join("");
  }

  function checkMission() {
    const m = getMission();
    const ok = !!m.check(state);
    const box = document.getElementById("result-box");
    box.hidden = false;

    if (!ok) {
      box.innerHTML = `<strong style="color:#dc2626;">Chưa đạt yêu cầu!</strong><p class="task-desc">Hãy kiểm tra lại các bước trên slide hoặc bấm Gợi ý để được hướng dẫn thêm.</p>`;
      setGuide("Thử lại nhé!", "Bạn chưa hoàn thành đủ yêu cầu của nhiệm vụ. Xem lại hướng dẫn nhé!", "🤔");
      return;
    }

    if (!state.completedIds.includes(m.id)) {
      state.completedIds.push(m.id);
      state.xp += 100;
    }
    saveState();
    box.innerHTML = `<strong style="color:#16a34a;">🎉 ĐẠT 100/100 ĐIỂM!</strong><p class="task-desc">Huy chương Vàng &amp; +100 XP! Bạn có thể sang nhiệm vụ mới hoặc chơi lại.</p>`;
    setGuide("Tuyệt vời!", `Bạn đã hoàn thành xuất sắc ${m.title}!`, "🎉");
    toast(`🎉 Hoàn thành ${m.title}!`);
    renderStudio();
  }

  function downloadBlob(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }

  function exportStandaloneHtml() {
    const slidesHtml = state.slides.map((s, i) => `
      <section style="position:relative;width:800px;height:450px;margin:24px auto;background:${s.bg};border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.15);overflow:hidden;">
        <div style="position:absolute;right:12px;top:8px;font-size:12px;opacity:.6;">Slide ${i + 1}</div>
        ${s.objects.map((o) => {
          const st = `position:absolute;left:${(o.x / 640) * 100}%;top:${(o.y / 360) * 100}%;width:${(o.w / 640) * 100}%;height:${(o.h / 360) * 100}%;font-size:${o.fontSize}px;font-weight:${o.bold ? 700 : 400};color:${o.color};text-align:${o.align};`;
          if (o.type === "image") return `<div style="${st}"><img src="${o.src}" style="width:100%;height:100%;object-fit:contain;"/></div>`;
          if (o.type === "icon") return `<div style="${st}">${o.icon}</div>`;
          return `<div style="${st}">${o.text || ""}</div>`;
        }).join("")}
      </section>
    `).join("");
    downloadBlob("bai-trinh-chieu.html", `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Bài trình chiếu</title></head><body style="background:#f1f5f9;font-family:sans-serif;">${slidesHtml}</body></html>`, "text/html;charset=utf-8");
    toast("Đã xuất bài trình chiếu (.html)");
  }

  function bindEvents() {
    document.getElementById("nav-home-brand").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("btn-tab-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("btn-tab-studio").addEventListener("click", () => switchScreen("screen-studio"));
    document.getElementById("btn-tab-project").addEventListener("click", () => switchScreen("screen-project"));

    document.getElementById("btn-start-now").addEventListener("click", () => {
      applyMission(state.missionId);
      switchScreen("screen-studio");
    });

    document.getElementById("btn-reset-data").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      renderHome();
      switchScreen("screen-home");
      toast("Đã đặt lại toàn bộ dữ liệu");
    });

    document.querySelectorAll(".r-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.ribbonTab = tab.dataset.ribbon;
        renderRibbonBody();
      });
    });

    document.getElementById("btn-add-slide-left").addEventListener("click", () => {
      pushUndo();
      state.slides.push(makeSlide(`Slide ${state.slides.length + 1}`, "Nội dung slide"));
      state.activeSlideIdx = state.slides.length - 1;
      saveState(); renderStudio();
    });

    document.getElementById("btn-dup-slide").addEventListener("click", () => {
      pushUndo();
      const copy = JSON.parse(JSON.stringify(currentSlide()));
      copy.id = `s_${Date.now()}`;
      state.slides.splice(state.activeSlideIdx + 1, 0, copy);
      state.activeSlideIdx += 1;
      state.reorderedOrDuped = true;
      saveState(); renderStudio();
    });

    document.getElementById("btn-del-slide").addEventListener("click", () => {
      if (state.slides.length <= 1) { toast("Cần giữ ít nhất 1 slide"); return; }
      pushUndo();
      state.slides.splice(state.activeSlideIdx, 1);
      state.activeSlideIdx = Math.max(0, state.activeSlideIdx - 1);
      saveState(); renderStudio();
    });

    document.getElementById("btn-undo").addEventListener("click", () => {
      if (!undoStack.length) return;
      redoStack.push(JSON.stringify(state.slides));
      state.slides = JSON.parse(undoStack.pop());
      state.activeSlideIdx = Math.min(state.activeSlideIdx, state.slides.length - 1);
      saveState(); renderStudio();
    });

    document.getElementById("btn-redo").addEventListener("click", () => {
      if (!redoStack.length) return;
      undoStack.push(JSON.stringify(state.slides));
      state.slides = JSON.parse(redoStack.pop());
      saveState(); renderStudio();
    });

    document.getElementById("btn-hint").addEventListener("click", () => {
      const hb = document.getElementById("task-hint-box");
      hb.textContent = `💡 Gợi ý: ${getMission().hint}`;
      hb.hidden = false;
      setGuide("Gợi ý", getMission().hint, "💡");
    });

    document.getElementById("btn-retry-task").addEventListener("click", () => {
      applyMission(getMission().id);
      renderStudio();
      toast("Đã làm lại nhiệm vụ");
    });

    document.getElementById("btn-check-task").addEventListener("click", checkMission);

    /* Lưu & mở dự án */
    const saveJson = () => downloadBlob("du-an-trinh-chieu.json", JSON.stringify(state, null, 2), "application/json");
    document.getElementById("btn-save-proj").addEventListener("click", saveJson);
    document.getElementById("btn-proj-download-json").addEventListener("click", saveJson);
    document.getElementById("btn-export-slide-html").addEventListener("click", exportStandaloneHtml);
    document.getElementById("btn-proj-export-html").addEventListener("click", exportStandaloneHtml);
    document.getElementById("btn-proj-back-studio").addEventListener("click", () => switchScreen("screen-studio"));

    document.getElementById("inp-open-proj").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed.slides) && parsed.slides.length) {
            state = { ...createDefaultState(), ...parsed };
            saveState();
            renderStudio();
            toast("Đã mở dự án thành công");
          }
        } catch (_) { toast("Tệp dự án không hợp lệ"); }
      };
      reader.readAsText(f);
    });

    /* Điều khiển trình chiếu */
    document.getElementById("btn-pres-prev").addEventListener("click", () => {
      if (presIdx > 0) { presIdx--; renderPresSlide(true); }
    });
    document.getElementById("btn-pres-next").addEventListener("click", () => {
      if (presIdx < state.slides.length - 1) { presIdx++; renderPresSlide(true); }
    });
    document.getElementById("btn-pres-anim").addEventListener("click", () => renderPresSlide(true));
    document.getElementById("btn-pres-exit").addEventListener("click", () => {
      document.getElementById("slideshow-overlay").hidden = true;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    bindEvents();
    renderHome();
  });
})();