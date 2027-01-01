/*********************************************************
 *  thk | KHUNG ỨNG DỤNG 1 TRANG (app.html)
 *  - Danh sách mục (menu) và quyền truy cập
 *  - Sidebar, thanh trên, chuyển mục KHÔNG tải lại trang
 *    (đổi nội dung bằng hiệu ứng mượt, giữ nguyên khung Glassy)
 *  Mỗi mục là 1 file trong thư mục views/ (vd views/ma-kich-hoat.js)
 *********************************************************/

/* ================== DANH SÁCH MỤC ==================
 * ✏️ Thứ tự các dòng dưới đây = thứ tự trên menu và ở Trang chủ. Muốn đổi thứ tự: cắt cả mục (2 dòng) dán lên / xuống.
 * ✏️ Muốn thêm công việc / mục mới: thêm 1 dòng vào đây + 1 file trong views/.
 *   id       : tên ngắn (cũng là phần sau dấu # trên đường link, vd app.html#codes)
 *   label    : chữ trên sidebar và trên thẻ ở Tổng quan
 *   icon     : biểu tượng (emoji)
 *   home     : true = trang Tổng quan
 *   perm     : mã quyền của mục (khớp FEATURES trong Apps Script Mã.gs)
 *   group    : 'work' = 💼 Công việc của tôi, 'personal' = 🙋 Quản lý cá nhân
 *   desc     : mô tả ngắn trên thẻ ở Tổng quan
 *   adminOnly: true = chỉ quản trị viên
 */
const WCB_MENU = [
  { id: 'dashboard', label: 'Trang chủ',         icon: '🏠', home: true },
  { id: 'mosreg',    label: 'Đăng ký thi MOS',   icon: '📝', perm: 'mosreg', group: 'work',
    desc: 'Xem, sửa, xếp ngày & ca thi, theo dõi lệ phí học viên' },
  { id: 'onthi',     label: 'Ôn thi sinh viên',  icon: '📚', perm: 'onthi', group: 'work',
    desc: 'Duyệt đăng ký, cấp mã + tài liệu, gửi mail cho học viên ôn thi' },
  { id: 'refund',    label: 'Danh sách tiền hoàn', icon: '💸', perm: 'refund', group: 'work',
    desc: 'Lưu người cần hoàn tiền, mã hoàn theo nhóm, theo dõi đã hoàn hay chưa' },
  { id: 'codes',     label: 'Mã kích hoạt',     icon: '🔑', perm: 'codes', group: 'work',
    desc: 'Cấp, thu hồi, nhập mã kích hoạt MOS và các nhóm khác' },
  { id: 'cert',      label: 'Phát chứng chỉ',    icon: '🎓', perm: 'cert', group: 'work',
    desc: 'Học viên điền thông tin nhận chứng chỉ, xem ai đã điền' },
  { id: 'notice',    label: 'Tạo thông báo',     icon: '📣', perm: 'notice', group: 'work',
    desc: 'Ghép thông báo mở đăng ký thi MOS để gửi nhóm Zalo' },
  { id: 'admin',     label: 'Quản lý tài khoản', icon: '👥', adminOnly: true },
  { id: 'web',       label: 'Cài đặt web',       icon: '🎨', adminOnly: true }
];
WCB_MENU.forEach(function (m, i) { m.href = 'app.html#' + m.id; m.goc = m.label; m.stt = i; });

/* ================== 🎨 CÀI ĐẶT WEB (tên, màu, menu) ==================
 * Sửa trên web: chế độ quản trị → 🎨 Cài đặt web. Chưa cài thì dùng tên trong js/config.js, thứ tự menu ở trên, màu vàng nắng.
 * ✏️ Bảng màu: thêm 1 dòng là có thêm 1 lựa chọn. nen1, nen2: nền khung (trên, dưới) · chu, chu2: chữ trên nền khung ·
 *    nhan: chữ nhấn, link · nhan2: viền nhấn · nhat: nền nhạt · nut1, nut2: nút chính · vien: viền bảng trắng */
const WEB_MAU = {
  vang:  { ten: 'Vàng nắng',     nen1: '#f9d55e', nen2: '#f1b72c', chu: '#3d2c04', chu2: '#6a4f0f', nhan: '#a86b00', nhan2: '#e0a21a', nhat: '#fff4d6', nut1: '#fbd157', nut2: '#f1b72c', vien: '#f3d27a' },
  xanh:  { ten: 'Xanh trời',     nen1: '#a3d8f6', nen2: '#5fb2e6', chu: '#08304d', chu2: '#16415f', nhan: '#0b6aa3', nhan2: '#2b95d6', nhat: '#e3f2fc', nut1: '#a3d8f6', nut2: '#6bbcea', vien: '#a9d6f0' },
  la:    { ten: 'Xanh lá',       nen1: '#b4e0b8', nen2: '#74c286', chu: '#0d3318', chu2: '#1b4525', nhan: '#22713a', nhan2: '#3f9d59', nhat: '#e5f5e8', nut1: '#b4e0b8', nut2: '#7fcb90', vien: '#bfe3c6' },
  hong:  { ten: 'Hồng phấn',     nen1: '#f9c6d3', nen2: '#f09ab3', chu: '#4a1023', chu2: '#662038', nhan: '#ad2a55', nhan2: '#d95d85', nhat: '#fdeaf0', nut1: '#f9c6d3', nut2: '#f2a3b9', vien: '#f4c3d0' },
  tim:   { ten: 'Tím oải hương', nen1: '#d5c9f4', nen2: '#b3a1e4', chu: '#2a1a57', chu2: '#3f2e70', nhan: '#6444b0', nhan2: '#8b6fd1', nhat: '#f0ebfc', nut1: '#d5c9f4', nut2: '#b9a8e8', vien: '#d3c8f0' },
  xam:   { ten: 'Xám bạc',       nen1: '#dfe3e8', nen2: '#b6bfca', chu: '#1f2937', chu2: '#374151', nhan: '#475569', nhan2: '#64748b', nhat: '#eef1f5', nut1: '#dfe3e8', nut2: '#bcc5d0', vien: '#cfd6de' }
};
const WEB_GOC = { ten: WCB_CONFIG.APP_NAME, tenPhu: WCB_CONFIG.APP_FULLNAME };
// Áp dụng cài đặt w (null = mặc định). Gọi được nhiều lần
function apDungWeb(w) {
  w = w || {};
  WCB_CONFIG.APP_NAME = w.ten || WEB_GOC.ten;
  WCB_CONFIG.APP_FULLNAME = w.ten ? (w.tenPhu || '') : WEB_GOC.tenPhu;
  // Menu: chỉ các mục công việc đổi được. Mục mới thêm vào code sau này chưa có trong cài đặt thì nằm sau các mục đã xếp
  const ds = Array.isArray(w.menu) ? w.menu : [], tt = {};
  ds.forEach(function (x, i) { tt[x.id] = i; });
  WCB_MENU.forEach(function (m) {
    const x = m.perm ? ds.find(function (y) { return y.id === m.id; }) : null;
    m.label = (x && x.ten) || m.goc; m.an = !!(x && x.an);
    m.tu = m.home ? -1 : m.perm ? (tt[m.id] != null ? tt[m.id] : 100 + m.stt) : 1000 + m.stt;
  });
  WCB_MENU.sort(function (a, b) { return a.tu - b.tu; });
  // Màu: vàng nắng là màu gốc trong css/theme.css nên không cần ghi thêm
  const c = Object.prototype.hasOwnProperty.call(WEB_MAU, w.mau || '') && w.mau !== 'vang' ? WEB_MAU[w.mau] : null;
  let st = document.getElementById('mau-web');        // không đặt "css-…" vì trùng mã kiểu của mục Cài đặt web
  if (!st) { st = document.createElement('style'); st.id = 'mau-web'; document.head.appendChild(st); }
  st.textContent = !c ? '' : ':root { --k-bg1: ' + c.nen1 + '; --k-bg2: ' + c.nen2 + '; --k-on-sun: ' + c.chu + '; --k-on-sun2: ' + c.chu2 + '; --k-gold: ' + c.nhan + '; --k-gold2: ' + c.nhan2 + '; --k-gold-soft: ' + c.nhat +
    '; --k-gold-ink: ' + c.nhan + '; --link: ' + c.nhan + '; --primary: ' + c.nhan + '; --primary-strong: ' + c.nhan + '; --sunny: ' + c.nhan2 + '; }\n' +
    'body:not(.cd-qt) { background: linear-gradient(165deg, ' + c.nen1 + ' 0%, ' + c.nen2 + ' 100%) fixed; }\n' +
    'body .btn-primary { background: linear-gradient(135deg, ' + c.nut1 + ', ' + c.nut2 + '); color: ' + c.chu + '; border-color: ' + c.nhan2 + '; box-shadow: 0 4px 12px rgba(40, 50, 70, .2); }\n' +
    'body .avatar { background: linear-gradient(135deg, ' + c.nhat + ', ' + c.nut2 + '); }\n' +
    'body:not(.cd-qt) .main, body .auth-card { border-color: ' + c.vien + '; }\n' +
    'body .hb-ico.hb-ico { background: ' + c.nhat + '; border-color: ' + c.vien + '; } body .hb-date.hb-date { background: ' + c.nhat + '; color: ' + c.nhan + '; } body .hb-row .ar { color: ' + c.nhan + '; }\n' +
    'body .ws-top, body .wst-a .ws-t.on { border-color: ' + c.vien + '; } body .wst-a .ws-t.on:not(.tc)::after { background: ' + c.nhan2 + '; }';
}
function docWebNho() { try { return JSON.parse(localStorage.getItem('thk_web') || 'null'); } catch (e) { return null; } }
apDungWeb(docWebNho());      // hiện đúng tên và màu ngay, không chờ máy chủ

