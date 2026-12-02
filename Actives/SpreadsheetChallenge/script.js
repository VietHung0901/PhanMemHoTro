(() => {
  const STORAGE_KEY = "nha_khoa_hoc_du_lieu_nhi_v1";
  const COLS = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const ROWS_COUNT = 15;

  const MODES = [
    { id: "tan_binh", name: "1. Tân binh bảng tính", desc: "Nhận biết hàng, cột, địa chỉ ô, nhập và sửa dữ liệu." },
    { id: "nhap_lieu", name: "2. Nhập liệu thần tốc", desc: "Nhập danh sách, bảng điểm, hàng hóa và dữ liệu khảo sát." },
    { id: "cong_thuc", name: "3. Phù thủy công thức", desc: "Dùng phép tính +, -, *, / cùng hàm SUM và AVERAGE." },
    { id: "nghe_si", name: "4. Nghệ sĩ bảng tính", desc: "In đậm, tô màu, căn giữa, kẻ viền, chỉnh cột & định dạng số." },
    { id: "phan_tich", name: "5. Nhà phân tích dữ liệu", desc: "Sắp xếp tăng/giảm, lọc dữ liệu và tạo biểu đồ Cột/Đường/Tròn." },
    { id: "tham_tu", name: "6. Thám tử dữ liệu", desc: "Tìm và sửa lỗi dữ liệu, công thức sai và cách trình bày." }
  ];

  const BADGES = [
    { id: "b1", name: "Bước Đầu Vào Ô Tính", check: (s) => s.completedIds.length >= 1 },
    { id: "b2", name: "Tay Nhập Liệu Nhanh", check: (s) => s.completedIds.length >= 5 },
    { id: "b3", name: "Bậc Thầy SUM & AVERAGE", check: (s) => s.formulaCount >= 5 },
    { id: "b4", name: "Họa Sĩ Biểu Đồ", check: (s) => s.chartCount >= 2 },
    { id: "b5", name: "Nhà Khoa Học Dữ Liệu Nhí", check: (s) => s.completedIds.length >= 20 }
  ];

  /* 20 nhiệm vụ chia đều theo các chế độ & cấp độ */
  const MISSIONS = [
    {
      id: "t1", mode: "tan_binh", level: 1,
      title: "Nhiệm vụ 1: Tìm ô bí mật",
      desc: "Chọn lần lượt hoặc chọn đúng ô B3 trên bảng tính.",
      hint: "Nhấn chuột vào ô ở cột B, hàng 3 (B3).",
      seed: {},
      verify: (ctx) => {
        const visited = ctx.visitedCells;
        const ok1 = visited.has("B3");
        const ok2 = visited.has("C4") || visited.has("D5") || ctx.activeRef === "B3";
        return [
          { label: "Đã chọn ô B3", pts: 60, ok: ok1 },
          { label: "Khám phá thêm ô tính khác trên lưới", pts: 40, ok: ok2 }
        ];
      }
    },
    {
      id: "t2", mode: "tan_binh", level: 1,
      title: "Nhiệm vụ 2: Quản lý lớp học",
      desc: "Tạo các cột STT, Họ tên, Lớp ở hàng 1 và nhập ít nhất 2 bạn học sinh.",
      hint: "Nhập 'STT', 'Họ tên', 'Lớp' vào A1, B1, C1 rồi điền tên học sinh ở hàng 2, 3.",
      seed: {},
      verify: (ctx) => {
        const vals = Object.values(ctx.rawMap).map((v) => String(v || "").trim().toLowerCase());
        const hasHeaders = vals.includes("stt") && (vals.includes("họ tên") || vals.includes("ho ten")) && vals.includes("lớp");
        const filled = Object.values(ctx.rawMap).filter((v) => String(v || "").trim() !== "").length;
        return [
          { label: "Có đủ cột STT, Họ tên, Lớp", pts: 50, ok: hasHeaders },
          { label: "Nhập dữ liệu các dòng học sinh (ít nhất 6 ô)", pts: 50, ok: filled >= 6 }
        ];
      }
    },
    {
      id: "t3", mode: "tan_binh", level: 1,
      title: "Nhiệm vụ 3: Sửa và xóa dữ liệu",
      desc: "Sửa nội dung sai ở ô B2 thành 'An Nhiên' và xóa nội dung ô C2.",
      hint: "Chọn B2 nhập 'An Nhiên', chọn C2 rồi nhấn nút '🧹 Xóa ô' hoặc phím Delete.",
      seed: { B2: "Sai Ten", C2: "Du lieu thua" },
      verify: (ctx) => [
        { label: "Ô B2 đã sửa thành 'An Nhiên'", pts: 55, ok: String(ctx.rawMap.B2 || "").trim() === "An Nhiên" },
        { label: "Ô C2 đã được xóa trống", pts: 45, ok: String(ctx.rawMap.C2 || "").trim() === "" }
      ]
    },
    {
      id: "t4", mode: "tan_binh", level: 2,
      title: "Nhiệm vụ 4: Nhận biết hàng & cột",
      desc: "Nhập tên 3 môn học vào cột A (từ A2 đến A4).",
      hint: "Nhập Toán vào A2, Tiếng Việt vào A3, Tin học vào A4.",
      seed: { A1: "Môn học" },
      verify: (ctx) => {
        const countA = ["A2", "A3", "A4"].filter((ref) => String(ctx.rawMap[ref] || "").trim() !== "").length;
        return [
          { label: "Nhập đủ dữ liệu từ A2 đến A4", pts: 60, ok: countA >= 3 },
          { label: "Giữ tiêu đề cột A ở A1", pts: 40, ok: String(ctx.rawMap.A1 || "").trim().length > 0 }
        ];
      }
    },

    {
      id: "t5", mode: "nhap_lieu", level: 2,
      title: "Nhiệm vụ 5: Nhập danh sách học sinh",
      desc: "Lập danh sách 4 học sinh gồm Họ tên ở cột A (A2:A5) và Lớp ở cột B (B2:B5).",
      hint: "Điền tên 4 bạn ở A2:A5 và lớp ở B2:B5.",
      seed: { A1: "Họ tên", B1: "Lớp" },
      verify: (ctx) => {
        const aOk = ["A2", "A3", "A4", "A5"].every((r) => String(ctx.rawMap[r] || "").trim() !== "");
        const bOk = ["B2", "B3", "B4", "B5"].every((r) => String(ctx.rawMap[r] || "").trim() !== "");
        return [
          { label: "Đủ 4 tên học sinh ở cột A (A2:A5)", pts: 50, ok: aOk },
          { label: "Đủ thông tin lớp ở cột B (B2:B5)", pts: 50, ok: bOk }
        ];
      }
    },
    {
      id: "t6", mode: "nhap_lieu", level: 2,
      title: "Nhiệm vụ 6: Nhập bảng điểm kiểm tra",
      desc: "Nhập điểm số (số từ 0 đến 10) cho 3 bài kiểm tra ở B2, C2, D2.",
      hint: "Nhập các số hợp lệ từ 0 đến 10 vào B2, C2, D2.",
      seed: { A1: "Họ tên", B1: "Kiểm tra 1", C1: "Kiểm tra 2", D1: "Kiểm tra 3", A2: "Minh Khôi" },
      verify: (ctx) => {
        const nums = ["B2", "C2", "D2"].map((r) => Number(ctx.rawMap[r]));
        const valid = nums.every((n) => !Number.isNaN(n) && n >= 0 && n <= 10);
        return [{ label: "Nhập 3 điểm hợp lệ (0–10) tại B2, C2, D2", pts: 100, ok: valid }];
      }
    },
    {
      id: "t7", mode: "nhap_lieu", level: 3,
      title: "Nhiệm vụ 7: Danh sách hàng hóa",
      desc: "Nhập tên sản phẩm ở A2:A4, số lượng ở B2:B4 và đơn giá ở C2:C4.",
      hint: "Điền đủ tên món đồ, số lượng và đơn giá cho 3 hàng.",
      seed: { A1: "Sản phẩm", B1: "Số lượng", C1: "Đơn giá" },
      verify: (ctx) => {
        const namesOk = ["A2", "A3", "A4"].every((r) => String(ctx.rawMap[r] || "").trim() !== "");
        const qtyPriceOk = ["B2", "B3", "B4", "C2", "C3", "C4"].every((r) => !Number.isNaN(Number(ctx.rawMap[r])) && Number(ctx.rawMap[r]) > 0);
        return [
          { label: "Đủ tên 3 sản phẩm ở A2:A4", pts: 45, ok: namesOk },
          { label: "Đủ số lượng & đơn giá dương ở B2:C4", pts: 55, ok: qtyPriceOk }
        ];
      }
    },
    {
      id: "t8", mode: "nhap_lieu", level: 3,
      title: "Nhiệm vụ 8: Dữ liệu khảo sát lớp",
      desc: "Nhập 4 lựa chọn sở thích ở A2:A5 và số lượt bình chọn ở B2:B5.",
      hint: "Điền tên mục khảo sát ở A2:A5 và số lượt ở B2:B5.",
      seed: { A1: "Nội dung khảo sát", B1: "Số lượt chọn" },
      verify: (ctx) => {
        const ok = ["A2", "A3", "A4", "A5"].every((r) => String(ctx.rawMap[r] || "").trim() !== "")
          && ["B2", "B3", "B4", "B5"].every((r) => !Number.isNaN(Number(ctx.rawMap[r])));
        return [{ label: "Hoàn thành bảng khảo sát 4 dòng (A2:B5)", pts: 100, ok }];
      }
    },

    {
      id: "t9", mode: "cong_thuc", level: 3,
      title: "Nhiệm vụ 9: Phép cộng & phép trừ",
      desc: "Dùng công thức bắt đầu bằng '=' để cộng A2+B2 vào C2 và trừ A3-B3 vào C3.",
      hint: "Tại C2 nhập =A2+B2, tại C3 nhập =A3-B3.",
      seed: { A1: "Số 1", B1: "Số 2", C1: "Kết quả", A2: "15", B2: "25", A3: "50", B3: "18" },
      verify: (ctx) => [
        { label: "C2 dùng công thức cộng và ra kết quả 40", pts: 50, ok: String(ctx.rawMap.C2 || "").startsWith("=") && Number(ctx.evalMap.C2) === 40 },
        { label: "C3 dùng công thức trừ và ra kết quả 32", pts: 50, ok: String(ctx.rawMap.C3 || "").startsWith("=") && Number(ctx.evalMap.C3) === 32 }
      ]
    },
    {
      id: "t10", mode: "cong_thuc", level: 3,
      title: "Nhiệm vụ 10: Bảng điểm thông minh (AVERAGE)",
      desc: "Tính điểm trung bình của học sinh ở cột D bằng hàm AVERAGE.",
      hint: "Tại D2 nhập =AVERAGE(B2:C2) và tại D3 nhập =AVERAGE(B3:C3).",
      seed: { A1: "Họ tên", B1: "Toán", C1: "Tiếng Việt", D1: "Trung bình", A2: "Lan", B2: "8", C2: "10", A3: "Nam", B3: "7", C3: "9" },
      verify: (ctx) => {
        const ok2 = /average/i.test(String(ctx.rawMap.D2 || "")) && Number(ctx.evalMap.D2) === 9;
        const ok3 = /average/i.test(String(ctx.rawMap.D3 || "")) && Number(ctx.evalMap.D3) === 8;
        return [
          { label: "D2 dùng hàm AVERAGE tính ra 9", pts: 50, ok: ok2 },
          { label: "D3 dùng hàm AVERAGE tính ra 8", pts: 50, ok: ok3 }
        ];
      }
    },
    {
      id: "t11", mode: "cong_thuc", level: 4,
      title: "Nhiệm vụ 11: Cửa hàng mini (Nhân & SUM)",
      desc: "Tính Thành tiền ở C2 (=A2*B2) và Tổng cộng ở C3 bằng hàm SUM.",
      hint: "Tại C2 nhập =A2*B2, tại C3 nhập =SUM(C2:C2) hoặc =SUM(A2,B2).",
      seed: { A1: "Số lượng", B1: "Đơn giá", C1: "Thành tiền", A2: "4", B2: "15000", A3: "Tổng" },
      verify: (ctx) => [
        { label: "C2 dùng phép nhân ra 60000", pts: 50, ok: String(ctx.rawMap.C2 || "").includes("*") && Number(ctx.evalMap.C2) === 60000 },
        { label: "C3 dùng hàm SUM tính tổng", pts: 50, ok: /sum/i.test(String(ctx.rawMap.C3 || "")) && Number(ctx.evalMap.C3) > 0 }
      ]
    },
    {
      id: "t12", mode: "cong_thuc", level: 4,
      title: "Nhiệm vụ 12: Phép chia & tổng nhiều ô",
      desc: "Chia tổng B2:B4 cho số lượng ở C2 (VD: =SUM(B2:B4)/C2).",
      hint: "Tại D2 nhập =SUM(B2:B4)/C2 để ra kết quả 15.",
      seed: { A1: "Ngày", B1: "Số trang đọc", C1: "Số ngày", D1: "Trung bình/ngày", A2: "Đợt 1", B2: "10", B3: "12", B4: "8", C2: "2" },
      verify: (ctx) => [
        { label: "D2 sử dụng công thức chia và SUM", pts: 50, ok: String(ctx.rawMap.D2 || "").startsWith("=") && String(ctx.rawMap.D2 || "").includes("/") },
        { label: "Kết quả tại D2 chính xác là 15", pts: 50, ok: Number(ctx.evalMap.D2) === 15 }
      ]
    },

    {
      id: "t13", mode: "nghe_si", level: 3,
      title: "Nhiệm vụ 13: Định dạng hàng tiêu đề",
      desc: "In đậm và tô màu nền cho hàng tiêu đề A1:C1.",
      hint: "Chọn A1:C1, bấm nút 'B' (in đậm) và chọn màu nền ô khác màu trắng.",
      seed: { A1: "STT", B1: "Tên CLB", C1: "Số thành viên", A2: "1", B2: "Tin học", C2: "24" },
      verify: (ctx) => {
        const bOk = ["A1", "B1", "C1"].every((r) => ctx.styles[r]?.bold);
        const bgOk = ["A1", "B1", "C1"].some((r) => ctx.styles[r]?.bg && ctx.styles[r].bg !== "#ffffff");
        return [
          { label: "In đậm hàng tiêu đề A1:C1", pts: 50, ok: bOk },
          { label: "Tô màu nền cho hàng tiêu đề", pts: 50, ok: bgOk }
        ];
      }
    },
    {
      id: "t14", mode: "nghe_si", level: 4,
      title: "Nhiệm vụ 14: Căn giữa & kẻ đường viền",
      desc: "Căn giữa dữ liệu và kẻ đường viền cho bảng A1:C3.",
      hint: "Chọn vùng A1:C3, bấm nút '⬍' (căn giữa) và nút '▦ Viền'.",
      seed: { A1: "Thứ", B1: "Buổi", C1: "Môn", A2: "Thứ 2", B2: "Sáng", C2: "Toán", A3: "Thứ 3", B3: "Sáng", C3: "Tin học" },
      verify: (ctx) => {
        const ctr = ["A1", "B1", "C1", "A2", "B2", "C2"].some((r) => ctx.styles[r]?.align === "center");
        const brd = ["A1", "B1", "C1", "A2", "B2", "C2"].every((r) => ctx.styles[r]?.bordered);
        return [
          { label: "Có căn giữa nội dung bảng", pts: 50, ok: ctr },
          { label: "Đã kẻ đường viền cho bảng", pts: 50, ok: brd }
        ];
      }
    },
    {
      id: "t15", mode: "nghe_si", level: 4,
      title: "Nhiệm vụ 15: Định dạng số & tiền tệ",
      desc: "Áp dụng định dạng Tiền tệ (đ) cho cột giá tiền ở B2:B3.",
      hint: "Chọn B2:B3 và chọn 'Tiền tệ (đ)' trong ô định dạng số.",
      seed: { A1: "Món ăn", B1: "Giá tiền", A2: "Xôi mặn", B2: "15000", A3: "Sữa tươi", B3: "10000" },
      verify: (ctx) => {
        const curOk = ["B2", "B3"].every((r) => ctx.styles[r]?.numFmt === "currency");
        return [{ label: "Định dạng Tiền tệ (đ) cho B2:B3", pts: 100, ok: curOk }];
      }
    },

    {
      id: "t16", mode: "phan_tich", level: 4,
      title: "Nhiệm vụ 16: Thư viện trường em (Sắp xếp & Biểu đồ cột)",
      desc: "Sắp xếp số lượng sách và tạo Biểu đồ Cột.",
      hint: "Chọn cột số lượng hoặc bấm nút '▲ Tăng' / '▼ Giảm', sau đó chọn 'Biểu đồ Cột' và bấm '📈 Tạo biểu đồ'.",
      seed: { A1: "Thể loại sách", B1: "Số lượng", A2: "Truyện tranh", B2: "45", A3: "Khoa học", B3: "30", A4: "Lịch sử", B4: "20" },
      verify: (ctx) => [
        { label: "Đã thực hiện sắp xếp dữ liệu", pts: 45, ok: ctx.sortedCount >= 1 },
        { label: "Đã tạo Biểu đồ Cột", pts: 55, ok: ctx.lastChartType === "bar" && ctx.chartCount >= 1 }
      ]
    },
    {
      id: "t17", mode: "phan_tich", level: 4,
      title: "Nhiệm vụ 17: Khảo sát món ăn yêu thích (Biểu đồ tròn)",
      desc: "Tạo Biểu đồ Tròn từ dữ liệu khảo sát món ăn.",
      hint: "Chọn 'Biểu đồ Tròn' trên thanh công cụ và bấm '📈 Tạo biểu đồ'.",
      seed: { A1: "Món ăn", B1: "Số bạn thích", A2: "Phở", B2: "14", A3: "Cơm tấm", B3: "10", A4: "Bún chả", B4: "6" },
      verify: (ctx) => [
        { label: "Đã tạo Biểu đồ Tròn", pts: 65, ok: ctx.lastChartType === "pie" },
        { label: "Có phần nhận xét thông tin từ biểu đồ", pts: 35, ok: ctx.chartCount >= 1 }
      ]
    },
    {
      id: "t18", mode: "phan_tich", level: 5,
      title: "Nhiệm vụ 18: Lọc dữ liệu & Biểu đồ đường",
      desc: "Thực hiện lọc dữ liệu theo từ khóa và tạo Biểu đồ Đường.",
      hint: "Gõ từ khóa vào ô 'Lọc từ khóa...', chọn 'Biểu đồ Đường' và bấm '📈 Tạo biểu đồ'.",
      seed: { A1: "Tháng", B1: "Điểm rèn luyện", A2: "Tháng 1", B2: "85", A3: "Tháng 2", B3: "90", A4: "Tháng 3", B4: "95" },
      verify: (ctx) => [
        { label: "Đã sử dụng bộ lọc dữ liệu", pts: 45, ok: ctx.filteredCount >= 1 },
        { label: "Đã tạo Biểu đồ Đường", pts: 55, ok: ctx.lastChartType === "line" }
      ]
    },

    {
      id: "t19", mode: "tham_tu", level: 5,
      title: "Nhiệm vụ 19: Thám tử công thức",
      desc: "Sửa công thức sai ở C2 để tính đúng tổng A2 + B2 (bằng 50).",
      hint: "Ô C2 đang ghi =A2-B2 (ra 10). Hãy sửa thành =A2+B2.",
      seed: { A1: "Điểm giữa kỳ", B1: "Điểm cuối kỳ", C1: "Tổng điểm", A2: "30", B2: "20", C2: "=A2-B2" },
      verify: (ctx) => [
        { label: "Sửa công thức tại C2 thành =A2+B2", pts: 50, ok: String(ctx.rawMap.C2 || "").replace(/\s+/g, "").toUpperCase() === "=A2+B2" },
        { label: "Kết quả tính toán tại C2 bằng 50", pts: 50, ok: Number(ctx.evalMap.C2) === 50 }
      ]
    },
    {
      id: "t20", mode: "tham_tu", level: 5,
      title: "Nhiệm vụ 20: Truy tìm dữ liệu thiếu & sai",
      desc: "Điền số lượng còn thiếu vào ô B3 (số 12) và sửa ô sai B4 (đang là 999) thành 15.",
      hint: "Nhập 12 vào B3 và sửa B4 thành 15.",
      seed: { A1: "Câu lạc bộ", B1: "Số lượng", A2: "Mỹ thuật", B2: "18", A3: "Âm nhạc", B3: "", A4: "Thể thao", B4: "999" },
      verify: (ctx) => [
        { label: "Điền đúng số 12 vào ô B3 bị thiếu", pts: 50, ok: Number(ctx.rawMap.B3) === 12 },
        { label: "Sửa ô sai B4 thành 15", pts: 50, ok: Number(ctx.rawMap.B4) === 15 }
      ]
    }
  ];

  function makeEmptySheet(name = "Trang 1") {
    const colWidths = {};
    const rowHeights = {};
    COLS.forEach((c) => { colWidths[c] = 104; });
    for (let r = 1; r <= ROWS_COUNT; r++) rowHeights[r] = 32;
    return { name, raw: {}, styles: {}, colWidths, rowHeights };
  }

  function createDefaultState() {
    return {
      modeId: "tan_binh",
      missionId: "t1",
      xp: 0,
      completedIds: [],
      formulaCount: 0,
      chartCount: 0,
      sortedCount: 0,
      filteredCount: 0,
      lastChartType: "",
      activeRef: "A1",
      rangeStart: "A1",
      rangeEnd: "A1",
      sheets: [makeEmptySheet("Trang 1")],
      activeSheetIdx: 0,
      filterKeyword: "",
      lastSummary: null
    };
  }

  let state = createDefaultState();
  let undoStack = [];
  let redoStack = [];
  let clipboardData = null;
  let visitedCells = new Set(["A1"]);
  let elapsedSec = 0;
  let timerInterval = null;
  let isDraggingRange = false;

  function toast(msg) {
    const wrap = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast-item";
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        modeId: state.modeId,
        missionId: state.missionId,
        xp: state.xp,
        completedIds: state.completedIds,
        formulaCount: state.formulaCount,
        chartCount: state.chartCount,
        sortedCount: state.sortedCount,
        filteredCount: state.filteredCount,
        lastChartType: state.lastChartType,
        activeRef: state.activeRef,
        rangeStart: state.rangeStart,
        rangeEnd: state.rangeEnd,
        sheets: state.sheets,
        activeSheetIdx: state.activeSheetIdx,
        lastSummary: state.lastSummary
      }));
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      state = { ...createDefaultState(), ...p };
      if (!Array.isArray(state.sheets) || !state.sheets.length) {
        state.sheets = [makeEmptySheet("Trang 1")];
        state.activeSheetIdx = 0;
      }
    } catch (_) {
      state = createDefaultState();
    }
  }

  function currentSheet() {
    return state.sheets[state.activeSheetIdx] || state.sheets[0];
  }

  function snapshotUndo() {
    undoStack.push(JSON.stringify(state.sheets));
    if (undoStack.length > 30) undoStack.shift();
    redoStack = [];
  }

  function parseRef(ref) {
    const m = /^([A-H])(\d+)$/i.exec(String(ref || "").trim());
    if (!m) return null;
    const colIdx = COLS.indexOf(m[1].toUpperCase());
    const rowIdx = parseInt(m[2], 10);
    if (colIdx < 0 || rowIdx < 1 || rowIdx > ROWS_COUNT) return null;
    return { col: COLS[colIdx], colIdx, row: rowIdx, ref: `${COLS[colIdx]}${rowIdx}` };
  }

  function expandRange(r1, r2) {
    const a = parseRef(r1) || parseRef("A1");
    const b = parseRef(r2) || a;
    const cMin = Math.min(a.colIdx, b.colIdx);
    const cMax = Math.max(a.colIdx, b.colIdx);
    const rMin = Math.min(a.row, b.row);
    const rMax = Math.max(a.row, b.row);
    const list = [];
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        list.push(`${COLS[c]}${r}`);
      }
    }
    return list;
  }

  /* Đánh giá công thức thực tế (=SUM(...), =AVERAGE(...), +, -, *, /) */
  function evaluateSheetValues(sheet) {
    const evalMap = {};
    const visiting = new Set();

    function evalCell(ref) {
      if (evalMap[ref] !== undefined) return evalMap[ref];
      if (visiting.has(ref)) return "#ERR!";
      visiting.add(ref);

      const rawVal = sheet.raw[ref];
      if (rawVal === undefined || rawVal === null || String(rawVal).trim() === "") {
        visiting.delete(ref);
        evalMap[ref] = "";
        return "";
      }

      const str = String(rawVal).trim();
      if (!str.startsWith("=")) {
        visiting.delete(ref);
        evalMap[ref] = str;
        return str;
      }

      let expr = str.slice(1).trim();

      const collectNums = (rangeOrArgs) => {
        const nums = [];
        rangeOrArgs.split(",").forEach((part) => {
          const clean = part.trim();
          const rangeParts = clean.split(":");
          if (rangeParts.length === 2) {
            expandRange(rangeParts[0], rangeParts[1]).forEach((cellRef) => {
              const v = Number(evalCell(cellRef));
              if (cellRef !== ref && !Number.isNaN(v) && String(evalCell(cellRef)).trim() !== "") {
                nums.push(v);
              }
            });
          } else {
            const v = Number(evalCell(clean));
            if (clean !== ref && !Number.isNaN(v) && String(evalCell(clean)).trim() !== "") {
              nums.push(v);
            }
          }
        });
        return nums;
      };

      expr = expr.replace(/SUM\(([^)]+)\)/gi, (_, inner) => {
        const arr = collectNums(inner);
        return String(arr.reduce((a, b) => a + b, 0));
      });

      expr = expr.replace(/AVERAGE\(([^)]+)\)/gi, (_, inner) => {
        const arr = collectNums(inner);
        if (!arr.length) return "0";
        return String(arr.reduce((a, b) => a + b, 0) / arr.length);
      });

      expr = expr.replace(/\b([A-H]\d+)\b/gi, (_, cellRef) => {
        const up = cellRef.toUpperCase();
        if (up === ref) return "0";
        const v = Number(evalCell(up));
        return Number.isNaN(v) ? "0" : String(v);
      });

      try {
        if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
          visiting.delete(ref);
          evalMap[ref] = "#LỖI!";
          return "#LỖI!";
        }
        // eslint-disable-next-line no-new-func
        const val = Function(`"use strict"; return (${expr});`)();
        const out = typeof val === "number" && Number.isFinite(val)
          ? Math.round(val * 10000) / 10000
          : "#LỖI!";
        visiting.delete(ref);
        evalMap[ref] = out;
        return out;
      } catch (_) {
        visiting.delete(ref);
        evalMap[ref] = "#LỖI!";
        return "#LỖI!";
      }
    }

    COLS.forEach((c) => {
      for (let r = 1; r <= ROWS_COUNT; r++) {
        evalCell(`${c}${r}`);
      }
    });

    return evalMap;
  }

  function formatDisplayValue(val, st) {
    if (val === "" || val === undefined || val === null) return "";
    const num = Number(val);
    if (!Number.isNaN(num) && String(val).trim() !== "") {
      if (st?.numFmt === "currency") {
        return `${num.toLocaleString("vi-VN")} đ`;
      }
      if (st?.numFmt === "number" || typeof st?.decimals === "number") {
        const dec = typeof st?.decimals === "number" ? st.decimals : 2;
        return num.toLocaleString("vi-VN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      }
      return String(val);
    }
    return String(val);
  }

  function setGuide(mood, text, emoji = "🐝") {
    document.getElementById("home-guide-title").textContent = mood;
    document.getElementById("home-guide-msg").textContent = text;
    document.getElementById("home-guide-face").textContent = emoji;
    document.getElementById("sheet-guide-mood").textContent = mood;
    document.getElementById("sheet-guide-text").textContent = text;
    document.getElementById("sheet-guide-face").textContent = emoji;
  }

  function switchView(viewId) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(viewId)?.classList.add("active");
    document.getElementById("btn-view-home").classList.toggle("active", viewId === "view-home");
    document.getElementById("btn-view-sheet").classList.toggle("active", viewId === "view-sheet");
    document.getElementById("btn-view-summary").classList.toggle("active", viewId === "view-summary");

    if (viewId === "view-home") renderHome();
    if (viewId === "view-sheet") renderSheetWorkspace();
    if (viewId === "view-summary") renderSummary();
  }

  function renderHome() {
    document.getElementById("home-modes-grid").innerHTML = MODES.map((m) => {
      const sel = state.modeId === m.id;
      const ms = MISSIONS.filter((x) => x.mode === m.id);
      const done = ms.filter((x) => state.completedIds.includes(x.id)).length;
      return `
        <div class="mode-card ${sel ? "selected" : ""}" data-mode="${m.id}">
          <div style="font-weight:800;color:#15803d;">${m.name}</div>
          <p class="muted" style="font-size:0.82rem;">${m.desc}</p>
          <div style="font-size:0.78rem;font-weight:700;color:#2563eb;margin-top:8px;">
            Hoàn thành: ${done}/${ms.length} nhiệm vụ
          </div>
        </div>
      `;
    }).join("");

    document.querySelectorAll(".mode-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.modeId = card.dataset.mode;
        const firstM = MISSIONS.find((x) => x.mode === state.modeId);
        if (firstM) loadMission(firstM.id, false);
        saveState();
        renderHome();
        setGuide("Đã chọn chế độ!", `Chế độ "${MODES.find((x) => x.id === state.modeId)?.name}" sẵn sàng. Nhấn BẮT ĐẦU nhé!`, "🤩");
      });
    });

    const level = Math.floor(state.xp / 200) + 1;
    document.getElementById("home-stats-grid").innerHTML = `
      <div class="stat-box"><span>Cấp độ hiện tại</span><strong>Cấp ${level}</strong></div>
      <div class="stat-box"><span>Điểm kinh nghiệm (XP)</span><strong>${state.xp} XP</strong></div>
      <div class="stat-box"><span>Nhiệm vụ đã xong</span><strong>${state.completedIds.length}/${MISSIONS.length}</strong></div>
      <div class="stat-box"><span>Biểu đồ đã tạo</span><strong>${state.chartCount}</strong></div>
    `;

    document.getElementById("home-badges-grid").innerHTML = BADGES.map((b) => {
      const ok = b.check(state);
      return `<span class="badge-pill ${ok ? "on" : ""}">${ok ? "🏅" : "🔒"} ${b.name}</span>`;
    }).join("");
  }

  function getCurrentMission() {
    return MISSIONS.find((m) => m.id === state.missionId) || MISSIONS[0];
  }

  function loadMission(missionId, applySeed = true) {
    const m = MISSIONS.find((x) => x.id === missionId) || MISSIONS[0];
    state.missionId = m.id;
    state.modeId = m.mode;
    visitedCells = new Set([state.activeRef]);
    if (applySeed) {
      const sh = currentSheet();
      sh.raw = { ...(m.seed || {}) };
      sh.styles = {};
      undoStack = [JSON.stringify(state.sheets)];
      redoStack = [];
    }
    document.getElementById("task-hint-panel").hidden = true;
    saveState();
  }

  function buildVerificationContext() {
    const sh = currentSheet();
    const evalMap = evaluateSheetValues(sh);
    return {
      rawMap: sh.raw,
      evalMap,
      styles: sh.styles,
      activeRef: state.activeRef,
      visitedCells,
      sortedCount: state.sortedCount,
      filteredCount: state.filteredCount,
      lastChartType: state.lastChartType,
      chartCount: state.chartCount
    };
  }

  function updateMissionChecklist() {
    const mission = getCurrentMission();
    const ctx = buildVerificationContext();
    const items = mission.verify(ctx);

    let score = 0;
    document.getElementById("task-steps-list").innerHTML = items.map((it) => {
      if (it.ok) score += it.pts;
      return `<li class="${it.ok ? "done" : ""}">${it.ok ? "✅" : "⬜"} ${it.label} (${it.pts}đ)</li>`;
    }).join("");

    const pct = Math.min(100, score);
    document.getElementById("task-progress-fill").style.width = `${pct}%`;
    document.getElementById("task-progress-pct").textContent = `Tiến độ: ${pct}%`;
    document.getElementById("task-live-score").textContent = `Điểm: ${score}/100`;
  }

  function setFeedback(msg, isOk = false) {
    const box = document.getElementById("feedback-card");
    box.style.borderColor = isOk ? "#16a34a" : "#2563eb";
    document.getElementById("feedback-text").textContent = msg;
  }

  function renderSheetWorkspace() {
    const mission = getCurrentMission();
    const modeObj = MODES.find((m) => m.id === mission.mode) || MODES[0];

    document.getElementById("task-mode-label").textContent = modeObj.name;
    document.getElementById("task-heading").textContent = mission.title;
    document.getElementById("task-description").textContent = mission.desc;

    document.getElementById("mission-pills-bar").innerHTML = MISSIONS.map((m, i) => {
      const isAct = m.id === mission.id;
      const isDone = state.completedIds.includes(m.id);
      return `<button type="button" class="m-chip-btn ${isAct ? "active" : ""} ${isDone ? "done" : ""}" data-mid="${m.id}">
        ${isDone ? "✓ " : ""}NV ${i + 1}
      </button>`;
    }).join("");

    document.querySelectorAll(".m-chip-btn").forEach((b) => {
      b.addEventListener("click", () => {
        loadMission(b.dataset.mid, true);
        renderSheetWorkspace();
        setGuide("Nhiệm vụ mới!", `Bắt đầu ${getCurrentMission().title}. Chúc bạn làm tốt!`, "😊");
      });
    });

    renderSheetTabs();
    renderGridTable();
    syncFormulaBar();
    updateMissionChecklist();
  }

  function renderSheetTabs() {
    const list = document.getElementById("sheet-tabs-list");
    list.innerHTML = state.sheets.map((s, idx) => `
      <button type="button" class="sheet-tab-btn ${idx === state.activeSheetIdx ? "active" : ""}" data-sidx="${idx}">${s.name}</button>
    `).join("");

    list.querySelectorAll(".sheet-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSheetIdx = Number(btn.dataset.sidx);
        saveState();
        renderSheetWorkspace();
      });
    });
  }

  function renderGridTable() {
    const sh = currentSheet();
    const evalMap = evaluateSheetValues(sh);
    const rangeCells = new Set(expandRange(state.rangeStart, state.rangeEnd));
    const kw = String(state.filterKeyword || "").trim().toLowerCase();

    const table = document.getElementById("spreadsheet-table");
    let html = "<thead><tr><th></th>";
    COLS.forEach((c) => {
      const w = sh.colWidths?.[c] || 104;
      html += `<th style="width:${w}px;min-width:${w}px;">${c}<div class="col-resizer" data-col="${c}"></div></th>`;
    });
    html += "</tr></thead><tbody>";

    for (let r = 1; r <= ROWS_COUNT; r++) {
      const h = sh.rowHeights?.[r] || 32;
      const rowText = COLS.map((c) => String(evalMap[`${c}${r}`] ?? "")).join(" ").toLowerCase();
      if (kw && r > 1 && !rowText.includes(kw)) continue;

      html += `<tr style="height:${h}px;"><th style="height:${h}px;">${r}<div class="row-resizer" data-row="${r}"></div></th>`;
      COLS.forEach((c) => {
        const ref = `${c}${r}`;
        const st = sh.styles?.[ref] || {};
        const disp = formatDisplayValue(evalMap[ref], st);
        const isSel = state.activeRef === ref;
        const inRng = rangeCells.has(ref);

        const cssRules = [
          st.fontFamily ? `font-family:${st.fontFamily}` : "",
          st.fontSize ? `font-size:${st.fontSize}px` : "",
          st.bold ? "font-weight:700" : "",
          st.italic ? "font-style:italic" : "",
          st.underline ? "text-decoration:underline" : "",
          st.color ? `color:${st.color}` : "",
          st.bg ? `background:${st.bg}` : "",
          st.align ? `text-align:${st.align}` : ""
        ].filter(Boolean).join(";");

        html += `<td class="cell-td ${isSel ? "selected" : ""} ${inRng ? "in-range" : ""} ${st.bordered ? "bordered" : ""}" data-ref="${ref}" style="${cssRules}">${disp}</td>`;
      });
      html += "</tr>";
    }
    html += "</tbody>";
    table.innerHTML = html;

    table.querySelectorAll(".cell-td").forEach((td) => {
      const ref = td.dataset.ref;
      td.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        isDraggingRange = true;
        state.activeRef = ref;
        state.rangeStart = ref;
        state.rangeEnd = ref;
        visitedCells.add(ref);
        renderGridTable();
        syncFormulaBar();
        updateMissionChecklist();
      });

      td.addEventListener("mouseenter", () => {
        if (!isDraggingRange) return;
        state.rangeEnd = ref;
        renderGridTable();
      });

      td.addEventListener("dblclick", () => {
        openInlineEditor(td, ref);
      });
    });

    window.addEventListener("mouseup", () => { isDraggingRange = false; }, { once: true });

    /* Đổi độ rộng cột */
    table.querySelectorAll(".col-resizer").forEach((rz) => {
      rz.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        const col = rz.dataset.col;
        const startX = e.clientX;
        const startW = sh.colWidths[col] || 104;
        const onMove = (ev) => {
          sh.colWidths[col] = Math.max(64, startW + (ev.clientX - startX));
          renderGridTable();
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          saveState();
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
    });

    /* Đổi chiều cao hàng */
    table.querySelectorAll(".row-resizer").forEach((rz) => {
      rz.addEventListener("mousedown", (e) => {
        e.stopPropagation();
        const row = Number(rz.dataset.row);
        const startY = e.clientY;
        const startH = sh.rowHeights[row] || 32;
        const onMove = (ev) => {
          sh.rowHeights[row] = Math.max(26, startH + (ev.clientY - startY));
          renderGridTable();
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          saveState();
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
    });
  }

  function openInlineEditor(td, ref) {
    const sh = currentSheet();
    const inp = document.createElement("input");
    inp.type = "text";
    inp.className = "cell-editor-input";
    inp.value = sh.raw[ref] ?? "";
    td.innerHTML = "";
    td.appendChild(inp);
    inp.focus();

    const commit = () => {
      snapshotUndo();
      const val = inp.value;
      if (val.trim() === "") delete sh.raw[ref];
      else sh.raw[ref] = val;
      if (val.trim().startsWith("=")) state.formulaCount += 1;
      saveState();
      renderGridTable();
      syncFormulaBar();
      updateMissionChecklist();
      setFeedback(`Đã cập nhật ô ${ref}.`, true);
    };

    inp.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); commit(); }
      if (ev.key === "Escape") { renderGridTable(); }
    });
    inp.addEventListener("blur", commit);
  }

  function syncFormulaBar() {
    const sh = currentSheet();
    const evalMap = evaluateSheetValues(sh);
    document.getElementById("active-cell-ref").textContent = state.activeRef;
    const fInp = document.getElementById("formula-input");
    fInp.value = sh.raw[state.activeRef] ?? "";
    const curEval = evalMap[state.activeRef];
    document.getElementById("formula-result-preview").textContent =
      `Kết quả: ${curEval === "" || curEval === undefined ? "-" : curEval}`;
  }

  function applyStyleToRange(mutator) {
    snapshotUndo();
    const sh = currentSheet();
    const cells = expandRange(state.rangeStart, state.rangeEnd);
    cells.forEach((ref) => {
      sh.styles[ref] = { ...(sh.styles[ref] || {}) };
      mutator(sh.styles[ref], ref);
    });
    saveState();
    renderGridTable();
    updateMissionChecklist();
    setFeedback(`Đã áp dụng định dạng lên vùng ${state.rangeStart}:${state.rangeEnd}.`, true);
  }

  function drawChart(type) {
    const sh = currentSheet();
    const evalMap = evaluateSheetValues(sh);
    const cells = expandRange(state.rangeStart, state.rangeEnd);

    const rowsMap = new Map();
    cells.forEach((ref) => {
      const p = parseRef(ref);
      if (!p) return;
      if (!rowsMap.has(p.row)) rowsMap.set(p.row, { label: "", val: null });
      const entry = rowsMap.get(p.row);
      const v = evalMap[ref];
      if (v !== "" && v !== undefined) {
        if (!Number.isNaN(Number(v)) && p.colIdx > 0) entry.val = Number(v);
        else if (!entry.label) entry.label = String(v);
      }
    });

    let pairs = Array.from(rowsMap.values()).filter((x) => x.val !== null && !Number.isNaN(x.val));
    if (!pairs.length) {
      for (let r = 2; r <= 6; r++) {
        const lbl = evalMap[`A${r}`];
        const num = Number(evalMap[`B${r}`]);
        if (String(lbl || "").trim() && !Number.isNaN(num) && String(evalMap[`B${r}`] || "").trim() !== "") {
          pairs.push({ label: String(lbl), val: num });
        }
      }
    }

    if (!pairs.length) {
      setFeedback("Không tìm thấy dữ liệu số để vẽ biểu đồ. Hãy nhập nhãn và số liệu trước nhé!", false);
      return;
    }

    const card = document.getElementById("chart-card");
    card.hidden = false;
    const canvas = document.getElementById("chart-canvas");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const palette = ["#2563eb", "#16a34a", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4"];
    document.getElementById("chart-title").textContent =
      `Biểu đồ ${type === "bar" ? "Cột" : type === "line" ? "Đường" : "Tròn"}`;

    if (type === "pie") {
      const total = pairs.reduce((s, x) => s + x.val, 0) || 1;
      let startAng = 0;
      const cx = 140, cy = 120, rad = 82;
      pairs.forEach((p, idx) => {
        const slice = (p.val / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rad, startAng, startAng + slice);
        ctx.closePath();
        ctx.fillStyle = palette[idx % palette.length];
        ctx.fill();
        startAng += slice;

        ctx.fillStyle = palette[idx % palette.length];
        ctx.fillRect(265, 32 + idx * 28, 14, 14);
        ctx.fillStyle = "#0f172a";
        ctx.font = "12px 'Be Vietnam Pro', sans-serif";
        ctx.fillText(`${p.label}: ${p.val} (${Math.round((p.val / total) * 100)}%)`, 286, 44 + idx * 28);
      });
    } else {
      const maxVal = Math.max(...pairs.map((x) => x.val), 1);
      const baseY = 195, maxH = 145;
      const stepX = Math.max(60, Math.floor(460 / pairs.length));

      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.moveTo(45, 30);
      ctx.lineTo(45, baseY);
      ctx.lineTo(535, baseY);
      ctx.stroke();

      if (type === "bar") {
        pairs.forEach((p, i) => {
          const barH = Math.round((p.val / maxVal) * maxH);
          const x = 65 + i * stepX;
          const y = baseY - barH;
          ctx.fillStyle = palette[i % palette.length];
          ctx.fillRect(x, y, 36, barH);
          ctx.fillStyle = "#0f172a";
          ctx.font = "11px 'Be Vietnam Pro', sans-serif";
          ctx.fillText(String(p.val), x + 4, y - 5);
          ctx.fillText(p.label.slice(0, 10), x, baseY + 16);
        });
      } else {
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        pairs.forEach((p, i) => {
          const x = 75 + i * stepX;
          const y = baseY - Math.round((p.val / maxVal) * maxH);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        pairs.forEach((p, i) => {
          const x = 75 + i * stepX;
          const y = baseY - Math.round((p.val / maxVal) * maxH);
          ctx.fillStyle = "#16a34a";
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#0f172a";
          ctx.font = "11px 'Be Vietnam Pro', sans-serif";
          ctx.fillText(`${p.label} (${p.val})`, x - 18, baseY + 18);
        });
      }
    }

    const topItem = [...pairs].sort((a, b) => b.val - a.val)[0];
    document.getElementById("chart-insight").textContent =
      `Nhận xét nhanh: Giá trị cao nhất là "${topItem.label}" với ${topItem.val}.`;

    state.chartCount += 1;
    state.lastChartType = type;
    saveState();
    updateMissionChecklist();
    setFeedback("Đã vẽ biểu đồ thành công từ dữ liệu bảng tính!", true);
  }

  function checkCurrentMission() {
    const mission = getCurrentMission();
    const ctx = buildVerificationContext();
    const results = mission.verify(ctx);

    const passed = [];
    const issues = [];
    let total = 0;
    results.forEach((r) => {
      if (r.ok) {
        total += r.pts;
        passed.push(`${r.label} (+${r.pts}đ)`);
      } else {
        issues.push(`Chưa đạt: ${r.label}`);
      }
    });

    if (total < 60) {
      setGuide("Thử lại nhé!", "Bạn chưa hoàn thành đủ yêu cầu của nhiệm vụ. Xem danh sách bước và nhấn Gợi ý nếu cần.", "🤔");
      setFeedback(`Điểm hiện tại ${total}/100 chưa đạt ngưỡng 60 điểm. Hãy chỉnh sửa trực tiếp trên bảng tính rồi kiểm tra lại.`, false);
      return;
    }

    const score = Math.min(100, total);
    const data20 = Math.min(20, Math.round((score / 100) * 20));
    const formula30 = Math.min(30, Math.round((score / 100) * 30));
    const fmt15 = Math.min(15, Math.round((score / 100) * 15));
    const proc15 = Math.min(15, Math.round((score / 100) * 15));
    const done10 = 10;
    const lay10 = Math.max(0, score - data20 - formula30 - fmt15 - proc15 - done10);

    let medal = "🥉 Huy chương Đồng";
    if (score >= 90) medal = "🥇 Huy chương Vàng";
    else if (score >= 75) medal = "🥈 Huy chương Bạc";

    if (!state.completedIds.includes(mission.id)) {
      state.completedIds.push(mission.id);
      state.xp += Math.round(score / 2);
    }

    state.lastSummary = {
      missionId: mission.id,
      title: mission.title,
      score,
      medal,
      rubric: { data20, formula30, fmt15, proc15, done10, lay10 },
      passed,
      issues: issues.length ? issues : ["Tuyệt vời! Bạn đã hoàn thành xuất sắc mọi tiêu chí."]
    };

    saveState();
    setGuide("Xuất sắc quá!", `Bạn đạt ${score}/100 điểm (${medal}) ở ${mission.title}!`, "🎉");
    toast(`🎉 Hoàn thành ${mission.title} (${score}/100)`);
    switchView("view-summary");
  }

  function renderSummary() {
    const s = state.lastSummary;
    if (!s) return;
    document.getElementById("sum-mission-title").textContent = s.title;
    document.getElementById("sum-medal-line").textContent = s.medal;
    document.getElementById("sum-total-score").textContent = `${s.score}/100`;

    document.getElementById("sum-rubric-grid").innerHTML = `
      <div class="rubric-card"><span>Nhập dữ liệu (20đ)</span><strong>${s.rubric.data20}/20</strong></div>
      <div class="rubric-card"><span>Công thức (30đ)</span><strong>${s.rubric.formula30}/30</strong></div>
      <div class="rubric-card"><span>Định dạng (15đ)</span><strong>${s.rubric.fmt15}/15</strong></div>
      <div class="rubric-card"><span>Xử lý dữ liệu (15đ)</span><strong>${s.rubric.proc15}/15</strong></div>
      <div class="rubric-card"><span>Hoàn thành (10đ)</span><strong>${s.rubric.done10}/10</strong></div>
      <div class="rubric-card"><span>Trình bày (10đ)</span><strong>${s.rubric.lay10}/10</strong></div>
    `;

    document.getElementById("sum-done-list").innerHTML = s.passed.map((x) => `<li>${x}</li>`).join("") || "<li>Chưa có</li>";
    document.getElementById("sum-fix-list").innerHTML = s.issues.map((x) => `<li>${x}</li>`).join("");
  }

  function exportCsv() {
    const sh = currentSheet();
    const evalMap = evaluateSheetValues(sh);
    const lines = [];
    for (let r = 1; r <= ROWS_COUNT; r++) {
      const rowVals = COLS.map((c) => {
        const v = String(evalMap[`${c}${r}`] ?? "");
        return `"${v.replace(/"/g, '""')}"`;
      });
      if (rowVals.some((x) => x !== '""')) lines.push(rowVals.join(","));
    }
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sh.name.replace(/\s+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Đã xuất bảng tính dưới dạng CSV!");
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    elapsedSec = 0;
    const renderT = () => {
      const m = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
      const s = String(elapsedSec % 60).padStart(2, "0");
      const el = document.getElementById("task-timer-label");
      if (el) el.textContent = `⏱ ${m}:${s}`;
    };
    renderT();
    timerInterval = setInterval(() => {
      elapsedSec += 1;
      renderT();
    }, 1000);
  }

  function bindEvents() {
    document.getElementById("nav-brand-home").addEventListener("click", () => switchView("view-home"));
    document.getElementById("btn-view-home").addEventListener("click", () => switchView("view-home"));
    document.getElementById("btn-view-sheet").addEventListener("click", () => {
      switchView("view-sheet");
      startTimer();
    });
    document.getElementById("btn-view-summary").addEventListener("click", () => switchView("view-summary"));

    document.getElementById("btn-start-game").addEventListener("click", () => {
      loadMission(state.missionId, true);
      switchView("view-sheet");
      startTimer();
      setGuide("Bắt đầu nào!", `Bạn đang ở ${getCurrentMission().title}. Nhấn đúp vào ô hoặc gõ vào thanh công thức để nhập liệu.`, "🚀");
    });

    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      renderHome();
      switchView("view-home");
      toast("Đã đặt lại toàn bộ tiến trình!");
    });

    /* Thanh công thức */
    const fInp = document.getElementById("formula-input");
    fInp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        snapshotUndo();
        const sh = currentSheet();
        const val = fInp.value;
        if (val.trim() === "") delete sh.raw[state.activeRef];
        else sh.raw[state.activeRef] = val;
        if (val.trim().startsWith("=")) state.formulaCount += 1;
        saveState();
        renderGridTable();
        syncFormulaBar();
        updateMissionChecklist();
        setFeedback(`Đã cập nhật ô ${state.activeRef} từ thanh công thức.`, true);
      }
    });

    /* Thanh công cụ thao tác */
    document.getElementById("btn-new-sheet-data").addEventListener("click", () => {
      snapshotUndo();
      currentSheet().raw = {};
      currentSheet().styles = {};
      saveState();
      renderGridTable();
      syncFormulaBar();
      updateMissionChecklist();
      toast("Đã tạo bảng tính trống mới");
    });

    document.getElementById("btn-undo").addEventListener("click", () => {
      if (!undoStack.length) return;
      redoStack.push(JSON.stringify(state.sheets));
      state.sheets = JSON.parse(undoStack.pop());
      saveState();
      renderGridTable();
      syncFormulaBar();
      updateMissionChecklist();
    });

    document.getElementById("btn-redo").addEventListener("click", () => {
      if (!redoStack.length) return;
      undoStack.push(JSON.stringify(state.sheets));
      state.sheets = JSON.parse(redoStack.pop());
      saveState();
      renderGridTable();
      syncFormulaBar();
      updateMissionChecklist();
    });

    document.getElementById("btn-clear-cells").addEventListener("click", () => {
      snapshotUndo();
      const sh = currentSheet();
      expandRange(state.rangeStart, state.rangeEnd).forEach((r) => delete sh.raw[r]);
      saveState();
      renderGridTable();
      syncFormulaBar();
      updateMissionChecklist();
      toast("Đã xóa nội dung vùng ô đã chọn");
    });

    document.getElementById("btn-export-csv").addEventListener("click", exportCsv);

    document.getElementById("sel-font-family").addEventListener("change", (e) => {
      applyStyleToRange((st) => { st.fontFamily = e.target.value; });
    });
    document.getElementById("sel-font-size").addEventListener("change", (e) => {
      applyStyleToRange((st) => { st.fontSize = e.target.value; });
    });

    document.querySelectorAll(".tool-btn[data-fmt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fmt = btn.dataset.fmt;
        applyStyleToRange((st) => { st[fmt] = !st[fmt]; });
      });
    });

    document.getElementById("inp-text-color").addEventListener("input", (e) => {
      applyStyleToRange((st) => { st.color = e.target.value; });
    });
    document.getElementById("inp-bg-color").addEventListener("input", (e) => {
      applyStyleToRange((st) => { st.bg = e.target.value; });
    });

    document.querySelectorAll(".tool-btn[data-align]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const al = btn.dataset.align;
        applyStyleToRange((st) => { st.align = al; });
      });
    });

    document.getElementById("btn-toggle-border").addEventListener("click", () => {
      applyStyleToRange((st) => { st.bordered = !st.bordered; });
    });

    document.getElementById("btn-dec-add").addEventListener("click", () => {
      applyStyleToRange((st) => {
        const cur = typeof st.decimals === "number" ? st.decimals : 0;
        st.decimals = Math.min(4, cur + 1);
      });
    });
    document.getElementById("btn-dec-sub").addEventListener("click", () => {
      applyStyleToRange((st) => {
        const cur = typeof st.decimals === "number" ? st.decimals : 2;
        st.decimals = Math.max(0, cur - 1);
      });
    });

    document.getElementById("sel-num-fmt").addEventListener("change", (e) => {
      applyStyleToRange((st) => { st.numFmt = e.target.value; });
    });

    /* Sắp xếp tăng/giảm dần theo cột đang chọn */
    const sortBySelectedCol = (asc) => {
      snapshotUndo();
      const sh = currentSheet();
      const col = (parseRef(state.activeRef) || parseRef("B2")).col;
      const rows = [];
      for (let r = 2; r <= ROWS_COUNT; r++) {
        const rowObj = {};
        COLS.forEach((c) => {
          rowObj[c] = sh.raw[`${c}${r}`];
        });
        if (Object.values(rowObj).some((v) => v !== undefined && String(v).trim() !== "")) {
          rows.push(rowObj);
        }
      }
      rows.sort((a, b) => {
        const va = a[col] ?? "";
        const vb = b[col] ?? "";
        const na = Number(va), nb = Number(vb);
        if (!Number.isNaN(na) && !Number.isNaN(nb) && String(va).trim() !== "" && String(vb).trim() !== "") {
          return asc ? na - nb : nb - na;
        }
        return asc ? String(va).localeCompare(String(vb), "vi") : String(vb).localeCompare(String(va), "vi");
      });
      for (let r = 2; r <= ROWS_COUNT; r++) {
        COLS.forEach((c) => delete sh.raw[`${c}${r}`]);
      }
      rows.forEach((rowObj, idx) => {
        const targetRow = idx + 2;
        COLS.forEach((c) => {
          if (rowObj[c] !== undefined) sh.raw[`${c}${targetRow}`] = rowObj[c];
        });
      });
      state.sortedCount += 1;
      saveState();
      renderGridTable();
      updateMissionChecklist();
      setFeedback(`Đã sắp xếp cột ${col} theo thứ tự ${asc ? "tăng dần" : "giảm dần"}.`, true);
    };

    document.getElementById("btn-sort-asc").addEventListener("click", () => sortBySelectedCol(true));
    document.getElementById("btn-sort-desc").addEventListener("click", () => sortBySelectedCol(false));

    document.getElementById("inp-filter-kw").addEventListener("input", (e) => {
      state.filterKeyword = e.target.value;
      if (state.filterKeyword.trim()) state.filteredCount += 1;
      renderGridTable();
      updateMissionChecklist();
    });

    document.getElementById("btn-clear-filter").addEventListener("click", () => {
      state.filterKeyword = "";
      document.getElementById("inp-filter-kw").value = "";
      renderGridTable();
    });

    document.getElementById("btn-make-chart").addEventListener("click", () => {
      drawChart(document.getElementById("sel-chart-type").value);
    });
    document.getElementById("btn-hide-chart").addEventListener("click", () => {
      document.getElementById("chart-card").hidden = true;
    });

    /* Trang tính mới & Đổi tên */
    document.getElementById("btn-add-sheet").addEventListener("click", () => {
      const nextNum = state.sheets.length + 1;
      state.sheets.push(makeEmptySheet(`Trang ${nextNum}`));
      state.activeSheetIdx = state.sheets.length - 1;
      saveState();
      renderSheetWorkspace();
      toast(`Đã thêm Trang ${nextNum}`);
    });

    document.getElementById("btn-rename-sheet").addEventListener("click", () => {
      const sh = currentSheet();
      const newName = prompt("Nhập tên mới cho trang tính:", sh.name);
      if (newName && newName.trim()) {
        sh.name = newName.trim().slice(0, 20);
        saveState();
        renderSheetTabs();
        toast("Đã đổi tên trang tính");
      }
    });

    /* Sao chép (Ctrl+C) & Dán (Ctrl+V) */
    document.addEventListener("keydown", (e) => {
      if (document.activeElement && ["INPUT", "SELECT"].includes(document.activeElement.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
        const sh = currentSheet();
        clipboardData = {};
        expandRange(state.rangeStart, state.rangeEnd).forEach((r) => {
          clipboardData[r] = sh.raw[r];
        });
        toast("Đã sao chép vùng ô");
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v" && clipboardData) {
        snapshotUndo();
        const sh = currentSheet();
        const srcKeys = Object.keys(clipboardData);
        const baseSrc = parseRef(srcKeys[0]);
        const baseDst = parseRef(state.activeRef);
        if (baseSrc && baseDst) {
          srcKeys.forEach((k) => {
            const p = parseRef(k);
            const dc = baseDst.colIdx + (p.colIdx - baseSrc.colIdx);
            const dr = baseDst.row + (p.row - baseSrc.row);
            if (dc >= 0 && dc < COLS.length && dr >= 1 && dr <= ROWS_COUNT) {
              const targetRef = `${COLS[dc]}${dr}`;
              if (clipboardData[k] !== undefined) sh.raw[targetRef] = clipboardData[k];
            }
          });
          saveState();
          renderGridTable();
          syncFormulaBar();
          updateMissionChecklist();
          toast("Đã dán dữ liệu");
        }
      }
    });

    /* Gợi ý, Chơi lại, Kiểm tra kết quả */
    document.getElementById("btn-task-hint").addEventListener("click", () => {
      const hp = document.getElementById("task-hint-panel");
      hp.textContent = `💡 Gợi ý: ${getCurrentMission().hint}`;
      hp.hidden = false;
      setGuide("Gợi ý cho bạn", getCurrentMission().hint, "💡");
    });

    document.getElementById("btn-task-restart").addEventListener("click", () => {
      loadMission(getCurrentMission().id, true);
      startTimer();
      renderSheetWorkspace();
      setGuide("Làm mới nhiệm vụ", "Đã đặt lại bảng tính về trạng thái ban đầu của nhiệm vụ.", "🔄");
      toast("Đã chơi lại nhiệm vụ");
    });

    document.getElementById("btn-task-check").addEventListener("click", checkCurrentMission);

    document.getElementById("btn-sum-retry").addEventListener("click", () => {
      loadMission(getCurrentMission().id, true);
      switchView("view-sheet");
      startTimer();
    });

    document.getElementById("btn-sum-next").addEventListener("click", () => {
      const idx = MISSIONS.findIndex((m) => m.id === getCurrentMission().id);
      const next = MISSIONS[(idx + 1) % MISSIONS.length];
      loadMission(next.id, true);
      switchView("view-sheet");
      startTimer();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    bindEvents();
    renderHome();
  });
})();