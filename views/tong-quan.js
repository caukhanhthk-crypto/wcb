/*********************************************************
 *  thk | MỤC: 🏠 TRANG CHỦ  (bản 3.0 – Bảng điều phối 2 cột)
 *  - Hàng trên: lời chào theo giờ (trái) + ô tìm công cụ (phải)
 *  - Cột trái: Công cụ của tôi (mỗi công cụ 1 dòng + lối tắt) · Quản lý cá nhân
 *  - Cột phải: ⚠️ Cần chú ý (kho mã sắp hết) · Liên kết gửi học viên · Quản trị
 *  Không có biểu đồ / thống kê số liệu (theo yêu cầu).
 *********************************************************/
(function () {
  /* ✏️ Có thể sửa: link gửi học viên */
  const LINKS = [
    { perm: 'mosreg', icon: '🔎', name: 'Trang tra cứu thi MOS', url: 'https://tracuu-mos-anhthetime.pages.dev' },
    { perm: 'cert', icon: '🎓', name: 'Form gửi chứng chỉ', url: 'https://dky-guichungchi-mos-anhthetime.pages.dev' }
  ];
  /* ✏️ Có thể sửa: lối tắt trên từng dòng công cụ */
  const SHORTCUTS = {
    codes: ['Cấp mã', 'Tồn kho', 'Lịch sử'],
    mosreg: ['Danh sách file', 'Xếp ca', 'DS chính thức'],
    cert: ['Xuất đóng gói', 'Vận chuyển', 'Đã gửi'],
    notice: ['Chọn khu vực', 'Trộn nội dung', 'Duyệt & sao chép'],
    onthi: ['Duyệt', 'Cấp phát', 'Gửi mail'],
    refund: ['Chờ hoàn', 'Đã hoàn', 'Nhóm & mã hoàn'],
    admin: ['Duyệt tài khoản', 'Cấp quyền']
  };
  /* ✏️ Có thể sửa: câu chúc dưới lời chào */
  const WISH = 'Chúc bạn một ngày làm việc hiệu quả.';
  const LOW = 10;   // ✏️ Còn từ số mã này trở xuống thì báo "sắp hết"

  WCB_VIEW({
    id: 'dashboard',
    title: 'Trang chủ',
    sub: '',
    actions: '',

    css: `
/* ===== Hàng trên ===== */
.hb-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin: 6px 0 22px; }
.hb-date { display: inline-block; font-size: 12.5px; font-weight: 700; color: #7a4f00; background: #fff4d6; padding: 3px 11px; border-radius: 999px; }
.hb-top h2 { font-size: 34px; line-height: 1.15; letter-spacing: -.02em; font-weight: 700; margin: 10px 0 4px; color: var(--text); }
.hb-top p { color: var(--text-faint); font-size: 15px; }
.hb-search { position: relative; width: 440px; flex: none; }
.hb-search input { width: 100%; height: 48px; border-radius: 14px; border: 1px solid var(--field-border); background: #fff; padding: 0 44px 0 42px; font: inherit; font-size: 15.5px; color: var(--text); outline: none; }
.hb-search input:focus { border-color: #e0a21a; box-shadow: 0 0 0 4px rgba(224,162,26,.18); }
.hb-search .ic { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); }
.hb-search kbd { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); font: 600 12px ui-monospace, Consolas, monospace; color: var(--text-faint); border: 1px solid var(--k-edge); border-radius: 6px; padding: 2px 7px; background: #fff; }
.hb-res { position: absolute; left: 0; right: 0; top: 54px; z-index: 30; background: #fff; border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 18px 40px rgba(60,48,25,.16); padding: 6px; }
.hb-res a { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 10px; color: var(--text); text-decoration: none; font-weight: 600; }
.hb-res a small { margin-left: auto; color: var(--text-faint); font-weight: 500; }
.hb-res a.on, .hb-res a:hover { background: #fff4d6; text-decoration: none; }
.hb-res .none { padding: 10px 12px; color: var(--text-faint); }

/* ===== 2 cột ===== */
.hb-cols { display: grid; grid-template-columns: minmax(0, 1fr) 440px; gap: 22px; align-items: start; }
.hb-card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 4px 22px 8px; }
.hb-hd { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 16px 0 12px; font-size: 17px; font-weight: 700; color: var(--text); }
.hb-hd small { font-weight: 400; font-size: 13px; color: var(--text-faint); }
.hb-hd .tg { font-size: 12px; font-weight: 700; color: #7a4f00; background: #fff4d6; padding: 2px 10px; border-radius: 999px; }
.hb-sep { border-top: 1px solid var(--line); margin-top: 6px; }

/* Dòng công cụ */
.hb-row { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto 22px; gap: 16px; align-items: center; padding: 16px 0; border-top: 1px solid var(--line); color: var(--text); text-decoration: none; border-radius: 12px; transition: background .15s; }
.hb-row:hover { background: #fffaf0; text-decoration: none; color: var(--text); }
.hb-ico { width: 52px; height: 52px; border-radius: 14px; display: grid; place-items: center; font-size: 24px; background: linear-gradient(135deg, #fff6dc, #ffe39a); box-shadow: inset 0 0 0 1px #f3d27a; }
.hb-row b { font-size: 18px; display: block; }
.hb-row .d { font-size: 14px; color: var(--text-soft); margin-top: 3px; }
.hb-sc { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
.hb-sc span { font-size: 13px; font-weight: 600; color: var(--text-soft); background: #f7f4ee; border: 1px solid var(--k-edge); padding: 3px 11px; border-radius: 999px; white-space: nowrap; }
.hb-row:hover .hb-sc span { background: #fff; }
.hb-row .ar { color: #a86b00; font-weight: 700; font-size: 22px; transition: transform .15s; }
.hb-row:hover .ar { transform: translateX(3px); }
.hb-soon { border: 1px dashed var(--field-border); border-radius: 14px; padding: 14px 18px; margin-bottom: 14px; color: var(--text-faint); font-size: 14px; }

/* Cột phải */
.hb-side { display: flex; flex-direction: column; gap: 18px; }
.hb-alert { border-radius: 20px; padding: 18px 20px; background: linear-gradient(120deg, #fff8e1, #ffe9a8); border: 1px solid #f3d27a; }
.hb-alert.ok { background: #f2faf4; border-color: #cfe9d7; }
.hb-alert b { font-size: 16px; }
.hb-alert p { font-size: 14px; color: #5c4610; margin: 6px 0 12px; line-height: 1.5; }
.hb-alert.ok p { color: #2f6b45; margin-bottom: 0; }
.hb-link { display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid var(--line); }
.hb-link .hb-ico { width: 40px; height: 40px; font-size: 18px; border-radius: 12px; }
.hb-link .tx { flex: 1; min-width: 0; }
.hb-link .tx b { display: block; font-size: 15px; }
.hb-link .tx span { display: block; font: 12.5px ui-monospace, Consolas, monospace; color: var(--text-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-adm { display: flex; align-items: center; gap: 12px; padding: 13px 8px; border-top: 1px solid var(--line); color: var(--text); text-decoration: none; font-size: 15px; border-radius: 10px; }
.hb-adm:hover { background: #fffaf0; text-decoration: none; color: var(--text); }
.hb-adm .ar { margin-left: auto; color: #a86b00; font-weight: 700; font-size: 20px; }

.hb-empty { text-align: center; padding: 50px 20px; border: 1px dashed var(--field-border); border-radius: 20px; }
.hb-empty .big { font-size: 44px; }

@media (max-width: 1250px) { .hb-cols { grid-template-columns: minmax(0, 1fr); } .hb-side { min-width: 0; } }
@media (max-width: 900px) {
  .hb-top { flex-direction: column; align-items: stretch; }
  .hb-search { width: 100%; }
  .hb-search kbd { display: none; }
  .hb-top h2 { font-size: 27px; }
  .hb-row { grid-template-columns: 46px minmax(0, 1fr) 18px; }
  .hb-row .hb-ico { width: 46px; height: 46px; }
  .hb-sc { grid-column: 2 / 4; justify-content: flex-start; }
  .hb-row .ar { grid-row: 1; grid-column: 3; }
}
`,

    html: `
<div class="hb-top">
  <div>
    <span class="hb-date" id="hbDate"></span>
    <h2><span id="hbHello">Xin chào</span>, <span id="hbName"></span></h2>
    <p id="hbWish"></p>
  </div>
  <div class="hb-search">
    <span class="ic">🔍</span>
    <input id="hbQ" autocomplete="off" placeholder="Tìm công cụ, thao tác…">
    <kbd>/</kbd>
    <div class="hb-res hidden" id="hbRes"></div>
  </div>
</div>

<div class="hb-cols" id="hbCols">
  <!-- Cột trái -->
  <div class="hb-card">
    <div id="hbWorkBox">
      <div class="hb-hd">💼 Công cụ của tôi <small id="hbWorkN"></small></div>
      <div id="hbWork"></div>
    </div>
    <div id="hbPersonalBox">
      <div class="hb-hd hb-sep">🙋 Quản lý cá nhân</div>
      <div id="hbPersonal"></div>
    </div>
  </div>

  <!-- Cột phải -->
  <div class="hb-side">
    <div class="hb-alert hidden" id="hbAlert"></div>
    <div class="hb-card hidden" id="hbLinksBox">
      <div class="hb-hd">🔗 Liên kết gửi học viên</div>
      <div id="hbLinks"></div>
    </div>
    <div class="hb-card hidden" id="hbAdminBox">
      <div class="hb-hd">🛡 Quản trị <span class="tg">Quản trị viên</span></div>
      <div id="hbAdmin"></div>
    </div>
  </div>
</div>

<div class="hb-empty hidden" id="noPerm">
  <div class="big">🔒</div>
  <h3 style="margin:8px 0 4px">Tài khoản chưa được cấp quyền</h3>
  <p style="color:var(--text-soft)">Vui lòng liên hệ quản trị viên để được cấp quyền truy cập công việc.</p>
</div>
`,

    mount: function (ctx) {
      const esc = WCB_LAYOUT.esc;
      const $ = function (id) { return document.getElementById(id); };
      const user = ctx.user;
      const isAdmin = user.role === 'admin';

      // Lời chào theo giờ
      const now = new Date(), h = now.getHours();
      $('hbHello').textContent = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
      $('hbName').textContent = user.fullname || user.username;
      const d = now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
      $('hbDate').textContent = '☀️ ' + d.charAt(0).toUpperCase() + d.slice(1);
      $('hbWish').textContent = WISH;

      // Công cụ theo quyền
      const mine = WCB_LAYOUT.featuresOf(user);
      const work = mine.filter(function (m) { return m.group === 'work'; });
      const personal = mine.filter(function (m) { return m.group === 'personal'; });
      const adminItems = isAdmin ? WCB_MENU.filter(function (m) { return m.adminOnly; }) : [];

      function rowHtml(m) {
        const sc = SHORTCUTS[m.id] || [];
        return '<a class="hb-row" href="' + m.href + '" id="tile-' + m.id + '">' +
          '<div class="hb-ico">' + m.icon + '</div>' +
          '<div><b>' + esc(m.label) + '</b><div class="d">' + esc(m.desc || '') + '</div></div>' +
          '<div class="hb-sc">' + sc.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
          '<span class="ar">›</span></a>';
      }
      const SOON = '<div class="hb-soon">⏳ Sắp có — công cụ mới sẽ xuất hiện tại đây.</div>';

      $('hbWork').innerHTML = work.map(rowHtml).join('');
      $('hbWorkN').textContent = work.length ? work.length + ' công cụ' : '';
      $('hbWorkBox').classList.toggle('hidden', !work.length);
      $('hbPersonal').innerHTML = personal.map(rowHtml).join('') || SOON;
      $('hbPersonalBox').classList.toggle('hidden', !isAdmin && !personal.length);
      if (!work.length) $('hbPersonalBox').querySelector('.hb-hd').classList.remove('hb-sep');

      $('hbAdmin').innerHTML = adminItems.map(function (m) {
        return '<a class="hb-adm" href="' + m.href + '">' + m.icon + ' <b>' + esc(m.label) + '</b><span class="ar">›</span></a>';
      }).join('');
      $('hbAdminBox').classList.toggle('hidden', !adminItems.length);

      // Liên kết gửi học viên
      const perms = user.perms || [];
      const links = LINKS.filter(function (l) { return isAdmin || perms.indexOf(l.perm) >= 0; });
      $('hbLinks').innerHTML = links.map(function (l, i) {
        return '<div class="hb-link"><div class="hb-ico">' + l.icon + '</div><div class="tx"><b>' + esc(l.name) + '</b><span title="' + esc(l.url) + '">' + esc(l.url.replace(/^https?:\/\//, '')) + '</span></div>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-copy="' + i + '" title="Sao chép link">⧉ Sao chép</button>' +
          '<a class="btn btn-ghost btn-sm" href="' + esc(l.url) + '" target="_blank" rel="noopener" title="Mở link">↗</a></div>';
      }).join('');
      $('hbLinksBox').classList.toggle('hidden', !links.length);
      $('hbLinks').addEventListener('click', function (e) {
        const b = e.target.closest('[data-copy]'); if (!b) return;
        const url = links[+b.dataset.copy].url;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(
          function () { ctx.toast('Đã sao chép link: ' + url, 'success'); },
          function () { ctx.toast('Không sao chép được. Hãy bấm ↗ rồi sao chép trên thanh địa chỉ.', 'error'); });
      });

      const nothing = !isAdmin && !mine.length;
      $('noPerm').classList.toggle('hidden', !nothing);
      $('hbCols').classList.toggle('hidden', nothing);

      // Ô tìm: gõ để tìm công cụ / lối tắt, Enter mở mục đang chọn
      const all = work.concat(personal, adminItems);
      const ITEMS = [];
      all.forEach(function (m) {
        ITEMS.push({ href: m.href, icon: m.icon, text: m.label, sub: 'Mở công cụ', key: m.label + ' ' + (m.desc || '') });
        (SHORTCUTS[m.id] || []).forEach(function (s) { ITEMS.push({ href: m.href, icon: m.icon, text: s, sub: m.label, key: s + ' ' + m.label }); });
      });
      let RES = [], CUR = 0;
      function showRes() {
        const q = $('hbQ').value.trim();
        if (!q) { $('hbRes').classList.add('hidden'); return; }
        RES = ITEMS.filter(function (it) { return TIM.khop(it.key, q) && (WCB_LAYOUT.quanTri() || !adminItems.some(function (m) { return m.href === it.href; })); }).slice(0, 7);
        CUR = 0;
        $('hbRes').innerHTML = RES.length ? RES.map(function (it, i) {
          return '<a href="' + it.href + '"' + (i === 0 ? ' class="on"' : '') + '>' + it.icon + ' ' + esc(it.text) + '<small>' + esc(it.sub) + '</small></a>';
        }).join('') : '<div class="none">Không tìm thấy công cụ phù hợp.</div>';
        $('hbRes').classList.remove('hidden');
      }
      $('hbQ').addEventListener('input', showRes);
      $('hbQ').addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          if (!RES.length) return; e.preventDefault();
          CUR = (CUR + (e.key === 'ArrowDown' ? 1 : RES.length - 1)) % RES.length;
          $('hbRes').querySelectorAll('a').forEach(function (a, i) { a.classList.toggle('on', i === CUR); });
        } else if (e.key === 'Enter' && RES[CUR]) { location.hash = RES[CUR].href.split('#')[1]; }
        else if (e.key === 'Escape') { this.value = ''; showRes(); }
      });
      ctx.on(document, 'click', function (e) { if (!e.target.closest('.hb-search')) $('hbRes').classList.add('hidden'); });
      ctx.on(document, 'keydown', function (e) {
        if (e.key === '/' && document.activeElement !== $('hbQ') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('hbQ').focus(); }
      });

      // ⚠️ Cần chú ý: môn sắp hết mã (chỉ khi có quyền Mã kích hoạt)
      const codesTool = all.filter(function (m) { return m.id === 'codes'; })[0];
      if (codesTool) {
        (async function () {
          try {
            const res = await WCB.call('mosOverview');
            const low = res.mos.subjects.filter(function (s) { return s.left <= LOW; });
            const box = $('hbAlert');
            if (low.length) {
              box.className = 'hb-alert';
              box.innerHTML = '<b>⚠️ Cần chú ý</b><p>' + low.length + ' môn sắp hết mã kích hoạt: ' +
                low.map(function (s) { return esc(s.name) + ' (còn ' + s.left + ')'; }).join(', ') + '.</p>' +
                '<a class="btn btn-ghost btn-sm" href="' + codesTool.href + '">Mở kho mã →</a>';
            } else {
              box.className = 'hb-alert ok';
              box.innerHTML = '<b>✅ Mọi thứ ổn</b><p>Kho mã kích hoạt còn đủ dùng.</p>';
            }
          } catch (e) { /* lỗi mạng: không hiện ô nhắc */ }
        })();
      }
    }
  });
})();