/* Tìm kiếm dùng chung cho mọi mục: gõ có dấu, không dấu, HOA hay thường đều ra.
   TIM.khop(chữ cần dò, chữ gõ vào) -> true / false. Chưa gõ gì -> true
   - "nguyen van a" ra "Nguyễn Văn A"; gõ đảo tên "an nguyen" cũng ra "Nguyễn Văn An"
   - số điện thoại, CCCD gõ cách quãng "0912 345 678" cũng ra */
const TIM = (function () {
  function gon(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function khop(text, q) {
    q = gon(q);
    if (!q) return true;
    const t = gon(text);
    if (t.indexOf(q) >= 0) return true;
    if (/^[\d .\-]+$/.test(q)) { const so = q.replace(/\D/g, ''); return so.length >= 6 && t.replace(/[.\-]/g, '').indexOf(so) >= 0; }
    const tu = q.split(' ');
    if (tu.length < 2) return false;
    const co = {};
    t.split(/[^a-z0-9]+/).forEach(function (w) { co[w] = 1; });
    return tu.every(function (w) { return co[w] === 1; });
  }
  return { gon: gon, khop: khop };
})();

/* ================== 🛠 NÚT CHỈ HIỆN Ở CHẾ ĐỘ QUẢN TRỊ ==================
 * Chế độ thường ẩn mọi nút trong danh sách này (máy chủ cũng chặn nhân viên, xem CHI_QUAN_TRI trong Mã.gs).
 * ✏️ Muốn cho 1 nút hiện ở chế độ thường: xóa nút đó khỏi danh sách. Nút cài đặt mới thì thêm vào đây, hoặc ghi class="qt-only". */
const CHI_QUAN_TRI = [
  '.qt-only',
  // Đăng ký thi MOS: thêm / cài đặt / cất / bỏ file, cài đặt chung, trang tra cứu, danh sách trường
  '#mrAddOpen', '#mrGear', '#mrPubEdit', '#mrTrOpen', '[data-fadd]', '[data-fcfg]', '[data-farch]', '[data-funarch]', '[data-fmenu]', '[data-fdel]',
  // ... ngày thi, sức chứa, trả slot, hủy / dời cả ngày sang ngày mới
  '#mrPLich', '[data-gotab="lich"]', '#mrCapHead th:last-child', '#mrCapBody td:last-child:not(:first-child)', '#mrDNCloseL', '[data-day="new"]', '[data-day="cancel"]',
  // ... lưu mẫu tin, hạn chốt chung, quy tắc thi
  '[data-due="days"]', '[data-due="save"]', '[data-nb="tpl"]', '[data-nw="look"]',
  // Ôn thi: đợt, môn và mã, mẫu mail, script, thử gửi mail
  '#otAddBtn', '#otAddCard', '#otConnBtn', '[data-ot-script]', '#otActList [data-ot-guide]', '#otActWork [data-ot-guide]', '[data-mtest]', '#otPrep [data-prep]', '#otWork [data-goto="mon"]', '#otWork [data-goto="tpl"]',
  '#otFiles [data-kh]', '#otFiles [data-edit]', '#otFiles [data-arc]', '#otArcB [data-unarc]', '#otArcB [data-del]',
  // Mã kích hoạt: nhập mã, cài đặt, xóa hẳn, cất gọn
  '#importBtn', '#settingsBtn', '#catBox', '#hBody [data-act="delete"]',
  // Phát chứng chỉ, Tạo thông báo, Tiền hoàn
  '#pcSetup', '#tbTplBtn', '#tbAreasBtn', '#tbAreasBtn2', '#tbParts [data-edit]', '#tbParts [data-new]','#hhNhomBtn', '#hhXoa',
  // Trang chủ
  '#hbAdminBox'
];

/* ================== 💬 CHỮ GIẢI THÍCH ẨN Ở CHẾ ĐỘ THƯỜNG ==================
 * Nội dung các dòng này đã có trong nút 📖 Hướng dẫn (js/huong-dan.js).
 * ✏️ Chỉ ghi chữ giải thích cố định. KHÔNG ghi vào đây dòng có số liệu, cảnh báo, báo lỗi. Chữ mới thì có thể ghi class="giai-thich". */
const AN_GIAI_THICH = [
  '.giai-thich', '.ws-hint',
  '.mr-help', '#mrCIssue + .mr-note', '#mrDueBox .mr-row > .mr-note', '#mrPOver .hm-leg + .hm-note', '#mrArchHead .mr-faint',   // Đăng ký thi MOS
  '#otDList > .ot-small', '#otMEdit .hint:not(#otEdWarn)', '#otArcH small',                                                      // Ôn thi
  '#vStock .card-sub', '#vHistory .card-sub', '#pcHint', '.tb-hd small'                                                          // Mã kích hoạt, Phát chứng chỉ, Tạo thông báo
];

/* Nơi các file views/*.js đăng ký nội dung của mình */
const WCB_VIEWS = {};
function WCB_VIEW(def) { WCB_VIEWS[def.id] = def; }

const WCB_LAYOUT = (function () {

  /* ---------- Tiện ích ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function initial(name) {
    const parts = String(name || '?').trim().split(/\s+/);
    return (parts[parts.length - 1].charAt(0) || '?').toUpperCase();
  }
  function roleText(role) { return role === 'admin' ? 'Quản trị viên' : 'Thành viên'; }

  let toastTimer = null;
  function toast(text, type) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.className = 'toast alert alert-' + (type || 'success');
    el.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.remove(); }, 3500);
  }

  /* ---------- Quyền ---------- */
  function featuresOf(user) {
    const perms = user.perms || [];
    return WCB_MENU.filter(function (m) { return m.perm && (!m.an || QT) && (user.role === 'admin' || perms.indexOf(m.perm) >= 0); });
  }
  function canSee(user, m) {
    if (!m) return false;
    if (m.adminOnly) return user.role === 'admin' && QT;   // mục quản trị: chỉ mở ở chế độ quản trị
    if (m.an && !QT) return false;                          // mục đã ẩn ở 🎨 Cài đặt web: chỉ thấy ở chế độ quản trị
    if (user.role === 'admin') return true;
    if (m.home) return featuresOf(user).length === 0;   // tài khoản thường chỉ thấy Tổng quan khi chưa có quyền nào
    if (m.perm) return (user.perms || []).indexOf(m.perm) >= 0;
    return true;
  }
  function landingId(user) {
    const f = featuresOf(user);
    if (user.role !== 'admin' && f.length) return f[0].id;
    return 'dashboard';
  }
  // Chưa biết người dùng (vd mới mở web) -> app.html tự xác định mục cần vào
  function landingOf(user) { return user ? 'app.html#' + landingId(user) : 'app.html'; }

  /* ---------- 2 CHẾ ĐỘ: 👤 Thường / 🛠 Quản trị ----------
   * Chỉ tài khoản quản trị đổi được. Đăng nhập là vào chế độ thường; tải lại trang (F5) thì giữ chế độ đang dùng. */
  let QT = false;
  const QT_KEY = 'thk_chedo';
  function dauPhien() { return String(WCB.getToken()).slice(-8); }   // đổi phiên đăng nhập thì tự về chế độ thường
  function quanTri() { return QT; }
  function veCheDo() {
    document.body.classList.toggle('cd-qt', QT);
    document.body.classList.toggle('cd-thuong', !QT);
    document.querySelectorAll('#cdNut button').forEach(function (b) { const on = (b.dataset.cd === 'qt') === QT; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function datCheDo(on) {
    on = !!on && USER.role === 'admin';
    if (on === QT) return;
    QT = on;
    try { if (QT) sessionStorage.setItem(QT_KEY, dauPhien()); else sessionStorage.removeItem(QT_KEY); } catch (e) { /* bỏ qua */ }
    renderSidebar(); bindMiniToggle(); veCheDo();
    if (!QT) OPEN.slice().forEach(function (t) { if (!okKey(t.k)) closeTab(t.k); });   // đóng các tab chỉ dành cho quản trị
    if (!QT) Object.keys(PANES).forEach(function (k) { if (!okKey(k) && (!current || current.id !== k)) closePane(k); });
    if (current) markActive(current.view);
    document.dispatchEvent(new CustomEvent('thk-chedo', { detail: QT }));
    window.dispatchEvent(new Event('resize'));
    toast(QT ? 'Đã sang chế độ quản trị. Thay đổi ở đây ảnh hưởng tới mọi người dùng.' : 'Đã về chế độ thường.', 'info');
  }
  // Tạo nút đổi chế độ (cạnh chuông) và dải báo đang ở chế độ quản trị
  function taoCheDo(user, top) {
    const st = document.createElement('style'); st.id = 'css-chedo';
    // Lặp tên class để mạnh hơn kiểu "luôn hiện" của từng mục (vd các nút nhỏ trên thẻ file MOS)
    st.textContent = CHI_QUAN_TRI.concat(AN_GIAI_THICH).map(function (s) { return 'body.cd-thuong.cd-thuong.cd-thuong ' + s; }).join(',\n') + ', body.cd-qt .th-only { display: none !important; }';
    document.head.appendChild(st);
    if (USER.role === 'admin') {
      const n = document.createElement('div'); n.className = 'cd-nut'; n.id = 'cdNut'; n.setAttribute('role', 'group'); n.setAttribute('aria-label', 'Chế độ làm việc');
      n.innerHTML = '<button type="button" data-cd="th" title="Chế độ thường: làm việc hằng ngày">👤<span> Thường</span></button><button type="button" data-cd="qt" title="Chế độ quản trị: cài đặt, thêm dữ liệu">🛠<span> Quản trị</span></button>';
      n.addEventListener('click', function (e) { const b = e.target.closest('[data-cd]'); if (b) datCheDo(b.dataset.cd === 'qt'); });
      user.insertBefore(n, user.firstChild);
      const d = document.createElement('div'); d.className = 'cd-dai qt-only';
      d.innerHTML = '<b>🛠 Chế độ quản trị</b><span>Thay đổi ở đây ảnh hưởng tới mọi người dùng.</span><button type="button">← Về chế độ thường</button>';
      d.querySelector('button').addEventListener('click', function () { datCheDo(false); });
      top.parentNode.insertBefore(d, top.nextSibling);
    }
    veCheDo();
  }

  /* ---------- Khung ứng dụng ---------- */
  let USER = null;
  let current = null;        // { id, def, cleanups[] }
  let switching = Promise.resolve();

  function renderSidebar() {
    const items = WCB_MENU.filter(function (m) { return canSee(USER, m); }).map(function (m) {
      return '<a href="#' + m.id + '" data-nav="' + m.id + '"' + (m.an ? ' class="da-an"' : '') + ' title="' + esc(m.label) + (m.an ? ' (đang ẩn ở chế độ thường)' : '') + '"><span class="ico">' + m.icon + '</span><span class="lbl">' + esc(m.label) + '</span></a>';
    }).join('');
    document.getElementById('sidebar').innerHTML =
      '<div class="brand">' +
        '<div class="brand-logo"><img src="logo.svg" alt=""></div>' +
        '<div class="brand-text"><div class="brand-name">' + esc(WCB_CONFIG.APP_NAME) + '</div>' +
        '<div class="brand-sub">' + esc(WCB_CONFIG.APP_FULLNAME) + '</div></div>' +
      '</div>' +
      '<button class="sb-toggle" id="sbToggle" type="button" title="Thu gọn / mở rộng thanh bên">«</button>' +
      '<nav class="nav"><span class="nav-pill" id="navPill"></span><div class="nav-label">Menu</div>' + items + '</nav>' +
      '<div class="sidebar-user" title="' + esc(USER.fullname) + ' (@' + esc(USER.username) + ')">' +
        '<div class="avatar">' + esc(initial(USER.fullname)) + '</div>' +
        '<div class="user-meta">' +
          '<div class="user-name" title="' + esc(USER.fullname) + '">' + esc(USER.fullname) + '</div>' +
          '<div class="user-role">@' + esc(USER.username) + ' · ' + roleText(USER.role) + '</div>' +
        '</div>' +
      '</div>';
  }
  function markActive(id) {
    document.querySelectorAll('#sidebar [data-nav]').forEach(function (a) {
      const on = a.dataset.nav === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    movePill(id);
  }
  // Viên trắng trượt tới mục đang chọn (hiệu ứng theo mẫu)
  function movePill(id) {
    const pill = document.getElementById('navPill');
    const a = document.querySelector('#sidebar [data-nav="' + id + '"]');
    if (!pill) return;
    if (!a) { pill.classList.remove('on'); return; }
    pill.style.transform = 'translateY(' + a.offsetTop + 'px)';
    pill.style.height = a.offsetHeight + 'px';
    pill.classList.add('on');
  }
  window.addEventListener('resize', function () { if (current) movePill(current.view || current.id); });

  // Thu gọn sidebar thành biểu tượng (máy tính). Trình duyệt nhớ lựa chọn.
  function applyMini(on) {
    document.getElementById('app').classList.toggle('sb-mini', on);
    const b = document.getElementById('sbToggle');
    if (b) b.textContent = on ? '»' : '«';
    setTimeout(function () { if (current) movePill(current.view || current.id); }, 230);
  }
  function bindMiniToggle() {
    let on = false;
    try { on = localStorage.getItem('thk_sb_mini') === '1'; } catch (e) { /* bỏ qua */ }
    applyMini(on);
    document.getElementById('sbToggle').addEventListener('click', function () {
      on = !on; applyMini(on);
      try { localStorage.setItem('thk_sb_mini', on ? '1' : '0'); } catch (e) { /* bỏ qua */ }
    });
  }

  // Menu trên điện thoại
  function closeMobile() {
    document.getElementById('sidebar').classList.remove('open');
    const ov = document.querySelector('.sidebar-overlay');
    if (ov) ov.remove();
  }
  function bindMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    document.getElementById('menuBtn').addEventListener('click', function () {
      if (sidebar.classList.contains('open')) { closeMobile(); return; }
      sidebar.classList.add('open');
      const ov = document.createElement('div');
      ov.className = 'sidebar-overlay';
      ov.addEventListener('click', closeMobile);
      document.body.appendChild(ov);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMobile(); });
  }

  // CSS riêng của từng mục: chỉ chèn 1 lần
  function ensureCss(def) {
    if (!def.css || document.getElementById('css-' + def.id)) return;
    const st = document.createElement('style');
    st.id = 'css-' + def.id;
    st.textContent = def.css;
    document.head.appendChild(st);
  }

  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  const SKELETON = '<div class="sk" aria-hidden="true"><div class="sk-line" style="width:26%;height:22px"></div><div class="sk-line" style="width:44%"></div>' +
    '<div class="sk-row"><div class="sk-box" style="height:92px"></div><div class="sk-box" style="height:92px"></div><div class="sk-box" style="height:92px"></div><div class="sk-box" style="height:92px"></div></div>' +
    '<div class="sk-box" style="height:280px"></div></div>';

  /* ================== TAB LÀM VIỆC (bản 2.3) ==================
   * Mở 1 mục (menu trái, Trang chủ, nút ＋) -> hiện thêm 1 tab ở trên cùng. Bấm × để tắt tab.
   * Tab đã mở được GIỮ SẴN: chuyển qua lại tức thì, không tải lại dữ liệu. ↻ = tải lại dữ liệu mới nhất.
   * Mục có multi:true (Đăng ký thi MOS) mở được NHIỀU TAB, mỗi tab 1 file.
   * Chuột phải / đúp chuột vào tab: đặt tên tạm, đổi màu. Tên + màu chỉ lưu trên trình duyệt này,
   * riêng cho tài khoản đang đăng nhập. Các tab đang mở được nhớ lại khi tải lại trang.
   */
  // ✏️ Có thể sửa: bảng màu cho tab
  const TAB_COLORS = [['#e5383b', 'Đỏ'], ['#f28c28', 'Cam'], ['#d9a400', 'Vàng'], ['#2fa36b', 'Xanh lá'], ['#1c9bd8', 'Xanh trời'], ['#3b5bdb', 'Xanh dương'], ['#8e44ad', 'Tím'], ['#d6336c', 'Hồng'], ['#6b6358', 'Nâu xám']];
  const PRELOAD = true;          // ✏️ true = tự tải sẵn ở nền các mục chưa mở (mở tab mới là có ngay)
  const PRELOAD_GAP = 1500;      // ✏️ khoảng cách giữa 2 lần tải sẵn (mili giây) để không dồn yêu cầu
  let OPEN = [];                 // các tab đang mở (theo thứ tự): { k: khóa tab, n: tên tạm, c: màu, m: ghi nhớ của tab }
  let RENAMING = '';
  // Đếm số yêu cầu đang gửi tới máy chủ (để biết mục đã tải xong)
  let INFLIGHT = 0;
  if (typeof WCB !== 'undefined' && !WCB.__count) {
    const _call = WCB.call;
    WCB.call = function () { INFLIGHT++; return Promise.resolve(_call.apply(WCB, arguments)).finally(function () { INFLIGHT--; }); };
    WCB.__count = true;
  }
  const PANES = {};              // id -> { id, def, pane, acts, sub, title, cleanups, bodyCls, scroll }

  const TAB_CSS = `
.vpane { display: flex; flex-direction: column; gap: inherit; }
.vpane.off, .vacts.off { display: none !important; }
.vpane.vbg { position: fixed; left: -12000px; top: 0; height: 100vh; overflow: hidden; visibility: hidden; pointer-events: none; }
.vpane.entering { animation: vpIn .22s ease; }
@keyframes vpIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.vacts { display: contents; }
.ws-tabs { display: flex; align-items: flex-end; gap: 4px; overflow-x: auto; scrollbar-width: none; }
.ws-tabs::-webkit-scrollbar { display: none; }
.ws-t, .ws-t:hover { text-decoration: none !important; }
.ws-t { position: relative; display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; text-decoration: none; color: var(--text-soft); font-weight: 700; font-size: 13.5px; cursor: pointer; user-select: none; }
.ws-t .i { font-size: 15px; }
.ws-t .st { width: 7px; height: 7px; border-radius: 50%; background: #d8d2c6; flex: none; }
.ws-t.ready .st { background: #2fa36b; }
.ws-t.loading .st { background: #e0a21a; animation: wsPulse 1s infinite; }
@keyframes wsPulse { 50% { opacity: .3; } }
.ws-t .rl { display: none; border: 0; background: none; font: inherit; font-size: 14px; color: var(--text-faint); cursor: pointer; padding: 0 2px; border-radius: 6px; }
.ws-t.on .rl { display: inline-block; }
.ws-t .rl:hover { color: #a86b00; background: #fff4d6; }
.ws-t .k { font-size: 10.5px; font-weight: 700; color: var(--text-faint); border: 1px solid var(--line); border-radius: 5px; padding: 0 4px; }
.ws-sp { flex: 1; }
.ws-hint { font-size: 11.5px; color: var(--text-faint); white-space: nowrap; padding: 0 6px 8px; }
/* Kiểu A: tab như trình duyệt, nằm trên cùng */
.wst-a { margin: 6px -6px -12px; min-height: 44px; padding: 0 6px; border-bottom: 1px solid #f0dca6; }
.wst-a .ws-t { padding: 9px 14px 10px; border-radius: 12px 12px 0 0; border: 1px solid transparent; border-bottom: 0; margin-bottom: -1px; }
.wst-a .ws-t:hover { background: rgba(255,255,255,.6); color: var(--text); }
.wst-a .ws-t.on { background: #fff; color: var(--text); border-color: #f0dca6; box-shadow: 0 -4px 14px rgba(120,80,0,.06); }
.wst-a .ws-t.on::after { content: ''; position: absolute; left: 14px; right: 14px; top: 0; height: 3px; border-radius: 0 0 3px 3px; background: #e0a21a; }
.ws-t .x { border: 0; background: none; font: inherit; font-size: 15px; line-height: 1; color: var(--text-faint); cursor: pointer; width: 20px; height: 20px; border-radius: 6px; display: grid; place-items: center; margin-right: -6px; }
.ws-t .x:hover { background: #fde2e2; color: #b4232f; }
.ws-add { flex: none; align-self: center; margin: 0 0 4px 4px; width: 32px; height: 32px; border-radius: 10px; border: 1px dashed #e8cf8e; background: rgba(255,255,255,.55); font: inherit; font-size: 18px; font-weight: 700; color: #a86b00; cursor: pointer; }
.ws-add:hover { background: #fff; border-style: solid; }
.ws-menu { position: fixed; z-index: 70; background: #fff; border: 1px solid #f0dca6; border-radius: 14px; box-shadow: 0 16px 40px rgba(60,48,25,.2); padding: 6px; min-width: 250px; }
.ws-menu .h { font-size: 11.5px; font-weight: 700; color: var(--text-faint); text-transform: uppercase; letter-spacing: .05em; padding: 6px 10px 4px; }
.ws-menu button { display: flex; width: 100%; align-items: center; gap: 10px; border: 0; background: none; font: inherit; font-size: 14px; font-weight: 600; color: var(--text); text-align: left; padding: 8px 10px; border-radius: 9px; cursor: pointer; }
.ws-menu button:hover { background: #fff6dc; }
.ws-menu button .ok { margin-left: auto; font-size: 12px; color: #1f6b3d; }
.ws-menu hr { border: 0; border-top: 1px solid var(--line); margin: 5px 4px; }
.ws-menu .tip { font-size: 12px; color: var(--text-faint); padding: 4px 10px 6px; }
.ws-menu .ws-colors { display: flex; flex-wrap: wrap; gap: 7px; padding: 4px 10px 8px; }
.ws-menu .ws-colors button { width: 22px; height: 22px; padding: 0; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.15); display: block; }
.ws-menu .ws-colors button.on { box-shadow: 0 0 0 2px var(--text); }
.ws-menu .ws-colors button.none { background: #fff; color: var(--text-faint); font-size: 12px; line-height: 1; display: grid; place-items: center; }
.ws-t .l { max-width: 230px; overflow: hidden; text-overflow: ellipsis; }
.ws-t input.ren { font: inherit; font-size: 13.5px; width: 170px; border: 1px solid #e0a21a; border-radius: 6px; padding: 1px 6px; background: #fff; color: var(--text); outline: none; }
.ws-t.tc { color: color-mix(in srgb, var(--tc) 72%, #222); background: color-mix(in srgb, var(--tc) 13%, transparent); }
.ws-t.tc::before { content: ''; position: absolute; left: 12px; right: 12px; top: 0; height: 3px; border-radius: 0 0 3px 3px; background: var(--tc); }
.wst-a .ws-t.tc:hover { background: color-mix(in srgb, var(--tc) 20%, #fff); }
.wst-a .ws-t.tc.on { background: color-mix(in srgb, var(--tc) 8%, #fff); border-color: color-mix(in srgb, var(--tc) 45%, #f0dca6); }
.wst-a .ws-t.tc.on::after { background: var(--tc); }
@media (max-width: 1300px) { .ws-hint { display: none; } }
@media (max-width: 900px) { .ws-t .k { display: none; } .ws-t .l { font-size: 13px; } }
/* Hàng trên cùng: các tab (trái) + chuông 🔔, Đăng xuất (phải) */
.ws-top { display: flex; align-items: center; position: relative; z-index: 45; margin: 6px -6px -12px; border-bottom: 1px solid #f0dca6; }
/* Đang mở bảng nổi: menu trái và hàng tab nằm dưới bảng */
body:has(.vpane:not(.off) .modal-backdrop:not(.hidden)) .sidebar.glass { z-index: 0; }
.ws-top .ws-tabs { flex: 1; min-width: 0; margin: 0; border-bottom: 0; }
.ws-top .ws-t { flex: none; }
.ws-user { flex: none; display: flex; align-items: center; gap: 8px; padding: 0 6px 4px 10px; }
@media (max-width: 900px) { .ws-user .btn-text { display: none; } .ws-user { gap: 6px; padding-left: 6px; } }
/* ✏️ Ô lọc / ô tìm ĐANG LỌC: đổi màu đỏ ở 3 dòng dưới (viền, nền, chữ) */
.input.is-filtering, body .input.input.is-filtering, body.mr-pro .input.input.is-filtering, .is-filtering-box { border-color: #d92d20 !important; background-color: #fde8e8 !important; color: #a4161a !important; }
.input.is-filtering, body .input.input.is-filtering { font-weight: 700; box-shadow: 0 0 0 2px rgba(217,45,32,.28) !important; }
.input.is-filtering option { background: #fff; color: #2b2620; font-weight: 400; }
.is-filtering-box { border: 1px solid #d92d20; border-radius: 8px; padding: 3px 8px; font-weight: 700; }
/* ✏️ Nút "Quay lại" dùng chung (Đăng ký thi MOS, Ôn thi): đổi màu nền ở 2 dòng dưới */
.btn.back-btn { background: #a4161a; color: #fff; border: 1px solid #a4161a; font-size: 14px; font-weight: 700; padding: 8px 18px; border-radius: 999px; box-shadow: 0 6px 16px rgba(164,22,26,.28); white-space: nowrap; }
.btn.back-btn:hover { background: #7f1013; border-color: #7f1013; color: #fff; }
.btn.back-btn.hidden { display: none; }
/* Luôn ở góc trên bên phải, ngang tiêu đề, kể cả khi các nút khác xuống dòng */
.main > .topbar { position: relative; }
.btn.back-btn { position: absolute; top: 12px; right: 2px; }
.main > .topbar.glass:has(.vacts:not(.off) .back-btn:not(.hidden)) { padding-right: 142px !important; }
@media (max-width: 700px) { .main > .topbar.glass:has(.vacts:not(.off) .back-btn:not(.hidden)) { padding-right: 2px !important; } .btn.back-btn { padding: 6px 14px; font-size: 13px; } }
`;

  /* ✏️ Các ô lọc trong web: khi đang lọc (khác "Tất cả") thì ô chuyển sang màu đỏ. Thêm ô lọc mới thì ghi thêm id vào đây. */
  const FILTER_IDS = [
    'mrQ', 'mrF', 'mrFD', 'mrOffDate',                                   // Đăng ký thi MOS
    'otQ', 'otHow', 'otMQ', 'otMF', 'otMaQ',                             // Ôn thi
    'hhQ', 'hhNhom',                                                     // Danh sách tiền hoàn
    'ccWhere', 'ccSearch', 'pkSearch', 'pkArea', 'pkColor', 'pkDoneOnly', // Phát chứng chỉ
    'pkQ', 'hSearch', 'hSubject',                                        // Mã kích hoạt
    'tbTQ',                                                              // Tạo thông báo
    'search', 'filterStatus', 'filterRole'                               // Quản lý tài khoản
  ];
  const FILTER_SEL = FILTER_IDS.map(function (x) { return '#' + x; }).join(',');
  function markFilters() {
    document.querySelectorAll(FILTER_SEL).forEach(function (el) {
      if (el.type === 'checkbox') { (el.closest('label') || el).classList.toggle('is-filtering-box', el.checked); return; }
      const v = String(el.value || '').trim();
      el.classList.toggle('is-filtering', v !== '' && v !== 'all');
    });
  }
  let markTimer = 0;
  function markSoon() { if (!markTimer) markTimer = setTimeout(function () { markTimer = 0; markFilters(); }, 40); }
  function watchFilters() {
    ['input', 'change', 'click'].forEach(function (ev) { document.addEventListener(ev, markSoon, true); });
    new MutationObserver(markSoon).observe(document.getElementById('view'), { childList: true, subtree: true });   // web tự đổi ô lọc
    markSoon();
  }

  function tabsEl() { return document.getElementById('wsTabs'); }
  function homeId() { return landingId(USER); }
  function baseOf(k) { return String(k || '').split('~')[0]; }
  function menuOf(v) { return WCB_MENU.find(function (m) { return m.id === v; }); }
  function isMulti(v) { return !!(WCB_VIEWS[v] && WCB_VIEWS[v].multi); }
  function tabOf(k) { return OPEN.find(function (t) { return t.k === k; }); }
  function tabKey() { return 'thk_tabs_' + ((USER && USER.username) || ''); }
  function saveTabs() { try { localStorage.setItem(tabKey(), JSON.stringify(OPEN)); } catch (e) { /* bỏ qua */ } }
  function okKey(k) {
    const v = baseOf(k), m = menuOf(v);
    return !!(m && canSee(USER, m) && WCB_VIEWS[v] && (k === v || (isMulti(v) && /^[a-z]+~\d+$/i.test(k))));
  }
  function loadTabs() {
    let a = []; try { a = JSON.parse(localStorage.getItem(tabKey()) || '[]'); } catch (e) { a = []; }
    const seen = {};
    OPEN = [];
    (Array.isArray(a) ? a : []).forEach(function (t) {
      if (typeof t === 'string') t = { k: t };
      if (!t || !t.k || seen[t.k] || !okKey(t.k)) return;
      seen[t.k] = 1; OPEN.push({ k: t.k, n: t.n || '', c: t.c || '', m: t.m || {} });
    });
    const h = tabOf(homeId());
    OPEN = [h || { k: homeId(), n: '', c: '', m: {} }].concat(OPEN.filter(function (t) { return t.k !== homeId(); }));
  }
  function addTab(k) { if (!tabOf(k)) { OPEN.push({ k: k, n: '', c: '', m: {} }); saveTabs(); } }
  function newKey(v) { let n = 2; while (tabOf(v + '~' + n) || PANES[v + '~' + n]) n++; return v + '~' + n; }
  function openNew(v) { location.hash = '#' + (isMulti(v) && tabOf(v) ? newKey(v) : v); }
  function tabLabel(t) {
    if (t.n) return t.n;
    const v = baseOf(t.k), m = menuOf(v), P = PANES[t.k];
    if (isMulti(v) && P && /^📄\s*/.test(P.sub || '')) return P.sub.replace(/^📄\s*/, '');   // tên file đang mở
    return m.label + (t.k !== v ? ' (' + t.k.split('~')[1] + ')' : '');
  }

  function ensureTabs() {
    if (tabsEl()) return;
    const st = document.createElement('style'); st.id = 'css-wstabs'; st.textContent = TAB_CSS; document.head.appendChild(st);
    watchFilters();
    const nav = document.createElement('nav');
    nav.id = 'wsTabs'; nav.className = 'ws-tabs wst-a'; nav.setAttribute('aria-label', 'Tab làm việc');
    const head = document.querySelector('.main > .topbar');
    // Hàng trên cùng: tab bên trái, chuông 🔔 + Đăng xuất bên phải
    const top = document.createElement('div'); top.className = 'ws-top';
    const user = document.createElement('div'); user.className = 'ws-user';
    head.parentNode.insertBefore(top, head);
    top.appendChild(nav); top.appendChild(user);
    const bell = document.querySelector('.bell-wrap'), out = document.getElementById('logoutBtn');
    if (bell) user.appendChild(bell);
    if (out) user.appendChild(out);
    taoCheDo(user, top);
    loadTabs();
    nav.addEventListener('click', function (e) {
      if (e.target.closest('input.ren')) { e.preventDefault(); return; }
      const rl = e.target.closest('[data-wsr]');
      if (rl) { e.preventDefault(); e.stopPropagation(); reloadPane(rl.dataset.wsr); return; }
      const x = e.target.closest('[data-wsx]');
      if (x) { e.preventDefault(); e.stopPropagation(); closeTab(x.dataset.wsx); return; }
      if (e.target.closest('#wsAdd')) { e.preventDefault(); e.stopPropagation(); addMenu(); }
    });
    nav.addEventListener('dblclick', function (e) {
      const t = e.target.closest('[data-ws]'); if (!t || e.target.closest('button,input')) return;
      e.preventDefault(); startRename(t.dataset.ws);
    });
    nav.addEventListener('contextmenu', function (e) {
      const t = e.target.closest('[data-ws]'); if (!t) return;
      e.preventDefault(); tabMenu(t.dataset.ws, e.clientX, e.clientY);
    });
    // Bấm nút giữa chuột (con lăn) vào tab = tắt tab, giống trình duyệt
    nav.addEventListener('auxclick', function (e) {
      const t = e.target.closest('[data-ws]');
      if (t && e.button === 1) { e.preventDefault(); closeTab(t.dataset.ws); }
    });
    nav.addEventListener('mousedown', function (e) { if (e.button === 1 && e.target.closest('[data-ws]')) e.preventDefault(); });
    // Alt + số: chuyển nhanh tới tab 1, 2, 3... · Alt + W: tắt tab đang mở
    document.addEventListener('keydown', function (e) {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'w' || e.key === 'W') { if (current) { e.preventDefault(); closeTab(current.id); } return; }
      const n = Number(e.key); if (!n) return;
      const t = OPEN[n - 1]; if (!t) return;
      e.preventDefault(); location.hash = '#' + t.k;
    });
    document.addEventListener('mousedown', function (e) { if (!e.target.closest('.ws-menu') && !e.target.closest('#wsAdd')) closeMenu(); });
    window.addEventListener('blur', closeMenu);
  }

  /* ---------- Menu nhỏ (nút ＋ và chuột phải vào tab) ---------- */
  function closeMenu() { const m = document.querySelector('.ws-menu'); if (m) m.remove(); }
  function popMenu(html, x, y, onClick) {
    closeMenu();
    const menu = document.createElement('div'); menu.className = 'ws-menu'; menu.innerHTML = html;
    document.body.appendChild(menu);
    menu.style.top = Math.max(8, Math.min(y, window.innerHeight - menu.offsetHeight - 8)) + 'px';
    menu.style.left = Math.max(8, Math.min(x, window.innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.addEventListener('click', function (e) { const b = e.target.closest('button'); if (b) onClick(b); });
    return menu;
  }
  function addMenu() {
    if (document.querySelector('.ws-menu')) { closeMenu(); return; }
    const r = document.getElementById('wsAdd').getBoundingClientRect();
    popMenu('<div class="h">Mở tab mới</div>' + tabItems().map(function (m) {
      const open = !!tabOf(m.id);
      const note = open ? (isMulti(m.id) ? '＋ thêm tab' : 'đang mở') : '';
      return '<button type="button" data-wsopen="' + m.id + '"><span>' + m.icon + '</span>' + esc(m.label) + (note ? '<span class="ok">' + note + '</span>' : '') + '</button>';
    }).join('') + (OPEN.length > 1 ? '<hr><button type="button" data-wsall>✖ Tắt các tab khác</button>' : '') +
      '<div class="tip">💡 Chuột phải vào tab để đặt tên tạm, đổi màu</div>', r.left, r.bottom + 6, function (b) {
      closeMenu();
      if (b.dataset.wsopen) { openNew(b.dataset.wsopen); return; }
      if (b.hasAttribute('data-wsall')) OPEN.slice().forEach(function (t) { if (t.k !== homeId() && (!current || t.k !== current.id)) closeTab(t.k); });
    });
  }
  function tabMenu(k, x, y) {
    const t = tabOf(k); if (!t) return;
    const v = baseOf(k), m = menuOf(v);
    popMenu('<div class="h">' + esc(tabLabel(t)) + '</div>' +
      '<button type="button" data-a="ren"><span>✏️</span>Đặt tên tạm<span class="ok" style="color:var(--text-faint)">đúp chuột</span></button>' +
      (t.n ? '<button type="button" data-a="unren"><span>↺</span>Bỏ tên tạm</button>' : '') +
      '<div class="h">Màu tab</div><div class="ws-colors">' + TAB_COLORS.map(function (c) {
        return '<button type="button" data-col="' + c[0] + '" title="' + c[1] + '" style="background:' + c[0] + '"' + (t.c === c[0] ? ' class="on"' : '') + '></button>';
      }).join('') + '<button type="button" data-col="" class="none' + (!t.c ? ' on' : '') + '" title="Không màu">✕</button></div><hr>' +
      (isMulti(v) ? '<button type="button" data-a="dup"><span>⧉</span>Mở thêm 1 tab ' + esc(m.label) + '</button>' : '') +
      '<button type="button" data-a="reload"><span>↻</span>Tải lại dữ liệu</button>' +
      (k !== homeId() ? '<button type="button" data-a="close"><span>×</span>Tắt tab<span class="ok" style="color:var(--text-faint)">Alt+W</span></button>' : ''), x, y, function (b) {
      if (b.hasAttribute('data-col')) { t.c = b.dataset.col; saveTabs(); closeMenu(); renderTabs(); return; }
      const a = b.dataset.a; closeMenu();
      if (a === 'ren') startRename(k);
      else if (a === 'unren') { t.n = ''; saveTabs(); renderTabs(); }
      else if (a === 'dup') location.hash = '#' + newKey(v);
      else if (a === 'reload') { if (!current || current.id !== k) location.hash = '#' + k; setTimeout(function () { reloadPane(k); }, 60); }
      else if (a === 'close') closeTab(k);
    });
  }
  // Đặt tên tạm ngay trên tab
  function startRename(k) {
    const t = tabOf(k), el = tabsEl() && tabsEl().querySelector('[data-ws="' + k + '"] .l'); if (!t || !el) return;
    RENAMING = k;
    const inp = document.createElement('input'); inp.className = 'ren'; inp.maxLength = 40; inp.value = tabLabel(t);
    inp.placeholder = menuOf(baseOf(k)).label;
    el.replaceWith(inp); inp.focus(); inp.select();
    let done = false;
    function finish(save) {
      if (done) return; done = true; RENAMING = '';
      if (save) { const v = inp.value.trim(); t.n = v && v !== tabLabel({ k: k, n: '' }) ? v : ''; saveTabs(); }
      renderTabs();
    }
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); finish(true); } else if (e.key === 'Escape') finish(false); });
    inp.addEventListener('blur', function () { finish(true); });
  }

  // Tắt 1 tab: bỏ khỏi thanh tab, xóa dữ liệu đang giữ (mục chính được tải sẵn lại bản mới ở nền)
  function closeTab(k) {
    if (k === homeId()) return;               // Trang chủ luôn mở
    const i = OPEN.findIndex(function (t) { return t.k === k; }); if (i < 0) return;
    OPEN.splice(i, 1); saveTabs();
    if (current && current.id === k) {
      const next = OPEN[i] || OPEN[i - 1] || { k: homeId() };
      location.hash = '#' + next.k;           // chuyển sang tab bên cạnh
      setTimeout(function () { closePane(k); renderTabs(); rewarm(k); }, 50);
    } else { closePane(k); rewarm(k); }
    renderTabs();
  }
  function rewarm(k) {
    if (!PRELOAD || k !== baseOf(k)) return;
    setTimeout(function () { if (!PANES[k] && !tabOf(k) && okKey(k)) { try { mountPane(k, false); } catch (e) { /* bỏ qua */ } } }, 1500);
  }
  function tabItems() { return WCB_MENU.filter(function (m) { return canSee(USER, m) && WCB_VIEWS[m.id]; }); }
  function renderTabs() {
    const nav = tabsEl(); if (!nav || RENAMING) return;
    const cur = current && current.id;
    nav.innerHTML = OPEN.map(function (t, i) {
      const k = t.k, m = menuOf(baseOf(k)); if (!m) return '';
      const P = PANES[k];
      const cls = 'ws-t' + (k === cur ? ' on' : '') + (P ? (P.ready ? ' ready' : ' loading') : '') + (t.c ? ' tc' : '');
      const tip = tabLabel(t) + (t.n ? ' · ' + m.label : '') + (P ? (P.ready ? ' · đã tải sẵn' : ' · đang tải…') : '') + (i < 9 ? ' (Alt+' + (i + 1) + ')' : '') + ' · chuột phải: đổi tên, màu';
      return '<a class="' + cls + '" href="#' + k + '" data-ws="' + k + '" title="' + esc(tip) + '"' + (t.c ? ' style="--tc:' + esc(t.c) + '"' : '') + '>' +
        '<span class="i">' + m.icon + '</span><span class="l">' + esc(tabLabel(t)) + '</span><span class="st"></span>' +
        (k === cur ? '<button class="rl" type="button" data-wsr="' + k + '" title="Tải lại dữ liệu tab này">↻</button>' : '') +
        (k !== homeId() ? '<button class="x" type="button" data-wsx="' + k + '" title="Tắt tab (Alt+W)">×</button>' : '') + '</a>';
    }).join('') + '<button class="ws-add" id="wsAdd" type="button" title="Mở tab mới">＋</button>' +
      '<span class="ws-sp"></span><span class="ws-hint">Alt + số: chuyển tab · Alt + W: tắt tab · chuột phải: đổi tên, màu</span>';
    const on = nav.querySelector('.ws-t.on');
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* bỏ qua */ } }
  }

  function tenMuc(def, m) { return m.label !== m.goc ? m.label : def.title || m.label; }      // đã đổi tên ở 🎨 Cài đặt web thì tiêu đề đổi theo
  function veTenWeb() { document.querySelectorAll('[data-app-name]').forEach(function (el) { el.textContent = [WCB_CONFIG.APP_NAME, WCB_CONFIG.APP_FULLNAME].filter(Boolean).join(' · '); }); }
  // Vẽ lại khung sau khi lưu 🎨 Cài đặt web, không tải lại trang để không mất việc đang làm ở tab khác
  function doiWeb(w) {
    try { localStorage.setItem('thk_web', JSON.stringify(w || null)); } catch (e) { /* bỏ qua */ }
    apDungWeb(w);
    Object.keys(PANES).forEach(function (k) { const P = PANES[k]; P.title = tenMuc(P.def, menuOf(P.view)); });
    if (PANES.dashboard && (!current || current.id !== 'dashboard')) closePane('dashboard');      // Trang chủ vẽ lại theo menu mới
    renderSidebar(); bindMiniToggle(); veTenWeb(); renderTabs();
    if (current) { applyHead(current); markActive(current.view); }
  }
  function applyHead(P) {
    if (typeof WCB_HD !== 'undefined') WCB_HD.dat(P.view);               // nút 📖 Hướng dẫn của mục đang mở
    document.getElementById('viewTitle').textContent = P.title;
    document.getElementById('viewSub').textContent = P.sub || '';
    const badge = (document.title.match(/^\(\d+\+?\)\s*/) || [''])[0];   // giữ số đếm của chuông 🔔
    document.title = badge + P.title + ' | ' + WCB_CONFIG.APP_NAME;
  }
  function hidePane(P) {
    P.scroll = window.scrollY;
    P.pane.classList.add('off'); P.acts.classList.add('off');
    P.bodyCls.forEach(function (c) { document.body.classList.remove(c); });
  }
  function showPane(P) {
    current = P;
    P.bodyCls.forEach(function (c) { document.body.classList.add(c); });
    P.pane.classList.remove('off', 'vbg'); P.acts.classList.remove('off');
    P.pane.classList.remove('entering'); void P.pane.offsetWidth; P.pane.classList.add('entering');
    applyHead(P); markActive(P.view); renderTabs();
    P.onShow.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
    window.scrollTo(0, P.scroll || 0);
    window.dispatchEvent(new Event('resize'));   // mục tự căn lại (vd thanh ghim của Đăng ký thi)
  }

  // Tạo + chạy 1 mục. visible=false: tải ngầm ở nền (không hiện ra)
  function mountPane(id, visible) {   // id = khóa tab, vd 'mosreg' hoặc 'mosreg~2'
    const v = baseOf(id), def = WCB_VIEWS[v], meta = menuOf(v);
    ensureCss(def);
    const pane = document.createElement('div');
    pane.className = 'vpane' + (visible ? '' : ' vbg'); pane.dataset.pane = id;
    if (!visible) pane.style.width = document.getElementById('view').clientWidth + 'px';
    pane.innerHTML = def.html || '';
    document.getElementById('view').appendChild(pane);
    const acts = document.createElement('span');
    acts.className = 'vacts' + (visible ? '' : ' off'); acts.innerHTML = def.actions || '';
    document.getElementById('viewActions').appendChild(acts);
    const P = { id: id, view: v, def: def, pane: pane, acts: acts, sub: def.sub || '', title: tenMuc(def, meta), cleanups: [], bodyCls: [], onShow: [], ready: false };
    PANES[id] = P;
    if (visible) { current = P; applyHead(P); markActive(v); }
    renderTabs();
    const before = Array.prototype.slice.call(document.body.classList);
    const ctx = {
      user: USER, esc: esc, toast: toast,
      setSub: function (t) { P.sub = t; if (current === P) document.getElementById('viewSub').textContent = t; if (isMulti(v)) renderTabs(); },
      // Tìm phần tử trong khung của CHÍNH tab này (để 1 mục mở được nhiều tab)
      $: function (x) { const q = '#' + (window.CSS && CSS.escape ? CSS.escape(x) : x); return P.pane.querySelector(q) || P.acts.querySelector(q); },
      root: {
        querySelector: function (q) { q = q.replace(/^#view\s+/, ''); return P.pane.querySelector(q) || P.acts.querySelector(q); },
        querySelectorAll: function (q) { q = q.replace(/^#view\s+/, ''); return Array.prototype.slice.call(P.pane.querySelectorAll(q)).concat(Array.prototype.slice.call(P.acts.querySelectorAll(q))); }
      },
      actsEl: acts, instKey: id,
      onShow: function (fn) { P.onShow.push(fn); },
      // Ghi nhớ nhỏ của riêng tab (vd file đang mở), giữ cả khi F5
      memo: function (key, val) {
        const t = tabOf(id);
        if (arguments.length < 2) return t && t.m ? t.m[key] : undefined;
        if (t) { t.m = t.m || {}; if (t.m[key] !== val) { t.m[key] = val; saveTabs(); } }
      },
      // Gắn sự kiện vào document/window: chỉ chạy khi mục đang mở, tự gỡ khi đóng mục
      on: function (target, type, fn) {
        const g = function (e) { if (current === P) return fn.call(this, e); };
        target.addEventListener(type, g); P.cleanups.push(function () { target.removeEventListener(type, g); });
      }
    };
    try { def.mount(ctx); } catch (e) { console.error(e); toast('Lỗi khi mở mục: ' + e.message, 'error'); }
    document.body.classList.forEach(function (c) { if (before.indexOf(c) < 0) P.bodyCls.push(c); });
    if (current !== P) P.bodyCls.forEach(function (c) { document.body.classList.remove(c); });
    // Nút mà mục tự chuyển lên thanh tiêu đề -> gom vào nhóm nút của mục
    Array.prototype.slice.call(document.getElementById('viewActions').children).forEach(function (el) { if (!el.classList.contains('vacts')) acts.appendChild(el); });
    // Đánh dấu "đã tải" khi mục hết gọi máy chủ (tối đa 8 giây)
    const t0 = Date.now();
    (function chk() {
      if (PANES[id] !== P) return;
      if (INFLIGHT === 0 && Date.now() - t0 > 600 || Date.now() - t0 > 8000) {
        P.ready = true;
        if (current !== P && P.pane.classList.contains('vbg')) { P.pane.classList.remove('vbg'); P.pane.classList.add('off'); P.pane.style.width = ''; }
        renderTabs(); return;
      }
      setTimeout(chk, 300);
    })();
    return P;
  }
  function closePane(id) {
    const P = PANES[id]; if (!P) return;
    P.cleanups.forEach(function (fn) { try { fn(); } catch (e) { /* bỏ qua */ } });
    if (P.def.unmount) { try { P.def.unmount(); } catch (e) { /* bỏ qua */ } }
    P.bodyCls.forEach(function (c) { document.body.classList.remove(c); });
    P.pane.remove(); P.acts.remove();
    delete PANES[id];
    if (current === P) current = null;
  }
  function reloadPane(id) {
    switching = switching.then(function () {
      closePane(id);
      const P = mountPane(id, true);
      P.pane.classList.add('entering');
      toast('Đang tải lại dữ liệu mới nhất…', 'info');
    });
  }

  // Đổi sang mục id (không tải lại trang)
  async function show(id) {   // id = khóa tab
    if (!okKey(id)) {
      const mu = menuOf(baseOf(id));
      if (mu && mu.adminOnly && USER.role === 'admin') toast('"' + mu.label + '" chỉ mở ở chế độ quản trị. Bấm 🛠 Quản trị ở góc trên.', 'info');
      id = okKey(baseOf(id)) ? baseOf(id) : landingId(USER);
      history.replaceState(null, '', '#' + id);
    }
    const item = menuOf(baseOf(id));
    closeMobile(); closeMenu();
    addTab(id);
    if (current && current.id === id) { renderTabs(); return; }
    if (current) hidePane(current);
    current = null;

    // Mục đã mở trước đó: hiện ngay, không tải lại
    if (PANES[id]) { showPane(PANES[id]); return; }

    // Mục mở lần đầu: khung chờ (skeleton) rồi nội dung hiện dần
    const def = WCB_VIEWS[baseOf(id)];
    markActive(baseOf(id));
    document.getElementById('viewTitle').textContent = tenMuc(def, item);
    document.getElementById('viewSub').textContent = '';
    const sk = document.createElement('div'); sk.className = 'vpane'; sk.innerHTML = SKELETON;
    document.getElementById('view').appendChild(sk);
    await wait(180);   // ✏️ thời gian hiện khung chờ (mili giây)
    sk.remove();
    const P = mountPane(id, true);
    P.pane.classList.add('entering');
    window.scrollTo(0, 0);
  }

  // Tải sẵn các mục khác ở nền, lần lượt từng mục
  async function preload() {
    if (!PRELOAD) return;
    await wait(2500);
    const all = tabItems().map(function (m) { return m.id; });
    const open = OPEN.map(function (t) { return t.k; });
    const ids = open.concat(all.filter(function (id) { return open.indexOf(id) < 0; }));   // tab đang mở tải trước
    for (let i = 0; i < ids.length; i++) {
      if (PANES[ids[i]] || (ids[i] !== baseOf(ids[i]) && !tabOf(ids[i]))) continue;
      while (document.hidden) await wait(2000);
      await switching;
      if (!PANES[ids[i]]) { try { mountPane(ids[i], false); } catch (e) { console.error(e); } }
      await wait(PRELOAD_GAP);
    }
  }

  /* ---------- Khởi động app.html ---------- */
  async function start() {
    const loading = document.getElementById('loading');
    try {
      USER = await WCB.requireLogin(false);
    } catch (err) {
      loading.innerHTML = '<div class="alert alert-error">' + esc(err.message) + '</div>' +
                          '<a class="btn btn-ghost" href="index.html">Về trang đăng nhập</a>';
      return;
    }
    if (!USER) return;
    apDungWeb(docWebNho());                 // máy chủ vừa gửi cài đặt mới nhất
    try { QT = USER.role === 'admin' && sessionStorage.getItem(QT_KEY) === dauPhien(); } catch (e) { QT = false; }

    renderSidebar();
    bindMobileMenu();
    bindMiniToggle();
    document.getElementById('logoutBtn').addEventListener('click', async function () {
      if (await HOI.hoi('Bạn muốn đăng xuất?')) WCB.logout();
    });
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    veTenWeb();

    loading.remove();
    document.getElementById('app').classList.remove('hidden');
    if (typeof WCB_BELL !== 'undefined') WCB_BELL.start(USER);   // 🔔 chuông đăng ký mới (js/bell.js)

    const go = function () {
      const id = (location.hash || '').replace(/^#\/?/, '') || landingId(USER);
      if (!location.hash) history.replaceState(null, '', '#' + id);
      switching = switching.then(function () { return show(id); });
    };
    window.addEventListener('hashchange', go);
    ensureTabs();
    go();
    preload();
  }

  return {
    start: start, toast: toast, esc: esc, roleText: roleText,
    featuresOf: featuresOf, canSee: canSee, landingOf: landingOf, quanTri: quanTri, doiWeb: doiWeb,
    user: function () { return USER; }
  };
})();