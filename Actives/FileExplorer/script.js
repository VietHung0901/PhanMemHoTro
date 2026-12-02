/**
 * ============================================================================
 * 1. DANH MỤC ĐỊNH DẠNG TỆP & CẤU HÌNH 4 MÀN CHƠI (CHẾ ĐỘ 1 -> 4)
 * ============================================================================
 */
const FILE_TYPE_SPECS = {
    ".jpg":  { category: "Hình ảnh",       icon: "🖼️", desc: ".jpg là định dạng ảnh phổ biến dùng cho ảnh chụp và hình vẽ." },
    ".png":  { category: "Hình ảnh",       icon: "🖼️", desc: ".png là định dạng ảnh sắc nét, thường hỗ trợ nền trong suốt." },
    ".docx": { category: "Văn bản",        icon: "📄", desc: ".docx là tệp văn bản soạn thảo (như bài tập, báo cáo chữ)." },
    ".txt":  { category: "Văn bản thuần",  icon: "📃", desc: ".txt là tệp văn bản thuần túy chỉ chứa chữ và ký tự đơn giản." },
    ".mp3":  { category: "Âm thanh",       icon: "🎵", desc: ".mp3 là định dạng tệp âm thanh, bài hát hoặc bản ghi âm." },
    ".mp4":  { category: "Video",          icon: "🎬", desc: ".mp4 là định dạng tệp video chứa cả hình ảnh chuyển động và âm thanh." },
    ".pptx": { category: "Bài trình chiếu", icon: "📊", desc: ".pptx là tệp trang trình chiếu dùng để thuyết trình, bài giảng." },
    ".xlsx": { category: "Bảng tính",      icon: "📈", desc: ".xlsx là tệp bảng tính lưu dữ liệu dạng hàng, cột và công thức." }
};

const TYPE_CHOICES = [
    "Hình ảnh",
    "Văn bản",
    "Văn bản thuần",
    "Âm thanh",
    "Video",
    "Bài trình chiếu",
    "Bảng tính"
];

