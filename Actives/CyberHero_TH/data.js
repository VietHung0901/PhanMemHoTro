const HEROES = [
  {
    id: "white_hat",
    code: "WH",
    name: "WHITE HAT",
    color: "#00f0ff",
    role: "Chuyên gia bảo vệ hệ thống",
    desc: "Phòng thủ hạ tầng, kiểm tra mật khẩu, cấu hình tường lửa và khôi phục hệ thống an toàn.",
    badge: "Khiên Thép Cyber"
  },
  {
    id: "black_hat",
    code: "BH",
    name: "BLACK HAT",
    color: "#ff3b5c",
    role: "Nghiên cứu tư duy kẻ tấn công (mô phỏng)",
    desc: "Nhận diện cách thức lừa đảo, điểm yếu cấu hình và rủi ro tấn công trong môi trường giả lập an toàn.",
    badge: "Mắt Diều Hâu Rủi Ro"
  },
  {
    id: "gray_hat",
    code: "GH",
    name: "GRAY HAT",
    color: "#b84dff",
    role: "Nhà điều tra lỗ hổng & phân tích đạo đức",
    desc: "Điều tra dấu vết số, phân tích sự cố và cân nhắc ranh giới đạo đức khi phát hiện lỗ hổng.",
    badge: "Thám Tử Pháp Y"
  },
  {
    id: "hacktivist",
    code: "HK",
    name: "HACKTIVIST",
    color: "#00e676",
    role: "Nhà hoạt động số & cộng đồng",
    desc: "Bảo vệ quyền riêng tư cá nhân, kiểm chứng thông tin và xây dựng chiến dịch tuyên truyền an toàn số.",
    badge: "Ngọn Đuốc Cộng Đồng"
  }
];

const RANKS = [
  { name: "Newbie Hacker", minXp: 0 },
  { name: "Cyber Explorer", minXp: 250 },
  { name: "Security Analyst", minXp: 650 },
  { name: "Cyber Guardian", minXp: 1200 },
  { name: "Legendary Hacker", minXp: 2000 }
];

const BADGES = [
  {
    id: "b_first_mission",
    name: "Khởi Động Lab",
    desc: "Hoàn thành nhiệm vụ thực hành đầu tiên trong Cyber Lab.",
    check: (st) => st.completedMissions.length >= 1
  },
  {
    id: "b_ten_missions",
    name: "Kỹ Thuật Viên Chăm Chỉ",
    desc: "Hoàn thành ít nhất 10 nhiệm vụ trên các phòng thực hành.",
    check: (st) => st.completedMissions.length >= 10
  },
  {
    id: "b_high_skill",
    name: "Kỹ Thuật Vững Vàng",
    desc: "Đạt chỉ số Technical Skill từ 35 trở lên.",
    check: (st) => st.stats.technicalSkill >= 35
  },
  {
    id: "b_high_ethics",
    name: "Chuẩn Mực Đạo Đức Số",
    desc: "Đạt chỉ số Ethics từ 35 trở lên.",
    check: (st) => st.stats.ethics >= 35
  },
  {
    id: "b_master_all",
    name: "Bậc Thầy Cyber Lab",
    desc: "Hoàn thành toàn bộ 40 nhiệm vụ tại 8 phòng thực hành.",
    check: (st) => st.completedMissions.length >= 40
  }
];

