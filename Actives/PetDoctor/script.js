(() => {
  const STORAGE_KEY = "bac_si_thu_cung_pet_doctor_v1";

  const MODES = [
    { id: "clinic", name: "1. Phòng khám thú cưng", desc: "Quy trình 6 bước tiếp nhận, quan sát, hỏi chủ nuôi, xử lý và chăm sóc." },
    { id: "spa", name: "2. Spa thú cưng", desc: "Chải lông, tắm, lau khô, chọn phụ kiện và làm sạch khu nghỉ." },
    { id: "food", name: "3. Bữa ăn khỏe mạnh", desc: "Chọn thức ăn, bát nước phù hợp từng loài và phân biệt món an toàn." },
    { id: "detective", name: "4. Thám tử sức khỏe", desc: "Quan sát biểu hiện, đặt câu hỏi và quyết định chăm sóc hoặc báo người lớn / bác sĩ thú y." },
    { id: "rescue", name: "5. Trung tâm cứu trợ động vật", desc: "Chuẩn bị chỗ nghỉ, nước sạch, đồ chơi an toàn và ghép người nhận nuôi." },
    { id: "quiz", name: "6. Thử tài bác sĩ", desc: "Mini-game kiến thức & quy trình chăm sóc với 3 mức độ: Dễ, Trung bình, Nâng cao." },
    { id: "hospital", name: "7. Xây dựng bệnh viện thú cưng", desc: "Dùng xu mở khóa các khu phòng và lưu tiến trình bệnh viện." }
  ];

  const PETS = [
    { id: "corgi", name: "Chó Corgi", species: "Chó", icon: "🐕", trait: "Vui vẻ, lanh lợi", need: "Nước sạch, chải lông, chỗ nghỉ êm", task: "Chăm sóc chú chó Corgi sau giờ chạy nhảy." },
    { id: "golden", name: "Chó Golden Retriever", species: "Chó", icon: "🦮", trait: "Hiền lành, thân thiện", need: "Bát nước, vận động nhẹ, chải lông", task: "Giúp chú chó Golden thư giãn và vui vẻ." },
    { id: "white_cat", name: "Mèo trắng", species: "Mèo", icon: "🐈", trait: "Nhẹ nhàng, ưa sạch sẽ", need: "Bát ăn, nước sạch, dọn khu nghỉ", task: "Chăm sóc mèo trắng nhẹ nhàng, sạch sẽ." },
    { id: "tabby_cat", name: "Mèo mướp", species: "Mèo", icon: "🐱", trait: "Tò mò, thích chơi đùa", need: "Đồ chơi an toàn, nước sạch, nghỉ ngơi", task: "Vui chơi cùng mèo mướp và chuẩn bị chỗ nghỉ." },
    { id: "bunny", name: "Thỏ trắng", species: "Thỏ", icon: "🐇", trait: "Nhút nhát, đáng yêu", need: "Không gian yên tĩnh, nước sạch, rau/cỏ phù hợp", task: "Chăm sóc thỏ trắng nhẹ nhàng, không làm ồn." },
    { id: "hamster", name: "Hamster", species: "Hamster", icon: "🐹", trait: "Nhỏ nhắn, nhanh nhẹn", need: "Bình nước, đồ chơi gặm, chỗ nghỉ gọn", task: "Kiểm tra và chăm sóc bé Hamster nhỏ xinh." },
    { id: "parrot", name: "Vẹt", species: "Chim", icon: "🦜", trait: "Hoạt bát, thích giao tiếp", need: "Nước sạch, quan sát hoạt động, không gian thoáng", task: "Quan sát và chăm sóc chú Vẹt nhiều màu sắc." },
    { id: "turtle", name: "Rùa", species: "Rùa", icon: "🐢", trait: "Chậm rãi, hiền hòa", need: "Vệ sinh chỗ nghỉ, nước sạch, quan sát nhẹ", task: "Chăm sóc bạn Rùa chậm rãi, cẩn thận." }
  ];

  const TOOLS = [
    { id: "stethoscope", name: "Ống nghe đồ chơi", icon: "🩺", cat: "check", use: "Kiểm tra mô phỏng nhịp tim" },
    { id: "thermometer", name: "Nhiệt kế minh họa", icon: "🌡️", cat: "check", use: "Quan sát thân nhiệt mô phỏng" },
    { id: "magnifier", name: "Kính quan sát", icon: "🔍", cat: "check", use: "Quan sát lông, tai, móng" },
    { id: "brush", name: "Bàn chải lông", icon: "🪮", cat: "hygiene", use: "Chải lông nhẹ nhàng" },
    { id: "towel", name: "Khăn mềm", icon: "🧻", cat: "hygiene", use: "Lau khô & vệ sinh nhẹ" },
    { id: "shampoo", name: "Dầu tắm thú cưng", icon: "🧴", cat: "hygiene", use: "Tắm làm sạch cho thú cưng" },
    { id: "food_bowl", name: "Bát thức ăn", icon: "🥣", cat: "food", use: "Thức ăn phù hợp từng loài" },
    { id: "water_bowl", name: "Bát nước", icon: "💧", cat: "food", use: "Nước uống sạch mát" },
    { id: "water_bottle", name: "Bình nước", icon: "🍼", cat: "food", use: "Bình nước cho thú nhỏ" },
    { id: "pet_bed", name: "Giường thú cưng", icon: "🛏️", cat: "rest", use: "Chỗ nghỉ ngơi êm ái" },
    { id: "blanket", name: "Chăn êm", icon: "🧣", cat: "rest", use: "Giữ ấm nhẹ nhàng" },
    { id: "ball", name: "Bóng đồ chơi", icon: "🎾", cat: "toy", use: "Vui chơi cùng thú cưng" },
    { id: "chew_toy", name: "Đồ chơi gặm", icon: "🦴", cat: "toy", use: "Đồ chơi gặm an toàn" }
  ];

  const HOSPITAL_ROOMS = [
    { id: "reception", name: "Quầy tiếp nhận", icon: "🛎️", cost: 0 },
    { id: "exam", name: "Phòng khám", icon: "🩺", cost: 50 },
    { id: "spa", name: "Phòng spa", icon: "🛁", cost: 80 },
    { id: "dining", name: "Khu ăn uống", icon: "🥣", cost: 100 },
    { id: "rest_zone", name: "Khu nghỉ ngơi", icon: "🛏️", cost: 120 },
    { id: "play_zone", name: "Khu vui chơi", icon: "🎾", cost: 140 },
    { id: "rescue_zone", name: "Khu cứu trợ", icon: "🏡", cost: 180 }
  ];

  const CASES = [
    {
      id: "case_1",
      petId: "corgi",
      ownerStory: "Chủ nuôi kể: Corgi chạy nhảy ngoài sân nắng về nên hơi khát nước và cần chải lông gọn gàng.",
      signs: ["Khát nước", "Cần chải lông", "Cần nghỉ ngơi"],
      questions: [
        { q: "Hôm nay bé có vận động ngoài trời không?", good: true, ans: "Chủ nuôi: Có, bé chạy chơi ở sân khoảng 30 phút." },
        { q: "Bé có dấu hiệu bất thường nào khác không?", good: true, ans: "Chủ nuôi: Không, bé vẫn tỉnh táo và vui vẻ." }
      ],
      actionOptions: ["Chăm sóc cơ bản tại phòng khám", "Báo người lớn & chuyển bác sĩ thú y"],
      needVet: false,
      recommendedTools: ["water_bowl", "brush", "pet_bed"]
    },
    {
      id: "case_2",
      petId: "white_cat",
      ownerStory: "Chủ nuôi kể: Mèo trắng có biểu hiện khác thường rõ rệt và ít phản ứng hơn mọi ngày.",
      signs: ["Biểu hiện bất thường", "Ít vận động"],
      questions: [
        { q: "Tình trạng này kéo dài bao lâu rồi?", good: true, ans: "Chủ nuôi: Từ sáng nay bé đã khác lạ." },
        { q: "Có nên tự cho bé dùng thuốc ở nhà không?", good: false, ans: "Lưu ý: Không tự ý dùng thuốc; cần báo người lớn và bác sĩ thú y." }
      ],
      actionOptions: ["Báo người lớn & chuyển đến bác sĩ thú y", "Tự cho dùng thuốc"],
      needVet: true,
      recommendedTools: ["magnifier", "pet_bed"]
    },
    {
      id: "case_3",
      petId: "bunny",
      ownerStory: "Chủ nuôi kể: Thỏ trắng cần chuẩn bị nước sạch, chỗ nghỉ yên tĩnh và chăm sóc nhẹ nhàng.",
      signs: ["Khát nước", "Cần không gian yên tĩnh"],
      questions: [
        { q: "Thỏ có thích không gian ồn ào không?", good: true, ans: "Chủ nuôi: Thỏ rất thích nơi yên tĩnh, nhẹ nhàng." }
      ],
      actionOptions: ["Chăm sóc nhẹ nhàng & chuẩn bị chỗ nghỉ", "Báo người lớn & chuyển bác sĩ thú y"],
      needVet: false,
      recommendedTools: ["water_bowl", "blanket"]
    }
  ];

  function createDefaultSave() {
    return {
      modeId: "clinic",
      petId: "corgi",
      caseIdx: 0,
      stepIdx: 0,
      coins: 120,
      xp: 0,
      petsCared: 0,
      casesCompleted: 0,
      completedCaseIds: [],
      unlockedPets: ["corgi", "white_cat", "bunny", "turtle"],
      unlockedRooms: ["reception"],
      soundOn: true
    };
  }

  let save = createDefaultSave();
  let selectedToolId = "brush";
  let usedToolsInCase = [];
  let selectedSign = null;
  let chosenAction = null;
  let careScore = 0;

  function toast(msg) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  }

  function playTone(ok = true) {
    if (!save.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = ok ? 740 : 240;
      g.gain.value = 0.05;
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.09);
    } catch (_) {}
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
  }

  function getCase() {
    return CASES[save.caseIdx % CASES.length];
  }

  function getPet() {
    const c = getCase();
    return PETS.find((p) => p.id === (save.modeId === "clinic" ? c.petId : save.petId)) || PETS[0];
  }

  function switchScreen(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id)?.classList.add("active");
    const map = {
      "screen-home": "nav-home",
      "screen-care": "nav-care",
      "screen-collection": "nav-collection",
      "screen-hospital": "nav-hospital",
      "screen-guide": "nav-guide"
    };
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    if (map[id]) document.getElementById(map[id]).classList.add("active");

    if (id === "screen-home") renderHome();
    if (id === "screen-care") renderCare();
    if (id === "screen-collection") renderCollection();
    if (id === "screen-hospital") renderHospital();
  }

  function renderHome() {
    document.getElementById("modes-grid").innerHTML = MODES.map((m) => `
      <div class="mode-card ${save.modeId === m.id ? "active" : ""}" data-mid="${m.id}">
        <strong>${m.name}</strong>
        <p>${m.desc}</p>
      </div>
    `).join("");

    document.querySelectorAll(".mode-card").forEach((el) => {
      el.addEventListener("click", () => {
        save.modeId = el.dataset.mid;
        persist();
        if (save.modeId === "hospital") switchScreen("screen-hospital");
        else { switchScreen("screen-care"); resetCaseState(); renderCare(); }
      });
    });

    const lv = Math.floor(save.xp / 100) + 1;
    document.getElementById("st-pets-cared").textContent = String(save.petsCared);
    document.getElementById("st-cases-done").textContent = String(save.casesCompleted);
    document.getElementById("st-coins").textContent = `🪙 ${save.coins}`;
    document.getElementById("st-level").textContent = `Cấp ${lv}`;

    const badges = [
      { name: "Bác Sĩ Tập Sự", ok: save.casesCompleted >= 1 },
      { name: "Người Bạn Thú Cưng", ok: save.petsCared >= 3 },
      { name: "Kiến Trúc Sư Bệnh Viện", ok: save.unlockedRooms.length >= 3 }
    ];
    document.getElementById("home-badges-row").innerHTML = badges.map((b) =>
      `<span class="badge-item ${b.ok ? "earned" : ""}">${b.ok ? "🏅" : "🔒"} ${b.name}</span>`
    ).join("");
  }

  function resetCaseState() {
    save.stepIdx = 0;
    usedToolsInCase = [];
    selectedSign = null;
    chosenAction = null;
    document.getElementById("result-panel").hidden = true;
    document.getElementById("care-effect-layer").textContent = "";
    document.getElementById("pet-mood").textContent = "😊 Cần chăm sóc";
    document.getElementById("care-feedback").textContent = "Hãy thực hiện từng bước hoặc kéo thả dụng cụ vào thú cưng.";
  }

  function applyToolToPet(toolId) {
    const tool = TOOLS.find((t) => t.id === toolId);
    const pet = getPet();
    if (!tool) return;
    selectedToolId = tool.id;
    if (!usedToolsInCase.includes(tool.id)) usedToolsInCase.push(tool.id);

    const actor = document.getElementById("pet-actor");
    actor.classList.add("bounce");
    setTimeout(() => actor.classList.remove("bounce"), 260);

    document.getElementById("care-effect-layer").textContent = tool.icon;
    document.getElementById("pet-mood").textContent = `✨ Đang dùng ${tool.name}`;
    document.getElementById("care-feedback").textContent = `Bạn đã dùng "${tool.name}" cho ${pet.name} (${tool.use}).`;
    playTone(true);
    renderTools();
  }

  function renderTools() {
    const cat = document.getElementById("sel-tool-cat").value;
    const list = cat === "all" ? TOOLS : TOOLS.filter((t) => t.cat === cat);
    const grid = document.getElementById("tools-grid");
    grid.innerHTML = list.map((t) => `
      <div class="tool-card ${t.id === selectedToolId ? "active-tool" : ""}" draggable="true" data-tid="${t.id}">
        <span class="t-ico">${t.icon}</span>
        <span class="t-name">${t.name}</span>
        <span class="t-use">${t.use}</span>
      </div>
    `).join("");

    const stage = document.getElementById("pet-stage");
    stage.ondragover = (e) => e.preventDefault();
    stage.ondrop = (e) => {
      e.preventDefault();
      const tid = e.dataTransfer?.getData("text/plain") || selectedToolId;
      applyToolToPet(tid);
    };

    grid.querySelectorAll(".tool-card").forEach((card) => {
      const tid = card.dataset.tid;
      card.addEventListener("click", () => applyToolToPet(tid));
      card.addEventListener("dragstart", (e) => {
        selectedToolId = tid;
        e.dataTransfer?.setData("text/plain", tid);
      });
    });
  }

  function renderClinicStepBox() {
    const c = getCase();
    const stepBox = document.getElementById("step-interactive-box");
    const steps = ["1. Tiếp nhận", "2. Quan sát", "3. Hỏi chủ nuôi", "4. Cách xử lý", "5. Chăm sóc", "6. Hoàn thành"];

    document.getElementById("clinic-steps-bar").innerHTML = steps.map((s, idx) =>
      `<button type="button" class="step-pill ${idx === save.stepIdx ? "active" : ""}" data-st="${idx}">${s}</button>`
    ).join("");

    document.querySelectorAll(".step-pill").forEach((b) => {
      b.addEventListener("click", () => {
        save.stepIdx = Number(b.dataset.st);
        renderClinicStepBox();
      });
    });

    if (save.stepIdx === 0) {
      stepBox.innerHTML = `<p class="small-txt">${c.ownerStory}</p>`;
    } else if (save.stepIdx === 1) {
      stepBox.innerHTML = c.signs.map((sg) =>
        `<button type="button" class="opt-chip ${selectedSign === sg ? "selected" : ""}" data-sg="${sg}">👀 ${sg}</button>`
      ).join("");
      stepBox.querySelectorAll("[data-sg]").forEach((b) => {
        b.addEventListener("click", () => {
          selectedSign = b.dataset.sg;
          document.getElementById("care-feedback").textContent = `Đã ghi nhận biểu hiện: ${selectedSign}.`;
          renderClinicStepBox();
        });
      });
    } else if (save.stepIdx === 2) {
      stepBox.innerHTML = c.questions.map((item, i) =>
        `<button type="button" class="opt-chip" data-qi="${i}">❓ ${item.q}</button>`
      ).join("");
      stepBox.querySelectorAll("[data-qi]").forEach((b) => {
        b.addEventListener("click", () => {
          const item = c.questions[Number(b.dataset.qi)];
          document.getElementById("care-feedback").textContent = item.ans;
          playTone(item.good);
        });
      });
    } else if (save.stepIdx === 3) {
      stepBox.innerHTML = c.actionOptions.map((act) =>
        `<button type="button" class="opt-chip ${chosenAction === act ? "selected" : ""}" data-act="${act}">🧭 ${act}</button>`
      ).join("");
      stepBox.querySelectorAll("[data-act]").forEach((b) => {
        b.addEventListener("click", () => {
          chosenAction = b.dataset.act;
          const isVet = chosenAction.includes("bác sĩ thú y");
          document.getElementById("care-feedback").textContent = isVet
            ? "Lựa chọn an toàn: Báo người lớn và chuyển đến bác sĩ thú y kiểm tra!"
            : "Đã chọn cách chăm sóc cơ bản phù hợp.";
          renderClinicStepBox();
        });
      });
    } else {
      stepBox.innerHTML = `<p class="small-txt">Kéo thả hoặc bấm chọn dụng cụ phía dưới để chăm sóc thú cưng, sau đó bấm <strong>Hoàn thành</strong>.</p>`;
    }
  }

  function renderCare() {
    const modeObj = MODES.find((m) => m.id === save.modeId) || MODES[0];
    const pet = getPet();
    const c = getCase();

    document.getElementById("care-mode-label").textContent = modeObj.name;
    document.getElementById("mission-heading").textContent = pet.task;
    document.getElementById("mission-desc").textContent = `Tính cách: ${pet.trait} • Nhu cầu: ${pet.need}`;
    document.getElementById("pet-info-chip").textContent = `${pet.name} (${pet.species})`;
    document.getElementById("pet-emoji").textContent = pet.icon;

    document.getElementById("clinic-steps-bar").hidden = save.modeId !== "clinic";
    if (save.modeId === "clinic") {
      renderClinicStepBox();
    } else if (save.modeId === "food") {
      document.getElementById("step-interactive-box").innerHTML = `
        <button type="button" class="opt-chip" data-fq="1">Vì sao cần chuẩn bị nước sạch?</button>
        <button type="button" class="opt-chip" data-fq="2">Có nên cho thú cưng ăn mọi thức ăn của người không?</button>
      `;
      document.querySelectorAll("[data-fq]").forEach((b) => {
        b.addEventListener("click", () => {
          document.getElementById("care-feedback").textContent = b.dataset.fq === "1"
            ? "Nước sạch giúp thú cưng giải khát và duy trì sức khỏe mỗi ngày."
            : "Không nên! Mỗi loài có chế độ ăn riêng, một số món của người không an toàn cho thú cưng.";
        });
      });
    } else {
      document.getElementById("step-interactive-box").innerHTML = `<p class="small-txt">${c.ownerStory}</p>`;
    }

    renderTools();
  }

  function completeCurrentMission() {
    const pet = getPet();
    const c = getCase();

    let pts = 60;
    if (selectedSign) pts += 15;
    if (usedToolsInCase.length >= 1) pts += 15;
    if (chosenAction || save.modeId !== "clinic") pts += 10;
    careScore = Math.min(100, pts);

    const stars = careScore >= 85 ? 3 : careScore >= 70 ? 2 : 1;
    const rewardKey = `${save.modeId}_${c.id}_${pet.id}`;
    let coinGain = 0;
    let xpGain = 0;

    if (!save.completedCaseIds.includes(rewardKey)) {
      save.completedCaseIds.push(rewardKey);
      coinGain = stars * 20;
      xpGain = stars * 25;
      save.coins += coinGain;
      save.xp += xpGain;
      save.casesCompleted += 1;
      save.petsCared += 1;

      const nextLockedPet = PETS.find((p) => !save.unlockedPets.includes(p.id));
      if (nextLockedPet) {
        save.unlockedPets.push(nextLockedPet.id);
        toast(`🐾 Mở khóa thú cưng mới: ${nextLockedPet.name}!`);
      }
      persist();
    } else {
      toast("Ca này đã nhận thưởng trước đó — vẫn có thể luyện tập thêm!");
    }

    document.getElementById("pet-mood").textContent = "🥰 Khỏe mạnh & vui vẻ!";
    const resPanel = document.getElementById("result-panel");
    resPanel.hidden = false;
    document.getElementById("res-pet-happy").textContent = `${pet.icon} 🎉`;
    document.getElementById("res-praise").textContent = "Chúc mừng! Bạn đã trở thành một người bạn tuyệt vời của động vật!";
    document.getElementById("res-meta").innerHTML = `
      <li>Thú cưng: <strong>${pet.name}</strong></li>
      <li>Điểm số: <strong>${careScore}/100</strong></li>
      <li>Xếp hạng: <strong>${"⭐".repeat(stars)}</strong></li>
      <li>Thưởng lần này: <strong>+${coinGain} xu • +${xpGain} XP</strong></li>
    `;
    playTone(true);
  }

  function renderCollection() {
    document.getElementById("pets-collection-grid").innerHTML = PETS.map((p) => {
      const ok = save.unlockedPets.includes(p.id);
      return `
        <div class="pet-card ${ok ? "unlocked" : ""}">
          <span class="p-big">${p.icon}</span>
          <h4>${p.name} (${p.species}) ${ok ? "✅" : "🔒"}</h4>
          <p class="small-txt">Tính cách: ${p.trait}</p>
          <p class="small-txt">Nhu cầu: ${p.need}</p>
          <button type="button" class="btn-pri" style="margin-top:8px;" data-pick-pet="${p.id}" ${ok ? "" : "disabled"}>
            ${ok ? "Chăm sóc bạn này" : "Hoàn thành ca để mở"}
          </button>
        </div>
      `;
    }).join("");

    document.querySelectorAll("[data-pick-pet]:not([disabled])").forEach((b) => {
      b.addEventListener("click", () => {
        save.petId = b.dataset.pickPet;
        persist();
        switchScreen("screen-care");
        resetCaseState();
        renderCare();
      });
    });
  }

  function renderHospital() {
    document.getElementById("hosp-coins-line").textContent = `Xu hiện có: 🪙 ${save.coins}`;
    document.getElementById("hospital-rooms-grid").innerHTML = HOSPITAL_ROOMS.map((r) => {
      const ok = save.unlockedRooms.includes(r.id);
      return `
        <div class="room-card ${ok ? "unlocked" : ""}">
          <span class="r-big">${r.icon}</span>
          <h4>${r.name}</h4>
          <p class="small-txt">${ok ? "Đã mở khóa trong bệnh viện" : `Chi phí: 🪙 ${r.cost} xu`}</p>
          ${ok ? "" : `<button type="button" class="btn-pri" style="margin-top:8px;" data-buy-room="${r.id}" data-cost="${r.cost}">Mở khóa</button>`}
        </div>
      `;
    }).join("");

    document.querySelectorAll("[data-buy-room]").forEach((b) => {
      b.addEventListener("click", () => {
        const rid = b.dataset.buyRoom;
        const cost = Number(b.dataset.cost) || 0;
        if (save.coins < cost) {
          toast("Chưa đủ xu! Hãy hoàn thành thêm ca chăm sóc nhé.");
          return;
        }
        save.coins -= cost;
        save.unlockedRooms.push(rid);
        save.xp += 30;
        persist();
        renderHospital();
        toast("🏥 Đã mở khóa khu phòng mới!");
      });
    });
  }

  function bindEvents() {
    document.getElementById("brand-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-home").addEventListener("click", () => switchScreen("screen-home"));
    document.getElementById("nav-care").addEventListener("click", () => { switchScreen("screen-care"); renderCare(); });
    document.getElementById("nav-collection").addEventListener("click", () => switchScreen("screen-collection"));
    document.getElementById("nav-hospital").addEventListener("click", () => switchScreen("screen-hospital"));
    document.getElementById("nav-guide").addEventListener("click", () => switchScreen("screen-guide"));

    const goCare = () => { switchScreen("screen-care"); resetCaseState(); renderCare(); };
    document.getElementById("btn-start").addEventListener("click", goCare);
    document.getElementById("btn-guide-start").addEventListener("click", goCare);
    document.getElementById("btn-home-pets").addEventListener("click", () => switchScreen("screen-collection"));
    document.getElementById("btn-home-hosp").addEventListener("click", () => switchScreen("screen-hospital"));
    document.getElementById("btn-home-guide").addEventListener("click", () => switchScreen("screen-guide"));
    document.getElementById("btn-pick-mode").addEventListener("click", () => {
      document.getElementById("home-modes-section").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("btn-sound").addEventListener("click", (e) => {
      save.soundOn = !save.soundOn;
      e.target.textContent = `🔊 Âm thanh: ${save.soundOn ? "BẬT" : "TẮT"}`;
      persist();
    });

    document.getElementById("btn-reset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      save = createDefaultSave();
      resetCaseState();
      renderHome();
      switchScreen("screen-home");
      toast("Đã đặt lại toàn bộ dữ liệu");
    });

    document.getElementById("sel-tool-cat").addEventListener("change", renderTools);

    document.getElementById("btn-hint").addEventListener("click", () => {
      const pet = getPet();
      document.getElementById("care-feedback").textContent = `💡 Gợi ý: ${pet.need} — hãy kéo thả dụng cụ phù hợp lên ${pet.name}.`;
    });

    document.getElementById("btn-complete-mission").addEventListener("click", completeCurrentMission);

    document.getElementById("btn-next-case").addEventListener("click", () => {
      save.caseIdx = (save.caseIdx + 1) % CASES.length;
      persist();
      resetCaseState();
      renderCare();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    restore();
    bindEvents();
    renderHome();
  });
})();