const STAGES_DATA = [
    {
        id: 1,
        name: "Màn 1: Làm quen với tệp và thư mục",
        difficulty: "Dễ · Chế độ 1: Dọn dẹp máy tính",
        summary: "Kéo các tệp hình ảnh và văn bản bị lộn xộn vào đúng thư mục đích.",
        initialFolders: [
            { id: "root", name: "May_Tinh_Cua_Em", parentId: null },
            { id: "f_hinhanh", name: "Hình ảnh", parentId: "root" },
            { id: "f_tailieu", name: "Tài liệu", parentId: "root" }
        ],
        initialFiles: [
            { id: "file_1", name: "Anh_lop.jpg", parentId: "root", classifiedType: null, note: "Ảnh chụp tập thể lớp" },
            { id: "file_2", name: "Phong_canh.png", parentId: "root", classifiedType: null, note: "Hình vẽ phong cảnh" },
            { id: "file_3", name: "Bai_tap.docx", parentId: "root", classifiedType: null, note: "Bài tập môn Tin học" },
            { id: "file_4", name: "Ghi_nho.txt", parentId: "root", classifiedType: null, note: "Ghi chú ngắn gọn" }
        ],
        tasks: [
            {
                id: "s1_t1",
                modeLabel: "Chế độ 1: Dọn dẹp máy tính",
                title: "Đưa tất cả tệp hình ảnh (.jpg, .png) vào thư mục 'Hình ảnh'",
                guide: "Nhấn giữ và kéo tệp Anh_lop.jpg và Phong_canh.png thả vào thư mục 'Hình ảnh'.",
                hint: "Tệp có đuôi .jpg và .png là tệp hình ảnh. Hãy kéo chúng vào thư mục 'Hình ảnh' nhé!",
                check: (state) => {
                    const f1 = state.files.find(f => f.id === "file_1");
                    const f2 = state.files.find(f => f.id === "file_2");
                    return f1?.parentId === "f_hinhanh" && f2?.parentId === "f_hinhanh";
                },
                checklistText: "Chuyển Anh_lop.jpg & Phong_canh.png vào 'Hình ảnh'"
            },
            {
                id: "s1_t2",
                modeLabel: "Chế độ 1: Dọn dẹp máy tính",
                title: "Đưa tất cả tệp văn bản (.docx, .txt) vào thư mục 'Tài liệu'",
                guide: "Kéo tệp Bai_tap.docx và Ghi_nho.txt thả vào thư mục 'Tài liệu'.",
                hint: "Tệp .docx và .txt là tệp văn bản. Hãy kéo chúng vào thư mục 'Tài liệu'!",
                check: (state) => {
                    const f3 = state.files.find(f => f.id === "file_3");
                    const f4 = state.files.find(f => f.id === "file_4");
                    return f3?.parentId === "f_tailieu" && f4?.parentId === "f_tailieu";
                },
                checklistText: "Chuyển Bai_tap.docx & Ghi_nho.txt vào 'Tài liệu'"
            }
        ]
    },
    {
        id: 2,
        name: "Màn 2: Phân loại nhiều định dạng tệp",
        difficulty: "Trung bình · Chế độ 1 & 2",
        summary: "Dọn dẹp 4 nhóm tệp vào thư mục và nhận diện đúng loại dữ liệu từng định dạng.",
        initialFolders: [
            { id: "root", name: "May_Tinh_Cua_Em", parentId: null },
            { id: "f_tailieu", name: "Tài liệu", parentId: "root" },
            { id: "f_hinhanh", name: "Hình ảnh", parentId: "root" },
            { id: "f_amnhac", name: "Âm nhạc", parentId: "root" },
            { id: "f_video", name: "Video", parentId: "root" }
        ],
        initialFiles: [
            { id: "file_201", name: "Bai_giang.pptx", parentId: "root", classifiedType: null, note: "Bài trình chiếu trên lớp" },
            { id: "file_202", name: "Bang_diem.xlsx", parentId: "root", classifiedType: null, note: "Bảng thống kê điểm" },
            { id: "file_203", name: "Bai_hat.mp3", parentId: "root", classifiedType: null, note: "Bài hát thiếu nhi" },
            { id: "file_204", name: "Phim.mp4", parentId: "root", classifiedType: null, note: "Video hoạt hình ngắn" },
            { id: "file_205", name: "Hoa_sen.jpg", parentId: "root", classifiedType: null, note: "Ảnh hoa sen mùa hạ" }
        ],
        tasks: [
            {
                id: "s2_t1",
                modeLabel: "Chế độ 1: Dọn dẹp máy tính",
                title: "Đưa Bai_hat.mp3 vào 'Âm nhạc', Phim.mp4 vào 'Video' và Hoa_sen.jpg vào 'Hình ảnh'",
                guide: "Kéo từng tệp thả vào thư mục tương ứng trên màn hình chính hoặc cây thư mục bên trái.",
                hint: ".mp3 là âm thanh (thư mục Âm nhạc), .mp4 là video (thư mục Video), .jpg là hình ảnh (thư mục Hình ảnh).",
                check: (state) => {
                    const mp3 = state.files.find(f => f.id === "file_203")?.parentId === "f_amnhac";
                    const mp4 = state.files.find(f => f.id === "file_204")?.parentId === "f_video";
                    const jpg = state.files.find(f => f.id === "file_205")?.parentId === "f_hinhanh";
                    return mp3 && mp4 && jpg;
                },
                checklistText: "Kéo mp3, mp4, jpg vào đúng thư mục"
            },
            {
                id: "s2_t2",
                modeLabel: "Chế độ 2: Nhận diện định dạng tệp",
                title: "Nhận diện đúng loại dữ liệu cho Bai_giang.pptx và Bang_diem.xlsx",
                guide: "Nhấp chọn tệp Bai_giang.pptx hoặc Bang_diem.xlsx rồi bấm đúng loại dữ liệu trên bảng nhận diện.",
                hint: ".pptx thuộc nhóm 'Bài trình chiếu', còn .xlsx thuộc nhóm 'Bảng tính'.",
                check: (state) => {
                    const pptx = state.files.find(f => f.id === "file_201");
                    const xlsx = state.files.find(f => f.id === "file_202");
                    return pptx?.classifiedType === "Bài trình chiếu" && xlsx?.classifiedType === "Bảng tính";
                },
                checklistText: "Nhận diện đúng .pptx và .xlsx"
            }
        ]
    },
    {
        id: 3,
        name: "Màn 3: Đổi tên và sắp xếp dữ liệu",
        difficulty: "Khó · Chế độ 3: Đặt tên tệp thông minh",
        summary: "Đặt lại tên rõ ràng, dễ hiểu cho các tệp đặt tên mặc định và sắp xếp gọn gàng.",
        initialFolders: [
            { id: "root", name: "May_Tinh_Cua_Em", parentId: null },
            { id: "f_hinhanh", name: "Hình ảnh", parentId: "root" },
            { id: "f_tailieu", name: "Tài liệu", parentId: "root" },
            { id: "f_amnhac", name: "Âm nhạc", parentId: "root" }
        ],
        initialFiles: [
            { id: "file_301", name: "IMG_1234.jpg", parentId: "root", classifiedType: null, note: "Ảnh hoạt động ngoại khóa của lớp" },
            { id: "file_302", name: "New Document 1.docx", parentId: "root", classifiedType: null, note: "Bản nháp kể chuyện" },
            { id: "file_303", name: "Untitled.mp3", parentId: "root", classifiedType: null, note: "Bản thu âm bài hát" }
        ],
        tasks: [
            {
                id: "s3_t1",
                modeLabel: "Chế độ 3: Đặt tên tệp thông minh",
                title: "Đổi tên tệp 'IMG_1234.jpg' thành 'Anh_lop_hoc.jpg'",
                guide: "Nhấp chọn tệp IMG_1234.jpg, bấm nút '✏️ Đổi tên', nhập 'Anh_lop_hoc.jpg' và bấm 'Lưu tên'.",
                hint: "Giữ nguyên phần mở rộng .jpg ở cuối tên và không dùng ký tự đặc biệt.",
                check: (state) => {
                    return state.files.some(f => f.id === "file_301" && f.name === "Anh_lop_hoc.jpg");
                },
                checklistText: "Đổi IMG_1234.jpg → Anh_lop_hoc.jpg"
            },
            {
                id: "s3_t2",
                modeLabel: "Chế độ 3: Đặt tên tệp thông minh",
                title: "Đặt tên rõ ràng cho 2 tệp còn lại (giữ nguyên .docx và .mp3)",
                guide: "Chọn từng tệp New Document 1.docx và Untitled.mp3, bấm '✏️ Đổi tên' sang tên có nghĩa (ví dụ: Ke_chuyen.docx, Thu_am.mp3).",
                hint: "Tên mới cần có ít nhất 3 ký tự chữ/số, khác tên mặc định ban đầu và giữ đúng đuôi .docx / .mp3.",
                check: (state) => {
                    const doc = state.files.find(f => f.id === "file_302");
                    const mp3 = state.files.find(f => f.id === "file_303");
                    const docOk = doc && doc.name !== "New Document 1.docx" && doc.name.toLowerCase().endsWith(".docx") && doc.name.length > 6;
                    const mp3Ok = mp3 && mp3.name !== "Untitled.mp3" && mp3.name.toLowerCase().endsWith(".mp3") && mp3.name.length > 5;
                    return Boolean(docOk && mp3Ok);
                },
                checklistText: "Đổi tên rõ ràng cho tệp .docx và .mp3"
            },
            {
                id: "s3_t3",
                modeLabel: "Chế độ 1: Dọn dẹp máy tính",
                title: "Chuyển các tệp đã đổi tên vào đúng thư mục 'Hình ảnh', 'Tài liệu', 'Âm nhạc'",
                guide: "Kéo tệp ảnh vào 'Hình ảnh', tệp văn bản vào 'Tài liệu' và tệp âm thanh vào 'Âm nhạc'.",
                hint: "Hãy kiểm tra từng thư mục con xem các tệp đã nằm đúng chỗ chưa nhé.",
                check: (state) => {
                    const f1 = state.files.find(f => f.id === "file_301")?.parentId === "f_hinhanh";
                    const f2 = state.files.find(f => f.id === "file_302")?.parentId === "f_tailieu";
                    const f3 = state.files.find(f => f.id === "file_303")?.parentId === "f_amnhac";
                    return f1 && f2 && f3;
                },
                checklistText: "Đưa cả 3 tệp vào đúng thư mục"
            }
        ]
    },
    {
        id: 4,
        name: "Màn 4: Xây dựng cây thư mục hoàn chỉnh",
        difficulty: "Thử thách · Chế độ 4: Xây dựng cây thư mục",
        summary: "Tạo cây thư mục Hoc_Tap gồm Toan, Tieng_Viet, Tin_Hoc, Hinh_Anh và đưa tệp vào đúng nhánh.",
        initialFolders: [
            { id: "root", name: "May_Tinh_Cua_Em", parentId: null }
        ],
        initialFiles: [
            { id: "file_401", name: "On_tap_hinh_hoc.docx", parentId: "root", classifiedType: null, note: "Bài ôn tập Toán" },
            { id: "file_402", name: "Tap_lam_van.docx", parentId: "root", classifiedType: null, note: "Bài tập Tiếng Việt" },
            { id: "file_403", name: "Scratch_game.pptx", parentId: "root", classifiedType: null, note: "Dự án Tin học" },
            { id: "file_404", name: "So_do_tu_duy.png", parentId: "root", classifiedType: null, note: "Hình ảnh sơ đồ" }
        ],
        tasks: [
            {
                id: "s4_t1",
                modeLabel: "Chế độ 4: Xây dựng cây thư mục",
                title: "Tạo thư mục cha 'Hoc_Tap' trong thư mục gốc",
                guide: "Ở thư mục gốc May_Tinh_Cua_Em, bấm '📁+ Thư mục mới' và tạo thư mục tên 'Hoc_Tap'.",
                hint: "Đảm bảo em đang đứng ở thư mục gốc May_Tinh_Cua_Em khi tạo thư mục 'Hoc_Tap'.",
                check: (state) => {
                    return state.folders.some(f => f.name === "Hoc_Tap" && f.parentId === "root");
                },
                checklistText: "Tạo thư mục 'Hoc_Tap'"
            },
            {
                id: "s4_t2",
                modeLabel: "Chế độ 4: Xây dựng cây thư mục",
                title: "Tạo 4 thư mục con bên trong 'Hoc_Tap': Toan, Tieng_Viet, Tin_Hoc, Hinh_Anh",
                guide: "Nhấp đúp để mở thư mục 'Hoc_Tap', sau đó dùng '📁+ Thư mục mới' tạo đủ 4 thư mục con.",
                hint: "Tên 4 thư mục con cần chính xác: Toan, Tieng_Viet, Tin_Hoc, Hinh_Anh (nằm trong Hoc_Tap).",
                check: (state) => {
                    const hocTap = state.folders.find(f => f.name === "Hoc_Tap" && f.parentId === "root");
                    if (!hocTap) return false;
                    const required = ["Toan", "Tieng_Viet", "Tin_Hoc", "Hinh_Anh"];
                    return required.every(reqName =>
                        state.folders.some(f => f.parentId === hocTap.id && f.name === reqName)
                    );
                },
                checklistText: "Tạo Toan, Tieng_Viet, Tin_Hoc, Hinh_Anh"
            },
            {
                id: "s4_t3",
                modeLabel: "Chế độ 4: Xây dựng cây thư mục",
                title: "Di chuyển 4 tệp học tập vào đúng thư mục con tương ứng",
                guide: "Kéo On_tap_hinh_hoc.docx → Toan, Tap_lam_van.docx → Tieng_Viet, Scratch_game.pptx → Tin_Hoc, So_do_tu_duy.png → Hinh_Anh.",
                hint: "Mở thư mục 'Hoc_Tap' để thấy các thư mục con và kéo từng tệp thả vào đúng thư mục môn học.",
                check: (state) => {
                    const hocTap = state.folders.find(f => f.name === "Hoc_Tap" && f.parentId === "root");
                    if (!hocTap) return false;
                    const sub = (n) => state.folders.find(f => f.parentId === hocTap.id && f.name === n)?.id;
                    const idToan = sub("Toan");
                    const idTV = sub("Tieng_Viet");
                    const idTH = sub("Tin_Hoc");
                    const idHA = sub("Hinh_Anh");

                    return (
                        state.files.find(f => f.id === "file_401")?.parentId === idToan &&
                        state.files.find(f => f.id === "file_402")?.parentId === idTV &&
                        state.files.find(f => f.id === "file_403")?.parentId === idTH &&
                        state.files.find(f => f.id === "file_404")?.parentId === idHA
                    );
                },
                checklistText: "Đưa đủ 4 tệp vào đúng thư mục môn học"
            }
        ]
    }
];

