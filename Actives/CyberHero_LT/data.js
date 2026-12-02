const HEROES_DATA = [
  {
    id: "white_hat",
    name: "WHITE HAT",
    colorHex: "#00b7ff",
    role: "Bảo vệ hệ thống",
    unlockXp: 0,
    description: "Bảo vệ tài khoản, phát hiện lỗ hổng trong môi trường được cấp phép và khôi phục hệ thống giả lập an toàn.",
    ethicsNote: "Luôn hành động có sự cho phép và ưu tiên phòng thủ, vá lỗ hổng."
  },
  {
    id: "black_hat",
    name: "BLACK HAT",
    colorHex: "#ff3b5c",
    role: "Tìm hiểu tư duy kẻ tấn công",
    unlockXp: 150,
    description: "Phân tích các tình huống tấn công giả lập, nhận diện điểm yếu và hậu quả của hành vi độc hại (không tạo công cụ tấn công thật).",
    ethicsNote: "Nghiên cứu cách tấn công mô phỏng để hiểu rủi ro và ngăn chặn kẻ xấu."
  },
  {
    id: "gray_hat",
    name: "GRAY HAT",
    colorHex: "#b84dff",
    role: "Điều tra lỗ hổng",
    unlockXp: 300,
    description: "Điều tra sự cố, đánh giá ranh giới đạo đức và lựa chọn cách báo cáo lỗ hổng minh bạch, đúng quy chuẩn.",
    ethicsNote: "Cân nhắc kỹ giữa việc phát hiện lỗ hổng và quy trình báo cáo có trách nhiệm."
  },
  {
    id: "hacktivist",
    name: "HACKTIVIST",
    colorHex: "#00e676",
    role: "Nhà hoạt động xã hội trên không gian mạng",
    unlockXp: 450,
    description: "Bảo vệ quyền riêng tư, xác minh thông tin, thu thập bằng chứng công khai và nâng cao nhận thức cộng đồng.",
    ethicsNote: "Sử dụng kiến thức số để chống tin giả và bảo vệ cộng đồng an toàn."
  }
];

const RANKS_DATA = [
  { name: "Newbie Hacker", minXp: 0 },
  { name: "Cyber Explorer", minXp: 200 },
  { name: "Security Analyst", minXp: 500 },
  { name: "Cyber Guardian", minXp: 900 },
  { name: "Legendary Hacker", minXp: 1400 }
];

const BADGES_DATA = [
  {
    id: "badge_first_step",
    title: "Tân Binh Khởi Động",
    desc: "Hoàn thành nhiệm vụ đầu tiên tại Học viện Cyber City.",
    check: (st) => st.completedMissionIds.length >= 1
  },
  {
    id: "badge_phish_hunter",
    title: "Mắt Thần Chống Lừa Đảo",
    desc: "Hoàn thành nhiệm vụ 'Email bí ẩn' và nhận diện dấu hiệu giả mạo.",
    check: (st) => st.completedMissionIds.includes("z1_m1")
  },
  {
    id: "badge_crypto_mind",
    title: "Nhà Giải Mã Logic",
    desc: "Đạt chỉ số IQ từ 20 trở lên qua các thử thách phân tích & mật mã.",
    check: (st) => st.iq >= 20
  },
  {
    id: "badge_shield_master",
    title: "Người Giữ Khiên Bảo Mật",
    desc: "Đạt chỉ số Security từ 25 trở lên qua bảo vệ hệ thống & dữ liệu.",
    check: (st) => st.security >= 25
  },
  {
    id: "badge_digital_ethics",
    title: "Đại Sứ Đạo Đức Số",
    desc: "Đạt chỉ số Ethics từ 22 trở lên qua các quyết định có trách nhiệm.",
    check: (st) => st.ethics >= 22
  },
  {
    id: "badge_cyber_hero_legend",
    title: "Huyền Thoại Cyber Hero",
    desc: "Hoàn thành toàn bộ 30 nhiệm vụ tại cả 6 khu vực.",
    check: (st) => st.completedMissionIds.length >= 30
  }
];

