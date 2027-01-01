/*********************************************************
 *  thk | CÔNG VIỆC: 📚 ÔN THI SINH VIÊN  – bản 4.1
 *  Màn đầu : các đợt (thẻ) + 3 nút dùng chung 📚 Môn học & mã · 📖 Hướng dẫn & mẫu mail · ✋ Cấp tay
 *  Mở 1 đợt: 🧾 Chờ duyệt (1 nút = cấp mã + quyền tài liệu + gửi mail) · 👥 Học viên (chưa gửi nằm trên cùng) · 🚫 Đã loại
 *  (4.2) Nút 🔌 Kết nối script trên thanh tiêu đề, dùng chung cho mọi đợt, báo đợt nào xóa được, cần OnThi.gs 2.3
 *  (4.1) Tách script khỏi file đợt để xóa được đợt cũ (hướng dẫn mục 13), cần OnThi.gs 2.2
 *  (4.0) KHO CHUNG: môn học + mã kích hoạt nằm ở wcb_data, dùng cho mọi đợt. Thêm đợt mới chỉ cần dán link Form / Sheet câu trả lời
 *        (cần OnThi.gs 2.0, MaMos.gs 2.0, CapQuyenTaiLieu.gs 4.0)
 *  (3.4) Tích chọn cả danh sách, ✉️ Gửi lại mail đã tích (mail tự có dòng báo gửi lại)
 *  (3.3) 🧪 Thử gửi mail (4 thư thử, tự nhớ cách gửi tới được) · ✉️ Gửi lại mail cho bạn không nhận được
 *  (3.2) Bỏ chia bước, gộp Cần gửi + Đã gửi thành 1 danh sách, mở đợt là tự lấy đăng ký mới, chỉ hiện nút khi cần dùng
 *  (3.1) Môn học, hướng dẫn, mẫu mail nằm ngoài file. Lưu mẫu cho tất cả đợt 1 lần
 *  (3.0) Gửi mail tự lấy theo mẫu, không phải bấm điền trước; sửa được từng mail trước khi gửi
 *        Loại học viên = thu hồi quyền mọi môn. Hướng dẫn chung lưu cùng mẫu (không cần đổi Apps Script)
 *  Bấm 1 học viên -> cửa sổ: thông tin, các môn (mã, tài liệu, nhóm Zalo), nội dung tin nhắn
 *  để 📋 sao chép gửi Zalo / ✉️ gửi mail / ✔ đánh dấu đã gửi.
 *  (2.1) 📚 Môn học: xem môn Có phí / Miễn phí, thêm / sửa môn, thêm mã kích hoạt (sheet Dữ liệu)
 *        ✋ Cấp tay: cấp môn cho người không đăng ký qua Form · ✏️ Sửa thông tin học viên
 *        📖 Hướng dẫn chi tiết (đi kèm từng bản web, sửa web là sửa luôn hướng dẫn)
 *  (2.9) Mail nhiều môn chỉ có 1 hướng dẫn chung; 📋 Sao chép chỉ lấy mã, tài liệu, nhóm Zalo, hướng dẫn (không lời chào, kết thư)
 *  (2.8) Câu hỏi và thông báo hiện ở giữa màn hình (js/hop-thoai.js); cấp mã: ấn nút thêm lần nữa
 *  (2.7) Bỏ nút chọn ảnh và ô link bill: chỉ điền số tiền. Link bill học viên gửi qua Form vẫn giữ nguyên
 *  (2.6) 🧾 Xem bill ngay trong web, điền số tiền đã chuyển (gõ 120 = 120.000đ)
 *  (2.5) Cần CapQuyenTaiLieu.gs 3.3: ↩ đưa học viên / môn đã loại trở lại Duyệt
 *  (2.4) Cần CapQuyenTaiLieu.gs 3.2: 🧾 điền bill (link / ảnh / ghi chú); môn miễn phí màu vàng; đánh dấu bạn có phí chưa có bill
 *  (2.3) Cần CapQuyenTaiLieu.gs 3.1: cấp quyền tài liệu im lặng (Google không gửi mail cho học viên)
 *  (2.2) Lưu môn cần OnThi.gs 1.3 (gửi ID tài liệu bằng tên docId, không trùng với id của đợt)
 *  (2.2) ✋ Cấp tay và 📚 Môn học nằm ngang tiêu đề, dùng được ngay khi CHƯA mở đợt (chọn đợt trong ô Đợt)
 *  Cấp quyền Drive + gửi mail chạy bằng GMAIL CHỦ TÀI LIỆU (script trong file Sheet).
 *********************************************************/