/**
 * ============================================================================
 * 2. ÂM THANH WEB AUDIO API (KHÔNG CẦN FILE NGOÀI)
 * ============================================================================
 */
class SoundEngine {
    constructor() {
        this.enabled = true;
        this.ctx = null;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.enabled) {
            this.init();
            this.playTone(587.33, 0.08, "sine", 0.14);
        }
        return this.enabled;
    }

    playTone(freq, duration, type = "sine", vol = 0.18, delay = 0) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const t = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.02);
    }

    playClick() {
        this.playTone(440, 0.05, "sine", 0.09);
    }

    playSuccess() {
        this.playTone(523.25, 0.11, "triangle", 0.2, 0);
        this.playTone(659.25, 0.11, "triangle", 0.2, 0.08);
        this.playTone(783.99, 0.2, "triangle", 0.22, 0.16);
    }

    playTaskComplete() {
        this.playTone(523.25, 0.1, "sine", 0.22, 0);
        this.playTone(659.25, 0.1, "sine", 0.22, 0.08);
        this.playTone(783.99, 0.1, "sine", 0.22, 0.16);
        this.playTone(1046.5, 0.28, "triangle", 0.25, 0.24);
    }

    playError() {
        this.playTone(220, 0.15, "sawtooth", 0.11, 0);
        this.playTone(175, 0.2, "sawtooth", 0.11, 0.11);
    }

    playVictory() {
        const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
        const times = [0, 0.12, 0.24, 0.36, 0.52, 0.66];
        notes.forEach((n, i) => this.playTone(n, 0.18, "triangle", 0.24, times[i]));
    }
}

/**
 * ============================================================================
 * 3. LỚP TRÒ CHƠI "THỬ TÀI QUẢN LÝ TỆP"
 * ============================================================================
 */
class FileManagerGame {
    constructor() {
        this.sound = new SoundEngine();

        this.totalTasksAllStages = STAGES_DATA.reduce((sum, s) => sum + s.tasks.length, 0);

        this.state = {
            currentStageIndex: 0,
            currentFolderId: "root",
            selectedItem: null, // { kind: 'file' | 'folder', id: string }
            folders: [],
            files: [],
            completedTaskIds: new Set(),
            scoredActionKeys: new Set(), // Chống cộng điểm trùng lặp cho cùng thao tác
            score: 0,
            errors: 0,
            elapsedSeconds: 0,
            timerInterval: null,
            isFinished: false,
            pointerDrag: null // Dữ liệu kéo thả cảm ứng/chuột
        };

        this.cacheDOM();
        this.renderStagePicker();
        this.bindEvents();
        this.updateGlobalHUD();
    }