/* 16 email mô phỏng cho Phishing Lab */
const PHISHING_EMAILS = [
  { id: "e1", level: "Dễ", from: "security@cyberbank-verify-login.example", subject: "KHẨN: Xác minh tài khoản trong 10 phút", link: "http://cyberbank-verify-login.example/auth", body: "Tài khoản của bạn sẽ bị khóa nếu không đăng nhập xác nhận ngay bây giờ.", isPhishing: true, clue: "Tên miền lạ + hối thúc khẩn cấp + yêu cầu đăng nhập qua link." },
  { id: "e2", level: "Dễ", from: "clb-tinhoc@cybercity.edu.vn", subject: "Thông báo lịch sinh hoạt CLB Tin học thứ Sáu", link: "https://cybercity.edu.vn/clb-tinhoc", body: "Chào các bạn, buổi thực hành tuần này diễn ra lúc 14h00 tại phòng Lab 2.", isPhishing: false, clue: "Địa chỉ tên miền trường học rõ ràng, nội dung bình thường." },
  { id: "e3", level: "Dễ", from: "qua-tang@free-robux-vip.example", subject: "Chúc mừng bạn trúng thưởng 5.000 điểm miễn phí!", link: "http://free-robux-vip.example/claim", body: "Nhận quà ngay bằng cách nhập tên tài khoản và mật khẩu của bạn.", isPhishing: true, clue: "Mồi quà tặng miễn phí + trang nhận quà yêu cầu tài khoản." },
  { id: "e4", level: "Dễ", from: "thu-vien@cybercity.edu.vn", subject: "Nhắc hạn trả sách giáo trình tham khảo", link: "https://cybercity.edu.vn/thu-vien", body: "Bạn có 1 cuốn sách đến hạn trả vào ngày mai. Vui lòng xem chi tiết trên cổng thư viện.", isPhishing: false, clue: "Nguồn chính thống, không đòi thông tin nhạy cảm." },
  { id: "e5", level: "Trung bình", from: "it-helpdesk@cybercity-support.example", subject: "Cập nhật chứng chỉ bảo mật bắt buộc", link: "http://cybercity-support.example/install-cert", body: "Tải và chạy tệp cấu hình đính kèm để tiếp tục truy cập mạng nội bộ.", isPhishing: true, clue: "Tên miền giả dạng support + yêu cầu chạy tệp cấu hình lạ." },
  { id: "e6", level: "Trung bình", from: "giao-vu@cybercity.edu.vn", subject: "Lịch kiểm tra thực hành giữa kỳ", link: "https://cybercity.edu.vn/lich-thi", body: "Lịch kiểm tra đã được cập nhật. Vui lòng kiểm tra phòng máy trước 15 phút.", isPhishing: false, clue: "Tên miền nội bộ .edu.vn và thông tin học vụ chuẩn." },
  { id: "e7", level: "Trung bình", from: "billing@cloudhost-alert.example", subject: "Hóa đơn dịch vụ quá hạn thanh toán", link: "http://cloudhost-alert.example/invoice", body: "Dịch vụ của bạn có thể tạm ngưng. Kiểm tra hóa đơn tại liên kết trên.", isPhishing: true, clue: "Tạo áp lực thanh toán qua liên kết ngoài." },
  { id: "e8", level: "Trung bình", from: "ban-to-chuc@olympic-ai.example", subject: "Xác nhận danh sách đội thi vòng sơ loại", link: "https://olympic-ai.example/danh-sach", body: "Cảm ơn đội thi đã đăng ký. Xem danh sách cập nhật tại trang thông tin chính thức.", isPhishing: false, clue: "Thông báo xác nhận đăng ký bình thường, không yêu cầu mật khẩu/OTP." },
  { id: "e9", level: "Trung bình", from: "hr-tuyendung@intern-jobs-fast.example", subject: "Thư mời phỏng vấn thực tập lương cao", link: "http://intern-jobs-fast.example/form", body: "Điền thông tin cá nhân, số CCCD và mã xác thực để giữ suất phỏng vấn.", isPhishing: true, clue: "Yêu cầu dữ liệu cá nhân nhạy cảm sớm bất thường." },
  { id: "e10", level: "Khó", from: "admin@cybercity.edu.vn", subject: "Đổi mật khẩu định kỳ hệ thống học tập", link: "https://cybercity.edu.vn/portal", body: "Hệ thống khuyến nghị đổi mật khẩu định kỳ trực tiếp trên trang portal quen thuộc.", isPhishing: false, clue: "Hướng dẫn vào trang chính thống, không gửi link đăng nhập ép buộc." },
  { id: "e11", level: "Khó", from: "no-reply@micros0ft-security.example", subject: "Cảnh báo đăng nhập từ thiết bị lạ", link: "http://micros0ft-security.example/review", body: "Phát hiện phiên đăng nhập lạ. Bấm vào đây để kiểm tra ngay.", isPhishing: true, clue: "Lỗi cố ý 'micros0ft' thay số 0 cho chữ o." },
  { id: "e12", level: "Khó", from: "mentor@hackathon-youth.example", subject: "Tài liệu hướng dẫn mẫu Slide thuyết trình", link: "https://hackathon-youth.example/slides", body: "Gửi các bạn bộ khung trình bày gợi ý cho buổi pitching cuối tuần.", isPhishing: false, clue: "Tài liệu học tập/cuộc thi phù hợp ngữ cảnh." },
  { id: "e13", level: "Khó", from: "support@payment-gateway-check.example", subject: "Yêu cầu cung cấp mã OTP để hoàn tất đối soát", link: "http://payment-gateway-check.example/otp", body: "Vui lòng gửi mã OTP vừa nhận để xác minh giao dịch.", isPhishing: true, clue: "Mã OTP không bao giờ được chia sẻ qua email/link xác minh." },
  { id: "e14", level: "Khó", from: "lab-monitor@cybercity.edu.vn", subject: "Báo cáo bảo trì Switch phòng Lab 1", link: "https://cybercity.edu.vn/bao-tri", body: "Phòng Lab 1 sẽ tạm ngắt mạng 20 phút vào 17h00 để kiểm tra cáp.", isPhishing: false, clue: "Thông báo kỹ thuật rõ ràng, không đính kèm bẫy đăng nhập." },
  { id: "e15", level: "Khó", from: "update@browser-patch-now.example", subject: "Bản vá khẩn cấp cho trình duyệt của bạn", link: "http://browser-patch-now.example/setup.exe", body: "Tải bản vá .exe để sửa lỗi bảo mật ngay hôm nay.", isPhishing: true, clue: "Bản vá trình duyệt chính thống luôn cập nhật qua cơ chế tích hợp, không gửi .exe qua email." },
  { id: "e16", level: "Khó", from: "khoa-cntt@cybercity.edu.vn", subject: "Phiếu khảo sát chất lượng phòng thực hành", link: "https://cybercity.edu.vn/khao-sat", body: "Khoa mời sinh viên góp ý để nâng cấp thiết bị thực hành học kỳ mới.", isPhishing: false, clue: "Khảo sát nội bộ từ khoa, liên kết đúng tên miền." }
];

