(() => {
  const STORAGE_KEY = "sieu_toc_ban_phim_v1";

  const MODES = [
    { id: "tham_tu_phim", name: "1. Thám tử bàn phím", desc: "Nhận biết chữ cái, hàng phím, số, Enter, Space, Backspace, Shift, Caps Lock, Tab." },
    { id: "luyen_ngon", name: "2. Luyện ngón thần tốc", desc: "Luyện theo hàng cơ sở, trên, dưới, số và từng ngón tay." },
    { id: "phu_thuy_dau", name: "3. Phù thủy gõ dấu", desc: "Luyện dấu thanh, dấu mũ/râu, từ, câu và đoạn văn Telex / VNI." },
    { id: "thu_thach_toc_do", name: "4. Thử thách tốc độ", desc: "Tăng tốc độ gõ từ, câu, đoạn văn theo mốc 30s, 60s, 120s, 180s." },
    { id: "chu_roi", name: "5. Tiêu diệt chữ rơi", desc: "Gõ đúng từ/chữ đang rơi trước khi chạm đáy để ghi điểm." },
    { id: "duong_dua", name: "6. Đường đua bàn phím", desc: "Gõ đúng từng từ để xe của bạn lao nhanh về đích." },
    { id: "cao_thu_van", name: "7. Cao thủ đánh máy", desc: "Đoạn văn tiếng Việt về trường học, gia đình, thiên nhiên, công nghệ, môi trường." }
  ];

  const BADGES = [
    { id: "bg1", name: "Tân Binh Bàn Phím", cond: (d) => d.xp >= 50 },
    { id: "bg2", name: "Chính Xác Cao (≥90%)", cond: (d) => d.bestAcc >= 90 },
    { id: "bg3", name: "Tốc Độ Vượt Trội (≥25 WPM)", cond: (d) => d.bestWpm >= 25 },
    { id: "bg4", name: "Cao Thủ Gõ Dấu", cond: (d) => d.vietnameseSessions >= 3 },
    { id: "bg5", name: "Siêu Tốc Bàn Phím", cond: (d) => d.xp >= 500 }
  ];

  /* 30 bài luyện tập chia theo cấp độ & chế độ */
  const LESSONS = [
    { id: "l01", mode: "tham_tu_phim", level: 1, title: "Bài 1: Tìm chữ cái A, B, C", guide: "Gõ lần lượt các chữ cái: a b c A B C", text: "a b c A B C" },
    { id: "l02", mode: "tham_tu_phim", level: 1, title: "Bài 2: Phím số & dấu cách", guide: "Gõ các chữ số từ 0 đến 9 cách nhau bởi dấu cách.", text: "1 2 3 4 5 6 7 8 9 0" },
    { id: "l03", mode: "tham_tu_phim", level: 1, title: "Bài 3: Chữ hoa & ký tự đơn giản", guide: "Dùng Shift để gõ chữ hoa đầu câu.", text: "Tin Hoc Tieu Hoc" },
    { id: "l04", mode: "tham_tu_phim", level: 1, title: "Bài 4: Phím cơ sở quen thuộc", guide: "Luyện các phím hàng cơ sở a s d f j k l.", text: "asdf jkl asdf jkl" },
    { id: "l05", mode: "tham_tu_phim", level: 1, title: "Bài 5: Làm quen dấu câu", guide: "Luyện gõ dấu chấm, phẩy, chấm than.", text: "Xin chao! Hoc vui, nho ky." },

    { id: "l06", mode: "luyen_ngon", level: 2, title: "Bài 6: Hàng cơ sở (Ngón trỏ)", guide: "Tập trung ngón trỏ trái (f, g) và ngón trỏ phải (j, h).", text: "fg jh fg jh fgh jhg" },
    { id: "l07", mode: "luyen_ngon", level: 2, title: "Bài 7: Hàng cơ sở toàn bộ", guide: "Luyện đều cả hai bàn tay trên hàng giữa.", text: "asdfgh jklasdf jklgh" },
    { id: "l08", mode: "luyen_ngon", level: 2, title: "Bài 8: Hàng trên q w e r t y u i o p", guide: "Vươn ngón lên hàng phím trên.", text: "qwer tyui op qwer tyui" },
    { id: "l09", mode: "luyen_ngon", level: 2, title: "Bài 9: Hàng dưới z x c v b n m", guide: "Luyện hàng phím dưới nhẹ nhàng.", text: "zxcv bnm zxcv bnm" },
    { id: "l10", mode: "luyen_ngon", level: 2, title: "Bài 10: Hàng số kết hợp", guide: "Luyện các phím số 1 đến 0.", text: "11 22 33 44 55 66 77 88 99 00" },

    { id: "l11", mode: "phu_thuy_dau", level: 3, title: "Bài 11: Dấu thanh sắc huyền hỏi ngã nặng", guide: "Telex: s, f, r, x, j | VNI: 1, 2, 3, 4, 5.", text: "má mà mả mã mạ" },
    { id: "l12", mode: "phu_thuy_dau", level: 3, title: "Bài 12: Chữ có dấu mũ â, ê, ô", guide: "Telex: aa, ee, oo | VNI: a6, e6, o6.", text: "cây nến cô giáo" },
    { id: "l13", mode: "phu_thuy_dau", level: 3, title: "Bài 13: Chữ có dấu râu ơ, ư & đ", guide: "Telex: ow, uw, dd | VNI: o7, u7, d9.", text: "mơ ước đò ngang" },
    { id: "l14", mode: "phu_thuy_dau", level: 3, title: "Bài 14: Từ tiếng Việt quen thuộc", guide: "Gõ đúng dấu các từ học đường.", text: "trường học tiếng việt thầy cô học sinh" },
    { id: "l15", mode: "phu_thuy_dau", level: 3, title: "Bài 15: Từ khóa công nghệ & sáng tạo", guide: "Gõ chính xác các từ vựng Tin học.", text: "máy tính sáng tạo công nghệ bảo vệ môi trường" },

    { id: "l16", mode: "phu_thuy_dau", level: 4, title: "Bài 16: Câu ngắn 1", guide: "Gõ câu tiếng Việt có dấu đầy đủ.", text: "Em yêu trường em." },
    { id: "l17", mode: "phu_thuy_dau", level: 4, title: "Bài 17: Câu ngắn 2", guide: "Chú ý dấu thanh và khoảng trắng.", text: "Máy tính giúp em học tập." },
    { id: "l18", mode: "phu_thuy_dau", level: 4, title: "Bài 18: Câu ngắn 3", guide: "Gõ rõ ràng từng chữ.", text: "Em thích môn Tin học." },
    { id: "l19", mode: "phu_thuy_dau", level: 4, title: "Bài 19: Câu ngắn 4", guide: "Gõ câu về môi trường xanh.", text: "Chúng em bảo vệ môi trường." },
    { id: "l20", mode: "phu_thuy_dau", level: 4, title: "Bài 20: Câu chuyện nhỏ", guide: "Gõ liền mạch hai câu ngắn.", text: "Sóc nhỏ chăm chỉ. Bạn nhỏ gõ phím giỏi." },

    { id: "l21", mode: "thu_thach_toc_do", level: 5, title: "Bài 21: Tốc độ từ đơn", guide: "Gõ nhanh và chính xác các từ.", text: "hoa nhà sách bàn ghế trường lớp học" },
    { id: "l22", mode: "thu_thach_toc_do", level: 5, title: "Bài 22: Tốc độ từ có dấu", guide: "Giữ nhịp gõ đều tay.", text: "bầu trời xanh ngắt cánh chim bay xa" },
    { id: "l23", mode: "thu_thach_toc_do", level: 5, title: "Bài 23: Tốc độ câu ngắn", guide: "Gõ nhanh nhưng không bỏ sót dấu.", text: "Đọc sách mở ra chân trời mới." },
    { id: "l24", mode: "thu_thach_toc_do", level: 5, title: "Bài 24: Tốc độ đoạn văn", guide: "Tập trung độ chính xác trên 90%.", text: "Mỗi ngày đến trường là một ngày vui. Chúng em cùng nhau học tập và vui chơi." },

    { id: "l25", mode: "chu_roi", level: 5, title: "Bài 25: Tiêu diệt chữ rơi cơ bản", guide: "Gõ từng từ đang rơi trên màn hình rồi nhấn Space hoặc gõ tiếp.", text: "sao nắng gió mây hoa lá cây cá chim" },
    { id: "l26", mode: "chu_roi", level: 6, title: "Bài 26: Tiêu diệt chữ rơi nhanh", guide: "Nhanh tay gõ chính xác các từ xuất hiện.", text: "học sinh lớp ba lớp bốn lớp năm tin học" },

    { id: "l27", mode: "duong_dua", level: 5, title: "Bài 27: Đường đua bàn phím I", guide: "Mỗi từ gõ đúng đưa xe tiến về đích.", text: "xe đua khởi hành vượt qua đường thẳng" },
    { id: "l28", mode: "duong_dua", level: 6, title: "Bài 28: Đường đua bàn phím II", guide: "Về đích an toàn với thật ít lỗi.", text: "bứt phá về đích giành huy chương vàng" },

    { id: "l29", mode: "cao_thu_van", level: 6, title: "Bài 29: Thiên nhiên & Động vật", guide: "Đoạn văn tiếng Việt có dấu.", text: "Rừng xanh có nhiều loài động vật đáng yêu. Chim hót líu lo trên cành cây cao." },
    { id: "l30", mode: "cao_thu_van", level: 6, title: "Bài 30: Cao thủ đánh máy tổng hợp", guide: "Đoạn văn về gia đình, công nghệ và môi trường.", text: "Gia đình luôn yêu thương và động viên em học tập. Em dùng máy tính thông minh để tìm hiểu kiến thức và bảo vệ môi trường xanh sạch đẹp." }
  ];

  /* Bố cục bàn phím QWERTY & phân loại ngón tay */
  const KEY_ROWS = [
    [
      { k: "1", f: "f-pinky" }, { k: "2", f: "f-ring" }, { k: "3", f: "f-middle" }, { k: "4", f: "f-index" }, { k: "5", f: "f-index" },
      { k: "6", f: "f-index" }, { k: "7", f: "f-index" }, { k: "8", f: "f-middle" }, { k: "9", f: "f-ring" }, { k: "0", f: "f-pinky" },
      { k: "Backspace", f: "f-pinky", cls: "wide" }
    ],
    [
      { k: "Tab", f: "f-pinky", cls: "wide" },
      { k: "Q", f: "f-pinky" }, { k: "W", f: "f-ring" }, { k: "E", f: "f-middle" }, { k: "R", f: "f-index" }, { k: "T", f: "f-index" },
      { k: "Y", f: "f-index" }, { k: "U", f: "f-index" }, { k: "I", f: "f-middle" }, { k: "O", f: "f-ring" }, { k: "P", f: "f-pinky" }
    ],
    [
      { k: "CapsLock", f: "f-pinky", cls: "wide" },
      { k: "A", f: "f-pinky" }, { k: "S", f: "f-ring" }, { k: "D", f: "f-middle" }, { k: "F", f: "f-index" }, { k: "G", f: "f-index" },
      { k: "H", f: "f-index" }, { k: "J", f: "f-index" }, { k: "K", f: "f-middle" }, { k: "L", f: "f-ring" },
      { k: "Enter", f: "f-pinky", cls: "wide" }
    ],
    [
      { k: "Shift", f: "f-pinky", cls: "wide" },
      { k: "Z", f: "f-pinky" }, { k: "X", f: "f-ring" }, { k: "C", f: "f-middle" }, { k: "V", f: "f-index" }, { k: "B", f: "f-index" },
      { k: "N", f: "f-index" }, { k: "M", f: "f-index" },
      { k: "Shift", f: "f-pinky", cls: "wide" }
    ],
    [
      { k: " ", label: "SPACE", f: "f-thumb", cls: "space" }
    ]
  ];

  function createDefaultData() {
    return {
      method: "telex",
      modeId: "phu_thuy_dau",
      lessonId: "l14",
      durationSec: 60,
      xp: 0,
      bestWpm: 0,
      bestAcc: 0,
      vietnameseSessions: 0,
      history: [],
      showFinger: true,
      showVkbd: true,
      soundOn: true
    };
  }

  let data = createDefaultData();
  let isComposing = false;
  let isRunning = false;
  let isPaused = false;
  let elapsedSec = 0;
  let timerId = null;
  let totalTypedChars = 0;
  let totalErrorEvents = 0;
  let arcadeTimer = null;
  let fallY = 10;

  function toast(msg) {
    const st = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    st.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }

  function playBeep(ok = true) {
    if (!data.soundOn) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = ok ? "sine" : "triangle";
      osc.frequency.value = ok ? 660 : 220;
      g.gain.value = 0.05;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (_) {}
  }

  function saveData() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) data = { ...createDefaultData(), ...JSON.parse(raw) };
    } catch (_) {
      data = createDefaultData();
    }
  }

  function getLesson() {
    return LESSONS.find((l) => l.id === data.lessonId) || LESSONS[0];
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    document.getElementById("nav-home").classList.toggle("active", id === "screen-home");
    document.getElementById("nav-practice").classList.toggle("active", id === "screen-practice");
    document.getElementById("nav-history").classList.toggle("active", id === "screen-history");
    if (id === "screen-home") renderHome();
    if (id === "screen-practice") renderPractice();
    if (id === "screen-history") renderHistory();
  }

  function renderHome() {
    document.querySelectorAll(".m-choice").forEach((b) => {
      b.classList.toggle("active", b.dataset.method === data.method);
    });

    document.getElementById("home-modes-grid").innerHTML = MODES.map((m) => {
      const sel = data.modeId === m.id;
      return `
        <div class="mode-card ${sel ? "selected" : ""}" data-mode="${m.id}">
          <div style="font-weight:800;color:#3730a3;">${m.name}</div>
          <p class="muted" style="font-size:0.8rem;">${m.desc}</p>
        </div>
      `;
    }).join("");

    document.querySelectorAll(".mode-card").forEach((c) => {
      c.addEventListener("click", () => {
        data.modeId = c.dataset.mode;
        const firstL = LESSONS.find((x) => x.mode === data.modeId);
        if (firstL) data.lessonId = firstL.id;
        saveData();
        renderHome();
      });
    });

    const lv = Math.floor(data.xp / 150) + 1;
    document.getElementById("home-stats-grid").innerHTML = `
      <div class="stat-box"><span>Cấp độ</span><strong>Cấp ${lv}</strong></div>
      <div class="stat-box"><span>Kinh nghiệm</span><strong>${data.xp} XP</strong></div>
      <div class="stat-box"><span>WPM cao nhất</span><strong>${data.bestWpm}</strong></div>
      <div class="stat-box"><span>Chính xác nhất</span><strong>${data.bestAcc}%</strong></div>
    `;

    document.getElementById("home-badges-wrap").innerHTML = BADGES.map((b) => {
      const ok = b.cond(data);
      return `<span class="badge-chip ${ok ? "earned" : ""}">${ok ? "🏅" : "🔒"} ${b.name}</span>`;
    }).join("");
  }

  function buildVirtualKeyboard() {
    const vkbdCard = document.getElementById("vkbd-card");
    vkbdCard.hidden = !data.showVkbd;
    vkbdCard.classList.toggle("finger-guide-on", data.showFinger);

    const rowsEl = document.getElementById("vkbd-rows");
    rowsEl.innerHTML = KEY_ROWS.map((row) => `
      <div class="vk-row">
        ${row.map((kObj) => {
          const disp = kObj.label || kObj.k;
          return `<div class="vk-key ${kObj.f || ""} ${kObj.cls || ""}" data-key="${kObj.k.toLowerCase()}">${disp}</div>`;
        }).join("")}
      </div>
    `).join("");

    highlightNextKey();
  }

  function highlightNextKey() {
    const lesson = getLesson();
    const target = lesson.text.normalize("NFC");
    const inp = document.getElementById("typing-input").value.normalize("NFC");
    const nextCh = target[inp.length] || "";
    const labelEl = document.getElementById("vkbd-next-key");
    if (!nextCh) {
      labelEl.textContent = "Phím gợi ý: Hoàn tất!";
      return;
    }
    const baseKey = nextCh.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    labelEl.textContent = `Phím gợi ý: "${nextCh === " " ? "Space" : nextCh}"`;
    document.querySelectorAll(".vk-key").forEach((k) => {
      k.classList.toggle("hint-key", k.dataset.key === baseKey || (nextCh === " " && k.dataset.key === " "));
    });
  }

  function flashVirtualKey(keyName, ok) {
    const norm = String(keyName || "").toLowerCase();
    const el = Array.from(document.querySelectorAll(".vk-key")).find((k) => k.dataset.key === norm);
    if (!el) return;
    el.classList.remove("hit-ok", "hit-err");
    el.classList.add(ok ? "hit-ok" : "hit-err");
    setTimeout(() => el.classList.remove("hit-ok", "hit-err"), 180);
  }

  function classifyErrors(target, typed) {
    const t = target.normalize("NFC");
    const g = typed.normalize("NFC");
    const notes = [];
    const len = Math.max(t.length, g.length);

    for (let i = 0; i < len; i++) {
      if (i >= g.length) {
        notes.push("Thiếu ký tự");
        break;
      }
      if (i >= t.length) {
        notes.push("Thừa ký tự");
        break;
      }
      const tc = t[i];
      const gc = g[i];
      if (tc === gc) continue;

      if (tc === " " || gc === " ") {
        notes.push("Sai khoảng trắng");
      } else if (/[.,!?;:]/.test(tc) || /[.,!?;:]/.test(gc)) {
        notes.push("Sai dấu câu");
      } else {
        const tBase = tc.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const gBase = gc.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        if (tBase === gBase) notes.push("Sai dấu / thiếu dấu");
        else notes.push("Sai chữ cái");
      }
    }

    const unique = [...new Set(notes)];
    const box = document.getElementById("error-breakdown");
    box.textContent = unique.length
      ? `Phân tích lỗi: ${unique.join(" • ")}`
      : "Phân tích lỗi: Rất tốt, chưa phát hiện lỗi!";
  }

  function renderTargetAndStats() {
    const lesson = getLesson();
    const target = lesson.text.normalize("NFC");
    const typed = document.getElementById("typing-input").value.normalize("NFC");

    let html = "";
    let correctChars = 0;

    for (let i = 0; i < target.length; i++) {
      const ch = target[i] === " " ? "&nbsp;" : target[i];
      if (i < typed.length) {
        if (typed[i] === target[i]) {
          correctChars += 1;
          html += `<span class="ch-ok">${ch}</span>`;
        } else {
          html += `<span class="ch-err">${ch}</span>`;
        }
      } else if (i === typed.length) {
        html += `<span class="ch-cur">${ch}</span>`;
      } else {
        html += `<span>${ch}</span>`;
      }
    }
    document.getElementById("target-display").innerHTML = html;

    const mins = Math.max(elapsedSec / 60, 1 / 60);
    const wpm = Math.round(correctChars / (5 * mins));
    const cpm = Math.round(correctChars / mins);
    const denom = Math.max(totalTypedChars, typed.length, 1);
    const acc = Math.max(0, Math.min(100, Math.round((correctChars / denom) * 100)));
    const completedWords = typed.trim().split(/\s+/).filter(Boolean).filter((w, idx) => {
      const tWords = target.trim().split(/\s+/);
      return tWords[idx] === w;
    }).length;
    const bonus = Math.max(0, correctChars * 5 - totalErrorEvents * 3);

    document.getElementById("st-wpm").textContent = String(wpm);
    document.getElementById("st-cpm").textContent = String(cpm);
    document.getElementById("st-acc").textContent = `${acc}%`;
    document.getElementById("st-err").textContent = String(totalErrorEvents);
    document.getElementById("st-words").textContent = String(completedWords);
    document.getElementById("st-score").textContent = `${bonus} điểm (+${Math.round(bonus / 10)} XP)`;

    /* Cập nhật đường đua nếu ở Chế độ 6 */
    const car = document.getElementById("race-car-el");
    if (car) {
      const pct = Math.min(88, Math.round((correctChars / Math.max(target.length, 1)) * 88));
      car.style.transform = `translateX(${pct * 4}px)`;
    }

    classifyErrors(target, typed);
    highlightNextKey();

    if (!isComposing && typed === target && target.length > 0) {
      finishSession(wpm, acc, bonus);
    }
  }

  function finishSession(wpm, acc, score) {
    stopTimers();
    isRunning = false;

    const lesson = getLesson();
    const earnedXp = Math.max(15, Math.round(score / 10));
    data.xp += earnedXp;
    if (wpm > data.bestWpm) data.bestWpm = wpm;
    if (acc > data.bestAcc) data.bestAcc = acc;
    if (data.method === "telex" || data.method === "vni") data.vietnameseSessions += 1;

    let medal = "🥉 Huy chương Đồng";
    if (acc >= 95 && wpm >= 18) medal = "🥇 Huy chương Vàng";
    else if (acc >= 85) medal = "🥈 Huy chương Bạc";

    data.history.unshift({
      title: lesson.title,
      method: data.method.toUpperCase(),
      wpm,
      acc,
      errors: totalErrorEvents,
      score
    });
    if (data.history.length > 30) data.history.pop();
    saveData();

    const box = document.getElementById("summary-card");
    box.hidden = false;
    document.getElementById("sum-title").textContent = `Hoàn thành: ${lesson.title}`;
    document.getElementById("sum-medal").textContent = `${medal} • +${earnedXp} XP`;
    document.getElementById("sum-detail").textContent = `Tốc độ: ${wpm} WPM • Độ chính xác: ${acc}% • Điểm: ${score}`;
    playBeep(true);
    toast(`🎉 ${medal} (+${earnedXp} XP)`);
  }

  function stopTimers() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (arcadeTimer) { clearInterval(arcadeTimer); arcadeTimer = null; }
  }

  function startSession(resetInput = true) {
    stopTimers();
    isRunning = true;
    isPaused = false;
    if (resetInput) {
      elapsedSec = 0;
      totalTypedChars = 0;
      totalErrorEvents = 0;
      fallY = 8;
      document.getElementById("typing-input").value = "";
      document.getElementById("summary-card").hidden = true;
    }

    const renderClock = () => {
      const rem = Math.max(0, Number(data.durationSec) - elapsedSec);
      const m = String(Math.floor(rem / 60)).padStart(2, "0");
      const s = String(rem % 60).padStart(2, "0");
      document.getElementById("st-time").textContent = `${m}:${s}`;
    };
    renderClock();

    timerId = setInterval(() => {
      if (isPaused || !isRunning) return;
      elapsedSec += 1;
      renderClock();
      if (elapsedSec >= Number(data.durationSec)) {
        renderTargetAndStats();
        const wpm = Number(document.getElementById("st-wpm").textContent) || 0;
        const acc = Number(document.getElementById("st-acc").textContent.replace("%", "")) || 0;
        const score = parseInt(document.getElementById("st-score").textContent, 10) || 0;
        finishSession(wpm, acc, score);
      }
    }, 1000);

    if (data.modeId === "chu_roi") {
      arcadeTimer = setInterval(() => {
        if (isPaused || !isRunning) return;
        fallY += 8;
        const fw = document.getElementById("falling-word-el");
        if (fw) {
          fw.style.top = `${fallY}px`;
          if (fallY > 115) {
            fallY = 8;
            totalErrorEvents += 1;
            toast("Chữ chạm đáy! Cố gắng lên nhé.");
          }
        }
      }, 450);
    }

    document.getElementById("typing-input").focus();
    renderTargetAndStats();
  }

  function renderPractice() {
    const sel = document.getElementById("sel-lesson");
    sel.innerHTML = LESSONS.map((l) => `<option value="${l.id}" ${l.id === data.lessonId ? "selected" : ""}>${l.title}</option>`).join("");
    document.getElementById("sel-method-live").value = data.method;
    document.getElementById("sel-duration").value = String(data.durationSec);

    const lesson = getLesson();
    const modeObj = MODES.find((m) => m.id === lesson.mode) || MODES[0];
    document.getElementById("stage-mode-tag").textContent = modeObj.name;
    document.getElementById("stage-rule-note").textContent =
      data.method === "telex"
        ? "Telex: aa/aw/ee/oo/ow/uw/dd + s/f/r/x/j"
        : data.method === "vni"
        ? "VNI: 6/8/7/9 + 1/2/3/4/5"
        : data.method === "nondiacritic"
        ? "Luyện gõ không dấu"
        : "Luyện gõ tiếng Anh";
    document.getElementById("lesson-guide-text").textContent = lesson.guide;

    const arcade = document.getElementById("arcade-box");
    if (data.modeId === "chu_roi") {
      arcade.hidden = false;
      const firstWord = lesson.text.split(/\s+/)[0] || "sao";
      arcade.innerHTML = `<div class="falling-word" id="falling-word-el" style="left:42%;top:${fallY}px;">${firstWord}</div>`;
    } else if (data.modeId === "duong_dua") {
      arcade.hidden = false;
      arcade.innerHTML = `<div class="race-track"><strong>🏁 ĐƯỜNG ĐUA BÀN PHÍM</strong><div class="race-lane"><span class="race-car" id="race-car-el">🏎️</span></div></div>`;
    } else {
      arcade.hidden = true;
      arcade.innerHTML = "";
    }

    buildVirtualKeyboard();
    renderTargetAndStats();
  }

  function renderHistory() {
    document.getElementById("best-record-line").textContent =
      `Kỷ lục tốt nhất: ${data.bestWpm} WPM • Độ chính xác cao nhất: ${data.bestAcc}% • Tổng XP: ${data.xp}`;

    document.getElementById("history-tbody").innerHTML = data.history.length
      ? data.history.map((h) => `
          <tr>
            <td>${h.title}</td>
            <td>${h.method}</td>
            <td>${h.wpm}</td>
            <td>${h.acc}%</td>
            <td>${h.errors}</td>
            <td>${h.score}</td>
          </tr>
        `).join("")
      : `<tr><td colspan="6">Chưa có phiên luyện tập nào được lưu.</td></tr>`;
  }

  function bindEvents() {
    document.getElementById("brand-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-home").addEventListener("click", () => { stopTimers(); switchScreen("screen-home"); });
    document.getElementById("nav-practice").addEventListener("click", () => switchScreen("screen-practice"));
    document.getElementById("nav-history").addEventListener("click", () => { stopTimers(); switchScreen("screen-history"); });

    document.getElementById("nav-reset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      data = createDefaultData();
      stopTimers();
      renderHome();
      switchScreen("screen-home");
      toast("Đã đặt lại toàn bộ thành tích");
    });

    document.querySelectorAll(".m-choice").forEach((b) => {
      b.addEventListener("click", () => {
        data.method = b.dataset.method;
        saveData();
        renderHome();
      });
    });

    document.getElementById("btn-start-home").addEventListener("click", () => {
      switchScreen("screen-practice");
      renderPractice();
      startSession(true);
    });

    document.getElementById("sel-lesson").addEventListener("change", (e) => {
      data.lessonId = e.target.value;
      const l = getLesson();
      data.modeId = l.mode;
      saveData();
      renderPractice();
      startSession(true);
    });

    document.getElementById("sel-method-live").addEventListener("change", (e) => {
      data.method = e.target.value;
      saveData();
      renderPractice();
    });

    document.getElementById("sel-duration").addEventListener("change", (e) => {
      data.durationSec = Number(e.target.value) || 60;
      saveData();
      startSession(true);
    });

    document.getElementById("btn-ctrl-start").addEventListener("click", () => {
      if (!isRunning) startSession(true);
      else { isPaused = false; document.getElementById("typing-input").focus(); }
    });

    document.getElementById("btn-ctrl-pause").addEventListener("click", () => {
      isPaused = !isPaused;
      toast(isPaused ? "Đã tạm dừng" : "Tiếp tục luyện tập");
    });

    document.getElementById("btn-ctrl-restart").addEventListener("click", () => {
      startSession(true);
      toast("Đã chơi lại bài");
    });

    document.getElementById("btn-ctrl-finger").addEventListener("click", (e) => {
      data.showFinger = !data.showFinger;
      e.target.textContent = `🖐 Hướng dẫn ngón: ${data.showFinger ? "BẬT" : "TẮT"}`;
      saveData();
      buildVirtualKeyboard();
    });

    document.getElementById("btn-ctrl-kbd").addEventListener("click", (e) => {
      data.showVkbd = !data.showVkbd;
      e.target.textContent = `⌨️ Bàn phím ảo: ${data.showVkbd ? "BẬT" : "TẮT"}`;
      saveData();
      buildVirtualKeyboard();
    });

    document.getElementById("btn-ctrl-sound").addEventListener("click", (e) => {
      data.soundOn = !data.soundOn;
      e.target.textContent = `🔊 Âm thanh: ${data.soundOn ? "BẬT" : "TẮT"}`;
      saveData();
    });

    document.getElementById("btn-ctrl-exit").addEventListener("click", () => {
      stopTimers();
      isRunning = false;
      switchScreen("screen-home");
    });

    document.getElementById("btn-sum-next").addEventListener("click", () => {
      const idx = LESSONS.findIndex((l) => l.id === data.lessonId);
      const next = LESSONS[(idx + 1) % LESSONS.length];
      data.lessonId = next.id;
      data.modeId = next.mode;
      saveData();
      renderPractice();
      startSession(true);
    });

    /* Xử lý IME (compositionstart / compositionupdate / compositionend) & input */
    const tInp = document.getElementById("typing-input");
    tInp.addEventListener("compositionstart", () => { isComposing = true; });
    tInp.addEventListener("compositionupdate", () => { isComposing = true; });
    tInp.addEventListener("compositionend", () => {
      isComposing = false;
      renderTargetAndStats();
    });

    tInp.addEventListener("input", () => {
      if (!isRunning && !isPaused) startSession(false);
      if (isPaused || isComposing) return;

      totalTypedChars += 1;
      const target = getLesson().text.normalize("NFC");
      const val = tInp.value.normalize("NFC");
      const lastIdx = Math.max(0, val.length - 1);
      const isCharOk = val.length > 0 && val[lastIdx] === target[lastIdx];
      if (!isCharOk && val.length > 0) totalErrorEvents += 1;
      playBeep(isCharOk);
      renderTargetAndStats();
    });

    /* Phản hồi trực quan trên bàn phím ảo khi bấm phím thật */
    window.addEventListener("keydown", (e) => {
      if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key)) return;
      if (document.getElementById("screen-practice").classList.contains("active")) {
        const target = getLesson().text.normalize("NFC");
        const val = tInp.value.normalize("NFC");
        const expected = target[val.length] || "";
        const ok = e.key === expected || e.key.toLowerCase() === expected.toLowerCase();
        flashVirtualKey(e.key === " " ? " " : e.key, ok);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadData();
    bindEvents();
    renderHome();
  });
})();