    cacheDOM() {
        this.headerSubtitle = document.getElementById("header-stage-subtitle");
        this.btnGuide = document.getElementById("btn-guide");
        this.btnCloseGuide = document.getElementById("btn-close-guide");
        this.guideModal = document.getElementById("guide-modal");
        this.btnSound = document.getElementById("btn-sound");
        this.btnHome = document.getElementById("btn-home");

        this.hudScore = document.getElementById("hud-score");
        this.hudTime = document.getElementById("hud-time");
        this.hudTasks = document.getElementById("hud-tasks");
        this.hudErrors = document.getElementById("hud-errors");
        this.progressStageLabel = document.getElementById("progress-stage-label");
        this.progressPercent = document.getElementById("progress-percent");
        this.progressFill = document.getElementById("progress-fill");

        this.screenStart = document.getElementById("screen-start");
        this.screenGame = document.getElementById("screen-game");
        this.screenSummary = document.getElementById("screen-summary");
        this.stageCardsGrid = document.getElementById("stage-cards-grid");
        this.btnStartJourney = document.getElementById("btn-start-journey");

        this.missionBadge = document.getElementById("mission-badge");
        this.missionModeTag = document.getElementById("mission-mode-tag");
        this.missionTitle = document.getElementById("mission-title");
        this.missionGuide = document.getElementById("mission-guide");
        this.missionHintBox = document.getElementById("mission-hint-box");
        this.missionFeedback = document.getElementById("mission-feedback");
        this.missionChecklist = document.getElementById("mission-checklist");
        this.btnHint = document.getElementById("btn-hint");
        this.btnRestartStage = document.getElementById("btn-restart-stage");

        this.btnBackFolder = document.getElementById("btn-back-folder");
        this.btnNewFolder = document.getElementById("btn-new-folder");
        this.btnRenameItem = document.getElementById("btn-rename-item");
        this.addressBar = document.getElementById("address-bar");

        this.newFolderBar = document.getElementById("new-folder-bar");
        this.newFolderInput = document.getElementById("new-folder-input");
        this.btnConfirmNewFolder = document.getElementById("btn-confirm-new-folder");
        this.btnCancelNewFolder = document.getElementById("btn-cancel-new-folder");

        this.renameBar = document.getElementById("rename-bar");
        this.renameLabel = document.getElementById("rename-label");
        this.renameInput = document.getElementById("rename-input");
        this.btnConfirmRename = document.getElementById("btn-confirm-rename");
        this.btnCancelRename = document.getElementById("btn-cancel-rename");

        this.typeClassifierPanel = document.getElementById("type-classifier-panel");
        this.classifierTargetName = document.getElementById("classifier-target-name");
        this.typeOptionsGrid = document.getElementById("type-options-grid");
        this.typeExplanation = document.getElementById("type-explanation");

        this.folderTreeList = document.getElementById("folder-tree-list");
        this.explorerItemsGrid = document.getElementById("explorer-items-grid");
        this.detailFooter = document.getElementById("detail-footer");
        this.footerItemCount = document.getElementById("footer-item-count");

        this.summaryBadgeIcon = document.getElementById("summary-badge-icon");
        this.summaryRankPill = document.getElementById("summary-rank-pill");
        this.summaryHeading = document.getElementById("summary-heading");
        this.summarySubtext = document.getElementById("summary-subtext");
        this.sumScore = document.getElementById("sum-score");
        this.sumTime = document.getElementById("sum-time");
        this.sumTasks = document.getElementById("sum-tasks");
        this.sumErrors = document.getElementById("sum-errors");
        this.btnPlayAllAgain = document.getElementById("btn-play-all-again");
        this.btnBackToStart = document.getElementById("btn-back-to-start");
    }

    renderStagePicker() {
        this.stageCardsGrid.innerHTML = STAGES_DATA.map((st, idx) => `
            <article class="stage-card">
                <div>
                    <span class="stage-num-pill">${st.difficulty}</span>
                    <h4>${st.name}</h4>
                    <p>${st.summary}</p>
                </div>
                <button class="btn btn-primary btn-sm" type="button" data-start-stage="${idx}">
                    ▶️ Chơi màn này
                </button>
            </article>
        `).join("");
    }

