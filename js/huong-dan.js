/*********************************************************
 *  thk | 📖 HƯỚNG DẪN LÀM VIỆC HẰNG NGÀY (bản 1.0)
 *  Nút 📖 Hướng dẫn trên thanh tiêu đề mở phần của mục đang xem.
 *  Hướng dẫn cài đặt (Apps Script, kết nối…) không nằm ở đây.
 *
 *  ✏️ SỬA NỘI DUNG: mỗi mục trong HD gồm
 *    mot  : 1 câu nói mục này để làm gì
 *    viec : [ [tên việc, [các bước]], … ]   (được dùng <b>chữ đậm</b>)
 *    canh : những điều dễ nhầm
 *    lien : [ [mã mục liên quan, liên quan thế nào], … ]  (mã mục: xem WCB_MENU trong js/layout.js)
 *    qt   : việc phải nhờ quản trị viên
 *  Đổi cách hoạt động của web thì sửa luôn phần này cho khớp.
 *********************************************************/
const WCB_HD = (function () {
  const HD = {
    dashboard: {
      mot: 'Nơi mở nhanh các mục bạn được dùng.',
      viec: [
        ['Mở và chuyển mục', ['Bấm tên mục ở menu trái hoặc ở Trang chủ. Mỗi mục mở thành 1 tab ở trên cùng, chuyển qua lại không phải tải lại.', 'Bấm <b>↻</b> trên tab để lấy dữ liệu mới nhất, bấm <b>×</b> để tắt tab.', 'Phím tắt: <b>Alt + số</b> chuyển tab, <b>Alt + W</b> tắt tab. Chuột phải vào tab để đổi tên, đổi màu.']],
        ['Xem đăng ký mới', ['Bấm <b>🔔</b> ở góc trên để xem học viên vừa đăng ký thi hoặc vừa điền form nhận chứng chỉ.']]
      ],
      canh: ['Nhiều người có thể cùng làm. Trước khi xử lý 1 học viên, bấm ↻ nếu tab đã mở lâu, để không làm lại việc người khác đã làm.'],
      lien: [], qt: ['Mở thêm mục, đổi quyền tài khoản.']
    },

    mosreg: {
      mot: 'Xử lý học viên đăng ký thi MOS, từ lúc điền form tới lúc có tên trong danh sách chính thức.',
      viec: [
        ['Làm theo thứ tự cho mỗi đợt', [
          'Bấm <b>Mở</b> ở file cần làm, chọn khu vực ở trên cùng. Khung <b>Việc cần xử lý</b> bên phải cho biết còn bao nhiêu bạn ở từng bước, bấm vào là lọc ra ngay.',
          '<b>Kiểm tra:</b> sửa các bạn sai thông tin hoặc trùng CCCD, Gmail, SĐT.',
          '<b>Xếp ca:</b> bấm <b>✦ Gợi ý xếp ca</b>, xem lại rồi bấm <b>✔ Áp dụng</b>. Muốn xếp tay thì mở hồ sơ, chọn ngày và ca.',
          '<b>Lệ phí:</b> mở hồ sơ, bấm <b>🧾 Hiện bill</b>, điền <b>Số tiền đã chuyển</b> rồi Lưu. Web tự tính đủ hay còn thiếu.',
          '<b>Cấp mã:</b> trong hồ sơ bấm <b>🔑 Cấp mã kích hoạt</b>. Việc này cần thêm quyền mục Mã kích hoạt.',
          '<b>Nhóm Zalo:</b> tích vào tên Zalo khi bạn đó đã vào nhóm thi.',
          '<b>Danh sách chính thức:</b> lọc theo ngày thi, bấm <b>📋 Đưa vào DS chính thức</b>. Sau đó vào tab <b>DS chính thức</b> điền phòng thi và Lưu.']],
        ['Hủy môn hoặc không thi nữa', ['Mở hồ sơ, ở cột <b>Trạng thái thi</b> chọn <b>Hủy thi</b> cho môn đó rồi Lưu. Hủy hết thì bấm <b>❌ Hủy thi tất cả</b> rồi Lưu.', 'Cần trả tiền thì bấm <b>💸 Đưa vào danh sách hoàn</b>.', 'Bạn đó đã có trong danh sách chính thức thì đưa lại ngày đó, hoặc chọn bạn đó ở tab DS chính thức rồi bấm <b>⛔ Đẩy ra khỏi DS</b>.']],
        ['Dời ngày thi', ['Lọc ngày thi đang xếp, tích các bạn cần dời, bấm <b>↪ Dời</b> rồi chọn ngày mới. Web chỉ cho dời tới ngày còn hạn và còn chỗ.']],
        ['Xuất và lưu danh sách', ['Tab <b>DS chính thức → 📤 Xuất danh sách</b>: bản để gửi đi, bấm <b>📋 Sao chép</b> rồi dán vào Sheet hoặc Excel.', '<b>📤 Đưa vào file chốt năm</b>: chép cả 4 khu vực sang file chốt. Bấm lại nhiều lần không bị trùng. File APD không có nút này.']],
        ['Nhắn tin cho học viên', ['<b>📢 Tin lịch thi:</b> tin gửi nhóm Zalo. <b>📋 Sao chép chữ</b>, <b>🖼 Sao chép ảnh</b> trong hồ sơ: thông tin của riêng 1 bạn.', 'Lọc 1 ngày thi sẽ hiện sẵn <b>📣 Thông báo hạn chốt lệ phí</b>.']]
      ],
      canh: [
        'Chỉ bạn <b>đủ lệ phí</b> mới được đưa vào danh sách chính thức. Web báo ai bị bỏ qua.',
        'Sửa tên, CCCD, SĐT thì danh sách chính thức tự đổi theo. Đổi <b>môn, ngày hoặc ca</b> thì không tự đổi, phải đưa lại ngày đó.',
        'Dùng <b>Hủy thi</b>, không bấm ✖ xóa môn: xóa rồi thì không còn dấu vết học viên từng đăng ký môn đó.',
        'Thấy báo <b>trùng</b> thì mở cả 2 hồ sơ ra xem trước khi ẩn một bên. Có thể là bạn đó đăng ký thi lại.'
      ],
      lien: [['codes', 'Mã cấp trong hồ sơ được lấy từ kho này và ghi lại người nhận.'], ['refund', 'Nút 💸 trong hồ sơ chuyển tên, SĐT, môn, số tiền sang danh sách hoàn. Hồ sơ thi không đổi.'], ['notice', 'Tin mở đăng ký đợt mới soạn ở mục đó, còn tin lịch thi soạn ngay trong mục này.']],
      qt: ['Thêm hoặc cất file, thêm ngày thi, sửa sức chứa, trả slot, hủy cả ngày, sửa lệ phí, sửa mẫu tin.']
    },

    onthi: {
      mot: 'Duyệt đăng ký ôn thi, cấp mã và tài liệu, gửi mail cho học viên.',
      viec: [
        ['Duyệt đăng ký mới', [
          'Bấm <b>Mở</b> ở đợt cần làm. Web tự lấy đăng ký mới vào <b>🧾 Chờ duyệt</b>.',
          'Bạn <b>viền đỏ</b> là có môn tính phí nhưng chưa có bill. Hỏi lại học viên, có bill thì điền số tiền: gõ <b>120</b> là 120.000đ.',
          'Tích vào môn <b>không cấp</b> (ô tích nghĩa là Loại bỏ).',
          'Bấm <b>✅ Duyệt và gửi mail</b>, ấn thêm lần nữa để xác nhận. Web cấp mã, mở quyền tài liệu và gửi mail cùng lúc. Muốn xem mail trước thì bỏ tích <b>Gửi mail luôn</b>.']],
        ['Gửi lại thông tin', ['Vào <b>👥 Học viên</b>, các bạn chưa gửi nằm trên cùng. Bấm <b>✉️ Gửi mail</b>, hoặc bấm vào học viên → <b>📋 Sao chép gửi Zalo</b>, gửi xong bấm <b>✔ Đánh dấu đã gửi</b>.', 'Bạn không nhận được mail: lọc <b>✉️ Đã gửi mail</b>, tích bạn đó, bấm <b>Gửi lại mail đã tích</b>.']],
        ['Cấp cho người không điền form', ['Bấm <b>✋ Cấp tay</b>, chọn đợt, điền tên, gmail, chọn môn.']],
        ['Học viên báo điểm dưới 5', ['Mở học viên, bấm <b>💸 Đưa vào danh sách hoàn</b>, tích môn và ghi điểm.']]
      ],
      canh: [
        'Duyệt xong là <b>mã đã dùng</b> và mail đã đi. Xem kỹ gmail và môn trước khi ấn lần 2.',
        'Lỡ <b>Loại bỏ</b> nhầm: vào <b>🚫 Đã loại</b>, bấm <b>↩ Đưa lại Duyệt</b>.',
        '<b>🚫 Loại & thu hồi quyền</b> làm học viên không mở được tài liệu nữa. Muốn cấp lại phải dùng ✋ Cấp tay và tốn mã mới.',
        'Gmail sai thì bấm <b>✏️ Sửa thông tin</b>, đừng cấp tay lần nữa. Web tự chuyển quyền tài liệu sang gmail mới.',
        'Học viên đăng ký trùng môn đã tự bị loại, không hiện trong danh sách chờ.'
      ],
      lien: [['codes', 'Mã ôn thi đã cấp xem ở Mã đã dùng → 📚 Ôn thi.'], ['refund', 'Nút 💸 chỉ ghi vào danh sách hoàn, không thu hồi tài liệu.']],
      qt: ['Mở đợt mới, thêm môn, thêm mã, sửa mẫu mail, sửa kết nối khi báo lỗi script.']
    },

    refund: {
      mot: 'Ghi lại người cần hoàn tiền và theo dõi đã chuyển khoản hay chưa.',
      viec: [
        ['Thêm người', ['Có hồ sơ MOS hoặc ôn thi: mở hồ sơ đó, bấm <b>💸 Đưa vào danh sách hoàn</b> để khỏi gõ lại.', 'Chưa điền form mà đã chuyển tiền: bấm <b>➕ Thêm người</b>, điền tên, chọn nhóm, số tiền và lý do.']],
        ['Chuyển khoản', ['Bấm vào <b>mã hoàn</b> để chép, dán vào nội dung chuyển khoản. Cùng nhóm thì cùng mã, sau này tìm trong sao kê sẽ thấy.', 'Chuyển xong bấm <b>✅ Đã hoàn</b>, ấn thêm lần nữa để xác nhận.']]
      ],
      canh: [
        'Chỉ bấm <b>Đã hoàn</b> khi tiền đã chuyển thật. Bấm nhầm thì dùng <b>↩ Về chờ hoàn</b>.',
        'Số tiền web gợi ý chỉ để tham khảo. Hãy xem lại bill trước khi chuyển.',
        'Web báo <b>số này đã có trong danh sách</b>: kiểm tra kỹ để không hoàn 2 lần.',
        'Đưa vào danh sách hoàn <b>không hủy môn thi</b>. Hủy môn vẫn phải làm trong hồ sơ.'
      ],
      lien: [['mosreg', 'Hủy môn thi làm ở hồ sơ học viên.'], ['onthi', 'Xem bill và học phí ôn thi ở cửa sổ học viên.']],
      qt: ['Tạo nhóm và mã hoàn, xóa người khỏi danh sách.']
    },

    codes: {
      mot: 'Cấp mã kích hoạt khóa học và tra lại mã đã cấp.',
      viec: [
        ['Cấp mã', ['Tích các môn cần cấp, ghi tên và số điện thoại ở ô <b>Cấp cho</b>, bấm <b>🔑 Cấp mã</b>.', 'Bấm <b>📋 Sao chép tất cả</b> rồi dán vào Zalo cho học viên.']],
        ['Tìm lại mã đã cấp', ['Vào tab <b>🗄 Mã đã dùng</b>, tìm theo mã, tên hoặc số điện thoại. Mã ôn thi nằm ở nút <b>📚 Ôn thi</b>.']],
        ['Cấp nhầm', ['Bấm <b>↩ Thu hồi</b>, mã quay về kho để cấp cho người khác.']]
      ],
      canh: [
        'Bấm Cấp mã là lấy mã ra khỏi kho ngay, không hỏi lại. Xem đúng môn trước khi bấm.',
        'Chỉ thu hồi khi chắc chắn học viên <b>chưa dùng</b> mã. Web không biết mã đã được kích hoạt hay chưa.',
        'Luôn ghi tên hoặc SĐT người nhận. Nhờ vậy mục Đăng ký thi MOS mới tự nhận ra bạn đó đã có mã.'
      ],
      lien: [['mosreg', 'Cấp mã từ hồ sơ học viên thì tên và SĐT được ghi sẵn.'], ['onthi', 'Mã ôn thi cấp khi duyệt ở mục đó, tại đây chỉ xem.']],
      qt: ['Nhập thêm mã khi tab Tồn kho báo sắp hết, xóa hẳn mã, sửa tin nhắn mẫu.']
    },

    cert: {
      mot: 'Soạn chứng chỉ, gửi Viettel Post và theo dõi đã gửi.',
      viec: [
        ['Đóng gói', ['Mở mục là web tự lấy các bạn mới điền form vào <b>📦 Chờ đóng gói</b>.', 'Soạn xong gói nào thì tích ô <b>✔</b> của gói đó, rồi bấm <b>🚚 Chuyển … gói đã soạn sang Vận chuyển</b>.']],
        ['Gửi hàng', ['Ở <b>🚚 Vận chuyển</b>, bấm <b>📋 Sao chép … cho Viettel Post</b> rồi dán vào file tạo đơn.', 'Gửi xong bấm <b>✅ Đánh dấu đã gửi</b>, ấn thêm lần nữa. Tích vài gói thì chỉ làm với các gói đó, không tích gì là làm với mọi gói đang hiện.']],
        ['Sửa thông tin gói', ['Bấm thẳng vào chữ để sửa, rời ô là tự lưu. Chưa gửi được thì bấm <b>⏸ Bảo lưu</b>.']],
        ['Tra cứu học viên', ['Vào <b>👥 Học viên</b>, tìm theo tên, CCCD hoặc SĐT để biết đã điền form chưa và gói đang ở bước nào.']]
      ],
      canh: [
        'Khung <b>🔍 cần xem lại</b>: học viên điền lại form hoặc trùng chứng chỉ. So thông tin cũ và mới rồi mới chọn, tránh gửi 2 lần.',
        'Có nhãn <b>khai thêm, chưa tính</b>: học viên khai thêm chứng chỉ ngoài danh sách. Kiểm tra đúng thì tự sửa số lượng.',
        'Số chứng chỉ đã tự trừ phần học viên khai là đã nhận.'
      ],
      lien: [], qt: ['Thêm file danh sách chứng chỉ, sửa lời nhắn và lưu ý trên form.']
    },

    notice: {
      mot: 'Ghép tin mở đăng ký thi để gửi nhóm Zalo.',
      viec: [
        ['Tạo tin', ['Tích khu vực cần thông báo, chọn <b>tháng thi</b>.', 'Mỗi khu vực chọn cách ghi: chỉ link, theo tháng, theo ngày hoặc sắp có lịch.', 'Chọn mẫu cho từng phần, hoặc bấm <b>🎲 Trộn ngẫu nhiên</b> để tin không bị lặp.', 'Bấm <b>👁 Duyệt nội dung</b>, đọc lại, rồi <b>📋 Sao chép tin nhắn</b>.']]
      ],
      canh: ['Đổi bất kỳ chỗ nào sau khi duyệt thì phải bấm <b>👁 Duyệt nội dung</b> lại mới sao chép được.', 'Xem kỹ tháng thi và link từng khu vực trước khi gửi nhóm.'],
      lien: [['mosreg', 'Đã có lịch và số chỗ thì dùng 📢 Tin lịch thi ở mục đó.']],
      qt: ['Sửa mẫu tin, sửa link đăng ký.']
    }
  };

  /* ✏️ Có thể sửa: màu sắc */
  const CSS = `
.hd-nen { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(40, 32, 20, .3); }
.hd-nen .modal { max-width: 820px; display: flex; flex-direction: column; overflow: hidden; }
.hd-nen h3 { margin-bottom: 2px; } .hd-mot { color: var(--text-soft); margin-bottom: 10px; }
.hd-than { overflow-y: auto; padding-right: 8px; font-size: 15px; line-height: 1.55; }
.hd-than:focus { outline: none; }
.hd-than h4 { font-size: 16px; margin: 16px 0 5px; }
.hd-than ol, .hd-than ul { padding-left: 22px; } .hd-than li { margin: 4px 0; }
.hd-khung { margin-top: 16px; padding: 10px 16px 12px; border-radius: 14px; border: 1px solid; }
.hd-khung h4 { margin: 0 0 4px; }
.hd-canh { background: #fdf3e7; border-color: #f2d9b8; }
.hd-lien { background: #fffaf0; border-color: #f0dca6; }
.hd-qt { background: #f2f5fa; border-color: #d3dcec; }
.hd-lien a { font-weight: 700; }
`;
  let DONG = null, VIEW = '';

  function mo(id) {
    const h = HD[id], m = WCB_MENU.find(function (x) { return x.id === id; }); if (!h || !m) return;
    if (DONG) DONG();
    if (!document.getElementById('css-hd')) { const st = document.createElement('style'); st.id = 'css-hd'; st.textContent = CSS; document.head.appendChild(st); }
    const ul = function (L) { return '<ul>' + L.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; };
    const u = WCB_LAYOUT.user(), lien = h.lien.map(function (x) {
      const k = WCB_MENU.find(function (y) { return y.id === x[0]; }), ten = k.icon + ' ' + WCB_LAYOUT.esc(k.label);
      return (WCB_LAYOUT.canSee(u, k) ? '<a href="#' + k.id + '">' + ten + '</a>' : '<b>' + ten + '</b>') + ': ' + x[1];
    });
    const nen = document.createElement('div'); nen.className = 'hd-nen';
    nen.innerHTML = '<div class="modal glass" role="dialog" aria-modal="true" aria-labelledby="hdT"><h3 id="hdT">📖 ' + WCB_LAYOUT.esc(m.label) + '</h3><p class="hd-mot">' + h.mot + '</p><div class="hd-than" tabindex="0">' +
      h.viec.map(function (v) { return '<h4>' + v[0] + '</h4>' + (v[1].length > 1 ? '<ol>' + v[1].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' : '<p>' + v[1][0] + '</p>'); }).join('') +
      '<div class="hd-khung hd-canh"><h4>⚠️ Dễ nhầm</h4>' + ul(h.canh) + '</div>' +
      (lien.length ? '<div class="hd-khung hd-lien"><h4>🔗 Liên quan tới mục khác</h4>' + ul(lien) + '</div>' : '') +
      (h.qt.length ? '<div class="hd-khung hd-qt"><h4>🛠 Việc của quản trị viên</h4>' + ul(h.qt) + '</div>' : '') +
      '</div><div class="modal-actions" style="margin-top:14px"><button class="btn btn-primary" type="button" data-dong>Đã hiểu</button></div></div>';
    const truoc = document.activeElement;
    function dong() { DONG = null; window.removeEventListener('keydown', phim, true); window.removeEventListener('hashchange', dong); nen.remove(); if (truoc && document.contains(truoc)) truoc.focus({ preventScroll: true }); }
    function phim(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dong(); } }
    DONG = dong;
    window.addEventListener('keydown', phim, true); window.addEventListener('hashchange', dong);
    nen.addEventListener('click', function (e) { if (e.target === nen || e.target.closest('[data-dong]')) dong(); });
    document.body.appendChild(nen); nen.querySelector('.hd-than').focus();
  }

  // layout.js gọi mỗi khi đổi mục: hiện nút nếu mục đó có hướng dẫn
  function dat(id) {
    VIEW = id;
    let b = document.getElementById('hdNut');
    if (!b) {
      b = document.createElement('button'); b.id = 'hdNut'; b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.textContent = '📖 Hướng dẫn'; b.title = 'Cách làm việc ở mục này';
      b.addEventListener('click', function () { mo(VIEW); });
      const box = document.querySelector('.main > .topbar .topbar-actions'); box.insertBefore(b, box.firstChild);
    }
    b.classList.toggle('hidden', !HD[id]);
  }
  return { dat: dat, mo: mo };
})();