/* 6 hồ sơ điều tra cho Digital Forensics */
const FORENSICS_CASES = [
  {
    id: "case_1",
    title: "Hồ sơ 1: Đăng nhập đêm tại Phòng Máy Chủ",
    summary: "Phát hiện phiên đăng nhập quản trị lúc 02:14 sáng.",
    files: [
      { name: "auth_0214.log", time: "02:14:09", size: "18 KB", attr: "IP ngoài 198.51.100.44 • Thất bại 6 lần rồi thành công", suspicious: true },
      { name: "syslog_morning.log", time: "08:00:00", size: "42 KB", attr: "Khởi động dịch vụ ca sáng bình thường", suspicious: false },
      { name: "backup_check.txt", time: "01:00:00", size: "4 KB", attr: "Sao lưu tự động thành công", suspicious: false }
    ],
    evidenceOptions: [
      "6 lần đăng nhập sai liên tiếp trước phiên 02:14:09",
      "Sao lưu tự động 01:00:00 thành công",
      "IP lạ 198.51.100.44 truy cập ngoài giờ trực"
    ],
    correctEvidence: [
      "6 lần đăng nhập sai liên tiếp trước phiên 02:14:09",
      "IP lạ 198.51.100.44 truy cập ngoài giờ trực"
    ],
    conclusion: "Có dấu hiệu dò mật khẩu và truy cập bất thường từ IP lạ lúc 02:14; cần khóa phiên và kiểm tra nhật ký."
  },
  {
    id: "case_2",
    title: "Hồ sơ 2: Tệp cấu hình giả mạo trên máy trạm",
    summary: "Người dùng báo máy chạy chậm sau khi mở tệp lạ.",
    files: [
      { name: "invoice_scan.pdf.scr", time: "15:20:11", size: "640 KB", attr: "Phần mở rộng .scr ẩn • Chữ ký số không hợp lệ", suspicious: true },
      { name: "bai_tap_tuan3.docx", time: "10:15:00", size: "120 KB", attr: "Tài liệu học tập thường ngày", suspicious: false },
      { name: "netstat_snap.txt", time: "15:21:05", size: "9 KB", attr: "Kết nối ra tên miền lạ ngay sau khi mở tệp", suspicious: true }
    ],
    evidenceOptions: [
      "Tệp invoice_scan.pdf.scr có phần mở rộng thực thi ẩn",
      "Tài liệu bai_tap_tuan3.docx tạo lúc 10:15",
      "Kết nối mạng bất thường phát sinh ngay lúc 15:21:05"
    ],
    correctEvidence: [
      "Tệp invoice_scan.pdf.scr có phần mở rộng thực thi ẩn",
      "Kết nối mạng bất thường phát sinh ngay lúc 15:21:05"
    ],
    conclusion: "Tệp giả danh tài liệu (.scr) gây kết nối bất thường sau khi mở; cần cô lập máy và quét kiểm tra."
  },
  {
    id: "case_3",
    title: "Hồ sơ 3: Lệch mốc thời gian trên tệp báo cáo",
    summary: "Báo cáo điểm danh có dấu hiệu chỉnh sửa sau giờ nộp.",
    files: [
      { name: "diem_danh_ca1.csv", time: "16:45:30", size: "7 KB", attr: "Sửa lúc 16:45 trong khi ca học kết thúc 11:00", suspicious: true },
      { name: "camera_room.log", time: "10:55:00", size: "15 KB", attr: "Ghi nhận trạng thái phòng học", suspicious: false }
    ],
    evidenceOptions: [
      "Thời điểm chỉnh sửa tệp 16:45 lệch xa giờ kết thúc ca học",
      "Ghi nhận trạng thái phòng học lúc 10:55"
    ],
    correctEvidence: ["Thời điểm chỉnh sửa tệp 16:45 lệch xa giờ kết thúc ca học"],
    conclusion: "Cần đối chiếu nhật ký truy cập tệp và phân quyền chỉnh sửa để xác minh tính toàn vẹn dữ liệu."
  },
  {
    id: "case_4",
    title: "Hồ sơ 4: Chia sẻ nhầm thư mục nội bộ",
    summary: "Tài liệu kế hoạch sự kiện xuất hiện trong liên kết xem chung.",
    files: [
      { name: "perm_audit.json", time: "13:10:00", size: "5 KB", attr: "Quyền chia sẻ: 'Bất kỳ ai có liên kết' trên thư mục Nháp", suspicious: true },
      { name: "poster_draft.png", time: "12:05:00", size: "890 KB", attr: "Tệp đồ họa chiến dịch", suspicious: false }
    ],
    evidenceOptions: [
      "Quyền chia sẻ mở rộng 'Bất kỳ ai có liên kết' trên thư mục Nháp",
      "Tệp poster_draft.png kích thước 890 KB"
    ],
    correctEvidence: ["Quyền chia sẻ mở rộng 'Bất kỳ ai có liên kết' trên thư mục Nháp"],
    conclusion: "Cấu hình quyền chia sẻ quá rộng là nguyên nhân chính; cần thu hồi liên kết chung và phân quyền lại."
  },
  {
    id: "case_5",
    title: "Hồ sơ 5: Tin đồn lan truyền nhanh trong nhóm",
    summary: "Thông báo 'rò rỉ toàn bộ điểm thi' lan truyền kèm ảnh chụp cắt xén.",
    files: [
      { name: "img_crop_01.jpg", time: "19:02:00", size: "210 KB", attr: "Metadata thiếu nguồn gốc • Bị cắt mất phần đầu trang", suspicious: true },
      { name: "official_notice.txt", time: "19:15:00", size: "3 KB", attr: "Thông báo đính chính từ ban quản trị", suspicious: false }
    ],
    evidenceOptions: [
      "Ảnh chụp bị cắt xén và thiếu nguồn xác thực rõ ràng",
      "Có thông báo đính chính từ ban quản trị lúc 19:15"
    ],
    correctEvidence: ["Ảnh chụp bị cắt xén và thiếu nguồn xác thực rõ ràng"],
    conclusion: "Bằng chứng hình ảnh bị cắt xén, chưa có cơ sở xác thực; cần kiểm chứng nguồn chính thống trước khi kết luận."
  },
  {
    id: "case_6",
    title: "Hồ sơ 6: Lưu lượng truy vấn DNS tăng vọt",
    summary: "Máy chủ DNS nội bộ ghi nhận nhiều truy vấn tên miền ngẫu nhiên.",
    files: [
      { name: "dns_queries.log", time: "21:04:12", size: "105 KB", attr: "Hàng trăm truy vấn chuỗi ngẫu nhiên tới .example", suspicious: true },
      { name: "dns_cache_ok.log", time: "14:00:00", size: "28 KB", attr: "Hoạt động phân giải tên miền bình thường", suspicious: false }
    ],
    evidenceOptions: [
      "Loạt truy vấn tên miền chuỗi ngẫu nhiên bất thường lúc 21:04:12",
      "Bộ nhớ đệm phân giải tên miền lúc 14:00"
    ],
    correctEvidence: ["Loạt truy vấn tên miền chuỗi ngẫu nhiên bất thường lúc 21:04:12"],
    conclusion: "Lưu lượng truy vấn bất thường cần được chặn và kiểm tra thiết bị phát sinh trong mạng nội bộ."
  }
];

