/*********************************************************
 *  thk | MỤC: 📝 ĐĂNG KÝ THI MOS  (bản 5.3 — trang tra cứu ghi rõ Thi lần đầu / Thi lại từng môn, thí sinh thi 2 lần cùng môn hoặc 2 ngày đều hiện đủ; nút tự sửa tên trường và bảng danh sách trường ngay trong hồ sơ, Hoàn tác và Làm lại nằm cạnh tên học viên; tên trường lưu ở Hạng Mục cột S-T, sửa ở Cài đặt chung; đổi lịch đăng ký sang ngày đang mở rồi gợi ý ca; nút Hoàn tác, Làm lại trong hồ sơ; 🏫 sửa tên trường theo danh sách chuẩn (từng bạn, đang lọc, cả khu vực); nút Bỏ hết lọc; gợi ý xếp ca chọn được ngày khác, trạng thái theo form; tô nền ô học viên đã tích Zalo và ô bị trùng; ↪ tích chọn học viên hoặc cả ngày để dời sang ngày thi đang mở, còn hạn; Cài đặt chung xếp thành 5 bước; Cài đặt chung có thêm địa điểm thi, ca thi, ngôn ngữ; nút Sao chép ở Xuất danh sách; sửa Nơi công tác ngay trong danh sách chính thức, đồng bộ với hồ sơ học viên; 📤 Xuất danh sách kiểu New / Cũ ở tab DS chính thức; danh sách chính thức của APD theo mẫu cột riêng; thẻ file ở trang chủ gọn lại; ⚙️ Cài đặt chung cho Toàn quốc và APD, danh sách file chia theo bên, phiếu dự thi chính thức ở trang tra cứu; 📢 Tin lịch thi gửi nhóm Zalo, ngày đã chốt, quy tắc; tô màu đánh dấu học viên, báo học viên mới chưa đọc; Việc cần xử lý chỉ hiện việc còn thiếu; hồ sơ: đầu và cuối khung luôn hiện, chỉ phần giữa cuộn; khung Việc cần xử lý 6 bước ở cột phải, thu gọn được thành biểu tượng; gộp Lịch & ca với Ngày thi)
 *  - Danh sách file Google Sheet đăng ký (dán link → Duyệt → lưu lại)
 *  - Mở file: chia Hà Nội / TP.HCM; xem, đánh dấu lỗi, lọc trùng, sửa học viên;
 *    ẩn hàng; đánh dấu đăng ký thi lại; xem bill ngay trong web;
 *    xếp ngày + ca (gợi ý chia đều các ca); hủy thi / dời lịch;
 *    sao chép thông tin đầy đủ để nhắn tin; quản lý ngày thi, sức chứa ca.
 *  Dữ liệu gốc trong Google Sheet KHÔNG bị sửa: mọi thay đổi lưu ở
 *  thẻ "thk chốt" và "thk lịch" trong chính file đó.
 *********************************************************/
(function () {
  const CACHE = { files: null, data: {}, state: { fileId: '', side: 'HN', tab: 'students' }, inst: {} };

  /* ✏️ Có thể sửa */
  const BIRTH_YEAR_WARN = 2009;      // sinh từ năm này trở đi -> đánh dấu 🟡 (có thể là học sinh THPT)
  const PAGE_SIZE = 200;             // số học viên hiện mỗi lần

  /* ✏️ Có thể sửa: các màu đánh dấu học viên: [mã, tên, màu của chấm tròn, màu nền của dòng].
     Sửa tên và màu thoải mái. KHÔNG đổi mã (do, vang...), vì mã được lưu trong Google Sheet. */
  const MARK_COLORS = [
    ['do', 'Đỏ', '#ff0000', '#ffd0d0'],
    ['vang', 'Vàng', '#ffd400', '#fff6ad'],
    ['la', 'Xanh lá', '#00a838', '#c9f3d5'],
    ['duong', 'Xanh dương', '#0055ff', '#cfe0ff'],
    ['tim', 'Tím', '#8a00e6', '#e8d0ff']
  ];
  /* ✏️ Có thể sửa: màu nền cả ô khi [đã tích tên Zalo, bị trùng đăng ký] */
  const CELL_COLOR = ['#fde047', '#ead1ff'];
  /* ✏️ Có thể sửa: học viên mới CHƯA ĐỌC: [màu nhãn, màu nền của dòng] */
  const NEW_COLOR = ['#e65100', '#ffe2c4'];

  /* ✏️ Có thể sửa: màu 6 bước trong khung Việc cần xử lý (Kiểm tra, Xếp ca, Lệ phí, Mã kích hoạt, Nhóm Zalo, DS chính thức) */
  const FLOW_COLOR = ['#b91c1c', '#b45309', '#be123c', '#0369a1', '#6d28d9', '#7a4f00'];

  /* ✏️ Có thể sửa: chữ trên ẢNH thông tin học viên (nút 🖼) */
  const CARD_TITLE = 'PHIẾU THÔNG TIN ĐĂNG KÝ THI MOS';
  const CARD_NOTES = [
    'Vui lòng kiểm tra kỹ thông tin. Nếu có sai sót, nhắn lại ngay để chỉnh sửa trước khi chốt danh sách.',
    'Mang CCCD bản gốc hoặc hộ chiếu hợp lệ bản gốc mới được vào phòng thi. Mọi hình thức khác bản gốc không được chấp nhận.'
  ];
  const CARD_CONTACT = 'Cần hỗ trợ, nhắn anh trợ giảng MOS Anh The Time qua Zalo 0981577136, anh luôn sẵn sàng hỗ trợ nhanh nhất có thể.';

  /* ✏️ Có thể sửa: hạn chót hoàn thành lệ phí = ngày thi trừ đi số ngày này
     (12 → thi ngày 20 thì hạn chót ngày 08). Cũng là ngày làm danh sách chốt chính thức. */
  let FEE_DEADLINE_DAYS = 12;   // (sửa được ở ⚙️ Cài đặt chung)
  const SUPPORT_ZALO = 'Zalo anh trợ giảng 0981577136';

  /* ✏️ Có thể sửa: 2 MẪU TIN NHẮN mặc định. Cũng sửa được ngay trên web: ⚙️ Cài đặt chung → Hạn chốt lệ phí & mẫu tin nhắn.
     Chữ trong ngoặc nhọn {…} web tự thay bằng thông tin thật. */
  // Báo hạn chốt lệ phí (hiện khi lọc 1 ngày thi). Dùng được: {thu} {ngay_thi} {han_chot} {khu_vuc}
  const DUE_TPL = [
    '📢 HẠN CHỐT LỆ PHÍ THI MOS NGÀY {ngay_thi}',
    '',
    'Các bạn đăng ký thi {thu}, ngày {ngay_thi} tại {khu_vuc} lưu ý giúp anh nhé:',
    '',
    '⏰ Hạn chót hoàn thành đủ lệ phí thi: {han_chot}.',
    '✅ Bạn nào mới cọc hoặc còn thiếu, chuyển nốt phần còn lại trước hạn để anh chốt danh sách thi gửi đi.',
    '🧾 Chuyển xong, bạn gửi ảnh bill cho anh để anh cập nhật.',
    '⚠️ Quá hạn, bạn nào chưa đủ lệ phí sẽ chưa được đưa vào danh sách thi ngày này.',
    '',
    'Bạn nào đã đóng đủ thì bỏ qua tin này nhé. Cần hỗ trợ, bạn nhắn ' + SUPPORT_ZALO + '. Cảm ơn các bạn!'
  ].join('\n');
  /* ✏️ Có thể sửa: 📢 TIN LỊCH THI gửi nhóm Zalo. {quy_tac} lấy từ ô Quy tắc trên web, {ngay_thi} web tự soạn.
     Dùng được: {khu_vuc} {hom_nay} {ngay_thi} {link} {quy_tac} */
  const NEWS_TPL = [
    '📢 CẬP NHẬT LỊCH THI MOS · {khu_vuc} · {hom_nay}',
    '',
    '{ngay_thi}',
    '',
    '🔎 Tự kiểm tra lịch thi của mình: {link}',
    '(chọn khu vực, nhập SĐT hoặc Gmail đã đăng ký)',
    '',
    '📌 Quy tắc',
    '{quy_tac}',
    '',
    'Cần hỗ trợ, bạn nhắn ' + SUPPORT_ZALO + '.'
  ].join('\n');
  /* ✏️ Quy tắc gợi ý ban đầu (mỗi dòng 1 quy tắc). Sau khi bấm "Lưu quy tắc" trên web thì dùng bản đã lưu. */
  const NEWS_RULES = [
    'Đủ lệ phí trước hạn chốt mới có tên trong danh sách thi.',
    'Ngày đã chốt danh sách thì không đổi ngày, đổi môn.',
    'Mang CCCD hoặc hộ chiếu bản gốc khi đi thi.',
    'Thấy sai thông tin, nhắn lại ngay trước hạn chốt.'
  ].join('\n');
  // Nhắc gửi bill (học viên chưa có bill). Dùng được: {ten} {ho_ten} {khu_vuc} {mon}
  const BILL_TPL = [
    'Chào {ten}, anh là trợ giảng MOS Anh The Time đây 😊',
    '',
    'Anh đang rà lại danh sách đăng ký thi MOS, thấy phần của em chưa có ảnh bill chuyển khoản lệ phí.',
    'Em gửi ảnh bill qua đây giúp anh, để anh bổ sung vào hồ sơ thi cho em nhé.',
    '',
    'Nếu em chưa chuyển hoặc cần hỗ trợ gì, em cứ nhắn anh. Cảm ơn em nhiều!'
  ].join('\n');
  /* ✏️ Có thể sửa: hạn trả slot thi = ngày thi trừ đi số ngày này (2 tuần) */
  const RETURN_DAYS = 14;

  /* ✏️ Có thể sửa: câu báo cho khu vực xếp theo BUỔI hoặc theo NGÀY (bên tổ chức tự xếp giờ) */
  const DAY_NOTE = 'Giờ thi cụ thể sẽ thông báo sau trên nhóm Zalo thi, tối thiểu trước 5 ngày so với ngày thi đã đăng ký.';
  const DAY_CA = 'NG';   // mã nội bộ khi xếp theo ngày
  /* 3 kiểu xếp (chọn cho từng khu vực ở ⚙️ Cài đặt file):
     ca = theo ca thi (6 ca, có giờ) · buoi = theo buổi (Sáng / Chiều) · ngay = theo ngày. Cả 3 đều có giới hạn slot. */
  const UNITS = { ca: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'], buoi: ['SA', 'CH'], ngay: ['NG'] };
  const MODE_NAME = { ca: '🕐 Theo ca thi', buoi: '🌓 Theo buổi thi', ngay: '📅 Theo ngày thi' };
  const UNIT_NAME = { SA: 'Buổi sáng', CH: 'Buổi chiều', NG: 'Cả ngày' };

  /* ✏️ Có thể sửa: phần 2 tin nhắn cấp mã (giống mục Mã kích hoạt) */
  const SEARCH_TITLE = '🔎 Vào KHÓA HỌC >>> Trên thanh tìm kiếm nhập môn học:';
  const SEARCH_BULLET = '👉 ';

  // 6 môn MOS (tính phí theo bảng 1/2/3 môn). Môn khác (vd GEN AI) lấy thêm từ "Hạng Mục" của bảng mã, tính phí riêng.
  const MOS6 = {
    W19: 'Office 2019 Word', E19: 'Office 2019 Excel', PP19: 'Office 2019 PowerPoint',
    W365: 'Office 365 Word', E365: 'Office 365 Excel', PP365: 'Office 365 PowerPoint'
  };
  const SUBJ = Object.assign({}, MOS6);
  const KIND = {};   // cách tính phí của môn cài trên web: 'mos' (gói 1/2/3 môn) | 'rieng'
  const KW = {};     // từ khóa tìm môn trong kho mã kích hoạt
  const TT = { L1: 'Thi lần đầu', TL: 'Thi lại' };
  const LANG0 = { TV: 'Tiếng Việt', TA: 'Tiếng Anh' };      // dùng khi Cài đặt chung và Hạng Mục chưa ghi
  const LANG = Object.assign({}, LANG0);
  const GENDER = { M: 'Nam', F: 'Nữ' };
  const CAS = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
  /* ✏️ Có thể sửa: giờ các ca KHÓ XẾP (bạn thi 1 môn ngại thi). Gợi ý xếp ca dành các ca này cho bạn thi 2-3 môn. */
  const HARD_TIMES = ['7h45', '17h00'];
  const BLOCKS = { S: [0, 1, 2], C: [3, 4, 5] };   // buổi sáng C1–C3, buổi chiều C4–C6
  const WEEKDAY = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const DEFAULT_FEES = {
    l1Total: { 1: 960000, 2: 1900000, 3: 2820000 },
    tlTotal: { 1: 870000, 2: 1740000, 3: 2610000 },
    deposit: { 1: 100000, 2: 200000, 3: 300000 }
  };
  // Khu vực của file đang mở (lấy theo bảng mã của file: Toàn quốc = Hà Nội / TP.HCM…, APD = APD)
  const SIDES = { HN: 'Hà Nội', HCM: 'TP. Hồ Chí Minh' };
  const SIDE_ICON = { HN: '🏙', HCM: '🌆', DN: '🌉', HP: '⚓', APD: '🏫' };
  const SMODE = {};   // kiểu xếp của từng khu vực trong file đang mở
  // Tên ngắn trên tab: "Trường … (APD)" -> "APD"
  function shortArea(t) { const m = String(t || '').match(/\(([^)]{2,12})\)\s*$/); return m ? m[1] : String(t || ''); }
  const PROFILES = [{ id: 'CHUNG', name: 'Hà Nội, Tp Hồ Chí Minh, Đà Nẵng, Hải Phòng' }, { id: 'APD', name: 'Trường Học viện Chính Sách và Phát Triển (APD)' }];
  /* ✏️ Có thể sửa: tên các bên đăng ký thi: [tên, ghi thêm, biểu tượng]. KHÔNG đổi mã CHUNG, APD vì mã được lưu trong Google Sheet. */
  const SIDE_NAME = { CHUNG: ['Toàn quốc', 'HN, HCM, ĐN, HP', '🌏'], APD: ['Trường APD', '', '🏫'] };

  /* ✏️ Có thể sửa: PHIẾU DỰ THI CHÍNH THỨC ở trang tra cứu (số ngày chuyển giao diện sửa trên web: ⚙️ Cài đặt chung → Trang tra cứu) */
  const OFF_TITLE = 'PHIẾU DỰ THI MOS CHÍNH THỨC';
  // Lời dặn dò có sẵn (mỗi dòng 1 ý). Sửa trên web rồi thì dùng bản trên web.
  const OFF_TIPS = [
    'Mang CCCD bản gốc hoặc hộ chiếu bản gốc còn hạn. Ảnh chụp, bản sao không được chấp nhận.',
    'Có mặt sớm trước giờ thi để làm thủ tục vào phòng.',
    'Kiểm tra lại họ tên, ngày sinh và môn thi trên phiếu này. Thấy sai, nhắn ngay ' + SUPPORT_ZALO + '.'
  ].join('\n');
  const OFF_NOROOM = 'Sẽ cập nhật';      // khi chưa có phòng thi
  // Tới hạn chuyển giao diện mà chưa có tên / chưa có danh sách của ngày đó. {ngay} web tự điền
  const OFF_MISS = 'Ngày {ngay} đã có danh sách thi chính thức nhưng chưa có tên bạn ở môn bên dưới. Nhắn ngay ' + SUPPORT_ZALO + ' để được kiểm tra.';
  const OFF_WAIT = 'Danh sách thi chính thức ngày {ngay} đang được cập nhật. Bạn vào xem lại sau nhé.';

  const CANCEL = 'Hủy thi', MOVE = 'Dời lịch';

  WCB_VIEW({
    id: 'mosreg',
    multi: true,   // (bản 3.3) mở được nhiều tab cùng lúc, mỗi tab 1 file
    title: 'Đăng ký thi MOS',
    sub: 'Xem, sửa, xếp ngày & ca thi, theo dõi lệ phí',
    actions: '',

    css: `
.mr-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.mr-files { display: flex; flex-direction: column; gap: 8px; }
.mr-file { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,.5); border: 1px solid var(--glass-border); }
.mr-file .nm { font-weight: 700; font-size: 15px; }
.mr-file .meta { font-size: 12px; color: var(--text-faint); }
.mr-head { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
.mr-head .fname { font-size: 16px; font-weight: 800; }
.mr-tabs { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 14px; }
.mr-tab { padding: 7px 14px; border: none; border-radius: 10px; background: transparent; color: var(--text-soft); font: inherit; font-weight: 600; font-size: 13.5px; cursor: pointer; }
.mr-tab:hover { background: rgba(255,255,255,.35); color: var(--text); }
.mr-tab.active { background: #fff; color: var(--primary-strong); box-shadow: 0 3px 10px rgba(22,92,160,.14); }
.mr-tab .n { font-size: 11px; font-weight: 700; margin-left: 4px; color: var(--text-faint); }
.mr-stats { display: flex; flex-wrap: wrap; gap: 6px; font-size: 12.5px; }
.mr-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; background: rgba(255,255,255,.55); border: 1px solid var(--glass-border); font-weight: 600; white-space: nowrap; }
.mr-chip[data-filter] { cursor: pointer; }
.mr-chip[data-filter]:hover { filter: brightness(.95); }
.mr-chip.on { outline: 2px solid var(--primary); }
.mr-chip.r { color: #9f1239; background: rgba(255,228,230,.9); }
.mr-chip.y { color: #92400e; background: rgba(254,243,199,.95); }
.mr-chip.p { color: #6b21a8; background: rgba(243,232,255,.95); }
.mr-chip.g { color: #166534; background: rgba(220,252,231,.9); }
.mr-chip.b { color: #075985; background: rgba(224,242,254,.95); }
.mr-banner { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 12px; margin-bottom: 8px; border-radius: 12px; background: rgba(243,232,255,.9); color: #6b21a8; font-size: 13px; font-weight: 600; }

/* ---- Bảng học viên: cột sát nhau, mỗi hàng cao 3 dòng ---- */
.mr-tw { display: inline-block; max-width: 100%; vertical-align: top; }
.mr-table { width: auto; table-layout: fixed; }
.mr-table th, .mr-table td { padding: 5px 8px; font-size: 12.5px; line-height: 16px; vertical-align: top; white-space: normal; overflow: hidden; }
.mr-table th { font-size: 10.5px; padding: 7px 8px; }
.mr-table th + th, .mr-table td + td { border-left: 1px solid rgba(15,60,110,.10); }
.mr-table td > .c3 { height: 48px; overflow: hidden; }
.mr-table tbody tr { cursor: pointer; }
.mr-table tbody tr:hover td { background: rgba(255,255,255,.35); }
.mr-table tr.is-hidden td { opacity: .5; }
.mr-table tr.is-cancel .nm { text-decoration: line-through; }
.mr-table .nm { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mr-table .sm { font-size: 11.5px; color: var(--text-faint); }
.mr-table .l1 { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mr-table .mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; }
.mr-table .clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.mr-sub { display: inline-block; margin: 0 2px 2px 0; padding: 0 6px; border-radius: 6px; font-size: 11px; line-height: 15px; font-weight: 700; background: rgba(224,242,254,.95); color: #075985; white-space: nowrap; }
.mr-sub.tl { background: rgba(254,243,199,.95); color: #92400e; }
.mr-sub.bad { background: rgba(255,228,230,.95); color: #9f1239; }
.mr-sub.huy { text-decoration: line-through; opacity: .55; }
.mr-sub.lang { background: rgba(255,255,255,.7); color: var(--text-soft); }
.mr-tag { display: inline-block; margin-right: 3px; padding: 0 5px; border-radius: 6px; font-size: 10.5px; line-height: 15px; font-weight: 700; white-space: nowrap; }
.mr-tag.re { background: rgba(254,243,199,.95); color: #92400e; }
.mr-tag.cx { background: rgba(255,228,230,.95); color: #9f1239; }
.mr-tag.mv { background: rgba(224,242,254,.95); color: #075985; }
.mr-tag.hd { background: rgba(0,0,0,.06); color: var(--text-soft); }
.mr-tag.sd { background: rgba(243,232,255,.95); color: #6b21a8; }
.mr-slot { display: block; white-space: nowrap; font-size: 12px; }
.mr-slot b { color: var(--primary-strong); }
.mr-slot.none { color: var(--text-faint); }
.mr-ed { color: #b45309; font-size: 11px; font-weight: 700; margin-left: 3px; }
.mr-fl span { display: inline-block; margin: 0 3px 2px 0; padding: 0 4px; border-radius: 6px; font-size: 11.5px; cursor: pointer; white-space: nowrap; }
.mr-fl span:hover { background: rgba(255,255,255,.8); }
.mr-act { display: flex; gap: 2px; flex-wrap: nowrap; }
.mr-act button { border: 1px solid var(--glass-border); background: rgba(255,255,255,.6); border-radius: 7px; padding: 2px 4px; font-size: 13px; line-height: 18px; cursor: pointer; }
.mr-act button:hover { background: #fff; }
.mr-billlink { color: var(--primary-strong); font-weight: 600; font-size: 11.5px; cursor: pointer; }
.fee-b { display: inline-block; padding: 0 6px; border-radius: 6px; font-size: 11px; line-height: 15px; font-weight: 700; white-space: nowrap; }
.fee-ok { background: rgba(220,252,231,.95); color: #166534; }
.fee-mid { background: rgba(224,242,254,.95); color: #075985; }
.fee-bad { background: rgba(255,228,230,.95); color: #9f1239; }

/* ---- Chia đôi: danh sách thu gọn bên trái + khung chi tiết lớn bên phải ---- */
.mr-split { display: grid; grid-template-columns: minmax(0, max-content) minmax(300px, 1fr); gap: 12px; align-items: start; }
.mr-split.open { grid-template-columns: 440px minmax(0, 1fr); }
.mr-split.open #mrPOver { display: none; }
@media (max-width: 1500px) { .mr-split:not(.open) { grid-template-columns: minmax(0, 1fr); } }

/* ---- Tổng quan ca thi (bên phải khi chưa mở học viên) ---- */
#mrPOver { position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow-y: auto; padding: 14px; }
.ov-day { padding: 10px; margin-top: 10px; border-radius: 14px; background: rgba(255,255,255,.45); border: 1px solid var(--glass-border); }
.ov-h { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 8px; font-size: 13px; }
.ov-h span { font-size: 12px; color: var(--text-soft); }
.ov-row { display: grid; grid-template-columns: 44px repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 6px; align-items: stretch; }
.ov-row.g2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ov-row.g1 { grid-template-columns: minmax(0, 1fr); }
.ov-b { font-size: 11px; font-weight: 800; color: var(--text-faint); text-transform: uppercase; align-self: center; }
.ov-c { padding: 6px 8px; border-radius: 10px; background: rgba(255,255,255,.75); border: 1px solid var(--glass-border); cursor: pointer; line-height: 1.25; }
.ov-c:hover { box-shadow: 0 3px 10px rgba(22,92,160,.15); }
.ov-c .t { font-size: 11px; color: var(--text-soft); font-weight: 600; white-space: nowrap; }
.ov-c .n { font-size: 18px; font-weight: 800; color: var(--primary-strong); }
.ov-c .n small { font-size: 12px; font-weight: 600; color: var(--text-faint); }
.ov-c .r { font-size: 11px; font-weight: 700; color: #166534; white-space: nowrap; }
.ov-c.near { background: rgba(254,243,199,.95); } .ov-c.near .r { color: #92400e; }
.ov-c.full { background: rgba(255,228,230,.95); } .ov-c.full .r, .ov-c.full .n { color: #9f1239; }
.ov-c.closed { background: transparent; border-style: dashed; cursor: default; } .ov-c.closed .r { color: var(--text-faint); }
.ov-c.unl .r { color: var(--text-faint); font-weight: 600; }

/* ---- Cửa sổ cấp mã ---- */
.mc-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 10px; border-radius: 12px; background: rgba(255,255,255,.5); border: 1px solid var(--glass-border); margin-bottom: 6px; }
.mc-row select.input { width: auto; min-width: 240px; padding: 6px 8px; font-size: 13px; }
.mc-code { display: flex; gap: 10px; align-items: center; padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,.7); border: 1px solid var(--glass-border); margin-bottom: 6px; }
.mc-code .v { font-family: ui-monospace, Consolas, monospace; font-size: 18px; font-weight: 800; padding: 3px 10px; border-radius: 8px; background: #fef3c7; border: 1px dashed #f59e0b; color: #78350f; }
.mc-guide { white-space: pre-wrap; font-size: 13px; padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,.55); border: 1px solid var(--glass-border); max-height: 260px; overflow: auto; }

/* ---- Ảnh (không hiện trên màn hình, chỉ dùng để chụp) ---- */
#mrCardHost { position: fixed; left: -12000px; top: 0; z-index: -1; }
.ic.ic-card { width: 1000px; padding: 0 0 22px; background: linear-gradient(160deg, #f0f9ff, #f5f3ff 60%, #fdf4ff); font-family: 'Be Vietnam Pro', sans-serif; color: #0f172a; border-radius: 26px; overflow: hidden; }
.ic-top { height: 8px; background: linear-gradient(90deg, #22c55e, #0ea5e9, #6366f1); }
.ic-head { display: flex; justify-content: space-between; align-items: center; padding: 16px 22px 4px; }
.ic-head .tt { font-size: 15px; font-weight: 800; letter-spacing: .06em; color: #0369a1; }
.ic-head .side { font-size: 13px; font-weight: 700; color: #475569; }
.ic-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 10px 22px 0; }
.ic-box { background: #fff; border-radius: 16px; padding: 14px 16px; box-shadow: 0 2px 10px rgba(15,23,42,.05); }
.ic-lab { font-size: 11px; font-weight: 800; letter-spacing: .08em; color: #64748b; text-transform: uppercase; }
.ic-chip { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #fce7f3; color: #be185d; margin-left: 6px; letter-spacing: 0; text-transform: none; vertical-align: 1px; }
.ic-chip.m { background: #dbeafe; color: #1d4ed8; }
.ic-name { font-size: 24px; font-weight: 800; margin: 6px 0 8px; }
.ic-kv { display: grid; grid-template-columns: 128px 1fr; row-gap: 5px; font-size: 14px; }
.ic-kv span { color: #64748b; } .ic-kv b { font-weight: 700; word-break: break-word; }
.ic-right { display: grid; grid-template-rows: auto auto; gap: 12px; }
.ic-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ic-date { background: #eef2ff; border: 1px solid #c7d2fe; }
.ic-date .ic-lab { color: #4f46e5; }
.ic-big { font-size: 22px; font-weight: 800; margin-top: 4px; }
.ic-small { font-size: 12.5px; color: #475569; margin-top: 2px; }
.ic-fee.ok { background: #ecfdf5; border: 1px solid #a7f3d0; } .ic-fee.ok .ic-lab, .ic-fee.ok .ic-big { color: #047857; }
.ic-fee.bad { background: #fff1f2; border: 1px solid #fecdd3; } .ic-fee.bad .ic-lab, .ic-fee.bad .ic-big { color: #be123c; }
.ic-place b { display: block; font-size: 14px; margin-top: 4px; line-height: 1.4; }
.ic-place .mp { font-size: 12px; color: #0369a1; margin-top: 4px; }
.ic-sec { font-size: 11px; font-weight: 800; letter-spacing: .08em; color: #64748b; padding: 16px 22px 6px; }
.ic-subs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 22px; }
.ic-sub { background: #fff; border-radius: 16px; padding: 14px; box-shadow: 0 2px 10px rgba(15,23,42,.05); }
.ic-sub .hd { display: flex; gap: 10px; align-items: center; }
.ic-ico { width: 42px; height: 42px; border-radius: 11px; display: grid; place-items: center; color: #fff; font-weight: 800; font-size: 19px; flex-shrink: 0; }
.ic-ico.W { background: linear-gradient(135deg, #3b82f6, #1d4ed8); } .ic-ico.E { background: linear-gradient(135deg, #22c55e, #15803d); } .ic-ico.PP { background: linear-gradient(135deg, #fb923c, #ea580c); } .ic-ico.AI { background: linear-gradient(135deg, #a855f7, #6d28d9); font-size: 16px; }
.ic-sub .nm { font-size: 16px; font-weight: 800; }
.ic-tags { margin-top: 4px; }
.ic-tag { display: inline-block; padding: 1px 8px; border-radius: 7px; font-size: 11.5px; font-weight: 600; background: #f1f5f9; color: #334155; margin: 0 4px 3px 0; }
.ic-tag.l { background: #e0e7ff; color: #4338ca; } .ic-tag.tl { background: #fef3c7; color: #92400e; }
.ic-ca { margin-top: 10px; padding: 10px 12px; border-radius: 12px; background: #f8fafc; }
.ic-st { display: inline-block; margin-top: 7px; padding: 3px 11px; border-radius: 999px; font-size: 12.5px; font-weight: 800; background: #dcfce7; color: #166534; }
.ic-st.x { background: #ffe4e6; color: #be123c; }
.nw { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; }
.nw h4 { margin: 0 0 8px; font-size: 14px; display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; }
.nw-d { display: grid; grid-template-columns: 1fr auto auto; gap: 8px 10px; align-items: center; padding: 8px 10px; border: 1px solid #ece7de; border-radius: 10px; margin-bottom: 6px; background: #fff; }
.nw-d b { font-size: 13.5px; }
.nw-list { max-height: 270px; overflow-y: auto; margin-bottom: 14px; }
.nw textarea { margin: 0 0 8px; }
.nw .ic-st { margin: 0; white-space: nowrap; }
#mrMNews .modal { max-width: 980px; }
@media (max-width: 760px) { .nw { grid-template-columns: 1fr; } }
/* Ảnh phiếu dự thi chính thức */
.ic.ok { background: linear-gradient(160deg, #ecfdf5, #f0f9ff 60%, #f8fafc); }
.ic.ok .ic-top { background: linear-gradient(90deg, #059669, #10b981, #0ea5e9); }
.ic.ok .ic-head .tt { color: #047857; }
.ic-room { background: #047857; color: #fff; } .ic-room .ic-lab, .ic-room .ic-small { color: #d1fae5; }
.ic-room.no { background: #fff7ed; border: 1px solid #fed7aa; color: #9a3412; } .ic-room.no .ic-lab, .ic-room.no .ic-small { color: #9a3412; }
.ic-tip { background: #fff; border: 1px solid #a7f3d0; border-radius: 16px; padding: 14px 18px; }
.ic-tip .tt { font-size: 14px; font-weight: 800; color: #047857; margin-bottom: 4px; }
.ic-tip p { margin: 6px 0 0; font-size: 13.5px; line-height: 1.5; font-weight: 500; }
.ic-ca .v { font-size: 17px; font-weight: 800; margin-top: 2px; }
.ic-ca.none .v { color: #94a3b8; font-size: 15px; } .ic-ca.cx .v { color: #be123c; font-size: 15px; }
.ic-bot { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 14px 22px 0; }
.ic-warn { border-radius: 16px; padding: 14px; background: linear-gradient(135deg, #e11d48, #f43f5e 60%, #ec4899); color: #fff; }
.ic-warn .tt { font-size: 14px; font-weight: 800; letter-spacing: .04em; margin-bottom: 8px; }
.ic-warn .it { background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.35); border-radius: 10px; padding: 8px 10px; font-size: 13px; font-weight: 600; margin-top: 6px; line-height: 1.4; }
.ic-warn .it:first-of-type { background: #fff; color: #be123c; }
.ic-contact { border-radius: 16px; padding: 16px; background: #eef2ff; border: 1px solid #c7d2fe; font-size: 13.5px; line-height: 1.5; color: #1e293b; display: flex; align-items: center; }
.cc { width: 760px; padding: 22px; background: linear-gradient(160deg, #f0f9ff, #fefce8); font-family: 'Be Vietnam Pro', sans-serif; color: #0f172a; border-radius: 22px; }
.cc .tt { font-size: 15px; font-weight: 800; color: #0369a1; letter-spacing: .05em; margin-bottom: 4px; }
.cc .who { font-size: 13px; color: #475569; margin-bottom: 12px; }
.cc .cd { background: #fff; border-radius: 14px; padding: 12px 14px; margin-bottom: 8px; }
.cc .cd .s { font-size: 13px; font-weight: 700; color: #334155; }
.cc .cd .v { display: inline-block; margin-top: 6px; font-family: ui-monospace, Consolas, monospace; font-size: 22px; font-weight: 800; padding: 4px 12px; border-radius: 10px; background: #fef3c7; border: 2px dashed #f59e0b; color: #78350f; }
.cc .cd .l { font-size: 12px; color: #0369a1; margin-top: 6px; word-break: break-all; }
.cc .gd { white-space: pre-wrap; background: #fff; border-radius: 14px; padding: 12px 14px; font-size: 14px; line-height: 1.5; margin-top: 10px; }
.mr-split.open #mrPStudents { padding: 12px; }
.mr-split.open #mrPStudents .toolbar > * { flex: 1 1 100%; min-width: 0; }
.mr-split.open .mr-tw { display: block; max-height: calc(100vh - 290px); overflow: auto; }
.mr-table tr.cur td { background: rgba(255,255,255,.85) !important; }
.mr-table tr.cur td:first-child { box-shadow: inset 4px 0 0 var(--sunny); }
.mr-panel { position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow-y: auto; }
.mr-dwrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
.mr-panel.with-bill .mr-dwrap { grid-template-columns: minmax(0, 1fr) 420px; }
.mr-bill { display: none; flex-direction: column; gap: 6px; position: sticky; top: 0; align-self: start; }
.mr-panel.with-bill .mr-bill { display: flex; }
.mr-bill iframe { width: 100%; height: 70vh; border: 1px solid var(--glass-border); border-radius: 12px; background: #fff; }
.mr-dtop { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.mr-dtop h3 { margin: 0; font-size: 18px; }
#mrFormDetail .mr-dt1 h3 { flex: 0 1 auto; }                    /* Hoàn tác, Làm lại nằm sát tên học viên */
#mrFormDetail .mr-dt1 .mr-hist { flex: none; }
#mrFormDetail .mr-dt1 .pos { margin-left: auto; }
@media (max-width: 700px) { #mrFormDetail .mr-hist span { display: none; } }
.zl.on, input.input.zl-on { background: #fde047; color: #713f12; font-weight: 700; }
.zl { border-radius: 4px; padding: 0 3px; }
/* Lỗi: tím đậm = trùng thông tin, đỏ đậm = sai định dạng / điền sai */
.e-p, .e-p b { color: #7e22ce !important; font-weight: 800 !important; cursor: pointer; }
.e-r { color: #dc2626 !important; font-weight: 800 !important; }
input.input.e-p, input.input.e-r, select.input.e-r { border-color: currentColor; }
.mr-due { font-size: 11px; font-weight: 700; color: var(--text-soft); }
.mr-due.over { color: #dc2626; }
.rt-tbl td, .rt-tbl th { text-align: center; padding: 6px 8px; }
.rt-tbl input.input { width: 80px; text-align: center; padding: 6px; }
.rc { width: 640px; padding: 22px; background: linear-gradient(160deg, #f0f9ff, #f5f3ff); font-family: 'Be Vietnam Pro', sans-serif; color: #0f172a; border-radius: 22px; }
.rc .tt { font-size: 15px; font-weight: 800; letter-spacing: .06em; color: #0369a1; }
.rc .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 12px 0; }
.rc .bx { background: #fff; border-radius: 14px; padding: 10px 14px; }
.rc .lb { font-size: 11px; font-weight: 800; letter-spacing: .08em; color: #64748b; }
.rc .bg { font-size: 20px; font-weight: 800; margin-top: 2px; }
.rc .sm { font-size: 12.5px; color: #475569; }
.rc table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 14px; overflow: hidden; }
.rc th, .rc td { padding: 9px 14px; font-size: 14px; text-align: left; border-bottom: 1px solid #e2e8f0; }
.rc th { font-size: 11px; letter-spacing: .06em; color: #64748b; background: #f8fafc; }
.rc td.n { text-align: right; font-weight: 800; font-size: 16px; color: #be123c; }
.rc tr.tot td { background: #fff1f2; font-weight: 800; }
.rc .msg { margin-top: 12px; padding: 12px 14px; border-radius: 14px; background: linear-gradient(135deg, #e11d48, #f43f5e); color: #fff; font-weight: 800; font-size: 15px; }
.rc .cx { margin-top: 10px; padding: 10px 14px; border-radius: 14px; background: #fee2e2; color: #991b1b; font-weight: 800; }
.mr-foot { position: sticky; bottom: -16px; margin: 10px -18px -16px; padding: 10px 18px; background: rgba(236,246,255,.95); border-top: 1px solid var(--line); z-index: 2; }
.mr-zchk { display: inline-flex; align-items: center; gap: 4px; font-weight: 500; font-size: 12px; margin-left: 8px; cursor: pointer; text-transform: none; letter-spacing: 0; }
.modal.mr-wide { max-width: 980px; }
/* ✖ Nút Bỏ hết lọc: mờ khi chưa lọc gì, đỏ khi đang lọc */
#mrClear:disabled { opacity: .45; cursor: default; }
#mrClear:not(:disabled) { background: #dc2626; border-color: #dc2626; color: #fff; font-weight: 700; }
/* 🏫 Gợi ý tên trường khi gõ */
.tr-pop { position: fixed; z-index: 9999; max-height: 260px; overflow-y: auto; padding: 4px; border-radius: 10px; background: #fff; border: 1px solid #d9d2c5; box-shadow: 0 10px 30px rgba(40,32,20,.22); font-size: 13.5px; color: #3f3a33; }
.tr-pop div { padding: 7px 10px; border-radius: 7px; cursor: pointer; }
.tr-pop div.on, .tr-pop div:hover { background: #f3ead6; }
.tr-pop small { color: #8a8272; margin-left: 6px; }
/* Hồ sơ: nút tự sửa tên trường + bảng danh sách trường dưới ô Nơi công tác */
#mrDInfo .tr-lb { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; margin-bottom: 1px; }
#mrDInfo .tr-lb label { margin: 0; }
#mrDInfo .tr-lb button { border: 0; padding: 0 9px; border-radius: 999px; background: #1f6b3d; color: #fff; font: inherit; font-size: 12px; line-height: 18px; font-weight: 700; cursor: pointer; }   /* ✏️ màu nút Sửa tên trường */
.tr-hint { grid-column: 1 / -1; font-size: 13px; line-height: 1.45; border: 1px solid #e4ddcf; border-radius: 12px; background: #fffdf8; overflow: hidden; }
.tr-hint .bar { display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: center; padding: 7px 12px; }
.tr-hint .bar button { border: 0; background: none; padding: 2px 0; color: #7a4f00; font: inherit; font-weight: 600; text-decoration: underline; cursor: pointer; }
.tr-hint input { display: block; width: calc(100% - 24px); margin: 0 12px 8px; }
.tr-hint .ds { max-height: 232px; overflow-y: auto; }          /* ✏️ chiều cao bảng danh sách trường */
.tr-hint .ds > button { display: flex; width: 100%; gap: 10px; align-items: center; text-align: left; border: 0; border-top: 1px solid #efe9dd; background: none; padding: 7px 12px; font: inherit; color: #3f3a33; cursor: pointer; }
.tr-hint .ds > button:hover, .tr-hint .ds > button:focus-visible { background: #f3ead6; }
.tr-hint .ds > button.top { background: #edf8f0; }
.tr-hint .ds b { flex: 1; font-weight: 600; } .tr-hint .ds small { color: #756d5e; } .tr-hint .ds i { font-style: normal; font-weight: 700; color: #1f6b3d; white-space: nowrap; }
#mrDLichDK select { display: inline-block; width: auto; max-width: 330px; padding: 5px 8px; font-size: 13px; }
/* 🏫 Cửa sổ sửa tên trường, 🪄 cửa sổ gợi ý xếp ca */
.tr-seg { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 10px; }
.tr-seg button { padding: 6px 12px; border-radius: 999px; border: 1px solid #d9d2c5; background: #fff; color: #3f3a33; font: inherit; font-size: 13px; cursor: pointer; }
.tr-seg button.on { background: #7a4f00; border-color: #7a4f00; color: #fff; font-weight: 700; }
.tr-seg button:disabled { opacity: .45; cursor: default; text-decoration: line-through; }
.tr-seg label { display: inline-flex; gap: 6px; align-items: center; cursor: pointer; font-size: 13px; }
#mrTrBody td, #mrSugBody td { white-space: normal; vertical-align: top; } #mrTrBody input.input { width: 100%; min-width: 220px; padding: 6px 9px; font-size: 13.5px; }
#mrTrBody tr.sure td { background: #edf8f0; } #mrTrBody tr.maybe td { background: #fff8e3; }
#mrSugBody select.input { width: auto; max-width: 190px; padding: 5px 8px; font-size: 12.5px; }
/* ↪ Cửa sổ dời ngày thi (bản 4.9) */
.dn-top { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin-bottom: 10px; }
.dn-top label { min-width: 0; max-width: 100%; } .dn-top label b { flex: none; } .dn-top select.input { width: auto; min-width: 0; flex: 0 1 auto; }
.dn-warn { margin-bottom: 10px; padding: 9px 12px; border-radius: 10px; background: #fff4d6; color: #7a4f00; font-size: 13px; }
#mrMDoi tbody tr { cursor: pointer; } #mrMDoi tbody tr.off { opacity: .5; } #mrMDoi tbody tr.full { background: #fdecec; }
#mrMDoi label { display: inline-flex; gap: 6px; align-items: center; cursor: pointer; }
.mr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px 12px; }
.mr-grid .field { margin-bottom: 0; }
.mr-orig { font-size: 11px; color: #b45309; margin-top: 2px; }
.mr-sec { font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; color: var(--text-faint); margin: 14px 0 8px; }
.mr-flaglist { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; }
.mr-subs td { padding: 5px 4px; }
.mr-subs select.input, .mr-subs input.input { padding: 6px 8px; font-size: 13px; }
.mr-checks { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; margin-top: 8px; }
.mr-checks label { display: inline-flex; gap: 6px; align-items: center; cursor: pointer; }

/* ---- Lịch & ca ---- */
.mr-cap td, .mr-cap th { text-align: center; }
.mr-cap td.d { text-align: left; font-weight: 700; white-space: nowrap; }
.mr-cell { display: inline-block; min-width: 54px; padding: 4px 6px; border-radius: 8px; font-weight: 700; font-size: 12.5px; cursor: pointer; background: rgba(255,255,255,.55); border: 1px solid var(--glass-border); }
.mr-cell.full { background: rgba(255,228,230,.95); color: #9f1239; border-color: rgba(190,18,60,.35); }
.mr-cell.near { background: rgba(254,243,199,.95); color: #92400e; }
.mr-cell.used { background: rgba(224,242,254,.95); color: #075985; }
.mr-cell.closed { background: transparent; color: var(--text-faint); cursor: default; border-style: dashed; }
.mr-lich input.input { padding: 6px 6px; font-size: 13px; text-align: center; }
.mr-lich input.d { text-align: left; min-width: 110px; }
.mr-note { font-size: 12.5px; color: var(--text-soft); }
@media (max-width: 1500px) { .mr-panel.with-bill .mr-dwrap { grid-template-columns: 1fr; } .mr-bill { position: static; } }
@media (max-width: 1100px) { .mr-split.open { grid-template-columns: 1fr; } .mr-split.open #mrPStudents { display: none; } }
@media (max-width: 700px) { .mr-grid { grid-template-columns: 1fr 1fr; } }

/* =====================================================================
   GIAO DIỆN MỚI 3.0 (chỉ áp dụng khi đang mở mục Đăng ký thi: body.mr-pro)
   ✏️ Có thể sửa màu ở các biến ngay dưới đây
   ===================================================================== */
.mr-topacts { display: none; }
body.mr-pro {
  /* Màu đồng bộ giao diện "Kim" (css/theme.css): ngọc trai, bạc, vàng champagne */
  --p-bg: #f7f5f1; --p-card: #ffffff; --p-line: #ece7de; --p-line2: #f3efe8;
  --p-tx: #1c1915; --p-tx2: #3f3a33; --p-tx3: #6a6358;
  --p-ac: #a86b00; --p-acl: #fff4d6;
  --p-g: #2f7d4f; --p-gl: #eef7f1; --p-a: #b45309; --p-al: #fdf6e9; --p-r: #b4232f; --p-rl: #fdf0f0; --p-v: #6d28d9; --p-vl: #f5f3ff;
  color: var(--p-tx);
}
body.mr-pro .topbar.glass { flex-wrap: wrap; row-gap: 8px; }
body.mr-pro .topbar-actions { flex-wrap: wrap; gap: 6px; }
body.mr-pro .mr-topacts { display: contents; }
body.mr-pro .mr-actg { display: inline-flex; flex-wrap: wrap; gap: 6px; align-items: center; }
body.mr-pro .mr-actg.hidden { display: none; }
/* Ghim thanh tiêu đề + thanh tab khi cuộn (bản 3.2) */
body.mr-pro .topbar { position: sticky; top: 0; z-index: 40; background: #fff !important; }
body.mr-pro #mrSubTabs { position: sticky; top: var(--mr-tbh, 64px); z-index: 35; background: #fff; padding-top: 6px; box-shadow: 0 6px 10px -8px rgba(60,48,25,.18); }
/* 📌 Ghi nhớ */
.mr-nw { position: relative; display: inline-flex; }
.mr-np { position: absolute; top: calc(100% + 8px); right: 0; z-index: 210; width: 460px; max-width: calc(100vw - 24px); background: #fff; border: 1px solid #ece7de; border-radius: 16px; box-shadow: 0 22px 50px rgba(60,48,25,.22); text-align: left; }
.mr-np-hd { display: flex; align-items: center; gap: 8px; padding: 12px 14px 10px; border-bottom: 1px solid #f1ede6; }
.mr-np-hd b { font-size: 15px; }
.mr-np-bd { max-height: min(64vh, 560px); overflow-y: auto; padding: 6px 10px 10px; }
.mr-ni { padding: 10px 6px; border-bottom: 1px solid #f3efe8; }
.mr-ni:last-child { border-bottom: 0; }
.mr-ni-h { display: flex; align-items: center; gap: 6px; }
.mr-ni-h b { flex: 1; font-size: 14px; min-width: 0; }
.mr-ni-v { margin-top: 4px; font-size: 13px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; color: #3f3a33; max-height: 120px; overflow: auto; }
.mr-ni-v a { color: #a86b00; }
.mr-ne { display: grid; gap: 6px; padding: 10px 6px; border-bottom: 1px dashed #ece7de; }
.mr-ne .row { display: flex; gap: 6px; }
.mr-ne input, .mr-ne textarea { font: inherit; font-size: 13.5px; border: 1px solid #e2dbcf; border-radius: 10px; padding: 7px 10px; width: 100%; background: #fff; color: inherit; }
.mr-ne textarea { min-height: 64px; resize: vertical; }
.mr-np-ft { display: flex; gap: 8px; justify-content: flex-end; padding: 10px 14px; border-top: 1px solid #f1ede6; }
@media (max-width: 700px) { .mr-np { position: fixed; top: 64px; left: 12px; right: 12px; width: auto; } }
/* ⚙️ Cài đặt chung */
.mr-set-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
.mr-set-tabs button { border: 1px solid #ece7de; background: #fff; border-radius: 999px; padding: 6px 14px; font: inherit; font-size: 13.5px; font-weight: 700; cursor: pointer; color: #3f3a33; }
.mr-set-tabs button.on { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
.modal.mr-set { max-width: 1120px; height: min(780px, 92vh); max-height: 92vh; padding: 0; display: flex; flex-direction: column; overflow: hidden; }
.mr-set-top { display: flex; align-items: center; gap: 12px; padding: 16px 22px 14px; border-bottom: 1px solid #ece7de; }
.mr-set-top h3 { margin: 0; font-size: 19px; }
.mr-set-top .sp, .mr-set-f .sp { flex: 1; }
.mr-set-x { width: 34px; height: 34px; border: 1px solid #ece7de; border-radius: 10px; background: #fff; font: inherit; font-size: 15px; cursor: pointer; }
.mr-set-w { flex: 1; min-height: 0; display: grid; grid-template-columns: 236px minmax(0, 1fr); }
.mr-set-nav { padding: 12px 10px; background: #faf8f4; border-right: 1px solid #ece7de; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
.mr-set-nav button { display: grid; grid-template-columns: 26px 1fr; column-gap: 8px; align-items: start; text-align: left; border: 1px solid transparent; background: transparent; border-radius: 12px; padding: 10px; font: inherit; font-size: 13.5px; font-weight: 700; line-height: 1.35; color: #3f3a33; cursor: pointer; }
.mr-set-nav button:hover { background: #f3efe7; }
.mr-set-nav button.on { background: #fff; border-color: #e0a21a; color: #7a4f00; box-shadow: 0 2px 8px rgba(60,48,25,.08); }
.mr-set-nav i { font-style: normal; font-size: 13px; font-weight: 700; line-height: 24px; width: 24px; height: 24px; border-radius: 50%; text-align: center; background: #ece7de; color: #3f3a33; }
.mr-set-nav button.on i { background: #e0a21a; color: #1c1915; } .mr-set-nav i.er { background: #b91c1c !important; color: #fff !important; }
.mr-set-sec small, .mr-set-det summary small { font-weight: 500; font-size: 12px; letter-spacing: 0; text-transform: none; color: #6a6358; }
.mr-set-c > .mr-set-sec { font-size: 13px; color: #1c1915; margin: 22px 0 8px; padding-top: 14px; border-top: 1px solid #ece7de; } .mr-set-c > h4 + .mr-note + .mr-set-sec { margin-top: 0; }
.mr-set-det { border: 1px solid #ece7de; border-radius: 10px; margin: 14px 0 0; background: #fff; } .mr-set-det > summary { cursor: pointer; padding: 10px 12px; font-size: 13px; font-weight: 700; } .mr-set-det > div { padding: 2px 12px 12px; }
.mr-set-nav small { display: block; font-weight: 500; font-size: 12px; color: #6a6358; }
.mr-set-c { padding: 18px 22px 22px; overflow-y: auto; }
.mr-set-c > h4 { margin: 0 0 2px; font-size: 16px; }
.mr-set-c > h4 + .mr-note { margin-bottom: 14px; }
.mr-set-f { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 12px 22px; border-top: 1px solid #ece7de; background: #fff; }
.mr-set-src { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; justify-content: space-between; margin-top: 16px; padding: 10px 12px; border-radius: 10px; background: #faf8f4; font-size: 12.5px; color: #6a6358; }
.mr-ck { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600; white-space: nowrap; cursor: pointer; color: #1f6b3d; }
.mr-ck.off { color: #8a8378; font-weight: 500; } .mr-ck.bad { color: #b91c1c; }
.mr-ck input { width: 17px !important; height: 17px; margin: 0; accent-color: #1f6b3d; }
.mr-line { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 4px 0 18px; }
.mr-line div { position: relative; padding: 20px 10px 0 0; font-size: 12.5px; line-height: 1.45; color: #6a6358; }
.mr-line div::before { content: ''; position: absolute; left: 0; top: 4px; width: 11px; height: 11px; border-radius: 50%; background: #d9d2c5; z-index: 1; }
.mr-line div::after { content: ''; position: absolute; left: 0; right: 0; top: 8px; height: 3px; background: #ece7de; }
.mr-line div:last-child::after { display: none; }
.mr-line b { display: block; font-size: 13px; color: #1c1915; }
.mr-line .hot::before { background: #1f6b3d; } .mr-line .hot::after { background: #a9d5b9; } .mr-line .hot b { color: #1f6b3d; }
.mr-set-c .field label { font-size: 12.5px; font-weight: 700; color: #3f3a33; }
@media (max-width: 860px) {
  .mr-set-w { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .mr-set-nav { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid #ece7de; padding: 8px; }
  .mr-set-nav button { flex: none; grid-template-columns: auto auto; padding: 7px 11px; white-space: nowrap; } .mr-set-nav small { display: none; }
  .mr-set-c { padding: 14px; } .mr-set-top, .mr-set-f { padding: 12px 14px; }
  .mr-set-f { gap: 6px; } .mr-set-f .btn { padding: 8px 11px; font-size: 13px; } .mr-set-f #mrSetNext b { display: none; } #mrSetNote { flex-basis: 100%; } #mrSetNote:empty { display: none; }
  .mr-line { grid-template-columns: 1fr 1fr; row-gap: 8px; }
}
/* Bản 3.4: thông báo hạn chốt, nhắc bill, bật tắt slot trống */
.mr-due-box { margin: 10px 14px 12px; border: 1px solid #f0dca6; background: #fffaf0; border-radius: 10px; padding: 10px 12px; }
.mr-due-h { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 13px; }
.mr-due-h b.t { font-size: 14px; }
.mr-due-h input[type=date] { font: inherit; font-size: 13px; padding: 4px 8px; border: 1px solid #e2dbcf; border-radius: 8px; background: #fff; color: inherit; }
.mr-msg { font: inherit; font-size: 13px; line-height: 1.5; width: 100%; box-sizing: border-box; margin: 8px 0; padding: 9px 11px; border: 1px solid #e2dbcf; border-radius: 8px; background: #fff; color: inherit; resize: vertical; }
.mr-nobill { margin-top: 10px; border: 1px solid #f0dca6; background: #fffaf0; border-radius: 10px; padding: 10px 12px; font-size: 13px; }
.mr-free { border: 1px solid #e2dbcf; background: #fff; color: #5f5a52; border-radius: 999px; font: inherit; font-size: 12px; font-weight: 600; padding: 4px 10px; cursor: pointer; white-space: nowrap; }
.mr-free::before { content: ''; display: inline-block; width: 22px; height: 12px; border-radius: 9px; margin-right: 6px; vertical-align: -2px; background: radial-gradient(circle at 6px 6px, #fff 4px, transparent 4.5px) #cfc8bb; }
.mr-free.on { border-color: #1f6b3d; color: #1f6b3d; background: #f0f9f3; }
.mr-free.on::before { background: radial-gradient(circle at 16px 6px, #fff 4px, transparent 4.5px) #1f6b3d; }
.mr-codebtn { border: 1px solid #1f6b3d !important; background: #1f6b3d !important; color: #fff !important; border-radius: 999px !important; font: inherit; font-size: 12px !important; font-weight: 700; padding: 4px 11px !important; width: auto !important; height: auto !important; white-space: nowrap; cursor: pointer; opacity: 1 !important; }
.mr-codebtn:hover { background: #17522e !important; }
.mr-codebtn.undo { background: #fff !important; color: #6b655b !important; border-color: #d8d2c6 !important; }
.mr-tag.cd { background: #e7f6ec; color: #1f6b3d; }
.mr-set-m { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.mr-set-m label, .mr-set-d label { font-size: 12.5px; font-weight: 700; color: #3f3a33; display: block; margin-bottom: 4px; }
.mr-set-m textarea { min-height: 210px; }
.mr-set-m textarea, .mr-set-d input { font: inherit; font-size: 13px; line-height: 1.5; border: 1px solid #e2dbcf; border-radius: 8px; padding: 7px 9px; width: 100%; box-sizing: border-box; background: #fff; color: inherit; resize: vertical; }
.mr-set-d { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 8px; }
.mr-set-d label { margin: 0; } .mr-set-d span { font-size: 13px; } .mr-set-t input:not([type=checkbox]) { min-width: 74px; } .mr-set-t select { min-width: 158px; } .mr-set-d input { width: 70px; text-align: center; }
@media (max-width: 900px) { .mr-set-m { grid-template-columns: 1fr; } }
.mr-set-sec { font-size: 12px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: #6a6358; margin: 14px 0 6px; display: flex; align-items: center; gap: 8px; }
.mr-set-sec .sp { flex: 1; }
.mr-set-t { width: 100%; border-collapse: collapse; font-size: 13px; }
.mr-set-t th { text-align: left; font-weight: 700; color: #6a6358; font-size: 12px; padding: 4px 4px; }
.mr-set-t td { padding: 3px 4px; vertical-align: middle; }
.mr-set-t input, .mr-set-t select, .mr-set-g textarea, .mr-set-g input { font: inherit; font-size: 13px; border: 1px solid #e2dbcf; border-radius: 8px; padding: 6px 8px; width: 100%; background: #fff; color: inherit; }
.mr-set-t input.n { text-align: right; }
.mr-set-noi td { vertical-align: top; } .mr-set-noi textarea { font: inherit; font-size: 13px; line-height: 1.45; border: 1px solid #e2dbcf; border-radius: 8px; padding: 6px 8px; width: 100%; min-width: 200px; min-height: 52px; box-sizing: border-box; background: #fff; color: inherit; resize: vertical; }
.mr-set-ca { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin: 8px 0; } .mr-set-ca label { font-size: 12.5px; font-weight: 700; display: block; margin-bottom: 4px; }
.mr-set-ca input { font: inherit; font-size: 13px; border: 1px solid #e2dbcf; border-radius: 8px; padding: 6px 8px; width: 100%; box-sizing: border-box; background: #fff; color: inherit; text-align: center; }
@media (max-width: 700px) { .mr-set-ca { grid-template-columns: repeat(3, 1fr); } .mr-set-noi { min-width: 560px; } }
.mr-set-t input:disabled { background: #f7f4ee; color: #b0a898; }
.mr-set-t .del { border: 1px solid #ece7de; background: #fff; border-radius: 8px; width: 32px; height: 32px; cursor: pointer; }
.mr-set-g { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.mr-set-g textarea { min-height: 110px; resize: vertical; }
.mr-set-g label { font-size: 12.5px; font-weight: 700; color: #3f3a33; display: block; margin-bottom: 4px; }
.mr-set-src b { color: #7a4f00; }
@media (max-width: 900px) { .mr-set-g { grid-template-columns: 1fr; } .mr-set-t { display: block; overflow-x: auto; } }
/* 🔑 chọn nhanh nhóm S1/S2 */
.mc-quick { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #3f3a33; }
.mc-quick button { border: 1px solid #e2dbcf; background: #fff; border-radius: 999px; padding: 4px 14px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.mc-quick button.on { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
/* Nút chọn khu vực trên thanh tiêu đề */
body.mr-pro .mr-seg { display: inline-flex; gap: 2px; padding: 3px; border-radius: 999px; background: #f3f0ea; border: 1px solid var(--p-line); }
body.mr-pro .mr-segb { border: 0; background: transparent; color: var(--p-tx2); font: inherit; font-weight: 500; font-size: 13px; padding: 5px 12px; border-radius: 999px; cursor: pointer; display: inline-flex; gap: 6px; align-items: center; white-space: nowrap; transition: background .2s, color .2s; }
body.mr-pro .mr-segb:hover { color: var(--p-tx); }
body.mr-pro .mr-segb em { font-style: normal; font-size: 11px; background: #e8e3d9; color: var(--p-tx2); padding: 0 6px; border-radius: 9px; }
body.mr-pro .mr-segb.active { background: #fff; color: var(--p-tx); font-weight: 600; box-shadow: 0 2px 8px rgba(60,48,25,.12); }
body.mr-pro .mr-segb.active em { background: var(--p-acl); color: var(--p-ac); }

/* Thẻ trong mục Đăng ký thi: nền trắng, góc vừa (bảng dữ liệu dày) */
body.mr-pro #view .card.glass { background: var(--p-card); border-radius: 14px; }
body.mr-pro #view .input:focus, body.mr-pro .modal .input:focus { border-color: var(--p-ac); box-shadow: 0 0 0 3px rgba(224,162,26,.2); }
body.mr-pro #view th { background: #f7f5f1; color: var(--p-tx3); font-weight: 600; border-bottom: 1px solid var(--p-line); }
body.mr-pro #view td { border-bottom: 1px solid var(--p-line2); }
body.mr-pro #view .card-title { font-size: 14px; font-weight: 650; }
body.mr-pro .mr-faint { color: var(--p-tx3); }
body.mr-pro .mr-link { color: var(--p-ac); font-weight: 500; cursor: pointer; }
body.mr-pro .mr-grow { flex: 1; }
body.mr-pro .mr-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
body.mr-pro .mr-pill { display: inline-flex; align-items: center; gap: 5px; padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 500; white-space: nowrap; color: #5f5a52; background: #f3f0ea; }
body.mr-pro .mr-pill::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
body.mr-pro .mr-pill.g { color: var(--p-g); background: var(--p-gl); }
body.mr-pro .mr-pill:empty { display: none; }
body.mr-pro .mr-cnt { font-size: 11px; font-weight: 600; background: #f3f0ea; color: var(--p-tx2); padding: 0 7px; border-radius: 9px; }

/* ---------- Màn hình chọn file (PA2) ---------- */
body.mr-pro .mr-fwrap { display: flex; flex-direction: column; gap: 14px; }
body.mr-pro .mr-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 10px 12px !important; }
body.mr-pro .mr-strip-l { font-size: 12.5px; font-weight: 600; color: var(--p-tx2); white-space: nowrap; }
body.mr-pro .mr-strip .input { width: 280px; max-width: 100%; font-size: 12.5px; padding: 6px 10px; }
body.mr-pro .mr-ib { width: 32px; padding: 0 !important; height: 32px; display: inline-grid !important; place-items: center; }
body.mr-pro .mr-vr { width: 1px; height: 24px; background: var(--p-line); }
body.mr-pro .mr-strip-t { flex: 1; min-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 13px; }
body.mr-pro .mr-strip-t b { font-weight: 500; }
body.mr-pro #mrFileList { display: flex; flex-direction: column; gap: 14px; }
body.mr-pro .mr-grp-h { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 2px 7px; font-size: 15px; }
body.mr-pro .mr-grp-h b { font-weight: 700; }
body.mr-pro .mr-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 14px; }
body.mr-pro .mr-fc { padding: 12px 14px !important; display: flex; flex-direction: column; gap: 10px; position: relative; }
body.mr-pro .mr-fc-t { display: flex; gap: 10px; align-items: flex-start; }
body.mr-pro .mr-fic { width: 38px; height: 38px; border-radius: 9px; display: grid; place-items: center; font-weight: 700; font-size: 12px; flex: none; background: #eceae4; color: #4b463e; }
body.mr-pro .mr-fic.apd { background: #fef3c7; color: #92400e; }
body.mr-pro .mr-fn { font-weight: 650; font-size: 15px; word-break: break-word; }
body.mr-pro .mr-fsub { font-size: 12px; color: var(--p-tx3); margin-top: 2px; }
body.mr-pro .mr-rg { display: inline-flex; align-items: center; gap: 4px; font-size: 11.5px; color: var(--p-tx2); background: #f3f0ea; padding: 2px 7px; border-radius: 5px; margin: 0 4px 4px 0; white-space: nowrap; }
body.mr-pro .mr-rg i { font-style: normal; color: var(--p-tx3); }
body.mr-pro .mr-rg.warn { color: var(--p-a); background: var(--p-al); }
body.mr-pro .mr-fbot { display: flex; align-items: center; gap: 6px; margin-top: auto; }
body.mr-pro .mr-fbot .btn-primary { flex: 1; justify-content: center; }
body.mr-pro .mr-add { border: 1.5px dashed #d9d2c5 !important; background: #f7f5f1 !important; display: flex; align-items: center; justify-content: center; gap: 9px; padding: 10px 14px !important; color: var(--p-tx2); font-weight: 500; font-size: 14px; min-height: 58px; cursor: pointer; }
body.mr-pro .mr-add:hover { border-color: var(--p-ac) !important; color: var(--p-ac); }
body.mr-pro .mr-add b { width: 28px; height: 28px; border-radius: 50%; background: var(--p-acl); color: var(--p-ac); display: grid; place-items: center; font-size: 17px; }
body.mr-pro .mr-menu { position: absolute; right: 16px; top: calc(100% - 10px); z-index: 20; background: #fff; border: 1px solid var(--p-line); border-radius: 9px; box-shadow: 0 12px 30px rgba(40,32,20,.14); padding: 5px; min-width: 200px; }
body.mr-pro .mr-menu button { display: flex; width: 100%; align-items: center; gap: 9px; padding: 7px 9px; border: 0; border-radius: 6px; background: transparent; font: inherit; font-size: 13px; color: var(--p-tx); cursor: pointer; text-align: left; }
body.mr-pro .mr-menu button:hover { background: #f3f0ea; }
body.mr-pro .mr-menu .d { color: var(--p-r); }
body.mr-pro .mr-menu hr { border: 0; border-top: 1px solid var(--p-line); margin: 4px 0; }
body.mr-pro .mr-arch { padding: 0 !important; overflow: hidden; }
body.mr-pro .mr-arch-h { display: flex; align-items: center; gap: 10px; padding: 9px 14px; font-size: 14px; background: #f7f5f1; cursor: pointer; }
body.mr-pro .mr-arch.open .mr-arch-h { border-bottom: 1px solid var(--p-line); }
body.mr-pro .mr-ar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 10px 16px; border-bottom: 1px solid var(--p-line2); }
body.mr-pro .mr-ar:last-child { border-bottom: 0; }
body.mr-pro .mr-ar .nm { font-weight: 600; min-width: 200px; }
body.mr-pro .mr-tg { display: inline-block; padding: 1px 6px; border: 1px solid var(--p-line); border-radius: 5px; font-size: 11px; font-weight: 600; color: var(--p-tx2); }

/* ---------- Làm việc với 1 file (phương án B) ---------- */
body.mr-pro .mr-utabs { display: flex; align-items: flex-end; gap: 22px; padding: 0 4px; border-bottom: 1px solid var(--p-line); }
body.mr-pro .mr-utabs .mr-tab { white-space: nowrap; }
@media (max-width: 700px) { body.mr-pro .mr-utabs { gap: 14px; overflow-x: auto; } body.mr-pro .mr-sync { display: none; } body.mr-pro .mr-seg { flex-wrap: wrap; } }
body.mr-pro .mr-utabs .mr-tab { border-radius: 0; padding: 8px 0 11px; background: none !important; box-shadow: none !important; color: var(--p-tx2); font-weight: 500; border-bottom: 2px solid transparent; }
body.mr-pro .mr-utabs .mr-tab.active { color: var(--p-tx); font-weight: 600; border-bottom-color: var(--p-ac); }
body.mr-pro .mr-utabs .mr-tab .n { font-weight: 500; color: var(--p-tx3); }
body.mr-pro .mr-sync { font-size: 12px; color: var(--p-tx3); padding-bottom: 11px; white-space: nowrap; }
body.mr-pro .mr-split { grid-template-columns: minmax(0, 1fr) 410px; gap: 16px; }
body.mr-pro .mr-split.open { grid-template-columns: 440px minmax(0, 1fr); }
body.mr-pro .mr-split.open #mrPOverWrap { display: none; }
@media (max-width: 1500px) { body.mr-pro .mr-split:not(.open) { grid-template-columns: minmax(0, 1fr) 380px; } }
@media (max-width: 1200px) { body.mr-pro .mr-split:not(.open) { grid-template-columns: minmax(0, 1fr); } }
body.mr-pro .mr-side { display: flex; flex-direction: column; gap: 16px; position: sticky; top: 12px; align-self: start; }
body.mr-pro #mrPOver { position: static; max-height: none; padding: 0 !important; overflow: hidden; }
body.mr-pro #mrPStudents { padding: 0 !important; overflow: hidden; }
body.mr-pro #mrPStudents .toolbar { padding: 12px 14px; margin: 0 !important; border-bottom: 1px solid var(--p-line); flex-wrap: wrap; gap: 8px; }
body.mr-pro #mrPStudents .toolbar .input { flex: 0 0 auto; width: auto; max-width: 220px; }
body.mr-pro #mrPStudents .toolbar #mrQ { flex: 1 1 240px; max-width: none; min-width: 180px; }
body.mr-pro .mr-stats { padding: 10px 14px; margin: 0 !important; border-bottom: 1px solid var(--p-line); background: #f7f5f1; gap: 6px; }
body.mr-pro .mr-stats .mr-chip { height: 28px; padding: 0 10px; border: 1px solid var(--p-line); background: #fff !important; color: var(--p-tx2) !important; font-weight: 500; font-size: 12.5px; gap: 6px; }
body.mr-pro .mr-stats .mr-chip b { font-weight: 650; color: var(--p-tx); }
body.mr-pro .mr-stats .mr-chip .dot { width: 7px; height: 7px; border-radius: 50%; }
body.mr-pro .mr-stats .mr-chip.on { outline: none; border-color: var(--p-ac); background: var(--p-acl) !important; color: var(--p-ac) !important; }
body.mr-pro .mr-stats .mr-chip.on b { color: var(--p-ac); }
body.mr-pro .mr-banner { margin: 10px 14px 0; border-radius: 8px; }
body.mr-pro .mr-tw { display: block; border: 0; border-radius: 0; overflow-x: auto; }
@media (max-width: 1000px) { body.mr-pro .mr-split:not(.open) .mr-table { min-width: 960px; } }
body.mr-pro .mr-table { width: 100%; }
body.mr-pro .mr-table th + th, body.mr-pro .mr-table td + td { border-left: 0; }
body.mr-pro .mr-table th, body.mr-pro .mr-table td { padding: 8px 10px; }
body.mr-pro .mr-table tbody tr:hover td { background: #faf8f3; }
body.mr-pro .mr-table tr.cur td { background: #fbf6ea !important; }
body.mr-pro .mr-table tr.cur td:first-child { box-shadow: inset 3px 0 0 var(--p-ac); }
/* Vạch màu trạng thái ở mép trái mỗi dòng */
body.mr-pro .mr-table tr[class*="st-"] td:first-child { box-shadow: inset 2px 0 0 var(--stc, transparent); }
body.mr-pro .mr-table tr.st-ok { --stc: #10b981; } body.mr-pro .mr-table tr.st-part { --stc: #f59e0b; } body.mr-pro .mr-table tr.st-none { --stc: #d9d2c5; }
body.mr-pro .mr-table tr.st-err { --stc: #dc2626; } body.mr-pro .mr-table tr.st-dup { --stc: #7c3aed; } body.mr-pro .mr-table tr.st-cx { --stc: #a39d92; }
/* Đánh dấu màu + học viên chưa đọc (màu sửa ở MARK_COLORS, NEW_COLOR đầu file) */
.mr-dot { display: block; width: 18px; height: 18px; margin: 7px 0 0; padding: 0; border-radius: 50%; border: 2px dashed #a39d92; background: #fff; cursor: pointer; box-sizing: border-box; }
.mr-dot:hover { border-color: #3f3a33; }
.mr-dot.on { border: 0; background: var(--mkc); box-shadow: 0 0 0 1px rgba(0,0,0,.25); }
.mr-table tbody tr.is-new td { background: ${NEW_COLOR[1]} !important; }
body.mr-pro .mr-table tbody tr.mk td { background: var(--mkb) !important; }
/* Tô nền cả ô: đã tích Zalo / bị trùng (màu sửa ở CELL_COLOR đầu file) */
body.mr-pro .mr-table tbody tr[data-key] td.bg-zl { background: ${CELL_COLOR[0]} !important; }
body.mr-pro .mr-table tbody tr[data-key] td.bg-dup { background: ${CELL_COLOR[1]} !important; box-shadow: inset 0 0 0 2px #a855f7; }
body.mr-pro .mr-table td.bg-zl .sm, body.mr-pro .mr-table td.bg-zl .zl { color: #4a3000; }
.bg-zl .e-p { background: ${CELL_COLOR[1]}; border-radius: 4px; padding: 0 3px; }
.mr-table tbody tr.is-new .nm { font-weight: 800; }
body.mr-pro .mr-table tr.mk.cur td, body.mr-pro .mr-table tr.is-new.cur td { box-shadow: inset 0 2px 0 var(--p-ac), inset 0 -2px 0 var(--p-ac); }
.mr-newtag { display: inline-block; margin-right: 5px; padding: 0 6px; border-radius: 999px; background: ${NEW_COLOR[0]}; color: #fff; font-size: 10.5px; line-height: 16px; font-weight: 700; vertical-align: 1px; }
.mr-segb .mr-newtag { margin: 0; }
.mr-pal { position: fixed; z-index: 60; width: 216px; padding: 10px; border-radius: 12px; background: #fff; border: 1px solid #d9d2c5; box-shadow: 0 10px 30px rgba(40,32,20,.22); font-size: 13px; color: #3f3a33; }
.mr-pal .row { display: flex; justify-content: space-between; margin: 8px 0; }
.mr-pal .c { width: 32px; height: 32px; padding: 0; border-radius: 50%; border: 1px solid rgba(0,0,0,.25); cursor: pointer; }
.mr-pal .c:hover, .mr-pal .c.on { outline: 3px solid #3f3a33; outline-offset: 1px; }
.mr-pal .t { display: block; width: 100%; padding: 6px 4px; border: 0; border-top: 1px solid #ece7de; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }
.mr-pal .t:hover { background: #faf8f3; }
body.mr-pro .mr-sub { background: #fff; border: 1px solid var(--p-line); color: var(--p-tx); border-radius: 5px; font-weight: 700; }
/* Chữ trong bảng: đậm, rõ hơn (phông Times mảnh) */
body.mr-pro .mr-table td { color: var(--p-tx); font-size: 13px; }
body.mr-pro .mr-table .sm { color: var(--p-tx2); }
body.mr-pro .mr-table .mono { color: var(--p-tx); }
body.mr-pro .mr-table th { color: var(--p-tx2); font-weight: 700; }
body.mr-pro .mr-zl { cursor: pointer; display: inline-flex; align-items: center; }
body.mr-pro .mr-zl:hover .zl { text-decoration: underline; }
body.mr-pro .mr-sub.lang { background: #f3f0ea; border-color: transparent; }
body.mr-pro .mr-sub.tl { background: var(--p-al); border-color: #fde68a; color: #92400e; }
body.mr-pro .mr-sub.bad { background: var(--p-rl); border-color: transparent; color: var(--p-r); }
body.mr-pro .mr-slot b { color: var(--p-ac); font-weight: 600; }
body.mr-pro .fee-b { border-radius: 999px; padding: 0 8px; font-weight: 500; }
body.mr-pro .fee-b::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; margin-right: 5px; vertical-align: 1px; }
body.mr-pro .fee-ok { background: var(--p-gl); color: var(--p-g); } body.mr-pro .fee-mid { background: var(--p-al); color: var(--p-a); } body.mr-pro .fee-bad { background: var(--p-rl); color: var(--p-r); }
body.mr-pro .mr-billlink { color: var(--p-ac); font-weight: 500; }
/* Nút trên dòng: mờ, rê chuột mới rõ */
body.mr-pro .mr-act button { border: 1px solid transparent; background: transparent; border-radius: 6px; opacity: .75; padding: 3px 5px; }
body.mr-pro .mr-table tr:hover .mr-act button { opacity: 1; border-color: var(--p-line); background: #fff; }
body.mr-pro .mr-act button:hover { background: var(--p-acl) !important; border-color: var(--p-ac) !important; }
body.mr-pro .more-row { padding: 0 14px 12px; }

/* Bản đồ nhiệt ca thi */
body.mr-pro .hm-h { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 1px solid var(--p-line); }
body.mr-pro .hm-h b { font-size: 14px; font-weight: 650; }
body.mr-pro .hm-wrap { padding: 10px 12px 4px; overflow-x: auto; }
body.mr-pro .hm { width: 100%; border-collapse: separate; border-spacing: 4px; table-layout: fixed; }
body.mr-pro #view .hm th, body.mr-pro #view .hm td { background: none; border: 0; padding: 0; text-transform: none; letter-spacing: 0; }
body.mr-pro #view .hm th { font-size: 11px; color: var(--p-tx3); text-align: center; font-weight: 600; line-height: 1.25; padding-bottom: 2px; }
body.mr-pro .hm .dl { width: 66px; font-size: 12px; font-weight: 600; white-space: nowrap; color: var(--p-tx); }
body.mr-pro .hm .dl small { display: block; color: var(--p-tx3); font-weight: 500; font-size: 11px; }
body.mr-pro .hm-c { height: 44px; border-radius: 7px; display: flex; flex-direction: column; justify-content: center; align-items: center; font-size: 13px; font-weight: 650; cursor: pointer; line-height: 1.15; transition: transform .1s; }
body.mr-pro .hm-c:hover { transform: scale(1.06); box-shadow: 0 3px 10px rgba(40,32,20,.12); }
body.mr-pro .hm-c small { font-size: 10px; font-weight: 500; opacity: .8; }
body.mr-pro .hm-c.c0 { background: #f3f0ea; color: #a39d92; }
body.mr-pro .hm-c.c1 { background: #f3ead6; color: #6e5420; }
body.mr-pro .hm-c.c2 { background: #e2c98f; color: #4a3a14; }
body.mr-pro .hm-c.c3 { background: #fde68a; color: #78350f; }
body.mr-pro .hm-c.c4 { background: #fecaca; color: #991b1b; box-shadow: inset 0 0 0 2px #f87171; }
body.mr-pro .hm-c.cu { background: #fff; border: 1px dashed #d9d2c5; color: #7a746a; }
body.mr-pro .hm-c.cx { background: repeating-linear-gradient(135deg, #faf8f3 0 6px, #efebe4 6px 12px); color: #a39d92; cursor: default; }
body.mr-pro .hm-c.cx:hover { transform: none; box-shadow: none; }
body.mr-pro .hm-leg { display: flex; flex-wrap: wrap; gap: 6px 12px; font-size: 11px; color: var(--p-tx3); padding: 6px 14px 12px; }
body.mr-pro .hm-leg i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 4px; vertical-align: -2px; }
body.mr-pro .hm-note { font-size: 11.5px; color: var(--p-tx3); padding: 0 14px 10px; }
/* Việc cần xử lý */
body.mr-pro .mr-todo { padding: 0 !important; overflow: hidden; }
body.mr-pro .td-row { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-top: 1px solid var(--p-line2); font-size: 13px; cursor: pointer; }
body.mr-pro .td-row:hover { background: #faf8f3; }
body.mr-pro .td-n { width: 26px; height: 24px; border-radius: 6px; display: grid; place-items: center; font-weight: 700; font-size: 12px; flex: none; }
body.mr-pro .td-go { margin-left: auto; color: var(--p-ac); font-weight: 500; font-size: 12px; white-space: nowrap; }
body.mr-pro .td-ok { padding: 14px; color: var(--p-g); font-size: 13px; border-top: 1px solid var(--p-line2); }
/* Lịch & ca, ngày thi, DS chính thức: bảng gọn */
body.mr-pro .mr-cell { border-radius: 6px; background: #fff; border: 1px solid var(--p-line); }
body.mr-pro .mr-cell.used { background: #f3ead6; color: #6e5420; border-color: transparent; }
body.mr-pro .mr-cell.near { background: #fde68a; color: #78350f; border-color: transparent; }
body.mr-pro .mr-cell.full { background: #fecaca; color: #991b1b; border-color: #f87171; }
@media (max-width: 700px) { body.mr-pro .mr-grid2 { grid-template-columns: 1fr; } body.mr-pro .mr-strip .input { width: 100%; } body.mr-pro .mr-vr { display: none; } body.mr-pro .mr-cards { grid-template-columns: 1fr; } }

/* =====================================================================
   BỐ CỤC 3.6
   ✏️ Màu từng bước nằm ở FLOW_COLOR (tìm chữ FLOW_COLOR)
   ===================================================================== */
/* Khung "Việc cần xử lý" ở cột phải: 6 bước xếp dọc */
.fl-c { position: relative; padding: 8px 14px 10px; border-top: 1px solid #f1ede6; cursor: pointer; }
.fl-c:hover { background: #faf8f3; }
.fl-c.on { background: #fde8e8; box-shadow: inset 3px 0 0 #dc2626; }
.fl-h { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #3f3a33; }
.fl-h i { font-style: normal; font-weight: 700; width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font-size: 11.5px; background: var(--fc); color: #fff; flex: none; }
.fl-c.done .fl-h i { background: #2f7d4f; }
.fl-h > span { font-weight: 700; white-space: nowrap; }
.fl-n { margin-left: auto; display: flex; align-items: baseline; gap: 5px; min-width: 0; white-space: nowrap; }
.fl-n b { font-size: 17px; line-height: 1; color: var(--fc); }
.fl-n em { font-style: normal; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; }
.fl-n em b { font-size: inherit; color: inherit; line-height: inherit; }
.fl-c.done .fl-n { color: #2f7d4f; font-weight: 600; }
.fl-bar { position: absolute; left: 42px; right: 14px; bottom: 3px; height: 3px; border-radius: 3px; background: #eee9e0; overflow: hidden; }
.fl-bar u { display: block; height: 100%; background: #2f7d4f; }
.fl-s { display: flex; flex-wrap: wrap; gap: 4px; margin: 5px 0 2px 28px; }
.fl-s:empty { display: none; }
.fl-s span { font-size: 11.5px; font-weight: 600; border: 1px solid #e2dbcf; background: #fff; color: #3f3a33; border-radius: 999px; padding: 1px 8px; white-space: nowrap; }
.fl-s span:hover { border-color: #a86b00; color: #a86b00; }
.fl-s span.on { background: #dc2626; border-color: #dc2626; color: #fff; }
body.mr-pro .hm-h b, body.mr-pro .hm-h .mr-link { white-space: nowrap; }
body.mr-pro .mr-table .mr-tag { line-height: 14px; vertical-align: top; margin-top: 1px; }
/* Khung đã thu gọn -> còn 1 biểu tượng tròn */
.mr-ico { position: relative; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #ece7de; background: #fff; box-shadow: 0 4px 12px rgba(60,48,25,.12); font-size: 19px; line-height: 1; cursor: pointer; align-self: flex-end; display: grid; place-items: center; }
.mr-ico.hidden { display: none; }
.mr-ico:hover { border-color: #a86b00; background: #fff4d6; }
.mr-ico em { position: absolute; top: -5px; right: -5px; min-width: 19px; height: 19px; padding: 0 5px; border-radius: 10px; background: #dc2626; color: #fff; font: 700 11.5px/19px system-ui, sans-serif; box-sizing: border-box; }
.mr-ico em:empty { display: none; }
body.mr-pro .mr-split.noside:not(.open) { grid-template-columns: minmax(0, 1fr) 46px; gap: 12px; }
body.mr-pro .mr-split.noside .mr-side { padding-top: 6px; }
@media (max-width: 1200px) {   /* màn hẹp: khung việc nằm TRÊN danh sách, khung sức chứa nằm dưới */
  body.mr-pro .mr-split:not(.open), body.mr-pro .mr-split.noside:not(.open) { grid-template-columns: minmax(0, 1fr); }
  body.mr-pro .mr-split:not(.open) .mr-side { display: contents; }
  body.mr-pro #mrTodo, body.mr-pro #mrTodoOn { order: -1; } body.mr-pro .mr-ico { justify-self: end; }
}
/* Hàng dưới ô lọc: chip bên trái, nút việc bên phải */
body.mr-pro .mr-bar2 { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px 14px; background: #f7f5f1; border-bottom: 1px solid var(--p-line); }
body.mr-pro .mr-bar2 .mr-stats { padding: 0; border: 0; background: none; flex: 1 1 auto; }
body.mr-pro #mrPStudents .toolbar { padding: 10px 14px; flex-wrap: nowrap; border-bottom: 0; }
body.mr-pro #mrPStudents .toolbar #mrQ { flex: 1 1 150px; min-width: 120px; }
body.mr-pro #mrPStudents .toolbar select.input { flex: 0 1 142px; padding-left: 10px; padding-right: 4px; font-size: 13px; min-width: 0; text-overflow: ellipsis; }
body.mr-pro .mr-split.open { grid-template-columns: 400px minmax(0, 1fr); }
body.mr-pro .mr-split.open #mrPStudents .toolbar { display: grid; grid-template-columns: 1fr 1fr; padding: 10px 12px; }
body.mr-pro .mr-split.open #mrPStudents .toolbar > * { max-width: none; width: 100%; }
body.mr-pro .mr-split.open .mr-tw { max-height: calc(100vh - 250px); }
@media (max-width: 1100px) { body.mr-pro .mr-split.open { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 700px) { body.mr-pro #mrPStudents .toolbar { display: grid; grid-template-columns: 1fr 1fr; } body.mr-pro #mrPStudents .toolbar .input { max-width: none; width: 100%; } body.mr-pro #mrPStudents .toolbar #mrQ { grid-column: 1 / -1; } }
/* 4 nút trên mỗi dòng xếp 2 x 2 để tên và lịch rộng hơn */
body.mr-pro .mr-act.sq { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
body.mr-pro .mr-act.sq button { height: 23px; padding: 0; line-height: 21px; }
.mr-ldk { font-size: 11.5px; line-height: 15px; color: #3f3a33; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
/* ⚙️ Cài đặt gom 2 nút */
.mr-gear { position: relative; display: inline-flex; }
.mr-gear-p { position: absolute; right: 0; top: calc(100% + 6px); z-index: 210; background: #fff; border: 1px solid #ece7de; border-radius: 12px; box-shadow: 0 14px 34px rgba(60,48,25,.2); padding: 6px; display: flex; flex-direction: column; gap: 4px; min-width: 210px; }
.mr-gear-p.hidden { display: none; }
.mr-gear-p .btn { justify-content: flex-start; width: 100%; border-color: transparent !important; box-shadow: none !important; }
.mr-gear-p .btn > span { width: 100%; text-align: left; }
.mr-gear-p .btn small { display: block; font-weight: 500; color: #6a6358; }
.mr-gear.solo #mrGearBtn, .mr-gear.solo #mrCfgBtn, .mr-gear.solo small { display: none !important; }
.mr-gear.solo .mr-gear-p, .mr-gear.solo .mr-gear-p.hidden { display: contents !important; }
.mr-gear.solo .mr-gear-p .btn { width: auto; border-color: #e2dbcf !important; }
@media (max-width: 700px) { body.mr-pro .mr-actg:not(.hidden) { display: contents; } .mr-topacts .tx { display: none; } .mr-gear.solo .tx { display: inline; } .mr-gear-p { position: fixed; top: 110px; left: 12px; right: 12px; } }
/* Hồ sơ học viên: thanh đầu ghim, chip từng bước, ô thông tin gọn */
body.mr-pro .mr-dtop { position: sticky; top: -18px; z-index: 3; margin: -18px -18px 8px; padding: 10px 18px 8px; background: #fff; border-bottom: 1px solid var(--p-line); gap: 8px; }
.mr-dt1 { display: flex; align-items: center; gap: 6px; width: 100%; }
.mr-dt1 h3 { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mr-dt1 .pos { font-size: 12px; color: #6a6358; white-space: nowrap; }
.mr-dnav { display: flex; flex-wrap: wrap; gap: 6px; width: 100%; }
.mr-dnav button { font: inherit; font-size: 12.5px; font-weight: 700; border: 1px solid #f0c9a0; background: #fff7ec; color: #9a4a05; border-radius: 999px; padding: 3px 11px; cursor: pointer; }
.mr-dnav button.ok { border-color: #bfe0cb; background: #eef7f1; color: #2f7d4f; }
.mr-dnav button.bad { border-color: #f3b6bb; background: #fdf0f0; color: #b4232f; }
.mr-flash { animation: mrFlash 1.2s; border-radius: 8px; }
@keyframes mrFlash { 0%, 60% { background: #fef08a; } 100% { background: transparent; } }
body.mr-pro #mrDInfo { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px 10px; }
body.mr-pro #mrDInfo .input { padding: 6px 9px; font-size: 13.5px; }
body.mr-pro #mrDInfo label { margin-bottom: 2px; font-size: 12px; white-space: nowrap; }
body.mr-pro #mrFormDetail .mr-sec { margin: 10px 0 6px; }
body.mr-pro #mrFormDetail .mr-dwrap .mr-flaglist:empty { display: none; }
body.mr-pro #mrFormDetail .mr-sec[data-sec=info] { margin-top: 0; }
body.mr-pro #mrDInfo .field, body.mr-pro .mr-fee .field { gap: 2px; }
body.mr-pro #view .mr-subs th { padding: 5px 8px; font-size: 11px; }
body.mr-pro #mrDLang { padding-top: 5px; padding-bottom: 5px; font-size: 13.5px; }
body.mr-pro .mr-foot { background: #fff; }
@media (max-width: 700px) { body.mr-pro .mr-subs { min-width: 560px; } body.mr-pro .mr-foot { gap: 6px; padding: 8px 12px; } body.mr-pro .mr-foot .btn { padding: 6px 10px; font-size: 13px; } }
body.mr-pro .mr-fee { display: grid; grid-template-columns: 170px 1fr 190px; gap: 8px 12px; }
body.mr-pro .mr-fee .field { margin: 0; }
body.mr-pro .mr-fee .full { grid-column: 1 / -1; }
@media (max-width: 1350px) { body.mr-pro .mr-panel.with-bill #mrDInfo { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) { body.mr-pro #mrDInfo { grid-template-columns: 1fr 1fr; } body.mr-pro .mr-fee { grid-template-columns: 1fr 1fr; } }
/* Hồ sơ là 1 khung cao vừa màn hình: phần đầu và hàng nút Lưu đứng yên, chỉ phần giữa (#mrDBody) cuộn.
   Chiều cao --mr-ph do hàm fitPanel tính theo màn hình */
body.mr-pro #mrFormDetail.mr-panel { top: var(--mr-pt, 12px); padding: 0; max-height: none; height: var(--mr-ph, calc(100vh - 24px)); overflow: hidden; }
body.mr-pro #mrFormDetail.mr-panel:not(.hidden) { display: flex; flex-direction: column; }
body.mr-pro #mrFormDetail .mr-dtop { position: static; flex: none; margin: 0; padding: 10px 18px 8px; }
body.mr-pro #mrFormDetail .mr-dwrap { flex: 1 1 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 10px 18px 14px; align-content: start; }
body.mr-pro #mrFormDetail .mr-foot { position: static; flex: none; margin: 0; padding: 10px 18px; }
@media (max-width: 1500px) { body.mr-pro #mrFormDetail.with-bill .mr-dwrap { grid-template-columns: minmax(0, 1fr); } }
body.mr-pro .mr-dnav { width: auto; flex: 0 1 auto; }   /* màn rộng: chip từng bước và 4 nút nằm chung 1 hàng */
body.mr-pro .mr-split.open #mrPStudents { position: sticky; top: var(--mr-pt, 12px); }
body.mr-pro .mr-split.open .mr-tw { max-height: var(--mr-th, calc(100vh - 250px)); }
@media (min-width: 1501px) { body.mr-pro #mrFormDetail .mr-bill iframe { height: max(260px, calc(var(--mr-bh, 70vh) - 90px)); } }
@media (max-width: 700px) { body.mr-pro #mrFormDetail .mr-dtop, body.mr-pro #mrFormDetail .mr-foot { padding: 8px 12px; } body.mr-pro #mrFormDetail .mr-dtop { gap: 6px; } body.mr-pro #mrFormDetail .mr-dtop > .mr-row, body.mr-pro .mr-dnav { flex-wrap: nowrap; overflow-x: auto; width: 100%; } body.mr-pro .mr-dnav button, body.mr-pro #mrFormDetail .mr-dtop .btn { flex: none; white-space: nowrap; } }
/* Lịch & ca thi: khung sửa gập lại được */
.mr-fold { display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; }
.mr-fold .card-title { margin: 0; }
.mr-fold .mr-link { font-size: 13px; }
#mrDLichDK { flex: 1 1 0; min-width: 200px; }
.mr-help { font-size: 12.5px; color: #6a6358; margin-top: 4px; }
.mr-help summary { cursor: pointer; font-weight: 700; color: #a86b00; width: max-content; }
.mr-help[open] summary { margin-bottom: 4px; }
/* DS chính thức: ngày thi còn bạn chưa đưa vào */
.of-t { margin-top: 12px; border: 1px solid #f0dca6; background: #fffaf0; border-radius: 12px; padding: 10px 14px; }
.of-r { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 8px 0; border-top: 1px dashed #ecd9ab; font-size: 13.5px; }
.of-r:first-of-type { border-top: 0; }
.of-r .g { flex: 1; min-width: 190px; }
/* 📤 Xuất danh sách: bảng giống trên Google Sheet.  ✏️ màu tiêu đề: --xu-hd, màu dòng "Ca … tại …": --xu-ca */
#mrOffSeg { margin-left: 4px; }
.xu-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; }
.xu-bar .input { width: auto; max-width: 100%; }
.xu-w { margin-top: 10px; overflow: auto; max-height: 70vh; border: 1px solid #cfc8ba; border-radius: 8px; background: #fff; }
.xu-t { --xu-hd: #ffff00; --xu-ca: #ffff00; border-collapse: separate; border-spacing: 0; font-family: "Times New Roman", Times, serif; font-size: 14px; color: #111; white-space: nowrap; width: max-content; min-width: 100%; }
.xu-w .xu-t th, .xu-w .xu-t td { border-right: 1px solid #bbb; border-bottom: 1px solid #bbb; padding: 4px 6px; text-align: left; vertical-align: middle; }
body.mr-pro #view .xu-w .xu-t thead th, .xu-w .xu-t thead th { background: var(--xu-hd); color: #111; font-family: inherit; font-size: 12px; font-weight: 700; white-space: pre-line; text-align: center; line-height: 1.25; border-bottom: 1px solid #bbb; text-transform: none; letter-spacing: 0; padding: 5px 6px; position: static; }
.xu-bar .mr-chip { font-size: 12.5px; }
.xu-w .xu-t td.c { text-align: center; }
.xu-t .ca td { background: var(--xu-ca); font-weight: 700; }
`,

    html: `
<!-- Nút trên thanh tiêu đề (web tự chuyển lên thanh tiêu đề khi mở mục) -->
<div id="mrTopActs" class="mr-topacts">
  <span id="mrActFiles" class="mr-actg">
    <button class="btn btn-primary btn-sm" id="mrAddOpen" type="button">＋ Thêm file</button>
  </span>
  <span id="mrActWork" class="mr-actg hidden">
    <span class="mr-seg" id="mrSideTabs"></span>
    <a class="btn btn-ghost btn-sm" id="mrSheetLink" target="_blank" rel="noopener">🔗 <span class="tx">Google Sheet</span></a>
    <button class="btn btn-ghost btn-sm" id="mrReload" type="button" title="Tải lại từ Google Sheet">↻</button>
  </span>
  <span class="mr-actg">
    <span class="mr-nw"><button class="btn btn-ghost btn-sm" id="mrNotesBtn" type="button" title="Link nhóm Zalo, thông tin hay dùng – bấm để sao chép">📌 <span class="tx">Ghi nhớ</span></button>
      <div class="mr-np hidden" id="mrNotesPanel"></div></span>
    <!-- ⚙️ Cài đặt: ở danh sách file chỉ có Cài đặt chung nên hiện thẳng nút đó (class solo) -->
    <span class="mr-gear solo" id="mrGear"><button class="btn btn-ghost btn-sm" id="mrGearBtn" type="button" title="Cài đặt file, môn thi, lệ phí">⚙️ <span class="tx">Cài đặt</span> ▾</button>
      <span class="mr-gear-p hidden" id="mrGearP">
        <button class="btn btn-ghost btn-sm" id="mrSetBtn" type="button" title="Môn thi, lệ phí từng bên, hạn chốt, mẫu tin nhắn, trang tra cứu"><span>⚙️ Cài đặt chung<small>Môn thi, lệ phí, hạn chốt, tra cứu</small></span></button>
        <button class="btn btn-ghost btn-sm" id="mrCfgBtn" type="button" title="Bên, khu vực, kiểu xếp"><span>📄 Cài đặt file này<small>Bên, khu vực, kiểu xếp</small></span></button>
      </span></span>
  </span>
  <button class="btn back-btn hidden" id="mrBack" type="button" title="Về danh sách file">← Quay lại</button>
</div>

<!-- ===== DANH SÁCH FILE ===== -->
<div id="mrFiles" class="hidden mr-fwrap">
  <!-- Dải trang tra cứu cho học viên -->
  <div class="card glass mr-strip">
    <span class="mr-strip-l">🔎 Trang tra cứu</span>
    <input class="input mono" id="mrPubLink" readonly>
    <button class="btn btn-ghost btn-sm mr-ib" id="mrPubCopy" type="button" title="Sao chép link">⧉</button>
    <a class="btn btn-ghost btn-sm mr-ib" id="mrPubOpen" target="_blank" rel="noopener" title="Mở thử">↗</a>
    <span class="mr-vr"></span>
    <span class="mr-strip-t"><span class="mr-faint">Tiêu đề:</span> <b id="mrPubTitleTxt">—</b></span>
    <span class="mr-pill" id="mrPubCount"></span>
    <button class="btn btn-ghost btn-sm" id="mrPubEdit" type="button" title="Tiêu đề, phiếu dự thi chính thức, lời dặn dò">✏️ Sửa trang tra cứu</button>
  </div>

  <!-- Các file đang dùng, chia theo bên: Toàn quốc, Trường APD -->
  <div id="mrFileList"><div class="mr-note">Đang tải...</div></div>

  <!-- Ngăn "Đã cất gọn" -->
  <div class="card glass mr-arch hidden" id="mrArch">
    <div class="mr-arch-h" id="mrArchHead">
      <span>🗄️</span><b>Đã cất gọn</b><span class="mr-cnt" id="mrArchN">0</span>
      <span class="mr-faint">· file đã xong, không hiện ở trên</span>
      <span style="flex:1"></span><span class="mr-link" id="mrArchTg">Mở ▼</span>
    </div>
    <div id="mrArchList" class="hidden"></div>
  </div>
</div>

<!-- ===== LÀM VIỆC VỚI 1 FILE ===== -->
<div id="mrWork" class="hidden" style="display:flex;flex-direction:column;gap:12px">
  <div class="mr-utabs" id="mrSubTabs">
    <button class="mr-tab" data-tab="students" type="button">Học viên <span class="n" id="mrTnS"></span></button>
    <button class="mr-tab" data-tab="slots" type="button">Lịch &amp; ca thi <span class="n" id="mrTnL"></span></button>
    <button class="mr-tab" data-tab="official" type="button">DS chính thức <span class="n" id="mrTnO"></span></button>
    <span style="flex:1"></span>
    <span class="mr-faint" id="mrFileName" style="display:none"></span>
    <button class="btn btn-ghost btn-sm" id="mrNews" type="button" style="align-self:center;margin-bottom:4px" title="Tin gửi nhóm Zalo: ngày đã chốt, ngày còn nhận, link tra cứu, quy tắc">📢 Tin lịch thi</button>
    <span class="mr-sync" id="mrSync"></span>
  </div>

  <div class="alert alert-error hidden" id="mrErr" style="margin:0"></div>

  <!-- Học viên: danh sách + khung chi tiết bên phải -->
  <div class="mr-split" id="mrSplit">
  <div class="card glass" id="mrPStudents">
    <div class="toolbar" style="margin-bottom:8px">
      <input class="input" id="mrQ" placeholder="🔍 Tìm tên, SĐT, CCCD, email, zalo, nơi công tác...">
      <select class="input" id="mrF" aria-label="Lọc">
        <option value="">Tất cả (trừ hàng đã ẩn)</option>
        <option value="unread">🟠 Mới, chưa đọc</option>
        ${MARK_COLORS.map(function (c) { return '<option value="mk_' + c[0] + '">🎨 Đánh dấu: ' + c[1] + '</option>'; }).join('')}
        <option value="err">❗ Lỗi: sai thông tin + trùng</option>
        <option value="r">🔴 Sai định dạng / điền sai</option>
        <option value="p">🟣 Trùng CCCD / Gmail / SĐT</option>
        <option value="unsched">📅 Chưa xếp đủ</option>
        <option value="sched">✔ Đã xếp đủ</option>
        <option value="paid">💰 Đủ lệ phí</option>
        <option value="unpaid">💸 Chưa đủ lệ phí</option>
        <option value="nofee">🚫 Chưa có lệ phí</option>
        <option value="partfee">🪙 Mới cọc / còn thiếu lệ phí</option>
        <option value="nobill">🧾 Chưa có bill</option>
        <option value="nocode">🔑 Chưa cấp mã kích hoạt</option>
        <option value="hascode">✅ Đã cấp mã kích hoạt</option>
        <option value="nozalo">💬 Chưa tích nhóm Zalo thi</option>
        <option value="retake">🔁 Đăng ký thi lại</option>
        <option value="cancel">❌ Hủy thi / ↻ Dời lịch</option>
        <option value="edited">✏️ Đã sửa</option>
        <option value="hidden">🙈 Hàng đã ẩn</option>
      </select>
      <select class="input" id="mrFD" aria-label="Lọc ngày xếp"></select>
      <select class="input" id="mrSort" aria-label="Thứ tự xem">
        <option value="">↕ Theo thứ tự form</option>
        <option value="new">🆕 Mới đăng ký lên đầu</option>
      </select>
      <button class="btn btn-ghost btn-sm" id="mrClear" type="button" title="Xóa ô tìm, trạng thái, ngày thi, nhóm trùng và ô đang tích, về lại Tất cả" disabled>✖ Bỏ hết lọc</button>
    </div>
    <div class="mr-bar2">
      <div class="mr-stats" id="mrStats"></div>
      <button class="btn btn-ghost btn-sm hidden" id="mrReadAll" type="button">✔ Đánh dấu đã đọc hết</button>
      <button class="btn btn-ghost btn-sm hidden" id="mrMarkSel" type="button">🎨 Tô màu</button>
      <button class="btn btn-ghost btn-sm hidden" id="mrCodeSel" type="button">✅ Đã cấp mã cho hàng đã chọn</button>
      <button class="btn btn-ghost btn-sm hidden" id="mrHideSel" type="button">🙈 Ẩn hàng đã chọn</button>
      <button class="btn btn-ghost btn-sm" id="mrTruong" type="button" title="Sửa tên trường theo danh sách chuẩn: hàng đang chọn, đang lọc hoặc tất cả">🏫 Tên trường</button>
      <button class="btn btn-primary btn-sm" id="mrSuggest" type="button" title="Đang chọn hàng nào thì chỉ gợi ý cho hàng đó">✦ Gợi ý xếp ca</button>
    </div>
    <div class="mr-banner hidden" id="mrGroupBar"></div>
    <div class="mr-banner hidden" id="mrDayBar" style="background:rgba(224,242,254,.95);color:#075985"></div>
    <div class="mr-due-box hidden" id="mrDueBox"></div>
    <div class="table-wrap mr-tw">
      <table class="mr-table">
        <colgroup id="mrCols"></colgroup>
        <thead><tr id="mrHeadRow"></tr></thead>
        <tbody id="mrBody"></tbody>
      </table>
    </div>
    <div class="more-row hidden" id="mrMoreRow" style="margin-top:8px"><button class="btn btn-ghost btn-sm" id="mrMore" type="button">Xem thêm</button></div>
  </div>
  <!-- Khung chi tiết học viên (bên phải) -->
  <form class="card glass mr-panel hidden" id="mrFormDetail" autocomplete="off">
    <div class="mr-dtop">
      <div class="mr-dt1">
        <button class="btn btn-ghost btn-sm" type="button" id="mrDPrev" title="Học viên trước trong danh sách đang lọc">◀</button>
        <button class="btn btn-ghost btn-sm" type="button" id="mrDNext" title="Học viên kế tiếp trong danh sách đang lọc">▶</button>
        <h3 id="mrDTitle"></h3>
        <button class="btn btn-ghost btn-sm mr-hist" type="button" id="mrDUndo" title="Hoàn tác: quay lại bước sửa trước (Ctrl + Z)" disabled>↶<span> Hoàn tác</span></button>
        <button class="btn btn-ghost btn-sm mr-hist" type="button" id="mrDRedo" title="Làm lại bước vừa hoàn tác (Ctrl + Y)" disabled>↷<span> Làm lại</span></button>
        <span class="pos" id="mrDPos"></span>
        <button class="btn btn-ghost btn-sm" type="button" id="mrDX" title="Đóng (Esc)">✖</button>
      </div>
      <div class="mr-dnav" id="mrDNav"></div>
      <div class="mr-row">
        <button class="btn btn-ghost btn-sm" type="button" id="mrDBillToggle">🧾 Hiện bill</button>
        <button class="btn btn-ghost btn-sm" type="button" id="mrDCode">🔑 Cấp mã kích hoạt</button>
        <button class="btn btn-ghost btn-sm" type="button" id="mrDImg">🖼 Sao chép ảnh</button>
        <button class="btn btn-ghost btn-sm" type="button" id="mrDCopy">📋 Sao chép chữ</button>
        <button class="btn btn-ghost btn-sm hidden" type="button" id="mrDHoan" title="Thêm bạn này vào Danh sách tiền hoàn. Không đổi hồ sơ, việc hủy môn vẫn bấm riêng">💸 Đưa vào danh sách hoàn</button>
      </div>
    </div>
    <div class="mr-dwrap" id="mrDBody">
      <div>
        <div class="mr-flaglist" id="mrDFlags"></div>

        <div class="mr-sec" data-sec="info">Thông tin học viên</div>
        <div class="mr-grid" id="mrDInfo"></div>
        <div class="mr-checks">
          <label title="Người đã thi trước đây (trượt) nay đăng ký thi lại: không tính là đăng ký trùng"><input type="checkbox" id="mrDRetake"> 🔁 Đăng ký thi lại (không tính trùng)</label>
          <label title="Bỏ qua hàng này: không hiện, không tính trùng, không chiếm chỗ ca thi"><input type="checkbox" id="mrDHidden"> 🙈 Ẩn hàng này</label>
          <label id="mrDCodeL" title="Tự nhận ra khi mã được cấp kèm đúng SĐT hoặc email của học viên. Cấp bằng cách khác thì tích tay."><input type="checkbox" id="mrDCodeOk"> 🔑 Đã cấp mã kích hoạt</label>
        </div>
        <div class="mr-nobill hidden" id="mrDNoBill"></div>

        <div class="mr-sec" data-sec="ca">Đăng ký & xếp lịch</div>
        <div class="mr-row" style="margin-bottom:6px">
          <label class="mr-note">Ngôn ngữ</label>
          <select class="input" id="mrDLang" style="width:auto"><option value="TV">TV · Tiếng Việt</option><option value="TA">TA · Tiếng Anh</option></select>
          <span class="mr-note" id="mrDLichDK"></span>
        </div>
        <div class="table-wrap"><table class="mr-subs">
          <thead><tr id="mrDSubsHead"></tr></thead>
          <tbody id="mrDSubs"></tbody>
        </table></div>
        <div class="mr-row" style="margin-top:6px">
          <button class="btn btn-primary btn-sm" id="mrDSuggest" type="button">🪄 Gợi ý ca</button>
          <button class="btn btn-ghost btn-sm" id="mrDAddSub" type="button">＋ Thêm môn</button>
          <span style="flex:1"></span>
          <button class="btn btn-ghost btn-sm" id="mrDMove" type="button" title="Đặt Dời lịch cho mọi môn và bỏ hết ca đã xếp">↻ Dời lịch tất cả</button>
          <button class="btn btn-danger btn-sm" id="mrDCancel" type="button" title="Đặt Hủy thi cho mọi môn và bỏ hết ca đã xếp">❌ Hủy thi tất cả</button>
        </div>
        <div class="mr-note" id="mrDSugMsg" style="margin-top:4px"></div>

        <div class="mr-sec" data-sec="fee">Lệ phí & ghi chú</div>
        <div class="mr-fee">
          <div class="field"><label for="mrDAmt">Số tiền đã chuyển (đ)</label><input class="input" id="mrDAmt" placeholder="vd 960000 hoặc 960k"></div>
          <div class="field"><label>Phải đóng / cọc</label><div id="mrDNeed" class="mr-note"></div></div>
          <div class="field"><label for="mrDFee">Trạng thái lệ phí</label><select class="input" id="mrDFee"></select></div>
          <div class="field full"><label for="mrDNote">Ghi chú</label><textarea class="input" id="mrDNote" style="min-height:52px"></textarea></div>
        </div>
      </div>

      <div class="mr-bill" id="mrDBill"></div>
    </div>

    <div class="modal-actions mr-foot" style="justify-content:space-between;flex-wrap:wrap">
      <button class="btn btn-ghost" type="button" id="mrDReset" title="Bỏ mọi chỉnh sửa, lấy lại đúng như học viên điền trên form">↺ Lấy lại theo form</button>
      <div class="mr-row">
        <button class="btn btn-ghost" type="button" id="mrDClose">Đóng</button>
        <button class="btn btn-ghost" type="submit" id="mrDSave">💾 Lưu</button>
        <button class="btn btn-primary" type="button" id="mrDSaveNext" title="Lưu rồi mở luôn học viên kế tiếp trong danh sách đang lọc">💾 Lưu & bạn kế tiếp ▶</button>
      </div>
    </div>
  </form>

  <!-- Bên phải khi chưa mở học viên: bản đồ nhiệt ca thi (ẩn / hiện được) -->
  <div class="mr-side" id="mrPOverWrap">
    <button class="mr-ico hidden" id="mrSideOn" type="button" title="Hiện khung Sức chứa ca thi">📊</button>
    <div class="card glass" id="mrPOver"></div>
    <!-- Việc cần xử lý: 6 bước, bấm 1 bước để lọc, bấm lại để bỏ lọc. Thu gọn thì còn biểu tượng ⏳ kèm số việc -->
    <button class="mr-ico hidden" id="mrTodoOn" type="button" title="Mở khung Việc cần xử lý">⏳<em id="mrTodoN"></em></button>
    <div class="card glass mr-todo" id="mrTodo"></div>
  </div>
  </div>

  <!-- Lịch & ca -->
  <div class="card glass hidden" id="mrPSlots">
    <div class="mr-row" style="justify-content:space-between"><div class="card-title">📊 Lịch & ca thi</div><button class="mr-free" type="button" data-free>Xem slot còn trống</button></div>
    <details class="mr-help" style="margin-bottom:8px"><summary>ⓘ Cách đọc bảng</summary>Mỗi ô: số môn đã xếp / sức chứa (bật nút bên phải để xem số slot còn trống). Bấm ô để xem danh sách. Ô viền nét đứt = ca đóng. Nút <b>↩ Trả slot</b>: trả lại slot chưa dùng, hạn trước ngày thi 2 tuần.</details>
    <div class="table-wrap"><table class="mr-cap"><thead id="mrCapHead"></thead><tbody id="mrCapBody"></tbody></table></div>
  </div>

  <!-- Sửa ngày thi & sức chứa (cùng tab Lịch & ca thi) -->
  <div class="card glass hidden" id="mrPLich">
    <div class="mr-fold" id="mrLichFold"><div class="card-title">✏️ Sửa ngày thi & sức chứa ca</div><span class="mr-chip y hidden" id="mrLichDirty">Chưa lưu</span><span style="flex:1"></span><span class="mr-link" id="mrLichTg">Mở ▼</span></div>
    <div id="mrLichIn" class="hidden" style="margin-top:10px">
    <div class="card-sub">Sức chứa: để <b>trống</b> = không giới hạn · <b>0</b> = đóng ca. Ngày ghi dạng dd/mm/yyyy.</div>
    <div class="mr-note" id="mrLichNote" style="margin-bottom:8px"></div>
    <div class="table-wrap"><table class="mr-lich"><thead id="mrLichHead"></thead><tbody id="mrLichBody"></tbody></table></div>
    <div class="mr-row" style="margin-top:10px">
      <button class="btn btn-ghost btn-sm" id="mrLichAdd" type="button">＋ Thêm ngày</button>
      <button class="btn btn-ghost btn-sm" id="mrLichSeed" type="button">⤓ Nạp ngày từ Hạng Mục cũ của file</button>
      <button class="btn btn-primary btn-sm" id="mrLichSave" type="button">💾 Lưu lịch</button>
      <button class="btn btn-ghost btn-sm hidden" id="mrLichUndo" type="button">↺ Bỏ thay đổi</button>
    </div>
    </div>
  </div>

  <!-- Danh sách thi chính thức -->
  <div class="card glass hidden" id="mrPOff">
    <div class="mr-row" style="justify-content:space-between">
      <div><div class="mr-row"><div class="card-title" style="margin:0">📋 Danh sách thi chính thức</div>
          <span class="mr-seg hidden" id="mrOffSeg"><button class="mr-segb active" type="button" data-offv="">Danh sách</button><button class="mr-segb" type="button" data-offv="xuat">📤 Xuất danh sách</button></span></div>
        <details class="mr-help"><summary>ⓘ Hướng dẫn</summary>Lưu ở thẻ <b>Danh sách chính thức</b> trong file. File APD ghi theo mẫu cột riêng (Môn thứ 1, 2, 3, Phiên bản thi, Tình trạng thi); các cột tìm theo tiêu đề ở hàng 1 nên đừng đổi tên cột. Chỉ học viên <b>đủ lệ phí</b> được đưa vào: lọc "Xếp ngày …" ở tab 👥 Học viên → nút <b>📋 Đưa vào DS chính thức</b>. Chữ đỏ / tím = lỗi thông tin như bảng học viên.<br><b>📤 Xuất danh sách</b> (file Toàn quốc): bản để gửi đi, lấy từ danh sách chính thức; trong file cũng có thẻ <b>Xuất danh sách</b> giống hệt. Kiểu <b>New</b>: mỗi môn 1 dòng, xếp theo họ tên. Kiểu <b>Cũ</b>: chia nhóm theo ca. Nút 📋 Sao chép không lấy hàng tiêu đề.<br>Sửa <b>Nơi công tác</b> ở đây thì hồ sơ học viên đổi theo; sửa thông tin cá nhân trong hồ sơ thì danh sách chính thức cũng đổi theo.</details></div>
      <div class="mr-row" id="mrOffActs">
        <select class="input" id="mrOffDate" style="width:auto"></select>
        <button class="btn btn-danger hidden" id="mrOffOut" type="button">⛔ Đẩy ra khỏi DS</button>
        <button class="btn btn-primary" id="mrOffSave" type="button">💾 Lưu</button>
      </div>
    </div>
    <!-- 📤 Đưa vào file chốt năm (bản 2.4): chỉ HN, HCM, ĐN, HP; file APD thì ẩn -->
    <div class="mr-row hidden" id="mrOffYearBar" style="margin-top:10px">
      <button class="btn btn-primary btn-sm" id="mrOffYear" type="button" title="Chép danh sách chính thức của mọi khu vực trong file này sang file chốt, mỗi tháng thi 1 thẻ">📤 Đưa vào file chốt năm</button>
      <span id="mrOffYearLinks"></span>
      <span class="mr-note" id="mrOffYearMsg"><span class="giai-thich">Chép cả 4 khu vực (HN, HCM, ĐN, HP) sang file chốt, mỗi tháng thi 1 thẻ. Bấm lại nhiều lần không bị trùng.</span></span>
    </div>
    <div id="mrOffTodo"></div>
    <div id="mrOffBody" style="margin-top:10px"></div>
    <!-- 📤 Xuất danh sách (bản 4.5) -->
    <div class="hidden" id="mrXuat">
      <div class="xu-bar">
        <select class="input" id="mrXuKv" title="Khu vực thi"></select>
        <select class="input" id="mrXuNgay" title="Ngày thi"></select>
        <select class="input" id="mrXuPl" title="Phân loại"><option value="">Tất cả phân loại</option><option>Thi lần đầu</option><option>Thi lại</option></select>
        <span class="mr-seg" id="mrXuKieu"><button class="mr-segb" type="button" data-xk="New">Kiểu New</button><button class="mr-segb" type="button" data-xk="Cũ">Kiểu Cũ</button></span>
        <span class="mr-chip" id="mrXuN"></span>
        <button class="btn btn-primary btn-sm" id="mrXuCopy" type="button" title="Sao chép danh sách, không gồm hàng tiêu đề, để dán vào Google Sheet hoặc Excel">📋 Sao chép</button>
        <a class="btn btn-ghost btn-sm" id="mrXuLink" target="_blank" rel="noopener">🔗 Mở thẻ Xuất danh sách</a>
        <span class="mr-note" id="mrXuMsg"></span>
      </div>
      <div id="mrXuBody"></div>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: THÊM FILE ===== -->
<div class="modal-backdrop hidden" id="mrMAdd">
  <div class="modal glass" style="max-width:520px">
    <h3>＋ Thêm file đăng ký</h3>
    <div class="field"><label for="mrUrl">Link Google Sheet</label><input class="input" id="mrUrl" placeholder="https://docs.google.com/spreadsheets/d/..."></div>
    <div class="mr-grid2">
      <div class="field"><label for="mrName">Tên gợi nhớ</label><input class="input" id="mrName" placeholder="Không bắt buộc"></div>
      <div class="field"><label for="mrProf">Bên</label><select class="input" id="mrProf"></select></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-mr-close>Hủy</button>
      <button class="btn btn-primary" id="mrAdd" type="button">✔ Duyệt</button>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: TIN LỊCH THI ===== -->
<div class="modal-backdrop hidden" id="mrMNews">
  <div class="modal glass">
    <h3 id="mrNwTitle" style="margin-bottom:12px">📢 Tin lịch thi</h3>
    <div id="mrNwBody"></div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" data-mr-close>Đóng</button></div>
  </div>
</div>

<!-- ===== CỬA SỔ: DỜI HỌC VIÊN SANG NGÀY THI ĐANG MỞ ===== -->
<div class="modal-backdrop hidden" id="mrMDoi">
  <div class="modal glass mr-wide">
    <h3 id="mrDNTitle"></h3>
    <div class="dn-top">
      <label><b>Dời sang</b> <select class="input" id="mrDNTo"></select></label>
      <label class="mr-note" id="mrDNKeepL"><input type="checkbox" id="mrDNKeep"> Ưu tiên giữ nguyên ca</label>
      <label class="mr-note" id="mrDNAnyL"><input type="checkbox" id="mrDNAny"> Hết chỗ thì được đổi sáng / chiều</label>
    </div>
    <div id="mrDNWarn"></div>
    <div class="table-wrap" style="max-height:46vh;overflow:auto">
      <table><thead><tr><th style="width:36px"><input type="checkbox" id="mrDNAll" title="Chọn cả ngày" aria-label="Chọn cả ngày"></th><th>Học viên</th><th>Đang xếp</th><th>Sau khi dời</th></tr></thead><tbody id="mrDNBody"></tbody></table>
    </div>
    <div class="mr-note" id="mrDNSum" style="margin-top:8px"></div>
    <div class="mr-note"><label id="mrDNOffL"><input type="checkbox" id="mrDNOff"> <span id="mrDNOffT"></span></label></div>
    <div class="mr-note"><label id="mrDNCloseL"><input type="checkbox" id="mrDNClose"> Đóng ngày cũ sau khi dời (không nhận thêm ai)</label></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-mr-close>Hủy</button>
      <button class="btn btn-ghost hidden" type="button" id="mrDNFit">Bỏ tích bạn hết chỗ</button>
      <button class="btn btn-primary" type="button" id="mrDNApply">↪ Dời</button>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: HỦY CẢ NGÀY / DỜI SANG NGÀY THI MỚI ===== -->
<div class="modal-backdrop hidden" id="mrMMove">
  <div class="modal glass mr-wide">
    <h3 id="mrMVTitle"></h3>
    <div class="mr-note" id="mrMVInfo" style="margin-bottom:8px"></div>
    <div class="mr-row" style="margin-bottom:8px">
      <span id="mrMVTarget"></span>
      <label class="mr-note" id="mrMVKeepL" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" id="mrMVKeep" checked> Giữ nguyên ca (ca đã đầy thì chuyển sang ca còn chỗ cùng buổi)</label>
      <label class="mr-note" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" id="mrMVClose" checked> Đóng ngày cũ (mọi ca = 0)</label>
    </div>
    <div class="table-wrap" style="max-height:50vh;overflow:auto">
      <table><thead><tr><th>#</th><th>Học viên</th><th>Môn</th><th>Ca cũ</th><th>Sau khi đổi</th></tr></thead><tbody id="mrMVBody"></tbody></table>
    </div>
    <div class="mr-note" id="mrMVSum" style="margin-top:8px"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-mr-close>Hủy</button>
      <button class="btn btn-primary" type="button" id="mrMVApply">✔ Áp dụng</button>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: TRẢ SLOT THI ===== -->
<div class="modal-backdrop hidden" id="mrMCfg">
  <div class="modal glass mr-wide">
    <h3 id="mrCfgTitle">⚙️ Cài đặt file</h3>
    <div class="mr-note" style="margin-bottom:10px"><b>1.</b> Chọn bên: <b>Trường APD</b> hoặc <b>Toàn quốc</b> (Hà Nội, Hồ Chí Minh, Đà Nẵng, Hải Phòng). <b>2.</b> Chọn kiểu xếp. Bên Toàn quốc: web tự tìm các khu vực trong thẻ <b>Mos đky</b> (theo địa điểm ghi trên form) và đề xuất kiểu xếp cho từng khu vực — kiểm tra lại rồi bấm Lưu.</div>
    <div class="mr-row" style="margin-bottom:10px;gap:14px;flex-wrap:wrap">
      <span><b>1. Bên:</b> <select class="input" id="mrCfgProf" style="width:auto;flex:none"></select></span>
      <span id="mrCfgAllBox"><b>Kiểu xếp cho tất cả:</b> <select class="input" id="mrCfgAll" style="width:auto;flex:none"></select></span>
    </div>
    <div class="table-wrap"><table class="rt-tbl">
      <thead id="mrCfgHead"></thead>
      <tbody id="mrCfgBody"></tbody>
    </table></div>
    <div class="mr-note" style="margin-top:8px">🕐 Theo ca: 6 ca có giờ, báo giờ cho học viên · 🌓 Theo buổi: Sáng / Chiều · 📅 Theo ngày. Buổi và ngày vẫn có giới hạn slot nhưng <b>không báo giờ</b> (giờ thi thông báo sau trên nhóm Zalo thi). Đổi kiểu xếp thì nhập lại slot ở tab 🗓 Ngày thi.</div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-mr-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="mrCfgSave">✔ Lưu</button>
    </div>
  </div>
</div>

<div class="modal-backdrop hidden" id="mrMRet">
  <div class="modal glass mr-wide">
    <h3 id="mrRTitle">↩ Trả slot thi</h3>
    <div class="mr-note" id="mrRInfo" style="margin-bottom:8px"></div>
    <div class="table-wrap"><table class="rt-tbl">
      <thead><tr><th>Ca</th><th>Giờ</th><th>Sức chứa</th><th>Đã xếp</th><th>Còn trống</th><th>Trả lại</th><th>Sau khi trả</th></tr></thead>
      <tbody id="mrRBody"></tbody>
    </table></div>
    <div class="mr-note" id="mrRSum" style="margin-top:8px"></div>
    <div class="modal-actions" style="justify-content:space-between;flex-wrap:wrap">
      <button class="btn btn-ghost" type="button" id="mrRFill">⤓ Điền hết số còn trống</button>
      <div class="mr-row">
        <button class="btn btn-ghost" type="button" data-mr-close>Đóng</button>
        <button class="btn btn-ghost hidden" type="button" id="mrRImg">🖼 Sao chép ảnh</button>
        <button class="btn btn-primary" type="button" id="mrRSave">✔ Duyệt trả slot</button>
      </div>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: CÀI ĐẶT CHUNG (bản 4.2) ===== -->
<div class="modal-backdrop hidden" id="mrMSet">
  <div class="modal glass mr-set">
    <div class="mr-set-top"><div><h3>⚙️ Cài đặt chung</h3><div class="mr-note">Làm lần lượt 5 bước, xong bấm Lưu 1 lần. Áp dụng cho mọi file đăng ký thi MOS</div></div><span class="sp"></span>
      <button class="mr-set-x" type="button" data-mr-close title="Đóng">✕</button></div>
    <div class="mr-set-w"><nav class="mr-set-nav" id="mrSetNav"></nav><div class="mr-set-c" id="mrSetBody"><div class="mr-note">Đang tải...</div></div></div>
    <div class="mr-set-f"><span class="mr-note" id="mrSetNote"></span><span class="sp"></span>
      <button class="btn btn-ghost hidden" type="button" id="mrSetPrev">← Quay lại</button>
      <button class="btn btn-ghost hidden" type="button" id="mrSetNext">Tiếp →</button>
      <button class="btn btn-primary" type="button" id="mrSetSave">✔ Lưu cài đặt</button></div>
  </div>
</div>

<!-- ===== CỬA SỔ: CẤP MÃ KÍCH HOẠT ===== -->
<div class="modal-backdrop hidden" id="mrMCode">
  <div class="modal glass mr-wide">
    <h3 id="mrCTitle">🔑 Cấp mã kích hoạt</h3>
    <div id="mrCPrev"></div>
    <div id="mrCPick"><div class="mr-note">Đang tải kho mã...</div></div>
    <div class="field" style="margin-top:8px"><label for="mrCTo">Cấp cho (ghi vào ghi chú ô mã)</label><input class="input" id="mrCTo"></div>
    <div class="mr-row" style="margin-top:8px"><button class="btn btn-primary" type="button" id="mrCIssue">🔑 Cấp mã</button>
      <span class="mr-note">Mỗi môn được tick lấy 1 mã chưa cấp trên cùng, giống mục 🔑 Mã kích hoạt.</span></div>
    <div id="mrCResult" style="margin-top:12px"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" id="mrCCopy">📋 Sao chép tất cả (chữ)</button>
      <button class="btn btn-ghost" type="button" id="mrCImg">🖼 Sao chép ảnh tin nhắn mẫu</button>
      <button class="btn btn-ghost" type="button" data-mr-close>Đóng</button>
    </div>
  </div>
</div>

<!-- Nơi dựng ảnh để chụp (nằm ngoài màn hình) -->
<div id="mrCardHost"></div>

<!-- ===== CỬA SỔ: GỢI Ý XẾP CA ===== -->
<div class="modal-backdrop hidden" id="mrMSug">
  <div class="modal glass mr-wide">
    <h3>🪄 Gợi ý xếp ca</h3>
    <div class="tr-seg" id="mrSugDays"></div>
    <div class="mr-note" id="mrSugInfo" style="margin-bottom:8px"></div>
    <div class="table-wrap" style="max-height:55vh;overflow:auto">
      <table><thead><tr><th style="width:28px"><input type="checkbox" id="mrSugAll" checked></th><th>Học viên</th><th>Lịch đăng ký</th><th>Đổi riêng bạn này</th><th>Gợi ý</th></tr></thead>
      <tbody id="mrSugBody"></tbody></table>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-mr-close>Hủy</button>
      <button class="btn btn-primary" type="button" id="mrSugApply">✔ Áp dụng</button>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: 🏫 TÊN TRƯỜNG ===== -->
<div class="modal-backdrop hidden" id="mrMTr">
  <div class="modal glass mr-wide">
    <h3>🏫 Sửa tên trường</h3>
    <div id="mrTrFix">
      <div class="tr-seg" id="mrTrScope"></div>
      <div class="tr-seg" id="mrTrView"><b>Xem:</b><button type="button" data-trv="each">Từng học viên</button><button type="button" data-trv="name">Gộp tên giống nhau</button></div>
      <div class="mr-note" id="mrTrInfo" style="margin-bottom:8px"></div>
      <div class="table-wrap" style="max-height:52vh;overflow:auto">
        <table><thead><tr><th style="width:28px"><input type="checkbox" id="mrTrAll" title="Chọn / bỏ chọn tất cả dòng có tên mới"></th><th style="width:38%">Đang ghi</th><th>Sửa thành</th><th style="width:96px"></th></tr></thead>
        <tbody id="mrTrBody"></tbody></table>
      </div>
      <div class="tr-seg" style="margin:10px 0 0"><label title="Tên mới được ghi vào thẻ Hạng Mục, cột S-T, để lần sau có gợi ý"><input type="checkbox" id="mrTrNew" checked> Tên chưa có trong danh sách thì lưu luôn vào danh sách trường</label></div>
      <div class="modal-actions" style="flex-wrap:wrap">
        <button class="btn btn-ghost" type="button" id="mrTrOpen" style="margin-right:auto">⚙️ Danh sách trường</button>
        <button class="btn btn-ghost" type="button" data-mr-close>Đóng</button>
        <button class="btn btn-primary" type="button" id="mrTrApply">✔ Sửa</button>
      </div>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: DANH SÁCH 1 CA ===== -->
<div class="modal-backdrop hidden" id="mrMSlot">
  <div class="modal glass mr-wide">
    <h3 id="mrSlotTitle"></h3>
    <div class="table-wrap" style="max-height:60vh;overflow:auto">
      <table><thead><tr><th>#</th><th>Học viên</th><th>Môn</th><th>NN</th><th>SĐT</th><th>Lệ phí</th></tr></thead><tbody id="mrSlotBody"></tbody></table>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" data-mr-close>Đóng</button></div>
  </div>
</div>
`,

    unmount: function () { document.body.classList.remove('mr-pro'); ['--mr-tbh', '--mr-pt', '--mr-ph', '--mr-bh', '--mr-th'].forEach(function (k) { document.body.style.removeProperty(k); }); },

    mount: function (ctx) {
      const esc = ctx.esc, toast = ctx.toast;
      // (3.3) Mỗi tab tìm phần tử trong khung của chính nó -> mở được nhiều tab Đăng ký thi cùng lúc
      const $ = ctx.$ || function (id) { return document.getElementById(id); };
      const ROOT = ctx.root || document;
      const PUB = !!ctx.expose;   // đang chạy ở trang tra cứu công khai
      const multiTab = !!(ctx.instKey && ctx.instKey.indexOf('~') > 0);
      const S = multiTab ? (CACHE.inst[ctx.instKey] = CACHE.inst[ctx.instKey] || { fileId: '', side: 'HN', tab: 'students' }) : CACHE.state;
      if (!S.fileId && ctx.memo && ctx.memo('file')) S.fileId = ctx.memo('file');   // tab nhớ file đang mở (kể cả khi F5)
      let D = null;               // dữ liệu file đang mở
      let SHOWN = PAGE_SIZE;
      let SEL = {};               // học viên đang chọn (theo khóa)
      let EDIT = null;            // học viên đang mở chi tiết
      let SUG = [];               // danh sách gợi ý
      let GROUP = '';             // đang lọc nhóm trùng của học viên này
      let ROWS = null, BYKEY = null, IDX = null;

      /* Giao diện 3.0: nền sáng gọn + đưa nút lên thanh tiêu đề (không áp dụng ở trang tra cứu) */
      if (!ctx.expose) {
        document.body.classList.add('mr-pro');
        const va = ctx.actsEl || document.getElementById('viewActions'), ta = $('mrTopActs');
        if (va && ta) va.appendChild(ta);
      }

      /* ================= TIỆN ÍCH ================= */
      function busy(btn, on, text) {
        if (on) { btn.dataset.old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>' + (text ? ' ' + text : ''); }
        else { btn.disabled = false; if (btn.dataset.old) btn.innerHTML = btn.dataset.old; }
      }
      function money(n) { return (Number(n) || 0).toLocaleString('vi-VN') + 'đ'; }
      function moneyFull(n) { return (Number(n) || 0).toLocaleString('vi-VN') + ' đồng'; }
      function pad2(x) { x = String(x || '').trim(); return x.length === 1 ? '0' + x : x; }
      function dkey(d) { const m = String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + pad2(m[2]) + pad2(m[1]) : '99999999'; }
      function shortDate(d) { const m = String(d).match(/(\d{1,2})\/(\d{1,2})/); return m ? pad2(m[1]) + '/' + pad2(m[2]) : d; }
      function weekday(d) { const m = String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? WEEKDAY[new Date(+m[3], +m[2] - 1, +m[1]).getDay()] : ''; }
      function today() { const t = new Date(); return pad2(t.getDate()) + '/' + pad2(t.getMonth() + 1); }
      function clone(o) { return JSON.parse(JSON.stringify(o)); }
      function cmp(a, b) { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] - b[i]; } return 0; }
      function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
      function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* bỏ qua */ } }
      function parseMoney(t) {
        let s = String(t || '').trim().toLowerCase();
        if (!s) return '';
        let mul = 1;
        if (/k$/.test(s)) { mul = 1000; s = s.slice(0, -1); }
        else if (/(tr|m)$/.test(s)) { mul = 1000000; s = s.replace(/(tr|m)$/, ''); }
        const n = parseFloat(s.replace(/[.\s,đ]/g, '')) || 0;
        let v = n * mul;
        if (mul === 1 && v > 0 && v < 10000) v *= 1000;   // gõ 960 hiểu là 960.000đ
        return Math.round(v);
      }
      async function copyText(t) {
        try { await navigator.clipboard.writeText(t); }
        catch (e) {
          const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); ta.remove();
        }
      }
      function openModal(id) { $(id).classList.remove('hidden'); }
      function closeModals() { ROOT.querySelectorAll('#view .modal-backdrop').forEach(function (m) { m.classList.add('hidden'); }); }
      // Đóng bằng nút Hủy, Esc hoặc bấm ra ngoài: Cài đặt chung còn thay đổi chưa lưu thì hỏi lại
      async function askClose() {
        if (!$('mrMSet').classList.contains('hidden') && setDirty() && !await HOI.hoi('Bỏ các thay đổi chưa lưu trong Cài đặt chung?')) return;
        closeModals();
      }
      ROOT.querySelectorAll('[data-mr-close]').forEach(function (b) { b.addEventListener('click', askClose); });
      ROOT.querySelectorAll('#view .modal-backdrop').forEach(function (m) {
        m.addEventListener('mousedown', function (e) { if (e.target === m) askClose(); });
      });
      ctx.on(document, 'keydown', function (e) {
        if (e.key !== 'Escape') return;
        const anyModal = Array.prototype.some.call(ROOT.querySelectorAll('#view .modal-backdrop'), function (m) { return !m.classList.contains('hidden'); });
        if (document.querySelector('.hoi-nen')) return;
        if (anyModal) askClose(); else if (EDIT) closePanel();
      });

      /* ================= GIẢI MÃ DỮ LIỆU FORM ================= */
      function isMos(code) { return !!MOS6[code] || KIND[code] === 'mos'; }   // môn tính theo gói MOS 1/2/3 môn
      function normMon(t) {
        const u = String(t || '').toUpperCase().replace(/\s+/g, '');
        if (!u) return '';
        // Môn ngoài MOS (theo Hạng Mục): khớp ký hiệu hoặc tên (bỏ dấu cách)
        const extra = Object.keys(SUBJ).find(function (k) {
          if (MOS6[k]) return false;
          const kk = k.toUpperCase().replace(/\s+/g, ''), nn = String(SUBJ[k] || '').toUpperCase().replace(/\s+/g, '').replace(/\(.*\)/, '');
          const full = String(SUBJ[k] || '').toUpperCase().replace(/[\s()]+/g, '');
          const inner = ((String(SUBJ[k] || '').match(/\(([^)]*)\)/) || [])[1] || '').toUpperCase().replace(/\s+/g, '');
          return u.indexOf(kk) >= 0 || (nn && u.indexOf(nn) >= 0) || (full && u.indexOf(full) >= 0) || (inner.length > 3 && u.indexOf(inner) >= 0);
        });
        if (extra) return extra;
        const ver = /365/.test(u) ? '365' : (/2019|19$/.test(u) ? '19' : '');
        const app = /WORD|^W\d/.test(u) ? 'W' : /EXCEL|^E\d/.test(u) ? 'E' : /PP|POWER/.test(u) ? 'PP' : '';
        return (app && ver) ? app + ver : String(t).trim();
      }
      function appOf(code) { return !MOS6[code] ? code : (/^PP/.test(code) ? 'PP' : code.charAt(0)); }
      function parseSubs(monText, ttText) {
        const tts = {}, sts = {};
        String(ttText || '').split(',').forEach(function (x) {
          const t = x.trim().toLowerCase();
          if (!t) return;
          const tt = /thi lại/.test(t) ? 'TL' : (/lần đầu/.test(t) ? 'L1' : '');
          const nm = normMon(t), ex = (SUBJ[nm] && !MOS6[nm]) ? nm : '';   // môn ngoài MOS (vd GEN AI)
          const app = ex ? ex : /word/.test(t) ? 'W' : /excel/.test(t) ? 'E' : /(ppt|power|pp)/.test(t) ? 'PP' : '';
          if (app && tt) tts[app] = tt;
          if (app && /dời|hủy|huỷ/.test(t)) sts[app] = /dời/.test(t) ? MOVE : CANCEL;      // form ghi dời lịch / hủy thi
        });
        return String(monText || '').split(',').map(function (x) { return normMon(x); }).filter(Boolean).map(function (mon) {
          const tt = SUBJ[mon] ? (tts[appOf(mon)] || '') : '';
          return { mon: mon, tt: tt, date: '', ca: '', ttThi: (SUBJ[mon] && sts[appOf(mon)]) || (tt ? TT[tt] : '') };
        });
      }
      function baseRec(s) {
        return {
          key: s.key, side: s.key.split('|')[0], name: s.name, gender: s.gender,
          dob: (s.d || s.m || s.y) ? pad2(s.d) + '/' + pad2(s.m) + '/' + s.y : '',
          cccd: s.cccd, email: s.email, phone: s.phone, work: s.work, zalo: s.zalo,
          lang: String(s.lang || '').toUpperCase().trim(),
          subs: parseSubs(s.monText, s.ttText), bill: '', feeStatus: '', note: '',
          hidden: false, retake: false, movedFrom: '', zaloOk: false, codeOk: false, lich: ''
        };
      }
      function recOf(s) {
        const sv = D.saved[s.key];
        if (!sv) return baseRec(s);
        const r = clone(sv);
        r.hidden = !!r.hidden; r.retake = !!r.retake; r.movedFrom = r.movedFrom || ''; r.zaloOk = !!r.zaloOk; r.codeOk = !!r.codeOk; r.lich = r.lich || '';
        return r;
      }
      // Lịch đăng ký đang dùng: bản đã đổi trên web, chưa đổi thì lấy trên form
      function dkOf(s, rec) { return (rec && rec.lich) || s.lichDK; }
      const INFO_FIELDS = [
        ['gender', 'Giới tính'], ['name', 'Họ tên'], ['dob', 'Ngày sinh'], ['cccd', 'CCCD'],
        ['email', 'Email'], ['phone', 'SĐT'], ['work', 'Nơi công tác'], ['zalo', 'Tên zalo']
      ];
      function editedFields(s, rec) {
        const b = baseRec(s);
        return INFO_FIELDS.map(function (f) { return f[0]; }).concat(['lang', 'lich']).filter(function (k) { return String(rec[k] || '') !== String(b[k] || ''); });
      }
      function activeSubs(rec) { return rec.subs.filter(function (x) { return SUBJ[x.mon] && x.ttThi !== CANCEL; }); }
      function allCancel(rec) { return rec.subs.length > 0 && rec.subs.every(function (x) { return x.ttThi === CANCEL; }); }
      function anyMove(rec) { return rec.subs.some(function (x) { return x.ttThi === MOVE; }); }

      /* ================= LỆ PHÍ ================= */
      function fees() { return (D && D.cat && D.cat.fees) || DEFAULT_FEES; }
      function feeNeed(subs) {
        const F = fees();
        const act = subs.filter(function (x) { return x.ttThi !== CANCEL && SUBJ[x.mon]; });
        const mos = act.filter(function (x) { return isMos(x.mon); });
        const n1 = act.filter(function (x) { return x.tt !== 'TL'; }).length;
        const n2 = act.length - n1;
        const m1 = mos.filter(function (x) { return x.tt !== 'TL'; }).length, m2 = mos.length - m1;
        const maxN = Math.max.apply(null, Object.keys(F.l1Total || {}).map(Number).filter(Boolean).concat([1]));
        let total = (m1 ? (F.l1Total[Math.min(m1, maxN)] || 0) : 0) + m2 * (F.tlTotal[1] || 870000);
        // Môn tính phí riêng (vd GEN AI)
        act.forEach(function (x) {
          if (isMos(x.mon)) return;
          const e = (F.extra || {})[String(x.mon).toUpperCase()] || {};
          total += (x.tt === 'TL' ? (e.tl || e.l1) : e.l1) || 0;
        });
        const dep1 = F.deposit && F.deposit[1];          // bảng mã không có cọc (vd APD) -> 0
        const deposit = dep1 ? act.length * dep1 : 0;
        return { n: act.length, n1: n1, n2: n2, total: total, deposit: deposit, act: act };
      }
      function feeAuto(rec) {
        const need = feeNeed(rec.subs);
        const amt = Number(rec.bill) || 0;
        if (!need.n) return '';
        if (!amt) return 'Chưa có';
        if (amt >= need.total) return 'Đủ lệ phí';
        for (let k = need.n - 1; k >= 1; k--) {
          if (feeNeed(need.act.slice(0, k)).total <= amt) return 'Đủ ' + k + ' môn';
        }
        if (!need.deposit) return 'Chưa đủ lệ phí';
        if (amt >= need.deposit) return 'Đã cọc';
        return 'Chưa đủ cọc';
      }
      function feeStatus(rec) { rec = rec.full || rec; return rec.feeStatus || feeAuto(rec); }   // rec.full: hồ sơ đủ môn (phiếu tra cứu có thể chỉ hiện các môn chưa có phiếu chính thức)
      function feeClass(st) { return st === 'Đủ lệ phí' ? 'fee-ok' : (/^Đủ \d|Đã cọc/.test(st) ? 'fee-mid' : 'fee-bad'); }

      /* ================= LỊCH ================= */
      function modeOf(side) { return SMODE[side || S.side] || 'ca'; }
      function grouped(side) { return modeOf(side) !== 'ca'; }        // buổi / ngày: không báo giờ
      function unitsOf(side) { return UNITS[modeOf(side)]; }
      function isHourCa(ca) { return /^C\d$/.test(ca || ''); }
      function unitOrd(ca) { return isHourCa(ca) ? CAS.indexOf(ca) : (ca === 'CH' ? 3 : 0); }   // vị trí cột ca (C1..C6) trong danh sách chính thức
      // Chữ của 1 ca / buổi / ngày: dài (tin nhắn) hoặc ngắn (ô bảng)
      function unitLong(ca) { const T = catCaTime(); return isHourCa(ca) ? 'Ca ' + ca.slice(1) + (T[ca] ? ' · ' + T[ca] : '') : (UNIT_NAME[ca] || ''); }
      function unitHead(ca) { const T = catCaTime(); return isHourCa(ca) ? ca + (T[ca] ? '<div style="font-weight:500;text-transform:none;letter-spacing:0">' + esc(T[ca]) + '</div>' : '') : (ca === 'NG' ? 'Slot' : (ca === 'SA' ? 'Sáng' : 'Chiều')); }
      function catCaTime() {
        const t = {};
        ((D && D.cat && D.cat.cas) || []).forEach(function (x) {
          const m = String(x).match(/Ca\s*(\d)\s*:?\s*(.*)/i);
          if (m) t['C' + m[1]] = m[2].trim();
        });
        return t;
      }
      function lichOf(side) {
        const L = D.lich && D.lich[side];
        const list = L ? L : ((D.cat.dates && D.cat.dates[side]) || []).map(function (d) { return { date: d, caps: ['', '', '', '', '', ''], note: '' }; });
        return list.slice().sort(function (a, b) { return dkey(a.date) < dkey(b.date) ? -1 : 1; });
      }
      function capOf(side, date, ca) {
        const e = lichOf(side).find(function (x) { return x.date === date; });
        if (!e) return 0;
        const i = unitsOf(side).indexOf(ca);
        if (i < 0) return 0;
        const v = e.caps[i];
        return (v === '' || v == null) ? Infinity : (parseInt(v, 10) || 0);
      }
      // Ai đang chiếm ca nào (bỏ qua hàng ẩn và môn hủy thi)
      function usage(side, exceptKey) {
        const u = {};
        (ROWS[side] || []).forEach(function (r) {
          if (r.rec.hidden || r.s.key === exceptKey) return;
          r.rec.subs.forEach(function (x) {
            if (!x.date || !x.ca || x.ttThi === CANCEL) return;
            const k = x.date + '|' + x.ca;
            (u[k] = u[k] || []).push({ s: r.s, rec: r.rec, sub: x });
          });
        });
        return u;
      }
      function usedCount(side, exceptKey) {
        const c = {}; const u = usage(side, exceptKey);
        Object.keys(u).forEach(function (k) { c[k] = u[k].length; });
        return c;
      }

      /* ================= TRÙNG & KIỂM TRA ================= */
      const DUP_FIELDS = [
        ['cccd', 'CCCD', function (r) { return String(r.cccd || '').replace(/\D/g, '').replace(/^0+/, ''); }],
        ['phone', 'SĐT', function (r) { return String(r.phone || '').replace(/\D/g, '').replace(/^0+/, ''); }],
        ['email', 'Gmail', function (r) { return String(r.email || '').trim().toLowerCase(); }]
      ];
      const DUP_LABEL = { cccd: 'CCCD', phone: 'SĐT', email: 'Gmail' };
      // Trùng với ai, theo những gì. Người đánh dấu "thi lại" không tính trùng với người chưa đánh dấu.
      function dupFor(key, rec) {
        const out = {};
        if (rec.hidden) return out;
        DUP_FIELDS.forEach(function (f) {
          const v = f[2](rec);
          if (!v || v.length < 3) return;
          (IDX[f[0]][v] || []).forEach(function (k) {
            if (k === key) return;
            const o = BYKEY[k];
            if (!o || !!o.rec.retake !== !!rec.retake) return;
            (out[k] = out[k] || []).push(f[0]);
          });
        });
        return out;
      }
      function checks(s, rec, dups) {
        const f = [];
        const R = function (m, fld) { f.push({ lv: 'r', m: m, fld: fld }); };
        const Y = function (m) { f.push({ lv: 'y', m: m }); };
        if (!String(rec.name || '').trim()) R('Thiếu họ tên', 'name');
        const cc = String(rec.cccd || '').trim();
        if (!/^\d{12}$/.test(cc)) R('CCCD ' + (cc ? 'có ' + cc.replace(/\D/g, '').length + ' số' : 'trống') + ' (cần 12 số)', 'cccd');
        const ph = String(rec.phone || '').trim();
        if (!/^0\d{9}$/.test(ph)) R('SĐT ' + (ph ? '"' + ph + '" không phải 10 số bắt đầu bằng 0' : 'trống'), 'phone');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(rec.email || '').trim())) R('Gmail không đúng dạng', 'email');
        const dm = String(rec.dob || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (!dm) R('Ngày sinh thiếu hoặc sai dạng', 'dob');
        else {
          const dt = new Date(+dm[3], +dm[2] - 1, +dm[1]);
          if (dt.getDate() !== +dm[1] || dt.getMonth() !== +dm[2] - 1) R('Ngày sinh không có thật', 'dob');
          else if (+dm[3] >= BIRTH_YEAR_WARN) Y('Sinh năm ' + dm[3] + ' (có thể là học sinh THPT)');
        }
        if (rec.gender !== 'M' && rec.gender !== 'F') R('Giới tính "' + (rec.gender || 'trống') + '" không rõ', 'gender');
        if (!rec.subs.length) R('Chưa có môn thi', 'mon');
        rec.subs.forEach(function (x) { if (!SUBJ[x.mon]) R('Môn lạ: "' + x.mon + '"', 'mon'); else if (!x.tt) Y(x.mon + ' chưa rõ lần đầu hay thi lại'); });
        const vers = {};
        rec.subs.forEach(function (x) { if (MOS6[x.mon]) vers[/365/.test(x.mon) ? '365' : '19'] = 1; });
        if (Object.keys(vers).length > 1) Y('Lẫn phiên bản 2019 và 365');
        if (!LANG[rec.lang]) R('Ngôn ngữ "' + (rec.lang || 'trống') + '" không phải ' + Object.keys(LANG).join('/'), 'lang');
        if (!String(rec.zalo || '').trim()) Y('Chưa có tên zalo');
        if (!s.billLink) Y('Chưa có link bill');
        const need0 = feeNeed(rec.subs);
        if (Number(rec.bill) > need0.total && need0.n) Y('Chuyển dư ' + money(Number(rec.bill) - need0.total));
        if (s.formEmail && rec.email && s.formEmail.toLowerCase() !== String(rec.email).toLowerCase()) f.push({ lv: 'i', m: 'Email đăng nhập form khác: ' + s.formEmail });
        if (!allCancel(rec)) {
          const cands = parseLichDK(dkOf(s, rec));
          const side = s.key.split('|')[0];
          if (!cands.length) Y('Lịch đăng ký không có ngày cụ thể');
          else if (!cands.some(function (c) { return findDate(side, c); })) Y('Lịch đăng ký không khớp ngày thi nào đang có');
          if (cands.length > 1) Y('Chọn ' + cands.length + ' buổi');
        }
        Object.keys(dups || {}).forEach(function (k) {
          const o = BYKEY[k];
          f.push({ lv: 'p', flds: dups[k], m: 'Trùng ' + dups[k].map(function (x) { return DUP_LABEL[x]; }).join(' + ') + ' với #' + o.i + ' ' + (o.rec.name || '') + (o.side !== s.key.split('|')[0] ? ' (' + SIDES[o.side] + ')' : '') +
            (activeSubs(rec).some(function (x) { return x.tt === 'TL'; }) ? ' · nếu là thi lại hãy tick 🔁' : ''), k: k });
        });
        return f;
      }
      // Chỉ 2 loại lỗi: 🔴 sai định dạng / điền sai, 🟣 trùng. Các ghi chú khác chỉ là thông tin (ℹ️).
      function flagHtml(f) {
        const icon = { r: '🔴', p: '🟣', y: 'ℹ️', i: 'ℹ️' };
        const cls = { r: 'r', p: 'p', y: 'b', i: 'b' };
        const order = { r: 0, p: 1, y: 2, i: 3 };
        return f.slice().sort(function (a, b) { return order[a.lv] - order[b.lv]; })
          .map(function (x) { return '<span class="mr-chip ' + cls[x.lv] + '">' + icon[x.lv] + ' ' + esc(x.m) + '</span>'; }).join('');
      }
      // Ô nào sai (đỏ) / trùng (tím)
      function fieldMarks(f) {
        const bad = {}, dup = {}, msg = {};
        f.forEach(function (x) {
          if (x.lv === 'r' && x.fld) { bad[x.fld] = 1; (msg[x.fld] = msg[x.fld] || []).push(x.m); }
          if (x.lv === 'p') x.flds.forEach(function (k) { dup[k] = 1; (msg[k] = msg[k] || []).push(x.m); });
        });
        return { bad: bad, dup: dup, msg: msg };
      }
      // Bọc chữ của 1 ô: tím đậm nếu trùng, đỏ đậm nếu sai
      function mk(r, fld, html) {
        const M = r.marks;
        if (!M || (!M.dup[fld] && !M.bad[fld])) return html;
        const t = esc((M.msg[fld] || []).join('\n') + (M.dup[fld] ? '\n(Bấm để lọc nhóm trùng)' : ''));
        return M.dup[fld] ? '<span class="e-p" data-fl="p" title="' + t + '">' + html + '</span>' : '<span class="e-r" title="' + t + '">' + html + '</span>';
      }
      // Hôm nay 0 giờ (trang tra cứu lấy ngày Việt Nam của máy chủ, phòng khi máy học viên sai ngày)
      function day0() { const t = PUB && D && D.today && toDate(D.today); if (t) return t; const n = new Date(); n.setHours(0, 0, 0, 0); return n; }
      function daysTo(date) { return Math.round((toDate(date) - day0()) / 864e5); }
      // 🎫 Đã tới lúc trang tra cứu hiện phiếu dự thi chính thức của ngày này chưa (vd còn 9 ngày). 0 = không dùng
      function offDays() { return (D && D.off && Number(D.off.days)) || 0; }
      function offLive(date) { return offDays() > 0 && !!toDate(date) && daysTo(date) <= offDays(); }
      // Hạn chót hoàn thành lệ phí: ngày thi sớm nhất trừ FEE_DEADLINE_DAYS
      function feeDeadline(rec) {
        let first = '';
        activeSubs(rec).forEach(function (x) { if (x.date && (!first || dkey(x.date) < dkey(first))) first = x.date; });
        if (!first) return null;
        const m = first.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        const d = new Date(+m[3], +m[2] - 1, +m[1] - FEE_DEADLINE_DAYS);
        const now = day0();
        return { text: pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(), over: d < now, exam: first };
      }
      /* ----- 🔒 Ngày thi đã chốt danh sách chưa (bản 4.1) -----
         Tự tính: qua hạn chốt (ngày thi trừ FEE_DEADLINE_DAYS) là đã chốt. Chốt sớm / mở lại bằng tay ở 📢 Tin lịch thi. */
      function dayState(side, date) {
        const m = String(date).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return null;
        const now = day0();
        const exam = new Date(+m[3], +m[2] - 1, +m[1]), due = new Date(+m[3], +m[2] - 1, +m[1] - FEE_DEADLINE_DAYS);
        const auto = due < now, h = ((D.news && D.news.lock) || {})[side + '|' + dkey(date)];
        const closed = h == null ? auto : !!h;
        return { date: date, past: exam < now, auto: auto, hand: h != null && !!h !== auto, closed: closed,
          due: auto ? '' : pad2(due.getDate()) + '/' + pad2(due.getMonth() + 1) + '/' + due.getFullYear() };
      }
      function comingDays(side) { return lichOf(side).map(function (e) { return dayState(side, e.date); }).filter(function (x) { return x && !x.past; }); }
      // Chữ trạng thái của 1 môn (phiếu ảnh, tin nhắn, trang tra cứu)
      function subState(side, x) {
        if (!x.date || !x.ca || x.ttThi === CANCEL) return null;
        const d = dayState(side, x.date);
        if (!d || d.past) return null;
        if (PUB && offLive(x.date)) return { closed: true, text: (D.offDates || []).indexOf(x.date) >= 0 ? 'Chưa có tên trong DS chính thức' : 'Đang cập nhật DS chính thức' };
        return { closed: d.closed, text: d.closed ? 'Đã chốt danh sách' : (d.due ? 'Còn sửa được đến hết ' + d.due : 'Chưa chốt danh sách') };
      }
      function isPaid(rec) {
        rec = rec.full || rec;
        const need = feeNeed(rec.subs);
        return !need.n || (Number(rec.bill) || 0) >= need.total || feeStatus(rec) === 'Đủ lệ phí';
      }

      // Tính toàn bộ hàng của cả 2 nơi (dùng chung cho bảng, trùng, ca)
      function buildRows() {
        ROWS = { HN: [], HCM: [] }; BYKEY = {}; IDX = {};
        DUP_FIELDS.forEach(function (f) { IDX[f[0]] = {}; });
        ROWS = {}; sideIds().forEach(function (x) { ROWS[x] = []; });
        sideIds().forEach(function (side) {
          (D.students[side] || []).forEach(function (s, i) {
            const r = { i: i + 1, s: s, side: side, rec: recOf(s), saved: !!D.saved[s.key] };
            ROWS[side].push(r); BYKEY[s.key] = r;
            if (r.rec.hidden) return;
            DUP_FIELDS.forEach(function (f) {
              const v = f[2](r.rec);
              if (v && v.length >= 3) (IDX[f[0]][v] = IDX[f[0]][v] || []).push(s.key);
            });
          });
        });
        // Nhóm trùng (để xếp các dòng trùng cạnh nhau)
        const parent = {};
        const find = function (k) { while (parent[k] !== k) k = parent[k]; return k; };
        Object.keys(BYKEY).forEach(function (k) { parent[k] = k; });
        Object.keys(BYKEY).forEach(function (k) {
          const r = BYKEY[k];
          r.dups = dupFor(k, r.rec);
          Object.keys(r.dups).forEach(function (o) { const a = find(k), b = find(o); if (a !== b) parent[b] = a; });
        });
        Object.keys(BYKEY).forEach(function (k) {
          const r = BYKEY[k];
          r.group = find(k);
          r.f = checks(r.s, r.rec, r.dups);
          r.marks = fieldMarks(r.f);
          r.ed = editedFields(r.s, r.rec);
          r.fee = feeStatus(r.rec);
        });
      }

      /* ================= ĐỌC LỊCH ĐĂNG KÝ (chữ tự do) ================= */
      function caFromText(t) {
        // Ghi từ 2 ca trở lên (vd "Ca 4 14h00; Ca 5: 15h30; Ca 6: 17h00") = liệt kê cả buổi, KHÔNG phải chọn riêng 1 ca
        const many = {}; (t.match(/ca\s*\d\b/gi) || []).forEach(function (x) { many[x.replace(/\D/g, '')] = 1; });
        if (Object.keys(many).length > 1) return '';
        const m1 = t.match(/ca\s*(\d)\b/i);
        if (m1 && +m1[1] >= 1 && +m1[1] <= 6) return 'C' + m1[1];
        const m2 = t.match(/(\d{1,2})h(\d{2})?/i);
        if (m2) {
          const want = (+m2[1]) * 60 + (+(m2[2] || 0));
          const T = catCaTime();
          let best = '';
          Object.keys(T).forEach(function (c) {
            const mm = T[c].match(/(\d{1,2})h(\d{2})?/);
            if (mm && (+mm[1]) * 60 + (+(mm[2] || 0)) === want) best = c;
          });
          return best;
        }
        return '';
      }
      function parseLichDK(text) {
        const out = [];
        String(text || '').split(/,(?![^()]*\))/).forEach(function (seg) {
          const dm = seg.match(/(?<!\d)(\d{1,2})\/(\d{1,2})(?!\d)(?:\/(\d{4}))?/);
          const buoi = /sáng/i.test(seg) ? 'S' : (/chiều/i.test(seg) ? 'C' : '');
          const ca = caFromText(seg.replace(/(\d{1,2})\/(\d{1,2})(\/\d{4})?/g, ''));
          if (dm) out.push({ d: pad2(dm[1]), m: pad2(dm[2]), y: dm[3] || '', buoi: buoi, ca: ca });
          else if (out.length && (ca || buoi)) { if (ca) out[out.length - 1].ca = ca; if (buoi) out[out.length - 1].buoi = buoi; }
        });
        return out;
      }
      function findDate(side, c) {
        const e = lichOf(side).find(function (x) {
          const m = String(x.date).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
          return m && pad2(m[1]) === c.d && pad2(m[2]) === c.m && (!c.y || m[3] === c.y);
        });
        return e ? e.date : '';
      }

      /* ================= GỢI Ý XẾP CA (bản 3.4: lấp đầy, đỡ thừa slot) =================
       * - Đúng ngày + buổi học viên đăng ký (sáng C1–C3, chiều C4–C6; ghi rõ 1 ca thì đúng ca đó)
       * - Ca khó xếp (HARD_TIMES: 7h45, 17h00) dành cho bạn thi 2-3 môn, các môn ở ca SÁT nhau
       * - Bạn thi 1 môn: vào ca dễ (11h00, 14h00) trước, rồi ca giữa; chỉ vào ca khó khi hết chỗ khác
       * - Đăng ký nhiều buổi: dồn vào buổi đã có người và còn ÍT slot trống nhất, để buổi đó đỡ thừa
       * - Xếp bạn 3 môn trước, rồi 2 môn, rồi 1 môn; cùng số môn thì ai đăng ký sớm xếp trước
       * - Không vượt sức chứa. Môn "Dời lịch": xét mọi ngày còn trong lịch, trừ ngày đã bị dời đi */
      function hardCa(ca) {
        const nt = function (t) { const m = String(t || '').match(/(\d{1,2})\s*[h:]\s*(\d{2})?/i); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : -1; };
        const T = catCaTime();
        if (!T[ca]) return ca === 'C1' || ca === 'C6';
        return HARD_TIMES.some(function (h) { return nt(h) === nt(T[ca]); });
      }
      // Mức ưu tiên của 1 buổi: [đã có người chưa, số slot còn trống] — nhỏ hơn = nên xếp vào trước
      function fillOf(side, date, units, used) {
        let u = 0, left = 0;
        units.forEach(function (c) { const n = used[date + '|' + c] || 0; u += n; left += Math.max(0, capOf(side, date, c) - n); });
        return [u > 0 ? 0 : 1, left === Infinity ? 1e6 - u : left];
      }
      function planNeed(rec, side) { return rec.subs.filter(function (x) { return SUBJ[x.mon] && x.ttThi !== CANCEL && !(x.date && x.ca && unitsOf(side).indexOf(x.ca) >= 0); }).length; }
      // opt (cửa sổ Gợi ý xếp ca): { form: xét lịch trên form, days: [các ngày chọn thêm], tt: trả trạng thái về như form }
      // pen: 0 = đúng lịch trên form, 1 = ngày chọn thêm + đúng buổi đã đăng ký, 2 = ngày chọn thêm, buổi khác
      function planFor(s, rec, side, used, opt) {
        const days = (opt && opt.days) || [], dk = parseLichDK(dkOf(s, rec));
        const needIdx = [];
        rec.subs.forEach(function (x, i) { if (SUBJ[x.mon] && x.ttThi !== CANCEL && !(x.date && x.ca && unitsOf(side).indexOf(x.ca) >= 0)) needIdx.push(i); });   // ca không hợp kiểu xếp hiện tại -> xếp lại
        if (!needIdx.length) return null;
        const n = needIdx.length;
        let cands;
        if (needIdx.some(function (i) { return rec.subs[i].ttThi === MOVE; })) {
          const moved = String(rec.movedFrom || '').split(',').map(function (x) { return x.trim(); });
          cands = days.length ? [] : lichOf(side).filter(function (e) { return moved.indexOf(e.date) < 0 && daysTo(e.date) > 0; }).map(function (e) { return { date: e.date, buoi: '', ca: '' }; });
          if (opt && !days.length) {   // cửa sổ gợi ý: bạn dời lịch cũng ưu tiên lịch trên form, rồi mới tới ngày khác đang mở
            const df = dk.map(function (c) { return { date: findDate(side, c), buoi: c.buoi, ca: c.ca }; }).filter(function (c) { return c.date && moved.indexOf(c.date) < 0 && daysTo(c.date) > 0; });
            cands = !opt.form ? [] : df.concat(cands.filter(function (c) { return doiState(side, c.date, used).ok; }).map(function (c) { c.pen = 3; return c; }));
          }
        } else {
          cands = opt && !opt.form ? [] : dk.map(function (c) { return { date: findDate(side, c), buoi: c.buoi, ca: c.ca }; }).filter(function (c) { return c.date; });
        }
        if (days.length) {
          const want = {}; dk.forEach(function (c) { const b = c.buoi || (c.ca ? (CAS.indexOf(c.ca) < 3 ? 'S' : 'C') : ''); if (b) want[b] = 1; });
          const wb = Object.keys(want), one = wb.length === 1 && modeOf(side) !== 'ngay' ? wb[0] : '';
          days.forEach(function (d) {
            if (one) cands.push({ date: d, buoi: one, ca: '', pen: 1 });
            cands.push({ date: d, buoi: one ? (one === 'S' ? 'C' : 'S') : '', ca: '', pen: one ? 2 : 1 });
          });
        }
        // Xếp vào ngày chọn thêm: lịch đăng ký của bạn đó đổi theo ngày, buổi vừa xếp
        const relich = function (nr, date, win) {
          if (!days.length) return;
          const h = {}; win.forEach(function (c) { if (c !== DAY_CA) h[c === 'SA' || (CAS.indexOf(c) >= 0 && CAS.indexOf(c) < 3) ? 'sáng' : 'chiều'] = 1; });
          const k = Object.keys(h), t = date + (k.length === 1 ? ' buổi ' + k[0] : '');
          const had = rec.subs.some(function (x, i) { return needIdx.indexOf(i) < 0 && x.date && x.date !== date && x.ttThi !== CANCEL; });
          nr.lich = had ? (dkOf(s, rec) ? dkOf(s, rec) + ', ' : '') + t : t;
        };
        const other = function (c) { return c.pen === 2 ? ' (khác buổi đăng ký)' : c.pen === 3 ? ' (khác lịch trên form)' : ''; };
        const none = function (t) { return days.length ? 'Hết chỗ ở ngày đã chọn' : opt && !opt.form ? 'Chưa chọn ngày nào' : t; };
        const status = function (nr) {        // trạng thái của môn vừa xếp: như bạn ấy điền trên form
          if (!opt || !opt.tt) return;
          const b0 = baseRec(s).subs;
          needIdx.forEach(function (i) {
            const x = nr.subs[i], b = b0.find(function (y) { return y.mon === x.mon; });
            if (!x.tt && b) x.tt = b.tt;
            if (b && b.ttThi === MOVE) x.ttThi = MOVE; else if (TT[x.tt]) x.ttThi = TT[x.tt];
          });
        };
        if (grouped(side)) {   // theo BUỔI / NGÀY: mọi môn vào cùng 1 buổi (ngày), còn đủ slot, ưu tiên đúng đăng ký, nơi ít người hơn
          const md = modeOf(side);
          let bd = null;
          cands.forEach(function (c, ci) {
            const us = md === 'ngay' ? [DAY_CA] : (c.buoi ? [c.buoi === 'S' ? 'SA' : 'CH'] : (c.ca ? [CAS.indexOf(c.ca) < 3 ? 'SA' : 'CH'] : ['SA', 'CH']));
            us.forEach(function (un, ui) {
              const u = used[c.date + '|' + un] || 0;
              if (u + n > capOf(side, c.date, un)) return;
              const sc = [c.pen || 0].concat(fillOf(side, c.date, [un], used), [ci, ui]);
              if (!bd || cmp(sc, bd.sc) < 0) bd = { date: c.date, un: un, sc: sc, o: other(c), pen: c.pen };
            });
          });
          if (!bd) return { ok: false, rec: rec, text: none(cands.length ? 'Hết slot ở ' + (md === 'ngay' ? 'ngày' : 'buổi') + ' đã đăng ký' : (anyMove(rec) ? 'Không còn ngày nào để dời' : 'Lịch đăng ký không có ngày cụ thể')) };
          const nr0 = clone(rec);
          needIdx.forEach(function (i) { nr0.subs[i].date = bd.date; nr0.subs[i].ca = bd.un; });
          status(nr0); if (bd.pen) relich(nr0, bd.date, [bd.un]);
          return { ok: true, rec: nr0, date: bd.date, win: needIdx.map(function () { return bd.un; }),
            text: needIdx.map(function (i) { return rec.subs[i].mon; }).join(', ') + ' → ' + shortDate(bd.date) + (md === 'buoi' ? ' ' + UNIT_NAME[bd.un].toLowerCase() : '') + bd.o };
        }
        let best = null;
        cands.forEach(function (c, ci) {
          const taken = {};
          rec.subs.forEach(function (x) { if (x.date === c.date && x.ca && x.ttThi !== CANCEL) taken[x.ca] = 1; });
          let blocks = c.buoi ? [BLOCKS[c.buoi]] : [BLOCKS.S, BLOCKS.C];
          let starts = null;
          if (c.ca) { const st = CAS.indexOf(c.ca); blocks = [st < 3 ? BLOCKS.S : BLOCKS.C]; starts = [st]; }
          blocks.forEach(function (bl) {
            const fill = fillOf(side, c.date, bl.map(function (k) { return CAS[k]; }), used);
            const mine = bl.filter(function (k) { return taken[CAS[k]]; });      // ca bạn này đã có sẵn trong buổi
            for (let a = 0; a + n <= bl.length; a++) {
              const startIdx = bl[a];
              if (starts && starts.indexOf(startIdx) < 0) continue;
              const idx = bl.slice(a, a + n), win = idx.map(function (k) { return CAS[k]; });
              if (win.some(function (ca) { return taken[ca] || (used[c.date + '|' + ca] || 0) >= capOf(side, c.date, ca); })) continue;
              const all = mine.concat(idx);
              const gap = Math.max.apply(null, all) - Math.min.apply(null, all) + 1 - all.length;   // 0 = các ca sát nhau
              const hard = all.some(function (k) { return hardCa(CAS[k]); });
              const multi = all.length > 1;
              const score = [c.pen || 0, gap, multi === hard ? 0 : 1].concat(fill, [multi ? 0 : (startIdx === bl[1] ? 1 : 0), ci, startIdx]);
              if (!best || cmp(score, best.score) < 0) best = { score: score, date: c.date, win: win, lone: !multi && hard, o: other(c), pen: c.pen };
            }
          });
        });
        if (!best) return { ok: false, rec: rec, text: none(cands.length ? 'Hết chỗ ở buổi đã đăng ký' : (anyMove(rec) ? 'Không còn ngày nào để dời' : 'Lịch đăng ký không có ngày cụ thể')) };
        const nr = clone(rec);
        needIdx.forEach(function (i, j) { nr.subs[i].date = best.date; nr.subs[i].ca = best.win[j]; });
        status(nr); if (best.pen) relich(nr, best.date, best.win);
        return { ok: true, rec: nr, date: best.date, win: best.win, lone: best.lone,
          text: needIdx.map(function (i, j) { return rec.subs[i].mon + ' → ' + shortDate(best.date) + ' ' + best.win[j]; }).join(' · ') + best.o };
      }
      function suggestMany(rows, side, optOf) {
        const early = function (a, b) { return tsKey(a.s.ts) < tsKey(b.s.ts) ? -1 : 1; };
        const run = function (list) {
          const used = usedCount(side), touched = {};
          let placed = 0;
          const out = list.map(function (r) {
            const p = planFor(r.s, r.rec, side, used, optOf && optOf(r.s.key));
            if (!p) return null;
            if (p.ok) { placed++; p.win.forEach(function (ca) { const k = p.date + '|' + ca; used[k] = (used[k] || 0) + 1; touched[k] = 1; }); }
            p.s = r.s;
            return p;
          }).filter(Boolean).sort(early);
          out.used = used; out.touched = touched; out.placed = placed;
          return out;
        };
        const byTime = rows.slice().sort(early);
        // Xếp bạn nhiều môn trước; nếu cách này làm ít người được xếp hơn thì quay về "ai đăng ký sớm xếp trước"
        const A = run(byTime.slice().sort(function (a, b) { return (planNeed(b.rec, side) - planNeed(a.rec, side)) || early(a, b); }));
        const B = run(byTime);
        return A.placed >= B.placed ? A : B;
      }
      // Bảng nhỏ: nếu áp dụng hết gợi ý thì mỗi buổi còn trống bao nhiêu slot
      function sugFill(sug, side) {
        const seen = {};
        Object.keys(sug.touched || {}).forEach(function (k) {
          const p = k.split('|'), i = CAS.indexOf(p[1]);
          const us = i < 0 ? [p[1]] : (i < 3 ? BLOCKS.S : BLOCKS.C).map(function (x) { return CAS[x]; });
          seen[dkey(p[0]) + us[0]] = { date: p[0], us: us };
        });
        return Object.keys(seen).sort().map(function (k) {
          const e = seen[k]; let left = 0;
          const t = e.us.map(function (c) {
            const n = sug.used[e.date + '|' + c] || 0, cap = capOf(side, e.date, c);
            left += Math.max(0, cap - n);
            return (isHourCa(c) ? c : UNIT_NAME[c]) + ' <b>' + n + (cap === Infinity ? '' : '/' + cap) + '</b>';
          }).join(' · ');
          return '<br>📅 ' + shortDate(e.date) + ': ' + t + (left === Infinity ? '' : ' → còn trống <b>' + left + '</b> slot');
        }).join('');
      }
      function tsKey(ts) {
        // Sheet có thể hiện giờ không kèm năm (vd "05/12 15:11"): tháng lớn hơn tháng này = năm trước
        const m = String(ts).match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
        const now = new Date();
        return m ? (m[3] || String(now.getFullYear() - (+m[2] > now.getMonth() + 1 ? 1 : 0))) + pad2(m[2]) + pad2(m[1]) + pad2(m[4]) + m[5] + (m[6] || '00') : 'z';
      }

      /* ================= TIN NHẮN ĐẦY ĐỦ (không viết tắt) ================= */
      function msgText(s, rec) {
        const T = catCaTime();
        const place = (D.cat.places && D.cat.places[rec.side]) || null;
        const need = feeNeed((rec.full || rec).subs);
        const amt = Number(rec.bill) || 0;
        const L = [];
        L.push('THÔNG TIN ĐĂNG KÝ THI MOS (Microsoft Office Specialist)');
        L.push('');
        L.push('Họ và tên: ' + (rec.name || ''));
        L.push('Giới tính: ' + (GENDER[rec.gender] || rec.gender || ''));
        L.push('Ngày sinh: ' + (rec.dob || ''));
        L.push('Số căn cước công dân: ' + (rec.cccd || ''));
        L.push('Email: ' + (rec.email || ''));
        L.push('Số điện thoại: ' + (rec.phone || ''));
        L.push('Trường học / Nơi công tác: ' + (rec.work || ''));
        L.push('Tên Zalo: ' + (rec.zalo || ''));
        L.push('');
        L.push('Nơi thi: ' + (place && place.name ? place.name : SIDES[rec.side]) + (place && place.address ? ' – ' + place.address.replace(/\s*\n\s*/g, ', ') : ''));
        if (place && place.map) L.push('Bản đồ: ' + place.map);
        L.push('Ngôn ngữ thi: ' + (LANG[rec.lang] || rec.lang || ''));
        L.push('');
        L.push('Môn thi và lịch thi:');
        rec.subs.forEach(function (x, i) {
          let line = (i + 1) + '. ' + (SUBJ[x.mon] || x.mon) + ' – ' + (TT[x.tt] || 'Chưa rõ thi lần đầu hay thi lại');
          if (x.ttThi === CANCEL) line += ' – Đã hủy thi';
          else if (x.date && x.ca && !isHourCa(x.ca)) line += ' – ' + weekday(x.date) + ', ngày ' + x.date + (x.ca !== DAY_CA ? ' – ' + UNIT_NAME[x.ca] : '') + (x.ttThi === MOVE ? ' – Đã dời lịch' : '');
          else if (x.date && x.ca) line += ' – ' + weekday(x.date) + ', ngày ' + x.date + ' – Ca ' + x.ca.slice(1) + (T[x.ca] ? ' (bắt đầu lúc ' + T[x.ca] + ')' : '') + (x.ttThi === MOVE ? ' – Đã dời lịch' : '') + (roomOf(rec.key, x.date) ? ' – Phòng thi: ' + roomOf(rec.key, x.date) : '');
          else if (x.ttThi === MOVE) line += ' – Đang chờ xếp lịch mới (dời lịch)';
          else line += ' – Chưa xếp lịch thi';
          const st = subState(rec.side, x); if (st) line += ' (' + st.text + ')';
          L.push(line);
        });
        if (grouped(rec.side)) L.push('Lưu ý: ' + DAY_NOTE);
        L.push('');
        if (!need.n) L.push('Lệ phí thi: Không có môn thi tính lệ phí');
        else if (amt >= need.total || feeStatus(rec) === 'Đủ lệ phí') L.push('Lệ phí thi: Đã đóng đủ');
        else L.push('Lệ phí thi: Còn thiếu ' + moneyFull(need.total - amt));
        L.push(deadlineNote(rec));
        return L.join('\n');
      }

      // Câu báo hạn chót lệ phí (dùng cho chữ và ảnh)
      function deadlineNote(rec) {
        const dl = feeDeadline(rec);
        if (isPaid(rec)) return dl ? 'Ngày ' + dl.text + ' làm danh sách chốt chính thức gửi đi.' : 'Danh sách chốt chính thức được làm trước ngày thi ' + (FEE_DEADLINE_DAYS - 1) + ' ngày.';
        return (dl ? 'Hạn chót hoàn thành lệ phí thi: ' + dl.text + '.' : 'Hạn chót hoàn thành lệ phí thi: trước ngày thi ' + (FEE_DEADLINE_DAYS - 1) + ' ngày (ví dụ thi ngày 20 thì hạn chót ngày 08).') +
          ' Quá hạn vui lòng liên hệ ' + SUPPORT_ZALO + ' để được hỗ trợ bổ sung. Đây cũng là thời gian làm danh sách chốt chính thức gửi đi.';
      }

      /* ================= BILL TRONG WEB ================= */
      function billIds(link) {
        return String(link || '').split(/[,\s]+/).map(function (u) {
          const m = u.match(/[?&]id=([\w-]{10,})/) || u.match(/\/d\/([\w-]{10,})/);
          return m ? { id: m[1], url: u } : (u ? { id: '', url: u } : null);
        }).filter(Boolean);
      }
      let billOn = lsGet('thk_mr_bill') === '1';
      function renderBill() {
        const box = $('mrDBill');
        $('mrFormDetail').classList.toggle('with-bill', billOn);
        $('mrDBillToggle').textContent = billOn ? '🧾 Ẩn bill' : '🧾 Hiện bill';
        if (!billOn) { box.innerHTML = ''; return; }
        const list = billIds(EDIT.s.billLink);
        if (!list.length) { box.innerHTML = '<div class="mr-sec" style="margin-top:0">🧾 Bill chuyển khoản</div><div class="mr-note">Học viên chưa gửi bill.</div>'; return; }
        box.innerHTML = '<div class="mr-row" style="justify-content:space-between"><div class="mr-sec" style="margin:0">🧾 Bill chuyển khoản' + (list.length > 1 ? ' (' + list.length + ' ảnh)' : '') + '</div>' +
          list.map(function (b, i) { return '<a class="btn btn-ghost btn-sm" href="' + esc(b.url) + '" target="_blank" rel="noopener">↗ Mở tab mới' + (list.length > 1 ? ' ' + (i + 1) : '') + '</a>'; }).join('') + '</div>' +
          list.map(function (b) {
            return b.id ? '<iframe src="https://drive.google.com/file/d/' + esc(b.id) + '/preview" allow="autoplay" loading="lazy"></iframe>'
                        : '<div class="mr-note">Link không phải Google Drive: <a href="' + esc(b.url) + '" target="_blank" rel="noopener">mở</a></div>';
          }).join('') +
          '<div class="mr-note">Không thấy ảnh? Trình duyệt cần đăng nhập tài khoản Google có quyền xem file bill.</div>';
      }
      $('mrDBillToggle').addEventListener('click', function () { billOn = !billOn; lsSet('thk_mr_bill', billOn ? '1' : '0'); renderBill(); });

      /* ================= DANH SÁCH FILE ================= */
      /* ✏️ Có thể sửa: link trang tra cứu gửi cho học viên */
      let PUB_URL = 'https://tracuu-mos-anhthetime.pages.dev';
      function pubLink() { return PUB_URL || (location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '') + 'tra-cuu.html'); }
      async function loadPub() {
        $('mrPubLink').value = pubLink(); $('mrPubOpen').href = pubLink();
        try {
          const r = await WCB.call('mregPubCfg', {});
          $('mrPubTitleTxt').textContent = r.title || '—';
          if (r.url) PUB_URL = r.url;
          $('mrPubLink').value = pubLink(); $('mrPubOpen').href = pubLink();
        } catch (e) { /* Apps Script bản cũ */ }
      }
      $('mrPubCopy').addEventListener('click', function () {
        navigator.clipboard.writeText(pubLink()).then(function () { toast('Đã sao chép link trang tra cứu.', 'success'); }, function () { $('mrPubLink').select(); });
      });
      $('mrPubEdit').addEventListener('click', function () { openSet('tc'); });
      function openAdd(prof) { $('mrProf').innerHTML = profOpts(prof || $('mrProf').value || 'CHUNG'); openModal('mrMAdd'); setTimeout(function () { $('mrUrl').focus(); }, 30); }
      $('mrAddOpen').addEventListener('click', function () { openAdd(); });
      function showFiles() {
        loadPub();
        S.fileId = '';
        if (ctx.memo) ctx.memo('file', '');
        $('mrGear').classList.add('solo'); $('mrActFiles').classList.remove('hidden'); $('mrActWork').classList.add('hidden'); $('mrBack').classList.add('hidden');
        $('mrWork').classList.add('hidden');
        $('mrFiles').classList.remove('hidden');
        ctx.setSub('Chọn file đăng ký để làm việc');
        renderFiles();
        loadFiles();
      }
      async function loadFiles() {
        try {
          const res = await WCB.call('mregFiles');
          CACHE.files = res.files;
          if (res.profiles && res.profiles.length) { PROFILES.length = 0; res.profiles.forEach(function (p) { PROFILES.push(p); }); PROFILES.sort(function (a, b) { return (b.id === 'CHUNG') - (a.id === 'CHUNG'); }); }
          renderFiles();
        } catch (e) { $('mrFileList').innerHTML = '<div class="alert alert-error" style="margin:0">' + esc(e.message) + '</div>'; }
      }
      function profTag(id) { return SIDE_NAME[id] ? SIDE_NAME[id][0] : profName(id); }                                         // "Toàn quốc"
      function profShort(id) { return profTag(id) + (SIDE_NAME[id] && SIDE_NAME[id][1] ? ' (' + SIDE_NAME[id][1] + ')' : ''); }   // "Toàn quốc (HN, HCM, ĐN, HP)"
      function profIcon(id) { return SIDE_NAME[id] ? SIDE_NAME[id][2] : '📍'; }
      function profName(id) { const p = PROFILES.find(function (x) { return x.id === id; }); return p ? p.name : id; }
      function profOpts(sel) { return PROFILES.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === sel ? ' selected' : '') + '>Bên: ' + esc(profShort(p.id)) + '</option>'; }).join(''); }
      // "📍 Hà Nội · 🕐 Theo ca thi | 📍 TP.HCM · 🌓 Theo buổi thi"
      function fileAreas(f) {
        const ids = Object.keys(f.regions || {});
        if (!ids.length) return '<span style="color:#b45309">Chưa cài khu vực & kiểu xếp — bấm ⚙️ Cài đặt</span>';
        return ids.filter(function (k) { return f.regions[k] !== '-'; }).map(function (k) {
          const m = (f.modes || {})[k] || 'ca';
          return '📍 ' + esc(shortArea(f.regions[k])) + ' · ' + esc(MODE_NAME[m] || m);
        }).join(' &nbsp;|&nbsp; ');
      }
      /* ---------- ⚙️ Cài đặt file: bảng mã, khu vực, kiểu xếp ---------- */
      let CFG = null;   // { id, open, data }
      async function openCfg(id, profile, openAfter) {
        try {
          const res = await WCB.call('mregFileCfg', { id: id, profile: profile || '' });
          CFG = { id: id, open: !!openAfter, data: res };
          $('mrCfgTitle').textContent = '⚙️ Cài đặt file · ' + res.file.name;
          $('mrCfgProf').innerHTML = profOpts(res.profile);
          drawCfg();
          openModal('mrMCfg');
        } catch (e) { toast(e.message, 'error'); if (openAfter) openFile(id); }
      }
      function drawCfg() {
        const d = CFG.data;
        const apd = d.profile === 'APD';
        const modeOpts = function (sel) { return Object.keys(MODE_NAME).map(function (m) { return '<option value="' + m + '"' + (m === sel ? ' selected' : '') + '>' + MODE_NAME[m] + '</option>'; }).join(''); };
        $('mrCfgAll').innerHTML = '<option value="">— giữ như đề xuất —</option>' + modeOpts('');
        $('mrCfgAllBox').classList.toggle('hidden', apd || d.blocks.length < 2);
        $('mrCfgHead').innerHTML = apd
          ? '<tr><th>Khu vực</th><th>Học viên</th><th>2. Kiểu xếp</th></tr>'
          : '<tr><th>Khối cột</th><th>Học viên</th><th style="text-align:left">Địa điểm trên form</th><th>Khu vực</th><th>2. Kiểu xếp (đề xuất)</th></tr>';
        $('mrCfgBody').innerHTML = d.blocks.map(function (b) {
          if (apd) {
            return '<tr data-b="' + esc(b.id) + '"><td><b>🏫 ' + esc(shortArea(b.region || 'APD')) + '</b><input type="hidden" data-c="region" value="' + esc(b.region && b.region !== '-' ? b.region : (d.places[0] || 'APD')) + '"></td>' +
              '<td>' + b.count + '</td><td><select class="input" data-c="mode" style="width:auto">' + modeOpts(b.mode) + '</select></td></tr>';
          }
          const pl = d.places.slice();
          if (b.region && b.region !== '-' && pl.indexOf(b.region) < 0) pl.push(b.region);
          return '<tr data-b="' + esc(b.id) + '"><td><b>Cột ' + esc(b.cols) + '</b></td><td>' + b.count + '</td>' +
            '<td style="text-align:left;max-width:320px;white-space:normal;font-size:12px;color:var(--text-soft)">' + esc(b.hint || b.sample || '—') + '</td>' +
            '<td><select class="input" data-c="region" style="width:auto">' + pl.map(function (n) { return '<option value="' + esc(n) + '"' + (n === b.region ? ' selected' : '') + '>' + esc(n) + (n === b.guess ? ' (web đoán)' : '') + '</option>'; }).join('') +
              '<option value="-"' + (b.region === '-' ? ' selected' : '') + '>— Không dùng khối này</option></select></td>' +
            '<td><select class="input" data-c="mode" style="width:auto">' + modeOpts(b.mode) + '</select></td></tr>';
        }).join('');
      }
      $('mrCfgAll').addEventListener('change', function () {
        const v = this.value;
        if (v) ROOT.querySelectorAll('#mrCfgBody [data-c="mode"]').forEach(function (s) { s.value = v; });
      });
      $('mrCfgProf').addEventListener('change', function () { openCfg(CFG.id, this.value, CFG.open); });
      $('mrCfgSave').addEventListener('click', async function () {
        const regions = {}, modes = {};
        ROOT.querySelectorAll('#mrCfgBody tr[data-b]').forEach(function (tr) {
          regions[tr.dataset.b] = tr.querySelector('[data-c="region"]').value;
          modes[tr.dataset.b] = tr.querySelector('[data-c="mode"]').value;
        });
        const used = Object.keys(regions).map(function (k) { return regions[k]; }).filter(function (x) { return x !== '-'; });
        if (used.length !== Object.keys(used.reduce(function (a, x) { a[x] = 1; return a; }, {})).length) { toast('Hai khối đang cùng 1 khu vực. Hãy chọn khác nhau.', 'error'); return; }
        const btn = this;
        busy(btn, true, 'Đang lưu...');
        try {
          const res = await WCB.call('mregSetFileCfg', { id: CFG.id, profile: $('mrCfgProf').value, regions: regions, modes: modes });
          CACHE.files = res.files; delete CACHE.data[CFG.id];
          closeModals(); toast(res.message, 'success');
          if (CFG.open || S.fileId === CFG.id) openFile(CFG.id); else renderFiles();
        } catch (e) { toast(e.message, 'error'); }
        busy(btn, false);
      });

      // Dòng nhắc trên thẻ khi file chưa cài khu vực. Đã cài rồi thì không ghi gì, xem ở nút ⚙ của file
      function fileWarn(f) {
        return Object.keys(f.regions || {}).length ? '' : '<div><span class="mr-rg warn">Chưa cài khu vực &amp; kiểu xếp, bấm ⚙</span></div>';
      }
      function addedDay(t) { return String(t || '').split(' ')[0]; }
      /* ✏️ Có thể sửa: ngăn "Đã cất gọn" mở sẵn hay không (lưu theo trình duyệt) */
      let ARCH_OPEN = lsGet('thk_mr_arch') === '1';
      function renderFiles() {
        const box = $('mrFileList');
        const ps = $('mrProf'), keepP = ps.value || 'CHUNG';
        ps.innerHTML = profOpts(keepP);
        if (!CACHE.files) return;
        const act = CACHE.files.filter(function (f) { return !f.archived; });
        const arc = CACHE.files.filter(function (f) { return f.archived; });
        const nLook = act.filter(function (f) { return f.lookup; }).length;
        $('mrPubCount').className = 'mr-pill' + (nLook ? ' g' : '');
        $('mrPubCount').textContent = nLook ? nLook + ' file đang bật' : 'Chưa bật file nào';
        if (!S.fileId) ctx.setSub(act.length + ' đang dùng' + (arc.length ? ' · ' + arc.length + ' đã cất gọn' : ''));
        const fileCard = function (f) {
          const apd = (f.profile || 'CHUNG') === 'APD';
          return '<div class="card glass mr-fc">' +
            '<div class="mr-fc-t"><div class="mr-fic' + (apd ? ' apd' : '') + '">' + (apd ? 'APD' : 'MOS') + '</div>' +
              '<div style="flex:1;min-width:0"><div class="mr-fn">' + esc(f.name) + '</div>' +
              '<div class="mr-fsub">Thêm ' + esc(addedDay(f.added)) + (f.by ? ' · @' + esc(f.by) : '') + '</div></div>' +
              '<span class="mr-pill' + (f.lookup ? ' g' : '') + '">' + (f.lookup ? 'Đang tra cứu' : 'Tắt tra cứu') + '</span></div>' +
            fileWarn(f) +
            '<div class="mr-fbot">' +
              '<button class="btn btn-primary btn-sm" type="button" data-fopen="' + esc(f.id) + '">Mở</button>' +
              '<button class="btn btn-ghost btn-sm mr-ib" type="button" data-fcfg="' + esc(f.id) + '" title="Cài đặt khu vực, kiểu xếp">⚙</button>' +
              '<a class="btn btn-ghost btn-sm mr-ib" href="' + esc(f.url) + '" target="_blank" rel="noopener" title="Mở Google Sheet">🔗</a>' +
              '<button class="btn btn-ghost btn-sm mr-ib" type="button" data-farch="' + esc(f.id) + '" title="Cất gọn (dùng xong)">🗄</button>' +
              '<button class="btn btn-ghost btn-sm mr-ib" type="button" data-fmenu="' + esc(f.id) + '" title="Thêm">⋯</button>' +
            '</div>' +
            '<div class="mr-menu hidden" data-menu="' + esc(f.id) + '">' +
              '<button type="button" data-flook="' + esc(f.id) + '">' + (f.lookup ? '🔕 Tắt tra cứu' : '🔎 Bật tra cứu') + '</button>' +
              '<button type="button" data-fren="' + esc(f.id) + '">✏️ Đổi tên</button><hr>' +
              '<button type="button" class="d" data-fdel="' + esc(f.id) + '">🗑️ Bỏ khỏi danh sách</button>' +
            '</div></div>';
        };
        // Mỗi bên 1 nhóm: Toàn quốc trước, rồi Trường APD
        const grp = function (f) { return PROFILES.some(function (p) { return p.id === f.profile; }) ? f.profile : PROFILES[0].id; };
        box.innerHTML = PROFILES.map(function (p) {
          const list = act.filter(function (f) { return grp(f) === p.id; });
          return '<section><div class="mr-grp-h"><span>' + profIcon(p.id) + '</span><b>' + esc(profTag(p.id)) + '</b>' +
            '<span class="mr-cnt">' + list.length + ' file</span></div>' +
            '<div class="mr-cards">' + list.map(fileCard).join('') +
            '<div class="card glass mr-add" data-fadd="' + esc(p.id) + '" title="Dán link Google Sheet"><b>＋</b>Thêm file ' + esc(profTag(p.id)) + '</div></div></section>';
        }).join('');
        // Ngăn đã cất gọn
        $('mrArch').classList.toggle('hidden', !arc.length);
        $('mrArch').classList.toggle('open', ARCH_OPEN);
        $('mrArchN').textContent = arc.length;
        $('mrArchTg').textContent = ARCH_OPEN ? 'Thu gọn ▲' : 'Mở ▼';
        $('mrArchList').classList.toggle('hidden', !ARCH_OPEN);
        $('mrArchList').innerHTML = arc.map(function (f) {
          return '<div class="mr-ar"><span class="nm">' + esc(f.name) + '</span><span class="mr-tg">' + esc(profTag(f.profile || 'CHUNG')) + '</span>' +
            '<span class="mr-faint" style="flex:1;font-size:12px">Cất ngày ' + esc(f.archived) + '</span>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-fopen="' + esc(f.id) + '">Mở xem</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-funarch="' + esc(f.id) + '">↩ Lấy ra</button>' +
            '<button class="btn btn-ghost btn-sm mr-ib" type="button" data-fdel="' + esc(f.id) + '" title="Bỏ khỏi danh sách">🗑</button></div>';
        }).join('');
      }
      $('mrArchHead').addEventListener('click', function () { ARCH_OPEN = !ARCH_OPEN; lsSet('thk_mr_arch', ARCH_OPEN ? '1' : '0'); renderFiles(); });
      function closeMenus() { ROOT.querySelectorAll('#mrFileList .mr-menu').forEach(function (m) { m.classList.add('hidden'); }); }
      ctx.on(document, 'click', function (e) { if (!e.target.closest('[data-fmenu], .mr-menu')) closeMenus(); });
      $('mrAdd').addEventListener('click', async function () {
        const url = $('mrUrl').value.trim();
        if (!url) { toast('Vui lòng dán link Google Sheet.', 'error'); return; }
        const btn = this;
        busy(btn, true, 'Đang kiểm tra...');
        try {
          const prof = $('mrProf').value || 'CHUNG';
          let res;
          try { res = await WCB.call('mregAddFile', { url: url, name: $('mrName').value.trim(), profile: prof }); }
          catch (e1) {
            // File chưa có "Mos đky" -> đề nghị tạo từ "Data form"
            if (!/Mos đky/.test(e1.message) || !await HOI.hoi('File chưa có thẻ "Mos đky".\nTạo thẻ "Mos đky" tự lấy dữ liệu từ thẻ "Data form" (bên ' + profShort(prof) + ') rồi thêm file?')) throw e1;
            const c = await WCB.call('mregCreateSrc', { url: url, profile: prof });
            toast(c.message, 'success');
            res = await WCB.call('mregAddFile', { url: url, name: $('mrName').value.trim(), profile: prof });
          }
          CACHE.files = res.files;
          $('mrUrl').value = ''; $('mrName').value = '';
          closeModals();
          renderFiles();
          toast(res.message + ' Kiểm tra khu vực & kiểu xếp rồi bấm Lưu.', 'success');
          openCfg(res.id, '', true);
        } catch (e) { toast(e.message, 'error'); }
        busy(btn, false);
      });
      $('mrFileList').addEventListener('change', async function (e) {
        const id = e.target.dataset && e.target.dataset.fprof; if (!id) return;
        const f = (CACHE.files || []).find(function (x) { return x.id === id; });
        if (!await HOI.hoi('Đổi bên của "' + (f ? f.name : '') + '" sang ' + profShort(e.target.value) + '?\nKhu vực, lệ phí và địa điểm sẽ tính theo bên mới.')) { e.target.value = f ? f.profile : 'CHUNG'; return; }
        try {
          const res = await WCB.call('mregSetProfile', { id: id, profile: e.target.value });
          CACHE.files = res.files; delete CACHE.data[id]; renderFiles(); toast(res.message, 'success');
        } catch (err) { toast(err.message, 'error'); renderFiles(); }
      });
      async function onFileClick(e) {
        const ad = e.target.closest('[data-fadd]'); if (ad) { openAdd(ad.dataset.fadd); return; }
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.fmenu) {
          const m = ROOT.querySelector('#mrFileList [data-menu="' + b.dataset.fmenu + '"]');
          const was = m && !m.classList.contains('hidden');
          closeMenus(); if (m && !was) m.classList.remove('hidden');
          return;
        }
        closeMenus();
        if (b.dataset.farch || b.dataset.funarch) {
          const on = !!b.dataset.farch, fid = b.dataset.farch || b.dataset.funarch;
          busy(b, true);
          try { const res = await WCB.call('mregArchive', { id: fid, on: on }); CACHE.files = res.files; renderFiles(); toast(res.message, 'success'); }
          catch (err) { toast(/không hỗ trợ|unknown|Không rõ|action/i.test(err.message) ? 'Apps Script chưa cập nhật bản mới (MosReg.gs 2.2) nên chưa cất gọn được.' : err.message, 'error'); busy(b, false); }
          return;
        }
        if (b.dataset.fopen) { openFile(b.dataset.fopen); return; }
        if (b.dataset.fcfg) { openCfg(b.dataset.fcfg); return; }
        if (b.dataset.flook) {
          const f0 = (CACHE.files || []).find(function (x) { return x.id === b.dataset.flook; });
          if (!f0) return;
          if (!f0.lookup && !await HOI.hoi('Bật tra cứu cho "' + f0.name + '"?\nAi nhập đúng SĐT hoặc Gmail của học viên trong file này sẽ xem được đầy đủ thông tin của học viên đó.')) return;
          busy(b, true);
          try { const res = await WCB.call('mregSetLookup', { id: f0.id, on: !f0.lookup }); CACHE.files = res.files; renderFiles(); toast(res.message, 'success'); }
          catch (err) { toast(err.message, 'error'); busy(b, false); }
          return;
        }
        const id = b.dataset.fren || b.dataset.fdel;
        const f = (CACHE.files || []).find(function (x) { return x.id === id; });
        if (!f) return;
        try {
          if (b.dataset.fren) {
            const name = await HOI.nhap('Tên mới cho file:', f.name);
            if (!name || !name.trim()) return;
            busy(b, true);
            const res = await WCB.call('mregRenameFile', { id: id, name: name.trim() });
            CACHE.files = res.files; renderFiles(); toast(res.message, 'success');
          } else {
            if (!await HOI.hoi('Bỏ "' + f.name + '" khỏi danh sách thk? (File Google Sheet vẫn còn nguyên)')) return;
            busy(b, true);
            const res = await WCB.call('mregRemoveFile', { id: id });
            CACHE.files = res.files; delete CACHE.data[id]; renderFiles(); toast(res.message, 'success');
          }
        } catch (err) { toast(err.message, 'error'); busy(b, false); }
      }
      $('mrFileList').addEventListener('click', onFileClick);
      $('mrArchList').addEventListener('click', onFileClick);

      /* ================= MỞ FILE ================= */
      async function openFile(id) {
        S.fileId = id;
        if (ctx.memo) ctx.memo('file', id);
        $('mrGear').classList.remove('solo'); $('mrGearP').classList.add('hidden'); $('mrActFiles').classList.add('hidden'); $('mrActWork').classList.remove('hidden'); $('mrBack').classList.remove('hidden');
        setTimeout(pinOffset, 0);
        $('mrFiles').classList.add('hidden');
        $('mrWork').classList.remove('hidden');
        const f = (CACHE.files || []).find(function (x) { return x.id === id; });
        $('mrFileName').textContent = f ? f.name : '';
        ctx.setSub(f ? '📄 ' + f.name : '');
        if (CACHE.data[id]) { D = CACHE.data[id]; renderAll(); }
        else $('mrBody').innerHTML = '<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--text-soft)"><span class="spinner" style="display:inline-block;vertical-align:middle;border-color:rgba(3,105,161,.2);border-top-color:var(--primary)"></span> Đang tải dữ liệu từ Google Sheet...</td></tr>';
        await reload();
      }
      async function reload(force) {
        const id = S.fileId;
        $('mrErr').classList.add('hidden');
        try {
          const res = await WCB.call('mregOpen', { id: id });
          if (S.fileId !== id) return;
          D = CACHE.data[id] = res;
          delete XUMAKE[id];      // tải lại file thì được thử tạo thẻ Xuất danh sách lần nữa
          $('mrFileName').textContent = res.file.name;
          $('mrSheetLink').href = res.file.url;
          ctx.setSub('📄 ' + res.file.name);
          const tNow = new Date();
          $('mrSync').textContent = '● Đã đồng bộ lúc ' + pad2(tNow.getHours()) + ':' + pad2(tNow.getMinutes());
          if (!(parseFloat(res.version) >= 3.4)) {
            $('mrErr').textContent = '⚠️ Apps Script đang là bản cũ (' + (res.version || '?') + '). Hãy dán MosReg.gs mới (3.4) và Triển khai → Phiên bản mới, nếu không chưa lưu được tên trường và lịch đăng ký đã đổi.';
            $('mrErr').classList.remove('hidden');
          }
          if (res.cat && res.cat.source === 'none') {
            $('mrErr').textContent = '⚠️ Không thấy thẻ "Hạng Mục" trong file dữ liệu chính (dtthk): chưa có giờ ca, lệ phí, địa điểm. Web đang dùng lệ phí mặc định.';
            $('mrErr').classList.remove('hidden');
          }
          renderAll();
          loadCodeLog(force);
          loadTruong(force);
        } catch (e) {
          $('mrErr').textContent = e.message;
          if (/Mos đky/.test(e.message)) {
            const b = document.createElement('button');
            b.className = 'btn btn-primary btn-sm'; b.type = 'button'; b.style.marginLeft = '10px';
            b.textContent = '➕ Tạo thẻ "Mos đky" từ "Data form"';
            b.addEventListener('click', async function () {
              busy(b, true, 'Đang tạo...');
              try { const c = await WCB.call('mregCreateSrc', { id: id }); toast(c.message, 'success'); await reload(); }
              catch (err) { toast(err.message, 'error'); busy(b, false); }
            });
            $('mrErr').appendChild(b);
          }
          $('mrErr').classList.remove('hidden');
          if (!D) $('mrBody').innerHTML = '';
        }
      }
      $('mrBack').addEventListener('click', async function () {
        if (EDIT && !(await okToLeave())) return;
        EDIT = null; $('mrSplit').classList.remove('open'); $('mrFormDetail').classList.add('hidden');
        D = null; GROUP = ''; showFiles();
      });
      $('mrGearBtn').addEventListener('click', function () { $('mrGearP').classList.toggle('hidden'); });
      ctx.on(document, 'click', function (e) { if (!e.target.closest('#mrGearBtn')) $('mrGearP').classList.add('hidden'); });
      $('mrCfgBtn').addEventListener('click', function () { if (S.fileId) openCfg(S.fileId); });
      $('mrReload').addEventListener('click', async function () { const b = this; busy(b, true); await reload(true); busy(b, false); toast('Đã tải lại từ Google Sheet.', 'info'); });

      $('mrSideTabs').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-side]'); if (!b) return;
        if (EDIT && !(await okToLeave())) return;
        if (lichDirty() && b.dataset.side !== S.side && !await HOI.hoi('Lịch thi của ' + SIDES[S.side] + ' có thay đổi CHƯA LƯU. Bỏ các thay đổi đó?')) return;
        if (EDIT) { EDIT = null; $('mrSplit').classList.remove('open'); $('mrFormDetail').classList.add('hidden'); }
        S.side = b.dataset.side; SEL = {}; GROUP = ''; SHOWN = PAGE_SIZE; renderAll();
      });
      $('mrSubTabs').addEventListener('click', function (e) {
        const b = e.target.closest('[data-tab]'); if (!b) return;
        S.tab = b.dataset.tab; renderAll();
      });
      // Thu gọn từng khung bên phải thành biểu tượng (máy nhớ lựa chọn). Thu gọn cả hai -> danh sách rộng gần hết màn hình
      let sideOff = lsGet('thk_mr_side') === '0', todoOff = lsGet('thk_mr_todo') === '0';
      function syncSide() {
        $('mrPOver').classList.toggle('hidden', sideOff); $('mrSideOn').classList.toggle('hidden', !sideOff);
        $('mrTodo').classList.toggle('hidden', todoOff); $('mrTodoOn').classList.toggle('hidden', !todoOff);
        $('mrSplit').classList.toggle('noside', sideOff && todoOff);
      }
      function setSide(off) { sideOff = off; lsSet('thk_mr_side', off ? '0' : '1'); syncSide(); }
      function setTodo(off) { todoOff = off; lsSet('thk_mr_todo', off ? '0' : '1'); syncSide(); }
      syncSide();
      $('mrTodoOn').addEventListener('click', function () { setTodo(false); });
      $('mrSideOn').addEventListener('click', function () { setSide(false); });

      // Khu vực theo file đang mở
      function sideIds() { return (D && D.sides ? D.sides.map(function (x) { return x.id; }) : ['HN', 'HCM']); }
      function applySides() {
        const list = D.sides || [{ id: 'HN', label: 'Hà Nội' }, { id: 'HCM', label: 'TP. Hồ Chí Minh' }];
        Object.keys(SIDES).forEach(function (k) { delete SIDES[k]; });
        list.forEach(function (x) { SIDES[x.id] = shortArea(x.label); SMODE[x.id] = x.mode || (x.id === 'APD' ? 'ngay' : 'ca'); });
        if (!SIDES[S.side]) S.side = list[0].id;
        applySubjects(D.cat);
        applyLangs(D.cat);
      }
      // Ngôn ngữ thi: 'TV (Tiếng Việt)' -> LANG.TV = 'Tiếng Việt'. Tên chỉ khác chữ hoa thì giữ tên có sẵn
      function langSplit(t) { const m = String(t).match(/^\s*([^\s(]+)\s*(?:\((.*)\))?\s*$/); return m ? [m[1].toUpperCase(), (m[2] || '').trim()] : null; }
      function applyLangs(cat) {
        const L = {};
        ((cat && cat.langs) || []).map(langSplit).forEach(function (x) {
          if (!x) return;
          const df = LANG0[x[0]];
          L[x[0]] = !x[1] || (df && df.toLowerCase() === x[1].toLowerCase()) ? (df || x[0]) : x[1];
        });
        if (!Object.keys(L).length) Object.assign(L, LANG0);
        Object.keys(LANG).forEach(function (k) { delete LANG[k]; });
        Object.assign(LANG, L);
        const sel = $('mrDLang');
        if (sel) sel.innerHTML = Object.keys(LANG).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k + (LANG[k] !== k ? ' · ' + LANG[k] : '')) + '</option>'; }).join('');
        if (sel && EDIT) sel.value = LANG[EDIT.rec.lang] ? EDIT.rec.lang : Object.keys(LANG)[0];
      }
      // Môn của bảng mã. Có cài ở ⚙️ Cài đặt chung -> đúng danh sách đã cài; chưa cài -> 6 môn MOS + môn thêm trong Hạng Mục (vd GEN AI)
      function applySubjects(cat) {
        Object.keys(SUBJ).forEach(function (k) { delete SUBJ[k]; });
        Object.keys(KIND).forEach(function (k) { delete KIND[k]; });
        Object.keys(KW).forEach(function (k) { delete KW[k]; });
        if (cat && cat.cfg) {
          (cat.subjects || []).forEach(function (x) { if (!x.code) return; SUBJ[x.code] = x.name || x.code; KIND[x.code] = x.kind || 'mos'; if (x.kw) KW[x.code] = x.kw; });
        } else {
          Object.assign(SUBJ, MOS6);
          ((cat && cat.subjects) || []).forEach(function (x) { if (x.code && !MOS6[x.code]) SUBJ[x.code] = x.name || x.code; });
        }
        FEE_DEADLINE_DAYS = (cat && Number(cat.feeDays)) || 12;
      }
      function renderAll() {
        if (!D) return;
        $('mrSheetLink').href = D.file.url;
        applySides();
        buildRows();
        const vis = function (side) { return ROWS[side].filter(function (r) { return !r.rec.hidden; }).length; };
        $('mrSideTabs').innerHTML = sideIds().map(function (id) {
          return '<button class="mr-segb' + (id === S.side ? ' active' : '') + '" data-side="' + esc(id) + '" type="button" title="' + esc(MODE_NAME[modeOf(id)]) + '">' + esc(SIDES[id]) + ' <em>' + vis(id) + '</em>' + (nNew(id) ? '<span class="mr-newtag">' + nNew(id) + ' mới</span>' : '') + '</button>';
        }).join('');
        $('mrTnS').textContent = vis(S.side);
        $('mrTnL').textContent = lichOf(S.side).length || '';
        if (S.tab === 'lich') { S.tab = 'slots'; lichOpen = true; }   // "Ngày thi" nay nằm chung tab Lịch & ca thi
        $('mrTnO').textContent = offOf('').length || '';
        ROOT.querySelectorAll('#mrSubTabs [data-tab]').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === S.tab); });
        $('mrSplit').classList.toggle('hidden', S.tab !== 'students');
        $('mrPSlots').classList.toggle('hidden', S.tab !== 'slots');
        $('mrPLich').classList.toggle('hidden', S.tab !== 'slots');
        $('mrPOff').classList.toggle('hidden', S.tab !== 'official');
        renderDateFilter();
        if (S.tab === 'students') { renderStudents(); renderOver(); }
        if (S.tab === 'slots') { renderSlots(); renderLich(); }
        if (S.tab === 'official') renderOfficial();
      }

      /* ================= BẢNG HỌC VIÊN ================= */
      function renderDateFilter() {
        const sel = $('mrFD');
        const keep = sel.value;
        sel.innerHTML = '<option value="">Mọi ngày xếp</option>' + lichOf(S.side).map(function (e) {
          return '<option value="' + esc(e.date) + '">Xếp ngày ' + esc(e.date) + '</option>';
        }).join('');
        sel.value = keep;
      }
      function isSched(r) { const us = unitsOf(r.side); return activeSubs(r.rec).every(function (x) { return x.date && x.ca && us.indexOf(x.ca) >= 0; }); }
      function has(r, lv) { return r.f.some(function (x) { return x.lv === lv; }); }
      // Còn thiếu gì: dùng chung cho bộ lọc và "Việc cần xử lý" (bỏ qua người hủy thi hết)
      function lacks(r, what) {
        if (!activeSubs(r.rec).length) return false;
        if (what === 'nofee') return r.fee === 'Chưa có';
        if (what === 'partfee') return r.fee !== 'Chưa có' && r.fee !== 'Đủ lệ phí';
        if (what === 'nobill') return !r.s.billLink;
        if (what === 'nocode') return !hasCode(r.rec);
        if (what === 'nozalo') return !r.rec.zaloOk;
        return false;
      }
      /* Ai đã được cấp mã: dò SĐT / email trong lịch sử cấp của mục 🔑 Mã kích hoạt, hoặc ô tích "Đã cấp mã" */
      function codeText0(t) { return String(t || '').toLowerCase().replace(/[\s.\-]/g, ''); }
      function setCodeLog(mos) {
        // Chỉ tính mã của môn thi MOS (nhóm MOS, từ khóa ở ⚙️ Cài đặt chung, môn thêm như GEN AI); không tính mã ôn thi
        const ok = {}, words = Object.keys(KW).map(function (k) { return KW[k]; }).concat(Object.keys(SUBJ).filter(function (k) { return !MOS6[k]; }))
          .map(function (w) { return codeText0(w); }).filter(Boolean);
        ((mos && mos.subjects) || []).forEach(function (x) {
          const n = codeText0(x.name);
          ok[x.name] = (x.group || (/\bMOS\b/i.test(x.name) ? 'MOS' : 'Khác')) === 'MOS' || words.some(function (w) { return n.indexOf(w) >= 0; });
        });
        CACHE.codeLog = { at: Date.now(), txt: ((mos && mos.history) || []).filter(function (h) { return ok[h.subject]; }).map(function (h) { return codeText0(h.to); }).join('\n') };
      }
      function codeFound(rec) {
        const L = CACHE.codeLog; if (!L || !L.txt) return false;
        const ph = String(rec.phone || '').replace(/\D/g, '').replace(/^0+/, ''), em = codeText0(rec.email);
        return (ph.length >= 9 && L.txt.indexOf(ph) >= 0) || (em.length > 5 && L.txt.indexOf(em) >= 0);
      }
      function hasCode(rec) { return !!rec.codeOk || codeFound(rec); }
      async function loadCodeLog(force) {
        if (!force && CACHE.codeLog && Date.now() - CACHE.codeLog.at < 5 * 60 * 1000) return;
        try { setCodeLog((await WCB.call('mosOverview')).mos); }
        catch (e) { CACHE.codeLog = { at: Date.now(), txt: '', err: e.message }; }
        if (D && S.tab === 'students') { renderStudents(); renderTodo(); if (EDIT) syncCode(); }
      }
      /* ================= MÀU ĐÁNH DẤU + CHƯA ĐỌC (thẻ "thk dấu" trong file, MosReg.gs 2.6) ================= */
      let KEEP = {};   // bạn vừa đọc xong khi đang lọc "chưa đọc": vẫn để trong danh sách để bấm bạn kế tiếp được
      function markRow(key) { return (D && D.marks && D.marks[key]) || {}; }
      function markOf(r) { return markRow(r.s.key).c || ''; }
      function isNew(r) { return !!(D && D.marks) && !r.rec.hidden && !markRow(r.s.key).r; }
      function nNew(side) { return ROWS[side].filter(isNew).length; }
      // p = { c: mã màu hoặc '' } và / hoặc { r: 1 đã đọc, 0 chưa đọc }. Hiện ngay, lưu vào Google Sheet sau.
      async function setMark(keys, p) {
        if (!D || !keys.length) return false;
        if (!D.marks) { if (p.c != null) toast('Chưa tô màu được. Hãy cập nhật MosReg.gs bản 2.6 trong Apps Script.', 'error'); return false; }
        const data = D, old = {};
        keys.forEach(function (k) {
          old[k] = data.marks[k];
          if (p.r && !(old[k] || {}).r) KEEP[k] = 1;
          data.marks[k] = Object.assign({}, old[k], p);
        });
        renderAll();
        try { await WCB.call('mregMark', Object.assign({ id: data.file.id, keys: keys }, p)); return true; }
        catch (err) {
          keys.forEach(function (k) { if (old[k]) data.marks[k] = old[k]; else delete data.marks[k]; });
          if (D === data) renderAll();
          toast('Chưa lưu được dấu màu / đã đọc: ' + err.message, 'error');
          return false;
        }
      }
      function markRead(keys) {
        keys = keys.filter(function (k) { return BYKEY[k] && D.marks && !markRow(k).r; });
        if (keys.length) setMark(keys, { r: 1 });
      }
      // Bảng chọn màu nổi cạnh nút vừa bấm
      let PAL = null;
      function closePal() { if (PAL) { PAL.remove(); PAL = null; } }
      function openPal(btn, keys, one) {
        closePal();
        const cur = one ? markOf(one) : null, el = document.createElement('div');
        el.className = 'mr-pal';
        el.innerHTML = '<b>' + (one ? esc(one.rec.name || 'Học viên') : 'Tô màu ' + keys.length + ' bạn đã chọn') + '</b><div class="row">' + MARK_COLORS.map(function (c) {
          return '<button type="button" class="c' + (cur === c[0] ? ' on' : '') + '" data-c="' + c[0] + '" style="background:' + c[2] + '" title="' + esc(c[1]) + '" aria-label="' + esc(c[1]) + '"></button>';
        }).join('') + '</div>' + (cur !== '' ? '<button type="button" class="t" data-c="">✖ Bỏ màu</button>' : '') +
          (one && D.marks && !isNew(one) && !one.rec.hidden ? '<button type="button" class="t" data-unread="1">🟠 Đánh dấu là chưa đọc</button>' : '');
        document.body.appendChild(el); PAL = el; el.y0 = window.scrollY;
        const b = btn.getBoundingClientRect(), h = el.offsetHeight, w = el.offsetWidth;
        el.style.left = Math.max(8, Math.min(b.left, innerWidth - w - 8)) + 'px';
        el.style.top = (b.bottom + 6 + h > innerHeight ? Math.max(8, b.top - h - 6) : b.bottom + 6) + 'px';
        el.addEventListener('click', function (e) {
          const x = e.target.closest('button'); if (!x) return;
          closePal();
          if (x.dataset.unread) { KEEP = {}; setMark(keys, { r: 0 }); return; }
          if (!one) SEL = {};
          setMark(keys, { c: x.dataset.c, r: 1 });      // đã tô màu tức là đã xem
        });
      }
      ctx.on(document, 'click', function (e) { if (PAL && !e.target.closest('.mr-pal, [data-mark], #mrMarkSel')) closePal(); });
      ctx.on(window, 'scroll', function () { if (PAL && Math.abs(window.scrollY - PAL.y0) > 30) closePal(); });
      $('mrMarkSel').addEventListener('click', function () { openPal(this, Object.keys(SEL).filter(function (k) { return BYKEY[k]; }), null); });
      $('mrReadAll').addEventListener('click', async function () {
        const keys = ROWS[S.side].filter(isNew).map(function (r) { return r.s.key; });
        if (keys.length && await HOI.hoi('Đánh dấu ' + keys.length + ' bạn mới ở ' + SIDES[S.side] + ' là ĐÃ ĐỌC?')) markRead(keys);
      });

      function filtered() {
        if (GROUP) {
          const g = BYKEY[GROUP] ? BYKEY[GROUP].group : '';
          return [].concat.apply([], sideIds().map(function (x) { return ROWS[x]; })).filter(function (r) { return r.group === g && !r.rec.hidden; });
        }
        const q = $('mrQ').value.trim();
        const f = $('mrF').value;
        const fd = $('mrFD').value;
        if (f !== 'unread') KEEP = {};
        let list = ROWS[S.side].filter(function (r) {
          if (f === 'hidden') { if (!r.rec.hidden) return false; }
          else if (r.rec.hidden) return false;
          if (q) {
            const t = [r.rec.name, r.rec.phone, r.rec.cccd, r.rec.email, r.rec.zalo, r.rec.work, r.s.formEmail].join(' ');
            if (!TIM.khop(t, q)) return false;
          }
          if (f === 'unread' && !isNew(r) && !KEEP[r.s.key]) return false;
          if (f.indexOf('mk_') === 0 && markOf(r) !== f.slice(3)) return false;
          if (f === 'r' || f === 'p') { if (!has(r, f)) return false; }
          if (f === 'err' && !has(r, 'r') && !has(r, 'p')) return false;
          if (f === 'unsched' && isSched(r)) return false;
          if (f === 'sched' && (!isSched(r) || !activeSubs(r.rec).length)) return false;
          if (f === 'paid' && r.fee !== 'Đủ lệ phí') return false;
          if (f === 'unpaid' && (r.fee === 'Đủ lệ phí' || allCancel(r.rec))) return false;
          if ((f === 'nofee' || f === 'partfee' || f === 'nobill' || f === 'nocode' || f === 'nozalo') && !lacks(r, f)) return false;
          if (f === 'hascode' && !hasCode(r.rec)) return false;
          if (f === 'retake' && !r.rec.retake) return false;
          if (f === 'cancel' && !allCancel(r.rec) && !anyMove(r.rec)) return false;
          if (f === 'edited' && !r.ed.length && !r.saved) return false;
          if (fd && !r.rec.subs.some(function (x) { return x.date === fd; })) return false;
          return true;
        });
        if ($('mrSort').value === 'new') {   // mới đăng ký lên đầu (không đọc được giờ thì xuống cuối)
          const tk = function (r) { const t = tsKey(r.s.ts); return t === 'z' ? '' : t; };
          list = list.slice().sort(function (a, b) { const x = tk(a), y = tk(b); return x === y ? b.i - a.i : (x < y ? 1 : -1); });
        }
        if (f === 'p' || f === 'err') {   // dòng trùng nằm cạnh nhau
          const first = {};
          ROWS[S.side].forEach(function (r) { if (first[r.group] == null) first[r.group] = r.i; });
          list = list.slice().sort(function (a, b) { return ((first[a.group] || a.i) - (first[b.group] || b.i)) || (a.i - b.i); });
        }
        return list;
      }
      function subChips(rec) {
        return rec.subs.map(function (x) {
          const cls = !SUBJ[x.mon] ? ' bad' : (x.tt === 'TL' ? ' tl' : '') + (x.ttThi === CANCEL ? ' huy' : '');
          const title = (SUBJ[x.mon] || x.mon) + ' · ' + (TT[x.tt] || 'chưa rõ') + (x.ttThi && x.ttThi !== TT[x.tt] ? ' · ' + x.ttThi : '');
          return '<span class="mr-sub' + cls + '" title="' + esc(title) + '">' + esc(x.mon) + '·' + esc(x.tt || '?') + '</span>';
        }).join('') + '<span class="mr-sub lang' + (LANG[rec.lang] ? '' : ' bad') + '" title="' + esc(LANG[rec.lang] || 'Ngôn ngữ sai / chưa rõ') + '">' + esc(rec.lang || '?') + '</span>';
      }
      function slotLines(rec) {
        const T = catCaTime();
        return rec.subs.filter(function (x) { return SUBJ[x.mon]; }).map(function (x) {
          if (x.ttThi === CANCEL) return '<span class="mr-slot none">' + esc(x.mon) + ': hủy</span>';
          if (!x.date || !x.ca) return '<span class="mr-slot none">' + esc(x.mon) + ': ' + (x.ttThi === MOVE ? '↻ chờ dời' : '—') + '</span>';
          return '<span class="mr-slot" title="' + esc(x.date + (x.ca !== DAY_CA ? ' · ' + unitLong(x.ca) : '') + (x.ttThi === MOVE ? ' · Đã dời lịch' : '')) + '">' +
            esc(x.mon) + ': <b>' + esc(shortDate(x.date)) + (isHourCa(x.ca) ? ' ' + esc(x.ca) : (x.ca === 'SA' ? ' sáng' : x.ca === 'CH' ? ' chiều' : '')) + '</b>' + (x.ttThi === MOVE ? ' ↻' : '') + '</span>';
        }).join('');
      }
      function tagsOf(r, showSide) {
        const t = [];
        if (showSide) t.push('<span class="mr-tag sd">' + esc(r.side) + '</span>');
        if (r.rec.retake) t.push('<span class="mr-tag re" title="Đăng ký thi lại, không tính trùng">🔁 Thi lại</span>');
        if (allCancel(r.rec)) t.push('<span class="mr-tag cx">❌ Hủy thi</span>');
        else if (anyMove(r.rec)) t.push('<span class="mr-tag mv">↻ Dời lịch</span>');
        if (hasCode(r.rec)) t.push('<span class="mr-tag cd" title="Đã cấp mã kích hoạt">🔑 Có mã</span>');
        if (r.rec.hidden) t.push('<span class="mr-tag hd">🙈 Đã ẩn</span>');
        return t.join('');
      }
      function renderStudents() {
        const rows = ROWS[S.side].filter(function (r) { return !r.rec.hidden; });
        const list = filtered();
        const f = $('mrF').value;
        const nHidden = ROWS[S.side].length - rows.length;
        const nRetake = rows.filter(function (r) { return r.rec.retake; }).length;
        // Chip trạng thái = bộ lọc (chấm màu khớp vạch màu ở mép trái dòng)
        const chip = function (color, fv, text, n) { return '<span class="mr-chip' + (f === fv && !GROUP ? ' on' : '') + '" data-filter="' + fv + '">' + (color ? '<i class="dot" style="background:' + color + '"></i>' : '') + text + (n != null ? ' <b>' + n + '</b>' : '') + '</span>'; };
        $('mrStats').innerHTML =
          '<span class="mr-chip' + (!f && !GROUP ? ' on' : '') + '" data-filter=""><b>' + rows.length + '</b> học viên</span>' +
          (nNew(S.side) || f === 'unread' ? chip(NEW_COLOR[0], 'unread', 'Mới, chưa đọc', nNew(S.side)) : '') +
          MARK_COLORS.map(function (c) { const n = rows.filter(function (r) { return markOf(r) === c[0]; }).length; return n || f === 'mk_' + c[0] ? chip(c[2], 'mk_' + c[0], c[1], n) : ''; }).join('') +
          chip('#10b981', 'paid', 'Đủ lệ phí', rows.filter(function (r) { return r.fee === 'Đủ lệ phí'; }).length) +
          (nRetake ? chip('#d97706', 'retake', 'Thi lại', nRetake) : '') +
          (nHidden ? chip('#94a3b8', 'hidden', 'Đã ẩn', nHidden) : '') +
          (Object.keys(SEL).length ? '<span class="mr-chip on">☑ Đang chọn <b>' + Object.keys(SEL).length + '</b></span>' : '');
        const loc = !!(f || $('mrQ').value.trim() || $('mrFD').value || GROUP);
        if (loc) $('mrStats').innerHTML += '<span class="mr-chip">🔎 Thấy <b>' + list.length + '</b></span>';
        $('mrClear').disabled = !loc && !Object.keys(SEL).length;
        renderTodo();
        $('mrReadAll').classList.toggle('hidden', f !== 'unread' || !nNew(S.side));
        $('mrMarkSel').classList.toggle('hidden', !Object.keys(SEL).length);
        $('mrMarkSel').textContent = '🎨 Tô màu (' + Object.keys(SEL).length + ')';
        $('mrHideSel').classList.toggle('hidden', !Object.keys(SEL).length);
        $('mrCodeSel').classList.toggle('hidden', f !== 'nocode' || !Object.keys(SEL).length);
        $('mrCodeSel').textContent = '✅ Đã cấp mã (' + Object.keys(SEL).length + ')';
        $('mrHideSel').textContent = f === 'hidden' ? '👁 Hiện lại hàng đã chọn' : '🙈 Ẩn (' + Object.keys(SEL).length + ')';

        const gb = $('mrGroupBar');
        if (GROUP && BYKEY[GROUP]) {
          gb.innerHTML = '🟣 Đang xem nhóm đăng ký trùng với <b>' + esc(BYKEY[GROUP].rec.name) + '</b> (' + list.length + ' hàng). Sửa thông tin, tick 🔁 Thi lại hoặc 🙈 ẩn hàng thừa.' +
            '<button class="btn btn-ghost btn-sm" type="button" id="mrGroupOff">✖ Bỏ lọc</button>';
          gb.classList.remove('hidden');
        } else gb.classList.add('hidden');
        // Đang lọc 1 ngày thi -> nút xử lý cả ngày (bên tổ chức hủy / đổi ngày)
        const fdv = $('mrFD').value, db = $('mrDayBar');
        if (fdv && !GROUP) {
          const its = dayItems(fdv);
          const nst = Object.keys(its.reduce(function (a, x) { a[x.r.s.key] = 1; return a; }, {})).length;
          const nPick = pickedOn(fdv).length;
          db.innerHTML = '📅 Ngày <b>' + esc(weekday(fdv)) + ', ' + esc(fdv) + '</b>: ' + nst + ' học viên · ' + its.length + ' môn đã xếp.' +
            '<span style="flex:1"></span>' +
            (nst ? (nPick ? '<button class="btn btn-primary btn-sm" type="button" data-day="pick">↪ Dời ' + nPick + ' bạn đã chọn</button>'
              : '<span class="mr-note giai-thich">Tích ô đầu dòng để dời từng bạn</span>') +
              '<button class="btn btn-ghost btn-sm" type="button" data-day="all">↪ Dời cả ngày</button>' : '') +
            '<button class="btn btn-ghost btn-sm" type="button" data-day="new">➕ Dời sang ngày thi mới</button>' +
            '<button class="btn btn-danger btn-sm" type="button" data-day="cancel">❌ Hủy toàn bộ ca đã xếp</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-day="official">📋 Đưa vào DS chính thức</button>' +
            (offOf(fdv).length ? '<span class="mr-chip g" title="Đã có trong danh sách chính thức">✅ Đã có trong DS (' + offOf(fdv).length + ')</span>' : '');
          db.classList.remove('hidden');
        } else db.classList.add('hidden');
        renderDue(GROUP || EDIT ? '' : fdv);

        const compact = !!EDIT;
        const cols = compact
          ? [[30, '<input type="checkbox" id="mrAll" title="Chọn tất cả đang hiện">'], ['auto', 'Học viên'], [f === 'nocode' || f === 'hascode' ? 146 : 84, '']]
          : [[30, '<input type="checkbox" id="mrAll" title="Chọn tất cả đang hiện">'], ['25%', 'Học viên'], ['18%', 'Liên hệ'], ['25%', 'Đăng ký'],
             ['15%', 'Xếp lịch'], ['17%', 'Lệ phí'], [f === 'nocode' || f === 'hascode' ? 124 : 76, '']];
        $('mrCols').innerHTML = cols.map(function (c) { return '<col style="width:' + c[0] + (typeof c[0] === 'number' ? 'px' : '') + '">'; }).join('');
        $('mrHeadRow').innerHTML = cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('');
        const body = $('mrBody');
        if (!list.length) {
          body.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--text-soft)">' + (ROWS[S.side].length ? 'Không có học viên nào khớp bộ lọc.' : 'Chưa có học viên ở ' + SIDES[S.side] + '.') + '</td></tr>';
          $('mrMoreRow').classList.add('hidden');
          return;
        }
        const cross = !!GROUP, byNew = $('mrSort').value === 'new';
        body.innerHTML = list.slice(0, SHOWN).map(function (r) {
          const rec = r.rec, s = r.s;
          const amt = Number(rec.bill) || 0;
          const dl = isPaid(rec) ? null : feeDeadline(rec);
          // Bấm vào ô tích HOẶC bấm vào tên zalo đều tích / bỏ tích được
          const zaloLine = '<label class="mr-zl" title="Bấm để đánh dấu tên zalo"><input type="checkbox" data-zalo="1"' + (rec.zaloOk ? ' checked' : '') + ' style="vertical-align:-2px;margin:0 4px 0 0">' +
              '<span class="zl' + (rec.zaloOk ? ' on' : '') + '">' + esc(rec.zalo || '—') + '</span></label> ';
          const st = allCancel(rec) ? 'cx' : has(r, 'r') ? 'err' : has(r, 'p') ? 'dup' : isSched(r) && activeSubs(rec).length ? 'ok' : (activeSubs(rec).some(function (x) { return x.date && x.ca; }) ? 'part' : 'none');
          const cls = ' st-' + st + (rec.hidden ? ' is-hidden' : '') + (allCancel(rec) ? ' is-cancel' : '') + (EDIT && EDIT.s.key === s.key ? ' cur' : '') + (isNew(r) ? ' is-new' : '');
          const mc = MARK_COLORS.find(function (c) { return c[0] === markOf(r); });
          const trTag = '<tr data-key="' + esc(s.key) + '" class="' + cls + (mc ? ' mk' : '') + '"' + (mc ? ' style="--mkc:' + mc[2] + ';--mkb:' + mc[3] + '"' : '') + '>';
          const dup = has(r, 'p');
          const cName = '<td' + (rec.zaloOk ? ' class="bg-zl"' : dup && compact ? ' class="bg-dup"' : '') + '><div class="c3"><div class="nm" title="' + esc(rec.name) + '">' + (isNew(r) ? '<span class="mr-newtag" title="Học viên mới, bạn chưa mở xem">Mới</span>' : '') + mk(r, 'name', esc(rec.name || '(chưa có tên)')) + (r.ed.length ? '<span class="mr-ed" title="Đã sửa: ' + esc(r.ed.join(', ')) + '">✏️</span>' : '') + '</div>' +
              '<div class="sm l1">#' + r.i + (byNew ? ' · <b title="Đăng ký lúc ' + esc(s.ts) + '">' + esc(tsShort(s.ts)) + '</b>' : '') + ' · ' + mk(r, 'gender', esc(rec.gender || '?')) + ' · ' + mk(r, 'dob', esc(rec.dob || '?')) + (compact ? ' · ' + mk(r, 'phone', esc(rec.phone || '—')) : '') + '</div>' +
              '<div class="sm l1">' + (compact ? '' : zaloLine) + tagsOf(r, cross) + '</div></div></td>';
          // Lọc "Chưa cấp mã": nút xác nhận đã cấp ở ngoài web. Lọc "Đã cấp mã": bỏ được phần tự đánh dấu
          const codeBtn = f === 'nocode' ? '<button type="button" class="mr-codebtn" data-gave="1" title="Tôi đã cấp mã cho bạn này ở ngoài web">✅ Đã cấp</button>'
            : f === 'hascode' && rec.codeOk && !codeFound(rec) ? '<button type="button" class="mr-codebtn undo" data-gave="0" title="Bỏ đánh dấu đã cấp mã">↩ Bỏ đánh dấu</button>' : '';
          const cAct = '<td>' + (codeBtn ? '<div style="display:flex;justify-content:flex-end;margin-bottom:4px">' + codeBtn + '</div>' : '') + '<div class="mr-act' + (codeBtn ? '' : ' sq') + '">' +
              '<button type="button" data-phone="1" title="Sao chép số điện thoại">📞</button>' +
              '<button type="button" data-img="1" title="Sao chép ẢNH thông tin học viên (dán vào Zalo)">🖼</button>' +
              '<button type="button" data-copy="1" title="Sao chép thông tin đầy đủ để nhắn tin">📋</button>' +
              '<button type="button" data-hide="1" title="' + (rec.hidden ? 'Hiện lại hàng này' : 'Ẩn hàng này (bỏ qua)') + '">' + (rec.hidden ? '👁' : '🙈') + '</button>' +
            '</div></td>';
          const cSel = '<td><input type="checkbox" data-sel="' + esc(s.key) + '"' + (SEL[s.key] ? ' checked' : '') + '><button type="button" class="mr-dot' + (mc ? ' on' : '') + '" data-mark="1" title="' + (mc ? 'Đang đánh dấu: ' + esc(mc[1]) + '. Bấm để đổi' : 'Bấm để đánh dấu màu') + '" aria-label="Đánh dấu màu"></button></td>';
          if (compact) return trTag + cSel + cName + cAct + '</tr>';
          return trTag + cSel + cName +
            '<td' + (dup ? ' class="bg-dup"' : '') + '><div class="c3"><div class="mono">' + mk(r, 'phone', esc(rec.phone || '—')) + '</div><div class="mono sm">' + mk(r, 'cccd', esc(rec.cccd || '—')) + '</div>' +
              '<div class="sm l1" title="' + esc(rec.email) + '">' + mk(r, 'email', esc(rec.email || '—')) + '</div></div></td>' +
            '<td><div class="c3" title="' + esc(rec.lich ? 'Đã đổi. Trên form: ' + (s.lichDK || 'trống') : s.lichDK) + '">' + subChips(rec) + '<div class="mr-ldk">' + (rec.lich ? '✎ ' : '') + esc(dkOf(s, rec) || '—') + '</div></div></td>' +
            '<td><div class="c3">' + slotLines(rec) + '</div></td>' +
            '<td><div class="c3"><div class="l1"><b style="font-size:12px">' + money(amt) + '</b>' + (dl ? ' <span class="mr-due' + (dl.over ? ' over' : '') + '" title="Hạn chót hoàn thành lệ phí">· hạn ' + esc(dl.text.slice(0, 5)) + '</span>' : '') + '</div>' +
              (r.fee ? '<div><span class="fee-b ' + feeClass(r.fee) + '">' + esc(r.fee) + '</span></div>' : '<div></div>') +
              (s.billLink ? '<div><span class="mr-billlink" data-bill="1">🧾 Xem bill</span></div>' : '<div class="sm"><span class="mr-billlink" data-askbill="1" title="Chưa có bill. Bấm để sao chép tin nhắn nhờ học viên gửi bill.">📋 Chưa bill</span></div>') + '</div></td>' +
            cAct + '</tr>';
        }).join('');
        $('mrMoreRow').classList.toggle('hidden', list.length <= SHOWN);
        $('mrMore').textContent = 'Xem thêm (còn ' + Math.max(0, list.length - SHOWN) + ')';
        $('mrAll').checked = list.length > 0 && list.every(function (r) { return SEL[r.s.key]; });
      }
      $('mrSort').value = lsGet('thk_mr_sort') === 'new' ? 'new' : '';
      $('mrSort').addEventListener('change', function () { lsSet('thk_mr_sort', this.value); SHOWN = PAGE_SIZE; renderStudents(); });
      function tsShort(ts) { const m = String(ts).match(/(\d{1,2})\/(\d{1,2})(?:\/\d{4})?\s+(\d{1,2}):(\d{2})/); return m ? pad2(m[1]) + '/' + pad2(m[2]) + ' ' + pad2(m[3]) + ':' + m[4] : '?'; }

      /* ================= 📣 THÔNG BÁO HẠN CHỐT LỆ PHÍ (hiện khi lọc 1 ngày thi) ================= */
      const DUES = {};        // nội dung đang sửa theo khu vực + ngày thi (chỉ giữ tới khi tải lại trang)
      let dueShown = '', dueOpen = lsGet('thk_mr_due') !== '0';
      function tplOf(k) { return (D && D.tpl && D.tpl[k]) || (k === 'due' ? DUE_TPL : BILL_TPL); }
      function fillTpl(t, v) { return String(t).replace(/\{(\w+)\}/g, function (a, k) { return v[k] != null ? v[k] : a; }); }
      function toDate(t) { const m = String(t).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
      function dmy(d) { return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(); }
      function dayGap(exam, due) { return Math.round((toDate(exam) - toDate(due)) / 864e5); }
      function dueVars(exam, due) {
        const p = D.cat.places && D.cat.places[S.side];
        const low = function (t) { const w = weekday(t); return w.charAt(0).toLowerCase() + w.slice(1); };
        return { ngay_thi: exam, thu: low(exam), han_chot: low(due) + ', ngày ' + due, khu_vuc: (p && p.name) || SIDES[S.side] };
      }
      function dueState(exam) {
        const k = [S.fileId, S.side, exam].join('|');
        if (!DUES[k]) { const d = toDate(exam); d.setDate(d.getDate() - FEE_DEADLINE_DAYS); DUES[k] = { exam: exam, due: dmy(d), text: '', auto: true }; }
        const x = DUES[k];
        if (x.auto) { const d = toDate(exam); d.setDate(d.getDate() - FEE_DEADLINE_DAYS); x.due = dmy(d); }
        return x;
      }
      function dueText(x) { return x.text || fillTpl(tplOf('due'), dueVars(x.exam, x.due)); }
      function renderDue(exam) {
        const box = $('mrDueBox');
        if (!exam || !toDate(exam)) { box.classList.add('hidden'); dueShown = ''; return; }
        const x = dueState(exam), gap = dayGap(exam, x.due);
        const now = new Date(); now.setHours(0, 0, 0, 0);
        const miss = ROWS[S.side].filter(function (r) { return !r.rec.hidden && r.fee !== 'Đủ lệ phí' && !allCancel(r.rec) && r.rec.subs.some(function (y) { return y.date === exam && y.ttThi !== CANCEL; }); }).length;
        const sig = JSON.stringify([S.side, x, FEE_DEADLINE_DAYS, tplOf('due'), miss, dueOpen]);
        box.classList.remove('hidden');
        if (sig === dueShown) return;            // không vẽ lại khi đang gõ
        dueShown = sig;
        const iso = x.due.split('/').reverse().join('-');
        box.innerHTML = '<div class="mr-due-h"><b class="t">📣 Thông báo hạn chốt lệ phí</b>' +
          '<label>Hạn chốt <input type="date" data-due="date" value="' + esc(iso) + '"></label>' +
          '<span class="mr-note">trước <b>' + gap + '</b> ngày' + (toDate(x.due) < now ? ' · <span style="color:#b91c1c;font-weight:700">đã qua hạn</span>' : '') + '</span>' +
          (gap !== FEE_DEADLINE_DAYS && gap > 0 && gap <= 60 ? '<span class="mr-link" data-due="days">💾 Dùng ' + gap + ' ngày cho mọi ngày thi</span>' : '') +
          '<span style="flex:1"></span>' + (miss ? '<span class="mr-link" data-due="miss">💸 ' + miss + ' bạn chưa đủ lệ phí →</span>' : '<span style="color:#1f6b3d;font-weight:700">✅ Đã đủ lệ phí hết</span>') +
          '<span class="mr-link" data-due="fold">' + (dueOpen ? 'Thu gọn ▲' : 'Mở ▼') + '</span></div>' +
          (dueOpen ? '<textarea class="mr-msg" rows="11" data-due="text">' + esc(dueText(x)) + '</textarea>' +
            '<div class="mr-row"><button class="btn btn-primary btn-sm" type="button" data-due="copy">📋 Sao chép chữ</button>' +
            '<button class="btn btn-primary btn-sm" type="button" data-due="img">🖼 Sao chép ảnh</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-due="save" title="Lấy nội dung đang hiện làm mẫu cho mọi ngày thi (ngày và khu vực tự đổi theo)">💾 Lưu làm mẫu</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-due="reset" title="Bỏ phần đang sửa, lấy lại mẫu và hạn chốt chung">↺ Lấy lại mẫu</button>' +
            '<span class="mr-note">Sửa ở đây chỉ dùng cho ngày này.</span></div>' : '');
      }
      function redrawDue() { dueShown = ''; renderDue($('mrFD').value); }
      $('mrDueBox').addEventListener('input', function (e) {
        const ta = e.target.closest('[data-due="text"]'); if (!ta) return;
        const x = dueState($('mrFD').value); x.text = ta.value;
        dueShown = '';
      });
      $('mrDueBox').addEventListener('change', function (e) {
        const i = e.target.closest('[data-due="date"]'); if (!i || !i.value) return;
        const x = dueState($('mrFD').value), old = dueVars(x.exam, x.due);
        x.due = i.value.split('-').reverse().join('/'); x.auto = false;
        // Đã sửa chữ: chỉ thay ngày hạn chốt cũ trong nội dung
        if (x.text) x.text = x.text.split(old.han_chot).join(dueVars(x.exam, x.due).han_chot);
        redrawDue();
        if (dayGap(x.exam, x.due) < 0) toast('Hạn chốt đang nằm sau ngày thi, bạn kiểm tra lại nhé.', 'error');
      });
      async function saveTpl(tpl) {
        try {
          const res = await WCB.call('mregTplSave', { profile: (D.cat.profile && D.cat.profile.id) || 'CHUNG', tpl: tpl });
          D.tpl = res.tpl; if (res.tpl.feeDays) { D.cat.feeDays = res.tpl.feeDays; FEE_DEADLINE_DAYS = res.tpl.feeDays; }
          return true;
        } catch (err) { toast(/không hợp lệ/i.test(err.message) ? 'Apps Script chưa cập nhật MosReg.gs bản 2.5.' : err.message, 'error'); return false; }
      }
      $('mrDueBox').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-due]'); if (!b) return;
        const k = b.dataset.due, x = dueState($('mrFD').value);
        if (k === 'fold') { dueOpen = !dueOpen; lsSet('thk_mr_due', dueOpen ? '1' : '0'); redrawDue(); }
        if (k === 'miss') { SEL = {}; $('mrF').value = 'unpaid'; SHOWN = PAGE_SIZE; renderStudents(); }
        if (k === 'copy') { await copyText(dueText(x)); toast('Đã sao chép thông báo hạn chốt ngày thi ' + x.exam + '.', 'success'); }
        if (k === 'img') copyImage(dueCardHtml(x), b, 'Đã sao chép ảnh thông báo. Dán (Ctrl + V) vào Zalo.');
        if (k === 'reset') { x.text = ''; x.auto = true; redrawDue(); }
        if (k === 'days') {
          const n = dayGap(x.exam, x.due);
          if (!await HOI.hoi('Đổi hạn chốt lệ phí thành trước ngày thi ' + n + ' ngày cho MỌI ngày thi? (đang là ' + FEE_DEADLINE_DAYS + ' ngày)\nHạn chót trong phiếu thông tin và trang tra cứu của học viên cũng đổi theo.')) return;
          if (await saveTpl({ feeDays: n })) { x.auto = true; toast('Đã đổi hạn chốt thành trước ngày thi ' + n + ' ngày.', 'success'); renderAll(); }
        }
        if (k === 'save') {
          // Đổi ngày / khu vực đang hiện về lại chỗ trống {…} để dùng cho ngày khác
          const v = dueVars(x.exam, x.due); let t = dueText(x);
          ['han_chot', 'ngay_thi', 'khu_vuc', 'thu'].forEach(function (n) { if (v[n]) t = t.split(v[n]).join('{' + n + '}'); });
          if (!t.trim()) { toast('Nội dung đang trống.', 'error'); return; }
          if (t.indexOf('{han_chot}') < 0 && !await HOI.hoi('Nội dung không có ngày hạn chốt "' + v.han_chot + '". Vẫn lưu làm mẫu?')) return;
          busy(b, true); const ok = await saveTpl({ due: t === DUE_TPL ? '' : t }); busy(b, false);
          if (ok) { x.text = ''; redrawDue(); toast('Đã lưu làm mẫu cho mọi ngày thi.', 'success'); }
        }
      });
      /* ================= 📢 TIN LỊCH THI (gửi nhóm Zalo thường xuyên) ================= */
      let NW = null;      // { side, rules, text }  text = '' là web tự soạn
      const canNews = function () { return !!(D && D.news); };       // MosReg.gs 2.7 trở lên
      function newsPlace(side) { const p = D.cat.places && D.cat.places[side]; return (p && p.name) || SIDES[side]; }
      function isFull(side, date) {
        const u = usedCount(side); let left = 0;
        unitsOf(side).forEach(function (c) { left += Math.max(0, capOf(side, date, c) - (u[date + '|' + c] || 0)); });
        return left <= 0;
      }
      function rulesList(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
      function newsText() {
        if (NW.text) return NW.text;
        const days = comingDays(NW.side), L = [];
        const shut = days.filter(function (x) { return x.closed; }), open = days.filter(function (x) { return !x.closed; });
        if (shut.length) L.push('🔒 Đã chốt danh sách:');
        shut.forEach(function (x) { L.push('• ' + weekday(x.date) + ', ' + x.date); });
        if (shut.length && open.length) L.push('');
        if (open.length) L.push('🟢 Chưa chốt danh sách:');
        open.forEach(function (x) { L.push('• ' + weekday(x.date) + ', ' + x.date + (x.due ? ': hạn chốt ' + x.due : '') + (isFull(NW.side, x.date) ? ' (đã đủ chỗ)' : '')); });
        const rules = rulesList(NW.rules);
        const tpl = rules.length ? NEWS_TPL : NEWS_TPL.replace(/\n[^\n]*\n\{quy_tac\}\n/, '');
        return fillTpl(tpl, { khu_vuc: newsPlace(NW.side), hom_nay: dmy(new Date()), ngay_thi: L.join('\n') || 'Hiện chưa có ngày thi mới.',
          link: pubLink(), quy_tac: rules.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') });
      }
      function drawNews() {
        const days = comingDays(NW.side), used = usedCount(NW.side), ids = sideIds();
        const saved = canNews() ? D.news.rules : '';
        $('mrNwTitle').textContent = '📢 Tin lịch thi · ' + newsPlace(NW.side);
        $('mrNwBody').innerHTML =
          (ids.length > 1 ? '<div class="mr-set-tabs" style="margin-bottom:12px;display:flex;gap:6px;flex-wrap:wrap">' + ids.map(function (k) { return '<button type="button" data-nw="side" data-side="' + k + '"' + (k === NW.side ? ' class="on"' : '') + '>' + esc(SIDES[k]) + '</button>'; }).join('') + '</div>' : '') +
          (canNews() ? '' : '<div class="alert alert-error" style="margin:0 0 12px">Apps Script chưa có MosReg.gs bản 2.7: vẫn sao chép tin được, nhưng chưa lưu được quy tắc và ngày chốt tay.</div>') +
          (D.file.lookup ? '' : '<div class="alert alert-error" style="margin:0 0 12px">File này đang TẮT tra cứu, học viên sẽ không tìm được lịch thi. <button class="btn btn-primary btn-sm" type="button" data-nw="look">Bật tra cứu</button></div>') +
          '<div class="nw"><div><h4>Ngày thi sắp tới</h4><div class="nw-list">' +
          (days.map(function (x) {
            const n = unitsOf(NW.side).reduce(function (a, c) { return a + (used[x.date + '|' + c] || 0); }, 0);
            return '<div class="nw-d"><div><b>' + esc(weekday(x.date)) + ', ' + esc(x.date) + '</b><div class="mr-note">' + n + ' lượt thi đã xếp' + (x.due ? ' · hạn chốt ' + esc(x.due) : '') + (x.hand ? ' · chỉnh tay' : '') + '</div></div>' +
              '<span class="ic-st' + (x.closed ? ' x' : '') + '">' + (x.closed ? '🔒 Đã chốt' : '🟢 Chưa chốt') + '</span>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-nw="lock" data-date="' + esc(x.date) + '"' + (canNews() ? '' : ' disabled') + '>' + (x.closed ? 'Mở lại' : 'Chốt sớm') + '</button></div>';
          }).join('') || '<div class="mr-note">Chưa có ngày thi sắp tới. Thêm ở tab Lịch & ca thi.</div>') + '</div>' +
          '<div class="qt-only"><h4>📌 Quy tắc <span class="mr-note" style="font-weight:400">mỗi dòng 1 quy tắc</span></h4>' +
          '<textarea class="mr-msg" rows="7" data-nw="rules" maxlength="2500">' + esc(NW.rules) + '</textarea>' +
          '<div class="mr-row"><button class="btn btn-primary btn-sm" type="button" data-nw="save"' + (canNews() ? '' : ' disabled') + '>✔ Lưu quy tắc</button>' +
          '<span class="mr-note" id="mrNwSaved">' + newsSavedNote(saved) + '</span></div></div></div>' +
          '<div><h4>Tin gửi nhóm Zalo</h4><textarea class="mr-msg" rows="21" data-nw="text">' + esc(newsText()) + '</textarea>' +
          '<div class="mr-row"><button class="btn btn-primary btn-sm" type="button" data-nw="copy">📋 Sao chép chữ</button>' +
          '<button class="btn btn-primary btn-sm" type="button" data-nw="img">🖼 Sao chép ảnh</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-nw="reset" title="Bỏ phần vừa sửa tay, web soạn lại từ đầu">↺ Soạn lại</button></div></div></div>';
      }
      function newsSavedNote(saved) {
        return !saved ? '⚠️ Chưa lưu: trang tra cứu chưa hiện quy tắc' : (rulesList(saved).join('\n') === rulesList(NW.rules).join('\n') ? '✅ Đang hiện trên trang tra cứu' : '⚠️ Có sửa, chưa lưu');
      }
      async function saveNews(p, btn) {
        busy(btn, true);
        try { const r = await WCB.call('mregNewsSave', Object.assign({ id: S.fileId }, p)); D.news = r.news; return true; }
        catch (err) { toast(err.message, 'error'); busy(btn, false); return false; }
      }
      if ($('mrNews')) $('mrNews').addEventListener('click', function () {
        if (!D) return;
        NW = { side: S.side, rules: (D.news && D.news.rules) || NEWS_RULES, text: '' };
        openModal('mrMNews'); drawNews();
      });
      $('mrNwBody').addEventListener('input', function (e) {
        const k = e.target.dataset.nw;
        if (k === 'text') NW.text = e.target.value;
        if (k === 'rules') {
          NW.rules = e.target.value;
          $('mrNwSaved').textContent = newsSavedNote(canNews() ? D.news.rules : '');
          if (!NW.text) $('mrNwBody').querySelector('[data-nw="text"]').value = newsText();
        }
      });
      $('mrNwBody').addEventListener('click', async function (e) {
        const b = e.target.closest('button[data-nw]'); if (!b) return;
        const k = b.dataset.nw;
        if (k === 'side') { NW.side = b.dataset.side; NW.text = ''; drawNews(); }
        if (k === 'reset') { NW.text = ''; drawNews(); }
        if (k === 'copy') { await copyText(newsText()); toast('Đã sao chép tin lịch thi. Dán (Ctrl + V) vào nhóm Zalo.', 'success'); }
        if (k === 'img') copyImage(newsCardHtml(newsText()), b, 'Đã sao chép ảnh tin lịch thi. Dán (Ctrl + V) vào Zalo.');
        if (k === 'save') {
          if (!rulesList(NW.rules).length) { toast('Quy tắc đang trống.', 'error'); return; }
          if (await saveNews({ rules: rulesList(NW.rules).join('\n') }, b)) { NW.rules = D.news.rules; drawNews(); toast('Đã lưu quy tắc. Trang tra cứu cũng hiện theo.', 'success'); }
        }
        if (k === 'lock') {
          const x = dayState(NW.side, b.dataset.date), to = !x.closed;
          // Trùng với cách web tự tính thì bỏ chỉnh tay, để web tự chốt đúng hạn
          if (await saveNews({ lock: { side: NW.side, date: x.date, v: to === x.auto ? null : (to ? 1 : 0) } }, b)) {
            NW.text = ''; drawNews(); toast((to ? '🔒 Đã chốt ngày ' : '🟢 Đã mở lại ngày ') + x.date + '.', 'success');
          }
        }
        if (k === 'look') {
          busy(b, true);
          try { const r = await WCB.call('mregSetLookup', { id: S.fileId, on: true }); CACHE.files = r.files; D.file.lookup = true; toast(r.message, 'success'); drawNews(); }
          catch (err) { toast(err.message, 'error'); busy(b, false); }
        }
      });
      function newsCardHtml(t) {
        const L = t.trim().split('\n'), title = L.shift();
        return '<div class="ic ic-card" style="width:860px;padding-bottom:28px"><div class="ic-top"></div>' +
          '<div style="padding:26px 34px 0;font-size:27px;font-weight:800;line-height:1.35">' + esc(title) + '</div>' +
          '<div style="margin:18px 34px 0;padding:22px 26px;background:#fff;border-radius:20px;font-size:20px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(L.join('\n').trim()) + '</div></div>';
      }
      // Ảnh thông báo: dòng đầu là tiêu đề, phần còn lại là nội dung
      function dueCardHtml(x) {
        const L = dueText(x).trim().split('\n'), v = dueVars(x.exam, x.due);
        const title = L.shift(), body = L.join('\n').trim();
        const cell = function (lab, big, small, c, bg) {
          return '<div style="flex:1;background:' + bg + ';border-radius:20px;padding:18px 22px"><div style="font-size:17px;font-weight:700;color:' + c + '">' + lab + '</div>' +
            '<div style="font-size:36px;font-weight:800;line-height:1.3;color:' + c + '">' + esc(big) + '</div><div style="font-size:17px;color:#475569">' + esc(small) + '</div></div>';
        };
        return '<div class="ic ic-card" style="width:860px;padding-bottom:28px"><div class="ic-top"></div>' +
          '<div style="padding:26px 34px 0;font-size:27px;font-weight:800;line-height:1.35">' + esc(title) + '</div>' +
          '<div style="display:flex;gap:16px;padding:20px 34px 0">' + cell('Ngày thi', x.exam, weekday(x.exam) + ' · ' + v.khu_vuc, '#0369a1', '#e0f2fe') + cell('Hạn chốt lệ phí', x.due, weekday(x.due), '#be123c', '#ffe4e6') + '</div>' +
          (body ? '<div style="margin:18px 34px 0;padding:20px 24px;background:#fff;border-radius:20px;font-size:19px;line-height:1.6;white-space:pre-wrap">' + esc(body) + '</div>' : '') + '</div>';
      }

      /* ================= 🧾 TIN NHẮN NHỜ GỬI BILL ================= */
      function billMsg(rec) {
        const nm = String(rec.name || '').trim().replace(/\s+/g, ' '), p = D.cat.places && D.cat.places[rec.side];
        return fillTpl(tplOf('bill'), { ho_ten: nm || 'em', ten: nm.split(' ').pop() || 'em', khu_vuc: (p && p.name) || SIDES[rec.side], mon: activeSubs(rec).map(function (y) { return SUBJ[y.mon]; }).join(', ') });
      }
      function renderNoBill() {
        const box = $('mrDNoBill'), show = !EDIT.s.billLink && !allCancel(EDIT.rec);
        box.classList.toggle('hidden', !show);
        box.innerHTML = !show ? '' : '<b>🧾 Học viên chưa có bill.</b> Gửi tin này để nhờ bạn ấy bổ sung:' +
          '<textarea class="mr-msg" rows="7" id="mrDBillMsg">' + esc(billMsg(EDIT.rec)) + '</textarea>' +
          '<div class="mr-row"><button class="btn btn-primary btn-sm" type="button" data-nb="copy">📋 Sao chép tin nhắn</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-nb="reset">↺ Lấy lại mẫu</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-nb="tpl" title="Sửa mẫu dùng cho mọi học viên">✏️ Sửa mẫu chung</button></div>';
      }
      $('mrDNoBill').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-nb]'); if (!b) return;
        if (b.dataset.nb === 'copy') { await copyText($('mrDBillMsg').value); toast('Đã sao chép tin nhắn nhờ gửi bill.', 'success'); }
        if (b.dataset.nb === 'reset') $('mrDBillMsg').value = billMsg(EDIT.rec);
        if (b.dataset.nb === 'tpl') openSet('tin');
      });
      function syncCode() {
        const auto = codeFound(EDIT.rec), c = $('mrDCodeOk');
        c.checked = auto || !!EDIT.rec.codeOk; c.disabled = auto;
        renderDNav();
      }
      $('mrDCodeOk').addEventListener('change', function () { EDIT.rec.codeOk = this.checked; });

      ['mrQ', 'mrF', 'mrFD'].forEach(function (id) { $(id).addEventListener('input', function () { GROUP = ''; SHOWN = PAGE_SIZE; if (id !== 'mrQ') SEL = {}; renderStudents(); }); });
      $('mrClear').addEventListener('click', function () { ['mrQ', 'mrF', 'mrFD'].forEach(function (id) { $(id).value = ''; }); GROUP = ''; SEL = {}; SHOWN = PAGE_SIZE; renderStudents(); });
      $('mrMore').addEventListener('click', function () { SHOWN += PAGE_SIZE; renderStudents(); });
      $('mrStats').addEventListener('click', function (e) {
        const c = e.target.closest('[data-filter]'); if (!c) return;
        GROUP = ''; SEL = {}; $('mrF').value = c.dataset.filter; SHOWN = PAGE_SIZE; renderStudents();
      });
      $('mrGroupBar').addEventListener('click', function (e) { if (e.target.id === 'mrGroupOff') { GROUP = ''; renderStudents(); } });
      $('mrBody').addEventListener('change', async function (e) {
        if (e.target.dataset && e.target.dataset.zalo) {
          const tr = e.target.closest('tr[data-key]'); const r = tr && BYKEY[tr.dataset.key];
          if (!r) return;
          const rec = clone(r.rec); rec.zaloOk = e.target.checked;
          try { await saveRecs([rec]); if (EDIT && EDIT.s.key === rec.key) { EDIT.rec.zaloOk = rec.zaloOk; histSet('zaloOk', rec.zaloOk); EDIT.orig = JSON.stringify(EDIT.rec); syncZalo(); } }
          catch (err) { toast(err.message, 'error'); }
          return;
        }
        const k = e.target.dataset && e.target.dataset.sel;
        if (!k) return;
        if (e.target.checked) SEL[k] = 1; else delete SEL[k];
        renderStudents();
      });
      $('mrHeadRow').addEventListener('change', function (e) {
        if (e.target.id !== 'mrAll') return;
        const on = e.target.checked;
        filtered().forEach(function (r) { if (on) SEL[r.s.key] = 1; else delete SEL[r.s.key]; });
        renderStudents();
      });
      $('mrBody').addEventListener('click', async function (e) {
        const tr = e.target.closest('tr[data-key]');
        if (!tr || e.target.closest('input, label.mr-zl')) return;
        const key = tr.dataset.key;
        const r = BYKEY[key];
        if (!r) return;
        const dot = e.target.closest('[data-mark]');
        if (dot) { openPal(dot, [key], r); return; }
        const fl = e.target.closest('[data-fl]');
        if (fl && fl.dataset.fl === 'p') { GROUP = key; SHOWN = PAGE_SIZE; renderStudents(); return; }
        if (e.target.closest('[data-phone]')) {
          if (!r.rec.phone) { toast('Học viên này chưa có số điện thoại.', 'error'); return; }
          await copyText(String(r.rec.phone).trim());
          toast('Đã sao chép SĐT ' + r.rec.phone + '.', 'success');
          markRead([key]);
          return;
        }
        if (e.target.closest('[data-img]')) { await copyCardImage(r.s, r.rec, e.target.closest('[data-img]')); markRead([key]); return; }
        const gv = e.target.closest('[data-gave]');
        if (gv) {
          const on = gv.dataset.gave === '1'; busy(gv, true);
          try { await markCode([r.s.key], on); toast(on ? 'Đã đánh dấu ' + (r.rec.name || 'học viên') + ' được cấp mã. Xem lại ở bộ lọc "Đã cấp mã kích hoạt".' : 'Đã bỏ đánh dấu cấp mã của ' + (r.rec.name || 'học viên') + '.', 'success'); }
          catch (err) { toast(err.message, 'error'); }
          return;
        }
        if (e.target.closest('[data-askbill]')) {
          await copyText(billMsg(r.rec));
          toast('Đã sao chép tin nhắn nhờ ' + (r.rec.name || 'học viên') + ' gửi bill.', 'success');
          markRead([key]);
          return;
        }
        if (e.target.closest('[data-copy]')) {
          await copyText(msgText(r.s, r.rec));
          toast('Đã sao chép thông tin ' + (r.rec.name || 'học viên') + '.', 'success');
          markRead([key]);
          return;
        }
        if (e.target.closest('[data-hide]')) {
          const rec = clone(r.rec); rec.hidden = !rec.hidden;
          try { await saveRecs([rec]); toast(rec.hidden ? 'Đã ẩn ' + rec.name + '. Xem lại ở bộ lọc 🙈 Hàng đã ẩn.' : 'Đã hiện lại ' + rec.name + '.', 'success'); }
          catch (err) { toast(err.message, 'error'); }
          return;
        }
        if (e.target.closest('[data-bill]')) { billOn = true; lsSet('thk_mr_bill', '1'); }
        if (EDIT && EDIT.s.key === key) { renderBill(); return; }
        openDetail(key);
      });
      // Đánh dấu / bỏ đánh dấu "Đã cấp mã" cho nhiều học viên
      async function markCode(keys, on) {
        const recs = keys.filter(function (k) { return BYKEY[k]; }).map(function (k) { const r = clone(BYKEY[k].rec); r.codeOk = on; return r; });
        if (!recs.length) return 0;
        await saveRecs(recs);
        if (EDIT && keys.indexOf(EDIT.s.key) >= 0) {   // hồ sơ đang mở: đổi riêng ô này, phần đang sửa dở giữ nguyên
          const o = JSON.parse(EDIT.orig); o.codeOk = on; EDIT.orig = JSON.stringify(o); EDIT.rec.codeOk = on; histSet('codeOk', on); syncCode();
        }
        if (on && recs.some(function (r) { return !(D.saved[r.key] || {}).codeOk; })) throw new Error('Apps Script chưa lưu được ô "Đã cấp mã". Hãy cập nhật MosReg.gs bản 2.5.');
        return recs.length;
      }
      $('mrCodeSel').addEventListener('click', async function () {
        const keys = Object.keys(SEL);
        if (!await HOI.hoi('Đánh dấu ' + keys.length + ' bạn đã chọn là ĐÃ CẤP mã kích hoạt?')) return;
        const btn = this; busy(btn, true); let ok = 0;
        try { ok = await markCode(keys, true); SEL = {}; } catch (err) { toast(err.message, 'error'); }
        busy(btn, false); renderStudents();
        if (ok) toast('Đã đánh dấu ' + ok + ' bạn được cấp mã.', 'success');
      });
      $('mrHideSel').addEventListener('click', async function () {
        const hide = $('mrF').value !== 'hidden';
        const recs = Object.keys(SEL).filter(function (k) { return BYKEY[k]; }).map(function (k) { const r = clone(BYKEY[k].rec); r.hidden = hide; return r; });
        if (!recs.length) return;
        if (hide && !await HOI.hoi('Ẩn ' + recs.length + ' hàng đã chọn? (Bỏ qua: không tính trùng, không chiếm chỗ ca thi)')) return;
        const btn = this; busy(btn, true);
        try { await saveRecs(recs); SEL = {}; renderStudents(); toast((hide ? 'Đã ẩn ' : 'Đã hiện lại ') + recs.length + ' hàng.', 'success'); }
        catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });

      /* ================= CHI TIẾT / SỬA HỌC VIÊN ================= */
      /* ----- ↶ ↷ Hoàn tác, làm lại khi sửa hồ sơ (bản 5.1): chỉ trong lúc chưa lưu ----- */
      let HIST = { list: [], at: 0, fld: '', t: 0 };
      function histBtn() { $('mrDUndo').disabled = HIST.at < 1; $('mrDRedo').disabled = HIST.at >= HIST.list.length - 1; }
      function histReset() { HIST = { list: EDIT ? [JSON.stringify(EDIT.rec)] : [], at: 0, fld: '', t: 0 }; histBtn(); }
      // Ghi 1 bước nếu hồ sơ vừa đổi. Gõ liền tay trong cùng 1 ô thì gộp thành 1 bước
      function histNote(fld) {
        if (!EDIT || !HIST.list.length) return;
        const j = JSON.stringify(EDIT.rec), now = Date.now();
        if (j === HIST.list[HIST.at]) return;
        if (fld && fld === HIST.fld && now - HIST.t < 1200 && HIST.at > 0 && HIST.at === HIST.list.length - 1) HIST.list[HIST.at] = j;
        else { HIST.list = HIST.list.slice(Math.max(0, HIST.at - 99), HIST.at + 1).concat(j); HIST.at = HIST.list.length - 1; }
        HIST.fld = fld || ''; HIST.t = now; histBtn();
      }
      // Phần lưu ngay ở danh sách bên trái (tích Zalo, đã cấp mã) thì không hoàn tác
      function histSet(k, v) { HIST.list = HIST.list.map(function (j) { const o = JSON.parse(j); o[k] = v; return JSON.stringify(o); }); }
      function histGo(n) {
        histNote('');
        const at = HIST.at + n; if (!EDIT || at < 0 || at >= HIST.list.length) return;
        const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : '', top = $('mrDBody').scrollTop;
        HIST.at = at; HIST.fld = ''; EDIT.rec = JSON.parse(HIST.list[at]);
        $('mrDSugMsg').textContent = '';
        fillDetail(true); histBtn(); $('mrDBody').scrollTop = top;
        const el = f && ROOT.querySelector('#mrDInfo [data-f="' + f + '"]'); if (el) { el.focus(); popOff(); }
      }
      $('mrDUndo').addEventListener('click', function () { histGo(-1); });
      $('mrDRedo').addEventListener('click', function () { histGo(1); });
      ['input', 'change', 'click'].forEach(function (ev) {
        $('mrFormDetail').addEventListener(ev, function (e) { if (!e.target.closest('#mrDUndo, #mrDRedo')) histNote(ev === 'input' ? e.target.dataset.f || e.target.id : ''); });
      });
      ctx.on(document, 'keydown', function (e) {
        const k = e.key.toLowerCase();
        if (!EDIT || !(e.ctrlKey || e.metaKey) || e.altKey || (k !== 'z' && k !== 'y')) return;
        if (e.target !== document.body && !(e.target.closest && e.target.closest('#mrFormDetail'))) return;
        if (document.querySelector('.hoi-nen') || !$('mrFormDetail').offsetParent) return;
        e.preventDefault(); histGo(k === 'y' || e.shiftKey ? 1 : -1);
      });
      function isDirty() { return !!EDIT && JSON.stringify(EDIT.rec) !== EDIT.orig; }
      async function okToLeave() { return !isDirty() || await HOI.hoi('Thông tin của ' + (EDIT.rec.name || 'học viên') + ' có thay đổi CHƯA LƯU. Bỏ các thay đổi đó?'); }
      // Mở khung chi tiết bên phải (danh sách bên trái thu gọn)
      async function openDetail(key) {
        const r = BYKEY[key];
        if (!r) return;
        if (EDIT && EDIT.s.key !== key && !(await okToLeave())) return;
        if (S.tab !== 'students') { S.tab = 'students'; }
        EDIT = { s: r.s, rec: clone(r.rec) };
        markRead([key]);
        EDIT.orig = JSON.stringify(EDIT.rec); histReset();
        $('mrDSugMsg').textContent = '';
        $('mrSplit').classList.add('open');
        $('mrFormDetail').classList.remove('hidden');
        renderAll();
        fillDetail();
        $('mrDBody').scrollTop = 0; fitSoon();
        const tr = ROOT.querySelector('#mrBody tr.cur');
        if (tr && tr.scrollIntoViewIfNeeded) tr.scrollIntoViewIfNeeded(); else if (tr) tr.scrollIntoView({ block: 'nearest' });
      }
      async function closePanel(force) {
        if (!EDIT) return;
        if (!force && !(await okToLeave())) return;
        EDIT = null;
        $('mrSplit').classList.remove('open');
        $('mrFormDetail').classList.add('hidden');
        renderStudents();
      }
      $('mrDClose').addEventListener('click', function () { closePanel(); });
      $('mrDX').addEventListener('click', function () { closePanel(); });
      function syncZalo() {
        const z = ROOT.querySelector('#mrDInfo [data-f="zalo"]');
        if (z) z.classList.toggle('zl-on', !!EDIT.rec.zaloOk);
        const c = $('mrDZalo'); if (c) c.checked = !!EDIT.rec.zaloOk;
        renderDNav();
      }
      function refreshFlags() {
        const f = checks(EDIT.s, EDIT.rec, dupFor(EDIT.s.key, EDIT.rec));
        $('mrDFlags').innerHTML = flagHtml(f);
        renderDNav(f);
        const M = fieldMarks(f);
        ROOT.querySelectorAll('#mrDInfo [data-f]').forEach(function (el) {
          const k = el.dataset.f;
          el.classList.toggle('e-p', !!M.dup[k]);
          el.classList.toggle('e-r', !M.dup[k] && !!M.bad[k]);
          el.title = (M.msg[k] || []).join('\n');
        });
        $('mrDLang').classList.toggle('e-r', !!M.bad.lang);
      }
      // Chip từng bước của học viên đang mở: xanh = xong, cam = còn thiếu, đỏ = lỗi. Bấm để tới đúng chỗ.
      function renderDNav(f) {
        if (!EDIT) return;
        f = f || checks(EDIT.s, EDIT.rec, dupFor(EDIT.s.key, EDIT.rec));
        const rec = EDIT.rec, act = activeSubs(rec), us = unitsOf(rec.side);
        const err = f.filter(function (x) { return x.lv === 'r' || x.lv === 'p'; }).length;
        const wait = act.filter(function (x) { return !(x.date && x.ca && us.indexOf(x.ca) >= 0); }).length;
        const fee = feeStatus(rec), code = hasCode(rec);
        const b = function (k, cls, t) { return '<button type="button" data-go="' + k + '" class="' + cls + '">' + t + '</button>'; };
        $('mrDNav').innerHTML = b('info', err ? 'bad' : 'ok', err ? '❗ ' + err + ' lỗi thông tin' : '✓ Không có lỗi') +
          (act.length ? b('ca', wait ? '' : 'ok', wait ? '○ Còn ' + wait + ' môn chưa xếp' : '✓ Đã xếp ca') +
            b('fee', isPaid(rec) ? 'ok' : '', isPaid(rec) ? '✓ Đủ lệ phí' : '○ Lệ phí: ' + esc(fee || 'chưa có')) +
            b('code', code ? 'ok' : '', code ? '✓ Có mã' : '○ Chưa cấp mã') + b('zalo', rec.zaloOk ? 'ok' : '', rec.zaloOk ? '✓ Nhóm Zalo' : '○ Chưa vào Zalo') : b('ca', 'bad', '❌ Đã hủy thi'));
      }
      $('mrDNav').addEventListener('click', function (e) {
        const g = e.target.closest('[data-go]'); if (!g) return;
        const k = g.dataset.go, z = $('mrDZalo');
        const el = k === 'code' ? $('mrDCodeL') : k === 'zalo' ? (z && z.closest('.field')) : ROOT.querySelector('#mrFormDetail [data-sec="' + k + '"]');
        if (!el) return;
        const box = $('mrDBody');
        box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
        el.classList.remove('mr-flash'); void el.offsetWidth; el.classList.add('mr-flash');
      });
      ['change', 'input', 'click'].forEach(function (ev) { $('mrFormDetail').addEventListener(ev, function (e) { if (EDIT && !e.target.closest('.mr-dtop')) renderDNav(); }); });
      // Học viên trước / kế tiếp theo đúng danh sách đang lọc
      function stepKey(d) {
        const L = filtered(), i = L.findIndex(function (r) { return r.s.key === EDIT.s.key; });
        const r = i < 0 ? (d > 0 ? L[0] : null) : L[i + d];
        return r ? r.s.key : '';
      }
      function renderDPos() {
        if (!EDIT) return;
        const L = filtered(), i = L.findIndex(function (r) { return r.s.key === EDIT.s.key; });
        $('mrDPos').textContent = i < 0 ? '' : (i + 1) + ' / ' + L.length;
        fitSoon();
        $('mrDPrev').disabled = !stepKey(-1); $('mrDNext').disabled = !stepKey(1);
      }
      $('mrDPrev').addEventListener('click', function () { const k = stepKey(-1); if (k) openDetail(k); });
      $('mrDNext').addEventListener('click', function () { const k = stepKey(1); if (k) openDetail(k); });
      $('mrDSaveNext').addEventListener('click', async function () {
        const k = stepKey(1);              // tính trước khi lưu: lưu xong học viên có thể ra khỏi bộ lọc
        if (!await saveDetail(this)) return;
        if (k && BYKEY[k]) openDetail(k); else { closePanel(true); toast('Đã lưu. Đây là học viên cuối của danh sách đang lọc.', 'success'); }
      });
      function lichDKLine() {
        const side = EDIT.rec.side, used = usedCount(side, EDIT.s.key), cur = EDIT.rec.lich || '', list = [], hs = modeOf(side) === 'ngay' ? [''] : [' buổi sáng', ' buổi chiều', ''];
        lichOf(side).forEach(function (e) { if (doiState(side, e.date, used).ok) hs.forEach(function (h) { list.push(e.date + h); }); });
        if (cur && list.indexOf(cur) < 0) list.unshift(cur);
        $('mrDLichDK').innerHTML = 'Lịch đăng ký: <select class="input" id="mrDLich" aria-label="Lịch đăng ký" title="Đổi sang ngày đang mở, web tự gợi ý ca"><option value="">Theo form: ' + esc(EDIT.s.lichDK || '(trống)') + '</option>' +
          list.map(function (t) { return '<option value="' + esc(t) + '"' + (t === cur ? ' selected' : '') + '>Đổi sang: ' + esc(t) + '</option>'; }).join('') + '</select>' + (EDIT.rec.movedFrom ? ' · Đã dời từ: ' + esc(EDIT.rec.movedFrom) : '');
      }
      function fillDetail(keepBill) {
        const s = EDIT.s, rec = EDIT.rec, base = baseRec(s);
        $('mrDTitle').textContent = '👤 ' + (rec.name || '(chưa có tên)') + ' · ' + SIDES[rec.side];
        refreshFlags();
        $('mrDInfo').innerHTML = INFO_FIELDS.map(function (f) {
          const k = f[0];
          const input = k === 'gender'
            ? '<select class="input" data-f="gender"><option value="M"' + (rec.gender === 'M' ? ' selected' : '') + '>M · Nam</option><option value="F"' + (rec.gender === 'F' ? ' selected' : '') + '>F · Nữ</option>' +
              (rec.gender !== 'M' && rec.gender !== 'F' ? '<option value="' + esc(rec.gender) + '" selected>' + esc(rec.gender || '(trống)') + '</option>' : '') + '</select>'
            : '<input class="input' + (k === 'zalo' && rec.zaloOk ? ' zl-on' : '') + '" data-f="' + k + '" value="' + esc(rec[k]) + '"' + (k === 'dob' ? ' placeholder="dd/mm/yyyy"' : '') + '>';
          const diff = String(rec[k] || '') !== String(base[k] || '');
          const extra = k === 'zalo' ? '<label class="mr-zchk"><input type="checkbox" id="mrDZalo"' + (rec.zaloOk ? ' checked' : '') + '> đánh dấu</label>' : '';
          return '<div class="field">' + (k === 'work' ? '<div class="tr-lb"><label>' + f[1] + '</label><button type="button" data-trauto title="Tự sửa ô này theo danh sách tên trường">🏫 Sửa tên trường</button></div>' : '<label>' + f[1] + extra + '</label>') + input + (diff ? '<div class="mr-orig">Gốc trên form: ' + esc(base[k] || '(trống)') + '</div>' : '') + '</div>';
        }).join('') + '<div class="tr-hint" id="mrDTr"></div>';
        trHint();
        $('mrDRetake').checked = !!rec.retake;
        $('mrDHidden').checked = !!rec.hidden;
        syncCode(); renderNoBill();
        $('mrDLang').value = LANG[rec.lang] ? rec.lang : Object.keys(LANG)[0];
        lichDKLine();
        renderDSubs();
        $('mrDAmt').value = rec.bill === '' || rec.bill == null ? '' : rec.bill;
        $('mrDNote').value = rec.note || '';
        renderDFee();
        if (!keepBill) renderBill();
      }
      function dateOpts(sel) {
        const list = lichOf(EDIT.rec.side);
        let h = '<option value="">—</option>' + list.map(function (e) { return '<option value="' + esc(e.date) + '"' + (e.date === sel ? ' selected' : '') + '>' + esc(e.date) + '</option>'; }).join('');
        if (sel && !list.some(function (e) { return e.date === sel; })) h += '<option value="' + esc(sel) + '" selected>' + esc(sel) + ' (không còn trong lịch)</option>';
        return h;
      }
      function caOpts(date, sel) {
        const T = catCaTime();
        const u = usedCount(EDIT.rec.side, EDIT.s.key);
        const us = unitsOf(EDIT.rec.side);
        return '<option value="">—</option>' + us.map(function (c) {
          const cap = date ? capOf(EDIT.rec.side, date, c) : Infinity;
          const n = date ? (u[date + '|' + c] || 0) : 0;
          const info = !date ? '' : (cap === 0 ? ' · đóng' : (cap === Infinity ? ' · ' + n + (isHourCa(c) ? ' người' : ' môn') : ' · còn ' + Math.max(0, cap - n)));
          return '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + (isHourCa(c) ? c + (T[c] ? ' ' + T[c] : '') : UNIT_NAME[c]) + info + '</option>';
        }).join('') + (sel && us.indexOf(sel) < 0 ? '<option value="' + esc(sel) + '" selected>' + esc(sel) + ' (không hợp kiểu xếp)</option>' : '');
      }
      function renderDSubs() {
        $('mrDSubsHead').innerHTML = '<th>Môn</th><th>Tình trạng</th><th>Ngày thi</th>' + (modeOf(EDIT.rec.side) === 'ngay' ? '' : '<th>' + (modeOf(EDIT.rec.side) === 'buoi' ? 'Buổi' : 'Ca') + '</th>') + '<th>Trạng thái thi</th><th></th>';
        const tts = (D.cat.ttThi && D.cat.ttThi.length) ? D.cat.ttThi : ['Thi lần đầu', 'Thi lại', MOVE, CANCEL];
        $('mrDSubs').innerHTML = EDIT.rec.subs.map(function (x, i) {
          const monOpts = Object.keys(SUBJ).map(function (k) { return '<option value="' + k + '"' + (k === x.mon ? ' selected' : '') + '>' + k + '</option>'; }).join('') +
            (SUBJ[x.mon] ? '' : '<option value="' + esc(x.mon) + '" selected>' + esc(x.mon) + ' (lạ)</option>');
          const off = x.ttThi === CANCEL ? ' disabled' : '';
          return '<tr data-i="' + i + '">' +
            '<td><select class="input" data-s="mon">' + monOpts + '</select></td>' +
            '<td><select class="input" data-s="tt"><option value="L1"' + (x.tt === 'L1' ? ' selected' : '') + '>L1 · Lần đầu</option><option value="TL"' + (x.tt === 'TL' ? ' selected' : '') + '>TL · Thi lại</option>' + (x.tt ? '' : '<option value="" selected>? chưa rõ</option>') + '</select></td>' +
            '<td><select class="input" data-s="date"' + off + '>' + dateOpts(x.date) + '</select></td>' +
            (modeOf(EDIT.rec.side) === 'ngay' ? '' : '<td><select class="input" data-s="ca"' + off + '>' + caOpts(x.date, x.ca) + '</select></td>') +
            '<td><select class="input" data-s="ttThi">' + tts.map(function (t) { return '<option' + (t === x.ttThi ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') +
              (x.ttThi && tts.indexOf(x.ttThi) < 0 ? '<option selected>' + esc(x.ttThi) + '</option>' : '') + '</select></td>' +
            '<td><button class="btn btn-danger btn-sm" type="button" data-sdel="' + i + '" title="Bỏ môn này">✖</button></td>' +
          '</tr>';
        }).join('') || '<tr><td colspan="6" class="mr-note">Chưa có môn.</td></tr>';
        $('mrDAddSub').classList.toggle('hidden', EDIT.rec.subs.length >= 3);
      }
      function renderDFee() {
        const need = feeNeed(EDIT.rec.subs);
        $('mrDNeed').innerHTML = need.n
          ? '<b>' + money(need.total) + '</b> (' + (need.n1 ? need.n1 + ' môn L1' : '') + (need.n1 && need.n2 ? ' + ' : '') + (need.n2 ? need.n2 + ' môn TL' : '') + ')' + (need.deposit ? '<br>Cọc: ' + money(need.deposit) : '<br>Không có cọc')
          : 'Không có môn tính phí';
        const dl = feeDeadline(EDIT.rec);
        if (dl) $('mrDNeed').innerHTML += '<br><span class="mr-due' + (dl.over && !isPaid(EDIT.rec) ? ' over' : '') + '">Hạn chót đóng đủ: ' + esc(dl.text) + (isPaid(EDIT.rec) ? ' ✅' : (dl.over ? ' (đã quá hạn)' : '')) + '</span>';
        const auto = feeAuto(EDIT.rec);
        const list = (D.cat.ttFee && D.cat.ttFee.length) ? D.cat.ttFee : ['Đủ lệ phí', 'Đã cọc', 'Chưa có', 'Đủ 1 môn', 'Đủ 2 môn', 'Chưa đủ cọc'];
        $('mrDFee').innerHTML = '<option value="">⚙ Tự động: ' + esc(auto || '—') + '</option>' +
          list.map(function (t) { return '<option' + (t === EDIT.rec.feeStatus ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('');
        $('mrDFee').value = EDIT.rec.feeStatus || '';
      }
      // Hủy thi / dời lịch 1 môn: bỏ ca đã xếp (dời lịch thì nhớ ngày cũ)
      function releaseSub(x, status) {
        const old = x.date ? x.mon + ' ' + shortDate(x.date) + (x.ca ? ' ' + x.ca : '') : '';
        if (status === MOVE && x.date) {
          const m = String(EDIT.rec.movedFrom || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
          if (m.indexOf(x.date) < 0) m.push(x.date);
          EDIT.rec.movedFrom = m.join(', ');
        }
        x.ttThi = status; x.date = ''; x.ca = '';
        return old;
      }
      function addNote(text) { EDIT.rec.note = (EDIT.rec.note ? EDIT.rec.note + '\n' : '') + '[' + today() + '] ' + text; $('mrDNote').value = EDIT.rec.note; }
      function setAll(status) {
        const olds = EDIT.rec.subs.filter(function (x) { return SUBJ[x.mon]; }).map(function (x) { return releaseSub(x, status); }).filter(Boolean);
        addNote(status + (olds.length ? ' (bỏ ca: ' + olds.join(', ') + ')' : ''));
        renderDSubs(); renderDFee(); refreshFlags(); lichDKLine();
        histNote('');
        toast(status === CANCEL ? 'Đã đặt Hủy thi và bỏ hết ca. Bấm Lưu để ghi lại.' : 'Đã đặt Dời lịch và bỏ hết ca. Chọn ngày mới hoặc bấm 🪄 Gợi ý ca, rồi Lưu.', 'info');
      }
      $('mrDCancel').addEventListener('click', async function () { if (await HOI.hoi('Hủy thi TẤT CẢ môn và bỏ hết ca đã xếp của học viên này?')) setAll(CANCEL); });
      $('mrDMove').addEventListener('click', function () { setAll(MOVE); });
      $('mrDInfo').addEventListener('change', function (e) {
        if (e.target.id === 'mrDZalo') { EDIT.rec.zaloOk = e.target.checked; syncZalo(); }
      });
      $('mrDInfo').addEventListener('input', function (e) {
        const k = e.target.dataset.f; if (!k) return;
        EDIT.rec[k] = e.target.value.trim();
        refreshFlags();
        if (k === 'work') trHint();
      });
      $('mrDRetake').addEventListener('change', function () { EDIT.rec.retake = this.checked; refreshFlags(); });
      $('mrDHidden').addEventListener('change', function () { EDIT.rec.hidden = this.checked; refreshFlags(); });
      $('mrDLang').addEventListener('change', function () { EDIT.rec.lang = this.value; refreshFlags(); });
      $('mrDSubs').addEventListener('change', function (e) {
        const tr = e.target.closest('tr[data-i]'); const k = e.target.dataset.s;
        if (!tr || !k) return;
        const x = EDIT.rec.subs[+tr.dataset.i];
        if (k === 'ttThi' && (e.target.value === CANCEL || e.target.value === MOVE)) {
          const old = releaseSub(x, e.target.value);
          addNote(e.target.value + ' ' + x.mon + (old ? ' (bỏ ca: ' + old + ')' : ''));
          lichDKLine();
        } else x[k] = e.target.value;
        if (k === 'tt' && (x.ttThi === 'Thi lần đầu' || x.ttThi === 'Thi lại' || !x.ttThi)) x.ttThi = TT[x.tt] || '';
        if (k === 'date' && !x.date) x.ca = '';
        if (k === 'date' && x.date && modeOf(EDIT.rec.side) === 'ngay') x.ca = DAY_CA;
        else if (k === 'date' && x.ca && unitsOf(EDIT.rec.side).indexOf(x.ca) < 0) x.ca = '';
        renderDSubs(); renderDFee(); refreshFlags();
      });
      $('mrDSubs').addEventListener('click', function (e) {
        const b = e.target.closest('[data-sdel]'); if (!b) return;
        EDIT.rec.subs.splice(+b.dataset.sdel, 1); renderDSubs(); renderDFee(); refreshFlags();
      });
      $('mrDAddSub').addEventListener('click', function () {
        if (EDIT.rec.subs.length >= 3) return;
        EDIT.rec.subs.push({ mon: SUBJ.W19 ? 'W19' : Object.keys(SUBJ)[0], tt: 'L1', date: '', ca: '', ttThi: 'Thi lần đầu' }); renderDSubs(); renderDFee(); refreshFlags();
      });
      // Đổi lịch đăng ký của bạn này: xếp lại ca theo lịch mới luôn (chưa lưu, bấm ↶ Hoàn tác được)
      $('mrDLichDK').addEventListener('change', function (e) {
        if (e.target.id !== 'mrDLich') return;
        const nr = clone(EDIT.rec); nr.lich = e.target.value;
        const ds = parseLichDK(dkOf(EDIT.s, nr)).map(function (c) { return findDate(nr.side, c); });
        nr.subs.forEach(function (x) { if (x.ttThi !== CANCEL && x.date && ds.indexOf(x.date) < 0) { x.date = ''; x.ca = ''; } });
        const p = planFor(EDIT.s, nr, nr.side, usedCount(nr.side, EDIT.s.key), { form: true, days: [], tt: true });
        if (p && p.ok) EDIT.rec = p.rec; else EDIT.rec.lich = nr.lich;
        renderDSubs(); renderDFee(); refreshFlags(); lichDKLine();
        $('mrDSugMsg').innerHTML = !p ? 'Đã đổi lịch đăng ký, ca đang xếp vẫn đúng lịch. Bấm Lưu để ghi lại.'
          : p.ok ? '🪄 Đã đổi lịch và xếp: <b>' + esc(p.text) + '</b>. Bấm Lưu để ghi lại.' : '⚠️ Đã đổi lịch đăng ký nhưng ' + esc(p.text.charAt(0).toLowerCase() + p.text.slice(1)) + '. Ca cũ giữ nguyên, bạn chọn tay ngày và ca nhé.';
      });
      $('mrDSuggest').addEventListener('click', function () {
        const p = planFor(EDIT.s, EDIT.rec, EDIT.rec.side, usedCount(EDIT.rec.side, EDIT.s.key), { form: true, days: [], tt: true });
        if (!p) { $('mrDSugMsg').textContent = 'Các môn đã có ngày và ca (hoặc đã hủy). Muốn xếp lại: chọn "—" ở ngày rồi bấm Gợi ý.'; return; }
        if (!p.ok) { $('mrDSugMsg').innerHTML = '⚠️ ' + esc(p.text) + '. Bạn chọn tay ngày và ca nhé.'; return; }
        EDIT.rec = p.rec; renderDSubs(); renderDFee();
        $('mrDSugMsg').innerHTML = '🪄 Gợi ý: <b>' + esc(p.text) + '</b>' + (p.lone ? ' (ca khó xếp, vì các ca khác đã hết chỗ)' : '') + '. Bấm Lưu để ghi lại.';
      });
      $('mrDAmt').addEventListener('input', function () { EDIT.rec.bill = parseMoney(this.value); renderDFee(); refreshFlags(); });
      $('mrDFee').addEventListener('change', function () { EDIT.rec.feeStatus = this.value; });
      $('mrDNote').addEventListener('input', function () { EDIT.rec.note = this.value; });
      $('mrDCopy').addEventListener('click', async function () {
        await copyText(msgText(EDIT.s, EDIT.rec));
        toast('Đã sao chép thông tin (theo nội dung đang hiện trong cửa sổ).', 'success');
      });
      // 💸 Đưa vào danh sách tiền hoàn (views/hoan-tien.js). Trang tra cứu không có phần này nên nút luôn ẩn
      if (!PUB && typeof WCB_HOAN !== 'undefined' && WCB_HOAN.coQuyen()) $('mrDHoan').classList.remove('hidden');
      $('mrDHoan').addEventListener('click', function () {
        const rec = clone(EDIT.rec), subs = rec.subs.filter(function (x) { return x.mon; }), paid = Number(rec.bill) || 0;
        const huy = subs.some(function (x) { return x.ttThi === CANCEL; });        // đã hủy môn nào thì tích sẵn môn đó, chưa hủy thì tích hết
        WCB_HOAN.mo({
          ten: rec.name, sdt: rec.phone, tu: 'MOS · ' + SIDES[rec.side],
          monDs: subs.map(function (x) { return { ten: x.mon, chon: !huy || x.ttThi === CANCEL }; }),
          // Gợi ý = số đã đóng trừ lệ phí các môn còn thi
          tinh: function (ds) {
            const giu = subs.filter(function (x, i) { return ds.indexOf(i) < 0; }), con = feeNeed(giu).total;
            const la = giu.filter(function (x) { return x.ttThi !== CANCEL && !SUBJ[x.mon]; }).map(function (x) { return x.mon; });
            return { tien: ds.length ? Math.max(0, paid - con) : 0, goi: (paid ? 'đã đóng ' + money(paid) + (con ? ', các môn còn thi ' + money(con) : '') : 'hồ sơ chưa ghi số tiền đã đóng') +
              (la.length ? ' · ⚠ chưa tính lệ phí môn ' + la.join(', ') : '') };
          }
        });
      });
      $('mrDReset').addEventListener('click', async function () {
        if (!await HOI.hoi('Lấy lại toàn bộ thông tin đúng như học viên điền trên form? (Ngày, ca, tiền bill, ghi chú, ẩn, thi lại cũng bị xóa)')) return;
        EDIT.rec = baseRec(EDIT.s); fillDetail(); histNote('');
      });
      $('mrFormDetail').addEventListener('submit', function (e) { e.preventDefault(); saveDetail($('mrDSave')); });
      async function saveDetail(btn) {
        let ok = false;
        const rec = clone(EDIT.rec);
        const u = usedCount(rec.side, rec.key);
        const over = rec.hidden ? [] : rec.subs.filter(function (x) {
          if (!x.date || !x.ca || x.ttThi === CANCEL) return false;
          return (u[x.date + '|' + x.ca] || 0) >= capOf(rec.side, x.date, x.ca);
        });
        if (over.length && !await HOI.hoi('Ca ' + over.map(function (x) { return x.mon + ' ' + x.date + ' ' + x.ca; }).join(', ') + ' đã đủ chỗ hoặc đóng. Vẫn lưu?')) return false;
        busy(btn, true, 'Đang lưu...');
        try {
          EDIT.orig = JSON.stringify(EDIT.rec);   // coi như đã lưu -> khung chi tiết tự làm mới
          await saveRecs([rec]);
          $('mrDSugMsg').textContent = '';
          toast('Đã lưu ' + (rec.name || 'học viên') + '.', 'success');
          ok = true;
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
        return ok;
      }
      // Lưu: hiện ngay trên màn hình, ghi vào Google Sheet
      // Thông tin cá nhân của hồ sơ ứng với cột nào trong danh sách chính thức
      function offCells(rec) {
        const dm = String(rec.dob || '').split('/');
        return { 2: rec.gender || '', 3: rec.name || '', 4: dm[0] || '', 5: dm[1] || '', 6: dm[2] || '', 7: rec.cccd || '', 8: rec.email || '', 9: rec.phone || '', 10: rec.work || '', 11: rec.lang || '' };
      }
      // Các dòng danh sách chính thức của 1 học viên (mọi ngày thi)
      function offRowsOf(r) {
        const cc = String(r.rec.cccd || '').replace(/\D/g, '');
        return (D.official || []).filter(function (o) {
          return o.z ? o.z.split('|').slice(0, -1).join('|') === r.s.key : (!!cc && o.cells[0] === areaName(r.side) && String(o.cells[7]).replace(/\D/g, '') === cc);
        });
      }
      // Sửa hồ sơ thì dòng tương ứng trong danh sách chính thức sửa theo (chỉ những ô vừa đổi). offMore: sửa thêm { mã dòng: { cột: giá trị } }
      // quiet: không đánh dấu đã đọc (dùng khi sửa tên trường hàng loạt)
      async function saveRecs(recs, offMore, quiet) {
        const by = Object.assign({}, offMore || {});
        recs.forEach(function (n) {
          const r = BYKEY[n.key]; if (!r) return;
          const a = offCells(r.rec), b = offCells(n), set = {};
          Object.keys(b).forEach(function (k) { if (String(a[k]) !== String(b[k])) set[k] = b[k]; });
          if (Object.keys(set).length) offRowsOf(r).forEach(function (o) { by[o.id] = Object.assign({}, set, by[o.id]); });
        });
        const offSync = Object.keys(by).map(function (id) { return { id: id, set: by[id] }; });
        const before = {};
        recs.forEach(function (r) { before[r.key] = D.saved[r.key]; D.saved[r.key] = clone(r); });
        renderAll();
        try {
          const res = await WCB.call('mregSave', offSync.length ? { id: S.fileId, recs: recs, offSync: offSync } : { id: S.fileId, recs: recs });
          D.saved = res.saved;
          if (res.official) D.official = res.official;
          else if (offSync.length) toast('Danh sách chính thức chưa đổi theo. Hãy dán MosReg.gs bản 3.1 và Triển khai → Phiên bản mới.', 'error');
          if (!quiet) markRead(recs.map(function (r) { return r.key; }));   // xếp ca, tích Zalo, ẩn... = đã đọc
          renderAll();
          // Khung chi tiết đang mở đúng học viên vừa lưu (và chưa có sửa dở) -> hiện dữ liệu mới
          if (EDIT && !isDirty() && BYKEY[EDIT.s.key] && recs.some(function (r) { return r.key === EDIT.s.key; })) {
            EDIT.rec = clone(BYKEY[EDIT.s.key].rec); EDIT.orig = JSON.stringify(EDIT.rec); histReset(); fillDetail();
          }
          return res;
        } catch (err) {
          recs.forEach(function (r) { if (before[r.key]) D.saved[r.key] = before[r.key]; else delete D.saved[r.key]; });
          renderAll();
          throw err;
        }
      }

      /* ================= 🏫 TÊN TRƯỜNG THEO DANH SÁCH CHUẨN (bản 5.0) =================
       * Danh sách (tên đầy đủ + viết tắt) lưu ở thẻ "Hạng Mục" của wcb_data, cột S-T. Sửa ở ⚙️ Cài đặt chung → Tên trường, hoặc sửa thẳng trong Sheet.
       * Chắc chắn = trùng tên (không kể hoa thường, dấu, "ĐH / Đại học", "TP.HCM / Thành phố Hồ Chí Minh") hoặc trùng viết tắt.
       * Gần giống (thiếu chữ, 2 trường cùng khớp...) thì chỉ gợi ý, KHÔNG tự tích. */
      let TR = null;            // [{ n: tên, v: viết tắt, k, ty, ab }], null = chưa tải được
      // ✏️ Chữ học viên hay viết khác nhau: [cách viết không dấu, đổi thành]
      const TR_WORDS = [['tp ho chi minh|tp hcmc?|tphcmc?|hcmc?', 'ho chi minh'], ['tp ha noi|hn', 'ha noi'], ['dhqg', 'dai hoc quoc gia'], ['dh', 'dai hoc'], ['hv', 'hoc vien'], ['cd', 'cao dang'], ['csii|cs ?2|co so ii', 'co so 2'], ['csi|cs ?1|co so i', 'co so 1']];
      // ✏️ Chữ thừa, bỏ qua khi so tên
      const TR_SKIP = 'sinh vien|thi sinh|dang hoc tai|dang hoc|thanh pho|truong|sv|ts|em|la|cua|va|tp|nam \\d';
      function trFlat(t) { return TIM.gon(t).replace(/[^a-z0-9]+/g, ' ').trim(); }
      function trKey(t) {
        let x = ' ' + trFlat(t) + ' ';
        const sub = function (re, to) { const g = new RegExp(' (?:' + re + ')(?= )', 'g'); x = x.replace(g, to ? ' ' + to : '').replace(/\s+/g, ' '); };
        TR_WORDS.forEach(function (w) { sub(w[0], w[1]); });
        sub(TR_SKIP, '');
        const ty = (x.match(/ (dai hoc|hoc vien|cao dang)(?= )/) || [])[1] || '';
        sub('dai hoc|hoc vien|cao dang', '');
        return { ty: ty, w: x.trim() ? x.trim().split(' ') : [] };
      }
      function trPrep(list) {
        return list.map(function (x) {
          const k = trKey(x.n);
          return { n: x.n, v: x.v, ty: k.ty, w: k.w, f: trFlat(x.n), ab: String(x.v || '').split(/[,;\/]/).map(function (a) { return trFlat(a).replace(/ /g, ''); }).filter(function (a) { return a.length > 1; }) };
        });
      }
      // 2 chữ giống nhau, cho phép gõ sai 1 ký tự ở chữ dài (từ 5 ký tự)
      function near1(a, b) {
        if (a === b) return true;
        if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
        let i = 0; while (i < a.length && a[i] === b[i]) i++;
        return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
      }
      function trHit(A, B) { const b = B.slice(); let n = 0; A.forEach(function (w) { const i = b.findIndex(function (y) { return near1(w, y); }); if (i >= 0) { b.splice(i, 1); n++; } }); return n; }
      // Điểm giống nhau 0..1 (từ 0,98 = chắc chắn)
      function trScore(q, x) {
        if (q.f === x.f) return 1;
        let s = 0;
        if (q.w.length && x.w.length) {
          const hit = trHit(q.w, x.w);
          s = 2 * hit / (q.w.length + x.w.length);
          if (s === 1) s = 0.99;
          else if (hit === q.w.length) s = Math.max(s, 0.6);
          if (q.ty && x.ty && q.ty !== x.ty) s -= 0.45;
        }
        if (x.ab.length) {
          if (x.ab.indexOf(q.c) >= 0) return 0.99;
          const ws = q.f.split(' '), i = ws.findIndex(function (w) { return x.ab.indexOf(w) >= 0; });
          if (i >= 0) {
            ws.splice(i, 1); const rest = trKey(ws.join(' '));
            s = Math.max(s, trHit(rest.w, x.w) === rest.w.length && !(rest.ty && x.ty && rest.ty !== x.ty) ? 0.98 : 0.7);
          }
        }
        return s;
      }
      function trQ(t) { const f = trFlat(t), k = trKey(t); return { f: f, c: f.replace(/ /g, ''), ty: k.ty, w: k.w }; }
      function trRank(t) {
        const q = trQ(t); if (!q.f || !TR) return [];
        return TR.map(function (x) { return { x: x, s: trScore(q, x) }; }).filter(function (o) { return o.s >= 0.45; }).sort(function (a, b) { return b.s - a.s; });
      }
      // { state: 'ok' đã đúng | 'sure' chắc chắn | 'maybe' gần giống | 'none', n: tên chuẩn }
      function trBest(t) {
        t = String(t || '').trim();
        if (TR && TR.some(function (x) { return x.n === t; })) return { state: 'ok', n: t };
        const L = trRank(t);
        if (!L.length) return { state: 'none', n: '' };
        const top = L[0].s, dup = L.length > 1 && L[1].s >= 0.98 && top < 1;
        return { state: top >= 0.98 && !dup ? 'sure' : 'maybe', n: L[0].x.n };
      }
      function trSet(list) { CACHE.truong = list || []; TR = trPrep(CACHE.truong); if (EDIT) trHint(); }
      async function loadTruong(force) {
        if (CACHE.truong && !force) { TR = trPrep(CACHE.truong); return; }
        try { trSet((await WCB.call('mregTruongGet')).truong); }
        catch (e) { if (!CACHE.truong) TR = null; }      // MosReg.gs cũ hơn 3.4
      }
      function trIn(n) { return !!TR && TR.some(function (x) { return x.n === n; }); }
      // Chữ học viên điền là 1 từ viết tắt (UFM, Hutech...) thì lưu luôn làm viết tắt của tên mới
      function trAbbr(t, n) { t = String(t || '').trim(); return /^[A-Za-zĐđ][A-Za-zĐđ0-9.\-]{1,11}$/.test(t) && t !== n && !trBest(t).n ? t : ''; }
      async function trAdd(items) { const r = await WCB.call('mregTruongSave', { add: items }); trSet(r.truong); return r; }
      // Bảng tên trường ngay dưới ô Nơi công tác trong hồ sơ
      let TRX = null;           // { key, q } = đang mở cả danh sách, null = chỉ hiện vài tên gần giống
      function trRows() {
        const w = String(EDIT.rec.work || '').trim(), rk = trRank(w).map(function (o) { return o.x; }), near = rk.slice(0, 4);   // ✏️ 4 = số tên gần giống hiện sẵn
        let L = near;
        if (TRX) L = rk.concat(TR.filter(function (x) { return rk.indexOf(x) < 0; }).sort(function (a, b) { return a.n.localeCompare(b.n, 'vi'); }))
          .filter(function (x) { return !TRX.q || TIM.khop(x.n + ' ' + (x.v || ''), TRX.q); });
        return L.map(function (x) {
          const now = x.n === w;
          return '<button type="button" data-truse="' + esc(x.n) + '"' + (x === rk[0] ? ' class="top"' : '') + '><b>' + esc(x.n) + '</b>' + (x.v ? '<small>' + esc(x.v) + '</small>' : '') + '<i>' + (now ? '✓ Đang dùng' : 'Điền') + '</i></button>';
        }).join('') || (TRX ? '<div class="bar">Không có tên nào khớp.</div>' : '');
      }
      function trHint() {
        const el = $('mrDTr'); if (!el || !EDIT) return;
        if (TRX && TRX.key !== EDIT.s.key) TRX = null;
        const w = String(EDIT.rec.work || '').trim(), st = w && TR ? trBest(w).state : '', n = TR ? TR.length : 0;
        el.classList.toggle('hidden', !TR);
        if (!TR) return;
        el.innerHTML = '<div class="bar">' +
          (!n ? '<span>Danh sách trường đang trống.</span>' : st === 'ok' ? '<span style="color:#1f6b3d;font-weight:700">✓ Đúng tên trong danh sách</span>' : st === 'sure' || st === 'maybe' ? '<span>Tên gần giống, bấm để điền:</span>' : w ? '<span>Chưa thấy tên gần giống.</span>' : '<span>Chưa ghi trường.</span>') +
          (n ? '<button type="button" data-trall>' + (TRX ? '▴ Thu gọn' : '▾ Xem cả danh sách (' + n + ')') + '</button>' : '') +
          (w && st !== 'ok' ? '<button type="button" data-tradd title="Lưu vào Hạng Mục (cột S-T) để lần sau có gợi ý">➕ Lưu tên đang ghi vào danh sách</button>' : '') + '</div>' +
          (TRX ? '<input class="input" id="mrDTrQ" placeholder="🔍 Tìm tên hoặc viết tắt, không cần dấu" value="' + esc(TRX.q) + '">' : '') +
          '<div class="ds">' + (st === 'ok' && !TRX ? '' : trRows()) + '</div>';
      }
      function trFill(n) {
        const i = ROOT.querySelector('#mrDInfo [data-f="work"]'); i.value = n; TRX = null;
        i.dispatchEvent(new Event('input', { bubbles: true })); popOff();
      }
      $('mrDInfo').addEventListener('input', function (e) {
        if (e.target.id !== 'mrDTrQ') return;
        TRX.q = e.target.value.trim(); $('mrDTr').querySelector('.ds').innerHTML = trRows();
      });
      $('mrDInfo').addEventListener('keydown', function (e) {        // Enter trong ô tìm: điền tên đầu bảng, không lưu hồ sơ
        if (e.target.id !== 'mrDTrQ' || e.key !== 'Enter') return;
        e.preventDefault(); const b = $('mrDTr').querySelector('[data-truse]'); if (b && TRX.q) trFill(b.dataset.truse);
      });
      $('mrDInfo').addEventListener('click', async function (e) {
        const use = e.target.closest('[data-truse]'), all = e.target.closest('[data-trall]'), auto = e.target.closest('[data-trauto]'), add = e.target.closest('[data-tradd]');
        const n = String(EDIT.rec.work || '').trim();
        if (use) trFill(use.dataset.truse);
        else if (all) { TRX = TRX ? null : { key: EDIT.s.key, q: '' }; trHint(); }
        else if (auto) {
          if (!TR) { toast('Chưa đọc được danh sách trường. Hãy dán MosReg.gs bản 3.4 và Triển khai → Phiên bản mới.', 'error'); return; }
          if (!TR.length) { toast('Danh sách trường đang trống. Hãy dán vào thẻ Hạng Mục cột S-T, hoặc Cài đặt chung → Tên trường.', 'error'); return; }
          const b = trBest(n);
          if (b.state === 'ok') toast('Tên trường đã đúng theo danh sách.', 'success');
          else if (b.state === 'sure') { trFill(b.n); toast('Đã sửa thành: ' + b.n + '. Bấm Lưu để ghi lại.', 'success'); }
          else {                 // chưa chắc chắn thì không tự điền, mở bảng cho chọn
            if (b.state === 'none') { TRX = { key: EDIT.s.key, q: '' }; trHint(); }
            $('mrDTr').scrollIntoView({ block: 'nearest' });
            toast(b.state === 'maybe' ? 'Có tên gần giống nhưng chưa chắc chắn. Hãy bấm chọn trong bảng.' : 'Không nhận ra trường này. Hãy chọn trong danh sách.', 'info');
          }
        } else if (add) {
          busy(add, true);
          try { toast((await trAdd([{ n: n, v: trAbbr(EDIT.s.work, n) }])).message, 'success'); } catch (er) { toast(er.message, 'error'); busy(add, false); }
        }
      });

      /* ----- Gợi ý khi gõ: dùng chung cho hồ sơ, danh sách chính thức, cửa sổ Tên trường ----- */
      const TR_IN = '#mrDInfo [data-f="work"], #mrOffBody [data-work], #mrTrBody [data-trn]';
      let POP = null;           // { el, input, i }
      function popOff() { if (POP) { POP.el.remove(); POP = null; } }
      function popList(t) {
        const f = trFlat(t), c = f.replace(/ /g, '');
        if (TR && TR.length) {
          if (!f) return [];
          const got = {}; trRank(t).forEach(function (o) { got[o.x.n] = o.s; });
          return TR.map(function (x) {
            const s = Math.max(got[x.n] || 0, x.ab.some(function (a) { return a.indexOf(c) === 0; }) ? 0.9 : 0, TIM.khop(x.f, f) ? 0.85 : 0);
            return { n: x.n, v: x.v, s: s };
          }).filter(function (o) { return o.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
        }
        const n = {};             // chưa có danh sách: lấy các tên đang có trong file, tên nhiều bạn ghi lên trước
        Object.keys(BYKEY || {}).forEach(function (k) { const w = String(BYKEY[k].rec.work || '').trim(); if (w && w !== t && f && TIM.khop(w, t)) n[w] = (n[w] || 0) + 1; });
        return Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 8).map(function (w) { return { n: w, v: '' }; });
      }
      function popOn(input) {
        popOff();
        const L = popList(input.value.trim()).filter(function (o) { return o.n !== input.value.trim(); });
        if (!L.length) return;
        const el = document.createElement('div'), b = input.getBoundingClientRect();
        el.className = 'tr-pop';
        el.innerHTML = L.map(function (o) { return '<div data-n="' + esc(o.n) + '">' + esc(o.n) + (o.v ? '<small>' + esc(o.v) + '</small>' : '') + '</div>'; }).join('');
        document.body.appendChild(el);
        const w = Math.min(Math.max(b.width, 300), window.innerWidth - 16), h = el.offsetHeight;
        el.style.width = w + 'px'; el.style.left = Math.max(8, Math.min(b.left, window.innerWidth - w - 8)) + 'px';
        el.style.top = (b.bottom + h + 8 > window.innerHeight && b.top > h ? b.top - h - 4 : b.bottom + 4) + 'px';
        POP = { el: el, input: input, i: -1 };
        el.addEventListener('mousedown', function (e) { const d = e.target.closest('[data-n]'); e.preventDefault(); if (d) popUse(d.dataset.n); });
      }
      function popUse(n) { const i = POP.input; popOff(); i.value = n; i.dispatchEvent(new Event('input', { bubbles: true })); popOff(); }
      ctx.on(document, 'input', function (e) { if (e.target.matches && e.target.matches(TR_IN)) popOn(e.target); });
      ctx.on(document, 'focusin', function (e) { if (e.target.matches && e.target.matches(TR_IN)) popOn(e.target); });
      ctx.on(document, 'focusout', function (e) { if (POP && e.target === POP.input) popOff(); });
      ctx.on(document, 'scroll', function (e) { if (POP && !POP.el.contains(e.target)) popOff(); }, true);
      ctx.on(document, 'keydown', function (e) {
        if (!POP || e.target !== POP.input) return;
        const d = POP.el.children;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault(); POP.i = (POP.i + (e.key === 'ArrowDown' ? 1 : -1) + d.length) % d.length;
          for (let i = 0; i < d.length; i++) d[i].classList.toggle('on', i === POP.i);
          d[POP.i].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' && POP.i >= 0) { e.preventDefault(); popUse(d[POP.i].dataset.n); }
        else if (e.key === 'Escape') { e.stopPropagation(); popOff(); }
      }, true);

      /* ----- Cửa sổ 🏫 Tên trường: sửa hàng loạt ----- */
      let TF = null;            // { scope, list: [{ old, rows, state, n, on }] }
      function trScopes() {
        const live = function (r) { return !r.rec.hidden; };
        const all = [].concat.apply([], sideIds().map(function (x) { return ROWS[x]; }));
        const fd = $('mrFD').value, loc = $('mrF').value || $('mrQ').value.trim() || fd || GROUP;
        const out = [];
        if (Object.keys(SEL).length) out.push(['sel', 'Đang chọn', all.filter(function (r) { return SEL[r.s.key]; })]);
        if (loc) out.push(['loc', 'Đang lọc' + (fd ? ' · ngày ' + fd.slice(0, 5) : ''), filtered()]);
        out.push(['side', 'Cả ' + SIDES[S.side], ROWS[S.side].filter(live)]);
        if (sideIds().length > 1) out.push(['all', 'Cả file', all.filter(live)]);
        return out;
      }
      $('mrTruong').addEventListener('click', async function () {
        if (EDIT && isDirty()) { toast('Hồ sơ ' + (EDIT.rec.name || 'đang mở') + ' có thay đổi chưa lưu. Bấm Lưu hoặc đóng hồ sơ trước.', 'error'); return; }
        busy(this, true); await loadTruong(true); busy(this, false);      // đọc lại, phòng khi vừa sửa thẳng trong Google Sheet
        if (!TR) { toast('Chưa đọc được danh sách trường. Hãy dán MosReg.gs bản 3.4 và Triển khai → Phiên bản mới.', 'error'); return; }
        TF = { scope: trScopes()[0][0], view: lsGet('thk_mr_trv') === 'name' ? 'name' : 'each', list: [] };
        trBuild();
        openModal('mrMTr');
      });
      function trBuild() {
        const by = {}, best = {}, sc = trScopes().find(function (x) { return x[0] === TF.scope; }) || trScopes()[0];
        let ok = 0; TF.scope = sc[0];
        sc[2].forEach(function (r) {
          const o = String(r.rec.work || '').trim(), k = TF.view === 'each' ? r.s.key : '=' + o;
          if (by[k]) { by[k].rows.push(r); return; }
          const b = best['=' + o] || (best['=' + o] = trBest(o));
          if (b.state === 'ok') { ok++; return; }
          by[k] = { old: o, rows: [r], state: b.state, n: b.n, on: b.state === 'sure' };
        });
        const rank = { sure: 0, maybe: 1, none: 2 };
        TF.ok = ok; TF.list = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return rank[a.state] - rank[b.state] || b.rows.length - a.rows.length || a.old.localeCompare(b.old, 'vi'); });
        drawTr();
      }
      function drawTr() {
        $('mrTrScope').innerHTML = '<b>Sửa cho:</b>' + trScopes().map(function (x) { return '<button type="button" data-trs="' + x[0] + '" class="' + (x[0] === TF.scope ? 'on' : '') + '">' + esc(x[1]) + ' (' + x[2].length + ')</button>'; }).join('');
        const n = function (s) { return TF.list.filter(function (x) { return x.state === s; }).reduce(function (a, x) { return a + x.rows.length; }, 0); };
        ROOT.querySelectorAll('#mrTrView [data-trv]').forEach(function (b) { b.classList.toggle('on', b.dataset.trv === TF.view); });
        $('mrTrInfo').innerHTML = (TR.length ? '' : 'Danh sách trường đang trống. Gõ tên đúng vào ô Sửa thành rồi bấm ✔ Sửa, hoặc bấm <b>⚙️ Danh sách trường</b> để dán cả danh sách.<br>') + '✅ ' + TF.ok + ' bạn đã đúng · 🟢 ' + n('sure') + ' bạn nhận ra chắc chắn (tích sẵn) · 🟡 ' + n('maybe') + ' bạn gần giống, hãy xem rồi tích · ⚪ ' + n('none') + ' bạn không có trong danh sách';
        $('mrTrBody').innerHTML = TF.list.map(function (x, i) {
          const who = x.rows.slice(0, 3).map(function (r) { return r.rec.name; }).join(', ') + (x.rows.length > 3 ? '...' : '');
          return '<tr class="' + x.state + '"><td><input type="checkbox" data-trc="' + i + '"' + (x.on ? ' checked' : '') + (x.n ? '' : ' disabled') + '></td>' +
            '<td>' + (TF.view === 'each' ? '<b>' + esc(who) + '</b><div>' + (x.old ? esc(x.old) : '<i>(để trống)</i>') + '</div>' : (x.old ? esc(x.old) : '<i>(để trống)</i>') + '<div class="mr-note">' + x.rows.length + ' bạn: ' + esc(who) + '</div>') + '</td>' +
            '<td><input class="input" autocomplete="off" data-trn="' + i + '" value="' + esc(x.n) + '" placeholder="Gõ tên hoặc viết tắt để tìm"></td>' +
            '<td><button class="btn btn-ghost btn-sm" type="button" data-tr1="' + i + '"' + (x.n && x.n !== x.old ? '' : ' disabled') + ' title="Lưu ngay riêng dòng này">✔ Sửa</button></td></tr>';
        }).join('') || '<tr><td colspan="4" class="mr-note">🎉 Mọi tên trường đã đúng danh sách.</td></tr>';
        trBtn();
      }
      function trPick() { return TF.list.filter(function (x) { return x.on && x.n && x.n !== x.old; }); }
      function trBtn() {
        const p = trPick(), n = p.reduce(function (a, x) { return a + x.rows.length; }, 0), can = TF.list.filter(function (x) { return x.n; });
        $('mrTrApply').textContent = '✔ Sửa tất cả (' + n + ' bạn đang tích)'; $('mrTrApply').disabled = !n;
        $('mrTrAll').checked = can.length > 0 && can.every(function (x) { return x.on; });
      }
      $('mrTrScope').addEventListener('click', function (e) { const b = e.target.closest('[data-trs]'); if (b) { TF.scope = b.dataset.trs; trBuild(); } });
      $('mrTrBody').addEventListener('change', function (e) { const i = e.target.dataset.trc; if (i != null) { TF.list[i].on = e.target.checked; trBtn(); } });
      $('mrTrBody').addEventListener('input', function (e) {
        const i = e.target.dataset.trn; if (i == null) return;
        const x = TF.list[i], c = ROOT.querySelector('#mrTrBody [data-trc="' + i + '"]');
        x.n = e.target.value.trim();
        x.on = trIn(x.n);      // chọn đúng 1 tên trong danh sách thì tự tích
        c.checked = x.on; c.disabled = !x.n; ROOT.querySelector('#mrTrBody [data-tr1="' + i + '"]').disabled = !x.n || x.n === x.old; trBtn();
      });
      $('mrTrAll').addEventListener('change', function () { const on = this.checked; TF.list.forEach(function (x) { x.on = on && !!x.n; }); drawTr(); });
      $('mrTrView').addEventListener('click', function (e) { const b = e.target.closest('[data-trv]'); if (b) { TF.view = b.dataset.trv; lsSet('thk_mr_trv', TF.view); trBuild(); } });
      async function trSave(pick, btn) {
        const recs = [], add = [];
        pick.forEach(function (x) {
          x.rows.forEach(function (r) { const c = clone((BYKEY[r.s.key] || r).rec); c.work = x.n; recs.push(c); });
          if ($('mrTrNew').checked && !trIn(x.n)) add.push({ n: x.n, v: trAbbr(x.old, x.n) });
        });
        if (!recs.length) return;
        busy(btn, true, 'Đang lưu...');
        let step = '';
        try {
          await saveRecs(recs, null, true);
          pick.forEach(function (x) { x.old = x.n; });
          if (add.length) { step = 'Đã sửa hồ sơ, nhưng chưa lưu được tên mới vào danh sách: '; await trAdd(add); }
          toast('Đã sửa tên trường cho ' + recs.length + ' bạn.' + (add.length ? ' Đã thêm ' + add.length + ' tên vào danh sách.' : ''), 'success');
        } catch (err) { toast(step + err.message, 'error'); if (!step) { busy(btn, false); trBtn(); return; } }
        busy(btn, false);
        // Giữ lại chữ đang gõ ở các dòng chưa lưu
        const keep = {}; TF.list.forEach(function (x) { if (pick.indexOf(x) < 0) keep[x.rows[0].s.key] = x; });
        trBuild();
        TF.list.forEach(function (x) { const o = keep[x.rows[0].s.key]; if (o && o.old === x.old && o.n) { x.n = o.n; x.on = o.on; } });
        drawTr();
      }
      $('mrTrApply').addEventListener('click', function () { trSave(trPick(), this); });
      $('mrTrBody').addEventListener('click', function (e) { const b = e.target.closest('[data-tr1]'); if (b) trSave([TF.list[+b.dataset.tr1]], b); });
      // Đọc danh sách dán vào: "Tên | Viết tắt", 2 cột từ Excel, "Tên (VT)" hoặc "Tên - VT"
      function trParse(t) {
        const seen = {}, out = [];
        String(t).split(/\r?\n/).forEach(function (l) {
          let c = l.split(/[\t|;]/).map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^\d+[.)]?$/.test(x); });
          if (!c.length) return;
          if (c.length === 1) {
            c[0] = c[0].replace(/^\d+[.)]\s+/, '');
            const m = c[0].match(/^(.*\S)\s*\(([^()]{2,20})\)$/) || c[0].match(/^(.*\S)\s+[-–:]\s+([A-ZĐ][A-ZĐ0-9.&]{1,7})$/);
            if (m) c = [m[1], m[2]];
          }
          const n = c.slice().sort(function (a, b) { return b.length - a.length; })[0];      // cột dài nhất là tên đầy đủ
          const v = c.filter(function (x) { return x !== n; }).join(', ');
          if (/^(ten truong|ten day du|truong dai hoc|ten)( |$)/.test(trFlat(n)) && /viet tat|ky hieu|^ma/.test(trFlat(v))) return;   // hàng tiêu đề
          if (!seen[n]) { seen[n] = 1; out.push({ n: n, v: v }); }
        });
        return out;
      }
      $('mrTrOpen').addEventListener('click', function () { closeModals(); openSet('truong'); });

      /* ================= GỢI Ý XẾP CA (nhiều học viên) ================= */
      let SG = null;   // { side, pool, nSel, form, days: { ngày: 1 }, row: { khóa: ngày riêng }, un: { khóa: 1 = bỏ tích } }
      $('mrSuggest').addEventListener('click', function () {
        const rows = ROWS[S.side].filter(function (r) { return !r.rec.hidden; });
        const n = Object.keys(SEL).length;
        SG = { side: S.side, nSel: n, form: true, days: {}, row: {}, un: {}, pool: n ? rows.filter(function (r) { return SEL[r.s.key]; }) : rows.filter(function (r) { return !isSched(r); }) };
        drawSug();
        openModal('mrMSug');
      });
      function drawSug() {
        const side = SG.side, used = usedCount(side);
        // Ngày chọn thêm: ngày đang mở, còn hạn, còn slot (giống phần Dời ngày). Ngày không đạt vẫn hiện nhưng khóa
        const days = lichOf(side).map(function (e) { return { date: e.date, st: doiState(side, e.date, used) }; }).filter(function (x) { return x.st.why !== 'đã thi'; });
        const open = days.filter(function (x) { return x.st.ok; });
        const all = open.map(function (x) { return x.date; }).filter(function (d) { return SG.days[d]; });
        const tt = true;      // trạng thái luôn theo form đăng ký
        SUG = suggestMany(SG.pool, side, function (key) {
          const o = SG.row[key];
          return o === 'form' ? { form: true, days: [], tt: tt } : o ? { form: false, days: [o], tt: tt } : { form: SG.form, days: all, tt: tt };
        });
        $('mrSugDays').innerHTML = '<b>Lịch đăng ký:</b><button type="button" data-sgf="1" class="' + (SG.form ? 'on' : '') + '">📝 Giữ như form</button><span class="mr-note">hoặc đổi tất cả sang:</span>' + days.map(function (x) {
          return '<button type="button" data-sgd="' + esc(x.date) + '" class="' + (x.st.ok && SG.days[x.date] ? 'on' : '') + '"' + (x.st.ok ? '' : ' disabled') + ' title="' + esc(x.st.ok ? weekday(x.date) + ', ' + x.date : x.st.why) + '">' +
            esc(shortDate(x.date)) + ' · ' + esc(x.st.ok ? (x.st.left === Infinity ? 'không giới hạn' : 'còn ' + x.st.left) : x.st.why) + '</button>';
        }).join('');
        const nOk = SUG.filter(function (x) { return x.ok; }).length, lone = SUG.filter(function (x) { return x.lone; }).length, nCx = SG.nSel ? SG.pool.filter(function (r) { return allCancel(r.rec); }).length : 0;
        $('mrSugInfo').innerHTML = (SG.nSel ? '<b>' + SG.nSel + '</b> học viên đang chọn' : 'Học viên <b>chưa xếp đủ</b> ở ' + SIDES[side]) +
          ' · ✅ ' + nOk + ' xếp được · ⚠️ ' + (SUG.length - nOk) + ' chưa xếp được' + (lone ? ' · 🕐 ' + lone + ' bạn 1 môn phải vào ca khó' : '') +
          (SG.nSel && !SUG.length ? '<br>Các bạn này đã có đủ ngày và ca. Muốn đổi ngày thì lọc ngày đang thi rồi bấm <b>↪ Dời</b>.' : '') +
          (nCx ? ' · ❌ ' + nCx + ' bạn đã hủy thi, không xếp' : '') +
          (!SG.form ? '<br>Lịch đăng ký của bạn được tích sẽ đổi sang ngày mới. Lịch gốc trên form vẫn giữ để xem lại.' : '') +
          (SUG.placed ? '<div style="margin-top:6px"><b>Nếu áp dụng hết:</b>' + sugFill(SUG, side) + '</div>' : '');
        $('mrSugBody').innerHTML = SUG.map(function (x, i) {
          const r = BYKEY[x.s.key], k = x.s.key, own = SG.row[k] || '';
          const st = x.rec.subs.filter(function (y) { return SUBJ[y.mon]; }).map(function (y) { return esc(y.mon) + ': ' + esc(y.ttThi || TT[y.tt] || 'chưa rõ'); }).join(' · ');
          return '<tr><td>' + (x.ok ? '<input type="checkbox" data-sug="' + i + '"' + (SG.un[k] ? '' : ' checked') + '>' : '') + '</td>' +
            '<td><b>' + esc(x.rec.name) + '</b> ' + (r && has(r, 'p') ? '<span title="Đang bị đánh dấu trùng">🟣</span>' : '') +
              '<div style="font-size:11.5px">' + subChips(x.rec) + '</div></td>' +
            '<td style="max-width:230px;font-size:12px">' + (r && x.rec.lich !== r.rec.lich ? '<s style="opacity:.6">' + esc(dkOf(x.s, r.rec) || '—') + '</s><br>→ <b>' + esc(x.rec.lich) + '</b>' : esc(dkOf(x.s, x.rec) || '—')) + '</td>' +
            '<td><select class="input" data-sgr="' + esc(k) + '" aria-label="Đổi lịch đăng ký của ' + esc(x.rec.name) + '"><option value="">Theo dòng trên</option><option value="form"' + (own === 'form' ? ' selected' : '') + '>Giữ như form</option>' +
              open.map(function (d) { return '<option value="' + esc(d.date) + '"' + (own === d.date ? ' selected' : '') + '>' + esc(d.date) + '</option>'; }).join('') + '</select></td>' +
            '<td style="font-size:12.5px">' + (x.ok ? '✅ ' + esc(x.text) + (x.lone ? ' <span class="mr-chip y">🕐 ca khó</span>' : '') : '<span style="color:#b45309">⚠️ ' + esc(x.text) + '</span>') + '<div class="mr-note">' + st + '</div></td></tr>';
        }).join('') || '<tr><td colspan="5" class="mr-note">Không có học viên nào cần xếp.</td></tr>';
        sugCount();
      }
      function sugCount() {
        const c = Array.prototype.slice.call(ROOT.querySelectorAll('#mrSugBody [data-sug]')), n = c.filter(function (x) { return x.checked; }).length;
        $('mrSugAll').checked = n > 0 && n === c.length;
        $('mrSugApply').textContent = '✔ Áp dụng (' + n + ')';
      }
      $('mrSugDays').addEventListener('click', function (e) {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.sgf) { SG.form = true; SG.days = {}; }
        else { if (SG.days[b.dataset.sgd]) delete SG.days[b.dataset.sgd]; else SG.days[b.dataset.sgd] = 1; SG.form = !Object.keys(SG.days).length; }
        drawSug();
      });
      $('mrSugBody').addEventListener('change', function (e) {
        const d = e.target.dataset;
        if (d.sgr) { if (e.target.value) SG.row[d.sgr] = e.target.value; else delete SG.row[d.sgr]; drawSug(); return; }
        if (d.sug) { const k = SUG[+d.sug].s.key; if (e.target.checked) delete SG.un[k]; else SG.un[k] = 1; sugCount(); }
      });
      $('mrSugAll').addEventListener('change', function () {
        const on = this.checked;
        ROOT.querySelectorAll('#mrSugBody [data-sug]').forEach(function (c) { c.checked = on; const k = SUG[+c.dataset.sug].s.key; if (on) delete SG.un[k]; else SG.un[k] = 1; });
        sugCount();
      });
      $('mrSugApply').addEventListener('click', async function () {
        const recs = Array.prototype.filter.call(ROOT.querySelectorAll('#mrSugBody [data-sug]'), function (c) { return c.checked; })
          .map(function (c) { return SUG[+c.dataset.sug].rec; });
        if (!recs.length) { toast('Chưa chọn gợi ý nào.', 'error'); return; }
        const btn = this;
        busy(btn, true, 'Đang lưu...');
        try {
          await saveRecs(recs);
          closeModals();
          SEL = {};
          renderStudents();
          toast('Đã xếp ca cho ' + recs.length + ' học viên.', 'success');
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });

      /* ================= TỔNG QUAN CA THI (bên phải) ================= */
      // Bản đồ nhiệt: mỗi hàng 1 ngày thi, mỗi cột 1 ca (hoặc buổi / ngày). Ô càng đậm càng đầy.
      // Bật / tắt chế độ xem slot còn trống (dùng chung cho khung Sức chứa và tab Lịch & ca)
      let slotFree = lsGet('thk_mr_free') === '1';
      function freeTxt(n, cap, small) {
        const k = cap - n;
        if (small) return k < 0 ? -k + '<small>vượt</small>' : k + '<small>' + (k ? 'trống' : 'hết') + '</small>';
        return k < 0 ? 'vượt ' + (-k) : k ? 'còn ' + k : 'hết chỗ';
      }
      ['mrPOverWrap', 'mrPSlots'].forEach(function (id) {
        $(id).addEventListener('click', function (e) {
          if (!e.target.closest('[data-free]')) return;
          slotFree = !slotFree; lsSet('thk_mr_free', slotFree ? '1' : '0');
          if (S.tab === 'slots') renderSlots(); else renderOver();
        });
      });
      function renderOver() {
        const box = $('mrPOver');
        const T = catCaTime();
        const list = lichOf(S.side);
        const u = usage(S.side);
        const md = modeOf(S.side), US = unitsOf(S.side);
        const head = '<div class="hm-h"><b>Sức chứa ' + (md === 'ca' ? 'ca thi' : md === 'buoi' ? 'buổi thi' : 'ngày thi') + '</b><span class="mr-faint" style="font-size:12px">' + esc(SIDES[S.side]) + '</span>' +
          '<span style="flex:1"></span><button class="mr-free' + (slotFree ? ' on' : '') + '" type="button" data-free>Slot trống</button><span class="mr-link" style="font-size:12px" data-gotab="slots">Mở rộng ↗</span><span class="mr-link" style="font-size:12px" data-side-off title="Thu gọn khung này thành biểu tượng">✕</span></div>';
        if (!list.length) { box.innerHTML = head + '<div class="hm-note" style="padding:14px">Chưa có ngày thi. <span class="mr-link" data-gotab="lich">✏️ Thêm ngày thi & sức chứa</span><span class="th-only">Quản trị viên thêm ở chế độ quản trị.</span></div>'; return; }
        let th1 = '', th2 = '<th></th>';
        if (md === 'ca') th1 = '<tr><th></th><th colspan="3">Sáng</th><th colspan="3">Chiều</th></tr>';
        US.forEach(function (c) { th2 += '<th>' + (isHourCa(c) ? esc(c) + (T[c] ? '<br><span style="font-weight:500">' + esc(T[c]) + '</span>' : '') : esc(c === 'NG' ? 'Cả ngày' : UNIT_NAME[c].replace('Buổi ', ''))) + '</th>'; });
        const rows = list.map(function (e) {
          const cells = US.map(function (c, k) {
            const n = (u[e.date + '|' + c] || []).length;
            const raw = e.caps[k];
            const cap = (raw === '' || raw == null) ? Infinity : (parseInt(raw, 10) || 0);
            const tip = e.date + ' · ' + (isHourCa(c) ? unitLong(c) : UNIT_NAME[c]) + ' · ' + n + (cap === Infinity ? ' (không giới hạn)' : ' / ' + cap) + (e.note ? ' · ' + e.note : '');
            if (cap === 0) return '<td><div class="hm-c cx" title="' + esc(tip + ' · đóng ca') + '">' + (n || '–') + '<small>đóng</small></div></td>';
            if (cap === Infinity) return '<td><div class="hm-c cu" data-slot="' + esc(e.date + '|' + c) + '" title="' + esc(tip) + '">' + n + '<small>∞</small></div></td>';
            const r = n / cap;
            const cls = n === 0 ? 'c0' : r >= 1 ? 'c4' : r >= 0.8 ? 'c3' : r >= 0.5 ? 'c2' : 'c1';
            return '<td><div class="hm-c ' + cls + '" data-slot="' + esc(e.date + '|' + c) + '" title="' + esc(tip) + '">' + (slotFree ? freeTxt(n, cap, true) : n + '<small>/' + cap + '</small>') + '</div></td>';
          }).join('');
          return '<tr><td class="dl">' + esc(shortDate(e.date)) + '<small>' + esc(weekday(e.date)) + '</small></td>' + cells + '</tr>';
        }).join('');
        box.innerHTML = head + '<div class="hm-wrap"><table class="hm"><thead>' + th1 + '<tr>' + th2 + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
          '<div class="hm-leg"><span><i style="background:#f3f0ea"></i>Trống</span><span><i style="background:#f3ead6"></i>&lt;50%</span><span><i style="background:#e2c98f"></i>50–80%</span>' +
          '<span><i style="background:#fde68a"></i>Gần đầy</span><span><i style="background:#fecaca"></i>Đầy</span><span><i style="border:1px dashed #cbd5e1"></i>Không giới hạn</span></div>' +
          '<div class="hm-note">' + (slotFree ? 'Số trong ô = <b>slot còn trống</b>. ' : '') + 'Bấm 1 ô để xem danh sách học viên của ca đó.</div>';
      }
      // Việc cần xử lý: gom lỗi, trùng, môn chưa xếp, chưa đủ phí. Bấm để lọc ngay.
      function renderTodo() {
        const rows = ROWS[S.side].filter(function (r) { return !r.rec.hidden; });
        const nm = function (L) { return L.length === 1 ? ' · <b>' + esc(L[0].rec.name || '') + '</b>' : ''; };
        const R = rows.filter(function (r) { return has(r, 'r'); });
        const P = rows.filter(function (r) { return has(r, 'p'); });
        const U = rows.filter(function (r) { return !allCancel(r.rec) && !isSched(r); });
        const nU = U.reduce(function (a, r) { return a + activeSubs(r.rec).filter(function (x) { return !(x.date && x.ca); }).length; }, 0);
        const L = function (k) { return rows.filter(function (r) { return lacks(r, k); }); };
        const F0 = L('nofee'), F1 = L('partfee'), C0 = L('nocode'), Z0 = L('nozalo');
        const B0 = L('nobill'), E = rows.filter(function (r) { return has(r, 'r') || has(r, 'p'); });
        const A = rows.filter(function (r) { return activeSubs(r.rec).length; }).length;
        const cl = CACHE.codeLog, cur = GROUP ? '' : $('mrF').value;
        const wait = waitOff(), nW = wait.reduce(function (a, x) { return a + x.paid; }, 0), nIn = offOf('').length;
        // Mỗi bước: [bộ lọc, tên, số còn lại, tổng, chữ sau số, chữ khi xong, [[bộ lọc con, chữ, số]...], ghi chú khi rê chuột]
        const steps = [
          ['err', 'Kiểm tra', E.length, rows.length, 'bạn có lỗi' + nm(E), 'Không có lỗi', [['r', 'Sai', R.length], ['p', 'Trùng', P.length]]],
          ['unsched', 'Xếp ca', U.length, A, 'bạn' + (nU ? ' · ' + nU + ' môn' : '') + nm(U), 'Đã xếp đủ', []],
          ['unpaid', 'Lệ phí', F0.length + F1.length, A, 'bạn chưa đủ' + nm(F0.concat(F1)), 'Đã đủ hết', [['nofee', 'Chưa có', F0.length], ['partfee', 'Còn thiếu', F1.length], ['nobill', 'Chưa bill', B0.length]]],
          ['nocode', 'Mã kích hoạt', cl ? C0.length : null, A, 'bạn chưa cấp' + nm(C0), 'Đã cấp hết', [], cl && cl.err ? 'Chưa đọc được kho mã: ' + cl.err : ''],
          ['nozalo', 'Nhóm Zalo', Z0.length, A, 'bạn chưa tích' + nm(Z0), 'Đã vào hết', []],
          ['official', 'DS chính thức', nW, nW + nIn, 'bạn chưa đưa vào', nIn ? 'Đã có ' + nIn + ' dòng' : 'Chưa có ai', [], 'Mở tab DS chính thức']
        ];
        // Bước đã xong thì ẩn. Riêng Lệ phí: đủ tiền nhưng còn bạn chưa gửi bill thì vẫn hiện để không sót
        const show = steps.filter(function (x) { return x[2] !== 0 || x[6].some(function (y) { return y[2]; }); });
        const nTodo = show.filter(function (x) { return x[2] !== null; }).length;
        $('mrTodoN').textContent = nTodo || '';
        $('mrTodoOn').title = 'Mở khung Việc cần xử lý' + (nTodo ? ' (' + nTodo + ' việc)' : ' (đã xong hết)');
        $('mrTodo').innerHTML = '<div class="hm-h"><b>Việc cần xử lý</b>' + (nTodo ? '<span class="fee-b fee-bad">' + nTodo + ' việc</span>' : '') +
          '<span style="flex:1"></span><span class="mr-link" style="font-size:12px" data-todo-off title="Thu gọn khung này thành biểu tượng">Thu gọn ✕</span></div>' + (show.length ? '' : '<div class="td-ok">✅ Không còn việc nào cần xử lý ở ' + esc(SIDES[S.side]) + '.</div>') + show.map(function (x, i) {
          const n = x[2], done = n === 0 && !(x[0] === 'official' && !nIn), subs = x[6].filter(function (y) { return y[2]; });
          const pc = x[3] ? Math.round((x[3] - (n || 0)) / x[3] * 100) : 0;
          return '<div class="fl-c' + (done ? ' done' : '') + (cur === x[0] ? ' on' : '') + '" data-todo="' + x[0] + '" style="--fc:' + FLOW_COLOR[steps.indexOf(x)] + '" title="' + esc(x[7] || 'Bấm để lọc, bấm lại để bỏ lọc') + '">' +
            '<div class="fl-h"><i>' + (done ? '✓' : i + 1) + '</i><span>' + x[1] + '</span>' +
            '<div class="fl-n">' + (n === null ? '<em>Đang đọc kho mã…</em>' : n ? '<b>' + n + '</b><em>' + x[4] + '</em>' : '<em>' + x[5] + '</em>') + (x[7] && cl && cl.err ? ' ⚠️' : '') + '</div></div>' +
            '<div class="fl-bar"><u style="width:' + (n === null ? 0 : pc) + '%"></u></div>' +
            '<div class="fl-s">' + subs.map(function (y) { return '<span data-todo="' + y[0] + '"' + (cur === y[0] ? ' class="on"' : '') + '>' + y[1] + ' ' + y[2] + '</span>'; }).join('') + '</div></div>';
        }).join('');
        renderDPos();
      }
      // Ngày thi còn học viên ĐỦ LỆ PHÍ đã xếp nhưng chưa có trong danh sách chính thức
      function waitOff() {
        return lichOf(S.side).map(function (e) {
          const all = officialRows(e.date), paid = all.filter(function (x) { return isPaid(x.r.rec); });
          return { date: e.date, all: all.length, had: offOf(e.date).length, paid: paid.filter(function (x) { return !offRowOf(x.r.s.key, e.date); }).length, ok: paid.length };
        }).filter(function (x) { return x.all; });
      }
      $('mrTodo').addEventListener('click', function (e) {
        if (e.target.closest('[data-todo-off]')) { setTodo(true); return; }
        const t = e.target.closest('[data-todo]'); if (!t) return;
        const v = t.dataset.todo;
        if (v === 'official') { goOfficial(); return; }
        const same = !GROUP && $('mrF').value === v;
        GROUP = ''; SEL = {}; $('mrF').value = same ? '' : v; SHOWN = PAGE_SIZE; renderStudents();
      });
      async function goOfficial() {
        if (EDIT && !(await okToLeave())) return;
        if (EDIT) closePanel(true);
        S.tab = 'official'; renderAll();
      }
      $('mrPOverWrap').addEventListener('click', function (e) {
        const g = e.target.closest('[data-gotab]'); if (g) { S.tab = g.dataset.gotab; renderAll(); return; }
        if (e.target.closest('[data-side-off]')) setSide(true);
      });

      /* ================= ẢNH: dựng & chép vào bộ nhớ ================= */
      let h2cLoading = null;
      function loadH2C() {
        if (window.html2canvas) return Promise.resolve();
        if (!h2cLoading) {
          h2cLoading = new Promise(function (ok, fail) {
            const sc = document.createElement('script');
            sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
            sc.onload = ok;
            sc.onerror = function () { h2cLoading = null; fail(new Error('Không tải được công cụ tạo ảnh. Kiểm tra mạng.')); };
            document.head.appendChild(sc);
          });
        }
        return h2cLoading;
      }
      async function htmlToBlob(html) {
        await loadH2C();
        const host = $('mrCardHost');
        host.innerHTML = html;
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const canvas = await window.html2canvas(host.firstElementChild, { scale: 2, backgroundColor: null, logging: false });
        host.innerHTML = '';
        return await new Promise(function (ok) { canvas.toBlob(ok, 'image/png'); });
      }
      async function copyImage(html, btn, okMsg) {
        if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) {
          toast('Trình duyệt này chưa hỗ trợ sao chép ảnh. Hãy dùng Chrome hoặc Edge.', 'error'); return;
        }
        if (btn) busy(btn, true);
        try {
          // Tạo ClipboardItem ngay lúc bấm để trình duyệt cho phép ghi
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': htmlToBlob(html) })]);
          toast(okMsg, 'success');
        } catch (err) {
          toast('Không sao chép được ảnh: ' + (err && err.message ? err.message : 'lỗi trình duyệt'), 'error');
        }
        if (btn) busy(btn, false);
      }

      // Ảnh thông tin học viên
      function cardHtml(s, rec) {
        const T = catCaTime();
        const place = (D.cat.places && D.cat.places[rec.side]) || null;
        const need = feeNeed((rec.full || rec).subs);
        const amt = Number(rec.bill) || 0;
        const paid = need.n && (amt >= need.total || feeStatus(rec) === 'Đủ lệ phí');
        const lang = LANG[rec.lang] || rec.lang || '';
        const act = rec.subs.filter(function (x) { return SUBJ[x.mon] && x.ttThi !== CANCEL; });
        const dates = [];
        act.forEach(function (x) { if (x.date && x.ca && dates.indexOf(x.date) < 0) dates.push(x.date); });
        dates.sort(function (a, b) { return dkey(a) < dkey(b) ? -1 : 1; });
        const kv = function (k, v) { return '<span>' + k + '</span><b>' + esc(v || '—') + '</b>'; };
        const appName = { W: 'Word', E: 'Excel', PP: 'PowerPoint' };   // môn khác: dùng ký hiệu (vd GEN AI)
        const subCard = function (x) {
          const app = SUBJ[x.mon] ? appOf(x.mon) : '';
          const ver = !MOS6[x.mon] ? (SUBJ[x.mon] || x.mon) : (/365/.test(x.mon) ? 'Office 365' : 'Office 2019');
          let ca;
          if (x.ttThi === CANCEL) ca = '<div class="ic-ca cx"><div class="ic-lab">Ca thi</div><div class="v">Đã hủy thi</div></div>';
          else if (x.date && x.ca && !isHourCa(x.ca)) {
            ca = '<div class="ic-ca"><div class="ic-lab">' + (x.ca === DAY_CA ? 'Ngày thi' : 'Ngày · buổi thi') + '</div><div class="v">' + esc(x.date) + (x.ca !== DAY_CA ? ' · ' + esc(UNIT_NAME[x.ca]) : '') + '</div><div class="ic-small">' + esc(weekday(x.date)) + ' · giờ thi báo sau trên nhóm Zalo</div></div>';
          } else if (x.date && x.ca) {
            const k = CAS.indexOf(x.ca);
            ca = '<div class="ic-ca"><div class="ic-lab">Ca thi</div><div class="v">Ca ' + x.ca.slice(1) + (T[x.ca] ? ' · ' + esc(T[x.ca]) : '') + '</div>' +
              '<div class="ic-small">' + (k < 3 ? 'Buổi sáng' : 'Buổi chiều') + ' · ' + esc(weekday(x.date)) + ', ' + esc(x.date) + '</div>' +
              (roomOf(rec.key, x.date) ? '<div class="ic-small" style="color:#047857;font-weight:800">Phòng thi: ' + esc(roomOf(rec.key, x.date)) + '</div>' : '') + '</div>';
          } else ca = '<div class="ic-ca none"><div class="ic-lab">Ca thi</div><div class="v">' + (x.ttThi === MOVE ? 'Đang chờ xếp lịch mới' : 'Chưa xếp lịch') + '</div></div>';
          const st = subState(rec.side, x);
          if (st) ca = ca.replace(/<\/div>$/, '<div class="ic-st' + (st.closed ? ' x' : '') + '">' + (st.closed ? '🔒 ' : '🟢 ') + esc(st.text) + '</div></div>');
          return '<div class="ic-sub"><div class="hd"><div class="ic-ico ' + (MOS6[x.mon] ? (app || 'W') : 'AI') + '">' + ({ W: 'W', E: 'X', PP: 'P' }[app] || (MOS6[x.mon] ? '?' : String(x.mon).slice(0, 2))) + '</div>' +
            '<div><div class="nm">Môn ' + esc(appName[app] || x.mon) + '</div></div></div>' +
            '<div class="ic-tags" style="margin-top:8px"><span class="ic-tag">' + ver + '</span><span class="ic-tag l">Thi ' + esc(lang) + '</span>' +
            '<span class="ic-tag' + (x.tt === 'TL' ? ' tl' : '') + '">' + esc(TT[x.tt] || '') + '</span></div>' + ca + '</div>';
        };
        const dateBox = dates.length === 1
          ? '<div class="ic-big">' + esc(dates[0]) + '</div><div class="ic-small">' + esc(weekday(dates[0])) + ' · Thi ' + esc(lang) + '</div>'
          : dates.length > 1
            ? '<div class="ic-big" style="font-size:17px">' + dates.map(esc).join('<br>') + '</div><div class="ic-small">Thi ' + esc(lang) + '</div>'
            : '<div class="ic-big" style="font-size:18px;color:#64748b">Chưa xếp lịch</div><div class="ic-small">Thi ' + esc(lang) + '</div>';
        const feeBox = !need.n ? '<div class="ic-box ic-fee ok"><div class="ic-lab">Lệ phí thi</div><div class="ic-big" style="font-size:17px">Không tính phí</div></div>'
          : paid ? '<div class="ic-box ic-fee ok"><div class="ic-lab">Lệ phí thi</div><div class="ic-big">Đã đóng đủ</div><div class="ic-small">' + money(need.total) + ' · ' + need.n + ' môn</div></div>'
                 : '<div class="ic-box ic-fee bad"><div class="ic-lab">Lệ phí thi</div><div class="ic-big">Còn thiếu ' + money(need.total - amt) + '</div><div class="ic-small">Tổng ' + money(need.total) + ' · đã chuyển ' + money(amt) + '</div>' +
                   (feeDeadline(rec) ? '<div class="ic-small" style="color:#be123c;font-weight:800">Hạn chót: ' + esc(feeDeadline(rec).text) + '</div>' : '') + '</div>';
        return '<div class="ic ic-card"><div class="ic-top"></div>' +
          '<div class="ic-head"><div class="tt">' + esc(CARD_TITLE) + '</div><div class="side">📍 ' + esc(SIDES[rec.side]) + '</div></div>' +
          '<div class="ic-grid">' +
            '<div class="ic-box"><div class="ic-lab">Thông tin thí sinh<span class="ic-chip' + (rec.gender === 'M' ? ' m' : '') + '">' + esc(GENDER[rec.gender] || rec.gender || '?') + '</span></div>' +
              '<div class="ic-name">' + esc(rec.name) + '</div>' +
              '<div class="ic-kv">' + kv('Ngày sinh', rec.dob) + kv('Số CCCD', rec.cccd) + kv('Số điện thoại', rec.phone) + kv('Gmail', rec.email) +
                kv('Nơi công tác', rec.work) + kv('Tên Zalo', rec.zalo) + '</div></div>' +
            '<div class="ic-right"><div class="ic-two"><div class="ic-box ic-date"><div class="ic-lab">Ngày thi</div>' + dateBox + '</div>' + feeBox + '</div>' +
              '<div class="ic-box ic-place"><div class="ic-lab">Địa điểm thi · ' + esc(place && place.name ? place.name : SIDES[rec.side]) + '</div>' +
                '<b>' + esc(place && place.address ? place.address : 'Sẽ thông báo sau') + '</b>' +
                (place && place.map ? '<div class="mp">📍 Bản đồ: ' + esc(place.map.replace(/^https?:\/\//, '')) + '</div>' : '') + '</div></div>' +
          '</div>' +
          '<div class="ic-sec">' + (modeOf(rec.side) === 'ngay' ? 'MÔN THI · NGÀY THI' : modeOf(rec.side) === 'buoi' ? 'MÔN THI · BUỔI THI' : 'MÔN THI · CA THI') + '</div>' +
          '<div class="ic-subs">' + (rec.subs.length ? rec.subs.map(subCard).join('') : '<div class="ic-sub">Chưa có môn thi</div>') + '</div>' +
          '<div class="ic-bot"><div class="ic-warn"><div class="tt">LƯU Ý QUAN TRỌNG</div>' +
            (grouped(rec.side) ? ['📅 ' + DAY_NOTE] : []).concat(['⏰ ' + deadlineNote(rec)]).concat(CARD_NOTES).map(function (t) { return '<div class="it">' + esc(t) + '</div>'; }).join('') + '</div>' +
            '<div class="ic-contact"><div>' + esc(CARD_CONTACT) + '</div></div></div>' +
        '</div>';
      }
      /* ---------- 🎫 PHIẾU DỰ THI CHÍNH THỨC (lấy từ thẻ "Danh sách chính thức") ---------- */
      function offTips() { return rulesList((D.off && D.off.tips) || OFF_TIPS); }
      function offInfo(o, side) {
        const c = o.cells.map(function (x) { return String(x == null ? '' : x).trim(); }), T = catCaTime(), mode = modeOf(side), items = [];
        const place = (D.cat.places && D.cat.places[side]) || {};
        for (let k = 0; k < 6; k++) {
          c[12 + k].split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (t) {
            const code = Object.keys(SUBJ).find(function (y) { return y.toUpperCase() === t.toUpperCase(); }) || '';
            items.push({ code: code, k: k, name: code ? SUBJ[code] : t,
              when: mode === 'ca' ? 'Ca ' + (k + 1) : mode === 'buoi' ? UNIT_NAME[k < 3 ? 'SA' : 'CH'] : 'Trong ngày',
              time: mode === 'ca' ? (T['C' + (k + 1)] || '') : 'Giờ thi báo trên nhóm Zalo' });
          });
        }
        const day = dmy(toDate(c[1]));   // dòng nhập tay có thể ghi 3/1/2027
        return { row: o.z || c.join('|'), date: day, weekday: weekday(day), left: daysTo(day), name: c[3], gender: GENDER[c[2]] || c[2], dob: [c[4], c[5], c[6]].filter(Boolean).map(pad2).join('/'),
          cccd: c[7], email: c[8], phone: /^\d{9}$/.test(c[9]) ? '0' + c[9] : c[9], work: c[10], lang: LANG[c[11]] || c[11], kind: c[18], room: c[19], items: items,
          area: place.name || SIDES[side] || c[0], address: place.address || '', map: place.map || '', tips: offTips(), side: side };
      }
      /* Nối từng môn trong phiếu chính thức với đúng môn trong hồ sơ, để biết môn nào thi lần đầu, môn nào thi lại.
       * 1 dòng danh sách chỉ nhận 1 môn: có 2 lần cùng môn mà danh sách mới có 1 thì lần còn lại vẫn hiện ở phiếu đăng ký.
       * Trả về các môn đã có trong danh sách chính thức. */
      function offMatch(offs, subs) {
        const done = [];
        const pass = function (ok) {
          subs.forEach(function (x) {
            if (done.indexOf(x) >= 0 || x.ttThi === CANCEL || !x.date) return;
            offs.some(function (o) { return o.date === x.date && o.items.some(function (i) { if (i.sub || i.code !== x.mon || !ok(i, x)) return false; i.sub = x; done.push(x); return true; }); });
          });
        };
        pass(function (i, x) { return i.k === Math.max(0, unitOrd(x.ca)); });     // đúng cả ca
        pass(function () { return true; });                                        // cùng ngày, cùng môn, khác ca
        // Dòng nhập tay ghi tên môn web không nhận ra: coi như đã có, không báo thiếu
        subs.forEach(function (x) { if (done.indexOf(x) < 0 && offs.some(function (o) { return o.date === x.date && o.items.some(function (i) { return !i.code; }); })) done.push(x); });
        offs.forEach(function (o) {
          const l1 = /lần đầu/i.test(o.kind), tl = /thi lại/i.test(o.kind), seen = {};
          o.items.forEach(function (i) {
            const s = i.sub, p = i.code ? parseSubs(i.code, o.kind)[0] : null;
            const n = o.items.filter(function (y) { return y.code === i.code; }).length, k = seen[i.code] = (seen[i.code] || 0) + 1;
            i.tt = l1 !== tl ? (tl ? 'TL' : 'L1') : s && TT[s.tt] ? s.tt : (l1 && n > 1) ? (k === 1 ? 'L1' : 'TL') : (p && p.tt) || '';
            i.label = TT[i.tt] || '';
          });
        });
        return done;
      }
      function offRender(x) { return { off: x, rec: { name: x.name, cccd: x.cccd }, html: offCardHtml(x), text: offText(x) }; }
      function offCardHtml(x) {
        const kv = function (k, v) { return v ? '<span>' + k + '</span><b>' + esc(v) + '</b>' : ''; };
        const APP = { W: 'W', E: 'X', PP: 'P' };
        return '<div class="ic ic-card ok"><div class="ic-top"></div><div class="ic-head"><div class="tt">✅ ' + esc(OFF_TITLE) + '</div><div class="side">📍 ' + esc(x.area) + '</div></div>' +
          '<div class="ic-grid"><div class="ic-box"><div class="ic-lab">Thí sinh</div><div class="ic-name">' + esc(x.name) + '</div><div class="ic-kv">' +
              kv('Ngày sinh', x.dob) + kv('Giới tính', x.gender) + kv('Số CCCD', x.cccd) + kv('Số điện thoại', x.phone) + kv('Gmail', x.email) + kv('Nơi công tác', x.work) + kv('Ngôn ngữ thi', x.lang) + '</div></div>' +
            '<div class="ic-right"><div class="ic-two"><div class="ic-box ic-date"><div class="ic-lab">Ngày thi</div><div class="ic-big">' + esc(x.date) + '</div><div class="ic-small">' + esc(x.weekday) + '</div></div>' +
              '<div class="ic-box ic-room' + (x.room ? '' : ' no') + '"><div class="ic-lab">Phòng thi</div><div class="ic-big">' + esc(x.room || OFF_NOROOM) + '</div></div></div>' +
              '<div class="ic-box ic-place"><div class="ic-lab">Địa điểm thi · ' + esc(x.area) + '</div><b>' + esc(x.address || 'Sẽ thông báo sau') + '</b>' + (x.map ? '<div class="mp">📍 Bản đồ: ' + esc(x.map.replace(/^https?:\/\//, '')) + '</div>' : '') + '</div></div></div>' +
          '<div class="ic-sec">MÔN THI</div><div class="ic-subs">' + x.items.map(function (i) {
            const app = i.code ? appOf(i.code) : '', mos = !!MOS6[i.code];
            return '<div class="ic-sub"><div class="hd"><div class="ic-ico ' + (mos ? app : 'AI') + '">' + (mos ? APP[app] : esc(String(i.code || i.name).slice(0, 2))) + '</div><div class="nm">' + esc(i.name) + (i.label ? ' · ' + esc(i.label) : '') + '</div></div>' +
              '<div class="ic-ca"><div class="v">' + esc(i.when) + (i.time && modeOf(x.side) === 'ca' ? ' · ' + esc(i.time) : '') + '</div><div class="ic-small">' + (modeOf(x.side) === 'ca' ? esc(x.weekday) + ', ' + esc(x.date) : esc(i.time)) + '</div></div></div>';
          }).join('') + '</div>' +
          '<div class="ic-bot"><div class="ic-tip"><div class="tt">📌 DẶN DÒ TRƯỚC KHI THI</div>' + x.tips.map(function (t, k) { return '<p>' + (k + 1) + '. ' + esc(t) + '</p>'; }).join('') + '</div>' +
          '<div class="ic-contact"><div>' + esc(CARD_CONTACT) + '</div></div></div></div>';
      }
      function offText(x) {
        return [OFF_TITLE, '', 'Họ và tên: ' + x.name, 'Ngày thi: ' + x.weekday + ', ' + x.date, 'Phòng thi: ' + (x.room || OFF_NOROOM), 'Nơi thi: ' + x.area + (x.address ? ' – ' + x.address : '')]
          .concat(x.items.map(function (i) { return '- ' + i.name + (i.label ? ' (' + i.label + ')' : '') + ': ' + i.when + (i.time ? ' (' + i.time + ')' : ''); }), ['', 'Dặn dò:'], x.tips.map(function (t, k) { return (k + 1) + '. ' + t; })).join('\n');
      }
      function copyCardImage(s, rec, btn) {
        return copyImage(cardHtml(s, rec), btn, 'Đã sao chép ảnh thông tin ' + (rec.name || 'học viên') + '. Dán (Ctrl + V) vào Zalo.');
      }

      /* ================= CẤP MÃ KÍCH HOẠT (dùng kho của mục 🔑 Mã kích hoạt) ================= */
      let MOSD = null, CODE_RES = [];
      const APP_RE = { W: /word/i, E: /excel/i, PP: /(ppt|power)/i };
      function mosSubjectsFor(app) {
        if (KW[app]) {   // từ khóa kho mã cài ở ⚙️ Cài đặt chung
          const k = String(KW[app]).toLowerCase();
          return ((MOSD && MOSD.subjects) || []).filter(function (x) { return String(x.name).toLowerCase().indexOf(k) >= 0; });
        }
        if (!APP_RE[app]) {   // môn ngoài MOS (vd GEN AI): tìm môn trong kho có tên chứa ký hiệu, ở mọi nhóm
          const re = new RegExp(String(app).replace(/[.*+?^${}()|[\]\\]/g, '').replace(/\s+/g, '\\s*'), 'i');
          return ((MOSD && MOSD.subjects) || []).filter(function (x) { return re.test(x.name); });
        }
        return ((MOSD && MOSD.subjects) || []).filter(function (x) { return (x.group || (/\bMOS\b/i.test(x.name) ? 'MOS' : 'Khác')) === 'MOS' && APP_RE[app].test(x.name); });
      }
      function digits(t) { return String(t || '').replace(/\D/g, ''); }
      function codeGuide(names) {
        const g = (MOSD && MOSD.guides && MOSD.guides.MOS) || '';
        const sp = names.length ? SEARCH_TITLE + '\n' + names.map(function (n) { return SEARCH_BULLET + n; }).join('\n') : '';
        return [g, sp].filter(Boolean).join('\n\n');
      }
      // Tất cả mã của học viên: mã đã cấp trước đây (tìm theo SĐT trong lịch sử) + mã vừa cấp
      function allCodes() {
        if (!EDIT) return CODE_RES;
        const ph = digits(EDIT.rec.phone).replace(/^0+/, '');
        const linkOf = function (name) { const x = ((MOSD && MOSD.subjects) || []).find(function (o) { return o.name === name; }); return x ? x.link : ''; };
        const out = [], seen = {};
        CODE_RES.forEach(function (c) { if (!seen[c.code]) { seen[c.code] = 1; out.push({ subject: c.subject, code: c.code, link: c.link || linkOf(c.subject), isNew: true }); } });
        if (ph.length >= 8) ((MOSD && MOSD.history) || []).forEach(function (h) {
          if (digits(h.to).indexOf(ph) < 0 || seen[h.code]) return;
          seen[h.code] = 1; out.push({ subject: h.subject, code: h.code, link: linkOf(h.subject), time: h.time });
        });
        return out;
      }
      function codeNames() { const seen = {}; return allCodes().map(function (c) { return c.subject; }).filter(function (n) { return seen[n] ? false : (seen[n] = true); }); }
      function codeText(c) { return '🔑 ' + c.subject + '\nMÃ KÍCH HOẠT: ' + c.code + (c.link ? '\n📄 Tài liệu: ' + c.link : ''); }
      function codesOnlyText() { return allCodes().map(codeText).join('\n\n'); }
      function codeFullText() { return codesOnlyText() + '\n\n' + codeGuide(codeNames()); }
      function renderCodeModal() {
        const rec = EDIT.rec;
        $('mrCTitle').textContent = '🔑 Cấp mã kích hoạt · ' + (rec.name || '');
        // Đã cấp trước đây cho học viên này (tìm theo SĐT trong lịch sử)
        const ph = digits(rec.phone).replace(/^0+/, '');
        const prev = ph.length >= 8 ? ((MOSD && MOSD.history) || []).filter(function (h) { return digits(h.to).indexOf(ph) >= 0; }) : [];
        $('mrCPrev').innerHTML = prev.length
          ? '<div class="alert" style="margin:0 0 8px;background:rgba(254,243,199,.95);color:#92400e">🗂 SĐT này đã được cấp ' + prev.length + ' mã trước đây (xem ở khung mã bên dưới). Kiểm tra kỹ để không cấp trùng.</div>' : '';
        const subs = activeSubs(rec);
        if (!subs.length) { $('mrCPick').innerHTML = '<div class="mr-note">Học viên chưa có môn thi hợp lệ.</div>'; return; }
        const used = {};
        // Nhóm kho mã có trong các lựa chọn (S1, S2, …) -> nút chọn nhanh
        const grpOf = function (n) { const m = String(n).match(/^(S\d+)\b/i); return m ? m[1].toUpperCase() : ''; };
        const grps = {};
        subs.forEach(function (x) { mosSubjectsFor(appOf(x.mon)).forEach(function (o) { const g = grpOf(o.name); if (g) grps[g] = 1; }); });
        const glist = Object.keys(grps).sort();
        const quick = glist.length > 1 ? '<div class="mc-quick">⚡ Lấy mã nhanh từ: ' + glist.map(function (g) { return '<button type="button" data-cg="' + g + '">' + g + '</button>'; }).join('') + '</div>' : '';
        $('mrCPick').innerHTML = quick + subs.map(function (x, i) {
          const app = appOf(x.mon);
          const opts = mosSubjectsFor(app);
          let def = opts.find(function (o) { return o.left > 0 && !used[o.name] && /^S1\b/i.test(o.name); }) || opts.find(function (o) { return o.left > 0 && !used[o.name]; }) || opts[0];
          if (def) used[def.name] = 1;
          return '<div class="mc-row"><label style="display:flex;gap:6px;align-items:center;font-weight:700"><input type="checkbox" data-ci="' + i + '"' + (def && def.left > 0 ? ' checked' : '') + '> ' + esc(x.mon) + ' · ' + esc(SUBJ[x.mon]) + '</label>' +
            (opts.length ? '<select class="input" data-cs="' + i + '">' + opts.map(function (o) {
              return '<option value="' + esc(o.name) + '"' + (def && o.name === def.name ? ' selected' : '') + (o.left ? '' : ' disabled') + '>' + esc(o.name) + ' · còn ' + o.left + '</option>';
            }).join('') + '</select>' : '<span class="mr-note" style="color:#be123c">Không tìm thấy môn ' + esc(app === 'PP' ? 'PPT' : app === 'W' ? 'Word' : app === 'E' ? 'Excel' : app) + ' trong kho mã</span>') + '</div>';
        }).join('');
      }
      function renderCodeResult() {
        const box = $('mrCResult');
        const list = allCodes();
        if (!list.length) { box.innerHTML = ''; return; }
        box.innerHTML = '<div class="mr-row" style="justify-content:space-between;margin-bottom:6px"><div class="mr-sec" style="margin:0">Mã kích hoạt của học viên (' + list.length + ' mã)</div>' +
          '<button class="btn btn-primary btn-sm" type="button" data-cpall="1">📋 Chép tất cả mã + tài liệu</button></div>' + list.map(function (c, i) {
          return '<div class="mc-code"><div style="flex:1;min-width:0"><div style="font-weight:700;font-size:13px">🔑 ' + esc(c.subject) +
              (c.isNew ? ' <span class="mr-chip g" style="padding:0 7px;font-size:11px">mới cấp</span>' : ' <span class="mr-chip" style="padding:0 7px;font-size:11px">đã cấp' + (c.time ? ' ' + esc(c.time) : '') + '</span>') + '</div>' +
            (c.link ? '<div class="mr-note" style="word-break:break-all">📄 ' + esc(c.link) + '</div>' : '') + '</div>' +
            '<span class="v">' + esc(c.code) + '</span><button class="btn btn-ghost btn-sm" type="button" data-cpone="' + i + '" title="Chép mã + link tài liệu của môn này">📋 Chép</button></div>';
        }).join('') + '<div class="mr-sec">Tin nhắn mẫu <span style="text-transform:none;letter-spacing:0;font-weight:500">(nút 🖼 chỉ chụp phần này)</span></div><div class="mc-guide">' + esc(codeGuide(codeNames()) || '(Chưa có tin nhắn mẫu MOS – thêm trong 🔑 Mã kích hoạt → ⚙️ Cài đặt)') + '</div>';
      }
      $('mrDCode').addEventListener('click', async function () {
        if (!EDIT) return;
        CODE_RES = [];
        renderCodeResult();
        $('mrCTo').value = [EDIT.rec.name, EDIT.rec.phone, 'Thi MOS ' + SIDES[EDIT.rec.side]].filter(Boolean).join(' · ');
        $('mrCPrev').innerHTML = '';
        $('mrCPick').innerHTML = '<div class="mr-note">Đang tải kho mã...</div>';
        $('mrCTitle').textContent = '🔑 Cấp mã kích hoạt · ' + (EDIT.rec.name || '');
        openModal('mrMCode');
        try {
          const res = await WCB.call('mosOverview');
          MOSD = res.mos;
          renderCodeModal(); renderCodeResult();
        } catch (err) {
          $('mrCPick').innerHTML = '<div class="alert alert-error" style="margin:0">' + esc(err.message) + (/quyền/i.test(err.message) ? ' (Cần được cấp quyền "Mã kích hoạt".)' : '') + '</div>';
        }
      });
      // ⚡ Chọn nhanh nhóm S1 / S2 cho mọi môn
      $('mrCPick').addEventListener('click', function (e) {
        const b = e.target.closest('[data-cg]'); if (!b) return;
        const g = b.dataset.cg, miss = [];
        ROOT.querySelectorAll('#mrCPick [data-cs]').forEach(function (sel) {
          const opt = Array.prototype.find.call(sel.options, function (o) { return !o.disabled && new RegExp('^' + g + '\\b', 'i').test(o.value); });
          const cb = ROOT.querySelector('#mrCPick [data-ci="' + sel.dataset.cs + '"]');
          if (opt) { sel.value = opt.value; if (cb) cb.checked = true; }
          else { miss.push(sel.closest('.mc-row').querySelector('label').textContent.trim()); if (cb) cb.checked = false; }
        });
        ROOT.querySelectorAll('#mrCPick [data-cg]').forEach(function (x) { x.classList.toggle('on', x === b); });
        if (miss.length) toast('Nhóm ' + g + ' không có (hoặc hết) mã cho: ' + miss.join(', ') + '. Đã bỏ tích các môn đó.', 'error');
      });
      $('mrCIssue').addEventListener('click', async function () {
        const names = Array.prototype.filter.call(ROOT.querySelectorAll('#mrCPick [data-ci]'), function (c) { return c.checked; })
          .map(function (c) { const sel = ROOT.querySelector('#mrCPick [data-cs="' + c.dataset.ci + '"]'); return sel ? sel.value : ''; }).filter(Boolean);
        if (!names.length) { toast('Chưa chọn môn nào để cấp mã.', 'error'); return; }
        const trung = names.length !== new Set(names).size;
        if (!HOI.lanNua(this, (trung ? '⚠ Có môn trùng · ' : '') + 'Ấn lần nữa để cấp ' + names.length + ' mã', EDIT.s.key + names.join())) return;   // cấp mã: ấn thêm lần nữa là cấp
        const btn = this; busy(btn, true, 'Đang cấp...');
        try {
          const res = await WCB.call('mosIssue', { subjects: names, to: $('mrCTo').value.trim() });
          MOSD = res.mos;
          CODE_RES = res.issued;
          setCodeLog(MOSD);
          // Mã cấp không kèm SĐT / email của học viên -> tự tích "Đã cấp mã"
          if (EDIT && BYKEY[EDIT.s.key] && !hasCode(EDIT.rec)) {
            const cr = clone(BYKEY[EDIT.s.key].rec), clean = !isDirty(); cr.codeOk = true; EDIT.rec.codeOk = true;
            if (clean) EDIT.orig = JSON.stringify(EDIT.rec);
            saveRecs([cr]).catch(function (er) { toast('Chưa lưu được ô "Đã cấp mã": ' + er.message, 'error'); });
          } else if (D) { renderStudents(); renderTodo(); }
          if (EDIT) syncCode();
          renderCodeModal(); renderCodeResult();
          toast('Đã cấp ' + res.issued.length + ' mã.', 'success');
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });
      $('mrCResult').addEventListener('click', async function (e) {
        if (e.target.closest('[data-cpall]')) { await copyText(codesOnlyText()); toast('Đã sao chép ' + allCodes().length + ' mã + link tài liệu.', 'success'); return; }
        const b = e.target.closest('[data-cpone]'); if (!b) return;
        const c = allCodes()[+b.dataset.cpone]; if (!c) return;
        await copyText(codeText(c));
        toast('Đã sao chép mã + tài liệu ' + c.subject + '.', 'success');
      });
      $('mrCCopy').addEventListener('click', async function () {
        if (!allCodes().length) { toast('Chưa có mã nào. Hãy bấm Cấp mã trước.', 'error'); return; }
        await copyText(codeFullText());
        toast('Đã sao chép mã + tin nhắn mẫu.', 'success');
      });
      $('mrCImg').addEventListener('click', function () {
        if (!allCodes().length) { toast('Chưa có mã nào. Hãy bấm Cấp mã trước.', 'error'); return; }
        // Ảnh CHỈ gồm tin nhắn mẫu; mã và tài liệu gửi bằng chữ
        const g = codeGuide(codeNames());
        if (!g) { toast('Chưa có tin nhắn mẫu MOS.', 'error'); return; }
        copyImage('<div class="cc"><div class="gd" style="margin-top:0">' + esc(g) + '</div></div>', this, 'Đã sao chép ảnh tin nhắn mẫu. Dán (Ctrl + V) vào Zalo.');
      });
      $('mrDImg').addEventListener('click', function () { if (EDIT) copyCardImage(EDIT.s, EDIT.rec, this); });

      /* ================= 📌 GHI NHỚ (link nhóm Zalo, thông tin hay dùng) ================= */
      let NOTES = null, NOTES_EDIT = false;
      function linkify(t) { return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }
      function firstUrl(t) { const m = String(t || '').match(/https?:\/\/[^\s]+/); return m ? m[0] : ''; }
      function noteEditRow(n) {
        return '<div class="mr-ne"><div class="row"><input data-nt maxlength="120" placeholder="Tiêu đề, vd: Nhóm Zalo thi HN tháng 01" value="' + esc(n.t || '') + '">' +
          '<button class="btn btn-ghost btn-sm" type="button" data-ndel title="Xóa">🗑</button></div>' +
          '<textarea data-nv maxlength="5000" placeholder="Nội dung / link cần sao chép">' + esc(n.v || '') + '</textarea></div>';
      }
      function renderNotes() {
        const p = $('mrNotesPanel');
        let body;
        if (NOTES == null) body = '<div class="mr-note" style="padding:14px 6px">Đang tải...</div>';
        else if (NOTES_EDIT) body = (NOTES.length ? NOTES : [{}]).map(noteEditRow).join('') + '<div style="padding:8px 6px"><button class="btn btn-ghost btn-sm" type="button" data-nadd>➕ Thêm mục</button></div>';
        else body = NOTES.length ? NOTES.map(function (n, i) {
          const u = firstUrl(n.v);
          return '<div class="mr-ni"><div class="mr-ni-h"><b>' + esc(n.t || '(không tiêu đề)') + '</b>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-ncp="' + i + '" title="Sao chép nội dung">⧉ Sao chép</button>' +
            (u ? '<a class="btn btn-ghost btn-sm" href="' + esc(u) + '" target="_blank" rel="noopener" title="Mở link">↗</a>' : '') + '</div>' +
            (n.v ? '<div class="mr-ni-v">' + linkify(n.v) + '</div>' : '') + '</div>';
        }).join('') : '<div class="mr-note" style="padding:14px 6px">Chưa có ghi nhớ. Bấm ✏️ Sửa để thêm link nhóm Zalo, số tài khoản, câu trả lời hay dùng…</div>';
        p.innerHTML = '<div class="mr-np-hd"><b>📌 Ghi nhớ</b><span style="flex:1"></span>' +
          (NOTES_EDIT ? '' : '<button class="btn btn-ghost btn-sm" type="button" data-nedit>✏️ Sửa</button>') + '</div>' +
          '<div class="mr-np-bd">' + body + '</div>' +
          (NOTES_EDIT ? '<div class="mr-np-ft"><button class="btn btn-ghost btn-sm" type="button" data-ncancel>Hủy</button><button class="btn btn-primary btn-sm" type="button" data-nsave>✔ Lưu</button></div>' : '');
      }
      async function openNotes() {
        $('mrNotesPanel').classList.remove('hidden'); NOTES_EDIT = false; renderNotes();
        try { NOTES = (await WCB.call('mregNotesGet')).notes || []; } catch (err) { NOTES = NOTES || []; toast(err.message, 'error'); }
        renderNotes();
      }
      $('mrNotesBtn').addEventListener('click', function (e) {
        e.stopPropagation();
        if ($('mrNotesPanel').classList.contains('hidden')) openNotes(); else $('mrNotesPanel').classList.add('hidden');
      });
      ctx.on(document, 'click', function (e) { if (!e.target.closest('.mr-nw') && !NOTES_EDIT) $('mrNotesPanel').classList.add('hidden'); });
      $('mrNotesPanel').addEventListener('click', async function (e) {
        const cp = e.target.closest('[data-ncp]');
        if (cp) { const n = NOTES[+cp.dataset.ncp]; await copyText(n.v || n.t); toast('Đã sao chép "' + (n.t || 'ghi nhớ') + '".', 'success'); return; }
        if (e.target.closest('[data-nedit]')) { NOTES_EDIT = true; renderNotes(); return; }
        if (e.target.closest('[data-ncancel]')) { NOTES_EDIT = false; renderNotes(); return; }
        if (e.target.closest('[data-nadd]')) { e.target.closest('[data-nadd]').parentNode.insertAdjacentHTML('beforebegin', noteEditRow({})); return; }
        const del = e.target.closest('[data-ndel]'); if (del) { del.closest('.mr-ne').remove(); return; }
        const sv = e.target.closest('[data-nsave]');
        if (sv) {
          const items = Array.prototype.map.call($('mrNotesPanel').querySelectorAll('.mr-ne'), function (r) { return { t: r.querySelector('[data-nt]').value.trim(), v: r.querySelector('[data-nv]').value }; })
            .filter(function (x) { return x.t || x.v.trim(); });
          busy(sv, true);
          try { const r = await WCB.call('mregNotesSave', { notes: items }); NOTES = r.notes; NOTES_EDIT = false; renderNotes(); toast(r.message, 'success'); }
          catch (err) { toast(err.message, 'error'); busy(sv, false); }
        }
      });

      /* ================= ⚙️ CÀI ĐẶT CHUNG (môn thi, lệ phí từng bên, hạn chốt, mẫu tin nhắn, trang tra cứu) ================= */
      // 5 bước, làm lần lượt từ trên xuống. Chữ nhỏ dưới tên bước do setSum tự ghi
      const SET_TABS = [
        ['noi', 'Nơi thi & ca thi'],
        ['mon', 'Môn thi & lệ phí'],
        ['tin', 'Hạn chốt & tin nhắn'],
        ['tc', 'Trang tra cứu'],
        ['truong', 'Tên trường']
      ];
      const SET_STEP = { ca: 'noi', phi: 'mon', goi: 'mon' };      // mục con nằm trong bước nào
      function setSum(k) {
        const d = SET.d, n = function (f) { return SET.ids.reduce(function (t, id) { return t + f(d.side[id]); }, 0); };
        const each = function (f) { return SET.ids.map(function (id) { return profTag(id).replace(/^Trường /, '') + ' ' + f(d.side[id]); }).join(' · '); };
        if (k === 'noi') return !d.hm ? 'Cần cập nhật Apps Script' : n(function (x) { return x.places.filter(function (p) { return p.name.trim(); }).length; }) + ' nơi thi · ' + d.ca.filter(function (t) { return t.trim(); }).length + ' ca';
        if (k === 'truong') return d.truong == null ? 'Cần cập nhật Apps Script' : trParse(d.truong).length + ' trường';
        if (k === 'mon') return d.subs.filter(function (o) { return o.code.trim(); }).length + ' môn · lệ phí từng bên';
        if (k === 'tin') return 'Chốt trước: ' + each(function (x) { return (parseInt(x.days, 10) || 12) + ' ngày'; });
        return 'Phiếu chính thức: ' + each(function (x) { const v = parseInt(x.offDays, 10) || 0; return v ? v + ' ngày' : 'tắt'; });
      }
      function setSubs() { return SET.d.subs.filter(function (o) { return o.code.trim() || o.name.trim(); }); }      // bỏ dòng để trống hoàn toàn
      /* SET = { tab, prof, ids, orig, d } · d = nội dung đang sửa:
           subs: [{ code, name, kw, on: {CHUNG, APD}, fee: {CHUNG: {kind, l1, tl}, APD: {…}} }]
           side: { CHUNG: { pack: {l1, tl, dep}, days, due, bill, offDays, tips, web, places: [{name, address, map}] }, APD: {…} } · hm (script cũ thì false), ca: [6 giờ], langs: [{k, n}] · ttFee, ttThi, title, desc
         Tiền trong d ghi theo NGHÌN đồng, đúng như ô nhập. */
      let SET = null;
      const k1000 = function (n) { return n ? String(Math.round(n / 1000)) : ''; };
      const n1000 = function (v) { const x = parseFloat(String(v || '').replace(/[^\d.]/g, '')); return x ? Math.round(x * 1000) : 0; };
      function setDirty() { return !!(SET && SET.d) && JSON.stringify(SET.d) !== SET.orig; }
      function setState(res) {
        const d = { subs: [], side: {}, title: res.pub.title || '', desc: res.pub.desc || '' }, by = {}, fee = [], thi = [];
        const ids = res.profiles.map(function (p) { return p.id; }).sort(function (a, b) { return (b === 'CHUNG') - (a === 'CHUNG'); });
        const add = function (to, list) { (list || []).forEach(function (x) { if (to.indexOf(x) < 0) to.push(x); }); };
        const packOf = function (o) { const t = {}; [1, 2, 3, 4].forEach(function (n) { t[n] = k1000((o || {})[n]); }); return t; };
        ids.forEach(function (id) {
          const x = res.sides[id], c = x.cfg, b = x.base || {}, F = b.fees || DEFAULT_FEES;
          // Bên chưa cài trên web: điền sẵn từ thẻ Hạng Mục (6 môn MOS + môn thêm)
          const list = c ? c.subjects : Object.keys(MOS6).map(function (k) { return { code: k, name: MOS6[k], kind: 'mos' }; })
            .concat((b.subjects || []).filter(function (y) { return y.code && !MOS6[y.code]; }).map(function (y) {
              const e = (F.extra || {})[String(y.code).toUpperCase()] || {};
              return { code: y.code, name: y.name || y.code, kind: 'rieng', l1: e.l1, tl: e.tl };
            }));
          list.forEach(function (y) {
            const k = String(y.code).toUpperCase();
            let o = by[k];
            if (!o) { o = by[k] = { code: k, name: y.name || k, kw: '', on: {}, fee: {} }; d.subs.push(o); }
            if (!o.kw && y.kw) o.kw = y.kw;
            o.on[id] = true; o.fee[id] = { kind: y.kind === 'rieng' ? 'rieng' : 'mos', l1: k1000(y.l1), tl: k1000(y.tl) };
          });
          const P = c ? (c.pack || {}) : { l1: F.l1Total, tl: F.tlTotal, dep: F.deposit };
          d.side[id] = { web: !!c, pack: { l1: packOf(P.l1), tl: packOf(P.tl), dep: packOf(P.dep) }, days: String(x.feeDays || 12),
            due: x.tpl.due || DUE_TPL, bill: x.tpl.bill || BILL_TPL, offDays: String(x.off.days || 0), tips: x.off.tips || OFF_TIPS,
            places: (x.places || []).map(function (p) { return { name: p.name, address: p.address, map: p.map }; }) };
          add(fee, c ? c.ttFee : b.ttFee); add(thi, c ? c.ttThi : b.ttThi);
        });
        d.subs.forEach(function (o) { ids.forEach(function (id) { if (!o.fee[id]) { o.on[id] = false; o.fee[id] = { kind: o.fee[ids[0]] ? o.fee[ids[0]].kind : 'rieng', l1: '', tl: '' }; } }); });
        d.ttFee = (fee.length ? fee : ['Đủ lệ phí', 'Đã cọc', 'Chưa có', 'Đủ 1 môn', 'Đủ 2 môn', 'Chưa đủ cọc']).join('\n');
        d.ttThi = (thi.length ? thi : ['Thi lần đầu', 'Thi lại', MOVE, CANCEL]).join('\n');
        d.hm = !!res.hm;
        d.truong = res.truong ? res.truong.map(function (x) { return x.n + (x.v ? ' | ' + x.v : ''); }).join('\n') : null;
        d.ca = ['', '', '', '', '', ''];
        ((res.hm && res.hm.cas) || []).forEach(function (t) { const m = String(t).match(/Ca\s*([1-6])\s*:?\s*(.*)/i); if (m) d.ca[m[1] - 1] = m[2].trim(); });
        d.langs = ((res.hm && res.hm.langs) || []).map(langSplit).filter(Boolean).map(function (x) { return { k: x[0], n: x[1] || LANG0[x[0]] || '' }; });
        if (!d.langs.length) d.langs = Object.keys(LANG0).map(function (k) { return { k: k, n: LANG0[k] }; });
        return { ids: ids, d: d };
      }
      // Ô nhập gắn thẳng với SET.d theo đường dẫn, vd data-b="side.APD.pack.l1.1"
      function bind(path, extra, cls) {
        const v = path.split('.').reduce(function (o, k) { return o[k]; }, SET.d);
        return '<input data-b="' + path + '" value="' + esc(v) + '"' + (cls ? ' class="' + cls + '"' : '') + ' ' + (extra || '') + '>';
      }
      function area(path, max, extra) { return '<textarea data-b="' + path + '" maxlength="' + max + '" ' + (extra || '') + '>' + esc(path.split('.').reduce(function (o, k) { return o[k]; }, SET.d)) + '</textarea>'; }
      function sidePick() {
        return '<div class="mr-set-tabs">' + SET.ids.map(function (id) { return '<button type="button" data-sprof="' + esc(id) + '"' + (id === SET.prof ? ' class="on"' : '') + '>' + profIcon(id) + ' ' + esc(profTag(id)) + '</button>'; }).join('') + '</div>';
      }
      function feeWord(o, id) {   // chữ cạnh ô tick: môn này bên đó tính tiền thế nào
        const f = o.fee[id];
        return !o.on[id] ? 'Không thi' : f.kind === 'mos' ? 'Gói MOS' : f.l1 ? money(n1000(f.l1)) : 'Chưa có lệ phí';
      }
      const HM_OLD = '<div class="alert alert-error" style="margin:0">Cần dán MosReg.gs bản 3.2 rồi Triển khai → Phiên bản mới thì mục này mới dùng được.</div>';
      function head(note) {      // tiêu đề của bước đang mở
        const i = SET_TABS.findIndex(function (t) { return t[0] === SET.tab; });
        return '<h4>Bước ' + (i + 1) + '. ' + esc(SET_TABS[i][1]) + '</h4><div class="mr-note">' + note + '</div>';
      }
      // Phần ít khi sửa: gấp lại cho gọn, bấm vào thì mở. SET.det nhớ phần nào đang mở
      function det(k, title, sum, open, html) {
        const on = SET.det[k] == null ? open : SET.det[k];
        return '<details class="mr-set-det" data-det="' + k + '"' + (on ? ' open' : '') + '><summary>' + esc(title) + ' <small>' + esc(sum) + '</small></summary><div>' + html + '</div></details>';
      }
      function feeView() {
          const id = SET.prof, X = SET.d.side[id], on = [], off = [];
          SET.d.subs.forEach(function (o, i) { (o.on[id] ? on : off).push(i); });
          const nOwn = on.filter(function (i) { return SET.d.subs[i].fee[id].kind === 'rieng'; }).length;
          return '<div class="mr-set-sec" data-sec="phi">Lệ phí <small>ghi theo nghìn đồng, 960 = 960.000đ</small></div>' + sidePick() +
            '<table class="mr-set-t" style="max-width:640px"><thead><tr><th style="width:80px">Gói</th><th>Tổng lệ phí lần đầu</th><th>Tổng lệ phí thi lại</th><th>Cọc</th></tr></thead><tbody>' + [1, 2, 3, 4].map(function (n) {
              return '<tr><td><b>' + n + ' môn</b></td>' + ['l1', 'tl', 'dep'].map(function (k) { return '<td>' + bind('side.' + id + '.pack.' + k + '.' + n, 'inputmode="numeric" placeholder="—"', 'n') + '</td>'; }).join('') + '</tr>';
            }).join('') + '</tbody></table><div class="mr-note" style="margin-top:4px">Ô trống = không dùng. Thi lại tính mỗi môn theo giá "thi lại 1 môn". Bên không thu cọc thì để trống cột Cọc.</div>' +
            det('own', 'Môn tính tiền riêng', nOwn ? nOwn + ' môn' : 'không có', !!nOwn,
            '<table class="mr-set-t" style="max-width:820px"><thead><tr><th>Môn</th><th style="width:210px">Cách tính</th><th style="width:120px">Lần đầu</th><th style="width:120px">Thi lại</th></tr></thead><tbody>' + on.map(function (i) {
              const o = SET.d.subs[i], f = o.fee[id], b = 'subs.' + i + '.fee.' + id + '.', own = f.kind === 'rieng';
              return '<tr><td><b>' + esc(o.code || '?') + '</b> <span class="mr-note">' + esc(o.name) + '</span></td><td><select data-kind="' + i + '"><option value="mos">Theo gói MOS</option><option value="rieng"' + (own ? ' selected' : '') + '>Tính riêng môn này</option></select></td>' +
                (own ? '<td>' + bind(b + 'l1', 'inputmode="numeric" placeholder="nghìn đ"', 'n') + '</td><td>' + bind(b + 'tl', 'inputmode="numeric" placeholder="như lần đầu"', 'n') + '</td>' : '<td colspan="2" class="mr-note">Cộng vào gói ở trên</td>') + '</tr>';
            }).join('') + '</tbody></table>' +
            (off.length ? '<div class="mr-note" style="margin-top:6px">Bên này không thi: <b>' + off.map(function (i) { return esc(SET.d.subs[i].code || '?'); }).join(', ') + '</b>. Muốn mở thì tick ở bảng Môn thi phía trên.</div>' : '')) +
            '<div class="mr-set-src"><span>' + (X.web ? '✅ Đang dùng cài đặt trên web cho bên này.' : 'ℹ️ Chưa cài trên web, đang đọc từ thẻ <b>"Hạng Mục"</b>. Bấm Lưu cài đặt là chuyển sang dùng trên web.') + '</span>' +
            (X.web ? '<button class="btn btn-ghost btn-sm" type="button" data-sreset title="Bỏ môn và lệ phí đã cài trên web của bên này, đọc lại thẻ Hạng Mục">↺ Bên này dùng lại thẻ "Hạng Mục"</button>' : '') + '</div>';
      }
      const SET_VIEW = {
        truong: function () {
          if (SET.d.truong == null) return '<div class="alert alert-error" style="margin:0">Cần dán MosReg.gs bản 3.4 rồi Triển khai → Phiên bản mới thì mục này mới dùng được.</div>';
          return head('Dùng để gợi ý và sửa Nơi công tác của học viên. Lưu ở Google Sheet wcb_data, thẻ <b>Hạng Mục</b>, cột <b>S-T</b>. Sửa thẳng trong Sheet cũng được.') +
            '<div class="mr-set-g" style="grid-template-columns:1fr;margin-top:12px"><div><label>Mỗi dòng 1 trường: Tên đầy đủ | Viết tắt</label>' +
            area('truong', 100000, 'style="min-height:300px;line-height:1.6" spellcheck="false" placeholder="Trường Đại học A | DHA&#10;Trường Đại học B | DHB, ĐH B&#10;Thí sinh tự do | tự do"') +
            '<div class="mr-note">Có thể sao chép 2 cột từ Excel, Google Sheet rồi dán vào đây. Nhiều cách viết tắt thì ngăn bằng dấu phẩy. Không có viết tắt cũng được.</div></div></div>';
        },
        noi: function () {
          if (!SET.d.hm) return HM_OLD;
          const id = SET.prof, b = 'side.' + id + '.places.';
          return head('Học viên thi ở đâu, giờ nào. Tin nhắn, phiếu dự thi, trang tra cứu và Xuất danh sách đều lấy từ đây.') +
            '<div class="mr-set-sec" data-sec="noi">Địa điểm thi</div>' + sidePick() +
            '<table class="mr-set-t mr-set-noi"><thead><tr><th style="width:190px">Nơi thi</th><th>Địa chỉ đi thi</th><th style="width:260px">Link Google Maps</th><th style="width:40px"></th></tr></thead><tbody id="mrSetNoi">' + SET.d.side[id].places.map(function (p, i) {
              return '<tr><td>' + bind(b + i + '.name', 'maxlength="60" placeholder="vd: Hà Nội" aria-label="Nơi thi" title="' + esc(p.name) + '"') + '</td><td>' + area(b + i + '.address', 300, 'rows="2" placeholder="Tòa nhà, số nhà, đường, phường" aria-label="Địa chỉ đi thi"') + '</td>' +
                '<td>' + bind(b + i + '.map', 'maxlength="300" placeholder="https://maps.app.goo.gl/…" aria-label="Link Google Maps"') + '</td><td><button class="del" type="button" data-ndel2="' + i + '" title="Xóa nơi thi">🗑</button></td></tr>';
            }).join('') + '</tbody></table>' +
            '<div style="margin:10px 0"><button class="btn btn-ghost btn-sm" type="button" data-nadd2>➕ Thêm nơi thi</button></div>' +
            '<div class="mr-note">Tên nơi thi đang có file dùng thì không đổi hay xóa được, địa chỉ và link sửa thoải mái.</div>' +
            '<div class="mr-set-sec" data-sec="ca">Giờ ca thi <small>dùng chung các bên</small></div><div class="mr-note">Ghi kiểu 7h45. Ca 1 đến 3 là buổi sáng, ca 4 đến 6 là buổi chiều.</div>' +
            '<div class="mr-set-ca">' + SET.d.ca.map(function (t, i) { return '<div><label>Ca ' + (i + 1) + '</label>' + bind('ca.' + i, 'maxlength="6" placeholder="vd: 7h45" aria-label="Giờ ca ' + (i + 1) + '"') + '</div>'; }).join('') + '</div>' +
            '<div class="mr-note">Danh sách chính thức đã tạo trước đó giữ giờ cũ trên hàng tiêu đề của Sheet.</div>' +
            det('lang', 'Ngôn ngữ thi', SET.d.langs.map(function (x) { return x.k; }).join(', '), false,
            '<table class="mr-set-t" style="max-width:460px"><thead><tr><th style="width:110px">Ký hiệu</th><th>Tên đầy đủ</th><th style="width:40px"></th></tr></thead><tbody id="mrSetLang">' + SET.d.langs.map(function (x, i) {
              return '<tr><td>' + bind('langs.' + i + '.k', 'maxlength="6" placeholder="vd: TV" aria-label="Ký hiệu ngôn ngữ"') + '</td><td>' + bind('langs.' + i + '.n', 'maxlength="40" placeholder="vd: Tiếng Việt" aria-label="Tên ngôn ngữ"') + '</td><td><button class="del" type="button" data-ldel="' + i + '" title="Xóa ngôn ngữ">🗑</button></td></tr>';
            }).join('') + '</tbody></table><div style="margin:10px 0"><button class="btn btn-ghost btn-sm" type="button" data-ladd>➕ Thêm ngôn ngữ</button></div>' +
            '<div class="mr-note">Ký hiệu phải giống trên form đăng ký. Đang có học viên dùng thì đừng đổi ký hiệu.</div>');
        },
        mon: function () {
          return head('Khai môn 1 lần cho mọi bên, rồi ghi tiền cho từng bên.') +
            '<div class="mr-set-sec" data-sec="mon">Môn thi <small>tick bên có thi môn đó</small></div>' +
            '<table class="mr-set-t"><thead><tr><th style="width:104px">Ký hiệu</th><th>Tên đầy đủ (hiện trên tin nhắn, phiếu)</th>' + SET.ids.map(function (id) { return '<th style="width:132px">' + profIcon(id) + ' ' + esc(profTag(id)) + '</th>'; }).join('') +
            '<th style="width:124px">Từ khóa kho mã</th><th style="width:40px"></th></tr></thead><tbody id="mrSetRows">' + SET.d.subs.map(function (o, i) {
              return '<tr><td>' + bind('subs.' + i + '.code', 'maxlength="20" placeholder="vd: W19" aria-label="Ký hiệu"') + '</td><td>' + bind('subs.' + i + '.name', 'maxlength="80" placeholder="vd: Office 2019 Word" aria-label="Tên đầy đủ"') + '</td>' +
                SET.ids.map(function (id) { return '<td><label class="mr-ck' + (!o.on[id] ? ' off' : o.fee[id].kind === 'rieng' && !o.fee[id].l1 ? ' bad' : '') + '"><input type="checkbox" data-on="' + i + '|' + esc(id) + '"' + (o.on[id] ? ' checked' : '') + '>' + esc(feeWord(o, id)) + '</label></td>'; }).join('') +
                '<td>' + bind('subs.' + i + '.kw', 'maxlength="40" placeholder="tự dò" aria-label="Từ khóa kho mã"') + '</td><td><button class="del" type="button" data-sdel="' + i + '" title="Xóa môn">🗑</button></td></tr>';
            }).join('') + '</tbody></table>' +
            '<div style="margin:10px 0"><button class="btn btn-ghost btn-sm" type="button" data-sadd>➕ Thêm môn cho cả ' + SET.ids.length + ' bên</button></div>' +
            '<div class="mr-note">Môn đang có học viên đăng ký thì đừng đổi ký hiệu. Từ khóa kho mã: chữ có trong tên môn ở 🔑 Mã kích hoạt, để trống thì web tự dò.</div>' + feeView() +
            '<div data-sec="goi"></div>' + det('goi', 'Chữ gợi ý trạng thái', 'lệ phí, trạng thái thi', false,
            '<div class="mr-note">Hiện khi sửa hồ sơ học viên. Mỗi dòng 1 gợi ý.</div><div class="mr-set-g"><div><label>Trạng thái lệ phí</label>' + area('ttFee', 2000, 'style="min-height:190px"') + '</div><div><label>Trạng thái thi</label>' + area('ttThi', 2000, 'style="min-height:190px"') + '</div></div>');
        },
        tin: function () {
          const b = 'side.' + SET.prof + '.';
          return head('Mỗi bên có hạn chốt và mẫu tin riêng.') + sidePick() +
            '<div class="mr-set-d"><label>Hạn chốt lệ phí: trước ngày thi</label>' + bind(b + 'days', 'inputmode="numeric" aria-label="Số ngày"') + '<span>ngày</span><span class="mr-note">12 → thi ngày 20 thì hạn chót ngày 08. Cũng là ngày làm danh sách chốt.</span></div>' +
            '<div class="mr-set-m"><div><label>📣 Báo hạn chốt (hiện khi lọc 1 ngày thi)</label>' + area(b + 'due', 2000) + '<div class="mr-note">Web tự điền: <b>{ngay_thi}</b> <b>{thu}</b> <b>{han_chot}</b> <b>{khu_vuc}</b></div></div>' +
            '<div><label>🧾 Nhờ gửi bill (học viên chưa có bill)</label>' + area(b + 'bill', 2000) + '<div class="mr-note">Web tự điền: <b>{ten}</b> <b>{ho_ten}</b> <b>{khu_vuc}</b> <b>{mon}</b></div></div></div>' +
            '<div class="mr-note" style="margin:6px 0 10px">Muốn lấy lại mẫu có sẵn: xóa trắng ô đó rồi lưu.</div>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-stin title="Chỉ lưu hạn chốt và 2 mẫu tin của bên đang chọn">💾 Lưu riêng phần này</button>';
        },
        tc: function () {
          const b = 'side.' + SET.prof + '.', X = SET.d.side[SET.prof];
          return head('Trang học viên tự xem lịch thi bằng SĐT hoặc Gmail.') +
            '<div class="mr-set-g"><div><label>Tiêu đề trang</label>' + bind('title', 'maxlength="120"') + '</div><div><label>Dòng hướng dẫn cho học viên</label>' + bind('desc', 'maxlength="300"') + '</div></div>' +
            '<div class="mr-set-sec" style="margin-top:20px">Phiếu dự thi chính thức</div>' + sidePick() +
            '<div class="mr-set-d"><label>Chuyển sang phiếu chính thức khi còn</label>' + bind(b + 'offDays', 'inputmode="numeric" aria-label="Số ngày"') + '<span>ngày tới ngày thi</span><span class="mr-note">0 = không chuyển</span></div>' +
            '<div id="mrSetLine">' + offLine(X) + '</div>' +
            '<div class="mr-set-g" style="grid-template-columns:1fr"><div><label>📌 Dặn dò trên phiếu chính thức (mỗi dòng 1 ý)</label>' + area(b + 'tips', 2000, 'style="min-height:130px"') + '<div class="mr-note">Xóa trắng rồi lưu thì dùng lại lời dặn có sẵn.</div></div></div>';
        }
      };
      // Dải mốc thời gian, tính thử với ngày thi 20
      function offLine(X) {
        const n = parseInt(X.offDays, 10) || 0, m = parseInt(X.days, 10) || 12;
        const day = function (k) { return dmy(new Date(2027, 0, 20 - k)).slice(0, 5); };
        if (!n) return '<div class="mr-note" style="margin-bottom:14px">Bên này luôn hiện phiếu đăng ký như hiện nay.</div>';
        return '<div class="mr-line"><div><b>Đăng ký</b>Phiếu đăng ký: lịch thi, lệ phí, hạn chốt</div>' +
          '<div><b>' + day(m) + ' · trước ' + m + ' ngày</b>Hạn chốt lệ phí, chốt danh sách</div>' +
          '<div class="hot"><b>' + day(n) + ' · còn ' + n + ' ngày</b>Phiếu chính thức: phòng thi, ca thi, dặn dò. Bỏ hạn chốt và lệ phí</div>' +
          '<div class="hot"><b>20/01 · ngày thi</b>Ví dụ thi ngày 20/01</div></div>';
      }
      function renderSet() {
        $('mrSetBody').innerHTML = SET_VIEW[SET.tab]();
        setNote();
      }
      function setNav() {
        const bad = setCheck(setSubs()), at = SET_TABS.findIndex(function (t) { return t[0] === SET.tab; }), nx = SET_TABS[at + 1];
        $('mrSetNav').innerHTML = SET_TABS.map(function (t, i) {
          const er = bad && (SET_STEP[bad[1]] || bad[1]) === t[0];
          return '<button type="button" data-stab="' + t[0] + '"' + (t[0] === SET.tab ? ' class="on" aria-current="step"' : '') + '><i class="' + (er ? 'er' : '') + '">' + (er ? '!' : i + 1) + '</i><span>' + esc(t[1]) + '<small>' + esc(er ? bad[0] : setSum(t[0])) + '</small></span></button>';
        }).join('');
        $('mrSetPrev').classList.toggle('hidden', at < 1);
        $('mrSetNext').classList.toggle('hidden', !nx);
        if (nx) $('mrSetNext').innerHTML = '<span>Tiếp<b>: ' + esc(nx[1]) + '</b> →</span>';
      }
      function setNote() { const x = setDirty(); setNav(); $('mrSetNote').innerHTML = x ? '<b style="color:#b45309">● Có thay đổi chưa lưu</b>' : ''; }
      // tab: tên bước (noi, mon, tin, tc) hoặc mục con trong bước (ca, phi, goi)
      function goSet(tab, prof) {
        SET.tab = SET_STEP[tab] || tab; if (prof) SET.prof = prof;
        if (tab === 'goi') SET.det.goi = true;
        renderSet();
        const box = $('mrSetBody'), sec = SET_STEP[tab] ? box.querySelector('[data-sec="' + tab + '"]') : null;
        box.scrollTop = sec ? sec.getBoundingClientRect().top - box.getBoundingClientRect().top - 8 : 0;
      }
      const setOld = function (er) { return /không hợp lệ|không hỗ trợ/i.test(er.message) ? 'Apps Script chưa cập nhật MosReg.gs bản 2.8. Hãy dán bản mới rồi Triển khai → Phiên bản mới.' : er.message; };
      async function openSet(tab) {   // tab: bước hoặc mục con mở sẵn (xem goSet)
        const keep = SET ? SET.prof : '';
        SET = null; $('mrSetNav').innerHTML = ''; $('mrSetNote').textContent = ''; $('mrSetPrev').classList.add('hidden'); $('mrSetNext').classList.add('hidden'); $('mrSetBody').innerHTML = '<div class="mr-note">Đang tải...</div>';
        openModal('mrMSet');
        try {
          const st = setState(await WCB.call('mregSetGet', {}));
          const cur = D && D.cat && D.cat.profile && D.cat.profile.id;   // đang mở file nào thì chọn sẵn bên của file đó
          SET = { tab: 'noi', det: {}, prof: st.ids.indexOf(cur) >= 0 ? cur : (st.ids.indexOf(keep) >= 0 ? keep : st.ids[0]), ids: st.ids, d: st.d, orig: JSON.stringify(st.d) };
          goSet(tab || 'noi');
        } catch (er) { $('mrSetBody').innerHTML = '<div class="alert alert-error" style="margin:0">' + esc(setOld(er)) + '</div>'; }
      }
      $('mrSetBtn').addEventListener('click', function () { openSet('noi'); });
      const stepSet = function (n) { if (!SET) return; const t = SET_TABS[SET_TABS.findIndex(function (x) { return x[0] === SET.tab; }) + n]; if (t) goSet(t[0]); };
      $('mrSetPrev').addEventListener('click', function () { stepSet(-1); });
      $('mrSetNext').addEventListener('click', function () { stepSet(1); });
      $('mrSetBody').addEventListener('toggle', function (e) { const k = e.target.dataset && e.target.dataset.det; if (k && SET) SET.det[k] = e.target.open; }, true);
      $('mrSetNav').addEventListener('click', function (e) { const b = e.target.closest('[data-stab]'); if (b && SET) goSet(b.dataset.stab); });
      $('mrSetBody').addEventListener('input', function (e) {
        const p = e.target.dataset.b; if (!p || !SET) return;
        const k = p.split('.'), last = k.pop();
        k.reduce(function (o, x) { return o[x]; }, SET.d)[last] = e.target.value;
        if (/offDays$/.test(p)) $('mrSetLine').innerHTML = offLine(SET.d.side[SET.prof]);
        setNote();
      });
      $('mrSetBody').addEventListener('change', function (e) {
        const on = e.target.dataset.on, kd = e.target.dataset.kind;
        if (on) { const q = on.split('|'); SET.d.subs[+q[0]].on[q[1]] = e.target.checked; renderSet(); }
        if (kd) { SET.d.subs[+kd].fee[SET.prof].kind = e.target.value; renderSet(); }
      });
      $('mrSetBody').addEventListener('click', async function (e) {
        const b = e.target.closest('button'); if (!b || !SET) return;
        if (b.dataset.sprof) { SET.prof = b.dataset.sprof; renderSet(); return; }
        if (b.dataset.sadd != null) {
          const o = { code: '', name: '', kw: '', on: {}, fee: {} };
          SET.ids.forEach(function (id) { o.on[id] = true; o.fee[id] = { kind: 'mos', l1: '', tl: '' }; });
          SET.d.subs.push(o); renderSet();
          $('mrSetRows').lastElementChild.querySelector('input').focus(); return;
        }
        if (b.dataset.nadd2 != null) { SET.d.side[SET.prof].places.push({ name: '', address: '', map: '' }); renderSet(); $('mrSetNoi').lastElementChild.querySelector('input').focus(); return; }
        if (b.dataset.ndel2 != null) { SET.d.side[SET.prof].places.splice(+b.dataset.ndel2, 1); renderSet(); return; }
        if (b.dataset.ladd != null) { SET.d.langs.push({ k: '', n: '' }); renderSet(); $('mrSetLang').lastElementChild.querySelector('input').focus(); return; }
        if (b.dataset.ldel != null) { SET.d.langs.splice(+b.dataset.ldel, 1); renderSet(); return; }
        if (b.dataset.sdel != null) { SET.d.subs.splice(+b.dataset.sdel, 1); renderSet(); return; }
        if (b.dataset.stin != null) {
          const id = SET.prof; busy(b, true, 'Đang lưu...');
          try {
            const r = await WCB.call('mregTplSave', { profile: id, tpl: tplData(id) });
            const o = JSON.parse(SET.orig); ['days', 'due', 'bill'].forEach(function (k) { o.side[id][k] = SET.d.side[id][k]; }); SET.orig = JSON.stringify(o);
            toast(r.message + ' (' + profTag(id) + ')', 'success'); setNote();
            if (D && D.cat.profile && D.cat.profile.id === id) {   // áp dụng ngay cho file đang mở
              D.tpl = r.tpl; D.cat.feeDays = FEE_DEADLINE_DAYS = r.tpl.feeDays; renderAll();
              if (EDIT) { renderNoBill(); renderDFee(); }
            }
          } catch (er) { toast(setOld(er), 'error'); }
          busy(b, false); return;
        }
        if (b.dataset.sreset != null) {
          const id = SET.prof;
          if (!await HOI.hoi('Bỏ môn thi và lệ phí đã cài trên web của ' + profTag(id) + ', đọc lại thẻ "Hạng Mục"?\nHạn chốt, mẫu tin nhắn và trang tra cứu giữ nguyên.' + (setDirty() ? '\nCác thay đổi chưa lưu ở cửa sổ này sẽ mất.' : ''))) return;
          busy(b, true);
          try { const r = await WCB.call('mregCfgSave', { profile: id, cfg: null }); toast(r.message, 'success'); await openSet('phi'); if (SET) goSet('phi', id); if (D && S.fileId) await reload(); }
          catch (er) { toast(er.message, 'error'); busy(b, false); }
        }
      });
      function tplData(id) {   // giống hệt mẫu có sẵn thì gửi trống, để sau này đổi mẫu trong code vẫn ăn theo
        const x = SET.d.side[id], v = function (t, def) { t = t.trim(); return t === def ? '' : t; };
        return { feeDays: parseInt(x.days, 10) || 12, due: v(x.due, DUE_TPL), bill: v(x.bill, BILL_TPL) };
      }
      // '7:45', '07h45', '7h' -> '7h45', '7h45', '7h00'; sai thì trả về ''
      function caGio(t) {
        const m = String(t).trim().match(/^(\d{1,2})\s*[h:]\s*(\d{2})?$/i);
        return m && +m[1] < 24 && +(m[2] || 0) < 60 ? (+m[1]) + 'h' + (m[2] || '00') : '';
      }
      function hmData() {
        const pl = {};
        SET.ids.forEach(function (id) { pl[id] = SET.d.side[id].places.map(function (p) { return { name: p.name.trim(), address: p.address.trim(), map: p.map.trim() }; }).filter(function (p) { return p.name; }); });
        return { places: pl, cas: SET.d.ca.map(function (t, i) { return t.trim() ? 'Ca ' + (i + 1) + ': ' + caGio(t) : ''; }).filter(Boolean),
          langs: SET.d.langs.filter(function (x) { return x.k.trim(); }).map(function (x) { return x.k.trim().toUpperCase() + (x.n.trim() ? ' (' + x.n.trim() + ')' : ''); }) };
      }
      // Kiểm tra trước khi lưu: trả về [câu báo, mục, bên] của lỗi đầu tiên
      function setCheck(subs) {
        const seen = {};
        if (!subs.length) return ['Cần ít nhất 1 môn thi.', 'mon'];
        for (let i = 0; i < subs.length; i++) {
          const o = subs[i], c = o.code.trim().toUpperCase();
          if (!c) return ['Có môn chưa ghi ký hiệu.', 'mon'];
          if (seen[c]) return ['Ký hiệu môn "' + c + '" bị trùng.', 'mon'];
          seen[c] = 1;
          if (!SET.ids.some(function (id) { return o.on[id]; })) return ['Môn ' + c + ' chưa tick bên nào. Tick 1 bên hoặc bấm 🗑 để xóa.', 'mon'];
        }
        for (let j = 0; j < SET.ids.length; j++) {
          const id = SET.ids[j], X = SET.d.side[id], mine = subs.filter(function (o) { return o.on[id]; }), n = profTag(id);
          if (!mine.length) return [n + ' chưa có môn thi nào.', 'mon'];
          const bad = mine.find(function (o) { return o.fee[id].kind === 'rieng' && !n1000(o.fee[id].l1); });
          if (bad) return [n + ': môn ' + bad.code.toUpperCase() + ' tính riêng nhưng chưa có lệ phí lần đầu.', 'phi', id];
          if (mine.some(function (o) { return o.fee[id].kind === 'mos'; }) && !n1000(X.pack.l1[1])) return [n + ': hãy điền lệ phí lần đầu cho gói 1 môn.', 'phi', id];
          if ((parseInt(X.offDays, 10) || 0) > (parseInt(X.days, 10) || 12)) return [n + ': phiếu chính thức phải hiện sau hạn chốt lệ phí (' + (parseInt(X.days, 10) || 12) + ' ngày).', 'tc', id];
          const nd = {};
          for (let q = 0; q < X.places.length; q++) {
            const p = X.places[q], k = p.name.trim().toLowerCase();
            if (!k && (p.address.trim() || p.map.trim())) return [n + ': có nơi thi chưa ghi tên.', 'noi', id];
            if (k && nd[k]) return [n + ': nơi thi "' + p.name.trim() + '" bị trùng.', 'noi', id];
            if (p.map.trim() && !/^https?:\/\/\S+$/i.test(p.map.trim())) return [n + ': link bản đồ của "' + p.name.trim() + '" phải bắt đầu bằng https://', 'noi', id];
            nd[k] = 1;
          }
        }
        for (let i = 0; i < 6; i++) if (SET.d.ca[i].trim() && !caGio(SET.d.ca[i])) return ['Giờ ca ' + (i + 1) + ' chưa đúng, hãy ghi kiểu 7h45.', 'ca'];
        if (SET.d.ca.some(function (t) { return t.trim(); }) && !SET.d.ca.every(function (t) { return t.trim(); })) return ['Hãy điền đủ giờ của 6 ca.', 'ca'];
        const nl = {};
        for (let i = 0; i < SET.d.langs.length; i++) {
          const k = SET.d.langs[i].k.trim().toUpperCase();
          if (!k && SET.d.langs[i].n.trim()) return ['Có ngôn ngữ chưa ghi ký hiệu.', 'ca'];
          if (/[\s()]/.test(k)) return ['Ký hiệu ngôn ngữ viết liền, không dấu ngoặc.', 'ca'];
          if (k && nl[k]) return ['Ngôn ngữ "' + k + '" bị trùng.', 'ca'];
          nl[k] = 1;
        }
        return null;
      }
      $('mrSetSave').addEventListener('click', async function () {
        if (!SET) return;
        const d = SET.d, subs = setSubs(), d0 = JSON.parse(SET.orig);
        // Chỉ sửa tên trường thì chỉ lưu tên trường, không đụng tới môn, lệ phí, hạn chốt
        if (d.truong !== d0.truong && JSON.stringify(Object.assign({}, d, { truong: d0.truong })) === SET.orig) {
          const L = trParse(d.truong), b1 = this;
          if (!L.length && !await HOI.hoi('Xóa hết danh sách tên trường đang lưu?')) return;
          busy(b1, true, 'Đang lưu...');
          try { const r = await WCB.call('mregTruongSave', { all: L }); trSet(r.truong); SET.orig = JSON.stringify(SET.d); toast(r.message, 'success'); closeModals(); }
          catch (er) { toast(er.message, 'error'); }
          busy(b1, false); return;
        }
        const bad = setCheck(subs);
        if (bad) { goSet(bad[1], bad[2]); toast(bad[0], 'error'); return; }
        const lines = function (t) { return t.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
        const money3 = function (o) { const t = {}; Object.keys(o).forEach(function (n) { const v = n1000(o[n]); if (v) t[n] = v; }); return t; };
        const sides = {};
        SET.ids.forEach(function (id) {
          const x = d.side[id], open = {}, tips = x.tips.trim();
          subs.forEach(function (o) { const f = o.fee[id], own = f.kind === 'rieng'; if (o.on[id]) open[o.code.trim().toUpperCase()] = { kind: f.kind, l1: own ? n1000(f.l1) : 0, tl: own ? n1000(f.tl) : 0 }; });
          sides[id] = Object.assign(tplData(id), { subs: open, pack: { l1: money3(x.pack.l1), tl: money3(x.pack.tl), dep: money3(x.pack.dep) }, off: { days: parseInt(x.offDays, 10) || 0, tips: tips === OFF_TIPS ? '' : tips } });
        });
        const tOld = d0.truong, tNew = d.truong != null && d.truong !== tOld ? trParse(d.truong) : null;      // chỉ gửi danh sách trường khi có sửa
        if (tNew && !tNew.length && !await HOI.hoi('Xóa hết danh sách tên trường đang lưu?')) return;
        const btn = this; busy(btn, true, 'Đang lưu...');
        try {
          const r = await WCB.call('mregSetSave', { truong: tNew, subjects: subs.map(function (o) { return { code: o.code.trim().toUpperCase(), name: o.name.trim(), kw: o.kw.trim() }; }),
            ttFee: lines(d.ttFee), ttThi: lines(d.ttThi), sides: sides, hm: d.hm ? hmData() : null, pub: { title: d.title, desc: d.desc } });
          SET.orig = JSON.stringify(SET.d);
          if (tNew) trSet(tNew);
          toast(r.message + (D && S.fileId ? ' Đang tải lại file…' : ''), 'success'); closeModals();
          if (D && S.fileId) await reload(); else loadPub();
        } catch (er) { toast(setOld(er), 'error'); }
        busy(btn, false);
      });

      /* ================= GHIM THANH TIÊU ĐỀ + TAB ================= */
      function pinOffset() {
        const tb = document.querySelector('.topbar');
        if (tb) document.body.style.setProperty('--mr-tbh', tb.offsetHeight + 'px');
      }
      ctx.on(window, 'resize', function () { pinOffset(); fitSoon(); });
      // Khung hồ sơ và danh sách bên trái luôn vừa phần màn hình còn lại (không bị thanh tiêu đề hay mép dưới che)
      function fitPanel() {
        const f = $('mrFormDetail');
        if (!EDIT || !f || !f.offsetParent) return;
        const css = document.body.style, tabs = $('mrSubTabs'), tb = document.querySelector('.topbar');
        const pin = (tb ? tb.offsetHeight : 0) + (tabs ? tabs.offsetHeight : 0) + 8;       // chỗ khung dừng lại khi cuộn trang
        css.setProperty('--mr-pt', pin + 'px');
        const put = function (k, v) { v = Math.round(v) + 'px'; if (css.getPropertyValue(k) !== v) css.setProperty(k, v); };
        const bot = window.innerHeight - 10;
        put('--mr-ph', Math.max(300, bot - Math.max(pin, f.getBoundingClientRect().top)));
        put('--mr-bh', $('mrDBody').clientHeight);
        const tw = ROOT.querySelector('#mrPStudents .mr-tw');
        if (tw && tw.offsetParent) put('--mr-th', Math.max(200, bot - tw.getBoundingClientRect().top - $('mrMoreRow').offsetHeight - 14));
      }
      // Đo lại thêm 1 nhịp sau khi trang vẽ xong, phòng khi vị trí khung vừa đổi
      function fitSoon() { fitPanel(); requestAnimationFrame(fitPanel); }
      ctx.on(document, 'scroll', fitSoon, true);
      setTimeout(pinOffset, 0);

      /* ================= LỊCH & CA ================= */
      function renderSlots() {
        const T = catCaTime();
        const list = lichOf(S.side);
        const u = usage(S.side);
        const US = unitsOf(S.side);
        $('mrCapHead').innerHTML = '<tr><th style="text-align:left">Ngày</th>' + US.map(function (c) { return '<th>' + unitHead(c) + '</th>'; }).join('') + '<th>' + (slotFree ? 'Còn trống' : 'Tổng') + '</th><th>Trả slot</th></tr>';
        const fb = ROOT.querySelector('#mrPSlots [data-free]'); if (fb) fb.classList.toggle('on', slotFree);
        if (!list.length) { $('mrCapBody').innerHTML = '<tr><td colspan="' + (US.length + 3) + '" class="mr-note">Chưa có ngày thi. <span class="qt-only">Thêm ở khung ✏️ bên dưới.</span><span class="th-only">Quản trị viên thêm ở chế độ quản trị.</span></td></tr>'; return; }
        $('mrCapBody').innerHTML = list.map(function (e) {
          let tot = 0, left = 0, inf = false;
          const cells = US.map(function (c, k) {
            const n = (u[e.date + '|' + c] || []).length; tot += n;
            const capRaw = e.caps[k];
            const cap = (capRaw === '' || capRaw == null) ? Infinity : (parseInt(capRaw, 10) || 0);
            if (cap === Infinity) inf = true; else left += Math.max(0, cap - n);
            if (cap === 0) return '<td><span class="mr-cell closed">' + (n ? n + ' (đóng)' : 'đóng') + '</span></td>';
            const cls = n >= cap ? 'full' : (cap !== Infinity && n >= cap * 0.8 ? 'near' : (n ? 'used' : ''));
            return '<td><span class="mr-cell ' + cls + '" data-slot="' + esc(e.date + '|' + c) + '">' + (slotFree && cap !== Infinity ? freeTxt(n, cap) : n + (cap === Infinity ? (slotFree ? ' · không giới hạn' : '') : ' / ' + cap)) + '</span></td>';
          }).join('');
          return '<tr><td class="d">' + esc(e.date) + (e.note ? '<div class="sm" style="font-weight:500;font-size:11px;color:var(--text-faint)">' + esc(e.note) + '</div>' : '') + '</td>' + cells + '<td><b>' + (slotFree ? (inf ? '∞' : left) : tot) + '</b></td>' +
            '<td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" type="button" data-ret="' + esc(e.date) + '">↩ Trả slot</button>' +
            '<div class="mr-due' + (retDeadline(e.date).over ? ' over' : '') + '">hạn ' + esc(retDeadline(e.date).text) + '</div></td></tr>';
        }).join('');
      }
      $('mrCapBody').addEventListener('click', function (e) {
        const rb = e.target.closest('[data-ret]'); if (rb) { openReturn(rb.dataset.ret); return; }
        const c = e.target.closest('[data-slot]'); if (c) openSlot(c.dataset.slot);
      });

      /* ================= DANH SÁCH THI CHÍNH THỨC ================= */
      let ROOM_EDIT = {};          // phòng thi đang sửa (theo mã dòng)
      let WORK_EDIT = {};          // nơi công tác đang sửa (theo mã dòng)
      let OFFSEL = {};             // dòng đang chọn để đẩy ra
      function areaName(side) {
        const p = D.cat.places && D.cat.places[side];
        return (p && p.name) || (side === 'HCM' ? 'Tp Hồ Chí Minh' : (SIDES[side] || side));
      }
      function offOf(date, side) {
        const a = areaName(side || S.side);
        return (D.official || []).filter(function (o) { return o.cells[0] === a && (!date || o.cells[1] === date); });
      }
      function offRowOf(key, date) {
        const r = BYKEY && BYKEY[key];
        const cc = r ? String(r.rec.cccd || '').replace(/\D/g, '') : '';
        return (D && D.official || []).find(function (o) {
          return o.z === key + '|' + date || (!o.z && cc && r && o.cells[0] === areaName(r.side) && o.cells[1] === date && String(o.cells[7]).replace(/\D/g, '') === cc);
        });
      }
      function roomOf(key, date) { const o = offRowOf(key, date); return o ? o.cells[19] : ''; }
      // Học viên (trong web) ứng với 1 dòng danh sách
      function rowOfOff(o) {
        if (o.z) { const k = o.z.split('|').slice(0, -1).join('|'); if (BYKEY[k]) return BYKEY[k]; }
        const cc = String(o.cells[7]).replace(/\D/g, '');
        return cc ? (ROWS[S.side] || []).find(function (r) { return String(r.rec.cccd || '').replace(/\D/g, '') === cc; }) : null;
      }
      /* ----- Mẫu cột riêng của APD: Môn thứ 1, 2, 3 | Phiên bản thi | Ngôn ngữ thi | Tình trạng thi ----- */
      function offApd() { return !!D && D.offLayout === 'apd'; }
      // 'W19, E19' -> { mon: ['W', 'E', ''], ver: '19' } (giống mregOffSplit_ trong MosReg.gs)
      function offSplit(text) {
        const mon = [], ver = [];
        String(text || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean).forEach(function (t) {
          const m = t.match(/^([A-Z]{1,2})(\d{2,3})$/i);
          mon.push(m ? m[1].toUpperCase() : t); if (m) ver.push(m[2]);
        });
        return { mon: [mon[0] || '', mon[1] || '', mon.slice(2).join(', ')], ver: ver.every(function (v) { return v === ver[0]; }) ? (ver[0] || '') : ver.join(', ') };
      }
      const APP_NAME = { W: 'Word', E: 'Excel', PP: 'PowerPoint' };   // ✏️ tên môn trong cột "Tình trạng thi"
      function monOrd(code) { const i = ['W', 'E', 'PP'].indexOf(appOf(code)); return i < 0 ? 9 : i; }
      // "Lần đầu thi Word, Thi lại Excel": lấy đúng chữ học viên chọn trên form; đã sửa môn hoặc lần thi thì web tự ghi
      function ttLine(r, subs) {
        const said = String(r.s.ttText || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        return subs.map(function (x) {
          const tt = x.tt === 'TL' ? 'TL' : 'L1', app = appOf(x.mon);
          const hit = said.find(function (t) { const p = parseSubs(x.mon, t)[0]; return p && p.tt === tt; });
          if (hit) return hit;
          const nm = String(SUBJ[x.mon] || '');
          return (tt === 'TL' ? 'Thi lại ' : 'Lần đầu thi ') + (APP_NAME[app] || (!nm || nm === x.mon ? x.mon : nm.indexOf(x.mon) >= 0 ? nm : x.mon + ' (' + nm + ')'));
        }).join(', ');
      }
      // Dòng danh sách chính thức (A–Y) cho học viên đã xếp ngày `date`
      function officialRows(date) {
        const by = {};
        dayItems(date).forEach(function (it) { (by[it.r.s.key] = by[it.r.s.key] || { r: it.r, subs: [] }).subs.push(it.r.rec.subs[it.j]); });
        return Object.keys(by).map(function (k) {
          const r = by[k].r, rec = r.rec;
          const dm = String(rec.dob || '').split('/');
          const cells = [areaName(S.side), date, rec.gender || '', rec.name || '', dm[0] || '', dm[1] || '', dm[2] || '',
            rec.cccd || '', rec.email || '', rec.phone || '', rec.work || '', rec.lang || '', '', '', '', '', '', ''];
          if (offApd()) by[k].subs.sort(function (a, b) { return monOrd(a.mon) - monOrd(b.mon); });   // Word, Excel, PowerPoint, môn khác
          by[k].subs.forEach(function (x) { let i = unitOrd(x.ca); if (i < 0) i = 0; cells[12 + i] = cells[12 + i] ? cells[12 + i] + ', ' + x.mon : x.mon; });
          const tts = {}; by[k].subs.forEach(function (x) { tts[x.tt === 'TL' ? 'Thi lại' : 'Thi lần đầu'] = 1; });
          cells.push(offApd() ? ttLine(r, by[k].subs) : Object.keys(tts).join(', '), '', '', '', '', '', r.s.address || '');
          const first = Math.min.apply(null, by[k].subs.map(function (x) { return unitOrd(x.ca); }));
          return { z: k + '|' + date, cells: cells, r: r, first: first };
        }).sort(function (a, b) { return (a.first - b.first) || String(a.cells[3]).localeCompare(String(b.cells[3]), 'vi'); });
      }
      // Chỉ đưa học viên ĐỦ LỆ PHÍ
      async function pushOfficial(date, btn) {
        if (D.file.profile === 'APD' && !D.offLayout) { toast('Danh sách chính thức của APD đã đổi mẫu cột. Hãy dán MosReg.gs bản 3.2 và Triển khai → Phiên bản mới trước khi đưa vào.', 'error'); return; }
        const all = officialRows(date);
        if (!all.length) { toast('Ngày này chưa có học viên nào được xếp.', 'error'); return; }
        const rows = all.filter(function (x) { return isPaid(x.r.rec); });
        const skip = all.filter(function (x) { return !isPaid(x.r.rec); });
        if (!rows.length) { toast('Chưa có học viên nào ĐỦ LỆ PHÍ trong ngày ' + date + ' (' + skip.length + ' người chưa đủ).', 'error'); return; }
        const errs = rows.filter(function (x) { return has(x.r, 'r') || has(x.r, 'p'); }).length;
        const had = offOf(date).length;
        const names = skip.slice(0, 15).map(function (x) { return '   - ' + x.r.rec.name; }).join('\n') + (skip.length > 15 ? '\n   ...' : '');
        if (!await HOI.hoi('Đưa ' + rows.length + ' học viên ĐỦ LỆ PHÍ ngày ' + date + ' (' + SIDES[S.side] + ') vào danh sách chính thức?' +
          (skip.length ? '\n• Bỏ qua ' + skip.length + ' học viên chưa đủ lệ phí:\n' + names : '') +
          (had ? '\n• Ngày này đã có ' + had + ' dòng: sẽ thay bằng danh sách mới (phòng thi đã nhập được giữ lại).' : '') +
          (errs ? '\n• ⚠️ ' + errs + ' học viên còn lỗi thông tin (vẫn đưa vào, tô màu để bạn sửa).' : ''))) return;
        busy(btn, true, 'Đang đưa...');
        try {
          const res = await WCB.call('mregPushOfficial', { id: S.fileId, area: areaName(S.side), date: date, rows: rows.map(function (x) { return { z: x.z, cells: x.cells }; }) });
          D.official = res.official; if (res.offLayout) D.offLayout = res.offLayout;
          if (res.xuat !== undefined) D.xuat = res.xuat;
          toast(res.message + (skip.length ? ' Bỏ qua ' + skip.length + ' người chưa đủ lệ phí.' : ''), 'success');
          S.tab = 'official'; OFFV = ''; ROOM_EDIT = {}; WORK_EDIT = {}; OFFSEL = {};
          renderAll();
          $('mrOffDate').value = date; renderOfficial();
        } catch (err) { toast(err.message, 'error'); busy(btn, false); }
      }
      /* ---------- 📤 Đưa vào file chốt năm (bản 2.4) ---------- */
      function renderYearBar() {
        $('mrOffYearBar').classList.toggle('hidden', D.file.profile === 'APD');
        $('mrOffYearLinks').innerHTML = (D.yearFiles || []).map(function (f) {
          return '<a class="btn btn-ghost btn-sm" href="' + esc(f.url) + '" target="_blank" rel="noopener">🔗 Mở file chốt ' + esc(f.year) + '</a>';
        }).join(' ');
      }
      $('mrOffYear').addEventListener('click', async function () {
        if (!D.yearFiles) { toast('Apps Script chưa có tính năng này. Hãy dán MosReg.gs bản 2.4 và Triển khai → Phiên bản mới.', 'error'); return; }
        if (nOffEdit()) { toast('Danh sách có thay đổi chưa lưu. Bấm 💾 Lưu trước.', 'error'); return; }
        const by = {}; (D.official || []).forEach(function (o) { const a = o.cells[0] || '(chưa ghi khu vực)'; by[a] = (by[a] || 0) + 1; });
        const lines = Object.keys(by).map(function (a) { return '   - ' + a + ': ' + by[a] + ' dòng'; }).join('\n');
        if (!await HOI.hoi('Đưa danh sách chính thức của file "' + D.file.name + '" vào file chốt năm?\n' + (lines || '   (danh sách chính thức đang trống)') +
          '\n\n• Mỗi tháng thi 1 thẻ, chưa có thì tự tạo.\n• Ai đã có thì cập nhật, không thêm trùng.\n• Ai không còn trong danh sách chính thức thì ghi "Đã rút khỏi danh sách", không xóa dòng.')) return;
        const btn = this, id = S.fileId; busy(btn, true, 'Đang đưa...');
        try {
          const res = await WCB.call('mregPushYear', { id: id });
          if (S.fileId === id) $('mrOffYearMsg').textContent = '✅ ' + res.message;
          toast(res.message, 'success');
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });
      // Ngày thi còn người chưa đưa vào danh sách: bấm là đưa vào hoặc xem lại danh sách của ngày đó
      function renderOffTodo() {
        const W = waitOff().filter(function (x) { return x.paid || !x.had; });
        $('mrOffTodo').innerHTML = W.length ? '<div class="of-t"><b>📌 Ngày thi chưa đưa đủ vào danh sách</b>' + W.map(function (x) {
          return '<div class="of-r"><span class="g"><b>' + esc(weekday(x.date)) + ', ' + esc(x.date) + '</b> · ' + x.all + ' bạn đã xếp · ' + x.ok + ' đủ lệ phí' + (x.had ? ' · đã có ' + x.had + ' trong DS' : '') +
              (offLive(x.date) && daysTo(x.date) >= 0 && D.file.lookup ? ' <span class="mr-chip r">Còn ' + daysTo(x.date) + ' ngày, học viên đang chờ phiếu chính thức</span>' : '') + '</span>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-offsee="' + esc(x.date) + '">👥 Xem ngày này</button>' +
            (x.ok ? '<button class="btn btn-primary btn-sm" type="button" data-offpush="' + esc(x.date) + '">📋 Đưa ' + x.ok + ' bạn vào DS</button>' : '<span class="mr-note">Chưa ai đủ lệ phí</span>') + '</div>';
        }).join('') + '</div>' : '';
      }
      $('mrOffTodo').addEventListener('click', function (e) {
        const p = e.target.closest('[data-offpush]'), v = e.target.closest('[data-offsee]');
        if (p) { pushOfficial(p.dataset.offpush, p); return; }
        if (v) { GROUP = ''; SEL = {}; $('mrQ').value = ''; $('mrF').value = ''; S.tab = 'students'; renderDateFilter(); $('mrFD').value = v.dataset.offsee; renderAll(); }
      });
      // 🎫 Học viên thấy phiếu dự thi chính thức của ngày này từ bao giờ (theo Cài đặt chung → Trang tra cứu)
      function offChip(date, noRoom) {
        const n = offDays(), left = toDate(date) ? daysTo(date) : -1;
        if (!n || left < 0) return '';
        if (!D.file.lookup) return '<span class="mr-chip">🔕 File đang tắt tra cứu</span>';
        if (left > n) return '<span class="mr-chip b" title="Trước ngày thi ' + n + ' ngày, trang tra cứu tự chuyển sang phiếu dự thi chính thức">🎫 Học viên xem phiếu chính thức từ ' + esc(shortDate(dmy(new Date(toDate(date).getTime() - n * 864e5 + 36e5)))) + '</span>';
        return '<span class="mr-chip g">🎫 Học viên đang xem được phiếu chính thức</span>' + (noRoom ? '<span class="mr-chip y">🚪 ' + noRoom + ' bạn chưa có phòng thi</span>' : '');
      }
      /* ---------- 📤 XUẤT DANH SÁCH (bản 4.5): giống thẻ "Xuất danh sách" trên Google Sheet ----------
         Công thức trên Sheet nằm ở MosReg.gs (mregXuatCT_): sửa cách xuất thì sửa cả 2 nơi. */
      let OFFV = '';                                             // '' = danh sách, 'xuat' = xuất danh sách
      let XU = { file: '', side: '', kv: '', ngay: '', pl: '', kieu: '' }, XUMAKE = {};
      // ✏️ Tên cột (\n = xuống dòng), giống 2 mẫu "Xuất gửi New" và "Xuất gửi"
      const XU_DAU = ['STT No.', 'Gender\nM/ F', 'Họ và tên\n Full Name', 'Ngày sinh\nDate', 'Tháng sinh\nMonth', 'Năm sinh\nYear', 'Số CMND\nID Number', 'Địa chỉ email/\nEmail Address', 'Số điện thoại/\nTel. Number', 'Trường học/Đơn vị công tác', 'Tên bài thi/\nExam Name'];
      const XU_DUOI = ['Phiên bản/\nVersion', 'Ngôn ngữ/\nLanguage\n(TA/TV)', 'Tài khoản Certiport/\nCertiport User', '(Sáng/chiều)\nShift (a.m/p.m)', 'Ngày thi/\nTest date'];
      const XU_MON = ['Môn 1\nExam 1', 'Môn 2\nExam 2', 'Môn 3\nExam 3'], XU_TONG = 'Tổng\nTotal';
      function xuGon(t) { return String(t || '').toLowerCase().replace(/[.\s]+/g, '').replace(/^(tp|thànhphố)/, ''); }
      function xuTen(ma) { const m = ma.match(/^([A-Za-z]+)\d+$/); return m ? m[1] : ma; }        // W19 -> W, GEN AI giữ nguyên
      function xuBan(ma) { const m = ma.match(/^[A-Za-z]+(\d+)$/); return m ? m[1] : ''; }          // W19 -> 19
      function xuDate(t) { const m = String(t).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? pad2(m[1]) + '/' + pad2(m[2]) + '/' + m[3] : String(t).trim(); }
      function xuRows(kv) { const a = xuGon(kv); return (D.official || []).map(function (o) { return o.cells; }).filter(function (c) { return xuGon(c[0]) === a && String(c[3]).trim(); }); }
      // -> { rows: [mảng ô | { ca: 'Ca 07H45 tại …' }], hv: số học viên, mon: số lượt thi, msg: báo khi trống }
      function xuatList(kv, ngay, pl, kieu) {
        const X = D.xuat, T = catCaTime(), out = { rows: [], hv: 0, mon: 0, msg: '' };
        if (X.later.some(function (x) { return xuGon(x) === xuGon(kv); })) { out.msg = 'Mẫu xuất của ' + kv + ' sẽ làm sau.'; return out; }
        const f = xuRows(kv).filter(function (c) { return xuDate(c[1]) === ngay && (!pl || String(c[18]).toLowerCase().indexOf(pl.toLowerCase()) >= 0); });
        if (!f.length) { out.msg = 'Chưa có học viên nào phù hợp trong danh sách chính thức.'; return out; }
        const gio = CAS.map(function (c, i) {
          const m = String((X.cas || [])[i] || T[c] || '').match(/(\d{1,2})\s*h\s*(\d{2})?/i);
          return m ? pad2(m[1]) + 'H' + (m[2] || '00') : 'Ca ' + (i + 1);
        });
        const mon = function (c, i) { return String(c[12 + i] || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean); };
        const hv = {};
        if (kieu === 'Cũ') {
          const p = (X.places || []).find(function (x) { return xuGon(x.name) === xuGon(kv) && x.address; }), dia = p ? p.address : kv;
          gio.forEach(function (g, i) {
            const s = f.filter(function (c) { return mon(c, i).length; });
            if (!s.length) return;
            out.rows.push({ ca: (g.indexOf('Ca') ? 'Ca ' : '') + g + ' tại ' + dia });
            s.forEach(function (c, k) {
              const m = mon(c, i).slice(0, 3), b = m.map(xuBan).filter(function (v, j, a) { return v && a.indexOf(v) === j; });
              out.rows.push([k + 1].concat(c.slice(2, 11), [xuTen(m[0]), xuTen(m[1] || ''), xuTen(m[2] || ''), m.length, b.join(', '), c[11], '', g, ngay]));
              out.mon += m.length; hv[c[7] || c[3]] = 1;
            });
          });
        } else {
          const all = [];
          f.forEach(function (c) { gio.forEach(function (g, i) { mon(c, i).slice(0, 3).forEach(function (m, k) { all.push({ c: c, j: i * 3 + k, r: c.slice(2, 11).concat([xuTen(m), 1, xuBan(m), c[11], '', g, ngay]) }); hv[c[7] || c[3]] = 1; }); }); });
          all.sort(function (a, b) { return String(a.c[3]).localeCompare(String(b.c[3]), 'vi') || (a.c[7] < b.c[7] ? -1 : a.c[7] > b.c[7] ? 1 : a.j - b.j); });
          out.rows = all.map(function (x, i) { return [i + 1].concat(x.r); });
          out.mon = all.length;
        }
        out.hv = Object.keys(hv).length;
        if (!out.rows.length) out.msg = 'Có học viên phù hợp nhưng các cột Ca thi đang trống.';
        return out;
      }
      function xuTable(rows, kieu) {
        const cu = kieu === 'Cũ', th = function (t, x) { return '<th' + (x || '') + '>' + esc(t) + '</th>'; };
        const duoi = XU_DUOI.map(function (t, i) { return i === 3 ? (cu ? 'Buổi thi\n' : 'Ca thi\n') + t : t; });
        const head = cu ? '<tr>' + XU_DAU.slice(0, 10).map(function (t) { return th(t, ' rowspan="2"'); }).join('') + th(XU_DAU[10], ' colspan="4"') + duoi.map(function (t) { return th(t, ' rowspan="2"'); }).join('') + '</tr><tr>' + XU_MON.concat([XU_TONG]).map(function (t) { return th(t); }).join('') + '</tr>' :
          '<tr>' + XU_DAU.concat([XU_TONG], duoi).map(function (t) { return th(t); }).join('') + '</tr>';
        return '<div class="xu-w"><table class="xu-t"><thead>' + head + '</thead><tbody>' + rows.map(function (r) {
          if (r.ca) return '<tr class="ca"><td></td><td></td><td colspan="17">' + esc(r.ca) + '</td></tr>';
          return '<tr>' + r.map(function (v, i) { return '<td' + (i === 0 || i > 9 ? ' class="c"' : '') + '>' + esc(v) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
      }
      function renderXuat() {
        const X = D.xuat, opt = function (v, t, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>'; };
        const kvOf = function (n) { return X.kv.find(function (x) { return xuGon(x) === xuGon(n); }) || X.kv[0]; };
        // Đổi file hoặc đổi khu vực ở thanh trên thì theo khu vực đó; ngày theo ngày đang xem ở mục Danh sách
        if (XU.file !== S.fileId || XU.side !== S.side) XU = { file: S.fileId, side: S.side, kv: kvOf(areaName(S.side)), ngay: $('mrOffDate').value, pl: '', kieu: '' };
        if (!XU.kieu) XU.kieu = X.kieu[XU.kv] || 'New';
        const by = {}; xuRows(XU.kv).forEach(function (c) { const d = xuDate(c[1]); by[d] = (by[d] || 0) + 1; });
        const dates = Object.keys(by).sort(function (a, b) { return dkey(a) < dkey(b) ? -1 : 1; });
        if (dates.indexOf(XU.ngay) < 0) XU.ngay = dates.find(function (d) { return toDate(d) && daysTo(d) >= 0; }) || dates[dates.length - 1] || '';
        $('mrXuKv').innerHTML = X.kv.map(function (k) { return opt(k, k, k === XU.kv); }).join('');
        $('mrXuNgay').innerHTML = dates.length ? dates.map(function (d) { return opt(d, weekday(d) + ', ' + d + ' (' + by[d] + ')', d === XU.ngay); }).join('') : opt('', 'Chưa có ngày thi', true);
        $('mrXuPl').value = XU.pl;
        ROOT.querySelectorAll('#mrXuKieu [data-xk]').forEach(function (b) { b.classList.toggle('active', b.dataset.xk === XU.kieu); });
        const L = xuatList(XU.kv, XU.ngay, XU.pl, XU.kieu);
        $('mrXuN').textContent = L.hv + ' học viên · ' + L.mon + ' lượt thi';
        $('mrXuN').classList.toggle('hidden', !L.rows.length);
        $('mrXuCopy').classList.toggle('hidden', !L.rows.length);
        $('mrXuBody').innerHTML = L.msg ? '<div class="mr-note" style="margin-top:12px">' + esc(L.msg) + '</div>' : xuTable(L.rows, XU.kieu);
        $('mrXuLink').classList.toggle('hidden', !X.ok);
        if (X.ok) $('mrXuLink').href = String(D.file.url).split('#')[0] + '#gid=' + X.gid;
        $('mrXuMsg').textContent = X.ok ? '' : (XUMAKE[S.fileId] || '');
        if ((!X.ok || X.stale) && (D.official || []).length && !XUMAKE[S.fileId]) xuMake();
      }
      // File đã có danh sách chính thức mà chưa có thẻ "Xuất danh sách": tự tạo 1 lần
      async function xuMake() {
        const id = S.fileId;
        XUMAKE[id] = $('mrXuMsg').textContent = 'Đang tạo thẻ Xuất danh sách trong file…';
        try {
          const res = await WCB.call('mregXuat', { id: id, area: XU.kv, date: XU.ngay });
          delete XUMAKE[id]; if (res.xuat) res.xuat.stale = false;      // chỉ cập nhật địa chỉ 1 lần mỗi lần mở file
          if (CACHE.data[id]) CACHE.data[id].xuat = res.xuat;
          if (S.fileId === id && D) D.xuat = res.xuat;
          if (!res.xuat.ok) XUMAKE[id] = '⚠️ Thẻ Xuất danh sách trong file đang báo lỗi công thức.';
        } catch (err) { XUMAKE[id] = '⚠️ Chưa tạo được thẻ trong file: ' + err.message; }
        if (S.fileId === id && S.tab === 'official' && OFFV) renderXuat();
      }
      $('mrOffSeg').addEventListener('click', function (e) { const b = e.target.closest('[data-offv]'); if (b) { OFFV = b.dataset.offv; if (OFFV) XU.file = ''; renderOfficial(); } });
      // 📋 Sao chép: chỉ phần danh sách. New từ dòng STT 1, Cũ từ dòng "Ca … tại …" đầu tiên. Số 0 ở đầu SĐT, CCCD được giữ.
      async function xuCopy() {
        const L = xuatList(XU.kv, XU.ngay, XU.pl, XU.kieu); if (!L.rows.length) return;
        const rows = L.rows.map(function (r) { return r.ca ? ['', '', r.ca].concat(new Array(16).fill('')) : r; });
        const text = rows.map(function (r) { return r.map(function (v) { return String(v).replace(/[\t\r\n]+/g, ' '); }).join('\t'); }).join('\n');
        const html = '<google-sheets-html-origin><table xmlns="http://www.w3.org/1999/xhtml" cellspacing="0" cellpadding="0" border="1" style="border-collapse:collapse;font-family:Times New Roman;font-size:11pt"><tbody>' + rows.map(function (r, i) {
          const ca = !!L.rows[i].ca;
          return '<tr>' + r.map(function (v, j) {
            const num = typeof v === 'number', st = 'border:1px solid #000;font-family:Times New Roman;font-size:11pt;' + (num ? '' : "mso-number-format:'\\@';") + (ca ? 'background-color:#ffff00;font-weight:bold;' : '') + (j === 0 || j > 9 ? 'text-align:center;' : '');
            return '<td style="' + esc(st) + '"' + (num || v === '' ? '' : ' data-sheets-value="' + esc(JSON.stringify({ 1: 2, 2: String(v) })) + '" data-sheets-numberformat="' + esc(JSON.stringify({ 1: 1, 2: '@' })) + '"') + '>' + esc(v) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></google-sheets-html-origin>';
        try { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]); }
        catch (e) { await copyText(text); }
        toast('Đã sao chép ' + rows.length + ' dòng, không gồm tiêu đề.', 'success');
      }
      $('mrXuCopy').addEventListener('click', xuCopy);
      $('mrXuKv').addEventListener('change', function () { XU.kv = this.value; XU.ngay = ''; XU.kieu = ''; renderXuat(); });
      $('mrXuNgay').addEventListener('change', function () { XU.ngay = this.value; renderXuat(); });
      $('mrXuPl').addEventListener('change', function () { XU.pl = this.value; renderXuat(); });
      $('mrXuKieu').addEventListener('click', function (e) { const b = e.target.closest('[data-xk]'); if (b) { XU.kieu = b.dataset.xk; renderXuat(); } });

      function nOffEdit() { return Object.keys(ROOM_EDIT).length + Object.keys(WORK_EDIT).length; }
      function offSaveBtn() {
        const n = nOffEdit();
        $('mrOffSave').textContent = '💾 Lưu' + (n ? ' (' + n + ' thay đổi)' : '');
        $('mrOffSave').className = 'btn ' + (n ? 'btn-primary' : 'btn-ghost');      // có thay đổi thì nút sáng lên
      }
      function renderOfficial() {
        renderYearBar();
        renderOffTodo();
        // 📤 Xuất danh sách: chỉ file Toàn quốc (và MosReg.gs từ bản 3.0)
        const xu = !!D.xuat && OFFV === 'xuat';
        $('mrOffSeg').classList.toggle('hidden', !D.xuat);
        ROOT.querySelectorAll('#mrOffSeg [data-offv]').forEach(function (b) { b.classList.toggle('active', (b.dataset.offv === 'xuat') === xu); });
        ['mrOffActs', 'mrOffTodo', 'mrOffBody'].forEach(function (id) { $(id).classList.toggle('hidden', xu); });
        $('mrXuat').classList.toggle('hidden', !xu);
        if (xu) $('mrOffYearBar').classList.add('hidden');
        const all = offOf('');
        const dates = []; all.forEach(function (o) { if (dates.indexOf(o.cells[1]) < 0) dates.push(o.cells[1]); });
        dates.sort(function (a, b) { return dkey(a) < dkey(b) ? -1 : 1; });
        const sel = $('mrOffDate'), keep = sel.value;
        sel.innerHTML = '<option value="">Tất cả ngày (' + all.length + ' dòng)</option>' + dates.map(function (d) { return '<option value="' + esc(d) + '">' + esc(weekday(d)) + ', ' + esc(d) + ' (' + offOf(d).length + ')</option>'; }).join('');
        sel.value = dates.indexOf(keep) >= 0 ? keep : '';
        if (xu) { renderXuat(); return; }
        const nSel = Object.keys(OFFSEL).length;
        offSaveBtn();
        $('mrOffOut').classList.toggle('hidden', !nSel);
        $('mrOffOut').textContent = '⛔ Đẩy ' + nSel + ' học viên ra khỏi DS';
        if (!all.length) { $('mrOffBody').innerHTML = '<div class="mr-note">Chưa có ngày nào của ' + SIDES[S.side] + ' trong danh sách chính thức.' + ($('mrOffTodo').innerHTML ? ' Bấm <b>📋 Đưa … vào DS</b> ở trên để bắt đầu.' : ' Hãy xếp ca cho học viên ở tab <b>Học viên</b> trước.') + '</div>'; return; }
        const T = catCaTime(), apd = offApd();
        const tag = function (t) { return '<td>' + (t ? '<span class="mr-sub">' + esc(t) + '</span>' : '') + '</td>'; };
        const show = sel.value ? [sel.value] : dates;
        $('mrOffBody').innerHTML = show.map(function (d) {
          const list = offOf(d);
          const paidNow = officialRows(d).filter(function (x) { return isPaid(x.r.rec); }).length;
          const nErr = list.filter(function (o) { const r = rowOfOff(o); return r && (has(r, 'r') || has(r, 'p')); }).length;
          const noRoom = list.filter(function (o) { return !String(o.cells[19] || '').trim(); }).length;
          return '<div class="ov-day" style="margin-top:12px">' +
            '<div class="mr-row" style="justify-content:space-between;margin-bottom:8px"><div class="mr-row"><b>' + esc(weekday(d)) + ', ' + esc(d) + ' · ' + list.length + ' học viên</b>' +
              (nErr ? '<span class="mr-chip r">❗ ' + nErr + ' có lỗi thông tin</span>' : '') +
              offChip(d, noRoom) +
              (paidNow !== list.length ? '<span class="mr-chip y" title="Số học viên đủ lệ phí đang xếp ngày này khác số dòng trong danh sách">⚠️ Đang có ' + paidNow + ' người đủ lệ phí xếp ngày này</span>' : '') + '</div>' +
              '<div class="mr-row"><input class="input" data-allroom="' + esc(d) + '" placeholder="Phòng cho cả ngày" style="width:180px;padding:6px 8px">' +
              '<button class="btn btn-ghost btn-sm" type="button" data-applyroom="' + esc(d) + '">Điền cho cả ngày</button>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-repush="' + esc(d) + '">↻ Cập nhật lại từ xếp lịch</button></div></div>' +
            '<div class="table-wrap"><table class="mr-table" style="width:100%;table-layout:auto"><thead><tr>' +
              '<th><input type="checkbox" data-offall="' + esc(d) + '" title="Chọn cả ngày"></th><th>#</th><th>Họ và tên</th><th>GT</th><th>Ngày sinh</th><th>CCCD</th><th>Email</th><th>SĐT</th>' +
              '<th style="min-width:210px">Nơi công tác</th>' + (apd ? '<th>Môn 1</th><th>Môn 2</th><th>Môn 3</th><th>Phiên bản</th><th>NN</th><th>Tình trạng thi</th>' :
                '<th>NN</th>' + CAS.map(function (c) { return '<th title="' + esc(T[c] || '') + '">' + c + '</th>'; }).join('') + '<th>Phân loại</th>') + '<th style="min-width:170px">Phòng thi</th><th>Địa chỉ xuất hóa đơn</th><th></th></tr></thead><tbody>' +
            list.map(function (o, i) {
              const c = o.cells, r = rowOfOff(o), X = apd ? offSplit(c.slice(12, 18).join(',')) : null;
              const m = function (fld, html) { return r ? mk(r, fld, html) : html; };
              const edited = Object.prototype.hasOwnProperty.call(ROOM_EDIT, o.id);
              const room = edited ? ROOM_EDIT[o.id] : c[19];
              const wEd = Object.prototype.hasOwnProperty.call(WORK_EDIT, o.id), work = wEd ? WORK_EDIT[o.id] : c[10];
              return '<tr style="cursor:default"' + (OFFSEL[o.id] ? ' class="cur"' : '') + '><td><input type="checkbox" data-offsel="' + esc(o.id) + '"' + (OFFSEL[o.id] ? ' checked' : '') + '></td><td>' + (i + 1) + '</td>' +
                '<td class="nm">' + m('name', esc(c[3])) + (r ? '' : ' <span class="mr-chip" title="Dòng nhập tay, không khớp học viên nào trong web">tay</span>') + '</td>' +
                '<td>' + m('gender', esc(c[2])) + '</td><td>' + m('dob', esc([c[4], c[5], c[6]].filter(Boolean).join('/'))) + '</td>' +
                '<td class="mono">' + m('cccd', esc(c[7])) + '</td><td class="sm">' + m('email', esc(c[8])) + '</td><td class="mono">' + m('phone', esc(c[9])) + '</td>' +
                '<td><input class="input" autocomplete="off" data-work="' + esc(o.id) + '" value="' + esc(work) + '" title="' + esc(work) + '" style="padding:5px 8px;font-size:13px' + (wEd ? ';border-color:#f59e0b' : '') + '"></td>' +
                (apd ? X.mon.map(tag).join('') + '<td style="text-align:center">' + esc(X.ver) + '</td><td>' + m('lang', esc(c[11])) + '</td><td class="wrap sm" style="min-width:150px">' + esc(c[18]) + '</td>' :
                  '<td>' + m('lang', esc(c[11])) + '</td>' + c.slice(12, 18).map(tag).join('') + '<td>' + esc(c[18]) + '</td>') + '<td><input class="input" data-room="' + esc(o.id) + '" value="' + esc(room) + '" style="padding:5px 8px;font-size:13px' + (edited ? ';border-color:#f59e0b' : '') + '"></td>' +
                '<td class="wrap sm" style="max-width:240px">' + esc(c[24]) + '</td>' +
                '<td><button class="btn btn-ghost btn-sm" type="button" data-offout="' + esc(o.id) + '" title="Đẩy ra khỏi danh sách chính thức">⛔</button></td></tr>';
            }).join('') + '</tbody></table></div></div>';
        }).join('');
      }
      $('mrOffDate').addEventListener('change', function () { OFFSEL = {}; renderOfficial(); });
      $('mrOffBody').addEventListener('input', function (e) {
        const id = e.target.dataset.room, w = e.target.dataset.work;
        if (w != null) {
          WORK_EDIT[w] = e.target.value.trim();
          e.target.style.borderColor = '#f59e0b';
          offSaveBtn(); return;
        }
        if (id == null) return;
        ROOM_EDIT[id] = e.target.value.trim();
        e.target.style.borderColor = '#f59e0b';
        offSaveBtn();
      });
      $('mrOffBody').addEventListener('change', function (e) {
        if (e.target.dataset.offsel != null) { if (e.target.checked) OFFSEL[e.target.dataset.offsel] = 1; else delete OFFSEL[e.target.dataset.offsel]; renderOfficial(); }
        if (e.target.dataset.offall != null) { const on = e.target.checked; offOf(e.target.dataset.offall).forEach(function (o) { if (on) OFFSEL[o.id] = 1; else delete OFFSEL[o.id]; }); renderOfficial(); }
      });
      async function pushOut(ids, btn) {
        const list = (D.official || []).filter(function (o) { return ids.indexOf(o.id) >= 0; });
        if (!list.length) return;
        if (!await HOI.hoi('Đẩy ' + list.length + ' học viên ra khỏi danh sách chính thức?\n' + list.slice(0, 15).map(function (o) { return '   - ' + o.cells[3] + ' (' + o.cells[1] + ')'; }).join('\n') +
          '\n\nLịch đã xếp trong web vẫn giữ nguyên. Lưu ý: bấm "↻ Cập nhật lại từ xếp lịch" sẽ đưa lại người còn xếp ngày đó và đủ lệ phí.')) return;
        busy(btn, true);
        try {
          const res = await WCB.call('mregRemoveOfficial', { id: S.fileId, ids: ids });
          D.official = res.official;
          ids.forEach(function (id) { delete OFFSEL[id]; delete ROOM_EDIT[id]; delete WORK_EDIT[id]; });
          renderOfficial();
          toast(res.message, 'success');
        } catch (err) { toast(err.message, 'error'); busy(btn, false); }
      }
      $('mrOffOut').addEventListener('click', function () { pushOut(Object.keys(OFFSEL), this); });
      $('mrOffBody').addEventListener('click', function (e) {
        const out = e.target.closest('[data-offout]');
        if (out) { pushOut([out.dataset.offout], out); return; }
        const a = e.target.closest('[data-applyroom]');
        if (a) {
          const d = a.dataset.applyroom;
          const v = ROOT.querySelector('#mrOffBody [data-allroom="' + d + '"]').value.trim();
          if (!v) { toast('Nhập tên phòng vào ô "Phòng cho cả ngày" trước.', 'error'); return; }
          offOf(d).forEach(function (o) { ROOM_EDIT[o.id] = v; });
          renderOfficial(); return;
        }
        const rp = e.target.closest('[data-repush]');
        if (rp) pushOfficial(rp.dataset.repush, rp);
      });
      $('mrOffSave').addEventListener('click', async function () {
        if (!nOffEdit()) { toast('Chưa có gì thay đổi.', 'info'); return; }
        const btn = this, msg = []; busy(btn, true, 'Đang lưu...');
        try {
          if (Object.keys(WORK_EDIT).length) {                    // nơi công tác: sửa cả hồ sơ học viên và mọi dòng của bạn đó
            const recs = {}, more = {};
            Object.keys(WORK_EDIT).forEach(function (id) {
              const o = (D.official || []).find(function (x) { return x.id === id; }); if (!o) return;
              const r = rowOfOff(o), v = WORK_EDIT[id];
              more[id] = { 10: v };
              if (!r) return;                                     // dòng nhập tay, không có hồ sơ trong web
              offRowsOf(r).forEach(function (x) { more[x.id] = { 10: v }; });
              if (String(r.rec.work || '') !== v) { recs[r.s.key] = clone(r.rec); recs[r.s.key].work = v; }
            });
            const rs = await saveRecs(Object.keys(recs).map(function (k) { return recs[k]; }), more);
            if (rs.official) msg.push(rs.message);
            WORK_EDIT = {};
          }
          if (Object.keys(ROOM_EDIT).length) {
            const res = await WCB.call('mregSaveRooms', { id: S.fileId, rooms: ROOM_EDIT });
            D.official = res.official; ROOM_EDIT = {}; msg.push(res.message);
          }
          busy(btn, false);
          renderOfficial();
          if (msg.length) toast(msg.join(' '), 'success');
        } catch (err) { toast(err.message, 'error'); busy(btn, false); }
      });

      /* ================= HỦY CẢ NGÀY / DỜI SANG NGÀY THI MỚI ================= */
      let MV = null;   // { mode, from, side, items, plan }
      // Các môn đã xếp vào ngày d (bỏ qua hàng ẩn, môn hủy thi)
      function dayItems(d, side) {
        const out = [];
        (ROWS[side || S.side] || []).forEach(function (r) {
          if (r.rec.hidden) return;
          r.rec.subs.forEach(function (x, j) { if (x.date === d && x.ca && x.ttThi !== CANCEL) out.push({ r: r, j: j, mon: x.mon, ca: x.ca }); });
        });
        return out.sort(function (a, b) { return (unitOrd(a.ca) - unitOrd(b.ca)) || (a.r.i - b.r.i); });
      }
      function validDate(t) {
        const m = String(t || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (!m) return '';
        const d = new Date(+m[3], +m[2] - 1, +m[1]);
        if (d.getDate() !== +m[1] || d.getMonth() !== +m[2] - 1) return '';
        return pad2(m[1]) + '/' + pad2(m[2]) + '/' + m[3];
      }
      $('mrDayBar').addEventListener('click', function (e) {
        const b = e.target.closest('[data-day]'); if (!b) return;
        if (b.dataset.day === 'official') { pushOfficial($('mrFD').value, b); return; }
        if (b.dataset.day === 'pick' || b.dataset.day === 'all') { openDoi($('mrFD').value, b.dataset.day === 'all'); return; }
        openMove(b.dataset.day, $('mrFD').value);
      });
      function openMove(mode, from) {
        const items = dayItems(from);
        if (!items.length && mode !== 'cancel') { toast('Ngày này chưa có học viên nào được xếp.', 'error'); return; }
        MV = { mode: mode, from: from, side: S.side, items: items };
        const T = { cancel: '❌ Hủy toàn bộ ca đã xếp · ', new: '➕ Dời sang ngày thi mới · ' };
        $('mrMVTitle').textContent = T[mode] + SIDES[S.side] + ' · ' + weekday(from) + ', ' + from;
        $('mrMVInfo').innerHTML = mode === 'cancel'
          ? 'Dùng khi bên tổ chức hủy ngày thi. Mọi môn đã xếp ngày này sẽ <b>bỏ ca</b>, chuyển trạng thái <b>Dời lịch</b> (chờ xếp lại, ghi chú tự động). Sau đó bạn dùng 🪄 Gợi ý xếp ca hoặc xếp tay.'
          : 'Tạo <b>ngày thi mới</b> (sức chứa từng ca chép từ ngày cũ) và dời toàn bộ học viên sang đó. Môn được chuyển đặt trạng thái <b>Dời lịch</b> và ghi chú tự động.';
        $('mrMVTarget').innerHTML = mode === 'new' ? '<input class="input" id="mrMVDate" style="width:170px" placeholder="Ngày mới dd/mm/yyyy">' : '';
        $('mrMVKeepL').classList.toggle('hidden', mode === 'cancel');
        $('mrMVKeep').checked = true; $('mrMVClose').checked = true;
        drawMove();
        openModal('mrMMove');
      }
      // Tính ngày + ca mới cho từng môn
      function planMove() {
        const side = MV.side, mode = MV.mode;
        const tdate = mode === 'cancel' ? '' : validDate(($('mrMVDate') || {}).value);
        MV.to = tdate;
        if (mode === 'cancel') return MV.items.map(function (it) { return { it: it, date: '', ca: '' }; });
        if (!tdate) return null;
        const fromE = lichOf(side).find(function (e) { return e.date === MV.from; });
        if (lichOf(side).some(function (e) { return e.date === tdate; })) return 'exists';
        const cap = function (ca) {
          const v = fromE ? fromE.caps[unitsOf(side).indexOf(ca)] : ''; return (v === '' || v == null) ? Infinity : (parseInt(v, 10) || 0);
        };
        const used = {};
        if (grouped(side)) return MV.items.map(function (it) {   // buổi / ngày: giữ nguyên buổi
          const un = unitsOf(side).indexOf(it.ca) >= 0 ? it.ca : unitsOf(side)[0];
          const k = tdate + '|' + un;
          used[k] = (used[k] || 0) + 1;
          return { it: it, date: tdate, ca: un, over: used[k] > cap(un) };
        });
        const taken = {};   // ca đã dùng của từng học viên ở ngày đích
        const keep = $('mrMVKeep').checked;
        return MV.items.map(function (it) {
          const k = CAS.indexOf(it.ca);
          const block = (k < 3 ? BLOCKS.S : BLOCKS.C).map(function (i) { return CAS[i]; });
          const mine = taken[it.r.s.key] = taken[it.r.s.key] || {};
          let order = block.filter(function (c) { return c !== it.ca; }).sort(function (a, b) { return (used[tdate + '|' + a] || 0) - (used[tdate + '|' + b] || 0); });
          order = keep ? [it.ca].concat(order) : block.slice().sort(function (a, b) { return (used[tdate + '|' + a] || 0) - (used[tdate + '|' + b] || 0); });
          let pick = order.find(function (c) { return !mine[c] && (used[tdate + '|' + c] || 0) < cap(c); });
          let over = false;
          if (!pick) { pick = order.find(function (c) { return !mine[c]; }) || it.ca; over = true; }
          mine[pick] = 1;
          used[tdate + '|' + pick] = (used[tdate + '|' + pick] || 0) + 1;
          return { it: it, date: tdate, ca: pick, over: over };
        });
      }
      function drawMove() {
        const T = catCaTime();
        const plan = planMove();
        MV.plan = Array.isArray(plan) ? plan : null;
        if (!Array.isArray(plan)) {
          $('mrMVBody').innerHTML = '<tr><td colspan="5" class="mr-note">' + (plan === 'exists' ? '⚠️ Ngày này đã có trong lịch — hãy dùng "↪ Dời cả ngày".' : 'Nhập ngày mới dạng dd/mm/yyyy.') + '</td></tr>';
          $('mrMVSum').textContent = '';
          return;
        }
        $('mrMVBody').innerHTML = plan.map(function (p, i) {
          const nw = MV.mode === 'cancel' ? '<span style="color:#b45309">Bỏ ca · chờ xếp lại (Dời lịch)</span>'
            : '<b>' + esc(shortDate(p.date)) + ' ' + (isHourCa(p.ca) ? p.ca : (UNIT_NAME[p.ca] || '').toLowerCase()) + '</b>' + (T[p.ca] ? ' · ' + esc(T[p.ca]) : '') + (p.ca !== p.it.ca ? ' <span class="mr-note">(đổi ca)</span>' : '') + (p.over ? ' <b style="color:#dc2626">⚠️ vượt sức chứa</b>' : '');
          return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(p.it.r.rec.name) + '</b></td><td>' + esc(p.it.mon) + '</td><td>' + (isHourCa(p.it.ca) ? p.it.ca : esc(UNIT_NAME[p.it.ca] || p.it.ca)) + '</td><td>' + nw + '</td></tr>';
        }).join('') || '<tr><td colspan="5" class="mr-note">Không có môn nào đã xếp ngày này.</td></tr>';
        const nOver = plan.filter(function (p) { return p.over; }).length;
        const nSt = Object.keys(plan.reduce(function (a, p) { a[p.it.r.s.key] = 1; return a; }, {})).length;
        $('mrMVSum').innerHTML = nSt + ' học viên · ' + plan.length + ' môn' + (nOver ? ' · <b style="color:#dc2626">' + nOver + ' môn vượt sức chứa</b> (vẫn có thể áp dụng rồi chỉnh tay)' : '') +
          ($('mrMVClose').checked ? ' · Ngày ' + esc(MV.from) + ' sẽ đóng (mọi ca = 0).' : '');
      }
      $('mrMVTarget').addEventListener('input', drawMove);
      $('mrMVTarget').addEventListener('change', drawMove);
      $('mrMVKeep').addEventListener('change', drawMove);
      $('mrMVClose').addEventListener('change', drawMove);
      $('mrMVApply').addEventListener('click', async function () {
        if (!MV.plan) { toast('Nhập ngày mới hợp lệ (dd/mm/yyyy), chưa có trong lịch.', 'error'); return; }
        const close = $('mrMVClose').checked;
        const label = MV.mode === 'cancel' ? 'Bên tổ chức hủy ngày ' + MV.from : 'Bên tổ chức đổi ngày ' + MV.from + ' → ' + MV.to;
        if (!await HOI.hoi(label + ': áp dụng cho ' + MV.plan.length + ' môn' + (close ? ' và đóng ngày ' + MV.from : '') + '?')) return;
        const btn = this; busy(btn, true, 'Đang lưu...');
        try {
          // 1) Lịch: thêm ngày mới / đóng ngày cũ
          if (MV.mode === 'new' || close) {
            const entries = lichOf(MV.side).map(function (e) { return { date: e.date, caps: e.caps.slice(), note: e.note || '' }; });
            const old = entries.find(function (e) { return e.date === MV.from; });
            if (MV.mode === 'new') entries.push({ date: MV.to, caps: old ? old.caps.slice() : ['', '', '', '', '', ''], note: '[' + today() + '] Ngày mới, dời từ ' + MV.from });
            if (close && old) { old.caps = ['0', '0', '0', '0', '0', '0']; old.note = (old.note ? old.note + ' | ' : '') + '[' + today() + '] ' + label + ' (đã đóng)'; }
            const res = await WCB.call('mregSaveLich', { id: S.fileId, side: MV.side, entries: entries });
            D.lich = res.lich;
          }
          // 2) Học viên
          const byKey = {};
          MV.plan.forEach(function (p) {
            const key = p.it.r.s.key;
            const rec = byKey[key] = byKey[key] || clone(BYKEY[key].rec);
            const x = rec.subs[p.it.j];
            const mv = String(rec.movedFrom || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
            if (mv.indexOf(MV.from) < 0) mv.push(MV.from);
            rec.movedFrom = mv.join(', ');
            x.ttThi = MOVE; x.date = p.date; x.ca = p.ca;
            rec._notes = (rec._notes || []).concat(x.mon + ' ' + p.it.ca + (p.date ? ' → ' + shortDate(p.date) + ' ' + p.ca : ''));
          });
          const recs = Object.keys(byKey).map(function (k) {
            const rec = byKey[k];
            rec.note = (rec.note ? rec.note + '\n' : '') + '[' + today() + '] ' + label + ': ' + rec._notes.join(', ');
            delete rec._notes;
            return rec;
          });
          if (recs.length) await saveRecs(recs); else renderAll();
          closeModals();
          if (MV.mode !== 'cancel') { renderDateFilter(); $('mrFD').value = MV.to; }
          renderStudents(); renderOver();
          toast(MV.mode === 'cancel' ? 'Đã bỏ ca ' + MV.plan.length + ' môn của ngày ' + MV.from + '. Học viên chuyển sang Dời lịch.' : 'Đã chuyển ' + MV.plan.length + ' môn sang ngày ' + MV.to + '.', 'success');
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });

      /* ================= ↪ DỜI HỌC VIÊN SANG NGÀY THI ĐANG MỞ (bản 4.9) =================
       * - Chọn từng bạn (ô tích) hoặc cả ngày. Chỉ dời các môn xếp đúng ngày đang xem, môn ở ngày khác giữ nguyên.
       * - Chỉ dời tới ngày: có trong lịch của khu vực, chưa thi, còn hạn (chưa chốt danh sách), ca không đóng, còn slot.
       * - Bạn thi nhiều môn: hoặc dời đủ, hoặc không dời; không vượt sức chứa. */
      let DN = null;   // { from, side, list: [{ r, items }], on: { khóa: 1 }, plan }
      // Học viên (đang tích) có môn xếp vào ngày d
      function pickedOn(d) {
        const k = {}; dayItems(d).forEach(function (it) { if (SEL[it.r.s.key]) k[it.r.s.key] = 1; });
        return Object.keys(k);
      }
      // Còn dời tới ngày này được không: { ok, why, left }
      function doiState(side, date, used) {
        const st = dayState(side, date);
        if (!st || st.past || daysTo(date) <= 0) return { ok: false, why: 'đã thi' };
        if (st.closed) return { ok: false, why: '🔒 hết hạn đăng ký, đã chốt' };
        const caps = unitsOf(side).map(function (c) { return capOf(side, date, c); });
        if (caps.every(function (c) { return !c; })) return { ok: false, why: 'không mở đăng ký' };
        const left = unitsOf(side).reduce(function (a, c, i) { return a + Math.max(0, caps[i] - (used[date + '|' + c] || 0)); }, 0);
        return { ok: left > 0, why: 'hết slot', left: left, due: st.due };
      }
      function openDoi(from, all) {
        if (EDIT && isDirty()) { toast('Hồ sơ ' + (EDIT.rec.name || 'đang mở') + ' có thay đổi chưa lưu. Bấm Lưu hoặc đóng hồ sơ trước khi dời.', 'error'); return; }
        const by = {}, on = {};
        dayItems(from).forEach(function (it) { (by[it.r.s.key] = by[it.r.s.key] || { r: it.r, items: [] }).items.push(it); });
        const list = Object.keys(by).map(function (k) { if (all || SEL[k]) on[k] = 1; return by[k]; })
          .sort(function (a, b) { return ((on[b.r.s.key] || 0) - (on[a.r.s.key] || 0)) || (a.r.i - b.r.i); });
        if (!list.length) { toast('Ngày này chưa có học viên nào được xếp.', 'error'); return; }
        DN = { from: from, side: S.side, list: list, on: on, plan: {} };
        const used = usedCount(S.side);
        const days = lichOf(S.side).filter(function (e) { return e.date !== from; }).map(function (e) { return { date: e.date, st: doiState(S.side, e.date, used) }; })
          .filter(function (x) { return x.st.why !== 'đã thi'; });
        const open = days.filter(function (x) { return x.st.ok; });
        $('mrDNTitle').textContent = '↪ Dời ngày thi · ' + SIDES[S.side] + ' · ' + weekday(from) + ', ' + from;
        $('mrDNTo').innerHTML = (open.length ? '' : '<option value="">Chưa có ngày nào đang mở</option>') + days.map(function (x) {
          return '<option value="' + esc(x.date) + '"' + (x.st.ok ? '' : ' disabled') + '>' + esc(weekday(x.date)) + ', ' + esc(x.date) + ' · ' +
            esc(x.st.ok ? (x.st.left === Infinity ? 'không giới hạn slot' : 'còn ' + x.st.left + ' slot') + (x.st.due ? ' · hạn ' + x.st.due.slice(0, 5) : '') : x.st.why) + '</option>';
        }).join('');
        $('mrDNTo').value = open.length ? open[0].date : '';
        $('mrDNKeep').checked = true; $('mrDNAny').checked = false; $('mrDNClose').checked = false; $('mrDNOff').checked = true;
        $('mrDNKeepL').classList.toggle('hidden', grouped(S.side));
        $('mrDNAnyL').classList.toggle('hidden', modeOf(S.side) === 'ngay');
        const now = dayState(S.side, from);
        $('mrDNWarn').innerHTML = !open.length ? '<div class="dn-warn">Chưa có ngày thi khác đang mở, còn hạn và còn slot. Thêm ngày hoặc tăng slot ở tab <b>Lịch & ca thi</b>.</div>'
          : now && !now.past && now.closed ? '<div class="dn-warn">🔒 Ngày ' + esc(from) + ' đã chốt danh sách. Nhớ báo bên tổ chức khi dời.</div>' : '';
        drawDoi();
        openModal('mrMDoi');
      }
      // Xếp ca ở ngày mới. Trả về { khóa: [ca mới theo từng môn] hoặc null nếu hết chỗ }
      function planDoi() {
        const side = DN.side, to = $('mrDNTo').value, out = {};
        if (!to) return out;
        const us = unitsOf(side), used = usedCount(side), keep = $('mrDNKeep').checked, any = $('mrDNAny').checked, day = modeOf(side) === 'ngay';
        const half = function (c) { return day ? 0 : (c === 'CH' || CAS.indexOf(c) >= 3 ? 1 : 0); };   // 0 = sáng, 1 = chiều
        const best = function (x) {
          const mine = {};                                  // ca bạn này đã có sẵn ở ngày mới (môn khác)
          x.r.rec.subs.forEach(function (y) { if (y.date === to && y.ca && y.ttThi !== CANCEL) mine[y.ca] = 1; });
          let top = null;
          const go = function (i, cas, add) {
            if (i === x.items.length) {
              const ch = x.items.filter(function (it, j) { return it.ca !== cas[j]; }).length;
              const hf = x.items.filter(function (it, j) { return half(it.ca) !== half(cas[j]); }).length;
              const idx = grouped(side) ? [0] : cas.concat(Object.keys(mine)).map(function (c) { return CAS.indexOf(c); });
              const gap = Math.max.apply(null, idx) - Math.min.apply(null, idx);
              const sc = [hf, keep ? ch : 0, gap, cas.reduce(function (a, c) { return a + (used[to + '|' + c] || 0); }, 0)];
              if (!top || cmp(sc, top.sc) < 0) top = { sc: sc, cas: cas, same: !ch };
              return;
            }
            us.forEach(function (c) {
              if (!any && half(c) !== half(x.items[i].ca)) return;
              if (!grouped(side) && (mine[c] || add[c])) return;       // mỗi ca có giờ chỉ thi 1 môn
              if ((used[to + '|' + c] || 0) + (add[c] || 0) >= capOf(side, to, c)) return;
              const n = Object.assign({}, add); n[c] = (n[c] || 0) + 1;
              go(i + 1, cas.concat(c), n);
            });
          };
          go(0, [], {});
          return top;
        };
        const take = function (x, b) { out[x.r.s.key] = b ? b.cas : null; if (b) b.cas.forEach(function (c) { used[to + '|' + c] = (used[to + '|' + c] || 0) + 1; }); };
        const pick = DN.list.filter(function (x) { return DN.on[x.r.s.key]; });
        // Lượt 1: ai giữ nguyên được ca thì xếp trước. Lượt 2: các bạn còn lại
        const rest = !keep ? pick : pick.filter(function (x) { const b = best(x); if (b && b.same) { take(x, b); return false; } return true; });
        rest.forEach(function (x) { take(x, best(x)); });
        return out;
      }
      function doiCa(date, ca) { return '<b>' + esc(shortDate(date)) + (ca === DAY_CA ? '' : ' ' + esc(isHourCa(ca) ? ca : (UNIT_NAME[ca] || ca).toLowerCase())) + '</b>'; }
      function doiPicked() { return DN.list.filter(function (x) { return DN.on[x.r.s.key]; }); }
      function drawDoi() {
        const to = $('mrDNTo').value, P = DN.plan = planDoi(), T = catCaTime();
        $('mrDNBody').innerHTML = DN.list.map(function (x) {
          const k = x.r.s.key, on = !!DN.on[k], p = P[k], full = on && to && !p;
          const line = function (d, ca, m) { return '<div>' + esc(m) + ': ' + doiCa(d, ca) + (T[ca] ? ' <span class="mr-note">' + esc(T[ca]) + '</span>' : ''); };
          return '<tr data-dn="' + esc(k) + '" class="' + (on ? '' : 'off') + (full ? ' full' : '') + '"><td><input type="checkbox"' + (on ? ' checked' : '') + ' aria-label="Chọn ' + esc(x.r.rec.name) + '"></td>' +
            '<td><b>' + esc(x.r.rec.name) + '</b><div class="mr-note">#' + x.r.i + ' · ' + esc(x.r.rec.phone || '') + '</div></td>' +
            '<td>' + x.items.map(function (it) { return line(DN.from, it.ca, it.mon) + '</div>'; }).join('') + '</td>' +
            '<td>' + (!on ? '<span class="mr-note">Giữ nguyên</span>' : !to ? '—' : full ? '<b style="color:#c81e1e">Hết chỗ ' + ($('mrDNAny').checked || modeOf(DN.side) === 'ngay' ? 'ở ngày này' : 'cùng buổi') + '</b>'
              : x.items.map(function (it, j) { return line(to, p[j], it.mon) + (p[j] !== it.ca ? ' <span class="mr-note">(đổi ' + (isHourCa(p[j]) ? 'ca' : 'buổi') + ')</span>' : '') + '</div>'; }).join('')) + '</td></tr>';
        }).join('');
        const sel = doiPicked(), n = sel.length, whole = n === DN.list.length;
        const bad = to ? sel.filter(function (x) { return !P[x.r.s.key]; }).length : 0;
        const off = sel.filter(function (x) { return offRowOf(x.r.s.key, DN.from); }).length;
        $('mrDNAll').checked = whole; $('mrDNAll').indeterminate = n > 0 && !whole;
        $('mrDNSum').innerHTML = 'Đã chọn <b>' + n + '</b>/' + DN.list.length + ' bạn' + (whole ? ' (cả ngày)' : '') + (bad ? ' · <b style="color:#c81e1e">' + bad + ' bạn hết chỗ</b>, hãy đổi ngày khác hoặc bỏ tích' : '');
        $('mrDNOffL').classList.toggle('hidden', !off);
        $('mrDNOffT').textContent = 'Rút ' + off + ' bạn khỏi Danh sách chính thức ngày ' + DN.from + ' (xóa dòng và phòng thi cũ)';
        $('mrDNCloseL').classList.toggle('hidden', !whole);
        $('mrDNFit').classList.toggle('hidden', !bad);
        $('mrDNApply').textContent = '↪ Dời ' + n + ' bạn'; $('mrDNApply').disabled = !n || !to || bad > 0;
      }
      ['mrDNTo', 'mrDNKeep', 'mrDNAny'].forEach(function (id) { $(id).addEventListener('change', drawDoi); });
      $('mrDNAll').addEventListener('change', function () { const on = this.checked; DN.on = {}; if (on) DN.list.forEach(function (x) { DN.on[x.r.s.key] = 1; }); drawDoi(); });
      $('mrDNBody').addEventListener('click', function (e) {
        const tr = e.target.closest('tr[data-dn]'); if (!tr) return;
        const k = tr.dataset.dn; if (DN.on[k]) delete DN.on[k]; else DN.on[k] = 1;
        drawDoi();
      });
      $('mrDNFit').addEventListener('click', function () { doiPicked().forEach(function (x) { if (!DN.plan[x.r.s.key]) delete DN.on[x.r.s.key]; }); drawDoi(); });
      $('mrDNApply').addEventListener('click', async function () {
        const M = DN, to = $('mrDNTo').value, sel = doiPicked(), P = M.plan, whole = sel.length === M.list.length;
        const close = whole && $('mrDNClose').checked && WCB_LAYOUT.quanTri();      // đóng ngày thi: chỉ chế độ quản trị
        const ids = $('mrDNOff').checked ? sel.map(function (x) { return offRowOf(x.r.s.key, M.from); }).filter(Boolean).map(function (o) { return o.id; }) : [];
        if (!await HOI.hoi('Dời ' + (whole ? 'cả ngày, ' : '') + sel.length + ' bạn sang ' + weekday(to) + ', ' + to + '?\n• Ngày cũ: ' + M.from +
          (ids.length ? '\n• Rút ' + ids.length + ' bạn khỏi Danh sách chính thức ngày cũ' : '') + (close ? '\n• Đóng ngày ' + M.from : ''))) return;
        const btn = this; busy(btn, true, 'Đang dời...');
        let step = '';
        try {
          await saveRecs(sel.map(function (x) {
            const rec = clone(x.r.rec), cas = P[x.r.s.key];
            const nt = x.items.map(function (it, j) {
              const y = rec.subs[it.j]; y.ttThi = MOVE; y.date = to; y.ca = cas[j];
              return it.mon + (it.ca !== cas[j] ? ' ' + it.ca + '→' + cas[j] : '');
            });
            const mv = String(rec.movedFrom || '').split(',').map(function (t) { return t.trim(); }).filter(function (t) { return t && t !== to && t !== M.from; });
            rec.movedFrom = mv.concat(M.from).join(', ');
            rec.note = (rec.note ? rec.note + '\n' : '') + '[' + today() + '] Dời ' + M.from + ' → ' + to + ': ' + nt.join(', ');
            return rec;
          }));
          if (ids.length) {
            step = 'Đã dời xong, nhưng chưa rút được khỏi Danh sách chính thức: ';
            const o = await WCB.call('mregRemoveOfficial', { id: S.fileId, ids: ids });
            D.official = o.official; ids.forEach(function (id) { delete OFFSEL[id]; delete ROOM_EDIT[id]; delete WORK_EDIT[id]; });
          }
          if (close) {
            step = 'Đã dời xong, nhưng chưa đóng được ngày cũ: ';
            const entries = lichOf(M.side).map(function (e) {
              return e.date !== M.from ? { date: e.date, caps: e.caps.slice(), note: e.note || '' }
                : { date: e.date, caps: ['0', '0', '0', '0', '0', '0'], note: (e.note ? e.note + ' | ' : '') + '[' + today() + '] Dời cả ngày sang ' + to + ' (đã đóng)' };
            });
            D.lich = (await WCB.call('mregSaveLich', { id: S.fileId, side: M.side, entries: entries })).lich;
          }
          toast('Đã dời ' + sel.length + ' bạn sang ngày ' + to + '.', 'success');
        } catch (err) { toast(step + err.message, 'error'); if (!step) { busy(btn, false); return; } }
        busy(btn, false);
        closeModals(); SEL = {};
        renderAll();
        if (whole) $('mrFD').value = to;      // dời cả ngày thì mở luôn ngày mới để xem
        renderStudents(); renderOver();
      });

      /* ================= TRẢ SLOT THI ================= */
      let RET = null;   // { date, side, rows:[{ca,cap,used,free,ret}], done }
      function retDeadline(date) {
        const m = String(date).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (!m) return { text: '', over: false };
        const d = new Date(+m[3], +m[2] - 1, +m[1] - RETURN_DAYS);
        const now = new Date(); now.setHours(0, 0, 0, 0);
        return { text: pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear(), over: d < now };
      }
      function openReturn(date) {
        const e = lichOf(S.side).find(function (x) { return x.date === date; });
        if (!e) return;
        const u = usage(S.side);
        RET = { date: date, side: S.side, done: false, rows: unitsOf(S.side).map(function (ca, k) {
          const raw = e.caps[k];
          const cap = (raw === '' || raw == null) ? null : (parseInt(raw, 10) || 0);
          const used = (u[date + '|' + ca] || []).length;
          return { ca: ca, cap: cap, used: used, free: cap == null ? 0 : Math.max(0, cap - used), ret: 0 };
        }) };
        const dl = retDeadline(date);
        $('mrRTitle').textContent = '↩ Trả slot thi · ' + SIDES[S.side] + ' · ' + weekday(date) + ', ' + date;
        $('mrRInfo').innerHTML = 'Nhập số slot trả lại cho từng ca. Sức chứa mới = sức chứa hiện tại − số trả lại. Chỉ trả được slot <b>còn trống</b> (chưa xếp học viên).' +
          '<br>Hạn trả: <b' + (dl.over ? ' style="color:#dc2626"' : '') + '>' + esc(dl.text) + (dl.over ? ' (đã quá hạn)' : '') + '</b> (trước ngày thi 2 tuần).' +
          (RET.rows.some(function (r) { return r.cap == null; }) ? '<br>⚠️ Ca chưa đặt sức chứa (không giới hạn) thì không trả được — đặt sức chứa ở tab 🗓 Ngày thi trước.' : '');
        $('mrRImg').classList.add('hidden');
        $('mrRSave').classList.remove('hidden');
        $('mrRFill').classList.remove('hidden');
        drawReturn();
        openModal('mrMRet');
      }
      function drawReturn() {
        const T = catCaTime();
        $('mrRBody').innerHTML = RET.rows.map(function (r, i) {
          const after = r.cap == null ? '∞' : (r.cap - r.ret);
          return '<tr><td><b>' + (isHourCa(r.ca) ? r.ca : esc(UNIT_NAME[r.ca])) + '</b></td><td>' + esc(T[r.ca] || '') + '</td><td>' + (r.cap == null ? '∞' : r.cap) + '</td><td>' + r.used + '</td><td>' + (r.cap == null ? '—' : r.free) + '</td>' +
            '<td><input class="input" data-ri="' + i + '" value="' + (r.ret || '') + '" placeholder="0"' + (r.cap == null || RET.done ? ' disabled' : '') + '></td>' +
            '<td><b' + (r.ret > r.free ? ' style="color:#dc2626"' : '') + '>' + after + '</b></td></tr>';
        }).join('');
        const tot = RET.rows.reduce(function (a, r) { return a + r.ret; }, 0);
        const all = RET.rows.every(function (r) { return r.cap != null && r.cap - r.ret === 0; });
        $('mrRSum').innerHTML = 'Tổng trả: <b>' + tot + '</b> slot' + (all && tot ? ' · <b style="color:#dc2626">Trả hết slot = HỦY NGÀY THI này</b>' : '') +
          (RET.done ? ' · ✅ Đã duyệt' : '');
      }
      $('mrRBody').addEventListener('input', function (e) {
        const i = e.target.dataset.ri; if (i == null) return;
        RET.rows[+i].ret = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0;
        const pos = e.target.selectionStart;
        drawReturn();
        const el = ROOT.querySelector('#mrRBody [data-ri="' + i + '"]'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) { /* bỏ qua */ } }
      });
      $('mrRFill').addEventListener('click', function () { RET.rows.forEach(function (r) { r.ret = r.free; }); drawReturn(); });
      $('mrRSave').addEventListener('click', async function () {
        const bad = RET.rows.filter(function (r) { return r.ret > r.free; });
        if (bad.length) { toast('Ca ' + bad.map(function (r) { return r.ca; }).join(', ') + ' trả nhiều hơn số còn trống.', 'error'); return; }
        const tot = RET.rows.reduce(function (a, r) { return a + r.ret; }, 0);
        if (!tot) { toast('Chưa nhập số slot trả lại.', 'error'); return; }
        const all = RET.rows.every(function (r) { return r.cap != null && r.cap - r.ret === 0; });
        const dl = retDeadline(RET.date);
        if (!await HOI.hoi((all ? 'Trả HẾT slot = HỦY ngày thi ' + RET.date + '. ' : 'Trả ' + tot + ' slot của ngày ' + RET.date + '. ') + (dl.over ? '(Đã quá hạn trả ' + dl.text + ') ' : '') + 'Duyệt?')) return;
        const btn = this; busy(btn, true, 'Đang lưu...');
        try {
          const entries = lichOf(RET.side).map(function (e) {
            const x = { date: e.date, caps: e.caps.slice(), note: e.note || '' };
            if (e.date === RET.date) {
              RET.rows.forEach(function (r, k) { if (r.cap != null) x.caps[k] = String(r.cap - r.ret); });
              const part = all ? 'Đã HỦY ngày thi (trả hết slot)' : 'Trả slot ' + RET.rows.filter(function (r) { return r.ret; }).map(function (r) { return r.ca + ' −' + r.ret; }).join(', ');
              x.note = (x.note ? x.note + ' | ' : '') + '[' + today() + '] ' + part;
            }
            return x;
          });
          const res = await WCB.call('mregSaveLich', { id: S.fileId, side: RET.side, entries: entries });
          D.lich = res.lich;
          RET.done = true; RET.all = all;
          renderAll();
          drawReturn();
          $('mrRSave').classList.add('hidden');
          $('mrRFill').classList.add('hidden');
          $('mrRImg').classList.remove('hidden');
          toast('Đã trả ' + tot + ' slot. Bấm 🖼 Sao chép ảnh để gửi.', 'success');
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });
      $('mrRImg').addEventListener('click', function () {
        const T = catCaTime();
        const rows = RET.rows.filter(function (r) { return r.ret > 0; });
        const tot = rows.reduce(function (a, r) { return a + r.ret; }, 0);
        const html = '<div class="rc"><div class="tt">↩ TRẢ SLOT THI MOS</div>' +
          '<div class="meta"><div class="bx"><div class="lb">NGÀY THI</div><div class="bg">' + esc(RET.date) + '</div><div class="sm">' + esc(weekday(RET.date)) + '</div></div>' +
          '<div class="bx"><div class="lb">KHU VỰC THI</div><div class="bg">' + esc(SIDES[RET.side]) + '</div><div class="sm">&nbsp;</div></div></div>' +
          '<table><thead><tr><th>' + ({ ca: 'CA THI', buoi: 'BUỔI THI', ngay: 'NGÀY THI' }[modeOf(RET.side)]) + '</th><th>BUỔI</th><th style="text-align:right">SLOT TRẢ LẠI</th></tr></thead><tbody>' +
          rows.map(function (r) {
            const k = CAS.indexOf(r.ca);
            const a = isHourCa(r.ca) ? '<b>Ca ' + r.ca.slice(1) + '</b>' + (T[r.ca] ? ' · ' + esc(T[r.ca]) : '') : '<b>' + esc(r.ca === DAY_CA ? RET.date : UNIT_NAME[r.ca]) + '</b>';
            const b = isHourCa(r.ca) ? (k < 3 ? 'Sáng' : 'Chiều') : (r.ca === 'SA' ? 'Sáng' : r.ca === 'CH' ? 'Chiều' : 'Cả ngày');
            return '<tr><td>' + a + '</td><td>' + b + '</td><td class="n">' + r.ret + '</td></tr>';
          }).join('') +
          '<tr class="tot"><td colspan="2">Tổng</td><td class="n">' + tot + '</td></tr></tbody></table>' +
          (RET.all ? '<div class="cx">Trả toàn bộ slot · Hủy ngày thi ' + esc(RET.date) + '</div>' : '') +
          '<div class="msg">Đây là số slot chưa đăng ký.</div></div>';
        copyImage(html, this, 'Đã sao chép ảnh trả slot. Dán (Ctrl + V) để gửi.');
      });
      $('mrPOver').addEventListener('click', function (e) {
        const c = e.target.closest('[data-slot]'); if (c) openSlot(c.dataset.slot);
      });
      function openSlot(k) {
        const list = usage(S.side)[k] || [];
        const T = catCaTime();
        const ca = k.split('|')[1];
        $('mrSlotTitle').textContent = '📋 ' + SIDES[S.side] + ' · ' + k.split('|')[0] + (ca !== DAY_CA ? ' · ' + unitLong(ca) : '') + ' · ' + list.length + (isHourCa(ca) ? ' người' : ' môn');
        $('mrSlotBody').innerHTML = list.map(function (x, i) {
          const fs = feeStatus(x.rec);
          return '<tr style="cursor:pointer" data-open="' + esc(x.s.key) + '"><td>' + (i + 1) + '</td><td><b>' + esc(x.rec.name) + '</b></td><td>' + esc(x.sub.mon) + '·' + esc(x.sub.tt) + '</td><td>' + esc(x.rec.lang) + '</td><td class="mono">' + esc(x.rec.phone) + '</td><td><span class="fee-b ' + feeClass(fs) + '">' + esc(fs) + '</span></td></tr>';
        }).join('') || '<tr><td colspan="6" class="mr-note">Chưa có ai trong ca này.</td></tr>';
        openModal('mrMSlot');
      }
      $('mrSlotBody').addEventListener('click', function (e) {
        const tr = e.target.closest('[data-open]'); if (!tr) return;
        closeModals(); openDetail(tr.dataset.open);
      });

      /* ================= NGÀY THI & SỨC CHỨA ================= */
      let LICH_EDIT = null, LICH_WHO = '', LICH_ORIG = '', lichOpen = false;
      function lichDirty() { return !!LICH_EDIT && LICH_WHO === S.fileId + '|' + S.side && JSON.stringify(LICH_EDIT) !== LICH_ORIG; }
      function syncLich() {
        const d = lichDirty();
        $('mrLichDirty').classList.toggle('hidden', !d); $('mrLichUndo').classList.toggle('hidden', !d);
        const op = lichOpen || d || !lichOf(S.side).length;      // chưa có ngày nào thì mở sẵn
        $('mrLichIn').classList.toggle('hidden', !op); $('mrLichTg').textContent = op ? 'Thu gọn ▲' : 'Mở ▼';
      }
      $('mrLichFold').addEventListener('click', function () { lichOpen = $('mrLichIn').classList.contains('hidden'); syncLich(); });
      $('mrLichUndo').addEventListener('click', function () { LICH_EDIT = null; renderLich(); });
      function renderLich() {
        if (lichDirty()) { drawLich(); return; }                 // đang sửa dở thì giữ nguyên
        LICH_EDIT = lichOf(S.side).map(function (e) { return { date: e.date, caps: e.caps.slice(), note: e.note || '' }; });
        LICH_WHO = S.fileId + '|' + S.side; LICH_ORIG = JSON.stringify(LICH_EDIT);
        $('mrLichNote').innerHTML = (D.lich && D.lich[S.side])
          ? 'Đang dùng lịch đã lưu trong thẻ <b>thk lịch</b>.'
          : '⚠️ Chưa có lịch thi cho khu vực này. Bấm <b>＋ Thêm ngày</b>, nhập sức chứa từng ca rồi <b>Lưu lịch</b>.';
        $('mrLichSeed').classList.toggle('hidden', !((D.cat.dates || {})[S.side] || []).length);
        drawLich();
      }
      function drawLich() {
        const T = catCaTime();
        const US = unitsOf(S.side);
        $('mrLichHead').innerHTML = '<tr><th>Ngày</th>' + US.map(function (c) { return '<th>' + unitHead(c) + '</th>'; }).join('') + '<th>Ghi chú</th><th></th></tr>';
        $('mrLichBody').innerHTML = LICH_EDIT.map(function (e, i) {
          return '<tr data-i="' + i + '"><td><input class="input d" data-l="date" value="' + esc(e.date) + '" placeholder="dd/mm/yyyy"></td>' +
            US.map(function (c, k) { return '<td><input class="input" style="width:64px" data-l="cap" data-k="' + k + '" value="' + esc(e.caps[k]) + '" placeholder="∞"></td>'; }).join('') +
            '<td><input class="input" data-l="note" value="' + esc(e.note) + '" placeholder="vd: buổi sáng"></td>' +
            '<td><button class="btn btn-danger btn-sm" type="button" data-ldel="' + i + '">✖</button></td></tr>';
        }).join('') || '<tr><td colspan="' + (US.length + 3) + '" class="mr-note">Chưa có ngày nào.</td></tr>';
        syncLich();
      }
      $('mrLichBody').addEventListener('input', function (e) {
        const tr = e.target.closest('tr[data-i]'); if (!tr) return;
        const it = LICH_EDIT[+tr.dataset.i];
        if (e.target.dataset.l === 'cap') it.caps[+e.target.dataset.k] = e.target.value.replace(/\D/g, '');
        else it[e.target.dataset.l] = e.target.value.trim();
        syncLich();
      });
      $('mrLichBody').addEventListener('click', function (e) {
        const b = e.target.closest('[data-ldel]'); if (!b) return;
        LICH_EDIT.splice(+b.dataset.ldel, 1); drawLich();
      });
      $('mrLichAdd').addEventListener('click', function () { LICH_EDIT.push({ date: '', caps: ['', '', '', '', '', ''], note: '' }); drawLich(); });
      $('mrLichSeed').addEventListener('click', function () {
        const have = {}; LICH_EDIT.forEach(function (e) { have[e.date] = 1; });
        let n = 0;
        ((D.cat.dates && D.cat.dates[S.side]) || []).forEach(function (d) { if (!have[d]) { LICH_EDIT.push({ date: d, caps: ['', '', '', '', '', ''], note: '' }); n++; } });
        drawLich(); toast(n ? 'Đã thêm ' + n + ' ngày từ Hạng Mục. Nhớ bấm Lưu lịch.' : 'Không có ngày mới trong Hạng Mục.', 'info');
      });
      $('mrLichSave').addEventListener('click', async function () {
        const bad = LICH_EDIT.filter(function (e) { return !/^\d{2}\/\d{2}\/\d{4}$/.test(e.date); });
        if (bad.length) { toast('Ngày phải ghi dạng dd/mm/yyyy (vd 05/12/2026).', 'error'); return; }
        const seen = {};
        if (LICH_EDIT.some(function (e) { if (seen[e.date]) return true; seen[e.date] = 1; return false; })) { toast('Có ngày bị trùng.', 'error'); return; }
        const btn = this;
        busy(btn, true, 'Đang lưu...');
        try {
          const res = await WCB.call('mregSaveLich', { id: S.fileId, side: S.side, entries: LICH_EDIT });
          D.lich = res.lich; LICH_EDIT = null; lichOpen = true;
          renderAll();
          toast(res.message, 'success');
        } catch (err) { toast(err.message, 'error'); }
        busy(btn, false);
      });

      /* ================= TRANG TRA CỨU (tra-cuu.html dùng lại đúng cách vẽ ảnh phiếu) ================= */
      if (ctx.expose) {
        ctx.expose({
          // d = 1 kết quả tra cứu (giống dữ liệu mregOpen nhưng chỉ có 1 học viên)
          // Trả về: phiếu dự thi chính thức (off) của các ngày đã tới hạn, rồi tới phiếu đăng ký cho các môn còn lại
          cards: function (d) {
            D = d; applySides(); buildRows();
            const out = [], sd0 = d.side || sideIds()[0];
            const offs = (d.official || []).filter(function (o) { return offLive(o.cells[1]); }).map(function (o) { return offInfo(o, sd0); })
              .sort(function (a, b) { return (a.left < 0) - (b.left < 0) || (dkey(a.date) < dkey(b.date) ? -1 : 1); });   // ngày sắp thi trước, ngày đã thi xong sau
            // Môn đã nằm trong phiếu chính thức của đúng ngày đó thì không hiện lại ở phiếu đăng ký
            const listed = (d.offDates || []).map(function (t) { const n = toDate(t); return n ? dmy(n) : t; });   // ngày đã có danh sách chính thức
            const all = []; sideIds().forEach(function (sd) { (ROWS[sd] || []).forEach(function (r) { r.rec.subs.forEach(function (x) { all.push(x); }); }); });
            const had = offMatch(offs, all), done = function (x) { return had.indexOf(x) >= 0; };
            offs.forEach(function (x) { out.push(offRender(x)); });
            sideIds().forEach(function (sd) { (ROWS[sd] || []).forEach(function (r) {
              const left = r.rec.subs.filter(function (x) { return !done(x); });
              if (offs.length && !left.some(function (x) { return SUBJ[x.mon] && x.ttThi !== CANCEL; })) return;
              const rec = left.length === r.rec.subs.length ? r.rec : Object.assign({}, r.rec, { subs: left, full: r.rec });
              // Đã tới hạn chuyển giao diện mà môn này chưa có trong danh sách chính thức
              const late = [], warn = [];
              activeSubs(rec).forEach(function (x) { if (x.date && x.ca && offLive(x.date) && daysTo(x.date) >= 0 && late.indexOf(x.date) < 0) late.push(x.date); });
              late.forEach(function (day) { const miss = listed.indexOf(day) >= 0; warn.push({ miss: miss, text: fillTpl(miss ? OFF_MISS : OFF_WAIT, { ngay: day }) }); });
              out.push({ s: r.s, rec: rec, html: cardHtml(r.s, rec), text: msgText(r.s, rec), warn: warn, rest: offs.length > 0,
                subs: rec.subs.filter(function (x) { return SUBJ[x.mon]; }).map(function (x) {
                  return { name: SUBJ[x.mon], when: x.ttThi === CANCEL ? 'Đã hủy thi' : (x.date && x.ca ? weekday(x.date) + ', ' + x.date + (x.ca === DAY_CA ? '' : ' · ' + unitLong(x.ca)) : (x.ttThi === MOVE ? 'Đang chờ xếp lịch mới' : 'Chưa xếp lịch')), st: subState(rec.side, x) };
                }) });
            }); });
            return out;
          },
          /* Gom phiếu của MỌI kết quả (1 bạn có thể điền form 2 lần, vd đăng ký thi lại):
             - Dòng danh sách trùng nhau chỉ hiện 1 lần; cùng người, cùng ngày, cùng phòng thì gộp chung 1 phiếu.
             - Ngày sắp thi lên trước, ngày đã thi xuống sau, cuối cùng là phiếu đăng ký của các môn còn lại. */
          all: function (list) {
            const off = [], rest = [];
            list.forEach(function (d) {
              this.cards(d).forEach(function (c) {
                if (!c.off) { rest.push(c); return; }
                const x = c.off, id = function (y) { return [y.name.normalize('NFC').toLowerCase().replace(/\s+/g, ' '), y.cccd, y.date, y.area].join('|'); };
                const same = off.filter(function (o) { return id(o.off) === id(x); });
                const twin = same.find(function (o) { return o.off.rows.indexOf(x.row) >= 0; });
                if (twin) {                     // đúng dòng này đã hiện: chỉ bổ sung nhãn còn thiếu
                  x.items.forEach(function (i, n) { const t = twin.off.items.find(function (y) { return y.row === x.row && y.n === n; }); if (t && !t.label && i.label) { t.tt = i.tt; t.label = i.label; Object.assign(twin, offRender(twin.off)); } });
                  return;
                }
                x.rows = [x.row]; x.items.forEach(function (i, n) { i.row = x.row; i.n = n; });
                const to = same.find(function (o) { return o.off.room === x.room; });
                if (!to) { off.push(c); return; }
                const y = to.off;
                y.rows.push(x.row); y.items = y.items.concat(x.items).sort(function (a, b) { return a.k - b.k; });
                y.kind = y.kind === x.kind ? y.kind : [y.kind, x.kind].filter(Boolean).join(', ');
                Object.assign(to, offRender(y));
              });
            }, this);
            off.sort(function (a, b) { const p = a.off, q = b.off; return (p.left < 0) - (q.left < 0) || (dkey(p.date) < dkey(q.date) ? -1 : dkey(p.date) > dkey(q.date) ? 1 : Math.min.apply(null, p.items.map(function (i) { return i.k; })) - Math.min.apply(null, q.items.map(function (i) { return i.k; }))); });
            return off.concat(rest);
          },
          // Ngày thi sắp tới (đã chốt / chưa) + quy tắc của khu vực trong kết quả tra cứu
          news: function (d) {
            D = d; applySides();
            const sd = Object.keys(d.lich || {})[0];
            if (!(d.news && d.news.rules)) return { area: '', rules: [], days: [] };   // chưa bấm "Lưu quy tắc" ở 📢 Tin lịch thi thì trang tra cứu chưa hiện khung này
            return { area: sd ? newsPlace(sd) : '', rules: rulesList(d.news && d.news.rules),
              days: sd ? comingDays(sd).map(function (x) { return { date: weekday(x.date) + ', ' + x.date, closed: x.closed, due: x.due }; }) : [] };
          },
          toBlob: htmlToBlob
        });
        return;
      }

      /* ================= KHỞI ĐỘNG ================= */
      // Chuyển về tab này: nạp lại môn / khu vực của file đang mở (tab khác có thể đang mở file khác)
      if (ctx.onShow) ctx.onShow(function () { if (D) applySides(); });
      if (S.fileId) openFile(S.fileId); else showFiles();
    }
  });
})();