    bindEvents() {
        this.btnStartJourney.addEventListener("click", () => {
            this.sound.init();
            this.startFullJourney(0);
        });

        this.stageCardsGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-start-stage]");
            if (!btn) return;
            this.sound.init();
            this.startFullJourney(Number(btn.dataset.startStage));
        });

        this.btnHome.addEventListener("click", () => this.goHome());
        this.btnBackToStart.addEventListener("click", () => this.goHome());
        this.btnPlayAllAgain.addEventListener("click", () => this.startFullJourney(0));
        this.btnRestartStage.addEventListener("click", () => this.loadStage(this.state.currentStageIndex, false));

        this.btnGuide.addEventListener("click", () => {
            this.sound.playClick();
            this.guideModal.classList.remove("hidden");
        });
        this.btnCloseGuide.addEventListener("click", () => {
            this.sound.playClick();
            this.guideModal.classList.add("hidden");
        });
        this.guideModal.addEventListener("click", (e) => {
            if (e.target === this.guideModal) this.guideModal.classList.add("hidden");
        });

        this.btnSound.addEventListener("click", () => {
            const isOn = this.sound.toggle();
            this.btnSound.innerHTML = isOn ? "<span>🔊 Âm thanh</span>" : "<span>🔇 Tắt tiếng</span>";
            this.btnSound.classList.toggle("muted", !isOn);
        });

        this.btnHint.addEventListener("click", () => this.showCurrentHint());

        this.btnBackFolder.addEventListener("click", () => {
            const curr = this.state.folders.find(f => f.id === this.state.currentFolderId);
            if (curr && curr.parentId) {
                this.openFolder(curr.parentId);
            }
        });

        this.addressBar.addEventListener("click", (e) => {
            const crumb = e.target.closest("[data-folder-id]");
            if (crumb) this.openFolder(crumb.dataset.folderId);
        });

        this.folderTreeList.addEventListener("click", (e) => {
            const node = e.target.closest("[data-tree-folder]");
            if (node) this.openFolder(node.dataset.treeFolder);
        });

        // Tạo thư mục mới
        this.btnNewFolder.addEventListener("click", () => {
            this.hideActionBars();
            this.newFolderBar.classList.remove("hidden");
            this.newFolderInput.value = "";
            this.newFolderInput.focus();
        });
        this.btnCancelNewFolder.addEventListener("click", () => this.newFolderBar.classList.add("hidden"));
        this.btnConfirmNewFolder.addEventListener("click", () => this.confirmCreateFolder());
        this.newFolderInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") this.confirmCreateFolder();
        });

        // Đổi tên tệp / thư mục
        this.btnRenameItem.addEventListener("click", () => this.openRenameBar());
        this.btnCancelRename.addEventListener("click", () => this.renameBar.classList.add("hidden"));
        this.btnConfirmRename.addEventListener("click", () => this.confirmRenameItem());
        this.renameInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") this.confirmRenameItem();
        });

        // Phân loại định dạng (Chế độ 2)
        this.typeOptionsGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-type-choice]");
            if (btn) this.handleClassifyChoice(btn.dataset.typeChoice);
        });

        // Kéo thả mượt mà bằng Pointer Events
        this.explorerItemsGrid.addEventListener("pointerdown", (e) => this.onItemPointerDown(e));
        this.explorerItemsGrid.addEventListener("dblclick", (e) => {
            const card = e.target.closest(".explorer-item");
            if (!card) return;
            if (card.dataset.kind === "folder") {
                this.openFolder(card.dataset.id);
            }
        });
        window.addEventListener("pointermove", (e) => this.onGlobalPointerMove(e));
        window.addEventListener("pointerup", (e) => this.onGlobalPointerUp(e));
    }

    startFullJourney(startStageIdx = 0) {
        stopConfetti();
        this.state.score = 0;
        this.state.errors = 0;
        this.state.elapsedSeconds = 0;
        this.state.completedTaskIds = new Set();
        this.state.scoredActionKeys = new Set();
        this.state.isFinished = false;

        this.screenStart.classList.add("hidden");
        this.screenSummary.classList.add("hidden");
        this.screenGame.classList.remove("hidden");
        this.btnHome.classList.remove("hidden");

        this.startTimer();
        this.loadStage(startStageIdx, false);
    }

    goHome() {
        this.stopTimer();
        stopConfetti();
        this.screenGame.classList.add("hidden");
        this.screenSummary.classList.add("hidden");
        this.screenStart.classList.remove("hidden");
        this.btnHome.classList.add("hidden");
        this.headerSubtitle.textContent = "Sẵn sàng dọn dẹp máy tính cùng em!";
    }

    loadStage(stageIndex, keepPreviousCompleted = false) {
        const stage = STAGES_DATA[stageIndex] || STAGES_DATA[0];
        this.state.currentStageIndex = stageIndex;
        this.state.currentFolderId = "root";
        this.state.selectedItem = null;

        if (!keepPreviousCompleted) {
            stage.tasks.forEach(t => {
                this.state.completedTaskIds.delete(t.id);
            });
        }

        // Sao chép dữ liệu sạch cho màn chơi
        this.state.folders = stage.folders ? stage.folders.map(f => ({ ...f })) : stage.initialFolders.map(f => ({ ...f }));
        this.state.files = stage.initialFiles.map(f => ({ ...f }));

        this.hideActionBars();
        this.missionHintBox.classList.add("hidden");
        this.headerSubtitle.textContent = stage.name;
        this.setFeedback("💡 Kéo tệp vào thư mục hoặc dùng các nút công cụ để hoàn thành nhiệm vụ!", "normal");

        this.renderMissionPanel();
        this.renderExplorer();
        this.updateGlobalHUD();
    }

    hideActionBars() {
        this.newFolderBar.classList.add("hidden");
        this.renameBar.classList.add("hidden");
    }

    /* ========================================================================
     * ĐỊNH DẠNG & HỖ TRỢ HIỂN THỊ TỆP
     * ======================================================================== */
    getExtension(fileName) {
        const dotIdx = fileName.lastIndexOf(".");
        if (dotIdx === -1) return "";
        return fileName.slice(dotIdx).toLowerCase();
    }

    getFileIcon(fileName) {
        const ext = this.getExtension(fileName);
        return FILE_TYPE_SPECS[ext]?.icon || "📄";
    }

    getFolderPathArray(folderId) {
        const chain = [];
        let curr = this.state.folders.find(f => f.id === folderId);
        while (curr) {
            chain.unshift(curr);
            curr = curr.parentId ? this.state.folders.find(f => f.id === curr.parentId) : null;
        }
        return chain;
    }

    openFolder(folderId) {
        const exists = this.state.folders.some(f => f.id === folderId);
        if (!exists) return;
        this.state.currentFolderId = folderId;
        this.state.selectedItem = null;
        this.hideActionBars();
        this.sound.playClick();
        this.renderExplorer();
    }

    /* ========================================================================
     * CHỌN, ĐỔI TÊN & TẠO THƯ MỤC
     * ======================================================================== */
    selectItem(kind, id) {
        this.state.selectedItem = { kind, id };
        this.renderExplorer();
    }

    confirmCreateFolder() {
        const rawName = this.newFolderInput.value.trim();
        if (!rawName) {
            this.recordError("⚠️ Em hãy nhập tên cho thư mục mới nhé!");
            return;
        }
        if (/[\\/:*?"<>|]/.test(rawName)) {
            this.recordError("⚠️ Tên thư mục không được chứa ký tự đặc biệt \\ / : * ? \" < > |");
            return;
        }

        const duplicate = this.state.folders.some(
            f => f.parentId === this.state.currentFolderId && f.name.toLowerCase() === rawName.toLowerCase()
        );
        if (duplicate) {
            this.recordError(`⚠️ Thư mục "${rawName}" đã tồn tại ở vị trí này!`);
            return;
        }

        const newId = `folder_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        this.state.folders.push({
            id: newId,
            name: rawName,
            parentId: this.state.currentFolderId
        });

        this.newFolderBar.classList.add("hidden");
        this.newFolderInput.value = "";

        const actionKey = `create_folder_${this.state.currentStageIndex}_${this.state.currentFolderId}_${rawName.toLowerCase()}`;
        let bonusMsg = "";
        if (!this.state.scoredActionKeys.has(actionKey)) {
            this.state.scoredActionKeys.add(actionKey);
            this.state.score += 20;
            bonusMsg = " (+20 điểm)";
        }

        this.sound.playSuccess();
        this.setFeedback(`✅ Đã tạo thư mục "${rawName}" thành công${bonusMsg}!`, "success");
        this.renderExplorer();
        this.evaluateTasks();
        this.updateGlobalHUD();
    }

    openRenameBar() {
        if (!this.state.selectedItem) return;
        this.hideActionBars();
        this.renameBar.classList.remove("hidden");

        if (this.state.selectedItem.kind === "file") {
            const file = this.state.files.find(f => f.id === this.state.selectedItem.id);
            if (!file) return;
            this.renameLabel.textContent = `Tên mới cho "${file.name}":`;
            this.renameInput.value = file.name;
        } else {
            const folder = this.state.folders.find(f => f.id === this.state.selectedItem.id);
            if (!folder || folder.id === "root") return;
            this.renameLabel.textContent = `Tên mới cho thư mục "${folder.name}":`;
            this.renameInput.value = folder.name;
        }
        this.renameInput.focus();
        this.renameInput.select();
    }

    confirmRenameItem() {
        if (!this.state.selectedItem) return;
        const newName = this.renameInput.value.trim();
        if (!newName) {
            this.recordError("⚠️ Tên không được để trống!");
            return;
        }
        if (/[\\/:*?"<>|]/.test(newName)) {
            this.recordError("⚠️ Tên không được chứa ký tự đặc biệt \\ / : * ? \" < > |");
            return;
        }

        if (this.state.selectedItem.kind === "file") {
            const file = this.state.files.find(f => f.id === this.state.selectedItem.id);
            if (!file) return;

            const oldExt = this.getExtension(file.name);
            const newExt = this.getExtension(newName);
            if (oldExt && newExt !== oldExt) {
                this.recordError(`⚠️ Cần giữ nguyên phần mở rộng "${oldExt}" để tệp hoạt động đúng!`);
                return;
            }

            const basePart = oldExt ? newName.slice(0, newName.length - oldExt.length) : newName;
            if (basePart.trim().length < 2) {
                this.recordError("⚠️ Phần tên tệp cần ít nhất 2 ký tự rõ nghĩa.");
                return;
            }

            const oldName = file.name;
            file.name = newName;
            this.renameBar.classList.add("hidden");

            const actionKey = `rename_file_${file.id}_${newName.toLowerCase()}`;
            let bonusMsg = "";
            if (oldName !== newName && !this.state.scoredActionKeys.has(actionKey)) {
                this.state.scoredActionKeys.add(actionKey);
                this.state.score += 15;
                bonusMsg = " (+15 điểm)";
            }

            this.sound.playSuccess();
            this.setFeedback(`✅ Đã đổi tên tệp thành "${newName}"${bonusMsg}!`, "success");
        } else {
            const folder = this.state.folders.find(f => f.id === this.state.selectedItem.id);
            if (!folder || folder.id === "root") return;
            folder.name = newName;
            this.renameBar.classList.add("hidden");
            this.sound.playSuccess();
            this.setFeedback(`✅ Đã đổi tên thư mục thành "${newName}"!`, "success");
        }

        this.renderExplorer();
        this.evaluateTasks();
        this.updateGlobalHUD();
    }

    /* ========================================================================
     * CHẾ ĐỘ 2: NHẬN DIỆN ĐỊNH DẠNG TỆP
     * ======================================================================== */
    renderClassifierPanel() {
        const sel = this.state.selectedItem;
        if (!sel || sel.kind !== "file") {
            this.typeClassifierPanel.classList.add("hidden");
            return;
        }

        const file = this.state.files.find(f => f.id === sel.id);
        const ext = this.getExtension(file?.name || "");
        const spec = FILE_TYPE_SPECS[ext];
        if (!file || !spec) {
            this.typeClassifierPanel.classList.add("hidden");
            return;
        }

        this.typeClassifierPanel.classList.remove("hidden");
        this.classifierTargetName.textContent = `${file.name} (${ext})`;
        this.typeExplanation.classList.add("hidden");

        this.typeOptionsGrid.innerHTML = TYPE_CHOICES.map(choice => {
            let extraClass = "";
            if (file.classifiedType === choice) {
                extraClass = "correct-pick";
            }
            return `<button class="type-choice-btn ${extraClass}" type="button" data-type-choice="${choice}">${choice}</button>`;
        }).join("");

        if (file.classifiedType) {
            this.typeExplanation.textContent = `ℹ️ ${spec.desc}`;
            this.typeExplanation.classList.remove("hidden");
        }
    }

    handleClassifyChoice(chosenCategory) {
        const sel = this.state.selectedItem;
        if (!sel || sel.kind !== "file") return;
        const file = this.state.files.find(f => f.id === sel.id);
        if (!file) return;

        const ext = this.getExtension(file.name);
        const spec = FILE_TYPE_SPECS[ext];
        if (!spec) return;

        const buttons = Array.from(this.typeOptionsGrid.querySelectorAll("[data-type-choice]"));
        buttons.forEach(b => b.classList.remove("wrong-pick"));

        if (chosenCategory === spec.category) {
            file.classifiedType = chosenCategory;
            const scoreKey = `classify_${file.id}_${chosenCategory}`;
            let ptsText = "";
            if (!this.state.scoredActionKeys.has(scoreKey)) {
                this.state.scoredActionKeys.add(scoreKey);
                this.state.score += 10;
                ptsText = " (+10 điểm)";
            }
            this.sound.playSuccess();
            this.setFeedback(`✅ Chính xác! ${file.name} thuộc loại "${chosenCategory}"${ptsText}.`, "success");
            this.renderExplorer();
            this.evaluateTasks();
            this.updateGlobalHUD();
        } else {
            const wrongBtn = buttons.find(b => b.dataset.typeChoice === chosenCategory);
            if (wrongBtn) wrongBtn.classList.add("wrong-pick");
            this.typeExplanation.textContent = `💡 Gợi ý định dạng: ${spec.desc}`;
            this.typeExplanation.classList.remove("hidden");
            this.recordError(`❌ "${chosenCategory}" chưa đúng với định dạng ${ext}. Hãy thử lại nhé!`);
        }
    }

    /* ========================================================================
     * KÉO THẢ TỆP VÀO THƯ MỤC (POINTER EVENTS CHO CHUỘT & CẢM ỨNG)
     * ======================================================================== */
    onItemPointerDown(e) {
        if (this.state.isFinished) return;
        const card = e.target.closest(".explorer-item");
        if (!card) return;

        const kind = card.dataset.kind;
        const id = card.dataset.id;
        this.selectItem(kind, id);

        if (kind !== "file") return;
        const file = this.state.files.find(f => f.id === id);
        if (!file) return;

        this.state.pointerDrag = {
            fileId: id,
            fileName: file.name,
            startX: e.clientX,
            startY: e.clientY,
            active: false,
            ghostEl: null,
            hoveredFolderId: null
        };
    }

    onGlobalPointerMove(e) {
        const drag = this.state.pointerDrag;
        if (!drag) return;

        const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
        if (!drag.active && dist > 8) {
            drag.active = true;
            const ghost = document.createElement("div");
            ghost.className = "floating-drag-ghost";
            ghost.innerHTML = `<span>${this.getFileIcon(drag.fileName)}</span><span>${drag.fileName}</span>`;
            document.body.appendChild(ghost);
            drag.ghostEl = ghost;
        }

        if (!drag.active) return;
        if (drag.ghostEl) {
            drag.ghostEl.style.left = `${e.clientX}px`;
            drag.ghostEl.style.top = `${e.clientY}px`;
        }

        // Tìm thư mục đích dưới con trỏ (cả trong danh sách chính lẫn cây thư mục)
        const targetUnder = document.elementFromPoint(e.clientX, e.clientY);
        const dropFolderEl = targetUnder?.closest('[data-drop-folder="true"]');
        const nextFolderId = dropFolderEl ? dropFolderEl.dataset.folderTargetId : null;

        if (drag.hoveredFolderId !== nextFolderId) {
            document.querySelectorAll(".drop-hover").forEach(el => el.classList.remove("drop-hover"));
            drag.hoveredFolderId = nextFolderId;
            if (nextFolderId && dropFolderEl) {
                dropFolderEl.classList.add("drop-hover");
            }
        }
    }

    onGlobalPointerUp() {
        const drag = this.state.pointerDrag;
        if (!drag) return;

        if (drag.ghostEl) {
            drag.ghostEl.remove();
        }
        document.querySelectorAll(".drop-hover").forEach(el => el.classList.remove("drop-hover"));

        if (drag.active && drag.hoveredFolderId) {
            this.moveFileToFolder(drag.fileId, drag.hoveredFolderId);
        }

        this.state.pointerDrag = null;
    }

    moveFileToFolder(fileId, targetFolderId) {
        const file = this.state.files.find(f => f.id === fileId);
        const folder = this.state.folders.find(f => f.id === targetFolderId);
        if (!file || !folder || file.parentId === targetFolderId) return;

        file.parentId = targetFolderId;
        const moveKey = `move_${file.id}_to_${targetFolderId}`;
        let ptsText = "";

        if (!this.state.scoredActionKeys.has(moveKey)) {
            this.state.scoredActionKeys.add(moveKey);
            this.state.score += 10;
            ptsText = " (+10 điểm)";
        }

        this.sound.playSuccess();
        this.setFeedback(`✅ Đã chuyển "${file.name}" vào thư mục "${folder.name}"${ptsText}!`, "success");
        this.renderExplorer();
        this.evaluateTasks();
        this.updateGlobalHUD();
    }

    /* ========================================================================
     * HỆ THỐNG NHIỆM VỤ, ĐIỂM SỐ & TỔNG KẾT
     * ======================================================================== */
    evaluateTasks() {
        const stage = STAGES_DATA[this.state.currentStageIndex];
        let newlyCompletedAny = false;

        stage.tasks.forEach(task => {
            if (!this.state.completedTaskIds.has(task.id) && task.check(this.state)) {
                this.state.completedTaskIds.add(task.id);
                this.state.score += 30;
                newlyCompletedAny = true;
                this.sound.playTaskComplete();
                this.setFeedback(`🎉 Hoàn thành nhiệm vụ: "${task.title}" (+30 điểm thưởng)!`, "success");
            }
        });

        this.renderMissionPanel();
        this.updateGlobalHUD();

        const allStageTasksDone = stage.tasks.every(t => this.state.completedTaskIds.has(t.id));
        if (allStageTasksDone) {
            if (this.state.currentStageIndex < STAGES_DATA.length - 1) {
                const nextIdx = this.state.currentStageIndex + 1;
                setTimeout(() => {
                    if (!this.state.isFinished) {
                        this.loadStage(nextIdx, false);
                        this.setFeedback(`🚀 Chuyển sang ${STAGES_DATA[nextIdx].name}!`, "success");
                    }
                }, newlyCompletedAny ? 900 : 200);
            } else {
                setTimeout(() => this.finishAllStages(), newlyCompletedAny ? 900 : 200);
            }
        }
    }

    showCurrentHint() {
        const stage = STAGES_DATA[this.state.currentStageIndex];
        const activeTask = stage.tasks.find(t => !this.state.completedTaskIds.has(t.id)) || stage.tasks[0];
        if (!activeTask) return;

        this.sound.playClick();
        this.missionHintBox.textContent = `💡 Gợi ý: ${activeTask.hint}`;
        this.missionHintBox.classList.remove("hidden");
    }

    recordError(message) {
        this.state.errors += 1;
        this.sound.playError();
        this.setFeedback(message, "error");
        this.updateGlobalHUD();
    }

    setFeedback(text, kind = "normal") {
        this.missionFeedback.textContent = text;
        this.missionFeedback.className = "feedback-strip";
        if (kind === "success") this.missionFeedback.classList.add("success");
        if (kind === "error") this.missionFeedback.classList.add("error");
    }

    renderMissionPanel() {
        const stage = STAGES_DATA[this.state.currentStageIndex];
        const activeIdx = stage.tasks.findIndex(t => !this.state.completedTaskIds.has(t.id));
        const activeTask = activeIdx >= 0 ? stage.tasks[activeIdx] : stage.tasks[stage.tasks.length - 1];

        this.missionBadge.textContent = `NHIỆM VỤ ${activeIdx >= 0 ? activeIdx + 1 : stage.tasks.length}/${stage.tasks.length}`;
        this.missionModeTag.textContent = activeTask.modeLabel;
        this.missionTitle.textContent = activeTask.title;
        this.missionGuide.textContent = activeTask.guide;

        this.missionChecklist.innerHTML = stage.tasks.map((t, i) => {
            const done = this.state.completedTaskIds.has(t.id);
            return `<li class="checklist-item ${done ? "done" : ""}"><span>${done ? "✅" : `${i + 1}.`}</span><span>${t.checklistText}</span></li>`;
        }).join("");
    }

    renderExplorer() {
        const currFolder = this.state.folders.find(f => f.id === this.state.currentFolderId) || this.state.folders[0];
        this.btnBackFolder.disabled = !currFolder || !currFolder.parentId;

        // Thanh đường dẫn
        const pathChain = this.getFolderPathArray(this.state.currentFolderId);
        this.addressBar.innerHTML = `<span>📍</span>` + pathChain.map((f, idx) => {
            const sep = idx < pathChain.length - 1 ? `<span>/</span>` : "";
            return `<button class="crumb-btn" type="button" data-folder-id="${f.id}">${f.name}</button>${sep}`;
        }).join("");

        // Cây thư mục bên trái
        this.folderTreeList.innerHTML = this.state.folders.map(f => {
            const depth = this.getFolderPathArray(f.id).length - 1;
            const isCurrent = f.id === this.state.currentFolderId;
            return `
                <div class="tree-node ${isCurrent ? "current" : ""}"
                     style="padding-left: ${10 + depth * 14}px;"
                     data-tree-folder="${f.id}"
                     data-drop-folder="true"
                     data-folder-target-id="${f.id}">
                    <span>📁</span>
                    <span>${f.name}</span>
                </div>
            `;
        }).join("");

        // Thư mục con & tệp trong thư mục hiện tại
        const childFolders = this.state.folders.filter(f => f.parentId === this.state.currentFolderId);
        const childFiles = this.state.files.filter(fl => fl.parentId === this.state.currentFolderId);

        let gridHtml = "";
        childFolders.forEach(f => {
            const isSel = this.state.selectedItem?.kind === "folder" && this.state.selectedItem?.id === f.id;
            gridHtml += `
                <div class="explorer-item ${isSel ? "selected" : ""}"
                     data-kind="folder"
                     data-id="${f.id}"
                     data-drop-folder="true"
                     data-folder-target-id="${f.id}">
                    <div class="item-icon">📁</div>
                    <div class="item-name">${f.name}</div>
                    <div class="item-sub">Thư mục</div>
                </div>
            `;
        });

        childFiles.forEach(fl => {
            const isSel = this.state.selectedItem?.kind === "file" && this.state.selectedItem?.id === fl.id;
            const ext = this.getExtension(fl.name);
            const verifiedBadge = fl.classifiedType
                ? `<div class="item-sub verified-tag">✓ ${fl.classifiedType}</div>`
                : `<div class="item-sub">${ext || "Tệp"}</div>`;

            gridHtml += `
                <div class="explorer-item ${isSel ? "selected" : ""}"
                     data-kind="file"
                     data-id="${fl.id}">
                    <div class="item-icon">${this.getFileIcon(fl.name)}</div>
                    <div class="item-name">${fl.name}</div>
                    ${verifiedBadge}
                </div>
            `;
        });

        if (!gridHtml) {
            gridHtml = `<div class="empty-folder-msg">Thư mục này đang trống. Em có thể tạo thư mục mới hoặc kéo tệp vào đây!</div>`;
        }

        this.explorerItemsGrid.innerHTML = gridHtml;
        this.footerItemCount.textContent = `${childFolders.length} thư mục · ${childFiles.length} tệp`;

        // Nút Đổi tên & Thanh chi tiết
        const sel = this.state.selectedItem;
        if (sel?.kind === "file") {
            const f = this.state.files.find(item => item.id === sel.id);
            this.btnRenameItem.disabled = !f;
            this.detailFooter.firstElementChild.textContent = f
                ? `📄 Đã chọn tệp: ${f.name} — ${f.note}`
                : "📄 Chưa chọn tệp hoặc thư mục nào.";
        } else if (sel?.kind === "folder") {
            const fo = this.state.folders.find(item => item.id === sel.id);
            this.btnRenameItem.disabled = !fo || fo.id === "root";
            this.detailFooter.firstElementChild.textContent = fo
                ? `📁 Đã chọn thư mục: ${fo.name} (Nhấp đúp để mở)`
                : "📄 Chưa chọn tệp hoặc thư mục nào.";
        } else {
            this.btnRenameItem.disabled = true;
            this.detailFooter.firstElementChild.textContent = "📄 Nhấp vào tệp hoặc thư mục để xem thông tin chi tiết.";
        }

        this.renderClassifierPanel();
    }

    startTimer() {
        this.stopTimer();
        this.state.timerInterval = setInterval(() => {
            if (this.state.isFinished) return;
            this.state.elapsedSeconds += 1;
            this.hudTime.textContent = this.formatTime(this.state.elapsedSeconds);
        }, 1000);
    }

    stopTimer() {
        if (this.state.timerInterval) {
            clearInterval(this.state.timerInterval);
            this.state.timerInterval = null;
        }
    }

    formatTime(sec) {
        const m = Math.floor(sec / 60).toString().padStart(2, "0");
        const s = (sec % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    }

    updateGlobalHUD() {
        const doneCount = this.state.completedTaskIds.size;
        const pct = Math.round((doneCount / this.totalTasksAllStages) * 100);

        this.hudScore.textContent = this.state.score.toLocaleString("vi-VN");
        this.hudTime.textContent = this.formatTime(this.state.elapsedSeconds);
        this.hudTasks.textContent = `${doneCount}/${this.totalTasksAllStages}`;
        this.hudErrors.textContent = this.state.errors;

        this.progressStageLabel.textContent = `Tiến độ hành trình (${STAGES_DATA[this.state.currentStageIndex]?.name || ""})`;
        this.progressPercent.textContent = `${pct}%`;
        this.progressFill.style.width = `${pct}%`;
    }

    finishAllStages() {
        if (this.state.isFinished) return;
        this.state.isFinished = true;
        this.stopTimer();
        this.sound.playVictory();
        startConfetti();

        this.screenGame.classList.add("hidden");
        this.screenSummary.classList.remove("hidden");

        let badgeIcon = "🏅";
        let rankTitle = "HUY CHƯƠNG VÀNG QUẢN LÝ TỆP";
        if (this.state.errors === 0) {
            badgeIcon = "👑";
            rankTitle = "SIÊU SAO TIN HỌC KHÔNG LỖI SAI";
        } else if (this.state.errors > 5) {
            badgeIcon = "🌟";
            rankTitle = "CHUYÊN GIA DỌN DẸP CHĂM CHỈ";
        }

        this.summaryBadgeIcon.textContent = badgeIcon;
        this.summaryRankPill.textContent = rankTitle;
        this.sumScore.textContent = this.state.score.toLocaleString("vi-VN");
        this.sumTime.textContent = this.formatTime(this.state.elapsedSeconds);
        this.sumTasks.textContent = `${this.state.completedTaskIds.size}/${this.totalTasksAllStages}`;
        this.sumErrors.textContent = this.state.errors;
    }
}

/* ============================================================================
 * 4. HIỆU ỨNG PHÁO GIẤY CHIẾN THẮNG
 * ============================================================================ */
let confettiRaf = null;

function startConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#2563eb", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];
    const bits = Array.from({ length: 100 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: Math.random() * 9 + 6,
        h: Math.random() * 5 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vy: Math.random() * 3 + 2,
        vx: Math.random() * 2 - 1,
        rot: Math.random() * 360,
        vr: Math.random() * 7 - 3.5
    }));

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        bits.forEach(b => {
            b.y += b.vy;
            b.x += b.vx;
            b.rot += b.vr;
            if (b.y > canvas.height) {
                b.y = -12;
                b.x = Math.random() * canvas.width;
            }
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate((b.rot * Math.PI) / 180);
            ctx.fillStyle = b.color;
            ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
            ctx.restore();
        });
        confettiRaf = requestAnimationFrame(draw);
    }
    draw();
}

function stopConfetti() {
    if (confettiRaf) {
        cancelAnimationFrame(confettiRaf);
        confettiRaf = null;
    }
    const canvas = document.getElementById("confetti-canvas");
    if (canvas) {
        canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.fileManagerGame = new FileManagerGame();
});