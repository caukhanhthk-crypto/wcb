/*********************************************************
 *  thk | MỤC: 🏠 TỔNG QUAN
 *  File này được khung app.html nạp sẵn. Khi bấm mục trên sidebar,
 *  nội dung bên dưới được đưa vào trang mà KHÔNG tải lại trang.
 *********************************************************/
(function () {
  // Dữ liệu giữ lại giữa các lần chuyển mục (mở lại hiện ngay, cập nhật ngầm)
  const CACHE = {};

  WCB_VIEW({
    id: 'dashboard',
    title: 'Tổng quan',
    sub: '',

    // Nút trên thanh tiêu đề (bên cạnh nút Đăng xuất)
    actions: '',

    // Giao diện riêng của mục
    css: `
/* Thẻ công việc ở trang Tổng quan */
.sec-title { font-size: 15px; font-weight: 800; margin-bottom: 12px; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
.tile {
  display: flex; flex-direction: column; gap: 6px;
  padding: 16px; border-radius: 18px;
  background: rgba(255, 255, 255, .5); border: 1px solid var(--glass-border);
  color: var(--text); text-decoration: none;
  transition: transform var(--fast) var(--ease), box-shadow var(--fast), background var(--fast);
}
a.tile:hover { transform: translateY(-3px); background: rgba(255, 255, 255, .75); box-shadow: var(--shadow-lift); text-decoration: none; color: var(--text); }
.tile-ico { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 14px; font-size: 22px; background: linear-gradient(135deg, #e0f2fe, #bae6fd); }
.tile-name { font-size: 16px; font-weight: 700; }
.tile-desc { font-size: 13px; color: var(--text-soft); }
.tile-note { font-size: 12.5px; font-weight: 600; margin-top: 2px; }
.tile-note.ok { color: var(--ok); }
.tile-note.bad { color: var(--danger); }
.tile.soon { border-style: dashed; color: var(--text-faint); background: rgba(255, 255, 255, .25); }
.tile.soon .tile-ico { background: rgba(255, 255, 255, .5); }
/* Lời chào lớn (giống mẫu CRM) */
.hello { padding: 6px 2px 2px; }
.hello .eb { font-size: 12px; font-weight: 600; color: var(--text-faint); display: flex; align-items: center; gap: 6px; }
.hello .eb::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--sunny, #c9a24a); }
.hello h2 { font-size: 30px; line-height: 1.15; letter-spacing: -.02em; font-weight: 700; margin: 6px 0 4px; }
.hello p { color: var(--text-soft); font-size: 14px; }
`,

    // Nội dung mục
    html: `
<!-- Lời chào -->
<div class="hello">
  <div class="eb" id="helloDate"></div>
  <h2><span id="helloTime">Xin chào</span>, <span id="helloName"></span></h2>
  <!-- ✏️ Có thể sửa: câu giới thiệu -->
  <p>Chọn công cụ bên dưới để bắt đầu làm việc.</p>
</div>

<!-- 💼 Công việc của tôi -->
<div class="card glass" id="secWork">
  <div class="sec-title">💼 Công việc của tôi</div>
  <div class="tiles" id="tilesWork"></div>
</div>

<!-- 🙋 Quản lý cá nhân -->
<div class="card glass" id="secPersonal">
  <div class="sec-title">🙋 Quản lý cá nhân</div>
  <div class="tiles" id="tilesPersonal"></div>
</div>

<!-- Chưa được cấp quyền -->
<div class="card glass empty hidden" id="noPerm">
  <div class="big">🔒</div>
  <h2>Tài khoản chưa được cấp quyền</h2>
  <p>Vui lòng liên hệ quản trị viên để được cấp quyền truy cập công việc.</p>
</div>
`,

    // Chạy mỗi khi mở mục
    mount: function (ctx) {
      const esc = WCB_LAYOUT.esc;
      const LOW = 10;   // ✏️ Còn từ số mã này trở xuống thì thẻ Mã kích hoạt báo đỏ

      function tileHtml(m) {
        return '<a class="tile" href="' + m.href + '" id="tile-' + m.id + '">' +
          '<div class="tile-ico">' + m.icon + '</div>' +
          '<div class="tile-name">' + esc(m.label) + '</div>' +
          (m.desc ? '<div class="tile-desc">' + esc(m.desc) + '</div>' : '') +
          '<div class="tile-note" data-note></div>' +
        '</a>';
      }
      const SOON = '<div class="tile soon"><div class="tile-ico">⏳</div><div class="tile-name">Sắp có</div>' +
                   '<div class="tile-desc">Mục mới sẽ được thêm vào đây.</div></div>';

      // Thông báo nhanh trên thẻ Mã kích hoạt: môn sắp hết mã
      async function codesNote() {
        const el = document.querySelector('#tile-codes [data-note]');
        if (!el) return;
        el.textContent = 'Đang kiểm tra kho mã...';
        try {
          const res = await WCB.call('mosOverview');
          const low = res.mos.subjects.filter(function (s) { return s.left <= LOW; });
          if (low.length) {
            el.className = 'tile-note bad';
            el.textContent = '⚠️ Sắp hết: ' + low.map(function (s) { return s.name + ' (còn ' + s.left + ')'; }).join(', ');
          } else {
            el.className = 'tile-note ok';
            el.textContent = '✅ Kho mã đủ dùng';
          }
        } catch (e) { el.textContent = ''; }
      }

      (async function () {
        const user = ctx.user;

        document.getElementById('helloName').textContent = user.fullname;
        const now = new Date(), h = now.getHours();
        // ✏️ Có thể sửa: câu chào theo giờ
        document.getElementById('helloTime').textContent = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
        const dateText = now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
        document.getElementById('helloDate').textContent = dateText.charAt(0).toUpperCase() + dateText.slice(1);
        ctx.setSub('Các công cụ bạn được dùng');

        const isAdmin = user.role === 'admin';
        const mine = WCB_LAYOUT.featuresOf(user);
        const work = mine.filter(function (m) { return m.group === 'work'; });
        const personal = mine.filter(function (m) { return m.group === 'personal'; });

        // Quản trị viên luôn thấy cả 2 nhóm (kèm ô "Sắp có"); tài khoản thường chỉ thấy nhóm có mục được cấp
        document.getElementById('tilesWork').innerHTML = work.map(tileHtml).join('') + (isAdmin ? SOON : '');
        document.getElementById('tilesPersonal').innerHTML = personal.map(tileHtml).join('') + (isAdmin ? SOON : '');
        document.getElementById('secWork').classList.toggle('hidden', !isAdmin && !work.length);
        document.getElementById('secPersonal').classList.toggle('hidden', !isAdmin && !personal.length);
        document.getElementById('noPerm').classList.toggle('hidden', isAdmin || mine.length > 0);

        codesNote();
      })();
    }
  });
})();