(function () {
  const NEED = '4.0';   // phiên bản CapQuyenTaiLieu.gs cần có
  const WEB_VER = '4.2';
  const STORE_DOT = 'thk_ot_dot';   // đợt dùng gần nhất cho Cấp tay / Môn học
  const STORE_ARC = 'thk_ot_arc';
  const STORE_MAIL = 'thk_ot_mail'; // có gửi mail ngay sau khi cấp không ('0' = không)
  // ✏️ Có thể sửa: mẫu tin nhắn mặc định (khi đợt chưa lưu mẫu)
  const DEF_TPL = {
    subj: 'Anh The Time - Tài liệu ôn thi của {TEN}',
    head: 'Chào {TEN},\nAnh The Time gửi em thông tin các môn ôn thi em đã đăng ký:',
    each: '📘 {MON}\n🔑 Mã kích hoạt: {MA}\n📂 Tài liệu: {LINK}\n📖 Hướng dẫn học: {HD}\n💬 Nhóm Zalo {NHOM}: {LINKZALO}',
    foot: 'Có gì thắc mắc em nhắn Zalo trợ giảng 0981 577 136 nhé. Chúc em ôn thi tốt!\nAnh The Time'
  };
  // Hướng dẫn chung lưu nối sau phần "Mỗi môn" của mẫu, ngăn bằng 2 dòng này (script trong Sheet chỉ nhận 4 ô mẫu)
  const TK_HD = '{HDCHUNG}', TK_HDF = '{HDMIENPHI}', TPL_MAX = 3000;
  const PH = [['{TEN}', 'Tên Zalo'], ['{GMAIL}', 'Gmail'], ['{MON}', 'Tên môn'], ['{MA}', 'Mã kích hoạt'], ['{LINK}', 'Link tài liệu'], ['{HD}', 'Hướng dẫn học'], ['{NHOM}', 'Tên nhóm Zalo'], ['{LINKZALO}', 'Link nhóm Zalo']];


  /* ================= 📖 HƯỚNG DẪN (đi kèm bản web) =================
   * ✏️ Mỗi lần web / script thay đổi, sửa luôn phần này để hướng dẫn khớp với web.
   * Mỗi mục: [mã, tiêu đề, nội dung HTML]
   */
  const GUIDE = [
    ['tong-quan', '1. Hệ thống chạy thế nào', `
      <ul><li><b>Kho chung</b> trong file <b>wcb_data</b>: thẻ <b>ôn thi môn</b> (tên môn, nhóm Zalo, tài liệu, ID cấp quyền, hướng dẫn, mã chưa dùng) và thẻ <b>mã đã dùng</b> (cột MOS, cột Ôn thi). Mã chưa dùng ở đợt này dùng tiếp cho đợt khác.</li>
        <li><b>File từng đợt</b>: câu trả lời của Google Form, cùng sheet <b>Duyệt</b> và <b>Cấp phát</b> (danh sách học viên).</li>
        <li><b>Mở 1 đợt</b>: 🧾 <b>Chờ duyệt</b> (bấm 1 nút là cấp mã, cấp quyền tài liệu, gửi mail) · 👥 <b>Học viên</b> (ai chưa gửi nằm trên cùng) · 🚫 <b>Đã loại</b>.</li></ul>
      <div class="note">🔑 Cấp quyền Drive và gửi mail phải làm bằng <b>gmail chủ tài liệu</b>. Script chạy bằng gmail đó chỉ dán ở <b>1 file Sheet</b> và phục vụ mọi đợt. Nên để ở 1 file riêng (mục 13), không để trong file đợt.</div>
      <div class="warn">⚠️ Không xóa file Sheet đang gắn script đó. Xóa là mọi đợt ngừng cấp quyền và gửi mail. Muốn xóa file đợt cũ thì xem <b>mục 13</b> trước.</div>`],
    ['chuan-bi', '2. Thêm đợt mới từ Form bất kỳ', `
      <ol><li>Trong Google Form: thẻ <b>Câu trả lời → Liên kết với Trang tính</b> để có file Sheet câu trả lời.</li>
        <li>Mở file Sheet đó → <b>Chia sẻ</b> cho gmail chủ tài liệu, quyền <b>Người chỉnh sửa</b> (gmail đó tạo file thì bỏ qua).</li>
        <li>Trên web: <b>＋ Thêm đợt</b> → dán link Sheet (hoặc link sửa Form) → <b>🔍 Đọc Form</b>.</li>
        <li>Kiểm tra các cột web tự nhận, xem môn nào trên Form chưa có trong kho → <b>✔ Tạo đợt</b>.</li></ol>
      <p>Web tự tạo sheet Duyệt, Cấp phát. Mục nào Form không hỏi thì web thêm cột ở cuối sheet câu trả lời, có chữ <b>(thk)</b>.</p>
      <div class="note">Mục 3 đến 6 bên dưới chỉ dùng khi kết nối script lần đầu, hoặc khi đổi sang script khác.</div>`],
    ['script', '3. Dán script vào file Sheet', `
      <ol><li>Mở file Sheet (bằng gmail chủ tài liệu) → <b>Tiện ích mở rộng → Apps Script</b>.</li>
        <li>Xóa hết code cũ trong file <code>Mã.gs</code> → dán code <b>CapQuyenTaiLieu.gs bản ${NEED}</b> → bấm 💾 <b>Lưu</b>.</li>
        <li>Cột trái, cạnh chữ <b>Dịch vụ</b> bấm dấu <b>＋</b> → chọn <b>Drive API</b> → <b>Thêm</b> (để cấp quyền tài liệu <b>im lặng</b>, Google không gửi mail cho học viên).</li>
        <li>Chọn hàm <code>choPhepGmail</code> ở thanh trên → bấm <b>▶ Chạy</b> → <b>Xem lại quyền</b> → chọn gmail chủ tài liệu → <b>Nâng cao → Đi tới … (không an toàn)</b> → <b>Cho phép</b> (để script gửi mail bằng chính Gmail này).</li>
        <li>Quay lại tab Sheet, tải lại trang (F5) → thấy menu <b>Anh The Time</b> là xong.</li></ol>
      <div class="note">Script cần quyền: Google Sheet, Drive (chia sẻ tài liệu), Gmail (gửi mail), Google Form (thêm môn vào Form), gọi web bên ngoài.</div>`],
    ['ket-noi', '4. Lấy mã kết nối', `
      <ol><li>Trong file Sheet: menu <b>Anh The Time → 6. Kết nối web thk</b>.</li>
        <li>Nếu đã có mã: bấm <b>YES</b> để xem lại mã cũ (bấm <b>NO</b> chỉ khi muốn tạo mã mới vì lộ mã).</li>
        <li>Bôi đen dãy ký tự sau chữ <b>MÃ KẾT NỐI</b> → <b>Ctrl + C</b>.</li></ol>
      <div class="warn">⚠️ Không gửi mã kết nối cho người khác. Tạo mã mới thì phải vào web <b>🔌 Kết nối script</b> dán mã mới.</div>`],
    ['trien-khai', '5. Lấy link Ứng dụng web (/exec)', `
      <ol><li>Trong Apps Script: <b>Triển khai → Tác vụ triển khai mới</b>.</li>
        <li>Bấm ⚙️ cạnh "Chọn loại" → <b>Ứng dụng web</b>.</li>
        <li>Mô tả: tùy ý (vd "thk"). <b>Thực thi với tư cách: Tôi</b> (gmail chủ tài liệu). <b>Người có quyền truy cập: Bất kỳ ai</b>.</li>
        <li>Bấm <b>Triển khai</b> → nếu hỏi quyền thì <b>Cho phép</b>.</li>
        <li>Chép <b>URL ứng dụng web</b> (dạng <code>https://script.google.com/macros/s/…/exec</code>).</li></ol>
      <div class="warn">⚠️ Không dùng link kết thúc bằng <code>/dev</code>. Chỉ làm "Tác vụ triển khai mới" <b>1 lần</b> cho mỗi file; lần sau cập nhật thì xem mục 7.</div>`],
    ['them-dot', '6. Kết nối script với web', `
      <ol><li>Vào <b>📚 Ôn thi sinh viên</b> → bấm <b>🔌 Kết nối script</b> trên thanh tiêu đề.</li>
        <li><b>Link Ứng dụng web</b>: link <code>/exec</code> ở mục 5. <b>Mã kết nối</b>: mã ở mục 4.</li>
        <li>Bấm <b>✔ Lưu &amp; kiểm tra</b>. Mọi đợt dùng chung kết nối này, chỉ làm 1 lần.</li></ol>
      <p>Trong cửa sổ đó, web ghi rõ <b>gmail đang gửi mail</b> và <b>script nằm ở file nào</b>, để biết file đợt nào xóa được. Nút ⚙️ trên thẻ đợt chỉ để sửa tên và link Sheet của đợt.</p>`],
    ['cap-nhat', '7. Khi web báo cần cập nhật script', `
      <p>Khi web hiện dòng đỏ "Script trong file Sheet đang là bản …":</p>
      <ol><li>Mở Apps Script của file Sheet → dán code mới → 💾 Lưu.</li>
        <li><b>Triển khai → Quản lý tác vụ triển khai</b> → chọn bản đang dùng → bấm ✏️ <b>Chỉnh sửa</b>.</li>
        <li>Ô <b>Phiên bản</b> → chọn <b>Phiên bản mới</b> → <b>Triển khai</b>.</li></ol>
      <div class="note">✅ Làm theo cách này thì <b>link /exec và mã kết nối giữ nguyên</b>, không phải sửa gì trên web. Nếu script mới cần thêm quyền, Google sẽ hỏi → bấm Cho phép.</div>`],
    ['quy-trinh', '8. Làm hằng ngày', `
      <ol><li><b>Mở</b> đợt: web tự lấy đăng ký mới vào <b>🧾 Chờ duyệt</b> (đang mở thì bấm <b>↻ Tải lại</b>). Học viên <b>viền đỏ</b> = có môn tính phí mà chưa có bill: gõ <b>số tiền</b> (120 = 120.000đ) rồi Enter. Bạn nào đã gửi bill thì bấm <b>🧾 Xem bill</b> để xem ngay trong web. Môn <b>nền vàng</b> = miễn phí, không cần bill. Tích ô để <b>Loại bỏ</b> môn không cấp; ✏️ <b>Sửa</b> nếu học viên ghi sai tên / gmail / SĐT.</li>
        <li>Bấm <b>✅ Duyệt</b>, rồi ấn thêm lần nữa. Web cấp mã, cấp quyền tài liệu và gửi mail theo mẫu. Muốn sửa mail trước khi gửi: bỏ tích ô <b>Gửi mail luôn</b>.</li>
        <li><b>👥 Học viên</b>: các bạn chưa gửi, hoặc bị lỗi chia sẻ tài liệu, nằm trên cùng. Bấm <b>✉️ Gửi mail</b> trên dòng để gửi luôn theo mẫu; bấm vào học viên để sửa nội dung trước khi gửi. Gửi Zalo: <b>📋 Sao chép gửi Zalo</b> → dán vào Zalo → <b>✔ Đánh dấu đã gửi</b>.</li>
        <li>Lọc nhanh bằng các nút <b>Chưa gửi</b>, <b>Đã gửi mail</b>, <b>Đã gửi Zalo</b>, <b>Có phí</b>, <b>Miễn phí</b>. Bạn nào không nhận được mail: tích chọn (ô tích đầu bảng = chọn hết) → <b>✉️ Gửi lại mail đã tích</b>. Mail tự có thêm dòng báo gửi lại để tránh bỏ sót. Làm trong Google Sheet cũng được: tích cột <b>Gửi lại mail</b> ở sheet Cấp phát → menu <b>Anh The Time → 4c</b>.</li>
        <li>Loại học viên đã cấp: tích chọn hoặc mở học viên → <b>🚫 Loại &amp; thu hồi quyền</b>. Học viên chuyển sang danh sách <b>🚫 Đã loại</b>.</li>
        <li>Lỡ loại nhầm khi duyệt: vào <b>🚫 Đã loại</b> → <b>↩ Đưa lại Duyệt</b>. Môn đã thu hồi thì không đưa lại được vì đã dùng mã; muốn cấp lại thì dùng ✋ Cấp tay.</li></ol>`],
    ['mau-mail', '9. Hướng dẫn chung & mẫu mail', `
      <ul><li>Bấm <b>📖 Hướng dẫn &amp; mẫu mail</b> ở màn đầu (chọn đợt ở ô <b>Đợt</b>), hoặc <b>📖 Mẫu mail</b> trong đợt. Viết 1 hướng dẫn vào học dùng cho mọi môn; chữ <code>{MON}</code> tự đổi thành tên các môn học viên được cấp.</li>
        <li><b>💾 Lưu cho tất cả đợt</b>: ghi cùng một mẫu vào mọi đợt đang dùng, khỏi làm lại từng đợt.</li>
        <li>Môn miễn phí vào học khác một chút thì điền thêm ô <b>Riêng cho môn miễn phí</b>. Để trống = dùng chung.</li>
        <li>Để trống ô hướng dẫn chung thì web lấy <b>hướng dẫn riêng của từng môn</b> như trước.</li>
        <li>Mail = Mở đầu + mỗi môn 1 khối + hướng dẫn + Kết thư. Chữ sao chép gửi Zalo không có Mở đầu và Kết thư.</li>
        <li>Sửa mẫu xong, các mail <b>đã soạn riêng</b> không tự đổi. Tích chọn các bạn đó → <b>✨ Soạn lại theo mẫu</b>.</li></ul>`],
    ['mon-hoc', '10. Môn học & mã (kho chung)', `
      <p>Bấm <b>📚 Môn học &amp; mã</b>. Web chia môn thành <b>💰 Có phí</b> và <b>🎁 Miễn phí</b>, xem số mã còn lại của từng môn.</p>
      <ol><li><b>➕ Thêm môn</b> / bấm vào 1 môn để sửa: tên đăng ký, tên hiển thị, học phí (0 = miễn phí), nhóm Zalo, link tài liệu, file Drive cấp quyền, hướng dẫn học, <b>thêm mã kích hoạt</b> (dán mỗi dòng 1 mã). Sửa 1 lần là mọi đợt dùng theo.</li>
        <li>Muốn đưa môn lên Google Form: chọn đợt ở ô <b>Google Form của đợt</b> trước khi lưu.</li>
        <li>Mã cấp xong tự chuyển sang thẻ <b>mã đã dùng</b>. Xem lại ở mục <b>🔑 Mã kích hoạt → Mã đã dùng → Ôn thi</b>.</li></ol>
      <div class="warn">⚠️ Trong thẻ <b>ôn thi môn</b>: không xóa / đổi thứ tự cột (STT môn = số cột, danh sách học viên dựa vào STT).</div>`],
    ['cap-tay', '11. Cấp tay & sửa học viên', `
      <ul><li><b>✋ Cấp tay</b> (ở màn đầu hoặc trong đợt): cho người <b>không đăng ký qua Form</b>. Chọn <b>Đợt</b> → nhập họ tên, gmail, SĐT → chọn môn (chia Có phí / Miễn phí) → <b>✅ Cấp tay</b>. Học viên nằm trên cùng mục 👥 Học viên với nhãn ✋ cấp tay.</li>
        <li>Web không cấp trùng: gmail / SĐT đã được cấp môn đó thì tự bỏ qua.</li>
        <li><b>✏️ Sửa thông tin</b>: ở mục Chờ duyệt (nút ✏️ Sửa) hoặc trong cửa sổ học viên. Sửa cùng lúc sheet Data, Duyệt, Cấp phát. <b>Đổi gmail</b> thì web gỡ quyền tài liệu của gmail cũ và chia sẻ cho gmail mới.</li></ul>`],
    ['loi', '12. Lỗi thường gặp', `
      <table><tr><th>Web báo</th><th>Cách sửa</th></tr>
        <tr><td>Sai mã kết nối</td><td>Xem lại mã (mục 4) → 🔌 Kết nối script, dán lại.</td></tr>
        <tr><td>Lệnh không hợp lệ: …</td><td>Script trong file Sheet là bản cũ → mục 7.</td></tr>
        <tr><td>Không kết nối được / trả về trang HTML</td><td>Link phải là <code>/exec</code>; quyền truy cập phải là <b>Bất kỳ ai</b> (mục 5).</td></tr>
        <tr><td>Không có quyền UrlFetchApp…</td><td>Trong Apps Script <b>wcb-api</b> chạy hàm <code>ontCapQuyen</code> một lần, rồi triển khai Phiên bản mới.</td></tr>
        <tr><td>"Đã xảy ra lỗi không xác định" khi cấp quyền</td><td>Mở cửa sổ ẩn danh, chỉ đăng nhập đúng 1 tài khoản rồi làm lại.</td></tr>
        <tr><td>Chia sẻ tài liệu: Lỗi</td><td>Gmail chủ tài liệu phải là chủ / người chỉnh sửa file; gmail học viên phải là tài khoản Google. Sửa xong bấm 🔁 Chia sẻ lại.</td></tr>
        <tr><td>Lỗi: chưa bật Drive API</td><td>Làm bước <b>Dịch vụ ＋ → Drive API</b> ở mục 3, triển khai Phiên bản mới, rồi bấm 🔁 Chia sẻ lại.</td></tr>
        <tr><td>Web ghi Đã gửi mail nhưng học viên không nhận được</td><td>Bấm <b>🧪 Thử gửi mail</b> ở đầu đợt, gửi 4 thư thử tới 1 gmail khác của bạn, rồi bấm số thư nhận được. Xong thì lọc <b>✉️ Đã gửi mail</b> → <b>✉️ Gửi lại</b>.</td></tr>
        <tr><td>Script chưa được phép dùng Gmail</td><td>Trong Apps Script của file Sheet, chạy hàm <code>choPhepGmail</code> một lần → Cho phép.</td></tr>
        <tr><td>Hết mã</td><td>📚 Môn học &amp; mã → bấm môn → dán mã mới.</td></tr>
        <tr><td>Chưa sửa được Google Form</td><td>File chưa gắn Form, hoặc script chưa có quyền Form: chạy lại 1 hàm trong Apps Script để cho phép.</td></tr></table>
      <div class="note">ℹ️ Google đôi khi đổi tên nút / vị trí menu. Nếu không thấy đúng chữ trong hướng dẫn, tìm nút có ý nghĩa tương tự.</div>`],
    ['xoa-dot', '13. Tách script, xóa đợt cũ', `
      <p><b>A. Tách script ra file riêng (làm 1 lần)</b></p>
      <ol><li>Đăng nhập <b>gmail chủ tài liệu</b> → tạo 1 Google Sheet trống, đặt tên <b>thk script</b>.</li>
        <li>Làm mục <b>3</b> (dán script), mục <b>4</b> (lấy mã kết nối), mục <b>5</b> (lấy link /exec) ở file này.</li>
        <li>Trên web: bấm <b>🔌 Kết nối script</b> trên thanh tiêu đề → thay <b>Link Ứng dụng web</b> và <b>Mã kết nối</b> bằng link, mã của file <b>thk script</b> → <b>✔ Lưu &amp; kiểm tra</b>. Mọi đợt tự đổi theo, mẫu mail tự chép sang. Phải thấy dòng <b>✅ Script nằm ở file riêng</b>.</li>
        <li>Mở đợt → <b>🧪 Thử gửi mail</b> để chắc script mới chạy được.</li></ol>
      <p><b>B. Xóa đợt đã xong</b></p>
      <ol><li>Đóng Google Form của đợt đó. Muốn giữ danh sách học viên thì tải về trước: <b>Tệp → Tải xuống → Microsoft Excel</b>.</li>
        <li>Trên web: 🗄 <b>Cất gọn</b> → mở ngăn Đã cất gọn → 🗑 <b>Bỏ khỏi thk</b>.</li>
        <li>Xóa file Sheet của đợt trong Google Drive.</li></ol>
      <div class="warn">⚠️ Không xóa file <b>thk script</b>. Xóa đợt rồi thì web không còn danh sách để <b>thu hồi quyền tài liệu</b> của đợt đó, cần thu hồi ai thì làm trước khi xóa. Môn và mã trong wcb_data không bị ảnh hưởng.</div>`]
  ];

  WCB_VIEW({
    id: 'onthi',
    title: 'Ôn thi sinh viên',
    sub: 'Đợt ôn thi đã kết nối',
    actions:
      '<span class="ot-actg" id="otActList"><button class="btn btn-ghost btn-sm" type="button" data-ot-guide>🛠 Hướng dẫn cài đặt</button><button class="btn btn-ghost btn-sm" type="button" data-ot-script title="Link /exec và mã kết nối, dùng chung cho mọi đợt">🔌 Kết nối script</button><button class="btn btn-primary btn-sm" id="otAddBtn" type="button">＋ Thêm đợt</button></span>' +
      '<span class="ot-actg hidden" id="otActWork">' +
        '<button class="btn btn-ghost btn-sm" type="button" data-ot-guide>🛠 Hướng dẫn cài đặt</button>' +
        '<a class="btn btn-ghost btn-sm" id="otSheet" target="_blank" rel="noopener" title="Mở file Google Sheet của đợt">🔗 Google Sheet</a>' +
        '<button class="btn btn-ghost btn-sm" id="otConnBtn" type="button" title="Sửa tên, link Sheet của đợt">⚙️ Sửa đợt</button>' +
        '<button class="btn btn-ghost btn-sm" id="otReload" type="button" title="Lấy đăng ký mới và tải lại">↻ Tải lại</button>' +
      '</span>' +
      '<button class="btn back-btn hidden" id="otBack" type="button" title="Về màn trước">← Quay lại</button>',

    css: `
.ot-actg { display: inline-flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ot-actg.hidden { display: none; }
#otMGuide { z-index: 55; }   /* hướng dẫn luôn nằm trên cửa sổ đang mở */
.ot-tabs .sp { flex: 1; }
.ot-tabs button.act { align-self: center; border: 1px solid #e8cf8e; background: #fff; color: var(--text); border-radius: 999px; font-size: 14px; padding: 6px 14px; margin-bottom: 6px; }
.ot-tabs button.act em { font-style: normal; color: #b4232f; }
.ot-tabs button.act:hover { background: #fff4d6; }
.ot-auto { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
.ot-auto input { width: 18px; height: 18px; accent-color: #d99a0b; }
/* Chip lọc Có phí / Miễn phí */
.ot-fl { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.ot-fl button { border: 1px solid var(--k-edge); background: #fff; color: var(--text); border-radius: 999px; padding: 5px 13px; font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; }
.ot-fl button:hover { border-color: #e0a21a; }
.ot-fl button.on { background: #d92d20; border-color: #d92d20; color: #fff; }
.ot-fl button.on.all { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
.ot-mg { display: flex; gap: 6px; align-items: baseline; }
.ot-mg + .ot-mg { margin-top: 5px; }
.ot-mg > small { flex: none; width: 70px; font-size: 12px; color: var(--text-faint); }
.ot-send1 { border: 1px solid #e0a21a; background: #ffd75e; color: #3f2c00; border-radius: 999px; font: inherit; font-size: 12.5px; font-weight: 700; padding: 4px 12px; cursor: pointer; white-space: nowrap; }
.ot-send1:hover { background: #f5c12f; }
.ot-kick { border: 1px solid #d92d20 !important; color: #b42318 !important; }
.ot-low { border: 1px solid #f0b9bf; background: #fdecee; color: #8f1d27; border-radius: 12px; padding: 9px 13px; font-size: 14px; margin-bottom: 12px; }
.ot-low button { border: 0; background: none; font: inherit; font-weight: 700; color: #8f1d27; text-decoration: underline; cursor: pointer; }
.ot-box { border: 1px solid #f0dca6; background: #fffaf0; border-radius: 14px; padding: 4px 14px 14px; margin-bottom: 6px; }
.ot-secname { font-size: 16px; font-weight: 700; margin: 16px 0 2px; }
/* Màn 1: thẻ đợt */
.ot-files { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 14px; }
.ot-fc { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.ot-fc .hd { display: flex; gap: 12px; align-items: flex-start; }
.ot-fc .ic { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; font-size: 22px; background: linear-gradient(135deg, #fff6dc, #ffe39a); box-shadow: inset 0 0 0 1px #f3d27a; flex: none; }
.ot-fc .nm { font-size: 16.5px; font-weight: 700; line-height: 1.3; }
.ot-fc .meta { font-size: 12.5px; color: var(--text-faint); margin-top: 2px; }
.ot-fc .ft { display: flex; gap: 6px; align-items: center; border-top: 1px solid var(--line); padding-top: 10px; margin-top: auto; }
.ot-fc .ft .open { flex: 1; justify-content: center; }
.ot-fc.add { border-style: dashed; background: #faf8f4; align-items: center; justify-content: center; text-align: center; cursor: pointer; min-height: 150px; color: var(--text-soft); }
.ot-fc.add b { font-size: 15px; color: var(--text); }
.ot-arc { margin-top: 16px; background: #faf8f4; border: 1px solid var(--line); border-radius: 16px; }
.ot-arc-h { display: flex; align-items: center; gap: 10px; padding: 12px 16px; cursor: pointer; font-weight: 700; }
.ot-arc-h .sp { flex: 1; }
.ot-arc-h small { font-weight: 400; color: var(--text-faint); }
.ot-arc-b { padding: 0 16px 12px; }
.ot-arc-i { display: flex; align-items: center; gap: 8px; padding: 9px 0; border-top: 1px solid var(--line); font-size: 14px; }
.ot-arc-i .t { flex: 1; min-width: 0; }
.ot-arc-i small { color: var(--text-faint); }
/* Màn 2 */
.ot-strip { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 10px 16px; font-size: 13.5px; color: var(--text-soft); margin-bottom: 12px; }
.ot-strip b { color: var(--text); }
.ot-strip .acc { font-weight: 700; color: #1f6b3d; background: #e6f6ec; border-radius: 999px; padding: 2px 10px; }
.ot-strip .sp { flex: 1; }
.ot-strip .try { border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 4px 12px; font: inherit; font-weight: 700; color: var(--text); cursor: pointer; }
.ot-strip .try:hover { border-color: #e0a21b; background: #fff8e6; }
.ot-te { display: flex; flex-direction: column; gap: 6px; }
.ot-te button { text-align: left; border: 1px solid var(--line); background: #fff; border-radius: 12px; padding: 9px 14px; font: inherit; font-size: 14px; color: var(--text); cursor: pointer; }
.ot-te button:hover, .ot-te button.on { border-color: #e0a21b; background: #fff8e6; }
.ot-te-kq { margin-top: 10px; padding: 11px 14px; border-radius: 12px; font-size: 14px; line-height: 1.55; background: #fff8e1; border: 1px solid #f0dca6; }
.ot-te-kq.ok { background: #e6f6ec; border-color: #b7e0c4; }
.ot-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--line); margin-bottom: 14px; flex-wrap: wrap; }
.ot-tabs button { border: 0; background: none; font: inherit; font-size: 15px; font-weight: 700; color: var(--text-faint); padding: 8px 13px 10px; cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -1px; }
.ot-tabs button.on { color: var(--text); border-bottom-color: #e0a21a; }
.ot-tabs button span { font-size: 12px; font-weight: 700; background: #f3efe8; color: var(--text-soft); padding: 1px 8px; border-radius: 999px; margin-left: 4px; }
.ot-tabs button.on span { background: #fff4d6; color: #7a4f00; }
.ot-tabs button span.hot { background: #e5383b; color: #fff; }
.ot-card { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 14px 16px; }
.ot-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.ot-bar .sp { flex: 1; }
.ot-bar input.input, .ot-bar select.input { height: 36px; width: auto; }
.ot-sum { font-size: 14px; color: var(--text-soft); }
.ot-sum b { color: var(--text); }
.ot-g { border: 1px solid var(--k-edge); border-radius: 14px; margin-bottom: 10px; overflow: hidden; }
.ot-gh { display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: center; padding: 10px 14px; background: #faf8f4; font-size: 13.5px; color: var(--text-soft); }
.ot-gh b { font-size: 15px; color: var(--text); }
.ot-gh .sp { flex: 1; }
.ot-gh a { color: #a86b00; }
.ot-r { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 9px 14px; border-top: 1px solid var(--line); font-size: 14px; }
.ot-r input[type=checkbox] { width: 18px; height: 18px; accent-color: #d99a0b; cursor: pointer; }
.ot-r.out { background: #fdf1f1; }
.ot-r.out .mon { text-decoration: line-through; color: var(--text-faint); }
.ot-r .note { font-size: 12.5px; color: var(--text-faint); }
/* Danh sách học viên (Học viên / Đã loại) */
.ot-st { display: grid; grid-template-columns: 34px minmax(170px, 1.1fr) minmax(0, 2fr) 190px; gap: 12px; align-items: center; padding: 11px 14px; border: 1px solid var(--k-edge); border-radius: 14px; margin-bottom: 8px; cursor: pointer; transition: border-color .15s, background .15s; background: #fff; }
.ot-st:hover { border-color: #e8cf8e; background: #fffaf0; }
.ot-st.head { cursor: default; border: 0; background: none; padding-top: 0; padding-bottom: 4px; font-size: 12px; font-weight: 700; color: var(--text-faint); text-transform: uppercase; letter-spacing: .04em; }
.ot-st input[type=checkbox] { width: 18px; height: 18px; accent-color: #d99a0b; cursor: pointer; }
.ot-st .who b { display: block; font-size: 15px; }
.ot-st .who span { display: block; font-size: 12.5px; color: var(--text-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ot-mons { display: flex; flex-wrap: wrap; gap: 5px; }
.ot-mon { font-size: 12.5px; background: #f7f4ee; border: 1px solid var(--k-edge); border-radius: 999px; padding: 2px 10px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ot-mon.err { background: #fdecee; border-color: #f0b9bf; color: #b4232f; }
.ot-mon.off { text-decoration: line-through; color: var(--text-faint); }
.ot-st .stt { text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.ot-chip { display: inline-block; font-size: 12px; font-weight: 700; padding: 2px 9px; border-radius: 999px; background: #f3efe8; color: var(--text-soft); white-space: nowrap; }
.ot-chip.ok { background: #e6f6ec; color: #1f6b3d; }
.ot-chip.bad { background: #fdecee; color: #b4232f; }
.ot-chip.wait { background: #fff4d6; color: #7a4f00; }
.ot-chip.gray { background: #eceae6; color: #6a6358; }
.ot-chip.zalo { background: #e7f0ff; color: #0052cc; }
.ot-code { font: 700 13px ui-monospace, Consolas, monospace; background: #fff8e1; border: 1px dashed #e8cf8e; border-radius: 8px; padding: 2px 8px; cursor: pointer; }
/* ✏️ Môn MIỄN PHÍ: nền vàng, chữ nâu */
.ot-free { background: #ffe04d !important; color: #5a4300 !important; border-color: #e9c300 !important; border-radius: 8px; padding: 2px 9px; font-weight: 700; }
.ot-r.out .ot-free { opacity: .55; }
/* ✏️ Có phí mà CHƯA CÓ BILL: viền và nền đỏ */
.ot-g.nobill { border: 2px solid #d92d20; box-shadow: 0 0 0 3px rgba(217,45,32,.12); }
.ot-g.nobill .ot-gh { background: #fde8e8; }
.ot-g.nobill .ot-gh > b, .ot-st.nobill .who b { color: #b42318; }
.ot-st.nobill { border: 2px solid #d92d20; background: #fff5f5; }
.ot-st.nobill:hover { border-color: #b42318; background: #fdeaea; }
.ot-st .who b .ot-chip { display: inline-block; font-size: 12px; }
.ot-back { border: 1px solid #1f6b3d; background: #1f6b3d; color: #fff; border-radius: 999px; font: inherit; font-size: 12.5px; font-weight: 700; padding: 4px 12px; cursor: pointer; white-space: nowrap; }
.ot-back:hover { background: #17522e; }
.ot-chip.miss { background: #d92d20; color: #fff; }
.ot-chip.free { background: #ffe04d; color: #5a4300; }
.ot-bill { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 9px 14px; border-top: 1px solid var(--line); }
.ot-info .ot-bill, #otBBox .ot-bill { padding: 0; border: 0; }
.ot-bill .amt { display: flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 700; white-space: nowrap; }
.ot-bill .amt input, .ot-info .ot-bill .amt input { flex: none; width: 104px; min-width: 0; font-weight: 700; border-color: #d92d20; }
.ot-bill .amt span { color: #1f6b3d; min-width: 78px; }
#otBInfo { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; font-size: 14px; margin-bottom: 10px; }
#otBView { margin-top: 12px; max-height: 64vh; overflow: auto; }
#otBView iframe { width: 100%; height: 58vh; border: 1px solid var(--line); border-radius: 12px; background: #fff; display: block; margin-bottom: 8px; }
.ot-bill input { height: 34px; font: inherit; font-size: 13.5px; border: 1px solid #e2b4b0; border-radius: 10px; padding: 0 11px; background: #fff; color: var(--text); }
.ot-nb { border: 1px solid #d92d20; background: #fff; color: #b42318; border-radius: 999px; font: inherit; font-size: 13px; font-weight: 700; padding: 6px 13px; cursor: pointer; white-space: nowrap; }
.ot-nb.on { background: #d92d20; color: #fff; }
.ot-nb.hidden { display: none; }
.ot-small { font-size: 12.5px; color: var(--text-faint); }
.ot-empty { text-align: center; padding: 34px 16px; color: var(--text-faint); }
.ot-empty .big { font-size: 40px; }
.ot-selbar { position: sticky; bottom: 10px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; background: #fff; border: 1px solid #e8cf8e; border-radius: 14px; box-shadow: 0 10px 30px rgba(60,48,25,.18); padding: 10px 14px; margin-top: 10px; z-index: 5; }
/* Mẫu */
.ot-tpl { display: grid; grid-template-columns: minmax(0, 1fr) 420px; gap: 16px; align-items: start; }
.ot-tpl label { display: block; font-size: 13px; font-weight: 700; margin: 10px 0 4px; }
.ot-tpl textarea, .ot-tpl input, .ot-sm textarea, .ot-sm input { width: 100%; font: inherit; font-size: 14px; line-height: 1.5; border: 1px solid var(--field-border); border-radius: 12px; padding: 8px 12px; background: #fff; color: var(--text); }
.ot-tpl textarea { min-height: 90px; resize: vertical; }
.ot-ph { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.ot-ph button { border: 1px solid var(--k-edge); background: #fff; border-radius: 999px; padding: 3px 10px; font: inherit; font-size: 12.5px; cursor: pointer; }
.ot-prev { white-space: pre-wrap; overflow-wrap: anywhere; font-family: system-ui, Arial, sans-serif; font-size: 13.5px; line-height: 1.55; background: #faf8f4; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; max-height: 60vh; overflow: auto; }
/* Cửa sổ học viên */
.ot-sm { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 18px; }
.ot-info { display: grid; grid-template-columns: 110px 1fr; gap: 6px 10px; font-size: 14px; margin-bottom: 12px; }
.ot-info span { color: var(--text-faint); }
.ot-info b { font-weight: 600; word-break: break-word; }
.ot-sub { border: 1px solid var(--k-edge); border-radius: 12px; padding: 10px 12px; margin-bottom: 8px; font-size: 13.5px; }
.ot-sub .t { display: flex; gap: 8px; align-items: center; font-weight: 700; font-size: 14px; }
.ot-sub .t .sp { flex: 1; }
.ot-sub .l { margin-top: 5px; display: flex; gap: 6px; align-items: baseline; color: var(--text-soft); word-break: break-all; }
.ot-sub .l a { color: #a86b00; }
.ot-sub.off .t > span:not(.ot-chip), .ot-sub.off .l { opacity: .6; }
.ot-sm .lab { font-size: 13px; font-weight: 700; margin: 8px 0 4px; display: flex; align-items: center; gap: 8px; }
.ot-sm .lab .sp { flex: 1; }
.ot-sm textarea { min-height: 330px; resize: vertical; font-family: system-ui, Arial, sans-serif; font-size: 13.5px; }
.ot-sent { border-radius: 12px; padding: 10px 12px; font-size: 13.5px; margin-bottom: 8px; background: #e6f6ec; color: #1f6b3d; font-weight: 600; }
.ot-sent.no { background: #fff4d6; color: #7a4f00; }
/* Kết nối */
.ot-form label { display: block; font-size: 13px; font-weight: 700; margin: 10px 0 4px; }
.ot-form input { width: 100%; }
.ot-guide { font-size: 13.5px; line-height: 1.6; background: #faf8f4; border-radius: 12px; padding: 10px 14px; margin-top: 12px; }
.ot-guide summary { cursor: pointer; font-weight: 700; }
.ot-guide ol { margin: 6px 0 0 18px; }
.ot-mtbl { width: 100%; border-collapse: collapse; font-size: 14px; }
.ot-mtbl th { text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--text-faint); padding: 6px 10px; border-bottom: 1px solid var(--line); }
.ot-mtbl td { padding: 9px 10px; border-bottom: 1px solid var(--line); vertical-align: top; }
.ot-mtbl tr.r { cursor: pointer; }
.ot-mtbl tr.r:hover td { background: #fffaf0; }
.ot-mtbl .sub { display: block; font-size: 12px; color: var(--text-faint); margin-top: 2px; max-width: 560px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ot-msec { display: flex; align-items: center; gap: 10px; margin: 16px 0 6px; font-size: 16px; font-weight: 700; }
.ot-msec:first-child { margin-top: 0; }
.ot-fee { font-weight: 700; color: #7a4f00; white-space: nowrap; }
.ot-fee.free { color: #1f6b3d; }
.ot-ln { display: inline-flex; gap: 6px; }
.ot-ln a, .ot-ln span { text-decoration: none; font-size: 15px; }
.ot-ln .no { opacity: .25; }
.ot-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.ot-form textarea { width: 100%; font: inherit; font-size: 14px; line-height: 1.5; border: 1px solid var(--field-border); border-radius: 12px; padding: 8px 12px; background: #fff; color: var(--text); resize: vertical; }
.ot-form .hint { font-size: 12.5px; color: var(--text-faint); margin-top: 3px; }
.ot-form .chk { display: flex; align-items: center; gap: 8px; font-size: 14px; margin-top: 12px; font-weight: 600; }
.ot-form .chk input { width: 18px; height: 18px; accent-color: #d99a0b; }
.ot-pick { border: 1px solid var(--line); border-radius: 14px; max-height: 340px; overflow: auto; margin-top: 6px; }
.ot-pick .g { position: sticky; top: 0; background: #faf6ec; font-size: 12.5px; font-weight: 700; padding: 6px 12px; border-bottom: 1px solid var(--line); z-index: 1; }
.ot-pick label { display: flex; gap: 10px; align-items: center; padding: 7px 12px; border-bottom: 1px solid var(--line); font-size: 14px; cursor: pointer; }
.ot-pick label:hover { background: #fffaf0; }
.ot-pick label.dis { opacity: .45; cursor: not-allowed; }
.ot-pick input { width: 17px; height: 17px; accent-color: #d99a0b; }
.ot-pick .p { margin-left: auto; font-size: 12.5px; white-space: nowrap; }
.ot-gd { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 18px; }
.ot-gd nav { position: sticky; top: 0; align-self: start; display: flex; flex-direction: column; gap: 2px; }
.ot-gd nav a { font-size: 13.5px; padding: 6px 10px; border-radius: 9px; color: var(--text-soft); text-decoration: none; cursor: pointer; }
.ot-gd nav a:hover, .ot-gd nav a.on { background: #fff4d6; color: var(--text); }
.ot-gd .body { max-height: 66vh; overflow: auto; padding-right: 6px; font-size: 14.5px; line-height: 1.65; }
.ot-gd h4 { font-size: 16.5px; margin: 18px 0 6px; }
.ot-gd h4:first-child { margin-top: 0; }
.ot-gd ol, .ot-gd ul { margin: 4px 0 8px 20px; }
.ot-gd li { margin: 3px 0; }
.ot-gd code { background: #f7f4ee; border: 1px solid var(--line); border-radius: 6px; padding: 0 5px; font-size: 13px; }
.ot-gd .note { background: #fff8e1; border: 1px solid #f0dca6; border-radius: 12px; padding: 8px 12px; margin: 8px 0; font-size: 13.5px; }
.ot-gd .warn { background: #fdecee; border: 1px solid #f0b9bf; border-radius: 12px; padding: 8px 12px; margin: 8px 0; font-size: 13.5px; }
.ot-gd table { border-collapse: collapse; font-size: 13px; margin: 6px 0; }
.ot-gd td, .ot-gd th { border: 1px solid var(--line); padding: 4px 8px; text-align: left; }
@media (max-width: 700px) {
  .topbar:has(#otActList) { flex-wrap: wrap; row-gap: 10px; }
  .topbar:has(#otActList) .topbar-actions { flex: 1 1 100%; flex-wrap: wrap; }
  .topbar:has(#otActList) .btn { white-space: nowrap; }
}
/* Thêm đợt từ Form (4.0) */
.ot-map { display: grid; grid-template-columns: 170px minmax(0, 1fr); gap: 6px 12px; align-items: center; margin-top: 4px; }
.ot-map .k { font-weight: 700; font-size: 13.5px; } .ot-map .k i { color: #b4232f; font-style: normal; }
.ot-map .vd { display: block; font-size: 12.5px; color: var(--text-soft); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ot-kq { border-radius: 12px; padding: 10px 14px; margin-top: 12px; font-size: 13.5px; background: #eef7f1; border: 1px solid #bfe0cb; }
.ot-kq.w { background: #fff8e1; border-color: #f0dca6; } .ot-kq ul { margin: 6px 0 0; padding-left: 18px; max-height: 130px; overflow: auto; }
.ot-kho { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 14px; background: #fff8e1; border: 1px solid #f0dca6; border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; font-size: 14px; }
.ot-kho.ok { background: #eef7f1; border-color: #bfe0cb; padding: 8px 14px; font-size: 13.5px; } .ot-kho > div { flex: 1 1 300px; }
@media (max-width: 600px) { .ot-map { grid-template-columns: minmax(0, 1fr); gap: 2px; } 
  .ot-map .vd { margin-bottom: 8px; }
  .ot-mtbl .sub, .ot-mtbl th, .ot-mtbl td b { white-space: normal; } .ot-mtbl th, .ot-mtbl td { padding-left: 6px; padding-right: 6px; }
  .ot-mtbl th:nth-child(1), .ot-mtbl td:nth-child(1), .ot-mtbl th:nth-child(5), .ot-mtbl td:nth-child(5), .ot-mtbl th:nth-child(6), .ot-mtbl td:nth-child(6) { display: none; }
  .ot-mtbl th:nth-child(3) { width: 62px !important; } .ot-mtbl th:nth-child(4) { width: 88px !important; } }
/* Hàng nút dùng chung ở màn đầu và ô chọn Đợt ở màn Môn học / Mẫu mail */
.ot-tabs .dot { display: flex; align-items: center; gap: 8px; font-weight: 600; margin-bottom: 6px; } .ot-tabs .dot select { max-width: 380px; }
.ot-rel { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0 0 14px; font-size: 13.5px; color: var(--text-soft); }
.ot-rel button { border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 6px 14px; font: inherit; font-weight: 700; color: var(--text); cursor: pointer; }
.ot-rel button:hover { border-color: #e0a21b; background: #fff8e6; } #otPTpl.wait textarea, #otPTpl.wait input { opacity: .45; pointer-events: none; }
@media (max-width: 760px) { .ot-tabs .sp { display: none; } .ot-tabs .dot, .ot-tabs .dot select { width: 100%; max-width: none; } .ot-mg { flex-direction: column; gap: 2px; } }
@media (max-width: 1100px) {
  .ot-gd { grid-template-columns: 1fr; } .ot-gd nav { position: static; flex-direction: row; flex-wrap: wrap; }
  .ot-grid2 { grid-template-columns: 1fr; }
  .ot-tpl, .ot-sm { grid-template-columns: 1fr; }
  .ot-st { grid-template-columns: 30px 1fr; }
  .ot-st > :nth-child(n+3) { grid-column: 2; }
  .ot-st .stt { align-items: flex-start; text-align: left; flex-direction: row; flex-wrap: wrap; }
  .ot-st.head { display: none; }
}
`,

    html: `
<div class="alert alert-error hidden" id="otErr"></div>

<!-- ===== MÀN 1: CÁC ĐỢT ===== -->
<div id="otList">
  <div class="ot-rel" id="otPrep">
    <button type="button" data-prep="mon" title="Tên môn, nhóm Zalo, link tài liệu, mã kích hoạt, ID cấp quyền">📚 Môn học &amp; mã</button>
    <button type="button" data-prep="tpl" title="Cách vào học dùng chung và mail soạn sẵn">📖 Hướng dẫn &amp; mẫu mail</button>
    <button type="button" id="otManBtn" title="Cấp cho người không đăng ký qua Google Form">✋ Cấp tay</button>
  </div>
  <div class="ot-files" id="otFiles"></div>
  <div class="ot-arc hidden" id="otArc">
    <div class="ot-arc-h" id="otArcH">🗄 Đã cất gọn <span class="ot-chip" id="otArcN">0</span> <small>đợt đã xong, không hiện ở trên</small><span class="sp"></span><span id="otArcT">Mở ▾</span></div>
    <div class="ot-arc-b hidden" id="otArcB"></div>
  </div>
</div>

<!-- ===== MÔN HỌC, HƯỚNG DẪN & MẪU MAIL (ngoài file, chọn đợt ở ô Đợt) ===== -->
<div id="otMonScr" class="hidden">
  <div class="ot-tabs" id="otPTabs">
    <button type="button" data-prep="mon">📚 Môn học &amp; mã <span id="otNMon">…</span></button>
    <button type="button" data-prep="tpl">📖 Hướng dẫn &amp; mẫu mail</button>
    <span class="sp"></span><label class="dot" id="otMonDotW">Đợt <select class="input" id="otMonDot"></select></label>
  </div>
  <div id="otPMon" class="ot-card">
    <div class="ot-kho hidden" id="otKho"></div>
    <div class="alert alert-error hidden" id="otMonUp" style="margin-bottom:12px"></div>
    <div class="ot-bar">
      <input class="input" id="otMQ" placeholder="🔍 Tìm môn, nhóm Zalo…" style="flex:1;min-width:220px" autocomplete="off">
      <select class="input" id="otMF"><option value="">Tất cả môn</option><option value="paid">💰 Có phí</option><option value="free">🎁 Miễn phí</option></select>
      <a class="btn btn-ghost hidden" id="otFormLink" target="_blank" rel="noopener">📝 Google Form</a>
      <button class="btn btn-primary" type="button" id="otMonAdd">➕ Thêm môn</button>
    </div>
    <div id="otMonList"><div class="ot-empty">Đang tải…</div></div>
  </div>

  <div id="otPTpl" class="ot-card hidden">
    <div class="ot-tpl">
      <div>
        <div class="ot-secname" style="margin-top:0">📖 Hướng dẫn vào học (dùng chung)</div>
        <div class="ot-box">
          <label>Hướng dẫn chung cho mọi môn</label><textarea id="otTHd" style="min-height:150px" placeholder="Để trống = lấy hướng dẫn riêng của từng môn (ở mục Môn học &amp; mã)."></textarea>
          <label>Riêng cho môn miễn phí <span class="ot-small" style="font-weight:400">(để trống = dùng hướng dẫn chung ở trên)</span></label><textarea id="otTHdF" style="min-height:90px"></textarea>
          <div class="ot-bar" style="margin:10px 0 0"><button class="btn btn-ghost btn-sm" type="button" id="otTPull" title="Lấy hướng dẫn đang có của các môn, đổi tên môn thành {MON}">✨ Lấy từ hướng dẫn các môn</button><span class="ot-small">Chữ <b>{MON}</b> tự đổi thành tên các môn học viên được cấp.</span></div>
        </div>
        <div class="ot-secname">✉️ Mẫu mail</div>
        <div style="color:var(--text-soft);font-size:13.5px"><b>Mail</b> = <b>Mở đầu</b> + <b>mỗi môn 1 khối</b> + <b>hướng dẫn</b> + <b>Kết thư</b>. <b>Sao chép gửi Zalo</b> không có Mở đầu và Kết thư. Bấm vào chữ trong ngoặc nhọn để chèn. {HD} là chỗ đặt hướng dẫn. Dòng nào có chỗ {…} trống (vd môn miễn phí không có mã) tự bỏ.</div>
        <div class="ot-ph" id="otPh"></div>
        <label>Tiêu đề mail</label><input class="input" id="otTSubj" maxlength="200">
        <label>Mở đầu</label><textarea id="otTHead"></textarea>
        <label>Mỗi môn</label><textarea id="otTEach" style="min-height:130px"></textarea>
        <label>Kết thư</label><textarea id="otTFoot"></textarea>
        <div class="ot-bar" style="margin-top:12px"><button class="btn btn-primary" type="button" id="otTSave">💾 Lưu cho đợt này</button><button class="btn btn-ghost" type="button" id="otTSaveAll" title="Ghi cùng hướng dẫn và mẫu này vào mọi đợt đang dùng">💾 Lưu cho tất cả đợt</button><span class="ot-small" id="otTDirty"></span></div>
      </div>
      <div><label>Xem trước mail <span class="ot-small" id="otTWho" style="font-weight:400"></span></label><div class="ot-prev" id="otTPrev">Chưa có học viên đã cấp.</div><label>Khi bấm 📋 Sao chép gửi Zalo</label><div class="ot-prev" id="otTPrev2"></div></div>
    </div>
  </div>
</div>

<!-- ===== MÀN 2: 1 ĐỢT ===== -->
<div id="otWork" class="hidden">
  <div class="ot-strip" id="otStrip">Đang kết nối…</div>
  <div class="ot-tabs" id="otTabs">
    <button type="button" data-tab="duyet">🧾 Chờ duyệt <span id="otNDuyet">0</span></button>
    <button type="button" data-tab="hv">👥 Học viên <span id="otNHv">0</span></button>
    <button type="button" data-tab="other">🚫 Đã loại <span id="otNOther">0</span></button>
    <span class="sp"></span>
    <span class="ot-chip wait th-only hidden" id="otLowT" style="align-self:center"></span>
    <button type="button" class="act" data-goto="mon">📚 Môn học &amp; mã <em id="otLowN" class="hidden"></em></button>
    <button type="button" class="act" data-goto="tpl">📖 Mẫu mail</button>
    <button type="button" class="act" id="otMan2" title="Cấp cho người không đăng ký qua Google Form">✋ Cấp tay</button>
  </div>

  <div id="otPDuyet" class="ot-card">
    <div class="ot-bar">
      <span class="ot-sum" id="otDSum"></span><button class="ot-nb hidden" type="button" data-nobill></button><span class="sp"></span>
      <label class="ot-auto" title="Bỏ tích nếu muốn xem, sửa từng mail trước khi gửi"><input type="checkbox" id="otAuto"> ✉️ Gửi mail luôn</label>
      <button class="btn btn-primary" type="button" id="otCap" disabled>✅ Duyệt</button>
    </div>
    <div class="ot-low hidden" id="otLow"></div>
    <div id="otDList"></div>
  </div>

  <div id="otPList" class="ot-card hidden">
    <div class="ot-bar">
      <input class="input" id="otQ" placeholder="🔍 Tìm tên, gmail, SĐT, môn, mã kích hoạt…" style="flex:1;min-width:220px" autocomplete="off">
      <button class="ot-nb hidden" type="button" data-nobill></button>
      <span id="otSendActs" class="ot-actg">
        <button class="btn btn-ghost" type="button" id="otShare">🔁 Chia sẻ lại tài liệu lỗi</button>
        <button class="btn btn-primary" type="button" id="otMailAll">✉️ Gửi mail tất cả</button>
        <button class="btn btn-primary hidden" type="button" id="otAgain" title="Gửi thêm 1 lần nữa cho các bạn đang hiện trong danh sách">✉️ Gửi lại</button>
      </span>
    </div>
    <div class="ot-fl" id="otFl"></div>
    <div id="otSList"></div>
    <div class="ot-selbar hidden" id="otSel"><b id="otSelN"></b><span style="flex:1"></span>
      <button class="btn btn-ghost btn-sm" type="button" id="otSelClear">Bỏ chọn</button>
      <button class="btn btn-ghost btn-sm ot-kick" type="button" id="otSelKick" title="Thu hồi quyền tài liệu mọi môn của các bạn đã chọn">🚫 Loại &amp; thu hồi quyền</button>
      <button class="btn btn-ghost btn-sm" type="button" id="otSelUndo">↩ Bỏ đánh dấu đã gửi</button>
      <button class="btn btn-ghost btn-sm" type="button" id="otSelFill" title="Bỏ nội dung đã soạn, lấy lại theo mẫu hiện tại">✨ Soạn lại theo mẫu</button>
      <button class="btn btn-ghost btn-sm" type="button" id="otSelMail">✉️ Gửi mail</button>
      <button class="btn btn-primary btn-sm" type="button" id="otSelAgain" title="Gửi thêm 1 lần nữa cho các bạn không nhận được mail">✉️ Gửi lại mail đã tích</button>
      <button class="btn btn-primary btn-sm" type="button" id="otSelBack">↩ Đưa lại Duyệt</button>
      <button class="btn btn-primary btn-sm" type="button" id="otSelMark">✔ Đánh dấu đã gửi (Zalo)</button></div>
  </div>

</div>

<!-- Cửa sổ: 1 học viên -->
<div class="modal-backdrop hidden" id="otMStu">
  <div class="modal glass" style="max-width:1080px">
    <h3 id="otSTitle">Học viên</h3>
    <div class="ot-sm">
      <div>
        <div class="ot-info" id="otSInfo"></div>
        <div class="lab">📚 Các môn đăng ký</div>
        <div id="otSSubs"></div>
      </div>
      <div>
        <div id="otSSent"></div>
        <div class="lab">✉️ Tiêu đề mail</div><input class="input" id="otSSubj" maxlength="200">
        <div class="lab">💬 Nội dung mail<span class="sp"></span>
          <button class="btn btn-ghost btn-sm" type="button" id="otSFill" title="Điền lại theo mẫu">✨ Theo mẫu</button></div>
        <textarea id="otSText"></textarea>
      </div>
    </div>
    <div class="modal-actions" style="flex-wrap:wrap">
      <button class="btn btn-ghost ot-kick" type="button" id="otSKick">🚫 Loại &amp; thu hồi quyền</button>
      <button class="btn btn-ghost hidden" type="button" id="otSHoan" title="Thêm bạn này vào Danh sách tiền hoàn. Không thu hồi tài liệu">💸 Đưa vào danh sách hoàn</button>
      <button class="btn btn-ghost" type="button" id="otSUnmark">↩ Bỏ đánh dấu đã gửi</button>
      <span style="flex:1"></span>
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-ghost" type="button" id="otSSave">💾 Lưu nội dung</button>
      <button class="btn btn-ghost" type="button" id="otSCopy" title="Chỉ lấy mã kích hoạt, tài liệu, nhóm Zalo và hướng dẫn. Không có lời chào, kết thư.">📋 Sao chép gửi Zalo</button>
      <button class="btn btn-ghost" type="button" id="otSMark">✔ Đánh dấu đã gửi (Zalo)</button>
      <button class="btn btn-primary" type="button" id="otSMail">✉️ Gửi mail</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: thêm / sửa môn -->
<div class="modal-backdrop hidden" id="otMMon">
  <div class="modal glass" style="max-width:860px">
    <h3 id="otMoTitle">➕ Thêm môn</h3>
    <div class="ot-form" style="max-height:66vh;overflow:auto;padding-right:6px">
      <label>Tên môn đăng ký <span style="color:#b4232f">*</span></label>
      <textarea id="otMoDK" rows="2" placeholder="vd: Hệ đại trà: Kinh tế phát triển - Học phí môn này là: 90k"></textarea>
      <div class="hint">⚠️ Phải <b>giống hệt</b> lựa chọn trên Google Form (web so khớp theo tên này để nhận ra học viên đăng ký môn nào).</div>
      <div class="ot-grid2">
        <div><label>Tên hiển thị (gửi học viên)</label><input class="input" id="otMoWeb" placeholder="để trống = giống tên đăng ký"></div>
        <div><label>Học phí (nghìn đồng)</label>
          <div style="display:flex;gap:6px"><input class="input" id="otMoFee" type="number" min="0" step="5" placeholder="vd 120" style="flex:1">
          <button class="btn btn-ghost btn-sm" type="button" id="otMoFree">🎁 Miễn phí</button></div>
          <div class="hint">0 = Miễn phí. Để trống = web tự đọc từ tên môn.</div></div>
        <div><label>Tên nhóm Zalo</label><input class="input" id="otMoNhom"></div>
        <div><label>Link nhóm Zalo</label><input class="input" id="otMoZalo" placeholder="https://zalo.me/g/…"></div>
        <div><label>Link tài liệu (gửi học viên)</label><input class="input" id="otMoLink" placeholder="link Drive / Sheet, hoặc ghi chú"></div>
        <div><label>File / thư mục Drive cần cấp quyền</label><input class="input" id="otMoId" placeholder="dán link hoặc ID; để trống nếu không cần">
          <div class="hint">Gmail chủ tài liệu phải là chủ / người chỉnh sửa file này.</div></div>
        <div><label>Quyền cấp cho học viên</label><select class="input" id="otMoQ"><option value="Viewer">Người xem (Viewer)</option><option value="Commenter">Người nhận xét (Commenter)</option><option value="Editor">Người chỉnh sửa (Editor)</option></select></div>
        <div><label>Mã kích hoạt</label><div id="otMoCodes" class="hint" style="font-size:14px;margin-top:9px"></div></div>
      </div>
      <label>Hướng dẫn học riêng của môn <span class="hint" style="font-weight:400">(chỉ dùng khi chưa viết Hướng dẫn chung)</span></label><textarea id="otMoHD" rows="5"></textarea>
      <label>Thêm mã kích hoạt mới <span class="hint" id="otMoNew" style="font-weight:400"></span></label>
      <textarea id="otMoAdd" rows="4" placeholder="Dán mã, mỗi dòng 1 mã (hoặc cách nhau bằng dấu phẩy / khoảng trắng). Mã trùng tự bỏ."></textarea>
      <div id="otMoDotW" class="hidden"><label>Thêm / đổi tên môn này trên Google Form của đợt</label><select class="input" id="otMoDot"></select>
        <div class="hint">Môn dùng chung cho mọi đợt. Đợt nào mở môn này thì chọn đợt đó, web tự thêm lựa chọn vào Form.</div></div>
      <label class="chk"><input type="checkbox" id="otMoForm" checked> Cập nhật lựa chọn này trên Google Form (thêm môn mới / đổi tên môn)</label>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otMoSave">💾 Lưu môn</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: cấp tay -->
<div class="modal-backdrop hidden" id="otMMan">
  <div class="modal glass" style="max-width:880px">
    <h3>✋ Cấp tay cho học viên (không qua Form)</h3>
    <div class="ot-form">
      <label>Đợt ôn thi <span style="color:#b4232f">*</span></label><select class="input" id="otMaDot"></select>
      <div class="hint" id="otMaDotH"></div>
      <div class="ot-grid2">
        <div><label>Họ tên / tên Zalo <span style="color:#b4232f">*</span></label><input class="input" id="otMaTen" maxlength="80"></div>
        <div><label>Gmail nhận tài liệu <span style="color:#b4232f">*</span></label><input class="input" id="otMaMail" type="email" maxlength="120"></div>
        <div><label>Số điện thoại (Zalo)</label><input class="input" id="otMaSdt" maxlength="20"></div>
        <div><label>Khóa / lớp</label><input class="input" id="otMaKhoa" maxlength="40"></div>
      </div>
      <label>Số tiền đã chuyển (nếu có môn tính phí)</label><input class="input" id="otMaBill" inputmode="numeric" maxlength="14" placeholder="Gõ 120 = 120.000đ">
      <label>Ghi chú</label><input class="input" id="otMaNote" maxlength="200" placeholder="vd: học viên cũ, tặng môn…">
      <label style="display:flex;align-items:center;gap:10px">Chọn môn <span class="sp" style="flex:1"></span>
        <input class="input" id="otMaQ" placeholder="🔍 Tìm môn" style="height:32px;width:220px;font-weight:400"></label>
      <div class="ot-pick" id="otMaPick"></div>
      <div class="hint" id="otMaSum" style="font-size:13.5px;margin-top:8px"></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otMaGo">✅ Cấp tay</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: sửa thông tin học viên -->
<div class="modal-backdrop hidden" id="otMEdit">
  <div class="modal glass" style="max-width:620px">
    <h3>✏️ Sửa thông tin học viên</h3>
    <div class="ot-form">
      <label>Tên Zalo</label><input class="input" id="otEdTen" maxlength="80">
      <label>Gmail</label><input class="input" id="otEdMail" type="email" maxlength="120">
      <div class="hint" id="otEdWarn"></div>
      <div class="ot-grid2">
        <div><label>SĐT Zalo</label><input class="input" id="otEdSdt" maxlength="20"></div>
        <div><label>Khóa</label><input class="input" id="otEdKhoa" maxlength="40"></div>
      </div>
      <div id="otEdNoteW"><label>Ghi chú của học viên</label><input class="input" id="otEdNote" maxlength="300"></div>
      <div class="hint" style="margin-top:10px">Sửa đồng thời ở sheet Data, Duyệt và Cấp phát của lượt đăng ký này.</div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otEdSave">💾 Lưu</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: xem bill -->
<div class="modal-backdrop hidden" id="otMBill">
  <div class="modal glass" style="max-width:900px">
    <h3 id="otBTitle">🧾 Bill</h3>
    <div id="otBInfo"></div>
    <div id="otBBox"></div>
    <div id="otBView"></div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" data-ot-close>Đóng</button></div>
  </div>
</div>

<!-- Cửa sổ: thử gửi mail -->
<div class="modal-backdrop hidden" id="otMTest">
  <div class="modal glass" style="max-width:640px">
    <h3>🧪 Thử gửi mail</h3>
    <div class="ot-form">
      <label style="margin-top:0">Gmail nhận thư thử <span class="hint" style="font-weight:400">(1 gmail khác của bạn, không phải gmail gửi)</span></label>
      <div class="ot-bar" style="margin:0"><input class="input" id="otTeTo" type="email" placeholder="ten@gmail.com" style="flex:1;min-width:200px" autocomplete="off">
        <button class="btn btn-primary" type="button" id="otTeGo">✉️ Gửi 4 thư thử</button></div>
      <div class="hint">Nội dung là mail mẫu của đợt này, mã kích hoạt là mã ví dụ. Không ảnh hưởng tới học viên.</div>
      <label>Hộp thư nhận được gì? <span class="hint" style="font-weight:400">(chờ khoảng 2 phút, xem cả Thư rác)</span></label>
      <div class="ot-te" id="otTeAsk">
        <button type="button" data-te="2">Có <b>thư 2</b> (có thể có thêm thư khác)</button>
        <button type="button" data-te="3">Không có thư 2, có <b>thư 3</b></button>
        <button type="button" data-te="4">Không có thư 2 và 3, có <b>thư 4</b></button>
        <button type="button" data-te="1">Chỉ có <b>thư 1</b></button>
        <button type="button" data-te="0"><b>Không có thư nào</b></button>
      </div>
      <div class="ot-te-kq hidden" id="otTeKq"></div>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" data-ot-close>Đóng</button></div>
  </div>
</div>

<!-- Cửa sổ: hướng dẫn -->
<div class="modal-backdrop hidden" id="otMGuide">
  <div class="modal glass" style="max-width:1100px">
    <h3>📖 Hướng dẫn Ôn thi sinh viên <span class="ot-chip" id="otGVer"></span></h3>
    <div class="ot-gd"><nav id="otGNav"></nav><div class="body" id="otGBody"></div></div>
    <div class="modal-actions"><button class="btn btn-primary" type="button" data-ot-close>Đã hiểu</button></div>
  </div>
</div>

<!-- Cửa sổ: thêm đợt từ Form (kho chung) -->
<div class="modal-backdrop hidden" id="otMForm">
  <div class="modal glass" style="max-width:760px">
    <h3>➕ Thêm đợt ôn thi</h3>
    <div class="ot-form" style="max-height:66vh;overflow:auto;padding-right:6px">
      <label style="margin-top:0">Link Google Sheet câu trả lời, hoặc link sửa Google Form</label>
      <div class="ot-bar" style="margin:0"><input class="input" id="otNUrl" placeholder="https://docs.google.com/…" style="flex:1;min-width:220px" autocomplete="off">
        <button class="btn btn-primary" type="button" id="otNScan">🔍 Đọc Form</button></div>
      <div class="hint">File Sheet phải chia sẻ quyền <b>Người chỉnh sửa</b> cho gmail chủ tài liệu. Môn và mã lấy từ kho chung, không phải dán script.</div>
      <div id="otNBody" class="hidden">
        <label>Tên đợt</label><input class="input" id="otNName" maxlength="80">
        <div id="otNTabW"><label>Sheet chứa câu trả lời</label><select class="input" id="otNTab"></select></div>
        <label>Kiểm tra các cột <span class="hint" style="font-weight:400">(web tự nhận, sai thì chọn lại)</span></label>
        <div class="ot-map" id="otNMap"></div>
        <div id="otNKhop"></div>
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otNSave" disabled>✔ Tạo đợt</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: 🔌 kết nối script dùng chung -->
<div class="modal-backdrop hidden" id="otMScr">
  <div class="modal glass" style="max-width:720px">
    <h3>🔌 Kết nối script (dùng chung cho mọi đợt)</h3>
    <div id="otScrTt"></div>
    <div class="ot-form">
      <label>Link Ứng dụng web (kết thúc bằng /exec)</label><input class="input" id="otScrApi" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off">
      <label>Mã kết nối</label><input class="input" id="otScrKey" type="password" autocomplete="off">
    </div>
    <div class="ot-guide">📖 Chưa biết lấy link và mã kết nối ở đâu? <a href="#" data-ot-guide="xoa-dot" style="color:#a86b00;font-weight:700">Xem hướng dẫn từng bước</a></div>
    <div class="modal-actions" style="flex-wrap:wrap">
      <button class="btn btn-ghost" type="button" id="otScrThu" style="margin-right:auto">↻ Kiểm tra lại</button>
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otScrSave">✔ Lưu &amp; kiểm tra</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: kết nối đợt -->
<div class="modal-backdrop hidden" id="otMConn">
  <div class="modal glass" style="max-width:720px">
    <h3 id="otFTitle">➕ Kết nối đợt ôn thi</h3>
    <div class="ot-form">
      <label>Tên đợt</label><input class="input" id="otFName" maxlength="80" placeholder="vd: Ôn thi SV APD Đợt 4 HK1 2026-2027">
      <label>Link file Google Sheet (để mở nhanh)</label><input class="input" id="otFSheet" placeholder="https://docs.google.com/spreadsheets/d/…">
      <div id="otFScr"><label>Link Ứng dụng web của script trong file (kết thúc bằng /exec)</label><input class="input" id="otFApi" placeholder="https://script.google.com/macros/s/…/exec">
      <label>Mã kết nối</label><input class="input" id="otFKey" type="password" autocomplete="off" placeholder="dán mã từ menu Anh The Time > 6. Kết nối web thk"></div>
    </div>
    <div class="ot-guide" id="otFHd">📖 Chưa biết lấy link và mã kết nối ở đâu? <a href="#" data-ot-guide="ket-noi" style="color:#a86b00;font-weight:700">Xem hướng dẫn từng bước</a></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" id="otFDel" style="margin-right:auto;color:#b4232f">🗑 Bỏ đợt khỏi thk</button>
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otFSave">✔ Lưu &amp; kiểm tra</button>
    </div>
  </div>
</div>
`,

    mount: function (ctx) {
      const esc = ctx.esc || WCB_LAYOUT.esc, toast = ctx.toast;
      const $ = function (id) { return document.getElementById(id); };
      let FILES = [], CUR = '', INFO = null, DUYET = [], CP = [], TPL = null, TAB = 'duyet', SEL = {}, STU = '', EDIT_ID = '';
      let SCR = null;    // script dùng chung: { apiUrl, tt: { gmail, o: 'dot' | 'rieng' | 'chuaRo', tenFile, fileId, luc } }
      let KHO = false;   // wcb_data đã có kho môn chung chưa
      let SRV = '';   // phiên bản OnThi.gs trên máy chủ
      let MID = '';   // đợt đang dùng cho 📚 Môn học + ✋ Cấp tay (không nhất thiết là đợt đang mở CUR)
      let FEE = '', OFF = '';   // lọc danh sách: có phí / miễn phí, cách gửi / loại
      let MON = null, MON_UP = true, FORM_URL = '', MO_STT = 0, ED_MA = '';

      function busy(b, on, t) { if (!b) return; if (on) { b.dataset.t = b.innerHTML; b.disabled = true; if (t) b.textContent = t; } else { b.disabled = false; if (b.dataset.t) b.innerHTML = b.dataset.t; } }
      function err(msg) { $('otErr').textContent = msg || ''; $('otErr').classList.toggle('hidden', !msg); }
      async function api(op, args) { return WCB.call('ontCall', Object.assign({ id: CUR, op: op }, args || {})); }
      async function apiM(op, args) { return WCB.call('ontCall', Object.assign({ id: MID, op: op }, args || {})); }
      const MODALS = ['otMStu', 'otMConn', 'otMScr', 'otMMon', 'otMMan', 'otMEdit', 'otMBill', 'otMGuide', 'otMTest', 'otMForm'];
      // Đóng cửa sổ trên cùng (cửa sổ Sửa / Hướng dẫn có thể mở chồng lên cửa sổ học viên)
      function closeM(all) {
        const top = ['otMGuide', 'otMBill', 'otMEdit'].filter(function (id) { return !$(id).classList.contains('hidden'); });
        if (all !== true && top.length) { $(top[0]).classList.add('hidden'); return; }
        MODALS.forEach(function (id) { $(id).classList.add('hidden'); });
        syncMon();
      }
      document.querySelectorAll('[data-ot-close]').forEach(function (b) { b.addEventListener('click', function () { closeM(); }); });
      MODALS.forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === this) closeM(); }); });
      ctx.on(document, 'keydown', function (e) { if (e.key === 'Escape') closeM(); });
      async function copy(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } }
      function groupBy(list) {
        const m = new Map();
        list.forEach(function (x) { if (!m.has(x.ma)) m.set(x.ma, []); m.get(x.ma).push(x); });
        return Array.from(m.entries());
      }
      function clean(rows) { return (rows || []).map(function (x) { x.sdt = String(x.sdt || '').replace(/^'/, ''); return x; }); }
      function short(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
      function oldScript(e) { return /không hợp lệ: markSent/i.test(e.message) ? 'Script trong file Sheet chưa phải bản ' + NEED + '. Dán CapQuyenTaiLieu.gs mới rồi Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới.' : e.message; }

      /* ================= MÀN 1: CÁC ĐỢT ================= */
      function isChung(id) { const f = FILES.find(function (x) { return x.id === id; }); return f ? !!f.chung : KHO; }   // chưa có đợt nào thì xem kho chung
      // Nút "← Quay lại": chỉ hiện khi đang trong 1 đợt hoặc đang ở màn Môn học
      function showBack() { $('otBack').classList.toggle('hidden', !CUR && $('otMonScr').classList.contains('hidden')); }
      function showList() {
        CUR = ''; closeM(true);
        $('otList').classList.remove('hidden'); $('otWork').classList.add('hidden'); $('otMonScr').classList.add('hidden');
        $('otActList').classList.remove('hidden'); $('otActWork').classList.add('hidden'); showBack();
        ctx.setSub && ctx.setSub('Đợt ôn thi đã kết nối');
        drawFiles();
      }
      function sheetId(u) { const m = String(u || '').match(/spreadsheets\/d\/([-\w]{20,})/); return m ? m[1] : ''; }
      function giuScr(f) { return !!(SCR && SCR.tt && SCR.tt.o === 'dot' && SCR.tt.fileId && sheetId(f.sheetUrl) === SCR.tt.fileId); }   // file đợt này đang chứa script
      function drawFiles() {
        const act = FILES.filter(function (f) { return !f.archived; }), arc = FILES.filter(function (f) { return f.archived; });
        $('otFiles').innerHTML = act.map(function (f) {
          return '<div class="ot-fc"><div class="hd"><div class="ic">📚</div><div style="min-width:0"><div class="nm">' + esc(f.name) + '</div>' +
            '<div class="meta">Thêm ' + esc(f.added || '') + (f.by ? ' · @' + esc(f.by) : '') + '</div>' +
            (parseFloat(SRV) >= 2 && KHO ? '<div class="meta">' + (f.chung ? '✅ Đã kích hoạt' : '⏸ Chưa kích hoạt') + '</div>' : '') +
            (giuScr(f) ? '<div class="meta" style="color:#b4232f">📌 Đang chứa script, chưa xóa file này</div>' : '') + '</div></div>' +
            '<div class="ft"><button class="btn btn-primary btn-sm open" type="button" data-open="' + esc(f.id) + '">Mở</button>' +
            '<a class="btn btn-ghost btn-sm" href="' + esc(f.sheetUrl) + '" target="_blank" rel="noopener" title="Mở Google Sheet">🔗</a>' +
            (f.formUrl ? '<a class="btn btn-ghost btn-sm" href="' + esc(f.formUrl) + '" target="_blank" rel="noopener" title="Mở Google Form">📝</a>' : '') +
            (KHO && !f.chung ? '<button class="btn btn-ghost btn-sm" type="button" data-kh="' + esc(f.id) + '" title="Dùng môn và mã trong wcb_data">✅</button>' : '') +
            '<button class="btn btn-ghost btn-sm" type="button" data-edit="' + esc(f.id) + '" title="Sửa kết nối">⚙️</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-arc="' + esc(f.id) + '" title="Cất gọn (đợt đã xong)">🗄</button></div></div>';
        }).join('') + '<div class="ot-fc add" id="otAddCard"><div style="font-size:28px">＋</div><b>' + (KHO ? 'Thêm đợt ôn thi' : 'Kết nối đợt ôn thi') + '</b><span class="ot-small">' + (KHO ? 'Chỉ cần link Form hoặc Sheet câu trả lời' : 'Dán link Ứng dụng web + mã kết nối') + '</span></div>';
        $('otArc').classList.toggle('hidden', !arc.length);
        $('otArcN').textContent = arc.length;
        $('otArcB').innerHTML = arc.map(function (f) {
          return '<div class="ot-arc-i"><div class="t"><b>' + esc(f.name) + '</b> <small>· cất ngày ' + esc(f.archived) + '</small>' + (giuScr(f) ? ' <small style="color:#b4232f">· 📌 đang chứa script, chưa xóa file này</small>' : '') + '</div>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-open="' + esc(f.id) + '">Mở xem</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-unarc="' + esc(f.id) + '">↩ Lấy ra</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-del="' + esc(f.id) + '" title="Bỏ khỏi thk">🗑</button></div>';
        }).join('');
        let open = false; try { open = localStorage.getItem(STORE_ARC) === '1'; } catch (e) { /* bỏ qua */ }
        $('otArcB').classList.toggle('hidden', !open); $('otArcT').textContent = open ? 'Đóng ▴' : 'Mở ▾';
      }
      $('otArcH').addEventListener('click', function () {
        const open = $('otArcB').classList.toggle('hidden') === false;
        $('otArcT').textContent = open ? 'Đóng ▴' : 'Mở ▾';
        try { localStorage.setItem(STORE_ARC, open ? '1' : '0'); } catch (e) { /* bỏ qua */ }
      });
      async function onFilesClick(e) {
        if (e.target.closest('#otAddCard')) { addDot(); return; }
        const o = e.target.closest('[data-open]'); if (o) { openFile(o.dataset.open); return; }
        const kh = e.target.closest('[data-kh]');
        if (kh) {
          const f = FILES.find(function (x) { return x.id === kh.dataset.kh; });
          if (!await HOI.hoi('Kích hoạt "' + f.name + '" với kho chung trong wcb_data?')) return;
          busy(kh, true, '…');
          try { const r = await WCB.call('ontChuyen', { id: f.id }); FILES = r.files; MON = null; drawFiles(); toast(r.message, 'success'); } catch (er) { toast(er.message, 'error'); busy(kh, false); }
          return;
        }
        const ed = e.target.closest('[data-edit]'); if (ed) { openConn(FILES.find(function (f) { return f.id === ed.dataset.edit; })); return; }
        const a = e.target.closest('[data-arc],[data-unarc]');
        if (a) {
          const on = !!a.dataset.arc;
          if (on && !await HOI.hoi('Cất gọn đợt này? Đợt chuyển xuống ngăn "Đã cất gọn" (vẫn mở xem được).')) return;
          try { const r = await WCB.call('ontArchive', { id: a.dataset.arc || a.dataset.unarc, on: on }); FILES = r.files; drawFiles(); toast(r.message, 'success'); } catch (er) { toast(er.message, 'error'); }
          return;
        }
        const d = e.target.closest('[data-del]');
        if (d) {
          if (!await HOI.hoi('Bỏ đợt này khỏi thk? (file Google Sheet và dữ liệu vẫn giữ nguyên)')) return;
          try { const r = await WCB.call('ontRemoveFile', { id: d.dataset.del }); FILES = r.files; drawFiles(); toast(r.message, 'success'); } catch (er) { toast(er.message, 'error'); }
        }
      }
      $('otFiles').addEventListener('click', onFilesClick);
      $('otArcB').addEventListener('click', onFilesClick);
      $('otAddBtn').addEventListener('click', addDot);

      async function loadFiles() {
        try { const r = await WCB.call('ontFiles'); FILES = r.files || []; SRV = r.version || ''; KHO = !!r.kho; SCR = r.script || null; err(parseFloat(SRV) >= 2.3 ? '' : 'Apps Script wcb-api đang là bản cũ. Hãy dán OnThi.gs 2.3 rồi triển khai Phiên bản mới.'); }
        catch (e) { err(/không hợp lệ/i.test(e.message) ? 'Apps Script wcb-api chưa có OnThi.gs mới (hoặc chưa triển khai phiên bản mới).' : e.message); }
        drawFiles();
        tuKichHoat();
      }
      // wcb_data đã có sẵn môn mà chưa đợt nào kích hoạt: tự kích hoạt nếu chỉ có 1 đợt đang mở.
      // Nhiều đợt thì bấm ✅ Kích hoạt ở từng đợt.
      async function tuKichHoat() {
        const mo = FILES.filter(function (f) { return !f.archived; });
        if (!WCB_LAYOUT.quanTri() || !KHO || mo.length !== 1 || FILES.some(function (f) { return f.chung; })) return;
        toast('Đang kích hoạt "' + mo[0].name + '" với wcb_data, chờ khoảng 1 phút…', 'info');
        try { const r = await WCB.call('ontChuyen', { id: mo[0].id }); FILES = r.files; MON = null; drawFiles(); toast(r.message, 'success'); if (prepOn()) { prepTab(PTAB); prepDot(MID); } }
        catch (er) { err('Chưa kích hoạt được "' + mo[0].name + '" (đợt vẫn chạy kiểu cũ): ' + er.message); }
      }

      /* ================= MÀN 2: 1 ĐỢT ================= */
      function openFile(id) {
        const f = FILES.find(function (x) { return x.id === id; }); if (!f) return;
        CUR = id; SEL = {}; NOBILL = false; FEE = ''; OFF = ''; $('otQ').value = '';
        $('otLowN').classList.add('hidden');
        DUYET = []; CP = []; INFO = null; TPL = null;       // không để lẫn dữ liệu đợt trước
        $('otList').classList.add('hidden'); $('otWork').classList.remove('hidden'); $('otMonScr').classList.add('hidden');
        $('otActList').classList.add('hidden'); $('otActWork').classList.remove('hidden'); showBack();
        $('otSheet').href = f.sheetUrl;
        ctx.setSub && ctx.setSub('📄 ' + f.name + (f.archived ? ' · 🗄 đã cất gọn' : ''));
        doiMid(id);
        $('otDList').innerHTML = $('otSList').innerHTML = '<div class="ot-empty">Đang tải…</div>';
        goTab('duyet');
        return loadAll(!f.archived).then(function () { if (CUR === id && TAB === 'duyet' && INFO && !DUYET.length && CP.length) goTab('hv'); });   // không ai chờ duyệt thì mở luôn Học viên. Mở đợt là tự lấy đăng ký mới (đợt cất gọn chỉ xem)
      }
      $('otBack').addEventListener('click', async function () {
        if (!prepOn()) { showList(); return; }          // đang trong đợt -> về màn đầu
        if (!await dropEdit()) return;
        $('otMonScr').classList.add('hidden'); $(CUR ? 'otWork' : 'otList').classList.remove('hidden');   // đang ở Chuẩn bị -> về màn trước đó
        showBack(); syncMon(); if (CUR) drawAll();
      });
      $('otReload').addEventListener('click', async function () { const b = this; busy(b, true, 'Đang tải…'); await loadAll(true); busy(b, false); });

      // Lấy đăng ký mới từ Data (giữ các ô đã tích). Sheet đang bận thì đọc danh sách sẵn có, không chặn cả trang
      async function docDuyet(moi) {
        if (moi) { try { return await api('duyet', { refresh: true }); } catch (e) { toast('Chưa lấy được đăng ký mới: ' + e.message + ' Bấm ↻ Tải lại để thử lại.', 'error'); } }
        return api('duyet', { refresh: false });
      }
      async function loadAll(refresh) {
        const dot = CUR;
        err('');
        $('otStrip').textContent = 'Đang kết nối tới script của file ôn thi…';
        try {
          const res = await Promise.all([api('info'), docDuyet(refresh), api('list'), api('tpl')]);
          if (CUR !== dot) return;                         // đã chuyển sang đợt khác trong lúc tải
          INFO = res[0]; DUYET = clean(res[1].rows); CP = clean(res[2].rows); TPL = unpackTpl(res[3].tpl || DEF_TPL);
          if (INFO.version !== NEED) err('Script trong file Sheet đang là bản ' + (INFO.version || 'cũ') + '. Hãy dán CapQuyenTaiLieu.gs bản ' + NEED + ' rồi Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới (web cần bản này để dùng đủ tính năng).');
          else if (INFO.gmailLoi) err('Script chưa được phép dùng Gmail nên chưa gửi mail được. Mở Apps Script của file Sheet, chọn hàm choPhepGmail, bấm ▶ Chạy rồi Cho phép. Xong bấm ↻ Tải lại.');
          drawAll();
          loadMon();                                       // số mã còn lại và cảnh báo thiếu mã
        } catch (e) {
          if (CUR !== dot) return;
          $('otStrip').innerHTML = '⚠️ Không kết nối được. <span class="qt-only">Bấm <button class="btn btn-ghost btn-sm" type="button" data-ot-script>🔌 Kết nối script</button> để kiểm tra link và mã kết nối.</span><span class="th-only">Bấm ↻ Tải lại. Vẫn lỗi thì báo quản trị viên.</span>';
          err(e.message);
        }
      }
      function drawAll() { drawStrip(); drawDuyet(); drawList(); if (STU && !$('otMStu').classList.contains('hidden')) openStu(STU, true); }

      function tKey(t) { const m = String(t || '').match(/(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/); return m ? m[3] + m[2] + m[1] + m[4] + m[5] : ''; }
      // Môn đã cấp mà chưa gửi thông tin. Mail chỉ ghi "Đã gửi" ở dòng đầu, nên các dòng khác chỉ tính là
      // chưa gửi khi được cấp SAU lần gửi gần nhất (vd môn loại nhầm, đưa lại Duyệt rồi cấp sau)
      function pendOf(rows) {
        const last = rows.map(function (x) { return /^Đã gửi/.test(x.mail) ? tKey(x.mail) : ''; }).sort().pop();
        return rows.filter(function (x) { return x.tt === 'Đã cấp' && !/^Đã gửi/.test(x.mail) && (!last || tKey(x.xuly) > last); });
      }
      // Các môn đưa vào mail / tin nhắn của 1 học viên: phần chưa gửi, đã gửi hết thì lấy tất cả
      function msgRows(ma) {
        const rows = CP.filter(function (x) { return x.ma === ma; }), p = pendOf(rows);
        return p.length ? p : rows.filter(function (x) { return x.tt === 'Đã cấp'; });
      }
      // Phân loại từng học viên (lượt đăng ký)
      function students() {
        return groupBy(CP).map(function (g) {
          const rows = g[1], cap = rows.filter(function (x) { return x.tt === 'Đã cấp'; });
          const mk = rows.filter(function (x) { return String(x.mail).indexOf('Đã gửi') === 0; }).sort(function (a, b) { return tKey(a.mail) < tKey(b.mail) ? -1 : 1; });
          const old = mk.length ? mk[mk.length - 1].mail : '', pend = pendOf(rows);
          const kind = !cap.length ? 'other' : pend.length ? 'send' : 'sent', sent = kind === 'send' ? '' : old;
          const has = function (tt) { return rows.filter(function (y) { return y.tt === tt; }); }, base = cap.length ? cap : rows;
          return { ma: g[0], rows: rows, cap: cap, pend: pend, loai: has('Loại bỏ'), thu: has('Đã thu hồi'), x: rows[0], bs: billState(rows, function (y) { return y.tt === 'Đã cấp'; }), sent: sent, old: old, zalo: /^Đã gửi Zalo/.test(sent), kind: kind,
            paid: base.some(function (y) { return Number(y.fee) > 0; }), free: base.some(function (y) { return y.fee === 0; }),
            hasBody: (pend.length ? pend : cap).some(function (y) { return String(y.noiDung).trim(); }),
            shareErr: cap.some(function (y) { return /^(Lỗi|Chờ)/.test(y.share); }),
            mailErr: (rows.find(function (y) { return /^Lỗi/.test(y.mail); }) || {}).mail || '' };
        });
      }
      // Tab 🗂: không còn môn nào được cấp, hoặc có ít nhất 1 môn bị loại
      function inOther(s) { return s.kind === 'other' || s.loai.length > 0 || s.thu.length > 0; }
      function drawStrip() {
        const S = students(), n = function (k) { return S.filter(function (s) { return s.kind === k; }).length; };
        $('otStrip').innerHTML = '✉️ Cấp quyền &amp; gửi mail bằng <span class="acc">' + esc(INFO.account || '?') + '</span>' +
          '<span>Hạn mức mail hôm nay còn <b>' + esc(INFO.quota) + '</b></span><button type="button" class="try" data-mtest title="Học viên không nhận được mail? Gửi thư thử để tìm cách gửi tới được">🧪 Thử gửi mail</button>' +
          '<span class="sp"></span><span>📄 ' + esc(INFO.ssName || '') + '</span>';
        const nCho = groupBy(DUYET).length, hv = n('send') + n('sent');
        $('otNDuyet').textContent = nCho; $('otNDuyet').classList.toggle('hot', nCho > 0);
        $('otNHv').textContent = n('send') ? n('send') + ' chưa gửi / ' + hv : hv; $('otNHv').classList.toggle('hot', n('send') > 0);
        $('otNOther').textContent = S.filter(inOther).length;
      }

      /* ---------- Tabs ---------- */
      function goTab(tab) {   // duyet | hv | other
        TAB = tab; SEL = {}; FEE = ''; OFF = '';
        document.querySelectorAll('#otTabs [data-tab]').forEach(function (x) { x.classList.toggle('on', x.dataset.tab === tab); });
        $('otPDuyet').classList.toggle('hidden', tab !== 'duyet');
        $('otPList').classList.toggle('hidden', tab === 'duyet');
        drawList();
      }
      $('otTabs').addEventListener('click', function (e) { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });
      $('otWork').addEventListener('click', function (e) { const b = e.target.closest('[data-goto]'); if (b) { if (b.dataset.goto === 'hv') goTab('hv'); else openPrep(b.dataset.goto, CUR); } });
      // Danh sách môn luôn là của đợt đang xem: đợt ở màn Chuẩn bị, hoặc đợt đang mở (cửa sổ Cấp tay có thể vừa chọn đợt khác)
      function syncMon() { const d = prepOn() ? PDOT : CUR; if (d && (MID !== d || !MON)) { doiMid(d); loadMon(); } }

      /* ---------- 🧾 DUYỆT ---------- */
      function drawDuyet() {
        const nLoai = DUYET.filter(function (x) { return x.loai; }).length, nCap = DUYET.length - nLoai;
        $('otDSum').innerHTML = DUYET.length ? 'Sẽ cấp <b>' + nCap + '</b> môn · Loại bỏ <b>' + nLoai + '</b> môn · ' + groupBy(DUYET).length + ' lượt đăng ký' : '';
        $('otCap').disabled = !DUYET.length;
        drawAuto(); drawLow();
        nbBtn('otPDuyet', 0);
        if (!DUYET.length) { $('otLow').classList.add('hidden'); $('otDList').innerHTML = '<div class="ot-empty"><div class="big">✅</div>Không có học viên hợp lệ nào chờ cấp.<br>Có đăng ký mới thì bấm <b>↻ Tải lại</b> ở góc trên.</div>'; return; }
        const G = groupBy(DUYET).map(function (g) { return { ma: g[0], rows: g[1], bs: billState(g[1], function (r) { return !r.loai; }) }; });
        const miss = G.filter(function (g) { return g.bs === 'miss'; }).length;
        nbBtn('otPDuyet', miss);
        $('otDList').innerHTML = G.filter(function (g) { return !NOBILL || !miss || g.bs === 'miss'; }).map(function (o) {
          const g = [o.ma, o.rows], x = g[1][0];
          return '<div class="ot-g' + (o.bs === 'miss' ? ' nobill' : '') + '"><div class="ot-gh"><b>' + esc(x.zalo || '(không tên)') + '</b><span>' + esc(x.gmail) + '</span><span>📞 ' + esc(x.sdt) + '</span>' +
            (x.khoa ? '<span>Khóa ' + esc(x.khoa) + '</span>' : '') + '<span>🕒 ' + esc(x.time) + '</span><span class="sp"></span>' +
            billChip(o.bs, x) + '<button class="btn btn-ghost btn-sm" type="button" data-ed="' + esc(x.ma) + '" title="Sửa thông tin học viên">✏️ Sửa</button></div>' +
            (o.bs === 'miss' ? billBox(x) : '') +
            (x.note ? '<div class="ot-r" style="grid-template-columns:1fr"><span class="note">💬 ' + esc(x.note) + '</span></div>' : '') +
            g[1].map(function (r) {
              return '<label class="ot-r' + (r.loai ? ' out' : '') + '"><input type="checkbox" data-tick="' + esc(r.ma) + '|' + r.stt + '"' + (r.loai ? ' checked' : '') + ' title="Tích = Loại bỏ, không cấp môn này">' +
                '<span><span class="mon' + (r.fee === 0 ? ' ot-free' : '') + '">' + esc(r.mon) + '</span>' + feeNote(r) + '</span><span>' + (r.loai ? '<span class="ot-chip bad">Loại bỏ</span>' : '<span class="ot-chip ok">Sẽ cấp</span>') + '</span></label>';
            }).join('') + '</div>';
        }).join('') + '<div class="ot-small" style="margin-top:6px">Tích ô = <b>Loại bỏ</b> môn đó (ghi luôn vào sheet Duyệt). Lỡ loại nhầm: vào mục 🚫 Đã loại, bấm ↩ Đưa lại Duyệt. Học viên trùng đã được tự loại, không hiện ở đây.</div>';
      }
      // Ô "Gửi mail ngay sau khi cấp" (máy nhớ lựa chọn)
      try { $('otAuto').checked = localStorage.getItem(STORE_MAIL) !== '0'; } catch (e) { $('otAuto').checked = true; }
      $('otAuto').addEventListener('change', function () { try { localStorage.setItem(STORE_MAIL, this.checked ? '1' : '0'); } catch (e) { /* bỏ qua */ } drawAuto(); });
      function capMas() { return groupBy(DUYET.filter(function (x) { return !x.loai; })).map(function (g) { return g[0]; }); }
      function drawAuto() {
        const on = $('otAuto').checked, nMon = DUYET.filter(function (x) { return !x.loai; }).length, nHv = capMas().length;
        $('otCap').textContent = (on ? '✅ Duyệt và gửi mail' : '✅ Duyệt, chưa gửi mail') + (nMon ? ' (' + nMon + ' môn, ' + nHv + ' bạn)' : '');
      }
      // Cảnh báo môn không đủ mã kích hoạt cho danh sách đang chờ
      function drawLow() {
        const need = {}, L = [];
        DUYET.forEach(function (x) { if (!x.loai) need[x.stt] = (need[x.stt] || 0) + 1; });
        if (MON && MID === CUR) MON.forEach(function (m) { const left = m.codes - m.used; if (m.codes && need[m.stt] > left) L.push('<b>' + esc(m.tenWeb || m.tenDK) + '</b> còn ' + left + ' mã, cần ' + need[m.stt]); });
        $('otLow').classList.toggle('hidden', !L.length);
        $('otLow').innerHTML = L.length ? '🔑 Thiếu mã kích hoạt: ' + L.join(' · ') + '. <button type="button" data-goto="mon">Thêm mã</button><span class="th-only">Báo quản trị viên thêm mã trước khi duyệt.</span>' : '';
      }
      $('otDList').addEventListener('click', function (e) {
        const b = e.target.closest('[data-ed]'); if (b) { e.preventDefault(); openEdit(b.dataset.ed); }
      });

      /* ---------- 🧾 BILL ---------- */
      let NOBILL = false;                 // đang lọc "chưa có bill"
      const BDRAFT = {};                  // số tiền đang gõ dở: { mã đăng ký: { amt } }
      let BILL_MA = '';                   // học viên đang mở ở cửa sổ xem bill
      function hasBill(b) { b = String(b || '').trim(); return !!b && b !== 'Cấp tay'; }
      // miss: có môn tính phí mà chưa có bill · ok: đã có bill · free: toàn môn miễn phí · unk: chưa rõ học phí · none: không còn môn nào được cấp
      function billState(rows, isOn) {
        const on = rows.filter(isOn);
        if (!on.length) return 'none';
        const bill = rows.some(function (r) { return hasBill(r.bill); });
        if (on.some(function (r) { return Number(r.fee) > 0; })) return bill ? 'ok' : 'miss';
        if (on.every(function (r) { return r.fee === 0; })) return 'free';
        return bill ? 'ok' : 'unk';
      }
      function feeNote(r) { return Number(r.fee) > 0 ? ' <span class="ot-small">' + Number(r.fee) + 'k</span>' : r.fee === 0 ? ' <span class="ot-small">Miễn phí</span>' : ''; }
      /* Ô bill trong Sheet = "link hoặc ghi chú | Đã chuyển 120.000đ" (thiếu phần nào thì bỏ phần đó) */
      function parseBill(b) {
        b = String(b || '').trim(); if (b === 'Cấp tay') b = '';
        const m = b.match(/(?:^|\s*\|\s*)Đã chuyển ([\d.]+)đ$/);
        return { txt: m ? b.slice(0, m.index).trim() : b, amt: m ? Number(m[1].replace(/\./g, '')) : 0 };
      }
      function vnd(n) { return Number(n || 0).toLocaleString('vi-VN') + 'đ'; }
      // ✏️ Quy tắc gõ tiền: 120 = 120.000đ · 120k = 120.000đ · 120000 hoặc 120.000 = 120.000đ
      function toMoney(t) {
        t = String(t || '').trim().toLowerCase().replace(/\s|vnđ|vnd|đ/g, '');
        if (!/^\d[\d.,]*k?$/.test(t)) return 0;
        const n = Number(t.replace(/\D/g, ''));
        return /k$/.test(t) || n < 10000 ? n * 1000 : n;
      }
      function joinBill(txt, amt) { return [String(txt || '').trim(), amt ? 'Đã chuyển ' + vnd(amt) : ''].filter(Boolean).join(' | '); }
      function rowsOf(ma) { return DUYET.filter(function (y) { return y.ma === ma && !y.loai; }).concat(CP.filter(function (y) { return y.ma === ma && y.tt === 'Đã cấp'; })); }
      function feeSum(ma) { return rowsOf(ma).reduce(function (a, r) { return a + (Number(r.fee) > 0 ? Number(r.fee) * 1000 : 0); }, 0); }
      function amtChip(ma, amt) {
        if (!amt) return '';
        const lack = feeSum(ma) - amt;
        return '<span class="ot-chip ' + (lack > 0 ? 'wait' : 'ok') + '">💰 ' + vnd(amt) + (lack > 0 ? ' · thiếu ' + vnd(lack) : '') + '</span>';
      }
      function billChip(bs, x) {
        if (bs === 'free') return '<span class="ot-chip free">🎁 Miễn phí</span>';
        if (bs === 'miss') return '<span class="ot-chip miss">⚠ Chưa có bill</span>';
        return billHtml(x) + (bs === 'none' ? '' : ' <button class="btn btn-ghost btn-sm" type="button" data-view="' + esc(x.ma) + '" title="Xem bill, điền số tiền">' + (parseBill(x.bill).amt ? '✏️ Sửa tiền' : '💰 Điền tiền') + '</button>');
      }
      function moneyHint(v) { const n = toMoney(v); return n ? '= ' + vnd(n) : String(v || '').trim() ? 'chưa đúng số tiền' : ''; }
      function billBox(x) {
        const p = parseBill(x.bill), d = BDRAFT[x.ma] || { amt: p.amt ? p.amt.toLocaleString('vi-VN') : '' }, fee = feeSum(x.ma);
        return '<div class="ot-bill" data-bill="' + esc(x.ma) + '"><label class="amt">💰 Số tiền <input data-bamt inputmode="numeric" maxlength="14" value="' + esc(d.amt) + '" placeholder="' + (fee ? 'vd ' + fee / 1000 : 'vd 120') + '" title="Gõ 120 = 120.000đ"><span data-bhint>' + esc(moneyHint(d.amt)) + '</span></label>' +
          '<button class="btn btn-primary btn-sm" type="button" data-bsave>💾 Lưu</button></div>';
      }
      function nbBtn(box, n) {   // nút lọc "chưa có bill"
        const b = $(box).querySelector('[data-nobill]');
        b.classList.toggle('hidden', !n); b.classList.toggle('on', NOBILL && n > 0);
        b.textContent = '⚠ ' + n + ' bạn có phí chưa có bill' + (NOBILL ? ' · bấm để xem tất cả' : '');
      }
      async function saveBill(ma, bill, btn) {
        busy(btn, true, 'Đang lưu…');
        try {
          const r = await api('billSet', { ma: ma, bill: bill });
          [DUYET, CP].forEach(function (L) { L.forEach(function (y) { if (y.ma === ma) y.bill = r.bill; }); });
          delete BDRAFT[ma];
          toast(r.message, 'success'); drawAll();
          if (BILL_MA === ma && !$('otMBill').classList.contains('hidden')) $('otMBill').classList.add('hidden');
        } catch (er) { toast(needNew(er), 'error'); busy(btn, false); }
      }
      /* ---------- Cửa sổ xem bill ngay trong web ---------- */
      function driveId(u) { const m = u.match(/[?&]id=([\w-]{10,})/) || u.match(/\/d\/([\w-]{10,})/); return m ? m[1] : ''; }
      function openBill(ma) {
        const x = DUYET.concat(CP).find(function (y) { return y.ma === ma; }); if (!x) return;
        BILL_MA = ma;
        const L = links(x.bill), p = parseBill(x.bill), fee = feeSum(ma);
        $('otBTitle').textContent = '🧾 Bill của ' + (x.zalo || x.gmail);
        $('otBInfo').innerHTML = (fee ? '<span>Học phí cần đóng: <b>' + vnd(fee) + '</b></span>' : '') + (p.amt ? amtChip(ma, p.amt) : '<span class="ot-small">Chưa điền số tiền.</span>') +
          '<span style="flex:1"></span>' + L.map(function (u, i) { return '<a class="btn btn-ghost btn-sm" href="' + esc(u) + '" target="_blank" rel="noopener">↗ Mở tab mới' + (L.length > 1 ? ' ' + (i + 1) : '') + '</a>'; }).join('');
        $('otBBox').innerHTML = billBox(x);
        $('otBView').innerHTML = (L.map(function (u) {
          const id = driveId(u);
          return id ? '<iframe src="https://drive.google.com/file/d/' + esc(id) + '/preview" title="Ảnh bill" allow="autoplay"></iframe>' : '<div class="ot-small">Link này không phải Google Drive, web không xem trực tiếp được. Bấm ↗ Mở tab mới.</div>';
        }).join('') || '<div class="ot-empty">Học viên chưa gửi ảnh bill.</div>') +
          (L.some(driveId) ? '<div class="ot-small">Không thấy ảnh? Trình duyệt cần đăng nhập gmail có quyền xem file bill.</div>' : '');
        $('otMBill').classList.remove('hidden');
      }
      function amtOf(w) {   // số tiền trong ô; -1 = gõ sai
        const v = w.querySelector('[data-bamt]').value.trim(); return !v ? 0 : toMoney(v) || -1;
      }
      ['otDList', 'otSInfo', 'otMBill'].forEach(function (id) {
        const box = $(id);
        box.addEventListener('click', async function (e) {
          const op = e.target.closest('[data-view]');
          if (op) { e.preventDefault(); openBill(op.dataset.view); return; }
          const w = e.target.closest('[data-bill]'); if (!w) return;
          const sv = e.target.closest('[data-bsave]'); if (!sv) return;
          const ma = w.dataset.bill, inp = w.querySelector('[data-bamt]'), amt = amtOf(w);
          if (amt < 0) { toast('Số tiền chưa đúng. Ví dụ gõ 120 = 120.000đ.', 'error'); inp.focus(); return; }
          const cur = DUYET.concat(CP).find(function (y) { return y.ma === ma; }), p = parseBill(cur && cur.bill);
          if (!amt) {
            if (!p.amt) { toast('Hãy điền số tiền. Ví dụ gõ 120 = 120.000đ.', 'error'); inp.focus(); return; }
            if (!await HOI.hoi('Xóa số tiền của học viên này?' + (p.txt ? ' Bill học viên gửi vẫn được giữ.' : ''))) return;
          }
          saveBill(ma, joinBill(p.txt, amt), sv);   // p.txt = link bill học viên gửi, luôn giữ nguyên
        });
        box.addEventListener('input', function (e) {
          const w = e.target.closest('[data-bill]'); if (!w) return;
          const am = w.querySelector('[data-bamt]').value;
          BDRAFT[w.dataset.bill] = { amt: am };
          w.querySelector('[data-bhint]').textContent = moneyHint(am);
        });
        box.addEventListener('keydown', function (e) { const w = e.target.closest('[data-bill]'); if (w && e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); w.querySelector('[data-bsave]').click(); } });
      });
      ['otPDuyet', 'otPList'].forEach(function (id) {
        $(id).querySelector('[data-nobill]').addEventListener('click', function () { NOBILL = !NOBILL; drawDuyet(); drawList(); });
      });
      $('otDList').addEventListener('change', async function (e) {
        const cb = e.target.closest('[data-tick]'); if (!cb) return;
        const p = cb.dataset.tick.split('|'), stt = Number(p.pop()), ma = p.join('|');
        const row = DUYET.find(function (x) { return x.ma === ma && x.stt === stt; }); if (!row) return;
        row.loai = cb.checked; drawDuyet();
        try { await api('tick', { items: [{ ma: ma, stt: stt, on: row.loai }] }); }
        catch (er) { row.loai = !row.loai; drawDuyet(); toast(er.message, 'error'); }
      });
      $('otCap').addEventListener('click', async function () {
        const nLoai = DUYET.filter(function (x) { return x.loai; }).length, nCap = DUYET.length - nLoai;
        const mb = groupBy(DUYET).filter(function (g) { return billState(g[1], function (r) { return !r.loai; }) === 'miss'; }).map(function (g) { return g[1][0].zalo || g[1][0].gmail; });
        if (!DUYET.length) { toast('Chưa có môn nào chờ cấp.', 'error'); return; }
        // Cấp mã: không hiện hộp hỏi, ấn thêm lần nữa vào nút là làm
        const auto = $('otAuto').checked && nCap > 0, mas = capMas();
        const canh = mb.length ? '⚠ ' + mb.length + ' bạn chưa có bill · ' : '';
        if (!HOI.lanNua(this, canh + 'Ấn lần nữa để ' + (nCap ? 'cấp ' + nCap + ' môn' : 'loại ' + nLoai + ' môn') + (auto ? ' và gửi mail ' + mas.length + ' bạn' : ''), [nCap, nLoai, mb.length, auto, mas.join()].join())) return;
        const b = this, dot = CUR; busy(b, true, 'Đang cấp… (có thể mất 1 phút)');
        $('otAuto').disabled = true;
        let xong = '';
        try {
          const r = await api('cap', { expect: { cap: nCap, loai: nLoai } });
          xong = r.message;
          await loadAll();
          if (CUR !== dot) return;                         // đã rời đợt này: không gửi mail tiếp, học viên vẫn ở phần Chưa gửi
          const tab = nCap ? 'hv' : 'other';
          if (auto) {
            const S = students().filter(function (s) { return s.kind === 'send' && mas.indexOf(s.ma) >= 0; });
            const ok = S.filter(function (s) { return !s.shareErr; }), giu = S.length - ok.length;
            if (ok.length) {
              b.textContent = 'Đang gửi ' + ok.length + ' mail…';
              const m = await mailNow(ok);
              xong += '\n\n' + m.message;
              await loadAll();
              if (CUR !== dot) return;
            }
            if (giu) xong += '\n\n⚠ Chưa gửi mail cho ' + giu + ' bạn vì tài liệu chia sẻ bị lỗi. Các bạn này nằm trên cùng mục 👥 Học viên.';
          } else if (nCap) xong += '\n\nChưa gửi mail. Học viên vừa cấp nằm trên cùng mục 👥 Học viên.';
          goTab(tab); HOI.bao(xong);
        } catch (er) {
          if (xong) { if (CUR === dot) { await loadAll(); goTab('hv'); } HOI.bao('Đã cấp nhưng chưa gửi xong mail.\n' + er.message + '\n\nXem mục 👥 Học viên để gửi lại.'); }
          else toast(er.message, 'error');
        } finally { busy(b, false); $('otAuto').disabled = false; drawAuto(); }
      });

      /* ---------- 👥 HỌC VIÊN (chưa gửi trên cùng, rồi đã gửi) / 🚫 ĐÃ LOẠI ---------- */
      function readyMail() { return students().filter(function (s) { return s.kind === 'send' && !s.shareErr; }); }   // tài liệu lỗi: chia sẻ lại xong mới gửi
      function drawList() {
        if (TAB === 'duyet') return;
        $('otSendActs').classList.toggle('hidden', TAB !== 'hv');
        const S = students();
        const nErr = S.filter(function (s) { return s.kind === 'send' && s.shareErr; }).length;
        $('otShare').textContent = '🔁 Chia sẻ lại tài liệu lỗi' + (nErr ? ' (' + nErr + ')' : ''); $('otShare').classList.toggle('hidden', !nErr);
        const nReady = readyMail().length;
        $('otMailAll').textContent = '✉️ Gửi ' + nReady + ' bạn chưa gửi'; $('otMailAll').classList.toggle('hidden', !nReady || OFF === 'mail');
        $('otAgain').classList.toggle('hidden', TAB !== 'hv' || OFF !== 'mail');

        const q = $('otQ').value.trim();
        const miss = TAB === 'hv' ? S.filter(function (s) { return s.kind !== 'other' && s.bs === 'miss'; }).length : 0;
        nbBtn('otPList', miss);
        const inTab = S.filter(function (s) { return TAB === 'other' ? inOther(s) : s.kind !== 'other'; });
        const FL = { paid: function (s) { return s.paid; }, free: function (s) { return s.free; }, unk: function (s) { return !s.paid && !s.free; } };
        const OL = { send: function (s) { return s.kind === 'send'; }, mail: function (s) { return s.kind === 'sent' && !s.zalo; }, zalo: function (s) { return s.kind === 'sent' && s.zalo; }, loai: function (s) { return s.loai.length > 0; }, thu: function (s) { return s.thu.length > 0; } };
        const fb = function (k, v, t, fn) { const n = fn ? inTab.filter(fn).length : inTab.length, on = (k === 'fee' ? FEE : OFF) === v && (v || !(FEE || OFF)); return !n && !on && v !== '' ? '' : '<button type="button" data-' + k + '="' + v + '" class="' + (on ? 'on' : '') + (v ? '' : ' all') + '">' + t + ' <b>' + n + '</b></button>'; };
        $('otFl').innerHTML = fb('fee', '', 'Tất cả') + (TAB === 'other' ? fb('off', 'loai', '🗂 Loại khi duyệt', OL.loai) + fb('off', 'thu', '🚫 Đã thu hồi quyền', OL.thu) : fb('off', 'send', '📤 Chưa gửi', OL.send) + fb('off', 'mail', '✉️ Đã gửi mail', OL.mail) + fb('off', 'zalo', '💬 Đã gửi Zalo', OL.zalo)) +
          fb('fee', 'paid', '💰 Có phí', FL.paid) + fb('fee', 'free', '🎁 Miễn phí', FL.free) + fb('fee', 'unk', '❔ Chưa rõ học phí', FL.unk);
        const list = inTab.filter(function (s) {
          if (FEE && !FL[FEE](s)) return false;
          if (OFF && !OL[OFF](s)) return false;
          if (NOBILL && miss && s.bs !== 'miss') return false;
          if (q && !TIM.khop(s.rows.map(function (x) { return [x.zalo, x.gmail, x.sdt, x.mon, x.code, x.ma].join(' '); }).join(' '), q)) return false;
          return true;
        }).reverse();   // mới nhất lên trên
        if (TAB === 'hv') list.sort(function (a, b) { return (a.kind === 'sent') - (b.kind === 'sent'); });   // chưa gửi lên đầu
        const canSel = function (s) { return TAB !== 'other' || s.loai.length > 0; };
        SHOW = list.map(function (s) { return s.ma; }); PICK = list.filter(canSel).map(function (s) { return s.ma; });
        $('otAgain').textContent = '✉️ Gửi lại ' + list.length + ' bạn'; $('otAgain').disabled = !list.length;
        if (!list.length) {
          $('otSList').innerHTML = '<div class="ot-empty"><div class="big">📭</div>' + (q || FEE || OFF ? 'Không có học viên nào khớp.' : TAB === 'hv' ? 'Chưa có học viên nào được cấp.' : 'Không có học viên bị loại / thu hồi.') + '</div>';
          drawSel(); return;
        }
        $('otSList').innerHTML = '<div class="ot-st head"><input type="checkbox" data-selall title="Tích / bỏ tích tất cả các bạn đang hiện"><span>Học viên</span><span>Môn đăng ký</span><span style="text-align:right">Trạng thái</span></div>' +
          list.map(function (s) {
            const x = s.x;
            const st = TAB !== 'other' && s.kind === 'sent' ? (s.zalo ? '<span class="ot-chip zalo">💬 ' + esc(s.sent.replace(/^Đã gửi Zalo/, 'Đã gửi Zalo')) + '</span>' : '<span class="ot-chip ok">✉️ ' + esc(s.sent) + '</span>')
              : TAB !== 'other' && s.kind === 'send' ? (s.old ? '<span class="ot-chip wait" title="' + esc(s.old) + '">Có ' + s.pend.length + ' môn mới</span>' : '') + (s.hasBody ? '<span class="ot-chip wait">✏️ Đã soạn riêng</span>' : '<span class="ot-chip gray">Theo mẫu</span>')
              : '<span class="ot-chip gray">' + esc(s.rows.map(function (y) { return y.tt; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ')) + '</span>';
            return '<div class="ot-st' + (s.bs === 'miss' ? ' nobill' : '') + '" data-stu="' + esc(s.ma) + '">' +
              (canSel(s) ? '<input type="checkbox" data-sel="' + esc(s.ma) + '"' + (SEL[s.ma] ? ' checked' : '') + ' title="Chọn">' : '<span></span>') +
              '<div class="who"><b>' + esc(x.zalo || '(không tên)') + (/^TAY/.test(s.ma) ? ' <span class="ot-chip" title="Cấp tay, không qua Form">✋ cấp tay</span>' : '') + '</b><span>' + esc(x.gmail) + '</span><span>📞 ' + esc(x.sdt) + ' · 🕒 ' + esc(x.time) + '</span></div>' +
              '<div>' + monGroups(s.rows) + '</div>' +
              '<div class="stt">' + st + (TAB === 'hv' && s.kind === 'send' ? '<button class="ot-send1" type="button" data-mail="' + esc(s.ma) + '" title="Gửi luôn ' + (s.hasBody ? 'nội dung đã soạn' : 'theo mẫu') + '. Muốn sửa trước thì bấm vào học viên">✉️ Gửi mail</button>' : '') +
                (TAB === 'other' && s.thu.length ? '<span class="ot-small">' + esc(s.thu[0].share.replace(/ \(.*$/, '')) + '</span>' : '') + (TAB === 'other' && s.loai.length ? '<button class="ot-back" type="button" data-back="' + esc(s.ma) + '" title="Đưa ' + s.loai.length + ' môn đã loại trở lại Chờ duyệt">↩ Đưa lại Duyệt</button>' : '') + (s.bs === 'miss' ? '<span class="ot-chip miss">⚠ Chưa có bill</span>' : '') + (s.shareErr ? '<span class="ot-chip bad">📂 Lỗi chia sẻ</span>' : '') + (s.mailErr ? '<span class="ot-chip bad" title="' + esc(s.mailErr) + '">Lỗi mail</span>' : '') + '</div></div>';
          }).join('');
        drawSel();
      }
      // Các môn của 1 học viên, chia 2 hàng Có phí / Miễn phí
      function monGroups(rows) {
        return [['💰 Có phí', function (y) { return Number(y.fee) > 0; }], ['🎁 Miễn phí', function (y) { return y.fee === 0; }], ['❔ Chưa rõ', function (y) { return !(Number(y.fee) > 0) && y.fee !== 0; }]].map(function (g) {
          const L = rows.filter(g[1]); if (!L.length) return '';
          return '<div class="ot-mg"><small>' + g[0] + '</small><div class="ot-mons">' + L.map(function (y) {
            return '<span class="ot-mon' + (y.fee === 0 ? ' ot-free' : '') + (y.tt !== 'Đã cấp' ? ' off' : /^(Lỗi|Chờ)/.test(y.share) ? ' err' : '') + '" title="' + esc(y.mon + (y.share ? ' · ' + y.share : '')) + '">' + esc(short(y.mon.replace(/^Hệ đại trà:\s*/, 'HĐT: ').replace(/^Chất lượng cao:\s*/, 'CLC: '), 38)) + '</span>';
          }).join('') + '</div></div>';
        }).join('');
      }
      $('otFl').addEventListener('click', function (e) {
        const b = e.target.closest('button'); if (!b) return;
        SEL = {};
        if (b.dataset.off) OFF = OFF === b.dataset.off ? '' : b.dataset.off;
        else if (b.dataset.fee) FEE = FEE === b.dataset.fee ? '' : b.dataset.fee; else { FEE = ''; OFF = ''; }
        drawList();
      });
      $('otQ').addEventListener('input', drawList);
      $('otSList').addEventListener('click', function (e) {
        if (e.target.closest('[data-sel]')) return;
        const bk = e.target.closest('[data-back]'); if (bk) { backDuyet(loaiOf([bk.dataset.back]), bk); return; }
        const ml = e.target.closest('[data-mail]'); if (ml) { sendMail([ml.dataset.mail], ml); return; }
        const r = e.target.closest('[data-stu]'); if (r) openStu(r.dataset.stu);
      });
      $('otSList').addEventListener('change', function (e) {
        if (e.target.closest('[data-selall]')) {
          const on = e.target.checked;
          PICK.forEach(function (m) { if (on) SEL[m] = 1; else delete SEL[m]; });
          drawList(); return;
        }
        const cb = e.target.closest('[data-sel]'); if (!cb) return;
        if (cb.checked) SEL[cb.dataset.sel] = 1; else delete SEL[cb.dataset.sel];
        drawSel();
      });
      let SHOW = [], PICK = [];   // các bạn đang hiện trong danh sách (theo bộ lọc) · các bạn tích được
      function drawSel() {
        const n = Object.keys(SEL).length;
        const L = students().filter(function (s) { return SEL[s.ma]; }), co = function (f) { return TAB === 'hv' && L.some(f); };
        const hien = function (id, on) { $(id).classList.toggle('hidden', !on); };
        // Chỉ hiện nút dùng được với các bạn đang chọn
        hien('otSel', n && TAB !== 'duyet'); hien('otSelBack', TAB === 'other'); hien('otSelKick', TAB === 'hv');
        hien('otSelMail', co(function (s) { return s.kind === 'send'; })); hien('otSelMark', co(function (s) { return s.kind === 'send'; }));
        hien('otSelFill', co(function (s) { return s.kind === 'send' && s.hasBody; })); hien('otSelUndo', co(function (s) { return s.kind === 'sent'; })); hien('otSelAgain', co(function (s) { return s.kind === 'sent'; }));
        const all = document.querySelector('#otSList [data-selall]'), nP = PICK.filter(function (m) { return SEL[m]; }).length;
        if (all) { all.checked = nP > 0 && nP === PICK.length; all.indeterminate = nP > 0 && nP < PICK.length; }
        $('otSelAgain').textContent = '✉️ Gửi lại ' + L.filter(function (s) { return s.kind === 'sent'; }).length + ' mail đã tích';
        $('otSelN').textContent = 'Đã chọn ' + n + ' học viên';
      }
      /* ---------- ↩ ĐƯA MÔN ĐÃ LOẠI TRỞ LẠI DUYỆT ---------- */
      function loaiOf(mas) { return CP.filter(function (x) { return mas.indexOf(x.ma) >= 0 && x.tt === 'Loại bỏ'; }); }
      async function backDuyet(rows, btn) {
        if (!rows.length) return;
        const ten = groupBy(rows).map(function (g) { return g[1][0].zalo || g[1][0].gmail; });
        if (!await HOI.hoi('Đưa ' + rows.length + ' môn của ' + ten.slice(0, 6).join(', ') + (ten.length > 6 ? '…' : '') + ' trở lại Duyệt?\nChưa cấp ngay: bạn kiểm tra rồi bấm ✅ Duyệt.')) return;
        busy(btn, true, 'Đang đưa lại…');
        try {
          const r = await api('unLoai', { items: rows.map(function (x) { return { row: x.row, ma: x.ma, stt: x.stt }; }) });
          SEL = {}; closeM(true);
          if (r.ket && r.ket.length) HOI.bao(r.message); else toast(r.message, 'success');
          await loadAll();
          if (r.n) { NOBILL = false; drawDuyet(); goTab('duyet'); }
        } catch (er) { toast(needNew(er), 'error'); }
        busy(btn, false);
      }
      $('otSelBack').addEventListener('click', function () { backDuyet(loaiOf(Object.keys(SEL)), this); });
      $('otSelClear').addEventListener('click', function () { SEL = {}; drawList(); });
      // Gửi mail: bạn nào chưa soạn riêng thì tự lấy theo mẫu
      async function mailNow(S, lai) {
        const items = [];
        S.forEach(function (s) { if (!s.hasBody) mailItems(s.ma, buildMsg(s.ma, TPL || DEF_TPL)).forEach(function (x) { items.push(x); }); });
        if (items.length) await api('mailSet', { items: items });
        return api('mail', { mas: S.map(function (s) { return s.ma; }), lai: !!lai });
      }
      function mailMoi() {   // script đã đủ bản 3.4 chưa (gửi lại, gửi thử)
        if (parseFloat(INFO && INFO.version) >= 3.5) return true;
        HOI.bao('Phần này cần CapQuyenTaiLieu.gs bản ' + NEED + ' trong file Sheet của đợt. Dán bản mới, chạy hàm choPhepGmail, rồi Triển khai → Phiên bản mới.'); return false;
      }
      async function sendMail(mas, btn, lai) {
        if (lai && !mailMoi()) return false;
        const S = students().filter(function (s) { return s.kind === (lai ? 'sent' : 'send') && mas.indexOf(s.ma) >= 0; });
        if (!S.length) return false;
        const n = function (f) { return S.filter(f).length; }, rieng = n(function (s) { return s.hasBody; }), loi = n(function (s) { return s.shareErr; }), miss = n(function (s) { return s.bs === 'miss'; });
        if (!await HOI.hoi((lai ? 'Gửi LẠI mail cho ' : 'Gửi mail cho ') + (S.length === 1 ? (S[0].x.zalo || '') + ' (' + S[0].x.gmail + ')' : S.length + ' học viên') + '?\nGửi bằng ' + (INFO && INFO.account) + ', hạn mức còn ' + (INFO && INFO.quota) + ' mail hôm nay.\n' +
          (rieng ? rieng + ' bạn dùng nội dung đã soạn riêng, ' + (S.length - rieng) + ' bạn lấy theo mẫu.' : 'Nội dung lấy theo mẫu.') +
          (lai ? '\nMail tự có thêm dòng: "' + (INFO.guiLai || '') + '"' : '') +
          (miss ? '\n⚠ ' + miss + ' bạn có môn tính phí mà chưa có bill.' : '') + (loi ? '\n⚠ ' + loi + ' bạn đang lỗi chia sẻ tài liệu, có thể chưa mở được link.' : ''))) return false;
        busy(btn, true, 'Đang gửi…');
        try { const r = await mailNow(S, lai); HOI.bao(r.message); SEL = {}; await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(btn, false);
        return true;
      }
      /* ---------- 🧪 THỬ GỬI MAIL: 4 thư thử, bấm số thư nhận được là web nhớ cách gửi ---------- */
      // ✏️ Có thể sửa: câu trả lời cho từng kết quả
      const TE_KQ = {
        2: 'Cách gửi mới chạy tốt, web đã nhớ cách này. Giờ vào 👥 Học viên → lọc ✉️ Đã gửi mail → bấm Gửi lại cho các bạn chưa nhận được.',
        3: 'Mail có trang trí bị chặn, mail chỉ có chữ thì tới. Web đã chuyển sang gửi mail chỉ có chữ. Giờ vào 👥 Học viên → lọc ✉️ Đã gửi mail → bấm Gửi lại.',
        4: 'Mail bị chặn vì có link (tài liệu hoặc nhóm Zalo). Bạn báo lại kết quả này để đổi link trong mẫu mail. Tạm thời gửi học viên bằng 📋 Sao chép gửi Zalo.',
        1: 'Mail ngắn tới được, mail có nội dung bị chặn. Bạn báo lại kết quả này để viết lại mẫu mail. Tạm thời gửi học viên bằng 📋 Sao chép gửi Zalo.',
        0: 'Thư ngắn nhất cũng không tới, vậy gmail gửi đang bị Google hạn chế. Cần đổi sang gmail khác để gửi. Tạm thời gửi học viên bằng 📋 Sao chép gửi Zalo.'
      };
      function teKq(t, ok) { const k = $('otTeKq'); k.textContent = t || ''; k.className = 'ot-te-kq' + (ok ? ' ok' : '') + (t ? '' : ' hidden'); }
      function teMark(v) { $('otTeAsk').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.te === v); }); }
      $('otStrip').addEventListener('click', function (e) {
        if (!e.target.closest('[data-mtest]') || !mailMoi()) return;
        teKq(''); teMark('');
        if (!$('otTeTo').value) { try { $('otTeTo').value = localStorage.getItem('thk_ot_test') || ''; } catch (er) { /* bỏ qua */ } }
        $('otMTest').classList.remove('hidden'); $('otTeTo').focus();
      });
      $('otTeGo').addEventListener('click', async function () {
        const to = $('otTeTo').value.trim().toLowerCase(), b = this;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { toast('Gmail nhận thư thử chưa đúng.', 'error'); return; }
        if (INFO && to === String(INFO.account || '').toLowerCase()) { toast('Hãy nhập gmail khác với gmail gửi (' + INFO.account + ').', 'error'); return; }
        const rows = MID === CUR ? viDu() : [];
        if (!rows.length) { toast('Danh sách môn chưa tải xong, bạn bấm lại sau vài giây.', 'error'); return; }
        const m = buildRows(rows, TPL || DEF_TPL);
        try { localStorage.setItem('thk_ot_test', to); } catch (er) { /* bỏ qua */ }
        teMark(''); teKq(''); busy(b, true, 'Đang gửi…');
        try {
          const r = await api('mailTest', { to: to, subj: m.subj, body: m.text }), loi = (r.kq || []).filter(function (x) { return x.loi; });
          teKq(loi.length ? 'Có thư chưa gửi được. ' + loi.map(function (x) { return 'Thư ' + x.so + ': ' + x.loi; }).join(' · ') : 'Đã gửi 4 thư tới ' + to + '. Chờ khoảng 2 phút, xem hộp thư đó rồi bấm 1 dòng ở trên.');
        } catch (er) { teKq(needNew(er)); }
        busy(b, false);
      });
      $('otTeAsk').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-te]'); if (!b) return;
        const v = b.dataset.te; teMark(v);
        if (v === '2' || v === '3') {
          try { const r = await api('mailCach', { cach: v === '3' ? 'chu' : 'nhap' }); INFO.cach = r.cach; }
          catch (er) { teKq(needNew(er)); return; }
        }
        teKq(TE_KQ[v], v === '2' || v === '3');
      });
      /* ---------- 🚫 LOẠI HỌC VIÊN = thu hồi quyền tài liệu ---------- */
      async function kick(rows, btn, cauHoi) {
        if (!rows.length) return;
        if (!await HOI.hoi(cauHoi)) return;
        busy(btn, true, 'Đang thu hồi…');
        try {
          const res = await api('revoke', { items: rows.map(function (r) { return { row: r.row, ma: r.ma, stt: r.stt }; }) });
          SEL = {}; HOI.bao(res.message + '\n\nXem lại ở mục 🚫 Đã loại.'); await loadAll();
          return true;
        } catch (er) { toast(er.message, 'error'); }
        finally { busy(btn, false); }
      }
      function chonLoai(k) { return students().filter(function (s) { return SEL[s.ma] && s.kind === k; }).map(function (s) { return s.ma; }); }   // bạn đang tích, đúng loại
      function kickStu(mas, btn) {
        const rows = CP.filter(function (x) { return mas.indexOf(x.ma) >= 0 && x.tt === 'Đã cấp'; }), ten = groupBy(rows).map(function (g) { return g[1][0].zalo || g[1][0].gmail; });
        return kick(rows, btn, 'Loại ' + ten.slice(0, 6).join(', ') + (ten.length > 6 ? '…' : '') + ' và thu hồi quyền tài liệu?\nThu hồi ' + rows.length + ' môn. Học viên không mở được tài liệu Drive của các môn này nữa. Muốn cấp lại phải dùng ✋ Cấp tay.');
      }
      $('otSelKick').addEventListener('click', function () { kickStu(Object.keys(SEL), this); });
      $('otSKick').addEventListener('click', async function () { if (await kickStu([STU], this)) $('otMStu').classList.add('hidden'); });
      $('otSelUndo').addEventListener('click', async function () {
        const mas = chonLoai('sent');
        if (await HOI.hoi('Bỏ đánh dấu đã gửi cho ' + mas.length + ' học viên? Các bạn này trở lại Chưa gửi.')) markSent(mas, true, this);
      });
      async function fillBody(S, btn) {
        const items = []; S.forEach(function (s) { mailItems(s.ma, buildMsg(s.ma, TPL || DEF_TPL)).forEach(function (x) { items.push(x); }); });
        busy(btn, true, 'Đang soạn…');
        try { await api('mailSet', { items: items }); toast('Đã soạn nội dung theo mẫu cho ' + S.length + ' học viên (chưa gửi).', 'success'); SEL = {}; await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(btn, false);
      }
      $('otSelFill').addEventListener('click', async function () {
        const S = students().filter(function (s) { return SEL[s.ma] && s.kind === 'send'; }), n = S.filter(function (s) { return s.hasBody; }).length;
        if (n && !await HOI.hoi('Soạn lại theo mẫu cho ' + S.length + ' học viên? ' + n + ' bạn đang có nội dung soạn riêng, nội dung đó sẽ bị thay.')) return;
        fillBody(S, this);
      });
      async function markSent(mas, undo, btn) {
        busy(btn, true, 'Đang lưu…');
        try {
          const r = await api('markSent', { mas: mas, undo: !!undo });
          toast(undo ? 'Đã bỏ đánh dấu – học viên trở lại Chưa gửi.' : 'Đã đánh dấu đã gửi ' + mas.length + ' học viên.', 'success');
          SEL = {}; await loadAll(); return r;
        } catch (er) { toast(oldScript(er), 'error'); }
        finally { busy(btn, false); }
      }
      $('otSelMail').addEventListener('click', function () { sendMail(Object.keys(SEL), this); });
      $('otSelAgain').addEventListener('click', function () { sendMail(Object.keys(SEL), this, true); });
      $('otAgain').addEventListener('click', function () { sendMail(SHOW, this, true); });
      $('otSelMark').addEventListener('click', async function () {
        const mas = chonLoai('send');
        if (!await HOI.hoi('Đánh dấu ĐÃ GỬI (qua Zalo) cho ' + mas.length + ' học viên chưa gửi đã chọn?')) return;
        markSent(mas, false, this);
      });
      $('otMailAll').addEventListener('click', function () { sendMail(readyMail().map(function (s) { return s.ma; }), this); });
      $('otShare').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang chia sẻ…');
        try { const r = await api('share'); const s = r.share || {}; toast('Chia sẻ: ' + s.ok + ' thành công, ' + s.loi + ' lỗi' + (s.conLai ? ' (còn, bấm lại)' : '') + '.', s.loi ? 'error' : 'success'); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- Ghép tin nhắn từ mẫu ---------- */
      function fillTpl(t, x) {
        const map = { '{TEN}': x.zalo, '{GMAIL}': x.gmail, '{MON}': x.mon, '{MA}': x.code, '{LINK}': x.link, '{HD}': x.hd, '{NHOM}': x.nhom, '{LINKZALO}': x.linkZalo };
        return String(t || '').split('\n').filter(function (line) {   // dòng mà mọi chỗ {…} đều trống -> bỏ
          const ks = line.match(/\{[A-Z]+\}/g);
          return !ks || ks.some(function (k) { return !(k in map) || String(map[k] || '').trim(); });
        }).map(function (line) { return line.replace(/\{[A-Z]+\}/g, function (k) { return k in map ? String(map[k] || '') : k; }); }).join('\n');
      }
      /* Gộp hướng dẫn của nhiều môn thành 1:
         - dòng giống nhau: ghi 1 lần · dòng "... khóa học <tên môn>": liệt kê đủ tên môn
         - dòng khác nhau (vd môn miễn phí bấm Tham gia): giữ cả hai, ghi rõ của môn nào */
      function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
      function noiTen(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1]; }
      function gopHD(rows) {
        const nhom = {};
        rows.forEach(function (x) {
          const L = String(x.hd || '').trim().split(/\r?\n/).map(function (t) { return t.trim(); });
          if (!L[0]) return;
          const k = L.length + '|' + (L.length > 1 ? L[0] : L[0].replace(/(khóa học:?\s+).+$/i, '$1')); (nhom[k] = nhom[k] || []).push({ mon: x.mon, L: L });
        });
        const ks = Object.keys(nhom);
        return ks.map(function (k) {
          const G = nhom[k], ra = [];
          G[0].L.forEach(function (_, i) {
            const v = uniq(G.map(function (g) { return g.L[i]; }));
            if (v.length === 1) { ra.push(v[0]); return; }
            const m = v.map(function (t) { return t.match(/^(.*?khóa học:?\s+)(.+)$/i); });
            if (m.every(function (y) { return y && y[1] === m[0][1]; })) { ra.push(m[0][1] + noiTen(m.map(function (y) { return y[2]; }))); return; }
            v.forEach(function (t) { ra.push(t + ' (' + noiTen(uniq(G.filter(function (g) { return g.L[i] === t; }).map(function (g) { return g.mon; }))) + ')'); });
          });
          return (ks.length > 1 ? '▪️ ' + noiTen(uniq(G.map(function (g) { return g.mon; }))) + ':\n' : '') + ra.join('\n');
        }).join('\n');
      }
      // Mỗi môn 1 khối (không kèm hướng dẫn), khối cuối là hướng dẫn chung
      function monMsg(rows, tpl) {
        const L = String(tpl.each || '').split('\n'), coHD = function (t) { return t.indexOf('{HD}') >= 0; };
        const rieng = L.filter(function (t) { return !coHD(t); }).join('\n'), hd = L.filter(coHD).join('\n') || (tpl.hd ? '📖 Hướng dẫn học:\n{HD}' : '');
        const ten = noiTen(uniq(rows.map(function (x) { return x.mon; })));
        return rows.map(function (x) { return fillTpl(rieng, x); }).concat(hd ? fillTpl(hd, Object.assign({}, rows[0], { mon: ten, hd: tpl.hd ? hdChung(rows, tpl) : gopHD(rows) })) : '')
          .map(function (t) { return t.trim(); }).filter(Boolean);
      }
      /* Hướng dẫn chung: 1 bản cho mọi môn, {MON} = tên các môn. Môn miễn phí có thể có bản riêng:
         2 bản cùng số dòng thì gộp, dòng nào khác nhau ghi rõ của môn nào; khác số dòng thì tách 2 đoạn */
      function hdChung(rows, tpl) {
        const put = function (t, L) { return t.replace(/\{MON\}/g, noiTen(uniq(L.map(function (x) { return x.mon; })))).replace(/\{TEN\}/g, rows[0].zalo || ''); };
        const free = rows.filter(function (x) { return tpl.hdf && x.fee === 0; }), paid = rows.filter(function (x) { return free.indexOf(x) < 0; });
        if (!free.length) return put(tpl.hd, rows);
        if (!paid.length) return put(tpl.hdf, rows);
        const a = tpl.hd.split('\n'), b = tpl.hdf.split('\n'), ten = function (L) { return put('{MON}', L); };
        if (a.length !== b.length) return '▪️ ' + ten(paid) + ':\n' + put(tpl.hd, paid) + '\n▪️ ' + ten(free) + ':\n' + put(tpl.hdf, free);
        return a.map(function (t, i) { return t === b[i] ? put(t, rows) : put(t, paid) + ' (' + ten(paid) + ')\n' + put(b[i], free) + ' (' + ten(free) + ')'; }).join('\n');
      }
      // Tách / ghép hướng dẫn chung với ô "Mỗi môn" khi đọc, lưu mẫu
      function unpackTpl(t) {
        const p = String(t.each || '').split('\n' + TK_HD + '\n'), q = String(p[1] || '').split('\n' + TK_HDF + '\n');
        return { subj: t.subj || '', head: t.head || '', each: p[0], foot: t.foot || '', hd: (q[0] || '').trim(), hdf: (q[1] || '').trim() };
      }
      function packTpl(t) {
        const hd = String(t.hd || '').trim(), hdf = String(t.hdf || '').trim();
        return { subj: t.subj, head: t.head, foot: t.foot, each: t.each + (hd ? '\n' + TK_HD + '\n' + hd + (hdf ? '\n' + TK_HDF + '\n' + hdf : '') : '') };
      }
      // Chữ để sao chép gửi Zalo: chỉ mã kích hoạt, tài liệu, nhóm Zalo, hướng dẫn
      function copyMsg(ma, tpl) { return monMsg(msgRows(ma), tpl).join('\n\n'); }
      function buildMsg(ma, tpl) { return buildRows(msgRows(ma), tpl); }
      function buildRows(rows, tpl) {   // -> { subj, text }
        if (!rows.length) return { subj: '', text: '' };
        const parts = [];
        if (String(tpl.head || '').trim()) parts.push(fillTpl(tpl.head, rows[0]));
        // 1 môn, hướng dẫn riêng: đúng như mẫu · còn lại: hướng dẫn ghi 1 lần ở cuối
        if (rows.length === 1 && !tpl.hd) parts.push(fillTpl(tpl.each, rows[0])); else monMsg(rows, tpl).forEach(function (t) { parts.push(t); });
        if (String(tpl.foot || '').trim()) parts.push(fillTpl(tpl.foot, rows[0]));
        return { subj: fillTpl(tpl.subj, rows[0]), text: parts.join('\n\n') };
      }
      function savedMsg(ma) {   // nội dung đã lưu trong sheet (ghép các ô Nội dung)
        const rows = msgRows(ma);
        return { subj: (rows.find(function (x) { return String(x.tieuDe).trim(); }) || {}).tieuDe || '', text: rows.map(function (x) { return String(x.noiDung).trim(); }).filter(Boolean).join('\n\n') };
      }
      // Ghi vào sheet: cả nội dung vào ô của môn đầu, các môn sau để trống (mail vẫn gộp 1 thư)
      function mailItems(ma, msg) {
        return msgRows(ma).map(function (x, i) {
          return { row: x.row, ma: x.ma, stt: x.stt, tieuDe: i === 0 ? msg.subj : '', noiDung: i === 0 ? msg.text : '' };
        });
      }

      /* ---------- Cửa sổ 1 học viên ---------- */
      function openStu(ma, keepText) {
        const s = students().find(function (y) { return y.ma === ma; }); if (!s) return;
        STU = ma;
        const x = s.x;
        $('otSTitle').textContent = '👤 ' + (x.zalo || x.gmail);
        $('otSInfo').innerHTML = [['Tên Zalo', x.zalo], ['Gmail', x.gmail], ['SĐT Zalo', x.sdt], ['Khóa', x.khoa], ['Đăng ký lúc', x.time], ['Mã đăng ký', x.ma]]
          .map(function (p) { return '<span>' + p[0] + '</span><b>' + esc(p[1] || '—') + '</b>'; }).join('') +
          (s.bs === 'free' ? '' : '<span>Bill</span><b>' + billChip(s.bs, x) + '</b>') +
          (s.bs === 'miss' ? '<span></span>' + billBox(x) : '') +
          '<span></span><b><button class="btn btn-ghost btn-sm" type="button" id="otSEdit">✏️ Sửa thông tin</button></b>';
        $('otSEdit').onclick = function () { openEdit(ma); };
        const RANK = function (r) { return Number(r.fee) > 0 ? 0 : r.fee === 0 ? 1 : 2; }, TEN_NHOM = ['💰 Có phí', '🎁 Miễn phí', '❔ Chưa rõ học phí'];
        let nhomCu = -1;
        $('otSSubs').innerHTML = s.rows.slice().sort(function (a, b) { return RANK(a) - RANK(b); }).map(function (r) {
          const dau = RANK(r) !== nhomCu ? '<div class="lab">' + TEN_NHOM[nhomCu = RANK(r)] + '</div>' : '';
          const on = r.tt === 'Đã cấp';
          const line = function (ic, label, val, link) {
            if (!val) return '';
            return '<div class="l">' + ic + ' <span style="flex:none">' + label + ':</span> ' + (link ? '<a href="' + esc(val) + '" target="_blank" rel="noopener">' + esc(short(val, 60)) + '</a>' : '<span>' + esc(val) + '</span>') +
              ' <button class="btn btn-ghost btn-sm" type="button" data-cp="' + esc(val) + '" title="Sao chép" style="padding:0 8px;height:24px">⧉</button></div>';
          };
          return dau + '<div class="ot-sub' + (on ? '' : ' off') + '"><div class="t">📘 <span' + (r.fee === 0 ? ' class="ot-free"' : '') + '>' + esc(r.mon) + '</span>' + feeNote(r) + '<span class="sp"></span>' +
            (on ? '' : '<span class="ot-chip gray">' + esc(r.tt) + '</span>') +
            (r.tt === 'Loại bỏ' ? '<button class="ot-back" type="button" data-back1="' + r.row + '" title="Đưa riêng môn này trở lại Chờ duyệt">↩ Đưa lại Duyệt</button>' : '') +
            (on ? '<button class="btn btn-ghost btn-sm" type="button" data-revoke="' + r.row + '" title="Loại riêng môn này, gỡ quyền xem tài liệu Drive">🚫 Thu hồi</button>' : '') + '</div>' +
            (r.code ? '<div class="l">🔑 <span>Mã kích hoạt:</span> <span class="ot-code" data-cp="' + esc(r.code) + '">' + esc(r.code) + '</span></div>' : '') +
            line('📂', 'Tài liệu', r.link, /^https?:/.test(r.link)) + line('💬', 'Nhóm Zalo ' + esc(r.nhom || ''), r.linkZalo, true) +
            (r.share ? '<div class="l ot-small">' + (/^Thành công/.test(r.share) ? '✅' : /^Lỗi/.test(r.share) ? '⚠️' : 'ℹ️') + ' ' + esc(r.share) + '</div>' : '') + '</div>';
        }).join('');
        const sent = s.sent;
        $('otSSent').innerHTML = s.kind === 'other' ? '<div class="ot-sent no">Học viên này không còn môn nào "Đã cấp".</div>'
          : sent ? '<div class="ot-sent">' + (s.zalo ? '💬 ' : '✉️ ') + esc(sent) + '</div>'
          : '<div class="ot-sent no">⏳ ' + (s.old ? esc(s.old) + '. Còn ' + s.pend.length + ' môn mới chưa gửi, nội dung dưới đây chỉ gồm môn mới.' : 'Chưa gửi. Nội dung dưới đây ' + (s.hasBody ? 'là bản đã soạn riêng' : 'lấy theo mẫu') + ', sửa được trước khi gửi.') + '</div>';
        if (!keepText) {
          const sv = savedMsg(ma), msg = sv.text ? sv : buildMsg(ma, TPL || DEF_TPL);
          $('otSSubj').value = msg.subj; $('otSText').value = msg.text;
        }
        const cap = s.kind !== 'other';
        $('otSMail').disabled = !cap; $('otSMail').textContent = sent ? '✉️ Gửi lại mail' : '✉️ Gửi mail'; $('otSMark').disabled = !cap || !!sent; $('otSSave').disabled = !cap;
        $('otSMark').classList.toggle('hidden', !!sent);
        $('otSUnmark').classList.toggle('hidden', !sent || !cap); $('otSKick').classList.toggle('hidden', !cap);
        $('otMStu').classList.remove('hidden');
      }
      $('otSSubs').addEventListener('click', async function (e) {
        const c = e.target.closest('[data-cp]');
        if (c) { await copy(c.dataset.cp); toast('Đã sao chép.', 'success'); return; }
        const b1 = e.target.closest('[data-back1]');
        if (b1) { backDuyet(CP.filter(function (x) { return x.row === Number(b1.dataset.back1); }), b1); return; }
        const rv = e.target.closest('[data-revoke]');
        if (rv) {
          const r = CP.find(function (x) { return x.row === Number(rv.dataset.revoke); }); if (!r) return;
          kick([r], rv, 'Thu hồi quyền tài liệu môn "' + r.mon + '" của ' + r.zalo + '?\nHọc viên sẽ không mở được tài liệu Drive của môn này nữa.');
        }
      });
      // 💸 Đưa vào danh sách tiền hoàn (views/hoan-tien.js): vd học viên báo điểm thi dưới 5
      $('otSHoan').classList.toggle('hidden', typeof WCB_HOAN === 'undefined' || !WCB_HOAN.coQuyen());
      $('otSHoan').addEventListener('click', function () {
        const s = students().find(function (y) { return y.ma === STU; }), f = FILES.find(function (y) { return y.id === CUR; }); if (!s) return;
        const L = s.rows.filter(function (r) { return r.fee !== 0; }), da = parseBill(s.x.bill).amt;       // môn miễn phí thì không có gì để hoàn
        if (!L.length) { toast('Học viên này chỉ đăng ký môn miễn phí.', 'info'); return; }
        WCB_HOAN.mo({
          ten: s.x.zalo, sdt: s.x.sdt, tu: 'Ôn thi · ' + (f ? f.name : ''),
          monDs: L.map(function (r) { return { ten: r.mon, chon: L.length === 1 }; }),
          tinh: function (ds) {
            return { tien: ds.reduce(function (a, i) { return a + (Number(L[i].fee) || 0) * 1000; }, 0), goi: da ? 'đã chuyển ' + vnd(da) : '' };
          }
        });
      });
      $('otSFill').addEventListener('click', function () {
        const m = buildMsg(STU, TPL || DEF_TPL); $('otSSubj').value = m.subj; $('otSText').value = m.text;
      });
      function stuMsg() { return { subj: $('otSSubj').value.trim(), text: $('otSText').value.trim() }; }
      $('otSCopy').addEventListener('click', async function () {
        const t = copyMsg(STU, TPL || DEF_TPL);
        if (!t) { toast('Học viên chưa có môn nào được cấp.', 'error'); return; }
        await copy(t);
        toast('Đã sao chép mã, tài liệu, nhóm Zalo, hướng dẫn! Dán vào Zalo của học viên, gửi xong bấm ✔ Đánh dấu đã gửi.', 'success');
        $('otSMark').classList.add('btn-primary'); $('otSMark').classList.remove('btn-ghost');
      });
      $('otSSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu…');
        try { await api('mailSet', { items: mailItems(STU, stuMsg()) }); toast('Đã lưu nội dung.', 'success'); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      $('otSMark').addEventListener('click', async function () {
        if (!await HOI.hoi('Bạn đã gửi tin nhắn (Zalo) cho học viên này? Đánh dấu ĐÃ GỬI cho bạn này.')) return;
        const b = this, m = stuMsg();
        try { if (m.text) await api('mailSet', { items: mailItems(STU, m) }); } catch (er) { /* vẫn đánh dấu */ }
        const r = await markSent([STU], false, b);
        if (r) closeM();
        b.classList.remove('btn-primary'); b.classList.add('btn-ghost');
      });
      $('otSUnmark').addEventListener('click', async function () {
        if (!await HOI.hoi('Bỏ đánh dấu đã gửi? Học viên trở lại Chưa gửi (có thể gửi lại).')) return;
        await markSent([STU], true, this);
      });
      $('otSMail').addEventListener('click', async function () {
        const m = stuMsg();
        if (!m.text) { toast('Nội dung đang trống. Bấm ✨ Theo mẫu hoặc tự viết.', 'error'); return; }
        const s = students().find(function (y) { return y.ma === STU; });
        const lai = s.kind === 'sent'; if (lai && !mailMoi()) return;
        if (!await HOI.hoi((lai ? 'Gửi LẠI mail tới ' : 'Gửi mail tới ') + s.x.gmail + ' bằng ' + (INFO && INFO.account) + '?' + (lai ? '\nMail tự có thêm dòng: "' + (INFO.guiLai || '') + '"' : ''))) return;
        const b = this; busy(b, true, 'Đang gửi…');
        try { await api('mailSet', { items: mailItems(STU, m) }); const r = await api('mail', { mas: [STU], lai: lai }); toast(r.message.replace(/\n/g, ' '), r.loi || r.hetHanMuc ? 'error' : 'success'); closeM(); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- ✉️ MẪU TIN NHẮN ---------- */
      function curTpl() { return { subj: $('otTSubj').value, head: $('otTHead').value, each: $('otTEach').value, foot: $('otTFoot').value, hd: $('otTHd').value.trim(), hdf: $('otTHdF').value.trim() }; }
      let TPL_SHOWN = '';                 // mẫu đang hiện trong ô, để biết có sửa dở không
      function tplDirty() { return !!TPL_SHOWN && TPL_SHOWN !== JSON.stringify(curTpl()); }
      function drawTplForm() {
        const t = TPLP || DEF_TPL;
        $('otTSubj').value = t.subj || ''; $('otTHead').value = t.head || ''; $('otTEach').value = t.each || ''; $('otTFoot').value = t.foot || '';
        $('otTHd').value = t.hd || ''; $('otTHdF').value = t.hdf || ''; TPL_SHOWN = JSON.stringify(curTpl());
        $('otPh').innerHTML = PH.map(function (p) { return '<button type="button" data-ph="' + p[0] + '">' + p[0] + ' <span style="color:var(--text-faint)">' + esc(p[1]) + '</span></button>'; }).join('');
        drawTplPrev();
      }
      function viDu() {   // chưa có học viên: dựng ví dụ từ 1 môn có phí + 1 môn miễn phí
        return ['paid', 'free'].map(function (k) { return (MON || []).find(function (m) { return kindOf(m) === k; }); }).filter(Boolean).map(function (m) {
          return { zalo: 'Tên học viên', gmail: 'hocvien@gmail.com', mon: m.tenWeb || m.tenDK, code: m.codes ? 'MÃ-VÍ-DỤ' : '', link: m.link, hd: m.hd, nhom: m.nhom, linkZalo: m.linkZalo, fee: feeOf(m) };
        });
      }
      function drawTplPrev() {
        $('otTDirty').textContent = tplDirty() ? 'Có thay đổi chưa lưu.' : '';
        const last = CUR && CUR === PDOT ? CP.filter(function (x) { return x.tt === 'Đã cấp'; }).slice(-1)[0] : null, t = curTpl();
        let rows = last ? msgRows(last.ma) : [];
        if (!rows.length && MON && MID === PDOT) rows = viDu();
        $('otTWho').textContent = last ? '(học viên mới nhất)' : rows.length ? '(ví dụ)' : '';
        if (!rows.length) { $('otTPrev').textContent = 'Chưa có học viên hoặc môn học để xem trước.'; $('otTPrev2').textContent = ''; return; }
        const m = buildRows(rows, t);
        $('otTPrev').textContent = 'Đến: ' + rows[0].gmail + '\nTiêu đề: ' + m.subj + '\n────────\n' + m.text;
        $('otTPrev2').textContent = monMsg(rows, t).join('\n\n');
      }
      let LAST_TA = null;
      ['otTSubj', 'otTHead', 'otTEach', 'otTFoot', 'otTHd', 'otTHdF'].forEach(function (id) {
        $(id).addEventListener('focus', function () { LAST_TA = this; });
        $(id).addEventListener('input', drawTplPrev);
      });
      $('otPh').addEventListener('click', function (e) {
        const b = e.target.closest('[data-ph]'); if (!b) return;
        const ta = LAST_TA || $('otTEach'); const a = ta.selectionStart || ta.value.length;
        ta.value = ta.value.slice(0, a) + b.dataset.ph + ta.value.slice(ta.selectionEnd || a);
        ta.focus(); ta.selectionStart = ta.selectionEnd = a + b.dataset.ph.length; drawTplPrev();
      });
      // Kiểm tra rồi đóng gói mẫu. Trả về null nếu chưa lưu được
      function readyTpl() {
        const t = curTpl(), k = packTpl(t);
        if (!TPLP) { toast('Chưa tải được mẫu của đợt này, chưa thể lưu.', 'error'); return null; }
        if (t.hdf && !t.hd) { toast('Hãy điền ô Hướng dẫn chung trước. Ô dành cho môn miễn phí chỉ dùng kèm hướng dẫn chung.', 'error'); $('otTHd').focus(); return null; }
        if (k.each.length > TPL_MAX) { toast('Hướng dẫn và phần Mỗi môn dài quá ' + (k.each.length - TPL_MAX) + ' ký tự. Hãy viết gọn lại.', 'error'); return null; }
        return k;
      }
      async function putTpl(id, k) {
        const r = await WCB.call('ontCall', { id: id, op: 'tpl', save: true, tpl: k }), t = unpackTpl(r.tpl);
        if (id === CUR) TPL = t;                       // đợt đang mở dùng ngay mẫu mới
        if (id === PDOT) { TPLP = t; drawTplForm(); }
      }
      $('otTSave').addEventListener('click', async function () {
        const k = readyTpl(); if (!k) return;
        const b = this; busy(b, true, 'Đang lưu…');
        try { await putTpl(PDOT, k); toast('Đã lưu hướng dẫn và mẫu cho đợt này.', 'success'); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      // Ghi cùng 1 mẫu vào mọi đợt đang dùng (không tính đợt đã cất gọn)
      $('otTSaveAll').addEventListener('click', async function () {
        const k = readyTpl(), L = dotList(); if (!k) return;
        if (!await HOI.hoi('Lưu hướng dẫn và mẫu mail này cho ' + L.length + ' đợt?\nMẫu đang có của các đợt sẽ được thay bằng mẫu này:\n' + L.map(function (f) { return '- ' + f.name; }).join('\n'))) return;
        const b = this, loi = []; busy(b, true, 'Đang lưu…');
        for (const f of L) { try { await putTpl(f.id, k); } catch (er) { loi.push('- ' + f.name + ': ' + er.message); } }
        busy(b, false);
        HOI.bao('Đã lưu cho ' + (L.length - loi.length) + '/' + L.length + ' đợt.' + (loi.length ? '\n\nChưa lưu được:\n' + loi.join('\n') : ''));
      });

      // Lấy hướng dẫn được nhiều môn dùng nhất, đổi tên môn thành {MON}
      $('otTPull').addEventListener('click', async function () {
        if (!MON || MID !== PDOT) { toast('Đang tải danh sách môn, bấm lại sau vài giây.', 'error'); return; }
        const pull = function (k) {
          const dem = {};
          MON.filter(function (m) { return (kindOf(m) === 'free') === k && String(m.hd).trim(); }).forEach(function (m) {
            let h = String(m.hd).replace(/\r/g, '').trim();
            [m.tenWeb, m.tenDK].filter(Boolean).forEach(function (n) { h = h.split(n).join('{MON}'); });
            h = h.replace(/(khóa học:?[ \t]+)[^\n{]+$/gim, '$1{MON}');
            dem[h] = (dem[h] || 0) + 1;
          });
          return Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a]; })[0] || '';
        };
        const free = pull(true), hd = pull(false) || free;
        if (!hd) { toast('Các môn chưa có hướng dẫn học nào.', 'error'); return; }
        if (($('otTHd').value.trim() || $('otTHdF').value.trim()) && !await HOI.hoi('Thay hướng dẫn đang có trong ô bằng hướng dẫn lấy từ các môn?')) return;
        $('otTHd').value = hd; $('otTHdF').value = free && free !== hd ? free : ''; drawTplPrev();
        toast('Đã lấy hướng dẫn. Kiểm tra bên phải rồi bấm 💾 Lưu.', 'success');
      });

      function links(b) { return String(b || '').match(/https?:\/\/[^\s,;|]+/gi) || []; }   // Form có thể gửi nhiều ảnh
      function billHtml(x) {
        const b = String(x.bill || ''), L = links(b), p = parseBill(b);
        if (b === 'Cấp tay') return '<span class="ot-chip">✋ Cấp tay</span>';
        if (!b) return '<span class="ot-chip bad">Chưa có bill</span>';
        return (L.length ? '<a href="' + esc(L[0]) + '" data-view="' + esc(x.ma) + '" style="color:#a86b00;font-weight:700" title="Xem ngay trong web">🧾 Xem bill' + (L.length > 1 ? ' (' + L.length + ' ảnh)' : '') + '</a> '
          : p.txt ? '<span class="ot-chip">' + esc(p.txt) + '</span> ' : '') + amtChip(x.ma, p.amt);
      }
      function needNew(e) {
        return /không hợp lệ: (dl|cap|manual|stuEdit|billSet|unLoai)/i.test(e.message)
          ? 'Script trong file Sheet chưa phải bản ' + NEED + '. Dán CapQuyenTaiLieu.gs mới rồi Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới.' : e.message;
      }

      /* ---------- 📚 MÔN HỌC (sheet Dữ liệu) ---------- */
      function feeOf(m) { return m.fee === '' || m.fee == null ? null : Number(m.fee); }
      function feeTxt(m) { const f = feeOf(m); return f === null ? '<span class="ot-small">chưa rõ</span>' : f === 0 ? '<span class="ot-fee free">Miễn phí</span>' : '<span class="ot-fee">' + f + 'k</span>'; }
      function kindOf(m) { const f = feeOf(m); return f === null ? 'unk' : f === 0 ? 'free' : 'paid'; }
      // Đổi đợt đang dùng cho Môn học / Cấp tay. Cùng dùng kho chung thì giữ danh sách môn đã tải
      function doiMid(id) { if (id === MID) return; const giu = MON && isChung(MID) && isChung(id); MID = id; if (!giu) MON = null; }
      // Các đợt chọn được: đợt đang dùng (+ đợt đang mở, dù đã cất gọn)
      function dotList() { return FILES.filter(function (f) { return !f.archived || f.id === CUR; }); }
      // Chọn sẵn đợt: đang xem > vừa dùng > dùng lần trước > đợt đầu danh sách
      function pickDot() {
        const L = dotList(), ok = function (id) { return L.some(function (f) { return f.id === id; }); };
        let last = ''; try { last = localStorage.getItem(STORE_DOT) || ''; } catch (e) { /* bỏ qua */ }
        const id = prepOn() && ok(PDOT) ? PDOT : ok(CUR) ? CUR : ok(MID) ? MID : ok(last) ? last : (L[0] ? L[0].id : '');
        doiMid(id);
        $('otMaDot').innerHTML = L.map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>'; }).join('');
        $('otMaDot').value = MID;
        return !!MID;
      }
      function setDot(id) {
        doiMid(id);
        $('otMaDot').value = id;
        try { localStorage.setItem(STORE_DOT, id); } catch (e) { /* bỏ qua */ }
      }
      const NO_DOT = 'Chưa có đợt ôn thi nào đang dùng. Bấm ＋ Thêm đợt trước.';
      // Tải môn của đợt MID. Trả về '' nếu được, hoặc câu báo lỗi
      async function loadMon() {
        const id = MID;
        let bad = '';
        if (!MON) $('otMonList').innerHTML = '<div class="ot-empty">Đang tải môn học…</div>';
        try {
          const r = isChung(id) ? await WCB.call('ontMon') : await apiM('dlList');
          if (MID !== id) return '';                    // đã đổi sang đợt khác
          MON = r.mon || []; MON_UP = !!r.upgraded; FORM_URL = r.formUrl || '';
          drawMon();
          if (CUR === MID) { drawStep1(); drawLow(); }
          drawKho();
          if (prepOn() && PDOT === MID) { $('otNMon').textContent = MON.length; if (PTAB === 'tpl') drawTplPrev(); }
        } catch (e) {
          if (MID !== id) return '';
          bad = needNew(e); MON = null;
          $('otMonUp').classList.add('hidden'); $('otFormLink').classList.add('hidden');
          $('otMonList').innerHTML = '<div class="alert alert-error" style="margin:0">' + esc(bad) + '</div>';
        }
        return bad;
      }

      /* ---------- MÔN HỌC, HƯỚNG DẪN & MẪU MAIL (ngoài file) ---------- */
      let PDOT = '', PTAB = 'mon', TPLP = null;         // đợt, mục đang xem ở màn Chuẩn bị và mẫu của đợt đó
      function prepOn() { return !$('otMonScr').classList.contains('hidden'); }
      // Đang sửa dở hướng dẫn / mẫu mà chưa lưu thì hỏi trước khi rời đi
      async function dropEdit() {
        if (prepOn() && tplDirty() && !await HOI.hoi('Hướng dẫn / mẫu mail có thay đổi chưa lưu. Bỏ thay đổi này?')) return false;
        TPL_SHOWN = ''; return true;
      }
      function openPrep(tab, dot) {
        if (dot) doiMid(dot);
        if (!pickDot() && !(KHO && tab === 'mon')) { toast(NO_DOT, 'error'); return; }
        closeM(true);
        $('otMonDot').innerHTML = $('otMaDot').innerHTML;
        $('otList').classList.add('hidden'); $('otWork').classList.add('hidden'); $('otMonScr').classList.remove('hidden'); showBack();
        prepTab(tab); prepDot(MID);
      }
      function prepTab(tab) {
        if (tab === 'tpl' && !MID) { toast(NO_DOT, 'error'); return; }
        PTAB = tab;
        document.querySelectorAll('#otPTabs [data-prep]').forEach(function (x) { x.classList.toggle('on', x.dataset.prep === tab); });
        $('otPMon').classList.toggle('hidden', tab !== 'mon'); $('otPTpl').classList.toggle('hidden', tab !== 'tpl');
        // Mọi đợt đều dùng kho chung thì mục Môn học không cần chọn đợt
        $('otMonDotW').classList.toggle('hidden', tab === 'mon' && KHO && dotList().every(function (f) { return f.chung; }));
        if (tab === 'tpl' && TPL_SHOWN) drawTplPrev();
      }
      // Tải môn và mẫu của 1 đợt vào màn Chuẩn bị
      async function prepDot(id) {
        PDOT = id;
        if (!id) { $('otNMon').textContent = MON ? MON.length : '…'; if (MON) drawMon(); loadMon(); return; }      // chưa có đợt nào, chỉ xem kho chung
        setDot(id); $('otMonDot').value = id; $('otNMon').textContent = '…';
        TPLP = null; TPL_SHOWN = ''; $('otTSave').disabled = $('otTSaveAll').disabled = true;
        $('otTSaveAll').classList.toggle('hidden', dotList().length < 2);
        $('otPTpl').classList.add('wait'); $('otTDirty').textContent = 'Đang tải mẫu…';
        if (MON) { drawMon(); $('otNMon').textContent = MON.length; }
        loadMon();
        try {
          const r = await WCB.call('ontCall', { id: id, op: 'tpl' }); if (PDOT !== id || !prepOn()) return;
          TPLP = unpackTpl(r.tpl || DEF_TPL); drawTplForm();
          $('otTSave').disabled = $('otTSaveAll').disabled = false; $('otPTpl').classList.remove('wait');
        } catch (er) { if (PDOT === id) $('otTDirty').textContent = '⚠️ Chưa tải được mẫu: ' + er.message; }
      }
      $('otPrep').addEventListener('click', function (e) { const b = e.target.closest('[data-prep]'); if (b) openPrep(b.dataset.prep); });
      $('otPTabs').addEventListener('click', function (e) { const b = e.target.closest('[data-prep]'); if (b) prepTab(b.dataset.prep); });
      $('otMonDot').addEventListener('change', async function () { const id = this.value; if (await dropEdit()) prepDot(id); else this.value = PDOT; });
      // Trong đợt: báo số môn sắp hết mã ngay trên nút Môn học
      function drawStep1() {
        const low = MON.filter(function (m) { return m.codes && m.codes - m.used <= 10; }).length;
        $('otLowN').textContent = low ? '· ' + low + ' môn sắp hết mã' : ''; $('otLowN').classList.toggle('hidden', !low);
        // Chế độ thường không có nút Môn học nên báo bằng nhãn riêng
        $('otLowT').textContent = '🔑 ' + low + ' môn sắp hết mã'; $('otLowT').classList.toggle('hidden', !low);
        $('otLowT').title = 'Quản trị viên cần thêm mã: ' + MON.filter(function (m) { return m.codes && m.codes - m.used <= 10; }).map(function (m) { return (m.tenWeb || m.tenDK) + ' (còn ' + (m.codes - m.used) + ')'; }).join(', ');
      }
      // Về chế độ thường khi đang ở màn Môn học / Mẫu mail: quay ra màn trước. Đang sửa dở thì ở lại để không mất chữ
      document.addEventListener('thk-chedo', function (e) {
        if (e.detail || !$('otMonScr') || !prepOn() || tplDirty()) return;
        closeM(true); $('otMonScr').classList.add('hidden'); $(CUR ? 'otWork' : 'otList').classList.remove('hidden');
        showBack(); if (CUR) drawAll();
      });
      // Dải báo ở đầu mục Môn học: đã dùng kho chung, hoặc mời chuyển dữ liệu cũ về wcb_data
      function drawKho() {
        const chung = isChung(MID), b = $('otKho'), moi = parseFloat(SRV) >= 2;
        b.classList.toggle('hidden', !moi); b.classList.toggle('ok', chung);
        b.innerHTML = chung ? '<div>📦 <b>Kho chung</b> trong wcb_data. Mã chưa dùng ở đợt này sẽ dùng tiếp cho đợt khác.</div>'
          : KHO ? '<div>⏸ Đợt này <b>chưa kích hoạt</b>, đang dùng sheet <b>Dữ liệu</b> riêng. Kích hoạt để lấy môn và mã từ wcb_data.</div><button class="btn btn-primary btn-sm" type="button" id="otChuyen">✅ Kích hoạt</button>'
          : '<div>📦 <b>Đưa môn và mã về wcb_data</b> để dùng chung cho mọi đợt. File Sheet của đợt này giữ nguyên để dự phòng.</div><button class="btn btn-primary btn-sm" type="button" id="otChuyen">📦 Đưa về wcb_data</button>';
      }
      function drawMon() {
        if (!MON) return;
        $('otMonUp').classList.toggle('hidden', MON_UP);
        $('otMonUp').innerHTML = '⬆️ Sheet <b>Dữ liệu</b> chưa có dòng <b>Học phí</b>. Bấm nâng cấp để thêm / sửa môn trên web (chỉ chèn 1 dòng ở dòng 10, không mất dữ liệu). ' +
          '<button class="btn btn-primary btn-sm" type="button" id="otMonUpBtn" style="margin-left:8px">⬆️ Nâng cấp sheet Dữ liệu</button>';
        $('otFormLink').classList.toggle('hidden', !FORM_URL); if (FORM_URL) $('otFormLink').href = FORM_URL;
        const q = $('otMQ').value.trim(), f = $('otMF').value;
        const list = MON.filter(function (m) {
          if (f && kindOf(m) !== f) return false;
          return TIM.khop([m.tenDK, m.tenWeb, m.nhom].join(' '), q);
        });
        const sec = [['paid', '💰 Có phí'], ['free', '🎁 Miễn phí'], ['unk', '❔ Chưa rõ học phí']];
        const html = sec.map(function (g) {
          const rows = list.filter(function (m) { return kindOf(m) === g[0]; });
          if (!rows.length) return '';
          return '<div class="ot-msec">' + g[1] + ' <span class="ot-chip">' + rows.length + ' môn</span></div>' +
            '<table class="ot-mtbl"><thead><tr><th style="width:46px">STT</th><th>Môn</th><th style="width:96px">Học phí</th><th style="width:150px">Mã kích hoạt</th><th style="width:90px">Đã cấp</th><th style="width:96px">Liên kết</th></tr></thead><tbody>' +
            rows.map(function (m) {
              const left = m.codes - m.used;
              const code = !m.codes ? '<span class="ot-small">không dùng mã</span>' : '<span class="ot-chip ' + (left <= 0 ? 'bad' : left <= 10 ? 'wait' : 'ok') + '">còn ' + left + '/' + m.codes + '</span>';
              const ln = function (ok, ic, t, href) { return ok ? (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener" title="' + t + '" data-noedit>' + ic + '</a>' : '<span title="' + t + '">' + ic + '</span>') : '<span class="no" title="Chưa có ' + t.toLowerCase() + '">' + ic + '</span>'; };
              return '<tr class="r" data-mon="' + m.stt + '"><td>' + m.stt + '</td><td><b' + (kindOf(m) === 'free' ? ' class="ot-free"' : '') + '>' + esc(m.tenWeb || m.tenDK) + '</b><span class="sub" title="' + esc(m.tenDK) + '">Form: ' + esc(m.tenDK) + '</span></td>' +
                '<td>' + feeTxt(m) + '</td><td>' + code + '</td><td>' + (isChung(MID) ? (m.codes ? m.used + ' mã' : '<span class="ot-small">–</span>') : m.hv + ' HV') + '</td><td><span class="ot-ln">' +
                ln(/^https?:/.test(m.link), '📂', 'Tài liệu', /^https?:/.test(m.link) ? m.link : '') + ln(!!m.linkZalo, '💬', 'Nhóm Zalo', m.linkZalo) + ln(!!m.id, '🔐', 'File cấp quyền') + '</span></td></tr>';
            }).join('') + '</tbody></table>';
        }).join('');
        $('otMonList').innerHTML = html || '<div class="ot-empty">Không có môn nào khớp.</div>';
      }
      $('otMQ').addEventListener('input', drawMon);
      $('otMF').addEventListener('change', drawMon);
      $('otPMon').addEventListener('click', async function (e) {
        if (e.target.closest('#otMonUpBtn')) {
          if (!await HOI.hoi('Nâng cấp sheet Dữ liệu?\nChèn dòng 10 "Học phí" (tự điền theo tên môn). Mã kích hoạt dời xuống từ dòng 11, không mất dữ liệu.')) return;
          const b = e.target.closest('#otMonUpBtn'); busy(b, true, 'Đang nâng cấp…');
          try { const r = await apiM('dlUpgrade'); toast(r.message, 'success'); await loadMon(); } catch (er) { toast(needNew(er), 'error'); busy(b, false); }
          return;
        }
        const ch = e.target.closest('#otChuyen');
        if (ch) {
          const f = FILES.find(function (x) { return x.id === MID; });
          if (!f || !await HOI.hoi((KHO ? 'Kích hoạt "' + f.name + '" với kho chung trong wcb_data?' : 'Đưa môn và mã của "' + f.name + '" về wcb_data?') + '\nMã đã cấp chuyển vào thẻ "mã đã dùng", mã chưa dùng để chung cho mọi đợt.\nTừ lúc này đợt này cấp mã trên web, không cấp bằng menu trong Sheet nữa.')) return;
          busy(ch, true, 'Đang chuyển, chờ khoảng 1 phút…');
          try { const r = await WCB.call('ontChuyen', { id: f.id }); FILES = r.files; KHO = true; MON = null; prepTab(PTAB); await loadMon(); HOI.bao(r.message); }
          catch (er) { toast(er.message, 'error'); busy(ch, false); }
          return;
        }
        if (e.target.closest('[data-noedit]')) return;
        const r = e.target.closest('[data-mon]'); if (r) openMon(Number(r.dataset.mon));
      });
      $('otMonAdd').addEventListener('click', function () { openMon(0); });
      function parseCodes(t) { return String(t || '').split(/[\s,;]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
      function feeFromName(t) { t = String(t || ''); if (/miễn phí/i.test(t)) return 0; const m = t.match(/(\d{2,4})\s*k\b/i); return m ? Number(m[1]) : ''; }
      function openMon(stt) {
        if (!MON) { toast('Chưa tải được danh sách môn.', 'error'); return; }
        if (!MON_UP) { toast('Bấm ⬆️ Nâng cấp sheet Dữ liệu trước khi thêm / sửa môn.', 'error'); return; }
        const m = MON.find(function (x) { return x.stt === stt; }) || {};
        MO_STT = stt;
        $('otMoTitle').textContent = stt ? '✏️ Sửa môn STT ' + stt : '➕ Thêm môn mới';
        $('otMoDK').value = m.tenDK || ''; $('otMoWeb').value = m.tenWeb && m.tenWeb !== m.tenDK ? m.tenWeb : '';
        $('otMoFee').value = m.fee === '' || m.fee == null ? '' : m.fee;
        $('otMoNhom').value = m.nhom || ''; $('otMoZalo').value = m.linkZalo || ''; $('otMoLink').value = m.link || '';
        $('otMoId').value = m.id || ''; $('otMoQ').value = m.quyen || 'Viewer'; $('otMoHD').value = m.hd || '';
        $('otMoAdd').value = ''; $('otMoNew').textContent = '';
        $('otMoCodes').innerHTML = stt ? (m.codes ? 'Có <b>' + m.codes + '</b> mã · đã dùng <b>' + m.used + '</b> · còn <b>' + (m.codes - m.used) + '</b>' : 'Môn này chưa có mã (môn không cần mã thì để trống).') : 'Môn mới: dán mã ở ô bên dưới (nếu có).';
        $('otMoForm').checked = !stt;
        $('otMoForm').parentNode.classList.toggle('hidden', !FORM_URL);
        const chung = isChung(MID), L = dotList().filter(function (f) { return f.chung; });
        $('otMoDotW').classList.toggle('hidden', !chung || !L.length);
        $('otMoDot').innerHTML = '<option value="">Không đụng tới Form</option>' + L.map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>'; }).join('');
        $('otMoDot').value = '';
        $('otMMon').classList.remove('hidden');
        setTimeout(function () { $('otMoDK').focus(); }, 30);
      }
      $('otMoDK').addEventListener('input', function () {
        const m = MON && MON.find(function (x) { return x.stt === MO_STT; });
        if (MO_STT && m && this.value.trim() !== m.tenDK) $('otMoForm').checked = true;
        if ($('otMoFee').value === '') { const f = feeFromName(this.value); if (f !== '') $('otMoFee').placeholder = 'đọc từ tên: ' + f; }
      });
      $('otMoFree').addEventListener('click', function () { $('otMoFee').value = 0; });
      $('otMoAdd').addEventListener('input', function () { const n = parseCodes(this.value).length; $('otMoNew').textContent = n ? '(' + n + ' mã)' : ''; });
      $('otMoSave').addEventListener('click', async function () {
        const dk = $('otMoDK').value.trim();
        if (!dk) { toast('Chưa nhập Tên môn đăng ký.', 'error'); return; }
        const m = MON.find(function (x) { return x.stt === MO_STT; });
        if (MO_STT && m && dk !== m.tenDK && m.hv && !await HOI.hoi('Đổi tên đăng ký của môn đã có ' + m.hv + (isChung(MID) ? ' mã đã cấp?' : ' học viên?') + '\nĐăng ký mới trên Form phải chọn đúng tên mới thì web mới nhận ra.')) return;
        // OnThi.gs cũ (trước 1.3) không nhận được ID tài liệu -> chặn lại để không ghi trống ô ID trong Sheet
        if (!(parseFloat(SRV) >= 1.3)) { toast('Chưa lưu được môn: hãy thay file OnThi.gs bản 1.3 trong Apps Script, triển khai Phiên bản mới rồi tải lại trang.', 'error'); return; }
        const b = this; busy(b, true, 'Đang lưu…');
        try {
          const d = { stt: MO_STT, tenDK: dk, tenWeb: $('otMoWeb').value.trim(), fee: $('otMoFee').value === '' ? feeFromName(dk) : Number($('otMoFee').value),
            nhom: $('otMoNhom').value, linkZalo: $('otMoZalo').value, link: $('otMoLink').value, docId: $('otMoId').value, quyen: $('otMoQ').value,
            hd: $('otMoHD').value, codes: parseCodes($('otMoAdd').value), form: !!FORM_URL && $('otMoForm').checked };
          const r = isChung(MID) ? await WCB.call('ontMonSave', Object.assign(d, { dot: $('otMoDot').value })) : await apiM('dlSave', d);
          toast(r.message, /Chưa sửa được|Không tìm thấy câu/.test(r.form || '') ? 'error' : 'success');
          $('otMMon').classList.add('hidden'); await loadMon();
        } catch (er) { toast(needNew(er), 'error'); }
        busy(b, false);
      });

      /* ---------- ✋ CẤP TAY ---------- */
      $('otMan2').addEventListener('click', openMan); $('otManBtn').addEventListener('click', openMan);
      function openMan() {
        if (prepOn() && tplDirty()) { toast('Hướng dẫn / mẫu mail chưa lưu. Bấm 💾 Lưu trước khi Cấp tay.', 'error'); return; }
        if (!pickDot()) { toast(NO_DOT, 'error'); return; }
        ['otMaTen', 'otMaMail', 'otMaSdt', 'otMaKhoa', 'otMaBill', 'otMaNote', 'otMaQ'].forEach(function (id) { $(id).value = ''; });
        $('otMMan').classList.remove('hidden');
        if (MON) drawPick(true);
        manLoad();
        setTimeout(function () { $('otMaTen').focus(); }, 30);
      }
      // Tải môn của đợt đang chọn rồi vẽ danh sách (giữ các môn đã tích nếu vẫn cùng đợt)
      async function manLoad() {
        const id = MID, had = !!MON;
        $('otMaDotH').textContent = CUR === MID ? 'Đợt đang mở.' : 'Không cần mở đợt. Học viên được ghi vào file của đợt này.';
        if (!had) { $('otMaPick').innerHTML = '<div class="ot-empty">Đang tải môn học…</div>'; $('otMaSum').textContent = ''; $('otMaGo').textContent = '✅ Cấp tay'; $('otMaGo').disabled = true; }
        const bad = await loadMon();
        if (MID !== id) return;
        if (bad) { $('otMaPick').innerHTML = '<div class="alert alert-error" style="margin:0">' + esc(bad) + '</div>'; return; }
        $('otMaGo').disabled = false; drawPick(!had);
      }
      $('otMaDot').addEventListener('change', function () { setDot(this.value); manLoad(); });
      function drawPick(reset) {
        const keep = {};
        if (!reset) $('otMaPick').querySelectorAll('input:checked').forEach(function (c) { keep[c.value] = 1; });
        const q = $('otMaQ').value.trim();
        const sec = [['paid', '💰 Có phí'], ['free', '🎁 Miễn phí'], ['unk', '❔ Chưa rõ học phí']];
        $('otMaPick').innerHTML = sec.map(function (g) {
          const rows = MON.filter(function (m) { return kindOf(m) === g[0]; });
          if (!rows.length) return '';
          return '<div class="g">' + g[1] + ' (' + rows.length + ')</div>' + rows.map(function (m) {
            const left = m.codes - m.used, out = m.codes && left <= 0;
            const hide = !TIM.khop([m.tenDK, m.tenWeb].join(' '), q);
            return '<label class="' + (out ? 'dis' : '') + '"' + (hide ? ' style="display:none"' : '') + '><input type="checkbox" value="' + m.stt + '"' + (keep[m.stt] ? ' checked' : '') + (out ? ' disabled' : '') + '>' +
              '<span' + (kindOf(m) === 'free' ? ' class="ot-free"' : '') + '>' + esc(m.tenWeb || m.tenDK) + '</span><span class="p">' + feeTxt(m) + (m.codes ? ' · <span class="ot-small">' + (out ? 'hết mã' : 'còn ' + left + ' mã') + '</span>' : '') + '</span></label>';
          }).join('');
        }).join('');
        manSum();
      }
      function manSum() {
        const st = Array.prototype.map.call($('otMaPick').querySelectorAll('input:checked'), function (c) { return Number(c.value); });
        const tong = st.reduce(function (a, x) { const m = MON.find(function (y) { return y.stt === x; }); return a + (m && feeOf(m) ? feeOf(m) : 0); }, 0);
        $('otMaSum').innerHTML = st.length ? 'Đã chọn <b>' + st.length + '</b> môn · tổng học phí tham khảo <b>' + tong + 'k</b>' : 'Chưa chọn môn nào.';
        $('otMaGo').textContent = '✅ Cấp tay' + (st.length ? ' ' + st.length + ' môn' : '');
        return st;
      }
      $('otMaQ').addEventListener('input', function () { if (MON) drawPick(false); });
      $('otMaPick').addEventListener('change', manSum);
      $('otMaGo').addEventListener('click', async function () {
        const st = manSum();
        if ($('otMaBill').value.trim() && !toMoney($('otMaBill').value)) { toast('Số tiền chưa đúng. Ví dụ gõ 120 = 120.000đ.', 'error'); $('otMaBill').focus(); return; }
        const d = { zalo: $('otMaTen').value.trim(), gmail: $('otMaMail').value.trim(), sdt: $('otMaSdt').value.trim(), khoa: $('otMaKhoa').value.trim(), note: $('otMaNote').value.trim(), bill: joinBill('', toMoney($('otMaBill').value)), stts: st };
        if (!d.zalo) { toast('Chưa nhập họ tên.', 'error'); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.gmail)) { toast('Gmail chưa đúng.', 'error'); return; }
        if (!st.length) { toast('Chưa chọn môn nào.', 'error'); return; }
        if (!HOI.lanNua(this, 'Ấn lần nữa để cấp ' + st.length + ' môn', JSON.stringify([MID, d]))) return;   // cấp mã: ấn thêm lần nữa là cấp
        const b = this; busy(b, true, 'Đang cấp…');
        try {
          const dot = MID, r = await apiM('manual', d);
          setDot(dot);
          $('otMMan').classList.add('hidden');
          MON = null;                                   // số mã còn lại đã đổi -> lần sau tải lại
          if (CUR === dot) HOI.bao(r.message + '\n\nHọc viên nằm trên cùng mục 👥 Học viên.');
          else if (!await HOI.hoi(r.message + '\n\nMở đợt này để gửi thông tin cho học viên luôn không?\n(Bấm Không nếu muốn gửi sau: học viên nằm trên cùng mục 👥 Học viên của đợt.)')) {
            busy(b, false); syncMon(); return;
          }
          if (CUR === dot) { $('otMonScr').classList.add('hidden'); $('otWork').classList.remove('hidden'); showBack(); await loadAll(); } else await openFile(dot);
          goTab('hv');
          if (r.ma) openStu(r.ma);
        } catch (er) { toast(needNew(er), 'error'); }
        busy(b, false);
      });

      /* ---------- ✏️ SỬA THÔNG TIN HỌC VIÊN ---------- */
      function openEdit(ma) {
        const x = CP.find(function (y) { return y.ma === ma; }) || DUYET.find(function (y) { return y.ma === ma; });
        if (!x) return;
        const dx = DUYET.find(function (y) { return y.ma === ma; });
        ED_MA = ma;
        $('otEdTen').value = x.zalo || ''; $('otEdMail').value = x.gmail || ''; $('otEdSdt').value = x.sdt || ''; $('otEdKhoa').value = x.khoa || '';
        $('otEdNoteW').classList.toggle('hidden', !dx); $('otEdNote').value = dx ? dx.note || '' : '';
        $('otEdMail').dataset.old = x.gmail || ''; $('otEdWarn').textContent = '';
        $('otMEdit').classList.remove('hidden');
      }
      $('otEdMail').addEventListener('input', function () {
        const doi = this.value.trim().toLowerCase() !== String(this.dataset.old).trim().toLowerCase();
        const coTL = CP.some(function (y) { return y.ma === ED_MA && y.tt === 'Đã cấp' && y.id; });
        $('otEdWarn').innerHTML = doi && coTL ? '⚠️ Đổi gmail: web sẽ <b>gỡ quyền tài liệu của gmail cũ</b> và <b>chia sẻ lại cho gmail mới</b>.' : '';
      });
      $('otEdSave').addEventListener('click', async function () {
        const d = { ma: ED_MA, zalo: $('otEdTen').value.trim(), gmail: $('otEdMail').value.trim(), sdt: $('otEdSdt').value.trim(), khoa: $('otEdKhoa').value.trim() };
        if (!$('otEdNoteW').classList.contains('hidden')) d.note = $('otEdNote').value.trim();
        if (!d.zalo) { toast('Chưa nhập tên Zalo.', 'error'); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.gmail)) { toast('Gmail chưa đúng.', 'error'); return; }
        const b = this; busy(b, true, 'Đang lưu…');
        try { const r = await api('stuEdit', d); toast(r.message, 'success'); $('otMEdit').classList.add('hidden'); await loadAll(); }
        catch (er) { toast(needNew(er), 'error'); }
        busy(b, false);
      });

      /* ---------- 📖 HƯỚNG DẪN ---------- */
      ctx.on(document, 'click', function (e) {
        const g = e.target.closest('[data-ot-guide]'); if (!g) return;
        e.preventDefault(); openGuide(g.dataset.otGuide || '');
      });
      function openGuide(sec) {
        $('otGVer').textContent = 'web ' + WEB_VER + ' · script ' + NEED;
        $('otGNav').innerHTML = GUIDE.map(function (g) { return '<a data-g="' + g[0] + '">' + g[1] + '</a>'; }).join('');
        $('otGBody').innerHTML = GUIDE.map(function (g) { return '<section id="otG-' + g[0] + '"><h4>' + g[1] + '</h4>' + g[2] + '</section>'; }).join('');
        $('otMGuide').classList.remove('hidden');
        go(sec || GUIDE[0][0]);
        function go(id) {
          $('otGNav').querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.dataset.g === id); });
          const el = document.getElementById('otG-' + id); if (el) $('otGBody').scrollTop = el.offsetTop - $('otGBody').offsetTop;
        }
        $('otGNav').onclick = function (e) { const a = e.target.closest('[data-g]'); if (a) go(a.dataset.g); };
      }

      /* ---------- ➕ THÊM ĐỢT TỪ FORM (kho chung) ---------- */
      let SCAN = null;
      const COT = [['time', 'Dấu thời gian', 1], ['mon', 'Môn đăng ký', 1], ['zalo', 'Tên học viên', 1], ['gmail', 'Gmail nhận tài liệu', 1], ['sdt', 'SĐT Zalo'], ['bill', 'Bill chuyển khoản'], ['khoa', 'Khóa / lớp'], ['note', 'Ghi chú'], ['mailDk', 'Mail đăng nhập Form']];
      function addDot() {
        if (!KHO) { openConn(null); return; }
        if (!SCR && !FILES.length) { openScr(); toast('Kết nối script trước rồi mới thêm đợt.', 'info'); return; }
        SCAN = null; $('otNUrl').value = $('otNName').value = '';
        $('otNBody').classList.add('hidden'); $('otNSave').disabled = true;
        $('otMForm').classList.remove('hidden'); setTimeout(function () { $('otNUrl').focus(); }, 30);
      }
      $('otNUrl').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('otNScan').click(); } });
      // Đổi link sau khi đã đọc thì phải đọc lại, tránh tạo nhầm file
      $('otNUrl').addEventListener('input', function () { SCAN = null; $('otNBody').classList.add('hidden'); $('otNSave').disabled = true; });
      $('otNScan').addEventListener('click', async function () {
        const url = $('otNUrl').value.trim(), b = this;
        if (!url) { toast('Chưa dán link.', 'error'); return; }
        busy(b, true, 'Đang đọc…');
        try {
          const r = await WCB.call('ontScan', { url: url });
          if ($('otNUrl').value.trim() !== url) { busy(b, false); return; }
          SCAN = r;
          $('otNName').value = r.ssName.slice(0, 80);
          $('otNTab').innerHTML = r.tabs.map(function (t, i) { return '<option value="' + i + '">' + esc(t.sheet) + ' (' + t.rows + ' dòng)</option>'; }).join('');
          $('otNTabW').classList.toggle('hidden', r.tabs.length < 2);
          $('otNBody').classList.remove('hidden'); $('otNSave').disabled = !!r.trung;
          drawMap();
          if (r.trung) toast('File này đã là đợt "' + r.trung + '" rồi.', 'error');
        } catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      function drawMap() {
        const t = SCAN.tabs[Number($('otNTab').value) || 0];
        $('otNMap').innerHTML = COT.map(function (c) {
          return '<span class="k">' + c[1] + (c[2] ? ' <i>*</i>' : '') + '</span><div><select class="input" data-cot="' + c[0] + '"><option value="-1">' + (c[2] ? 'Chọn cột…' : 'Form không hỏi') + '</option>' +
            t.headers.map(function (h, i) { return '<option value="' + i + '"' + (t.cot[c[0]] === i ? ' selected' : '') + '>' + esc(short(h || 'Cột ' + (i + 1), 80)) + '</option>'; }).join('') + '</select><span class="vd"></span></div>';
        }).join('');
        drawVd();
        const k = SCAN.khop;
        $('otNKhop').innerHTML = !k ? '' : !k.thieu.length ? '<div class="ot-kq">✅ Cả ' + k.tong + ' môn trên Form đều có trong kho chung.</div>'
          : '<div class="ot-kq w">⚠️ ' + k.thieu.length + '/' + k.tong + ' môn trên Form chưa có trong kho chung nên web không nhận ra. Sau khi tạo đợt, thêm ở <b>📚 Môn học &amp; mã</b> đúng tên này:<ul>' + k.thieu.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      }
      function drawVd() {
        const t = SCAN.tabs[Number($('otNTab').value) || 0];
        $('otNMap').querySelectorAll('select').forEach(function (s) { const v = Number(s.value) >= 0 ? t.sample[s.value] : ''; s.nextElementSibling.textContent = v ? 'vd: ' + v : ''; });
      }
      $('otNTab').addEventListener('change', drawMap);
      $('otNMap').addEventListener('change', drawVd);
      $('otNSave').addEventListener('click', async function () {
        if (!SCAN) return;
        const cot = { sheet: SCAN.tabs[Number($('otNTab').value) || 0].sheet }, b = this;
        $('otNMap').querySelectorAll('select').forEach(function (s) { cot[s.dataset.cot] = Number(s.value); });
        const thieu = COT.filter(function (c) { return c[2] && cot[c[0]] < 0; })[0];
        if (thieu) { toast('Chưa chọn cột "' + thieu[1] + '".', 'error'); return; }
        if (!$('otNName').value.trim()) { toast('Chưa đặt tên đợt.', 'error'); return; }
        busy(b, true, 'Đang tạo…');
        try {
          const r = await WCB.call('ontAddForm', { name: $('otNName').value.trim(), sheetUrl: SCAN.ssUrl, cot: cot });
          FILES = r.files; toast(r.message, 'success'); closeM(true); busy(b, false); openFile(r.id); return;
        } catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- 🔌 KẾT NỐI SCRIPT (1 link + 1 mã cho mọi đợt) ---------- */
      function drawScr(dang) {
        const t = SCR && SCR.tt, h = [];
        if (dang) h.push('<div class="ot-kq w">⏳ Đang kiểm tra script…</div>');
        else if (!SCR) h.push('<div class="ot-kq w">Chưa kết nối script nào. Dán link và mã kết nối bên dưới.</div>');
        else if (!t) h.push('<div class="ot-kq w">Chưa kiểm tra. Bấm <b>↻ Kiểm tra lại</b>.</div>');
        else {
          h.push('<div class="ot-kq">📧 Gmail gửi mail, cấp tài liệu: <b>' + esc(t.gmail) + '</b><br><span class="ot-small">Kiểm tra lúc ' + esc(t.luc) + '</span></div>');
          const ten = (FILES.find(giuScr) || {}).name || t.tenFile;
          h.push(t.o === 'dot' ? '<div class="ot-kq w">⚠️ Script đang nằm trong file <b>' + esc(ten) + '</b>. <b>Chưa xóa được file này.</b> Tách sang file thk script trước.</div>'
            : t.o === 'rieng' ? '<div class="ot-kq">✅ Script nằm ở file riêng' + (t.tenFile ? ' (<b>' + esc(t.tenFile) + '</b>)' : '') + '. Xóa file đợt cũ không ảnh hưởng đợt khác.</div>'
              : '<div class="ot-kq w">⚠️ Chưa xác định được script nằm ở file nào. Đừng xóa file đợt, bấm ↻ Kiểm tra lại.</div>');
        }
        $('otScrTt').innerHTML = h.join('');
      }
      function openScr() {
        $('otScrApi').value = SCR ? SCR.apiUrl : ''; $('otScrKey').value = '';
        $('otScrKey').placeholder = SCR ? 'để trống = giữ mã cũ (đổi link thì phải dán mã mới)' : 'dán mã từ menu Anh The Time > 6. Kết nối web thk';
        $('otMScr').classList.remove('hidden'); thuScr();
      }
      async function thuScr() {
        const b = $('otScrThu'); busy(b, true, 'Đang kiểm tra…'); drawScr(true);
        try { const r = await WCB.call('ontScriptXem'); SCR = r.script; if (SCR && !$('otScrApi').value) { $('otScrApi').value = SCR.apiUrl; $('otScrKey').placeholder = 'để trống = giữ mã cũ (đổi link thì phải dán mã mới)'; } drawScr(); if (!CUR) drawFiles(); }
        catch (er) { $('otScrTt').innerHTML = '<div class="ot-kq w">❌ ' + esc(er.message) + '</div>'; }
        busy(b, false);
      }
      document.querySelectorAll('#otActList [data-ot-script]').forEach(function (b) { b.addEventListener('click', openScr); });
      $('otStrip').addEventListener('click', function (e) { if (e.target.closest('[data-ot-script]')) openScr(); });
      $('otScrThu').addEventListener('click', thuScr);
      $('otScrSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang kiểm tra kết nối…');
        try {
          const r = await WCB.call('ontScriptLuu', { apiUrl: $('otScrApi').value.trim(), key: $('otScrKey').value.trim() });
          FILES = r.files; SCR = r.script; $('otScrKey').value = ''; drawFiles(); drawScr(); toast(r.message, 'success');
          if (r.khongMo.length) $('otScrTt').insertAdjacentHTML('beforeend', '<div class="ot-kq w">⚠️ Gmail này chưa mở được file: <b>' + r.khongMo.map(esc).join(', ') + '</b>. Hãy chia sẻ file cho <b>' + esc(SCR.tt.gmail) + '</b>, quyền Người chỉnh sửa. File đã xóa thì bỏ qua.</div>');
          if (CUR) openFile(CUR);
        } catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- ⚙️ Sửa đợt ---------- */
      function openConn(f) {
        EDIT_ID = f ? f.id : '';
        $('otFTitle').textContent = f ? '⚙️ Sửa đợt: ' + f.name : '➕ Kết nối đợt ôn thi';
        $('otFName').value = f ? f.name : ''; $('otFSheet').value = f ? f.sheetUrl : ''; $('otFApi').value = f ? f.apiUrl : ''; $('otFKey').value = '';
        $('otFKey').placeholder = f ? 'để trống = giữ mã kết nối cũ' : 'dán mã từ menu Anh The Time > 6. Kết nối web thk';
        $('otFDel').classList.toggle('hidden', !f);
        // Đợt dùng kho chung: link script nằm ở 🔌 Kết nối script, không sửa ở đây
        $('otFScr').classList.toggle('hidden', !!(f && f.chung)); $('otFHd').classList.toggle('hidden', !!(f && f.chung));
        $('otMConn').classList.remove('hidden');
      }
      $('otConnBtn').addEventListener('click', function () { openConn(FILES.find(function (f) { return f.id === CUR; })); });
      $('otFDel').addEventListener('click', async function () {
        if (!EDIT_ID || !await HOI.hoi('Bỏ đợt này khỏi thk? (file Google Sheet và dữ liệu vẫn giữ nguyên)')) return;
        try { const r = await WCB.call('ontRemoveFile', { id: EDIT_ID }); FILES = r.files; toast(r.message, 'success'); showList(); }
        catch (er) { toast(er.message, 'error'); }
      });
      $('otFSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang kiểm tra kết nối…');
        try {
          const r = await WCB.call('ontSaveFile', { id: EDIT_ID, name: $('otFName').value, sheetUrl: $('otFSheet').value, apiUrl: $('otFScr').classList.contains('hidden') ? '' : $('otFApi').value, key: $('otFKey').value });
          FILES = r.files; toast(r.message, 'success'); closeM();
          if (CUR) openFile(CUR); else drawFiles();
        } catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      loadFiles();
    }
  });
})();