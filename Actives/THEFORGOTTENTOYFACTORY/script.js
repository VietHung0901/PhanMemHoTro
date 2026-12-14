(() => {
  const SAVE_KEY = "forgotten_toy_factory_v1";

  /* 6 KHU VỰC (Khu vực 1 hoàn thiện đầy đủ + 5 khu vực mở rộng xuyên suốt) */
  const ZONES = [
    {
      id: 1,
      name: "Khu vực 1: Sảnh tiếp đón",
      mainQuest: "Tìm thẻ nhân viên, chìa khóa điều khiển, nối dây nguồn & mở cửa xưởng",
      subQuests: [
        "Thu thập Thẻ nhân viên và Chìa khóa phòng điều khiển",
        "Đọc 2 trang nhật ký tại Sảnh tiếp đón",
        "Khôi phục nguồn điện bằng câu đố nối dây & mật khẩu"
      ],
      hiddenItemId: "badge_symbol",
      puzzleType: "wire_and_code",
      puzzleTitle: "Câu đố Sảnh tiếp đón: Nối dây điện & Mật khẩu",
      puzzleGuide: "Nối đúng cặp dây màu trùng nhau và nhập mật khẩu 3 chữ số từ gợi ý nhật ký (gợi ý: 198).",
      props: [
        { id: "p1_badge", x: 24, y: 42, ico: "🪪", label: "Thẻ nhân viên", kind: "item", itemId: "staff_card", questIdx: 0 },
        { id: "p1_key", x: 74, y: 38, ico: "🗝️", label: "Chìa khóa điều khiển", kind: "item", itemId: "ctrl_key", questIdx: 0 },
        { id: "p1_hidden", x: 52, y: 74, ico: "🔍", label: "Ký hiệu bị che", kind: "item", itemId: "badge_symbol", questIdx: 0 },
        { id: "p1_note1", x: 34, y: 66, ico: "📜", label: "Nhật ký #1", kind: "diary", diaryId: "d1", questIdx: 1 },
        { id: "p1_note2", x: 66, y: 62, ico: "📜", label: "Nhật ký #2", kind: "diary", diaryId: "d2", questIdx: 1 },
        { id: "p1_panel", x: 84, y: 68, ico: "⚡", label: "Bảng điện & Cửa xưởng", kind: "puzzle", questIdx: 2 }
      ]
    },
    {
      id: 2,
      name: "Khu vực 2: Xưởng sản xuất",
      mainQuest: "Khôi phục băng chuyền & lắp ráp Xe đua",
      subQuests: ["Tìm bánh răng & động cơ nhỏ", "Đọc nhật ký Xưởng sản xuất", "Sắp xếp bánh răng truyền động"],
      hiddenItemId: "gear_part",
      puzzleType: "gear_order",
      puzzleTitle: "Câu đố Xưởng sản xuất: Sắp xếp bánh răng",
      puzzleGuide: "Nhấn chọn các bánh răng theo thứ tự từ nhỏ đến lớn (1 -> 2 -> 3) để khởi động băng chuyền.",
      props: [
        { id: "p2_gear", x: 28, y: 46, ico: "⚙️", label: "Bánh răng thất lạc", kind: "item", itemId: "gear_part", questIdx: 0 },
        { id: "p2_note3", x: 54, y: 40, ico: "📜", label: "Nhật ký #3", kind: "diary", diaryId: "d3", questIdx: 1 },
        { id: "p2_note4", x: 72, y: 66, ico: "📜", label: "Nhật ký #4", kind: "diary", diaryId: "d4", questIdx: 1 },
        { id: "p2_line", x: 82, y: 48, ico: "🏭", label: "Băng chuyền lắp ráp", kind: "puzzle", questIdx: 2 }
      ]
    },
    {
      id: 3,
      name: "Khu vực 3: Phòng tô màu",
      mainQuest: "Khôi phục máy tô màu & tô lại Búp bê",
      subQuests: ["Tìm hộp màu tươi sáng", "Đọc nhật ký Phòng tô màu", "Phối màu theo mẫu Vàng - Xanh - Hồng"],
      hiddenItemId: "paint_kit",
      puzzleType: "color_match",
      puzzleTitle: "Câu đố Phòng tô màu: Phối màu theo mẫu",
      puzzleGuide: "Chọn đúng 3 màu theo thứ tự mẫu: Vàng -> Xanh -> Hồng.",
      props: [
        { id: "p3_paint", x: 26, y: 48, ico: "🎨", label: "Hộp màu bị giấu", kind: "item", itemId: "paint_kit", questIdx: 0 },
        { id: "p3_n5", x: 50, y: 42, ico: "📜", label: "Nhật ký #5", kind: "diary", diaryId: "d5", questIdx: 1 },
        { id: "p3_n6", x: 68, y: 68, ico: "📜", label: "Nhật ký #6", kind: "diary", diaryId: "d6", questIdx: 1 },
        { id: "p3_puz", x: 82, y: 46, ico: "🖌️", label: "Máy tô màu", kind: "puzzle", questIdx: 2 }
      ]
    },
    {
      id: 4,
      name: "Khu vực 4: Phòng máy cơ khí",
      mainQuest: "Sửa hệ thống cơ khí & phục hồi Robot đồ chơi",
      subQuests: ["Tìm cầu chì dự phòng", "Đọc nhật ký Phòng máy", "Kích hoạt công tắc 1 -> 2 -> 3"],
      hiddenItemId: "fuse_core",
      puzzleType: "gear_order",
      puzzleTitle: "Câu đố Phòng máy: Kích hoạt công tắc",
      puzzleGuide: "Nhấn các công tắc theo đúng thứ tự 1 -> 2 -> 3 để máy lắp ráp hoạt động.",
      props: [
        { id: "p4_fuse", x: 25, y: 50, ico: "🔋", label: "Cầu chì dự phòng", kind: "item", itemId: "fuse_core", questIdx: 0 },
        { id: "p4_n7", x: 48, y: 38, ico: "📜", label: "Nhật ký #7", kind: "diary", diaryId: "d7", questIdx: 1 },
        { id: "p4_n8", x: 66, y: 68, ico: "📜", label: "Nhật ký #8", kind: "diary", diaryId: "d8", questIdx: 1 },
        { id: "p4_puz", x: 84, y: 50, ico: "🔧", label: "Máy cơ khí", kind: "puzzle", questIdx: 2 }
      ]
    },
    {
      id: 5,
      name: "Khu vực 5: Kho đồ chơi thất lạc",
      mainQuest: "Tìm đồ chơi bị bỏ quên & ghép bộ phận",
      subQuests: ["Tìm mảnh ghép Gấu bông", "Đọc nhật ký Kho đồ chơi", "Ghép cặp đôi đồ chơi giống nhau"],
      hiddenItemId: "bear_piece",
      puzzleType: "pair_match",
      puzzleTitle: "Câu đố Kho đồ chơi: Ghép cặp giống nhau",
      puzzleGuide: "Chọn hai ô có cùng biểu tượng đồ chơi để phục hồi kho đồ chơi.",
      props: [
        { id: "p5_bear", x: 26, y: 44, ico: "🧸", label: "Mảnh Gấu bông", kind: "item", itemId: "bear_piece", questIdx: 0 },
        { id: "p5_n9", x: 50, y: 44, ico: "📜", label: "Nhật ký #9", kind: "diary", diaryId: "d9", questIdx: 1 },
        { id: "p5_n10", x: 70, y: 66, ico: "📜", label: "Nhật ký #10", kind: "diary", diaryId: "d10", questIdx: 1 },
        { id: "p5_puz", x: 83, y: 46, ico: "🧩", label: "Kệ ghép đồ chơi", kind: "puzzle", questIdx: 2 }
      ]
    },
    {
      id: 6,
      name: "Khu vực 6: Văn phòng giám đốc",
      mainQuest: "Giải mã két tài liệu & khám phá bí mật nhà máy",
      subQuests: ["Tìm chìa khóa két sắt", "Đọc 2 trang nhật ký cuối", "Nhập mật mã kết thúc 724"],
      hiddenItemId: "vault_key",
      puzzleType: "final_code",
      puzzleTitle: "Câu đố Văn phòng giám đốc: Mật mã két hồ sơ",
      puzzleGuide: "Nhập mật mã 3 chữ số (724) để mở két và hoàn tất câu chuyện nhà máy.",
      props: [
        { id: "p6_key", x: 27, y: 48, ico: "🔑", label: "Chìa khóa két", kind: "item", itemId: "vault_key", questIdx: 0 },
        { id: "p6_n11", x: 52, y: 40, ico: "📜", label: "Nhật ký #11", kind: "diary", diaryId: "d11", questIdx: 1 },
        { id: "p6_n12", x: 70, y: 66, ico: "📜", label: "Nhật ký #12", kind: "diary", diaryId: "d12", questIdx: 1 },
        { id: "p6_puz", x: 84, y: 48, ico: "🗄️", label: "Két tài liệu giám đốc", kind: "puzzle", questIdx: 2 }
      ]
    }
  ];

  /* 12 TRANG NHẬT KÝ (2 trang mỗi khu vực, có thứ tự & manh mối) */
  const DIARIES = [
    { id: "d1", order: 1, zoneId: 1, title: "Trang 1 (12/05) – Sảnh tiếp đón", text: "Khách tham quan nhí rất thích sảnh chính. Mã số cửa xưởng ghi vội trên sổ là 198." },
    { id: "d2", order: 2, zoneId: 1, title: "Trang 2 (19/06) – Nguồn điện chính", text: "Cầu dao sảnh phụ thuộc dây điện cùng màu; nối đúng sẽ bật sáng đèn xưởng." },
    { id: "d3", order: 3, zoneId: 2, title: "Trang 3 (04/08) – Xưởng sản xuất", text: "Băng chuyền chạy êm nhất khi lắp bánh răng theo thứ tự 1, 2, 3." },
    { id: "d4", order: 4, zoneId: 2, title: "Trang 4 (22/09) – Chiếc xe đua đỏ", text: "Mỗi chiếc xe đồ chơi đều được kiểm tra kỹ trước khi sang phòng tô màu." },
    { id: "d5", order: 5, zoneId: 3, title: "Trang 5 (10/10) – Phòng tô màu", text: "Bộ màu yêu thích của các bạn nhỏ luôn là Vàng, Xanh rồi tới Hồng." },
    { id: "d6", order: 6, zoneId: 3, title: "Trang 6 (28/10) – Búp bê rực rỡ", text: "Màu sắc tươi sáng giúp đồ chơi kể lại niềm vui tuổi thơ." },
    { id: "d7", order: 7, zoneId: 4, title: "Trang 7 (03/11) – Phòng máy cơ khí", text: "Máy lắp ráp cần bật công tắc đúng nhịp để giữ an toàn." },
    { id: "d8", order: 8, zoneId: 4, title: "Trang 8 (15/11) – Robot thân thiện", text: "Robot đồ chơi được chế tạo để giúp dọn dẹp kệ trưng bày." },
    { id: "d9", order: 9, zoneId: 5, title: "Trang 9 (29/11) – Kho đồ chơi thất lạc", text: "Nhiều món đồ chơi được cất tạm trong kho chờ sửa chữa." },
    { id: "d10", order: 10, zoneId: 5, title: "Trang 10 (08/12) – Gấu bông & bạn nhỏ", text: "Gấu bông luôn chờ được ôm ấp thêm nhiều mùa lễ hội." },
    { id: "d11", order: 11, zoneId: 6, title: "Trang 11 (18/12) – Lý do tạm ngưng", text: "Nhà máy tạm dừng để nâng cấp hệ thống an toàn và bảo tồn đồ chơi cổ." },
    { id: "d12", order: 12, zoneId: 6, title: "Trang 12 (24/12) – Mật mã két 724", text: "Mã 724 mở két lưu trữ bản thiết kế để nhà máy sẵn sàng mở cửa đón các em nhỏ trở lại!" }
  ];

  /* 10 MÓN ĐỒ CHƠI */
  const TOYS = [
    { id: "bear", name: "Gấu bông", ico: "🧸", desc: "Chú gấu bông mềm mại mặc áo len nhỏ.", status: "Bụi bám nhẹ", missing: "Nơ cổ & nút áo", zoneId: 1 },
    { id: "robot", name: "Robot đồ chơi", ico: "🤖", desc: "Robot xanh biết nháy đèn thân thiện.", status: "Hết pin", missing: "Cầu chì & anten", zoneId: 1 },
    { id: "doll", name: "Búp bê", ico: "🪆", desc: "Búp bê váy hoa đáng yêu.", status: "Phai màu nhẹ", missing: "Lớp sơn váy", zoneId: 2 },
    { id: "car", name: "Xe đua", ico: "🏎️", desc: "Xe đua mui trần màu đỏ rực.", status: "Kẹt bánh", missing: "Bánh răng truyền động", zoneId: 2 },
    { id: "train", name: "Tàu hỏa", ico: "🚂", desc: "Đoàn tàu chở quà xinh xắn.", status: "Thiếu toa", missing: "Khớp nối toa", zoneId: 3 },
    { id: "dino", name: "Khủng long", ico: "🦖", desc: "Khủng long xanh hiền lành.", status: "Thiếu gai lưng", missing: "Mảnh ghép lưng", zoneId: 3 },
    { id: "bunny", name: "Thỏ bông", ico: "🐰", desc: "Thỏ bông tai dài trắng muốt.", status: "Bụi nhẹ", missing: "Ruy băng tai", zoneId: 4 },
    { id: "plane", name: "Máy bay", ico: "✈️", desc: "Máy bay cánh quạt du hành.", status: "Lỏng cánh", missing: "Chốt cánh quạt", zoneId: 4 },
    { id: "clown", name: "Chú hề đồ chơi", ico: "🤡", desc: "Chú hề lò xo vui nhộn.", status: "Lò xo lỏng", missing: "Vòng lò xo", zoneId: 5 },
    { id: "musicbox", name: "Hộp nhạc", ico: "🎼", desc: "Hộp nhạc phát giai điệu êm dịu.", status: "Cần lên dây cót", missing: "Mật mã két hồ sơ", zoneId: 6 }
  ];

  const ITEMS_META = {
    staff_card: { name: "Thẻ nhân viên", ico: "🪪", desc: "Thẻ ra vào khu vực kỹ thuật của nhà máy." },
    ctrl_key: { name: "Chìa khóa điều khiển", ico: "🗝️", desc: "Mở tủ công tắc điều khiển sảnh chính." },
    badge_symbol: { name: "Ký hiệu bị che", ico: "🔍", desc: "Biểu tượng cổ xưa giúp nhận diện mật khẩu." },
    gear_part: { name: "Bánh răng thất lạc", ico: "⚙️", desc: "Dùng để phục hồi bộ truyền động." },
    paint_kit: { name: "Hộp màu", ico: "🎨", desc: "Hộp màu rực rỡ cho phòng tô màu." },
    fuse_core: { name: "Cầu chì dự phòng", ico: "🔋", desc: "Cấp nguồn cho máy cơ khí." },
    bear_piece: { name: "Mảnh Gấu bông", ico: "🧸", desc: "Mảnh phụ kiện giúp phục hồi Gấu bông." },
    vault_key: { name: "Chìa khóa két", ico: "🔑", desc: "Chìa khóa phụ của tủ hồ sơ giám đốc." }
  };

  /* Lưu trữ tiến trình LocalStorage */
  const SaveSystem = {
    state: {
      currentZone: 1,
      unlockedZones: [1],
      completedQuests: [], // "1-0", "1-1"...
      completedZones: [],
      inventory: [],
      diaries: [],
      restoredToys: [],
      stars: 0,
      sfx: true,
      bgm: true
    },
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (raw) {
          this.state = {
            ...this.state,
            ...raw,
            unlockedZones: Array.isArray(raw.unlockedZones) && raw.unlockedZones.length ? raw.unlockedZones : [1],
            completedQuests: Array.isArray(raw.completedQuests) ? raw.completedQuests : [],
            completedZones: Array.isArray(raw.completedZones) ? raw.completedZones : [],
            inventory: Array.isArray(raw.inventory) ? raw.inventory : [],
            diaries: Array.isArray(raw.diaries) ? raw.diaries : [],
            restoredToys: Array.isArray(raw.restoredToys) ? raw.restoredToys : []
          };
        }
      } catch (_) {}
      this.syncHome();
      this.syncSettingsButtons();
    },
    save() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
      } catch (_) {}
      this.syncHome();
    },
    wipe() {
      this.state = {
        currentZone: 1,
        unlockedZones: [1],
        completedQuests: [],
        completedZones: [],
        inventory: [],
        diaries: [],
        restoredToys: [],
        stars: 0,
        sfx: this.state.sfx,
        bgm: this.state.bgm
      };
      this.save();
    },
    syncHome() {
      document.getElementById("hs-stars").textContent = String(this.state.stars);
      document.getElementById("hs-zones").textContent = `${this.state.unlockedZones.length}/6`;
      document.getElementById("hs-toys").textContent = `${this.state.restoredToys.length}/10`;
      document.getElementById("hs-notes").textContent = `${this.state.diaries.length}/12`;
    },
    syncSettingsButtons() {
      document.getElementById("btn-sfx").textContent = this.state.sfx ? "🔊 BẬT" : "🔇 TẮT";
      document.getElementById("btn-bgm").textContent = this.state.bgm ? "🎵 BẬT" : "🔇 TẮT";
    }
  };

  /* Âm thanh Web Audio API */
  const SoundFX = {
    ctx: null,
    bgmInterval: null,
    noteIdx: 0,
    ensure() {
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
      if (!SaveSystem.state.sfx) return;
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const map = {
          pickup:  { f: 680, d: 0.12, t: "sine" },
          machine: { f: 310, d: 0.22, t: "triangle" },
          puzzle:  { f: 880, d: 0.25, t: "sine" },
          wrong:   { f: 180, d: 0.16, t: "sawtooth" },
          unlock:  { f: 990, d: 0.30, t: "sine" }
        };
        const cfg = map[kind] || map.pickup;
        osc.type = cfg.t;
        osc.frequency.setValueAtTime(cfg.f, now);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + cfg.d);
      } catch (_) {}
    },
    startBgm() {
      this.stopBgm();
      if (!SaveSystem.state.bgm) return;
      const scale = [330, 392, 440, 523, 440, 392];
      this.bgmInterval = setInterval(() => {
        if (!SaveSystem.state.bgm) return;
        const ctx = this.ensure();
        if (!ctx) return;
        try {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(scale[this.noteIdx % scale.length], now);
          gain.gain.setValueAtTime(0.012, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.23);
          this.noteIdx += 1;
        } catch (_) {}
      }, 420);
    },
    stopBgm() {
      if (this.bgmInterval) {
        clearInterval(this.bgmInterval);
        this.bgmInterval = null;
      }
    }
  };

  /* Trạng thái khám phá & di chuyển nhân vật */
  const explorer = { x: 14, y: 68 };
  const keysHeld = new Set();
  let moveLoopId = null;
  let lastFrameTime = 0;
  let paused = false;

  function setBanner(msg) {
    document.getElementById("room-banner-msg").textContent = msg;
  }

  function syncHud() {
    const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];
    document.getElementById("hud-zone-title").textContent = z.name;
    document.getElementById("hud-main-quest").textContent = `Nhiệm vụ chính: ${z.mainQuest}`;
    document.getElementById("bag-count").textContent = String(SaveSystem.state.inventory.length);
    document.getElementById("hud-stars").textContent = String(SaveSystem.state.stars);
    document.getElementById("hud-toys").textContent = `${SaveSystem.state.restoredToys.length}/10`;
    document.getElementById("hud-notes").textContent = `${SaveSystem.state.diaries.length}/12`;
  }

  function unlockToyForZone(zoneId) {
    TOYS.filter((t) => t.zoneId === zoneId).forEach((t) => {
      if (!SaveSystem.state.restoredToys.includes(t.id)) {
        SaveSystem.state.restoredToys.push(t.id);
      }
    });
  }

  function completeZone(zoneId) {
    const z = ZONES.find((item) => item.id === zoneId);
    if (!z) return;

    if (!SaveSystem.state.completedZones.includes(zoneId)) {
      SaveSystem.state.completedZones.push(zoneId);
      SaveSystem.state.stars += 3;
      unlockToyForZone(zoneId);
      if (zoneId < 6 && !SaveSystem.state.unlockedZones.includes(zoneId + 1)) {
        SaveSystem.state.unlockedZones.push(zoneId + 1);
      }
      SaveSystem.save();
    }

    SoundFX.play("unlock");
    document.getElementById("zc-title").textContent = `🎉 HOÀN THÀNH ${z.name.toUpperCase()}!`;
    document.getElementById("zc-stars").textContent = "⭐⭐⭐";
    document.getElementById("zc-summary").innerHTML =
      `Nhiệm vụ chính: <strong>${z.mainQuest}</strong><br/>` +
      `Tổng số sao: <strong>${SaveSystem.state.stars}</strong> • Đồ chơi đã phục hồi: <strong>${SaveSystem.state.restoredToys.length}/10</strong>`;
    document.getElementById("btn-zc-next").hidden = zoneId >= 6;
    document.getElementById("modal-zone-complete").hidden = false;
  }

  /* Hệ thống câu đố tương tác */
  const PuzzleEngine = {
    activeProp: null,
    selectedWires: [],
    wirePairs: { red: null, blue: null },
    sequencePick: [],
    matchedPairs: [],
    firstPairPick: null,

    open(prop) {
      this.activeProp = prop;
      this.selectedWires = [];
      this.wirePairs = { red: null, blue: null };
      this.sequencePick = [];
      this.matchedPairs = [];
      this.firstPairPick = null;

      const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];
      document.getElementById("puz-title").textContent = z.puzzleTitle;
      document.getElementById("puz-guide").textContent = z.puzzleGuide;
      document.getElementById("puz-feedback").textContent = "";
      document.getElementById("btn-puz-submit").hidden = false;

      this.renderBody(z.puzzleType);
      document.getElementById("modal-puzzle").hidden = false;
    },

    renderBody(type) {
      const box = document.getElementById("puz-body");
      if (type === "wire_and_code") {
        box.innerHTML = `
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:12px;">
            <button type="button" class="tool-btn" data-wire="red_a">🔴 Dây Đỏ (Trái)</button>
            <button type="button" class="tool-btn" data-wire="blue_a">🔵 Dây Xanh (Trái)</button>
            <button type="button" class="tool-btn" data-wire="blue_b">🔵 Dây Xanh (Phải)</button>
            <button type="button" class="tool-btn" data-wire="red_b">🔴 Dây Đỏ (Phải)</button>
          </div>
          <div style="text-align:center;">
            <label for="puz-code-input" style="font-weight:700;">Mật khẩu 3 số:</label>
            <input id="puz-code-input" type="text" maxlength="3" placeholder="VD: 198" style="padding:7px 10px;border-radius:10px;border:2px solid #cbd5e1;width:110px;text-align:center;font-weight:700;" />
          </div>
        `;
        let lastLeft = null;
        box.querySelectorAll("[data-wire]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const w = btn.dataset.wire;
            if (w.endsWith("_a")) {
              lastLeft = w.split("_")[0];
              btn.style.outline = "2px solid #0f172a";
              document.getElementById("puz-feedback").textContent = `Đã chọn đầu dây ${lastLeft === "red" ? "Đỏ" : "Xanh"} bên trái.`;
            } else if (lastLeft) {
              this.wirePairs[lastLeft] = w.split("_")[0];
              btn.style.background = "#dcfce7";
              document.getElementById("puz-feedback").textContent = "Đã kết nối dây! Hãy nhập mật khẩu rồi bấm Xác nhận.";
            }
          });
        });
        return;
      }

      if (type === "gear_order" || type === "color_match") {
        const isColor = type === "color_match";
        const choices = isColor
          ? [
              { id: "Vàng", label: "🟡 Vàng" },
              { id: "Xanh", label: "🔵 Xanh" },
              { id: "Hồng", label: "🩷 Hồng" }
            ]
          : [
              { id: "1", label: "⚙️ Số 1" },
              { id: "2", label: "⚙️ Số 2" },
              { id: "3", label: "⚙️ Số 3" }
            ];
        box.innerHTML = `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">${
          choices.map((c) => `<button type="button" class="tool-btn seq-opt" data-val="${c.id}">${c.label}</button>`).join("")
        }</div>`;
        box.querySelectorAll(".seq-opt").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.sequencePick.push(btn.dataset.val);
            btn.style.background = "#fef08a";
            document.getElementById("puz-feedback").textContent = `Đã chọn: ${this.sequencePick.join(" -> ")}`;
          });
        });
        return;
      }

      if (type === "pair_match") {
        const deck = ["🧸", "🤖", "🧸", "🤖"];
        box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;max-width:240px;margin:0 auto;">${
          deck.map((ico, i) => `<button type="button" class="tool-btn pair-card" data-idx="${i}" data-ico="${ico}" style="font-size:1.3rem;">❓</button>`).join("")
        }</div>`;
        document.getElementById("btn-puz-submit").hidden = true;
        box.querySelectorAll(".pair-card").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (btn.dataset.done === "1") return;
            btn.textContent = btn.dataset.ico;
            if (!this.firstPairPick) {
              this.firstPairPick = btn;
            } else if (this.firstPairPick !== btn) {
              if (this.firstPairPick.dataset.ico === btn.dataset.ico) {
                this.firstPairPick.dataset.done = "1";
                btn.dataset.done = "1";
                this.matchedPairs.push(btn.dataset.ico);
                this.firstPairPick = null;
                if (this.matchedPairs.length >= 2) {
                  this.onSolved();
                }
              } else {
                const prev = this.firstPairPick;
                this.firstPairPick = null;
                setTimeout(() => {
                  prev.textContent = "❓";
                  btn.textContent = "❓";
                }, 400);
              }
            }
          });
        });
        return;
      }

      /* final_code */
      box.innerHTML = `
        <div style="text-align:center;">
          <label for="puz-final-code" style="font-weight:700;display:block;margin-bottom:6px;">Nhập mật mã két (724):</label>
          <input id="puz-final-code" type="text" maxlength="3" placeholder="724" style="padding:8px 12px;border-radius:10px;border:2px solid #cbd5e1;width:120px;text-align:center;font-weight:700;" />
        </div>
      `;
    },

    submit() {
      const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];
      const fb = document.getElementById("puz-feedback");

      if (z.puzzleType === "wire_and_code") {
        const code = (document.getElementById("puz-code-input")?.value || "").trim();
        if (this.wirePairs.red === "red" && this.wirePairs.blue === "blue" && code === "198") {
          this.onSolved();
        } else {
          SoundFX.play("wrong");
          fb.style.color = "#e11d48";
          fb.textContent = "Chưa đúng! Hãy nối đúng Đỏ-Đỏ, Xanh-Xanh và nhập mật khẩu 198.";
        }
        return;
      }

      if (z.puzzleType === "gear_order") {
        if (this.sequencePick.join(",") === "1,2,3") this.onSolved();
        else {
          SoundFX.play("wrong");
          fb.style.color = "#e11d48";
          fb.textContent = "Sai thứ tự rồi! Bấm Thử lại và chọn 1 -> 2 -> 3.";
        }
        return;
      }

      if (z.puzzleType === "color_match") {
        if (this.sequencePick.join(",") === "Vàng,Xanh,Hồng") this.onSolved();
        else {
          SoundFX.play("wrong");
          fb.style.color = "#e11d48";
          fb.textContent = "Chưa khớp màu mẫu! Thử lại theo thứ tự Vàng -> Xanh -> Hồng.";
        }
        return;
      }

      if (z.puzzleType === "final_code") {
        const code = (document.getElementById("puz-final-code")?.value || "").trim();
        if (code === "724") this.onSolved();
        else {
          SoundFX.play("wrong");
          fb.style.color = "#e11d48";
          fb.textContent = "Mật mã chưa đúng! Gợi ý nằm ở Trang nhật ký #12 (724).";
        }
      }
    },

    onSolved() {
      SoundFX.play("puzzle");
      const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];
      if (this.activeProp && typeof this.activeProp.questIdx === "number") {
        const qKey = `${z.id}-${this.activeProp.questIdx}`;
        if (!SaveSystem.state.completedQuests.includes(qKey)) {
          SaveSystem.state.completedQuests.push(qKey);
          SaveSystem.state.stars += 1;
        }
      }
      SaveSystem.save();
      document.getElementById("modal-puzzle").hidden = true;
      renderRoom();
      completeZone(z.id);
    }
  };

  function handlePropClick(prop) {
    SoundFX.ensure();
    if (paused) return;

    const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];

    if (prop.kind === "item") {
      if (SaveSystem.state.inventory.includes(prop.itemId)) {
        setBanner(`Bạn đã thu thập "${ITEMS_META[prop.itemId]?.name}" rồi.`);
        return;
      }
      SaveSystem.state.inventory.push(prop.itemId);
      const qKey = `${z.id}-${prop.questIdx}`;
      if (!SaveSystem.state.completedQuests.includes(qKey)) {
        SaveSystem.state.completedQuests.push(qKey);
        SaveSystem.state.stars += 1;
      }
      SaveSystem.save();
      SoundFX.play("pickup");
      setBanner(`Đã thu thập ${ITEMS_META[prop.itemId]?.name} vào túi đồ!`);
      syncHud();
      renderRoom();
      return;
    }

    if (prop.kind === "diary") {
      if (!SaveSystem.state.diaries.includes(prop.diaryId)) {
        SaveSystem.state.diaries.push(prop.diaryId);
        const qKey = `${z.id}-${prop.questIdx}`;
        if (!SaveSystem.state.completedQuests.includes(qKey)) {
          SaveSystem.state.completedQuests.push(qKey);
          SaveSystem.state.stars += 1;
        }
        SaveSystem.save();
        SoundFX.play("pickup");
      }
      const entry = DIARIES.find((d) => d.id === prop.diaryId);
      setBanner(`📓 ${entry?.title}: ${entry?.text}`);
      syncHud();
      renderRoom();
      return;
    }

    if (prop.kind === "puzzle") {
      SoundFX.play("machine");
      PuzzleEngine.open(prop);
    }
  }

  function renderRoom() {
    const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];
    const layer = document.getElementById("interactables-layer");
    layer.innerHTML = "";

    z.props.forEach((prop) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "prop-node";
      btn.style.left = `${prop.x}%`;
      btn.style.top = `${prop.y}%`;

      let done = false;
      if (prop.kind === "item") done = SaveSystem.state.inventory.includes(prop.itemId);
      if (prop.kind === "diary") done = SaveSystem.state.diaries.includes(prop.diaryId);
      if (prop.kind === "puzzle") done = SaveSystem.state.completedZones.includes(z.id);
      if (done) btn.classList.add("done");

      btn.innerHTML = `<span class="prop-ico">${prop.ico}</span><span class="prop-txt">${prop.label}</span>`;
      btn.addEventListener("click", () => handlePropClick(prop));
      layer.appendChild(btn);
    });

    const av = document.getElementById("explorer-avatar");
    av.style.left = `${explorer.x}%`;
    av.style.top = `${explorer.y}%`;
    syncHud();
  }

  function stepExplorer(ts) {
    if (paused) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastFrameTime) / 1000));
    lastFrameTime = ts;

    let dx = 0;
    let dy = 0;
    if (keysHeld.has("left")) dx -= 1;
    if (keysHeld.has("right")) dx += 1;
    if (keysHeld.has("up")) dy -= 1;
    if (keysHeld.has("down")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const spd = 28; // % màn hình / giây
      explorer.x = Math.max(8, Math.min(92, explorer.x + dx * spd * dt));
      explorer.y = Math.max(30, Math.min(82, explorer.y + dy * spd * dt));
      const av = document.getElementById("explorer-avatar");
      av.style.left = `${explorer.x}%`;
      av.style.top = `${explorer.y}%`;
    }

    moveLoopId = requestAnimationFrame(stepExplorer);
  }

  function startMoveLoop() {
    if (moveLoopId) cancelAnimationFrame(moveLoopId);
    paused = false;
    lastFrameTime = performance.now();
    SoundFX.startBgm();
    moveLoopId = requestAnimationFrame(stepExplorer);
  }

  function stopMoveLoop() {
    paused = true;
    if (moveLoopId) {
      cancelAnimationFrame(moveLoopId);
      moveLoopId = null;
    }
    SoundFX.stopBgm();
  }

  function enterZone(zoneId) {
    if (!SaveSystem.state.unlockedZones.includes(zoneId)) return;
    SaveSystem.state.currentZone = zoneId;
    SaveSystem.save();
    explorer.x = 14;
    explorer.y = 68;

    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById("screen-explore").classList.add("active");

    const stage = document.getElementById("room-stage");
    stage.classList.remove("zone-flash");
    void stage.offsetWidth;
    stage.classList.add("zone-flash");

    renderRoom();
    setBanner(`Đã vào ${ZONES.find((z) => z.id === zoneId)?.name}. Nhấn vào vật thể để tương tác!`);
    startMoveLoop();
  }

  function goHome() {
    stopMoveLoop();
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById("screen-home").classList.add("active");
    SaveSystem.syncHome();
  }

  /* Các modal phụ: Túi đồ, Nhiệm vụ, Nhật ký, Bản đồ, Bộ sưu tập */
  function openBag() {
    const grid = document.getElementById("bag-grid");
    const detail = document.getElementById("bag-detail");
    grid.innerHTML = "";
    if (SaveSystem.state.inventory.length === 0) {
      grid.innerHTML = `<div class="bag-slot">Túi đồ đang trống. Hãy khám phá căn phòng để nhặt vật phẩm!</div>`;
    } else {
      SaveSystem.state.inventory.forEach((id) => {
        const meta = ITEMS_META[id] || { name: id, ico: "📦", desc: "" };
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bag-slot";
        btn.innerHTML = `<strong>${meta.ico} ${meta.name}</strong>`;
        btn.addEventListener("click", () => {
          grid.querySelectorAll(".bag-slot").forEach((el) => el.classList.remove("active"));
          btn.classList.add("active");
          detail.textContent = `${meta.name}: ${meta.desc}`;
        });
        grid.appendChild(btn);
      });
    }
    detail.textContent = "Chọn một vật phẩm để xem mô tả.";
    document.getElementById("modal-bag").hidden = false;
  }

  function openQuests() {
    const z = ZONES.find((item) => item.id === SaveSystem.state.currentZone) || ZONES[0];
    const doneCount = z.subQuests.filter((_, idx) => SaveSystem.state.completedQuests.includes(`${z.id}-${idx}`)).length;
    document.getElementById("quests-content").innerHTML = `
      <p><strong>Nhiệm vụ chính:</strong> ${z.mainQuest}</p>
      <p style="margin:6px 0;"><strong>Tiến độ khu vực:</strong> ${doneCount}/${z.subQuests.length} nhiệm vụ hoàn thành</p>
      <ul style="list-style:none;display:flex;flex-direction:column;gap:6px;margin-top:8px;">
        ${z.subQuests.map((sq, idx) => {
          const ok = SaveSystem.state.completedQuests.includes(`${z.id}-${idx}`);
          return `<li>${ok ? "✅" : "⬜"} ${sq}</li>`;
        }).join("")}
      </ul>
    `;
    document.getElementById("modal-quests").hidden = false;
  }

  function openJournal() {
    const list = document.getElementById("journal-list");
    list.innerHTML = "";
    DIARIES.slice().sort((a, b) => a.order - b.order).forEach((d) => {
      const found = SaveSystem.state.diaries.includes(d.id);
      const div = document.createElement("div");
      div.className = `diary-entry${found ? "" : " locked"}`;
      div.innerHTML = found
        ? `<strong>${d.title}</strong><div>${d.text}</div>`
        : `<strong>Trang #${d.order} (Chưa tìm thấy)</strong><div>Hãy khám phá Khu vực ${d.zoneId} để thu thập trang nhật ký này.</div>`;
      list.appendChild(div);
    });
    const full = SaveSystem.state.diaries.length >= DIARIES.length;
    document.getElementById("story-conclusion").innerHTML = full
      ? "<strong>Tổng kết câu chuyện:</strong> Nhà máy đồ chơi từng tạm dừng để nâng cấp an toàn và lưu giữ ký ức. Giờ đây với đầy đủ nhật ký và mật mã, nhà máy sẵn sàng mở cửa trở lại!"
      : `Đã thu thập ${SaveSystem.state.diaries.length}/${DIARIES.length} trang nhật ký. Tiếp tục khám phá để mở khóa toàn bộ câu chuyện!`;
    document.getElementById("modal-journal").hidden = false;
  }

  function openMap() {
    const grid = document.getElementById("map-grid");
    grid.innerHTML = "";
    ZONES.forEach((z) => {
      const unlocked = SaveSystem.state.unlockedZones.includes(z.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-tile";
      btn.disabled = !unlocked;
      btn.style.opacity = unlocked ? "1" : "0.55";
      btn.innerHTML = `<strong>${z.name}</strong><div style="font-size:0.75rem;color:#64748b;">${unlocked ? "Nhấn để di chuyển" : "Chưa mở khóa"}</div>`;
      if (unlocked) {
        btn.addEventListener("click", () => {
          document.getElementById("modal-map").hidden = true;
          enterZone(z.id);
        });
      }
      grid.appendChild(btn);
    });
    document.getElementById("modal-map").hidden = false;
  }

  function openCollection() {
    const ach = document.getElementById("ach-strip");
    const badges = [];
    if (SaveSystem.state.restoredToys.length > 0) badges.push("🏅 Nhà sưu tập đồ chơi");
    if (SaveSystem.state.diaries.length >= 12) badges.push("📚 Nhà sử học nhà máy");
    if (SaveSystem.state.completedZones.length >= 6) badges.push("⚡ Nhà phát minh nhí");
    ach.innerHTML = badges.length
      ? badges.map((b) => `<span class="ach-pill">${b}</span>`).join("")
      : `<span style="font-size:0.8rem;color:#64748b;">Hoàn thành nhiệm vụ và phục hồi đồ chơi để mở huy hiệu.</span>`;

    const grid = document.getElementById("toys-grid");
    grid.innerHTML = "";
    TOYS.forEach((t) => {
      const ok = SaveSystem.state.restoredToys.includes(t.id);
      const div = document.createElement("div");
      div.className = "toy-card";
      div.innerHTML = `
        <div><strong>${t.ico} ${t.name}</strong> — <span>${ok ? "✅ Đã phục hồi" : "🔒 Chưa phục hồi"}</span></div>
        <div style="font-size:0.76rem;color:#64748b;margin-top:4px;">${t.desc}</div>
        <div style="font-size:0.72rem;color:#475569;margin-top:3px;">Tình trạng: ${t.status} • Thiếu: ${t.missing}</div>
      `;
      grid.appendChild(div);
    });
    document.getElementById("modal-collection").hidden = false;
  }

  function bindAll() {
    document.getElementById("btn-start-new").addEventListener("click", () => {
      SoundFX.ensure();
      enterZone(1);
    });
    document.getElementById("btn-continue").addEventListener("click", () => {
      SoundFX.ensure();
      enterZone(SaveSystem.state.currentZone || 1);
    });

    document.getElementById("btn-open-zones").addEventListener("click", openMap);
    document.getElementById("btn-close-map").addEventListener("click", () => { document.getElementById("modal-map").hidden = true; });

    document.getElementById("btn-open-collection").addEventListener("click", openCollection);
    document.getElementById("btn-close-collection").addEventListener("click", () => { document.getElementById("modal-collection").hidden = true; });

    document.getElementById("btn-open-guide").addEventListener("click", () => { document.getElementById("modal-guide").hidden = false; });
    document.getElementById("btn-close-guide").addEventListener("click", () => { document.getElementById("modal-guide").hidden = true; });

    document.getElementById("btn-open-settings").addEventListener("click", () => {
      SaveSystem.syncSettingsButtons();
      document.getElementById("modal-settings").hidden = false;
    });
    document.getElementById("btn-close-settings").addEventListener("click", () => { document.getElementById("modal-settings").hidden = true; });

    document.getElementById("btn-sfx").addEventListener("click", () => {
      SaveSystem.state.sfx = !SaveSystem.state.sfx;
      SaveSystem.save();
      SaveSystem.syncSettingsButtons();
    });
    document.getElementById("btn-bgm").addEventListener("click", () => {
      SaveSystem.state.bgm = !SaveSystem.state.bgm;
      SaveSystem.save();
      SaveSystem.syncSettingsButtons();
      if (SaveSystem.state.bgm && !paused) SoundFX.startBgm();
      else SoundFX.stopBgm();
    });
    document.getElementById("btn-wipe-save").addEventListener("click", () => {
      if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ tiến trình, sao, đồ chơi và nhật ký đã lưu không?")) {
        SaveSystem.wipe();
        setBanner("Đã xóa toàn bộ tiến trình lưu.");
      }
    });

    document.getElementById("btn-back-home").addEventListener("click", goHome);
    document.getElementById("btn-bag").addEventListener("click", openBag);
    document.getElementById("btn-close-bag").addEventListener("click", () => { document.getElementById("modal-bag").hidden = true; });

    document.getElementById("btn-quests").addEventListener("click", openQuests);
    document.getElementById("btn-close-quests").addEventListener("click", () => { document.getElementById("modal-quests").hidden = true; });

    document.getElementById("btn-journal").addEventListener("click", openJournal);
    document.getElementById("btn-close-journal").addEventListener("click", () => { document.getElementById("modal-journal").hidden = true; });

    document.getElementById("btn-map").addEventListener("click", openMap);

    document.getElementById("btn-pause").addEventListener("click", () => {
      stopMoveLoop();
      document.getElementById("modal-pause").hidden = false;
    });
    document.getElementById("btn-resume").addEventListener("click", () => {
      document.getElementById("modal-pause").hidden = true;
      startMoveLoop();
    });
    document.getElementById("btn-pause-home").addEventListener("click", () => {
      document.getElementById("modal-pause").hidden = true;
      goHome();
    });

    document.getElementById("btn-zc-next").addEventListener("click", () => {
      document.getElementById("modal-zone-complete").hidden = true;
      enterZone(Math.min(6, SaveSystem.state.currentZone + 1));
    });
    document.getElementById("btn-zc-home").addEventListener("click", () => {
      document.getElementById("modal-zone-complete").hidden = true;
      goHome();
    });

    document.getElementById("btn-puz-retry").addEventListener("click", () => {
      if (PuzzleEngine.activeProp) PuzzleEngine.open(PuzzleEngine.activeProp);
    });
    document.getElementById("btn-puz-submit").addEventListener("click", () => PuzzleEngine.submit());
    document.getElementById("btn-puz-close").addEventListener("click", () => { document.getElementById("modal-puzzle").hidden = true; });

    /* Bàn phím WASD / Mũi tên / ESC */
    const mapKey = {
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.getElementById("screen-explore").classList.contains("active")) {
        if (!paused) {
          stopMoveLoop();
          document.getElementById("modal-pause").hidden = false;
        }
        return;
      }
      const dir = mapKey[e.key];
      if (dir) keysHeld.add(dir);
    });
    window.addEventListener("keyup", (e) => {
      const dir = mapKey[e.key];
      if (dir) keysHeld.delete(dir);
    });

    /* Nút di chuyển cảm ứng */
    document.querySelectorAll("[data-move]").forEach((btn) => {
      const d = btn.dataset.move;
      btn.addEventListener("pointerdown", () => { SoundFX.ensure(); keysHeld.add(d); });
      btn.addEventListener("pointerup", () => keysHeld.delete(d));
      btn.addEventListener("pointerleave", () => keysHeld.delete(d));
      btn.addEventListener("pointercancel", () => keysHeld.delete(d));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    SaveSystem.load();
    bindAll();
  });
})();