const ZONES_DATA = [
  {
    id: "zone_1",
    number: 1,
    name: "Phòng máy chủ",
    description: "Kiểm tra cổng dịch vụ giả lập, khóa tài khoản mặc định và thiết lập lớp phòng thủ đầu tiên.",
    missions: [
      {
        id: "z1_m1",
        title: "Email bí ẩn",
        mechanic: "email_audit",
        typeLabel: "Phân tích email lừa đảo",
        desc: "Kiểm tra email giả lập gửi tới học viện và đánh dấu các dấu hiệu lừa đảo (phishing).",
        guide: "Chọn tất cả các dấu hiệu đáng ngờ trong email mô phỏng bên dưới.",
        xpReward: 40,
        stats: { iq: 2, security: 4, ethics: 1, reputation: 1 },
        emailSample: {
          from: "ho-tro-khancap@cybercity-baomat-vn.example",
          subject: "KHẨN: Tài khoản của bạn sẽ bị xóa sau 15 phút!",
          body: "Vui lòng bấm vào đường dẫn lạ và nhập lại mật khẩu hiện tại ngay lập tức để tránh mất dữ liệu."
        },
        options: [
          "Địa chỉ người gửi dùng tên miền lạ giống cơ quan chính thức",
          "Hối thúc hành động khẩn cấp trong 15 phút",
          "Yêu cầu nhập lại mật khẩu qua liên kết lạ",
          "Có lịch học ngoại khóa định kỳ của câu lạc bộ"
        ],
        correctMulti: [
          "Địa chỉ người gửi dùng tên miền lạ giống cơ quan chính thức",
          "Hối thúc hành động khẩn cấp trong 15 phút",
          "Yêu cầu nhập lại mật khẩu qua liên kết lạ"
        ],
        explanation: "Email lừa đảo thường giả mạo tên miền, tạo áp lực thời gian và dẫn tới trang thu thập thông tin."
      },
      {
        id: "z1_m2",
        title: "Mật khẩu bất khả xâm phạm",
        mechanic: "password_lab",
        typeLabel: "Phát hiện mật khẩu yếu & tạo mật khẩu mạnh",
        desc: "Chọn các mật khẩu yếu trong danh sách và tự tạo một mật khẩu thử nghiệm đạt chuẩn mạnh.",
        guide: "Chọn mật khẩu yếu, đồng thời nhập mật khẩu mạnh (>= 10 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt).",
        xpReward: 45,
        stats: { iq: 2, security: 5, ethics: 1, reputation: 1 },
        options: ["123456", "password", "NgaySinh2003", "qwerty"],
        correctMulti: ["123456", "password", "NgaySinh2003", "qwerty"],
        explanation: "Mật khẩu dài, đa dạng ký tự và không gắn với thông tin cá nhân dễ đoán sẽ an toàn hơn nhiều."
      },
      {
        id: "z1_m3",
        title: "Phòng thủ máy chủ",
        mechanic: "toggle",
        typeLabel: "Xây dựng hệ thống phòng thủ giả lập",
        desc: "Kích hoạt các biện pháp phòng thủ phù hợp để bảo vệ máy chủ mô phỏng.",
        guide: "Chọn đúng các lớp bảo vệ an toàn.",
        xpReward: 45,
        stats: { iq: 2, security: 5, ethics: 1, reputation: 2 },
        options: [
          "Xác thực hai yếu tố (2FA)",
          "Tường lửa & kiểm soát cổng truy cập",
          "Sao lưu dữ liệu định kỳ",
          "Tắt toàn bộ bản cập nhật bảo mật"
        ],
        correctMulti: [
          "Xác thực hai yếu tố (2FA)",
          "Tường lửa & kiểm soát cổng truy cập",
          "Sao lưu dữ liệu định kỳ"
        ],
        explanation: "2FA, kiểm soát mạng và sao lưu định kỳ tạo thành các lớp phòng thủ bổ trợ cho nhau."
      },
      {
        id: "z1_m4",
        title: "Khóa cổng quản trị dự phòng",
        mechanic: "cipher",
        typeLabel: "Giải mã mật mã",
        desc: "Giải mã mật mã dịch chuyển Caesar ngược 1 bước (A<-B, B<-C...): 'L P D G'",
        guide: "Lùi mỗi chữ cái 1 bước trong bảng chữ cái (L->K, P->O, D->C, G->F).",
        xpReward: 45,
        stats: { iq: 4, security: 3, ethics: 1, reputation: 1 },
        answer: "KOCF",
        explanation: "Lùi mỗi chữ cái 1 bước từ 'L P D G' ta được mã khóa 'KOCF'."
      },
      {
        id: "z1_m5",
        title: "Quy trình đăng nhập an toàn",
        mechanic: "order",
        typeLabel: "Sắp xếp quy trình bảo vệ tài khoản",
        desc: "Kéo thả sắp xếp quy trình ứng phó khi nghi ngờ có đăng nhập bất thường.",
        guide: "Sắp xếp từ bước 1 đến bước 3.",
        xpReward: 50,
        stats: { iq: 3, security: 4, ethics: 2, reputation: 2 },
        items: ["Kiểm tra lịch sử đăng nhập & thiết bị", "Đổi mật khẩu mạnh mới", "Bật xác thực hai yếu tố"],
        correctOrder: ["Kiểm tra lịch sử đăng nhập & thiết bị", "Đổi mật khẩu mạnh mới", "Bật xác thực hai yếu tố"],
        explanation: "Rà soát phiên đăng nhập, đổi mật khẩu và kích hoạt 2FA giúp khóa chặt tài khoản."
      }
    ]
  },
  {
    id: "zone_2",
    number: 2,
    name: "Trung tâm điều tra",
    description: "Truy vết dấu vết sự cố giả lập, rà soát rò rỉ thông tin và đánh giá đạo đức số.",
    missions: [
      {
        id: "z2_m1",
        title: "Truy tìm dữ liệu",
        mechanic: "data_audit",
        typeLabel: "Phân loại thông tin cá nhân",
        desc: "Rà soát hồ sơ công khai giả lập và chọn những thông tin cá nhân nhạy cảm đang bị để lộ không phù hợp.",
        guide: "Chọn thông tin nhạy cảm không nên đăng công khai.",
        xpReward: 50,
        stats: { iq: 3, security: 4, ethics: 4, reputation: 1 },
        profileSample: {
          nickname: "Học viên Cyber_09",
          leakedItems: [
            "Số CCCD / giấy tờ định danh",
            "Địa chỉ nhà chi tiết & lịch vắng nhà",
            "Mã xác thực OTP đăng nhập"
          ],
          safeItem: "Sở thích: Đọc sách khoa học & lập trình"
        },
        options: [
          "Số CCCD / giấy tờ định danh",
          "Địa chỉ nhà chi tiết & lịch vắng nhà",
          "Mã xác thực OTP đăng nhập",
          "Sở thích: Đọc sách khoa học & lập trình"
        ],
        correctMulti: [
          "Số CCCD / giấy tờ định danh",
          "Địa chỉ nhà chi tiết & lịch vắng nhà",
          "Mã xác thực OTP đăng nhập"
        ],
        explanation: "Giấy tờ định danh, địa chỉ chi tiết và mã OTP là dữ liệu nhạy cảm cần giữ kín tuyệt đối."
      },
      {
        id: "z2_m2",
        title: "Mật mã bí ẩn",
        mechanic: "cipher",
        typeLabel: "Giải mã mật mã",
        desc: "Giải mã thông điệp đảo ngược để tìm manh mối điều tra: 'N A U Q'",
        guide: "Đọc ngược chuỗi ký tự từ phải sang trái.",
        xpReward: 45,
        stats: { iq: 4, security: 2, ethics: 1, reputation: 2 },
        answer: "QUAN",
        explanation: "Đảo ngược 'N A U Q' ta được từ 'QUAN'."
      },
      {
        id: "z2_m3",
        title: "Sự thật hay tin giả",
        mechanic: "fact_check",
        typeLabel: "Kiểm chứng tin tức & nguồn tin",
        desc: "Một bài đăng giả lập cảnh báo 'sập toàn bộ mạng trường học trong 5 phút tới' mà không có nguồn xác nhận. Hãy chọn cách kiểm chứng đúng.",
        guide: "Chọn các bước xác minh đáng tin cậy trước khi tin hoặc lan truyền.",
        xpReward: 50,
        stats: { iq: 4, security: 2, ethics: 5, reputation: 3 },
        options: [
          "Kiểm tra thông báo chính thức từ kênh quản trị của trường",
          "Đối chiếu thời điểm, ngữ cảnh và bằng chứng độc lập",
          "Chia sẻ gấp vào nhóm chat để 'cảnh báo cho chắc'"
        ],
        correctMulti: [
          "Kiểm tra thông báo chính thức từ kênh quản trị của trường",
          "Đối chiếu thời điểm, ngữ cảnh và bằng chứng độc lập"
        ],
        explanation: "Kiểm chứng nguồn chính thống và bằng chứng giúp ngăn tin giả gây hoang mang."
      },
      {
        id: "z2_m4",
        title: "Ranh giới Hacker",
        mechanic: "ethics",
        typeLabel: "Đưa ra quyết định trong tình huống đạo đức số",
        desc: "Em tìm thấy một trang web thử nghiệm có lỗ hổng nhưng không có quyền kiểm thử hệ thống đó. Em nên làm gì?",
        guide: "Chọn cách hành xử đúng đạo đức và pháp luật.",
        xpReward: 55,
        stats: { iq: 2, security: 3, ethics: 6, reputation: 3 },
        options: [
          "Dừng lại đúng ranh giới và báo cáo lỗ hổng qua kênh phụ trách có thẩm quyền",
          "Tiếp tục thử xâm nhập sâu hơn để chứng minh kỹ năng",
          "Phát tán thông tin lỗ hổng công khai khi chưa thông báo cho đơn vị quản lý"
        ],
        correctSingle: "Dừng lại đúng ranh giới và báo cáo lỗ hổng qua kênh phụ trách có thẩm quyền",
        explanation: "Tôn trọng phạm vi được phép và báo cáo có trách nhiệm là ranh giới quan trọng của an ninh mạng."
      },
      {
        id: "z2_m5",
        title: "Chiến dịch bảo vệ cộng đồng",
        mechanic: "campaign_builder",
        typeLabel: "Thiết kế thông điệp tuyên truyền an toàn mạng",
        desc: "Ghép 3 thành phần để tạo thông điệp tuyên truyền chuẩn về quyền riêng tư và an toàn số cho học sinh.",
        guide: "Chọn đúng 3 thông điệp an toàn và đạo đức số.",
        xpReward: 60,
        stats: { iq: 3, security: 4, ethics: 5, reputation: 6 },
        options: [
          "Không bấm link lạ hay chia sẻ mã OTP",
          "Dùng mật khẩu mạnh & bật xác thực 2 yếu tố",
          "Xin phép trước khi đăng ảnh hoặc thông tin người khác",
          "Đăng công khai mật khẩu để dễ nhớ"
        ],
        correctMulti: [
          "Không bấm link lạ hay chia sẻ mã OTP",
          "Dùng mật khẩu mạnh & bật xác thực 2 yếu tố",
          "Xin phép trước khi đăng ảnh hoặc thông tin người khác"
        ],
        explanation: "Thông điệp an toàn mạng hiệu quả cần kết hợp cảnh giác lừa đảo, bảo vệ tài khoản và tôn trọng quyền riêng tư."
      }
    ]
  },
  {
    id: "zone_3",
    number: 3,
    name: "Mạng lưới dữ liệu",
    description: "Bảo vệ kết nối mạng, nhận diện mã hóa an toàn và sắp xếp quy trình truyền dữ liệu.",
    missions: [
      { id: "z3_m1", title: "Kết nối mã hóa an toàn", mechanic: "toggle", typeLabel: "Phân tích kết nối mạng", desc: "Chọn các đặc điểm của kênh truyền dữ liệu an toàn.", guide: "Chọn những đặc điểm bảo vệ dữ liệu trên đường truyền.", xpReward: 50, stats: { iq: 3, security: 5, ethics: 1, reputation: 2 }, options: ["Có mã hóa kênh truyền", "Chứng chỉ hợp lệ của tổ chức", "Truyền mật khẩu dạng chữ thuần không mã hóa", "Cảnh báo khi chứng chỉ không hợp lệ"], correctMulti: ["Có mã hóa kênh truyền", "Chứng chỉ hợp lệ của tổ chức", "Cảnh báo khi chứng chỉ không hợp lệ"], explanation: "Mã hóa và kiểm tra chứng chỉ giúp giảm rủi ro nghe lén hoặc giả mạo trên mạng." },
      { id: "z3_m2", title: "Thứ tự bắt tay bảo mật", mechanic: "order", typeLabel: "Kéo thả sắp xếp dữ liệu", desc: "Sắp xếp các bước thiết lập phiên làm việc an toàn theo thứ tự.", guide: "Kéo thả theo trình tự chuẩn.", xpReward: 50, stats: { iq: 4, security: 4, ethics: 1, reputation: 2 }, items: ["Khởi tạo kết nối", "Xác thực danh tính", "Trao đổi khóa phiên"], correctOrder: ["Khởi tạo kết nối", "Xác thực danh tính", "Trao đổi khóa phiên"], explanation: "Thiết lập kết nối, xác thực danh tính và trao đổi khóa bảo vệ luồng dữ liệu." },
      { id: "z3_m3", title: "Mật mã số thành chữ", mechanic: "cipher", typeLabel: "Giải mã mật mã", desc: "Giải mã vị trí chữ cái (1=A... 5=E, 14=N, 20=T): '14 - 5 - 20'", guide: "14 là N, 5 là E, 20 là T.", xpReward: 50, stats: { iq: 5, security: 2, ethics: 1, reputation: 2 }, answer: "NET", explanation: "14->N, 5->E, 20->T ghép thành 'NET'." },
      { id: "z3_m4", title: "Wi-Fi công cộng thận trọng", mechanic: "ethics", typeLabel: "Đưa ra quyết định trong tình huống đạo đức số", desc: "Khi dùng Wi-Fi công cộng, lựa chọn nào an toàn nhất?", guide: "Chọn phương án an toàn cho dữ liệu cá nhân.", xpReward: 55, stats: { iq: 2, security: 5, ethics: 3, reputation: 2 }, options: ["Tránh thao tác nhạy cảm và dùng kết nối được mã hóa", "Tắt mọi bảo vệ để kết nối nhanh nhất", "Chia sẻ mật khẩu cá nhân cho người lạ"], correctSingle: "Tránh thao tác nhạy cảm và dùng kết nối được mã hóa", explanation: "Hạn chế giao dịch nhạy cảm trên mạng công cộng giúp bảo vệ tài khoản." },
      { id: "z3_m5", title: "Kiểm tra tệp tải về", mechanic: "toggle", typeLabel: "Tìm manh mối", desc: "Chọn dấu hiệu cảnh báo khi tải tệp từ nguồn không rõ ràng.", guide: "Chọn yếu tố khiến tệp tải về cần cảnh giác.", xpReward: 55, stats: { iq: 3, security: 5, ethics: 2, reputation: 2 }, options: ["Nguồn tải không chính thống", "Phần mở rộng lạ không khớp mô tả", "Tệp có chữ ký số hợp lệ từ nhà phát hành", "Bị phần mềm bảo mật cảnh báo"], correctMulti: ["Nguồn tải không chính thống", "Phần mở rộng lạ không khớp mô tả", "Bị phần mềm bảo mật cảnh báo"], explanation: "Kiểm tra nguồn gốc và phần mở rộng giúp tránh rủi ro từ tệp không an toàn." }
    ]
  },
  {
    id: "zone_4",
    number: 4,
    name: "Phòng phân tích",
    description: "Phân tích thông tin, chống tin giả, kiểm chứng nguồn và đánh giá rủi ro.",
    missions: [
      { id: "z4_m1", title: "Đối chiếu bằng chứng số", mechanic: "toggle", typeLabel: "Xác minh nguồn tin", desc: "Chọn các bước kiểm chứng thông tin đáng tin cậy.", guide: "Chọn cách xác minh thông tin chuẩn.", xpReward: 55, stats: { iq: 4, security: 2, ethics: 5, reputation: 3 }, options: ["Đối chiếu nguồn chính thống", "Kiểm tra ngày đăng & ngữ cảnh gốc", "Chia sẻ ngay khi thấy tiêu đề gây sốc", "Tìm bằng chứng độc lập"], correctMulti: ["Đối chiếu nguồn chính thống", "Kiểm tra ngày đăng & ngữ cảnh gốc", "Tìm bằng chứng độc lập"], explanation: "Đối chiếu nguồn và ngữ cảnh giúp tránh lan truyền thông tin sai lệch." },
      { id: "z4_m2", title: "Quy trình kiểm chứng tin tức", mechanic: "order", typeLabel: "Kéo thả sắp xếp dữ liệu", desc: "Sắp xếp 3 bước kiểm tra thông tin trước khi chia sẻ.", guide: "Kéo thả theo trình tự từ quan sát đến chia sẻ.", xpReward: 55, stats: { iq: 4, security: 2, ethics: 4, reputation: 3 }, items: ["Đọc kỹ nội dung & nguồn gốc", "Đối chiếu nhiều nguồn uy tín", "Chỉ chia sẻ khi đã xác minh"], correctOrder: ["Đọc kỹ nội dung & nguồn gốc", "Đối chiếu nhiều nguồn uy tín", "Chỉ chia sẻ khi đã xác minh"], explanation: "Kiểm chứng kỹ trước khi chia sẻ bảo vệ uy tín cộng đồng." },
      { id: "z4_m3", title: "Giải mã từ khóa phân tích", mechanic: "cipher", typeLabel: "Giải mã mật mã", desc: "Đảo ngược chuỗi ký tự: 'C I G O L'", guide: "Đọc ngược từ cuối lên đầu.", xpReward: 55, stats: { iq: 5, security: 2, ethics: 2, reputation: 2 }, answer: "LOGIC", explanation: "Đảo ngược 'C I G O L' là 'LOGIC'." },
      { id: "z4_m4", title: "Chia sẻ ảnh bạn bè", mechanic: "ethics", typeLabel: "Đưa ra quyết định trong tình huống đạo đức số", desc: "Khi muốn đăng ảnh có mặt bạn bè, em nên làm gì?", guide: "Chọn hành động tôn trọng quyền riêng tư.", xpReward: 60, stats: { iq: 2, security: 3, ethics: 6, reputation: 4 }, options: ["Xin phép trước khi đăng tải", "Đăng công khai kèm địa chỉ cá nhân", "Chỉnh sửa trêu chọc rồi đăng"], correctSingle: "Xin phép trước khi đăng tải", explanation: "Xin phép trước khi đăng ảnh thể hiện sự tôn trọng quyền riêng tư." },
      { id: "z4_m5", title: "Dấu hiệu trang web giả mạo", mechanic: "toggle", typeLabel: "Phân tích giao diện giả mạo", desc: "Chọn điểm thường xuất hiện trên trang đăng nhập giả mạo.", guide: "Chọn dấu hiệu đáng ngờ.", xpReward: 60, stats: { iq: 4, security: 5, ethics: 2, reputation: 2 }, options: ["Tên miền lạ dễ gây nhầm lẫn", "Lỗi chính tả hoặc giao diện chắp vá", "Chứng chỉ bảo mật hợp pháp khớp tên miền", "Yêu cầu thông tin vượt mức cần thiết"], correctMulti: ["Tên miền lạ dễ gây nhầm lẫn", "Lỗi chính tả hoặc giao diện chắp vá", "Yêu cầu thông tin vượt mức cần thiết"], explanation: "Quan sát tên miền và yêu cầu thông tin giúp nhận diện trang giả mạo." }
    ]
  },
  {
    id: "zone_5",
    number: 5,
    name: "Thành phố dữ liệu",
    description: "Bảo vệ hạ tầng số của cộng đồng, trường học và dịch vụ công mô phỏng.",
    missions: [
      { id: "z5_m1", title: "Bảo vệ hồ sơ học tập", mechanic: "toggle", typeLabel: "Bảo vệ dữ liệu tổ chức", desc: "Chọn biện pháp bảo vệ dữ liệu học tập trong trường học mô phỏng.", guide: "Chọn giải pháp bảo vệ dữ liệu phù hợp.", xpReward: 60, stats: { iq: 3, security: 5, ethics: 4, reputation: 3 }, options: ["Phân quyền truy cập theo đúng vai trò", "Sao lưu dữ liệu định kỳ", "Dùng chung tài khoản quản trị cho tất cả", "Cập nhật bản vá bảo mật kịp thời"], correctMulti: ["Phân quyền truy cập theo đúng vai trò", "Sao lưu dữ liệu định kỳ", "Cập nhật bản vá bảo mật kịp thời"], explanation: "Phân quyền, sao lưu và cập nhật giúp bảo vệ dữ liệu tổ chức." },
      { id: "z5_m2", title: "Phản ứng khi phát hiện rò rỉ", mechanic: "order", typeLabel: "Sắp xếp quy trình ứng phó", desc: "Sắp xếp thứ tự xử lý khi phát hiện tệp dữ liệu thử nghiệm chia sẻ nhầm quyền.", guide: "Kéo thả theo trình tự chuẩn.", xpReward: 60, stats: { iq: 4, security: 4, ethics: 4, reputation: 3 }, items: ["Thu hồi quyền chia sẻ nhầm", "Đánh giá phạm vi dữ liệu bị ảnh hưởng", "Thông báo cho người phụ trách"], correctOrder: ["Thu hồi quyền chia sẻ nhầm", "Đánh giá phạm vi dữ liệu bị ảnh hưởng", "Thông báo cho người phụ trách"], explanation: "Thu hồi quyền sớm giúp giảm rủi ro lộ lọt thông tin." },
      { id: "z5_m3", title: "Giải mã mật mã thành phố", mechanic: "cipher", typeLabel: "Giải mã mật mã", desc: "Lùi mỗi chữ cái 1 bước trong bảng chữ cái: 'C B S F'", guide: "C->B, B->A, S->R, F->E.", xpReward: 60, stats: { iq: 5, security: 3, ethics: 2, reputation: 3 }, answer: "BARE", explanation: "C-1=B, B-1=A, S-1=R, F-1=E -> BARE." },
      { id: "z5_m4", title: "Văn hóa số tích cực", mechanic: "ethics", typeLabel: "Đưa ra quyết định trong tình huống đạo đức số", desc: "Thông điệp nào phù hợp nhất cho hoạt động tuyên truyền an toàn mạng ở trường học?", guide: "Chọn thông điệp giáo dục tích cực.", xpReward: 65, stats: { iq: 2, security: 4, ethics: 5, reputation: 6 }, options: ["Cảnh giác lừa đảo, bảo vệ mật khẩu và tôn trọng quyền riêng tư số", "Khuyến khích tò mò xâm nhập trái phép", "Bỏ qua cảnh báo bảo mật"], correctSingle: "Cảnh giác lừa đảo, bảo vệ mật khẩu và tôn trọng quyền riêng tư số", explanation: "Tuyên truyền phòng vệ và đạo đức số giúp cộng đồng an toàn hơn." },
      { id: "z5_m5", title: "Giám sát dịch vụ thành phố", mechanic: "toggle", typeLabel: "Tìm manh mối", desc: "Chọn chỉ số cảnh báo sớm dịch vụ số gặp bất thường.", guide: "Chọn dấu hiệu bất thường của hệ thống.", xpReward: 65, stats: { iq: 4, security: 5, ethics: 2, reputation: 3 }, options: ["Lưu lượng truy cập tăng đột biến bất thường", "Thời gian phản hồi chậm bất thường", "Hoạt động bình thường theo kế hoạch", "Lỗi xác thực tăng vọt trong thời gian ngắn"], correctMulti: ["Lưu lượng truy cập tăng đột biến bất thường", "Thời gian phản hồi chậm bất thường", "Lỗi xác thực tăng vọt trong thời gian ngắn"], explanation: "Giám sát bất thường giúp phát hiện sớm sự cố hệ thống." }
    ]
  },
  {
    id: "zone_6",
    number: 6,
    name: "Nhiệm vụ tối thượng",
    description: "Thử thách tổng hợp toàn bộ kỹ năng điều tra, phòng thủ, giải mã và đạo đức của Cyber Hero.",
    missions: [
      { id: "z6_m1", title: "Tổng hợp phòng thủ đa tầng", mechanic: "toggle", typeLabel: "Xây dựng hệ thống phòng thủ giả lập", desc: "Chọn đầy đủ các trụ cột bảo vệ an toàn thông tin.", guide: "Chọn các trụ cột phòng thủ đúng.", xpReward: 70, stats: { iq: 5, security: 6, ethics: 3, reputation: 3 }, options: ["Quản lý danh tính & xác thực mạnh", "Bảo vệ dữ liệu & sao lưu", "Cập nhật vá lỗi & giám sát", "Bỏ mặc tài khoản cũ không dùng"], correctMulti: ["Quản lý danh tính & xác thực mạnh", "Bảo vệ dữ liệu & sao lưu", "Cập nhật vá lỗi & giám sát"], explanation: "Phòng thủ đa tầng phối hợp xác thực, dữ liệu và giám sát." },
      { id: "z6_m2", title: "Chuỗi ứng cứu khẩn cấp", mechanic: "order", typeLabel: "Kéo thả sắp xếp dữ liệu", desc: "Sắp xếp quy trình ứng cứu sự cố từ phát hiện đến rút kinh nghiệm.", guide: "Kéo thả theo thứ tự chuẩn.", xpReward: 70, stats: { iq: 5, security: 5, ethics: 3, reputation: 4 }, items: ["Phát hiện & cô lập sự cố", "Điều tra nguyên nhân & khắc phục", "Cập nhật phòng thủ & rút kinh nghiệm"], correctOrder: ["Phát hiện & cô lập sự cố", "Điều tra nguyên nhân & khắc phục", "Cập nhật phòng thủ & rút kinh nghiệm"], explanation: "Ứng cứu theo quy trình giúp khắc phục triệt để và củng cố hệ thống." },
      { id: "z6_m3", title: "Mật mã Cyber Hero", mechanic: "cipher", typeLabel: "Giải mã mật mã", desc: "Đảo ngược chuỗi ký tự: 'O R E H'", guide: "Đọc ngược từ phải sang trái.", xpReward: 70, stats: { iq: 6, security: 4, ethics: 3, reputation: 4 }, answer: "HERO", explanation: "Đảo ngược 'O R E H' là 'HERO'." },
      { id: "z6_m4", title: "Quyết định danh dự Cyber Hero", mechanic: "ethics", typeLabel: "Đưa ra quyết định trong tình huống đạo đức số", desc: "Nếu được đề nghị trao đổi dữ liệu riêng tư trái phép, em chọn gì?", guide: "Chọn phương án giữ vững đạo đức số.", xpReward: 75, stats: { iq: 3, security: 4, ethics: 8, reputation: 6 }, options: ["Từ chối tuyệt đối và không thu thập hay mua bán dữ liệu trái phép", "Nhận lời thử một lần", "Trao đổi để lấy danh tiếng"], correctSingle: "Từ chối tuyệt đối và không thu thập hay mua bán dữ liệu trái phép", explanation: "Cyber Hero luôn giữ vững đạo đức và tôn trọng quyền riêng tư." },
      { id: "z6_m5", title: "Lễ vinh danh Học viện Cyber City", mechanic: "toggle", typeLabel: "Tổng kết năng lực Cyber Hero", desc: "Chọn những phẩm chất cốt lõi của một Cyber Hero.", guide: "Chọn tất cả phẩm chất đúng.", xpReward: 80, stats: { iq: 5, security: 6, ethics: 6, reputation: 6 }, options: ["Tư duy phân tích & cảnh giác", "Tôn trọng quyền riêng tư & đạo đức số", "Hành động trong phạm vi được phép", "Phá hoại hệ thống để thể hiện bản thân"], correctMulti: ["Tư duy phân tích & cảnh giác", "Tôn trọng quyền riêng tư & đạo đức số", "Hành động trong phạm vi được phép"], explanation: "Năng lực kỹ thuật đi đôi với đạo đức số tạo nên Cyber Hero." }
    ]
  }
];