(() => {
  const STORAGE_KEY = "nha_van_ban_nhi_v1";

  const MODES = [
    {
      id: "tap_su",
      name: "1. Tập sự soạn thảo",
      desc: "Làm quen gõ chữ, khoảng trắng, xuống dòng và chỉnh sửa đoạn văn."
    },
    {
      id: "tho_dinh_dang",
      name: "2. Thợ định dạng",
      desc: "Thực hành in đậm, in nghiêng, gạch chân, màu chữ, cỡ chữ và căn lề."
    },
    {
      id: "nha_thiet_ke",
      name: "3. Nhà thiết kế",
      desc: "Tạo thiệp chúc mừng, thời khóa biểu, thông báo lớp, bài thơ và giới thiệu bản thân."
    },
    {
      id: "tham_tu_loi",
      name: "4. Thám tử sửa lỗi",
      desc: "Tìm và sửa các lỗi định dạng, căn lề và trình bày trên văn bản mẫu."
    },
    {
      id: "sang_tao_tu_do",
      name: "5. Sáng tạo tự do",
      desc: "Tự do sáng tạo văn bản với đầy đủ công cụ soạn thảo."
    }
  ];

  const PRESET_IMAGES = [
    {
      label: "Bông hoa",
      src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100" viewBox="0 0 140 100"><circle cx="70" cy="34" r="14" fill="#f472b6"/><circle cx="52" cy="48" r="14" fill="#fb7185"/><circle cx="88" cy="48" r="14" fill="#fb7185"/><circle cx="58" cy="66" r="14" fill="#f472b6"/><circle cx="82" cy="66" r="14" fill="#f472b6"/><circle cx="70" cy="52" r="11" fill="#facc15"/><rect x="67" y="64" width="6" height="32" fill="#16a34a"/></svg>')
    },
    {
      label: "Ngôi sao",
      src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100" viewBox="0 0 140 100"><polygon points="70,12 84,39 114,43 92,64 97,94 70,79 43,94 48,64 26,43 56,39" fill="#facc15" stroke="#eab308" stroke-width="3"/></svg>')
    },
    {
      label: "Quyển vở",
      src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="100" viewBox="0 0 140 100"><rect x="34" y="16" width="72" height="68" rx="8" fill="#3b82f6"/><rect x="44" y="26" width="52" height="48" rx="4" fill="#ffffff"/><line x1="52" y1="38" x2="88" y2="38" stroke="#94a3b8" stroke-width="3"/><line x1="52" y1="50" x2="88" y2="50" stroke="#94a3b8" stroke-width="3"/></svg>')
    }
  ];

  /* 15 nhiệm vụ chia đều theo 5 chế độ (mỗi chế độ 3 nhiệm vụ) */
  const MISSIONS = [
    // Chế độ 1: Tập sự soạn thảo
    {
      id: "m1",
      mode: "tap_su",
      title: "Nhiệm vụ 1: Viết lời chào",
      desc: "Nhập câu chào đúng chính tả và xuống dòng sang đoạn tiếp theo.",
      starterHtml: "<p></p>",
      hint: "Gõ đúng câu: Xin chào! Em là học sinh lớp 3. rồi nhấn Enter để xuống dòng.",
      checks: [
        { id: "c_text", label: "Nhập câu: Xin chào! Em là học sinh lớp 3.", pts: 55, test: (el) => el.innerText.includes("Xin chào! Em là học sinh lớp 3.") },
        { id: "c_lines", label: "Có thao tác xuống dòng (ít nhất 2 dòng/đoạn)", pts: 45, test: (el) => el.innerText.split(/\n+/).filter((x) => x.trim()).length >= 2 }
      ]
    },
    {
      id: "m2",
      mode: "tap_su",
      title: "Nhiệm vụ 2: Viết câu giới thiệu sở thích",
      desc: "Gõ giới thiệu bản thân và sở thích đọc sách hoặc vẽ tranh.",
      starterHtml: "<p></p>",
      hint: "Viết câu có từ 'sở thích' hoặc 'thích' và độ dài ít nhất 20 ký tự.",
      checks: [
        { id: "c_len", label: "Nội dung có ít nhất 20 ký tự rõ ràng", pts: 50, test: (el) => el.innerText.trim().length >= 20 },
        { id: "c_kw", label: "Có nhắc đến sở thích / thích", pts: 50, test: (el) => /thích|sở thích/i.test(el.innerText) }
      ]
    },
    {
      id: "m3",
      mode: "tap_su",
      title: "Nhiệm vụ 3: Liệt kê đồ dùng học tập",
      desc: "Tạo danh sách các đồ dùng học tập quen thuộc.",
      starterHtml: "<p>Đồ dùng học tập của em:</p>",
      hint: "Dùng nút danh sách đánh số hoặc dấu đầu dòng và liệt kê ít nhất 3 món (bút, vở, thước...).",
      checks: [
        { id: "c_list", label: "Tạo danh sách (đánh số hoặc đầu dòng)", pts: 50, test: (el) => el.querySelectorAll("ul li, ol li").length >= 3 || el.innerText.split(/\n+/).filter(Boolean).length >= 4 },
        { id: "c_items", label: "Có từ khóa đồ dùng học tập (bút, vở, thước...)", pts: 50, test: (el) => /bút|vở|thước|tẩy|cặp|sách/i.test(el.innerText) }
      ]
    },

    // Chế độ 2: Thợ định dạng
    {
      id: "m4",
      mode: "tho_dinh_dang",
      title: "Nhiệm vụ 4: Tiêu đề nổi bật",
      desc: "Nhập tiêu đề NGÀY NHÀ GIÁO VIỆT NAM, in đậm và căn giữa.",
      starterHtml: "<p>NGÀY NHÀ GIÁO VIỆT NAM</p>",
      hint: "Bôi đen chữ NGÀY NHÀ GIÁO VIỆT NAM, bấm nút B (in đậm) và nút Giữa (căn giữa).",
      checks: [
        { id: "c_title", label: "Có nội dung NGÀY NHÀ GIÁO VIỆT NAM", pts: 40, test: (el) => el.innerText.includes("NGÀY NHÀ GIÁO VIỆT NAM") },
        { id: "c_bold", label: "Chữ được in đậm", pts: 30, test: (el) => hasFormattedText(el, "bold", "NGÀY NHÀ GIÁO VIỆT NAM") },
        { id: "c_center", label: "Đoạn văn được căn giữa", pts: 30, test: (el) => hasAlignment(el, "center") }
      ]
    },
    {
      id: "m5",
      mode: "tho_dinh_dang",
      title: "Nhiệm vụ 5: In nghiêng & gạch chân",
      desc: "Tạo một câu văn có phần in nghiêng và phần gạch chân.",
      starterHtml: "<p>Mùa thu đến mang theo hương cốm thơm ngát.</p>",
      hint: "Bôi đen một cụm từ rồi bấm nút I (in nghiêng) và một cụm từ khác bấm nút U (gạch chân).",
      checks: [
        { id: "c_italic", label: "Có đoạn/chữ in nghiêng", pts: 50, test: (el) => !!el.querySelector("i, em") || hasStyleProp(el, "fontStyle", "italic") },
        { id: "c_under", label: "Có đoạn/chữ gạch chân", pts: 50, test: (el) => !!el.querySelector("u") || hasStyleProp(el, "textDecoration", "underline") }
      ]
    },
    {
      id: "m6",
      mode: "tho_dinh_dang",
      title: "Nhiệm vụ 6: Màu chữ & căn đều",
      desc: "Đổi màu chữ nổi bật và căn đều đoạn văn bản.",
      starterHtml: "<p>Giữ gìn trường lớp xanh sạch đẹp là trách nhiệm và niềm vui của mỗi học sinh chúng em mỗi ngày.</p>",
      hint: "Chọn màu chữ khác màu đen mặc định và bấm nút Đều (căn đều).",
      checks: [
        { id: "c_color", label: "Có thay đổi màu chữ", pts: 50, test: (el) => hasCustomColor(el) },
        { id: "c_justify", label: "Đoạn văn được căn đều", pts: 50, test: (el) => hasAlignment(el, "justify") }
      ]
    },

    // Chế độ 3: Nhà thiết kế
    {
      id: "m7",
      mode: "nha_thiet_ke",
      title: "Nhiệm vụ 7: Thiệp chúc mừng thầy cô",
      desc: "Thiết kế thiệp chúc mừng thầy cô với lời chúc căn giữa và hình ảnh trang trí.",
      starterHtml: "<p>CHÚC MỪNG THẦY CÔ</p><p>Kính chúc thầy cô luôn mạnh khỏe và hạnh phúc!</p>",
      hint: "Căn giữa lời chúc và bấm 'Chèn ảnh' để thêm hình trang trí vào thiệp.",
      checks: [
        { id: "c_greet", label: "Có lời chúc gửi thầy/cô", pts: 40, test: (el) => /thầy|cô|chúc/i.test(el.innerText) },
        { id: "c_img", label: "Đã chèn hình ảnh trang trí vào thiệp", pts: 35, test: (el) => el.querySelectorAll("img").length >= 1 },
        { id: "c_ctr", label: "Có nội dung căn giữa", pts: 25, test: (el) => hasAlignment(el, "center") }
      ]
    },
    {
      id: "m8",
      mode: "nha_thiet_ke",
      title: "Nhiệm vụ 8: Thời khóa biểu",
      desc: "Tạo bảng thời khóa biểu gồm các cột Thứ, Buổi, Môn học và điền dữ liệu.",
      starterHtml: "<p>THỜI KHÓA BIỂU LỚP EM</p>",
      hint: "Bấm 'Chèn bảng' rồi nhập dữ liệu môn học vào các ô trong bảng.",
      checks: [
        { id: "c_tbl", label: "Đã chèn bảng vào văn bản", pts: 50, test: (el) => !!el.querySelector("table") },
        { id: "c_cell", label: "Bảng có nội dung môn học (Toán, Tiếng Việt...)", pts: 50, test: (el) => {
          const tbl = el.querySelector("table");
          return !!tbl && tbl.innerText.trim().length >= 12;
        }}
      ]
    },
    {
      id: "m9",
      mode: "nha_thiet_ke",
      title: "Nhiệm vụ 9: Thông báo của lớp",
      desc: "Soạn bản thông báo sinh hoạt lớp rõ ràng, có tiêu đề nổi bật.",
      starterHtml: "<p>THÔNG BÁO CỦA LỚP</p><p>Buổi sinh hoạt lớp sẽ diễn ra vào 15h00 thứ Sáu.</p>",
      hint: "In đậm tiêu đề 'THÔNG BÁO CỦA LỚP' và giữ nội dung thông báo đầy đủ.",
      checks: [
        { id: "c_notice", label: "Có tiêu đề Thông báo và nội dung", pts: 50, test: (el) => /thông báo/i.test(el.innerText) && el.innerText.trim().length >= 25 },
        { id: "c_bold_t", label: "Tiêu đề được in đậm", pts: 50, test: (el) => hasFormattedText(el, "bold", "THÔNG BÁO") }
      ]
    },

    // Chế độ 4: Thám tử sửa lỗi
    {
      id: "m10",
      mode: "tham_tu_loi",
      title: "Nhiệm vụ 10: Sửa lỗi tiêu đề & căn lề",
      desc: "Văn bản mẫu có tiêu đề chưa in đậm và chưa căn giữa. Hãy sửa lại cho đẹp.",
      starterHtml: "<p>quê hương em</p><p>Cánh đồng lúa chín vàng thơm ngát.</p>",
      hint: "In đậm và căn giữa dòng tiêu đề 'quê hương em'.",
      checks: [
        { id: "c_b", label: "Tiêu đề được in đậm", pts: 50, test: (el) => hasFormattedText(el, "bold", "quê hương") },
        { id: "c_c", label: "Tiêu đề được căn giữa", pts: 50, test: (el) => hasAlignment(el, "center") }
      ]
    },
    {
      id: "m11",
      mode: "tham_tu_loi",
      title: "Nhiệm vụ 11: Sửa lỗi gạch chân từ khóa",
      desc: "Gạch chân từ khóa 'an toàn giao thông' trong câu hướng dẫn.",
      starterHtml: "<p>Đội mũ bảo hiểm giúp chúng ta an toàn giao thông trên đường.</p>",
      hint: "Bôi đen cụm từ 'an toàn giao thông' và bấm nút U (gạch chân).",
      checks: [
        { id: "c_u", label: "Có gạch chân trong văn bản", pts: 60, test: (el) => !!el.querySelector("u") || hasStyleProp(el, "textDecoration", "underline") },
        { id: "c_keep", label: "Giữ nguyên nội dung câu hướng dẫn", pts: 40, test: (el) => el.innerText.includes("an toàn giao thông") }
      ]
    },
    {
      id: "m12",
      mode: "tham_tu_loi",
      title: "Nhiệm vụ 12: Trình bày khoa học lại đoạn văn",
      desc: "Chỉnh lại đoạn văn có dấu câu/khoảng cách lộn xộn cho gọn gàng, căn đều.",
      starterHtml: "<p>   Hôm nay ,   chúng em   học bài   soạn thảo   văn bản .   </p>",
      hint: "Xóa khoảng trắng thừa, căn đều đoạn văn và in đậm một từ quan trọng.",
      checks: [
        { id: "c_clean", label: "Không còn khoảng trắng thừa đầu/cuối", pts: 40, test: (el) => !/^\s{2,}/.test(el.innerText) && el.innerText.includes("Hôm nay") },
        { id: "c_fmt", label: "Có căn đều hoặc in đậm chỉnh chu", pts: 60, test: (el) => hasAlignment(el, "justify") || !!el.querySelector("b, strong") }
      ]
    },

    // Chế độ 5: Sáng tạo tự do
    {
      id: "m13",
      mode: "sang_tao_tu_do",
      title: "Nhiệm vụ 13: Bài thơ nhỏ của em",
      desc: "Tự sáng tác hoặc chép lại 1 khổ thơ ngắn và trình bày đẹp mắt.",
      starterHtml: "<p>Bé yêu ngôi trường nhỏ,<br/>Có hàng cây xanh mát.</p>",
      hint: "Tùy chỉnh phông chữ, màu sắc hoặc căn giữa khổ thơ theo ý thích.",
      checks: [
        { id: "c_poem", label: "Có ít nhất 2 dòng thơ trên trang", pts: 50, test: (el) => el.innerText.split(/\n+/).filter(Boolean).length >= 2 },
        { id: "c_style", label: "Có áp dụng ít nhất 1 thao tác định dạng", pts: 50, test: (el) => !!(el.querySelector("b, strong, i, em, u, font, span") || hasAlignment(el, "center")) }
      ]
    },
    {
      id: "m14",
      mode: "sang_tao_tu_do",
      title: "Nhiệm vụ 14: Bài giới thiệu bản thân",
      desc: "Viết bài giới thiệu tên, lớp và điều em tự hào nhất.",
      starterHtml: "<p><b>GIỚI THIỆU BẢN THÂN</b></p><p>Em tên là...</p>",
      hint: "Hoàn thiện thông tin giới thiệu bản thân (tối thiểu 25 ký tự).",
      checks: [
        { id: "c_intro", label: "Bài giới thiệu có ít nhất 25 ký tự", pts: 60, test: (el) => el.innerText.trim().length >= 25 },
        { id: "c_title2", label: "Có tiêu đề in đậm", pts: 40, test: (el) => !!el.querySelector("b, strong") }
      ]
    },
    {
      id: "m15",
      mode: "sang_tao_tu_do",
      title: "Nhiệm vụ 15: Trang báo tường sáng tạo",
      desc: "Kết hợp tiêu đề, đoạn văn, định dạng và hình ảnh hoặc bảng để tạo sản phẩm hoàn chỉnh.",
      starterHtml: "<p><b>BÁO TƯỜNG NHÀ VĂN BẢN NHÍ</b></p><p>Cùng nhau học tốt và chia sẻ điều hay.</p>",
      hint: "Thêm hình ảnh hoặc bảng và định dạng cho trang văn bản sinh động.",
      checks: [
        { id: "c_rich", label: "Có hình ảnh hoặc bảng trên trang", pts: 50, test: (el) => !!(el.querySelector("img") || el.querySelector("table")) },
        { id: "c_fmt2", label: "Có định dạng chữ (đậm/nghiêng/gạch chân/màu)", pts: 50, test: (el) => !!(el.querySelector("b, strong, i, em, u") || hasCustomColor(el)) }
      ]
    }
  ];

  const BADGES = [
    { id: "b_first", name: "Bước Chân Đầu Tiên", check: (s) => s.completedIds.length >= 1 },
    { id: "b_five", name: "Cây Bút Chăm Chỉ", check: (s) => s.completedIds.length >= 5 },
    { id: "b_gold", name: "Chủ Nhân Huy Chương Vàng", check: (s) => s.goldCount >= 1 },
    { id: "b_master", name: "Nhà Văn Bản Nhí Xuất Sắc", check: (s) => s.completedIds.length >= 15 }
  ];

  function createDefaultState() {
    return {
      modeId: "tap_su",
      missionId: "m1",
      xp: 0,
      completedIds: [],
      goldCount: 0,
      soundOn: true,
      landscape: false,
      lastResult: null
    };
  }

  let state = createDefaultState();
  let undoStack = [];
  let redoStack = [];
  let linkStartNode = null;

  /* Âm thanh nhẹ nhàng bằng Web Audio API */
  function playTone(freq = 660, duration = 0.12) {
    if (!state.soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  function toast(msg) {
    const wrap = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast-msg";
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = { ...createDefaultState(), ...JSON.parse(raw) };
      }
    } catch (_) {
      state = createDefaultState();
    }
  }

  /* Các hàm kiểm tra DOM thực tế */
  function hasFormattedText(root, type, substring) {
    const selector = type === "bold" ? "b, strong" : type === "italic" ? "i, em" : "u";
    const nodes = root.querySelectorAll(selector);
    for (const n of nodes) {
      if (!substring || n.innerText.toLowerCase().includes(substring.toLowerCase())) {
        return true;
      }
    }
    const all = root.querySelectorAll("*");
    for (const el of all) {
      const st = getComputedStyle(el);
      const matchStr = !substring || el.innerText.toLowerCase().includes(substring.toLowerCase());
      if (type === "bold" && matchStr && (parseInt(st.fontWeight, 10) >= 600 || st.fontWeight === "bold")) return true;
    }
    return false;
  }

  function hasStyleProp(root, prop, val) {
    for (const el of root.querySelectorAll("*")) {
      if (String(getComputedStyle(el)[prop]).toLowerCase().includes(val.toLowerCase())) return true;
    }
    return false;
  }

  function hasAlignment(root, align) {
    const blocks = root.querySelectorAll("p, div, h1, h2, h3, li");
    for (const b of blocks) {
      const ta = getComputedStyle(b).textAlign;
      if (ta === align || (align === "justify" && ta === "justify")) return true;
    }
    return false;
  }

  function hasCustomColor(root) {
    if (root.querySelector("font[color]")) return true;
    for (const el of root.querySelectorAll("*")) {
      const c = getComputedStyle(el).color;
      if (c && c !== "rgb(15, 23, 42)" && c !== "rgb(0, 0, 0)") return true;
    }
    return false;
  }

  function setMascot(mood, text, emoji = "😊") {
    document.getElementById("home-mascot-mood").textContent = mood;
    document.getElementById("home-mascot-msg").textContent = text;
    document.getElementById("home-mascot-face").textContent = emoji;
    document.getElementById("editor-mascot-state").textContent = mood;
    document.getElementById("editor-mascot-text").textContent = text;
    document.getElementById("editor-mascot-face").textContent = emoji;
  }

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(screenId)?.classList.add("active");
    document.getElementById("btn-go-home").classList.toggle("active", screenId === "screen-home");
    document.getElementById("btn-go-editor").classList.toggle("active", screenId === "screen-editor");
    document.getElementById("btn-go-result").classList.toggle("active", screenId === "screen-result");

    if (screenId === "screen-home") renderHome();
    if (screenId === "screen-editor") renderEditor();
    if (screenId === "screen-result") renderResult();
  }

  function renderHome() {
    const grid = document.getElementById("mode-cards-grid");
    grid.innerHTML = MODES.map((m) => {
      const sel = state.modeId === m.id;
      const doneInMode = MISSIONS.filter((x) => x.mode === m.id && state.completedIds.includes(x.id)).length;
      return `
        <div class="mode-card ${sel ? "selected" : ""}" data-mode-id="${m.id}">
          <div style="font-weight:800;color:#1d4ed8;">${m.name}</div>
          <p style="font-size:0.84rem;color:#475569;margin-top:6px;line-height:1.45;">${m.desc}</p>
          <div style="font-size:0.78rem;font-weight:700;color:#16a34a;margin-top:8px;">
            Hoàn thành: ${doneInMode}/3 nhiệm vụ
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".mode-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.modeId = card.dataset.modeId;
        const firstM = MISSIONS.find((m) => m.mode === state.modeId);
        if (firstM) state.missionId = firstM.id;
        const chosen = MODES.find((x) => x.id === state.modeId);
        setMascot("Khuyến khích", `Bạn đã chọn chế độ "${chosen.name}". Bấm BẮT ĐẦU để vào trang soạn thảo nhé!`, "🤩");
        saveState();
        renderHome();
      });
    });

    document.getElementById("home-stats-box").innerHTML = `
      <div class="stat-pill"><span>Điểm kinh nghiệm (XP)</span><strong>${state.xp}</strong></div>
      <div class="stat-pill"><span>Nhiệm vụ hoàn thành</span><strong>${state.completedIds.length}/${MISSIONS.length}</strong></div>
      <div class="stat-pill"><span>Huy chương Vàng</span><strong>${state.goldCount}</strong></div>
      <div class="stat-pill"><span>Chế độ đang chọn</span><strong>${MODES.find((x) => x.id === state.modeId)?.name.split(". ")[1] || ""}</strong></div>
    `;

    document.getElementById("home-badges-box").innerHTML = BADGES.map((b) => {
      const earned = b.check(state);
      return `<span class="badge-chip ${earned ? "earned" : ""}">${earned ? "🏅" : "🔒"} ${b.name}</span>`;
    }).join("");
  }

  function getCurrentMission() {
    return MISSIONS.find((m) => m.id === state.missionId) || MISSIONS[0];
  }

  function pushUndoSnapshot() {
    const paper = document.getElementById("word-paper");
    if (!paper) return;
    undoStack.push(paper.innerHTML);
    if (undoStack.length > 30) undoStack.shift();
    redoStack = [];
  }

  function loadMissionIntoPaper(mission, resetHistory = true) {
    const paper = document.getElementById("word-paper");
    paper.innerHTML = mission.starterHtml;
    if (resetHistory) {
      undoStack = [paper.innerHTML];
      redoStack = [];
    }
    document.getElementById("task-hint-box").hidden = true;
    evaluateLiveProgress();
  }

  function evaluateLiveProgress() {
    const mission = getCurrentMission();
    const paper = document.getElementById("word-paper");
    const ul = document.getElementById("task-checklist");

    let earnedPts = 0;
    ul.innerHTML = mission.checks.map((c) => {
      const ok = !!c.test(paper);
      if (ok) earnedPts += c.pts;
      return `<li class="${ok ? "done" : ""}">${ok ? "✅" : "⬜"} ${c.label} (${c.pts}đ)</li>`;
    }).join("");

    const pct = Math.min(100, earnedPts);
    document.getElementById("task-progress-fill").style.width = `${pct}%`;
    document.getElementById("task-progress-label").textContent = `Tiến độ đạt yêu cầu: ${pct}%`;
    document.getElementById("task-score-pill").textContent = `Dự kiến: ${earnedPts}/100`;
  }

  function renderEditor() {
    const mission = getCurrentMission();
    const modeObj = MODES.find((m) => m.id === mission.mode) || MODES[0];
    state.modeId = mission.mode;

    document.getElementById("task-mode-chip").textContent = modeObj.name;
    document.getElementById("task-title").textContent = mission.title;
    document.getElementById("task-desc").textContent = mission.desc;

    const strip = document.getElementById("mission-selector-strip");
    strip.innerHTML = MISSIONS.map((m, idx) => {
      const isCur = m.id === mission.id;
      const isDone = state.completedIds.includes(m.id);
      return `<button type="button" class="m-pill-btn ${isCur ? "current" : ""} ${isDone ? "completed" : ""}" data-mid="${m.id}">
        ${isDone ? "✓ " : ""}Bài ${idx + 1}
      </button>`;
    }).join("");

    strip.querySelectorAll(".m-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.missionId = btn.dataset.mid;
        saveState();
        renderEditor();
        loadMissionIntoPaper(getCurrentMission(), true);
        setMascot("Chào mừng", `Bắt đầu ${getCurrentMission().title}!`, "😊");
      });
    });

    const paper = document.getElementById("word-paper");
    paper.classList.toggle("landscape", !!state.landscape);
    document.getElementById("btn-page-orient").textContent = state.landscape ? "📄 Giấy: Ngang" : "📄 Giấy: Dọc";

    if (!paper.innerHTML.trim()) {
      loadMissionIntoPaper(mission, true);
    } else {
      evaluateLiveProgress();
    }
  }

  function gradeCurrentMission() {
    const mission = getCurrentMission();
    const paper = document.getElementById("word-paper");

    const passed = [];
    const issues = [];
    let contentPts = 0;
    let formatPts = 0;

    mission.checks.forEach((c) => {
      const ok = !!c.test(paper);
      if (ok) {
        passed.push(`${c.label} (+${c.pts} điểm)`);
        if (/nội dung|câu|từ khóa|lời chúc|bảng|bài/i.test(c.label)) contentPts += c.pts * 0.3;
        else formatPts += c.pts * 0.3;
      } else {
        issues.push(`Chưa đạt: ${c.label}`);
      }
    });

    const rawTotal = mission.checks.reduce((sum, c) => sum + (c.test(paper) ? c.pts : 0), 0);
    if (rawTotal < 60) {
      setMascot("Nhắc nhở", "Bạn cần hoàn thành thêm các yêu cầu trên trang giấy trước khi tính điểm nhé!", "🤔");
      playTone(300, 0.16);
      toast("Chưa đủ yêu cầu để chấm điểm. Hãy kiểm tra danh sách bước bên phải!");
      return;
    }

    const totalScore = Math.min(100, rawTotal);
    const layoutScore = Math.min(20, Math.round((totalScore / 100) * 20));
    const completeScore = totalScore >= 60 ? 10 : 0;
    const accScore = Math.min(10, Math.round((totalScore / 100) * 10));
    const c30 = Math.min(30, Math.round((totalScore / 100) * 30));
    const f30 = Math.max(0, totalScore - c30 - layoutScore - completeScore - accScore);

    let medal = "🥉 Huy chương Đồng";
    if (totalScore >= 90) {
      medal = "🥇 Huy chương Vàng";
      state.goldCount += 1;
    } else if (totalScore >= 75) {
      medal = "🥈 Huy chương Bạc";
    }

    if (!state.completedIds.includes(mission.id)) {
      state.completedIds.push(mission.id);
    }
    state.xp += Math.round(totalScore / 2);

    state.lastResult = {
      missionId: mission.id,
      missionTitle: mission.title,
      totalScore,
      medal,
      rubric: { content: c30, format: f30, layout: layoutScore, complete: completeScore, accuracy: accScore },
      passed,
      issues: issues.length ? issues : ["Rất tốt! Không còn lỗi nào cần khắc phục."]
    };

    saveState();
    playTone(880, 0.18);
    setMascot("Khen ngợi", `Tuyệt vời! Bạn đạt ${totalScore}/100 điểm (${medal})!`, "🎉");
    showScreen("screen-result");
  }

  function renderResult() {
    const res = state.lastResult;
    if (!res) {
      document.getElementById("result-mission-title").textContent = "Chưa có bài chấm điểm gần nhất";
      return;
    }
    document.getElementById("result-mission-title").textContent = res.missionTitle;
    document.getElementById("result-medal-badge").textContent = res.medal;
    document.getElementById("result-total-score").textContent = `${res.totalScore}/100`;

    document.getElementById("result-rubric-grid").innerHTML = `
      <div class="rubric-item"><span>Nội dung (30đ)</span><strong>${res.rubric.content}/30</strong></div>
      <div class="rubric-item"><span>Định dạng (30đ)</span><strong>${res.rubric.format}/30</strong></div>
      <div class="rubric-item"><span>Trình bày (20đ)</span><strong>${res.rubric.layout}/20</strong></div>
      <div class="rubric-item"><span>Hoàn thành (10đ)</span><strong>${res.rubric.complete}/10</strong></div>
      <div class="rubric-item"><span>Độ chính xác (10đ)</span><strong>${res.rubric.accuracy}/10</strong></div>
    `;

    document.getElementById("result-passed-list").innerHTML =
      res.passed.map((p) => `<li>${p}</li>`).join("") || "<li>Chưa có mục đạt.</li>";
    document.getElementById("result-issues-list").innerHTML =
      res.issues.map((i) => `<li>${i}</li>`).join("");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function bindToolbarAndEvents() {
    document.getElementById("btn-go-home").addEventListener("click", () => showScreen("screen-home"));
    document.getElementById("brand-home").addEventListener("click", () => showScreen("screen-home"));
    document.getElementById("btn-go-editor").addEventListener("click", () => showScreen("screen-editor"));
    document.getElementById("btn-go-result").addEventListener("click", () => showScreen("screen-result"));

    document.getElementById("btn-start-play").addEventListener("click", () => {
      showScreen("screen-editor");
      loadMissionIntoPaper(getCurrentMission(), true);
      setMascot("Chào mừng", `Cùng bắt đầu ${getCurrentMission().title} nhé!`, "😊");
    });

    document.getElementById("btn-toggle-sound").addEventListener("click", (e) => {
      state.soundOn = !state.soundOn;
      e.target.textContent = state.soundOn ? "🔊 Âm thanh: BẬT" : "🔇 Âm thanh: TẮT";
      saveState();
    });

    document.getElementById("btn-reset-all").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      renderHome();
      showScreen("screen-home");
      toast("Đã đặt lại toàn bộ tiến trình!");
    });

    const paper = document.getElementById("word-paper");
    paper.addEventListener("input", () => {
      evaluateLiveProgress();
    });
    paper.addEventListener("keydown", () => {
      pushUndoSnapshot();
    });

    /* Định dạng văn bản thực tế */
    document.querySelectorAll(".tool-btn[data-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cmd = btn.dataset.cmd;
        if (cmd === "undo") {
          if (undoStack.length > 1) {
            redoStack.push(paper.innerHTML);
            undoStack.pop();
            paper.innerHTML = undoStack[undoStack.length - 1];
            evaluateLiveProgress();
          }
          return;
        }
        if (cmd === "redo") {
          if (redoStack.length > 0) {
            const nextHtml = redoStack.pop();
            undoStack.push(nextHtml);
            paper.innerHTML = nextHtml;
            evaluateLiveProgress();
          }
          return;
        }
        pushUndoSnapshot();
        paper.focus();
        document.execCommand(cmd, false, null);
        playTone(540, 0.08);
        evaluateLiveProgress();
      });
    });

    document.getElementById("font-family-select").addEventListener("change", (e) => {
      pushUndoSnapshot();
      paper.focus();
      document.execCommand("fontName", false, e.target.value);
      evaluateLiveProgress();
    });

    document.getElementById("font-size-select").addEventListener("change", (e) => {
      pushUndoSnapshot();
      paper.focus();
      document.execCommand("fontSize", false, e.target.value);
      evaluateLiveProgress();
    });

    document.getElementById("fore-color-input").addEventListener("input", (e) => {
      pushUndoSnapshot();
      paper.focus();
      document.execCommand("foreColor", false, e.target.value);
      evaluateLiveProgress();
    });

    document.getElementById("btn-page-orient").addEventListener("click", () => {
      state.landscape = !state.landscape;
      paper.classList.toggle("landscape", state.landscape);
      document.getElementById("btn-page-orient").textContent = state.landscape ? "📄 Giấy: Ngang" : "📄 Giấy: Dọc";
      saveState();
      toast(state.landscape ? "Đã chuyển sang trang ngang" : "Đã chuyển sang trang dọc");
    });

    document.getElementById("btn-clear-doc").addEventListener("click", () => {
      pushUndoSnapshot();
      paper.innerHTML = "<p><br/></p>";
      evaluateLiveProgress();
      toast("Đã xóa nội dung trang soạn thảo");
    });

    /* Modal chèn ảnh */
    const imgGrid = document.getElementById("preset-img-grid");
    imgGrid.innerHTML = PRESET_IMAGES.map((p, i) => `
      <button type="button" class="preset-img-btn" data-pidx="${i}">
        <img src="${p.src}" alt="${p.label}" />
        <span>${p.label}</span>
      </button>
    `).join("");

    document.getElementById("btn-insert-image").addEventListener("click", () => {
      document.getElementById("image-modal").hidden = false;
    });
    document.getElementById("btn-close-img-modal").addEventListener("click", () => {
      document.getElementById("image-modal").hidden = true;
    });
    imgGrid.querySelectorAll(".preset-img-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = PRESET_IMAGES[Number(btn.dataset.pidx)];
        pushUndoSnapshot();
        paper.focus();
        document.execCommand("insertHTML", false, `<img class="doc-img" src="${item.src}" alt="${item.label}" />`);
        document.getElementById("image-modal").hidden = true;
        playTone(620, 0.1);
        evaluateLiveProgress();
      });
    });

    /* Modal chèn bảng */
    document.getElementById("btn-insert-table").addEventListener("click", () => {
      document.getElementById("table-modal").hidden = false;
    });
    document.getElementById("btn-close-tbl-modal").addEventListener("click", () => {
      document.getElementById("table-modal").hidden = true;
    });
    document.getElementById("btn-confirm-tbl").addEventListener("click", () => {
      const rows = Math.max(2, Math.min(10, parseInt(document.getElementById("tbl-rows").value, 10) || 3));
      const cols = Math.max(2, Math.min(6, parseInt(document.getElementById("tbl-cols").value, 10) || 3));
      const headersRaw = document.getElementById("tbl-headers").value.split(",").map((s) => s.trim()).filter(Boolean);

      let html = "<table><thead><tr>";
      for (let c = 0; c < cols; c++) {
        html += `<th contenteditable="true">${headersRaw[c] || `Cột ${c + 1}`}</th>`;
      }
      html += "</tr></thead><tbody>";
      for (let r = 1; r < rows; r++) {
        html += "<tr>";
        for (let c = 0; c < cols; c++) {
          html += `<td contenteditable="true">...</td>`;
        }
        html += "</tr>";
      }
      html += "</tbody></table><p><br/></p>";

      pushUndoSnapshot();
      paper.focus();
      document.execCommand("insertHTML", false, html);
      document.getElementById("table-modal").hidden = true;
      playTone(620, 0.1);
      evaluateLiveProgress();
    });

    /* Lưu HTML & TXT */
    document.getElementById("btn-save-html").addEventListener("click", () => {
      const docHtml = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>${getCurrentMission().title}</title></head><body>${paper.innerHTML}</body></html>`;
      downloadFile("van-ban-cua-em.html", docHtml, "text/html;charset=utf-8");
      toast("Đã tải xuống tệp van-ban-cua-em.html");
    });

    document.getElementById("btn-save-txt").addEventListener("click", () => {
      downloadFile("van-ban-cua-em.txt", paper.innerText, "text/plain;charset=utf-8");
      toast("Đã tải xuống tệp van-ban-cua-em.txt");
    });

    /* Gợi ý, Làm mới nhiệm vụ, Chấm điểm */
    document.getElementById("btn-show-hint").addEventListener("click", () => {
      const hb = document.getElementById("task-hint-box");
      hb.textContent = `💡 Gợi ý: ${getCurrentMission().hint}`;
      hb.hidden = false;
      setMascot("Gợi ý", getCurrentMission().hint, "💡");
    });

    document.getElementById("btn-reset-mission").addEventListener("click", () => {
      loadMissionIntoPaper(getCurrentMission(), true);
      setMascot("Khuyến khích", "Đã làm mới lại nhiệm vụ. Thử lại thật khéo nhé!", "🔄");
      toast("Đã làm mới nhiệm vụ");
    });

    document.getElementById("btn-grade-mission").addEventListener("click", gradeCurrentMission);

    document.getElementById("btn-retry-mission").addEventListener("click", () => {
      showScreen("screen-editor");
      loadMissionIntoPaper(getCurrentMission(), true);
    });

    document.getElementById("btn-next-mission").addEventListener("click", () => {
      const idx = MISSIONS.findIndex((m) => m.id === getCurrentMission().id);
      const next = MISSIONS[(idx + 1) % MISSIONS.length];
      state.missionId = next.id;
      state.modeId = next.mode;
      saveState();
      showScreen("screen-editor");
      loadMissionIntoPaper(next, true);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    document.getElementById("btn-toggle-sound").textContent = state.soundOn ? "🔊 Âm thanh: BẬT" : "🔇 Âm thanh: TẮT";
    bindToolbarAndEvents();
    renderHome();
  });
})();