/* 8 phòng thực hành × 5 nhiệm vụ = 40 nhiệm vụ */
const LAB_ROOMS = [
  {
    id: "room_terminal",
    code: "PHÒNG 1",
    name: "Hacker Terminal",
    shortDesc: "Thực hành lệnh HELP, CLEAR, LS, PWD, CD, MKDIR, TOUCH, CAT, CP, MV trên hệ thống tệp ảo.",
    missions: [
      { id: "t1", title: "Kiểm tra vị trí & tệp", context: "Kiểm tra thư mục hiện tại và liệt kê tệp trong /home/cyber.", goal: "Gõ lệnh pwd và ls.", xp: 40, skill: 6, sec: 3, ethics: 2, rep: 1, checkCmd: ["pwd", "ls"] },
      { id: "t2", title: "Tạo thư mục & tệp mới", context: "Tạo thư mục notes và tệp note.txt.", goal: "Dùng mkdir notes và touch note.txt.", xp: 45, skill: 6, sec: 4, ethics: 2, rep: 1, checkCmd: ["mkdir", "touch"] },
      { id: "t3", title: "Đọc nội dung tệp mẫu", context: "Xem nội dung tệp readme.txt hoặc alert.log.", goal: "Dùng lệnh cat để đọc tệp.", xp: 45, skill: 6, sec: 4, ethics: 2, rep: 2, checkCmd: ["cat"] },
      { id: "t4", title: "Sao chép tệp an toàn", context: "Sao chép một tệp sang tên/đích khác bằng cp.", goal: "Thực hành lệnh cp <nguon> <dich>.", xp: 50, skill: 7, sec: 5, ethics: 2, rep: 2, checkCmd: ["cp"] },
      { id: "t5", title: "Di chuyển hoặc đổi tên tệp", context: "Đổi tên hoặc di chuyển tệp bằng mv.", goal: "Thực hành lệnh mv <nguon> <dich>.", xp: 55, skill: 8, sec: 5, ethics: 3, rep: 2, checkCmd: ["mv"] }
    ]
  },
  {
    id: "room_password",
    code: "PHÒNG 2",
    name: "Password Lab",
    shortDesc: "Đánh giá độ dài, đa dạng ký tự, phát hiện mẫu dễ đoán và mô phỏng 2FA.",
    missions: [
      { id: "p1", title: "Phát hiện mật khẩu yếu", context: "Kiểm tra mật khẩu ngắn hoặc mẫu phổ biến (123456, password).", goal: "Nhập mật khẩu yếu để xem cảnh báo rồi tạo mật khẩu mạnh >= 10 ký tự.", xp: 40, skill: 3, sec: 6, ethics: 2, rep: 1, minScore: 75 },
      { id: "p2", title: "Tránh mẫu dễ đoán", context: "Tránh chuỗi lặp hoặc ngày sinh quen thuộc.", goal: "Tạo mật khẩu đạt điểm đánh giá >= 80.", xp: 45, skill: 4, sec: 7, ethics: 2, rep: 1, minScore: 80 },
      { id: "p3", title: "Đa dạng ký tự chuẩn", context: "Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.", goal: "Đạt điểm đánh giá >= 85.", xp: 50, skill: 4, sec: 7, ethics: 2, rep: 2, minScore: 85 },
      { id: "p4", title: "Kích hoạt xác thực 2 yếu tố", context: "Mô phỏng xác minh mã OTP 2FA.", goal: "Tạo mật khẩu mạnh và nhấn Xác minh 2FA.", xp: 50, skill: 4, sec: 8, ethics: 2, rep: 2, require2fa: true },
      { id: "p5", title: "Bảo vệ tài khoản toàn diện", context: "Hoàn thiện cấu hình mật khẩu mạnh + 2FA.", goal: "Đạt điểm >= 85 và xác minh 2FA thành công.", xp: 60, skill: 5, sec: 9, ethics: 3, rep: 3, minScore: 85, require2fa: true }
    ]
  },
  {
    id: "room_phishing",
    code: "PHÒNG 3",
    name: "Phishing Lab",
    shortDesc: "Hộp thư 16 email nhiều mức độ: kiểm tra người gửi, liên kết, đánh dấu và xử lý.",
    missions: [
      { id: "ph1", title: "Lọc 3 email lừa đảo dễ", context: "Nhận diện email lừa đảo rõ ràng và chọn xử lý đúng.", goal: "Đánh dấu & xử lý chính xác ít nhất 3 email.", xp: 45, skill: 3, sec: 6, ethics: 3, rep: 2, targetCount: 3 },
      { id: "ph2", title: "Phân tích liên kết & người gửi", context: "So sánh tên miền thật/giả trong hộp thư.", goal: "Xử lý chính xác ít nhất 5 email.", xp: 50, skill: 4, sec: 7, ethics: 3, rep: 2, targetCount: 5 },
      { id: "ph3", title: "Phân biệt thư hợp lệ & giả mạo", context: "Tránh đánh dấu nhầm email thông báo hợp lệ.", goal: "Xử lý chính xác ít nhất 7 email.", xp: 55, skill: 4, sec: 7, ethics: 4, rep: 2, targetCount: 7 },
      { id: "ph4", title: "Xử lý email mức độ Khó", context: "Phát hiện lỗi tên miền tinh vi và bẫy OTP/file .exe.", goal: "Xử lý chính xác ít nhất 10 email.", xp: 60, skill: 5, sec: 8, ethics: 4, rep: 3, targetCount: 10 },
      { id: "ph5", title: "Chuyên gia chống Phishing", context: "Hoàn thành kiểm tra phần lớn hộp thư 16 email.", goal: "Xử lý chính xác ít nhất 12 email.", xp: 70, skill: 5, sec: 9, ethics: 5, rep: 4, targetCount: 12 }
    ]
  },
  {
    id: "room_forensics",
    code: "PHÒNG 4",
    name: "Digital Forensics",
    shortDesc: "6 hồ sơ điều tra: xem tệp, thuộc tính, tìm kiếm, sắp xếp thời gian, ghép bằng chứng & kết luận.",
    missions: [
      { id: "f1", title: "Điều tra hồ sơ & tìm bằng chứng", context: "Mở hồ sơ, tìm kiếm/sắp xếp và đánh dấu bằng chứng đúng.", goal: "Chọn đúng bằng chứng và nhấn Lập kết luận trên 1 hồ sơ.", xp: 50, skill: 6, sec: 5, ethics: 3, rep: 2, targetCases: 1 },
      { id: "f2", title: "Phân tích 2 hồ sơ sự cố", context: "So sánh thuộc tính và mốc thời gian trên 2 hồ sơ.", goal: "Hoàn thành kết luận cho ít nhất 2 hồ sơ.", xp: 55, skill: 7, sec: 6, ethics: 3, rep: 2, targetCases: 2 },
      { id: "f3", title: "Ghép nối dữ liệu bất thường", context: "Phát hiện dấu hiệu bất thường trên 3 hồ sơ.", goal: "Hoàn thành kết luận cho ít nhất 3 hồ sơ.", xp: 60, skill: 7, sec: 6, ethics: 4, rep: 3, targetCases: 3 },
      { id: "f4", title: "Điều tra chuyên sâu 4 hồ sơ", context: "Mở rộng điều tra các hồ sơ mạng và chia sẻ tệp.", goal: "Hoàn thành kết luận cho ít nhất 4 hồ sơ.", xp: 65, skill: 8, sec: 7, ethics: 4, rep: 3, targetCases: 4 },
      { id: "f5", title: "Hoàn tất hồ sơ pháp y số", context: "Tổng hợp phân tích trên toàn bộ 6 hồ sơ điều tra.", goal: "Hoàn thành kết luận cho cả 6 hồ sơ.", xp: 75, skill: 9, sec: 8, ethics: 5, rep: 4, targetCases: 6 }
    ]
  },
  {
    id: "room_network",
    code: "PHÒNG 5",
    name: "Network Lab",
    shortDesc: "Kéo thả thiết bị (PC, Laptop, Router, Switch, Server, Máy in), nối dây và kiểm tra sơ đồ.",
    missions: [
      { id: "n1", title: "Dựng mạng LAN cơ bản", context: "Có ít nhất 2 thiết bị và 1 kết nối dây trên sơ đồ.", goal: "Kéo thả/nối dây và nhấn Kiểm tra mạng.", xp: 50, skill: 7, sec: 5, ethics: 2, rep: 2, minNodes: 2, minLinks: 1 },
      { id: "n2", title: "Kết nối Router & Switch", context: "Xây dựng liên kết trung tâm giữa các thiết bị.", goal: "Có ít nhất 3 thiết bị và 2 kết nối, nhấn Kiểm tra mạng.", xp: 55, skill: 8, sec: 5, ethics: 2, rep: 2, minNodes: 3, minLinks: 2 },
      { id: "n3", title: "Tích hợp Server & Máy in", context: "Mở rộng sơ đồ thêm thiết bị dịch vụ và in ấn.", goal: "Có ít nhất 4 thiết bị và 3 kết nối, nhấn Kiểm tra mạng.", xp: 60, skill: 8, sec: 6, ethics: 2, rep: 2, minNodes: 4, minLinks: 3 },
      { id: "n4", title: "Cấu hình IP & thiết bị", context: "Chỉnh sửa thông tin IP/trạng thái thiết bị và kiểm tra.", goal: "Có ít nhất 5 thiết bị và 4 kết nối, nhấn Kiểm tra mạng.", xp: 65, skill: 9, sec: 6, ethics: 2, rep: 3, minNodes: 5, minLinks: 4 },
      { id: "n5", title: "Hoàn chỉnh sơ đồ mạng 6 loại", context: "Dựng sơ đồ đầy đủ các thiết bị và kiểm tra hợp lệ.", goal: "Có đủ 6 thiết bị và ít nhất 5 kết nối, nhấn Kiểm tra mạng.", xp: 75, skill: 10, sec: 7, ethics: 3, rep: 3, minNodes: 6, minLinks: 5 }
    ]
  },
  {
    id: "room_defense",
    code: "PHÒNG 6",
    name: "Defense Lab",
    shortDesc: "Bật/tắt tường lửa, quy tắc cho phép/chặn, bảo vệ dữ liệu, phát hiện bất thường & khôi phục.",
    missions: [
      { id: "d1", title: "Bật tường lửa & chặn cổng lạ", context: "Kích hoạt tường lửa và chặn kết nối lạ.", goal: "Bật tường lửa và đặt trạng thái Chặn cho kết nối lạ.", xp: 50, skill: 6, sec: 7, ethics: 2, rep: 2, requireFirewall: true },
      { id: "d2", title: "Chọn phương án bảo vệ dữ liệu", context: "Thiết lập cơ chế bảo vệ dữ liệu quan trọng.", goal: "Chọn phương án Sao lưu + Mã hóa và áp dụng.", xp: 55, skill: 6, sec: 8, ethics: 3, rep: 2, requireBackup: true },
      { id: "d3", title: "Xử lý hoạt động bất thường", context: "Phát hiện luồng truy vấn lạ và cô lập/chặn.", goal: "Nhấn Xử lý bất thường để cập nhật trạng thái.", xp: 60, skill: 7, sec: 8, ethics: 3, rep: 2, requireAnomalyFix: true },
      { id: "d4", title: "Khôi phục hệ thống an toàn", context: "Đưa dịch vụ trở về trạng thái ổn định sau sự cố.", goal: "Nhấn Khôi phục hệ thống.", xp: 65, skill: 7, sec: 9, ethics: 3, rep: 3, requireRestore: true },
      { id: "d5", title: "Phòng thủ toàn diện", context: "Đạt điểm an toàn >= 85 trên bảng trạng thái.", goal: "Kích hoạt đầy đủ cấu hình và đạt điểm an toàn >= 85.", xp: 75, skill: 8, sec: 10, ethics: 4, rep: 4, minSafety: 85 }
    ]
  },
  {
    id: "room_privacy",
    code: "PHÒNG 7",
    name: "Privacy Lab",
    shortDesc: "Phân loại dữ liệu cá nhân, quyền truy cập, đối tượng chia sẻ & đánh giá quyền riêng tư.",
    missions: [
      { id: "pr1", title: "Ẩn dữ liệu nhạy cảm", context: "Không công khai số CCCD, địa chỉ chi tiết và mã OTP.", goal: "Đặt mức riêng tư Riêng tư cho các mục nhạy cảm.", xp: 45, skill: 3, sec: 6, ethics: 7, rep: 3, minPrivacy: 60 },
      { id: "pr2", title: "Thiết lập quyền truy cập", context: "Kiểm soát ai được xem thông tin cá nhân.", goal: "Đạt điểm đánh giá quyền riêng tư >= 75.", xp: 50, skill: 4, sec: 6, ethics: 8, rep: 3, minPrivacy: 75 },
      { id: "pr3", title: "Chọn đối tượng chia sẻ phù hợp", context: "Chỉ chia sẻ thông tin học tập cho nhóm được phép.", goal: "Đạt điểm đánh giá quyền riêng tư >= 85.", xp: 55, skill: 4, sec: 7, ethics: 8, rep: 4, minPrivacy: 85 },
      { id: "pr4", title: "Rà soát hồ sơ công khai", context: "Kiểm tra lại toàn bộ mục dữ liệu cá nhân.", goal: "Đạt điểm đánh giá quyền riêng tư >= 90.", xp: 60, skill: 4, sec: 7, ethics: 9, rep: 4, minPrivacy: 90 },
      { id: "pr5", title: "Chuẩn mực bảo vệ dữ liệu", context: "Đạt điểm đánh giá quyền riêng tư tối đa (100/100).", goal: "Đạt điểm đánh giá quyền riêng tư 100.", xp: 70, skill: 5, sec: 8, ethics: 10, rep: 5, minPrivacy: 100 }
    ]
  },
  {
    id: "room_hacktivist",
    code: "PHÒNG 8",
    name: "Hacktivist Lab",
    shortDesc: "Kiểm chứng tin, phân tích nguồn, sắp xếp bằng chứng, thông điệp & thiết kế áp phích.",
    missions: [
      { id: "h1", title: "Kiểm chứng tin & nguồn tin", context: "Phân tích độ tin cậy nguồn và thông tin sai lệch.", goal: "Chọn đúng nguồn đáng tin cậy & xác nhận kiểm chứng.", xp: 50, skill: 4, sec: 5, ethics: 7, rep: 5, requireVerify: true },
      { id: "h2", title: "Sắp xếp chuỗi bằng chứng", context: "Sắp xếp các bước xác minh bằng chứng theo đúng thứ tự.", goal: "Sắp xếp đúng thứ tự bằng chứng.", xp: 55, skill: 4, sec: 5, ethics: 7, rep: 6, requireOrder: true },
      { id: "h3", title: "Xây dựng thông điệp cộng đồng", context: "Soạn thông điệp truyền thông rõ ràng, tích cực.", goal: "Nhập thông điệp >= 12 ký tự và cập nhật áp phích.", xp: 55, skill: 5, sec: 6, ethics: 8, rep: 6, minMsgLen: 12 },
      { id: "h4", title: "Thiết kế áp phích tuyên truyền", context: "Chọn mẫu, tiêu đề và thông điệp cho áp phích.", goal: "Tùy chỉnh mẫu áp phích và xuất bản chiến dịch.", xp: 65, skill: 5, sec: 6, ethics: 8, rep: 7, requirePoster: true },
      { id: "h5", title: "Lan tỏa chiến dịch an toàn số", context: "Hoàn thiện đầy đủ kiểm chứng, sắp xếp và áp phích.", goal: "Hoàn thiện áp phích chiến dịch cộng đồng.", xp: 75, skill: 6, sec: 7, ethics: 9, rep: 9, requirePoster: true }
    ]
  }
];