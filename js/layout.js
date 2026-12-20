/*********************************************************
 *  thk | KHUNG ỨNG DỤNG 1 TRANG (app.html)
 *  - Danh sách mục (menu) và quyền truy cập
 *  - Sidebar, thanh trên, chuyển mục KHÔNG tải lại trang
 *    (đổi nội dung bằng hiệu ứng mượt, giữ nguyên khung Glassy)
 *  Mỗi mục là 1 file trong thư mục views/ (vd views/ma-kich-hoat.js)
 *********************************************************/

/* ================== DANH SÁCH MỤC ==================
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
  { id: 'codes',     label: 'Mã kích hoạt',      icon: '🔑', perm: 'codes', group: 'work',
    desc: 'Cấp, thu hồi, nhập mã kích hoạt MOS và các nhóm khác' },
  { id: 'mosreg',    label: 'Đăng ký thi MOS',   icon: '📝', perm: 'mosreg', group: 'work',
    desc: 'Xem, sửa, xếp ngày & ca thi, theo dõi lệ phí học viên' },
  { id: 'cert',      label: 'Phát chứng chỉ',    icon: '🎓', perm: 'cert', group: 'work',
    desc: 'Học viên điền thông tin nhận chứng chỉ, xem ai đã điền' },
  { id: 'notice',    label: 'Tạo thông báo',     icon: '📣', perm: 'notice', group: 'work',
    desc: 'Ghép thông báo mở đăng ký thi MOS để gửi nhóm Zalo' },
  { id: 'onthi',     label: 'Ôn thi sinh viên',  icon: '📚', perm: 'onthi', group: 'work',
    desc: 'Duyệt đăng ký, cấp mã + tài liệu, gửi mail cho học viên ôn thi' },
  { id: 'admin',     label: 'Quản lý tài khoản', icon: '👥', adminOnly: true }
];
WCB_MENU.forEach(function (m) { m.href = 'app.html#' + m.id; });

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
    return WCB_MENU.filter(function (m) { return m.perm && (user.role === 'admin' || perms.indexOf(m.perm) >= 0); });
  }
  function canSee(user, m) {
    if (!m) return false;
    if (user.role === 'admin') return true;
    if (m.adminOnly) return false;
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

  /* ---------- Khung ứng dụng ---------- */
  let USER = null;
  let current = null;        // { id, def, cleanups[] }
  let switching = Promise.resolve();

  function renderSidebar() {
    const items = WCB_MENU.filter(function (m) { return canSee(USER, m); }).map(function (m) {
      return '<a href="#' + m.id + '" data-nav="' + m.id + '" title="' + esc(m.label) + '"><span class="ico">' + m.icon + '</span><span class="lbl">' + esc(m.label) + '</span></a>';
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
  window.addEventListener('resize', function () { if (current) movePill(current.id); });

  // Thu gọn sidebar thành biểu tượng (máy tính). Trình duyệt nhớ lựa chọn.
  function applyMini(on) {
    document.getElementById('app').classList.toggle('sb-mini', on);
    const b = document.getElementById('sbToggle');
    if (b) b.textContent = on ? '»' : '«';
    setTimeout(function () { if (current) movePill(current.id); }, 230);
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

  // Đổi sang mục id (không tải lại trang)
  async function show(id) {
    const item = WCB_MENU.find(function (m) { return m.id === id; });
    if (!item || !canSee(USER, item) || !WCB_VIEWS[id]) {
      id = landingId(USER);
      history.replaceState(null, '', '#' + id);
    }
    if (current && current.id === id) { closeMobile(); return; }
    const def = WCB_VIEWS[id];
    const meta = WCB_MENU.find(function (m) { return m.id === id; });
    const view = document.getElementById('view');

    // Rời mục cũ: dọn dẹp + mờ dần
    if (current) {
      view.classList.add('leaving');
      current.cleanups.forEach(function (fn) { try { fn(); } catch (e) { /* bỏ qua */ } });
      if (current.def.unmount) { try { current.def.unmount(); } catch (e) { /* bỏ qua */ } }
      await wait(160);
    }

    // Khung chờ (skeleton) giống mẫu: khối xám nhấp nháy rồi nội dung hiện dần từ mờ sang rõ
    view.classList.remove('leaving', 'entering');
    view.innerHTML = SKELETON;
    markActive(id);
    document.getElementById('viewTitle').textContent = def.title || meta.label;
    document.getElementById('viewSub').textContent = '';
    document.getElementById('viewActions').innerHTML = '';
    await wait(220);   // ✏️ thời gian hiện khung chờ (mili giây)

    // Vào mục mới
    ensureCss(def);
    markActive(id);
    closeMobile();
    const title = def.title || meta.label;
    document.getElementById('viewTitle').textContent = title;
    document.getElementById('viewSub').textContent = def.sub || '';
    document.getElementById('viewActions').innerHTML = def.actions || '';
    document.title = title + ' | ' + WCB_CONFIG.APP_NAME;
    view.innerHTML = def.html || '';
    view.classList.remove('leaving');
    view.classList.remove('entering'); void view.offsetWidth; view.classList.add('entering');
    window.scrollTo(0, 0);

    const cleanups = [];
    current = { id: id, def: def, cleanups: cleanups };
    const ctx = {
      user: USER, esc: esc, toast: toast,
      setSub: function (t) { document.getElementById('viewSub').textContent = t; },
      // Gắn sự kiện vào document/window: tự gỡ khi rời mục
      on: function (target, type, fn) { target.addEventListener(type, fn); cleanups.push(function () { target.removeEventListener(type, fn); }); }
    };
    try { def.mount(ctx); } catch (e) { console.error(e); toast('Lỗi khi mở mục: ' + e.message, 'error'); }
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

    renderSidebar();
    bindMobileMenu();
    bindMiniToggle();
    document.getElementById('logoutBtn').addEventListener('click', function () {
      if (confirm('Bạn muốn đăng xuất?')) WCB.logout();
    });
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    document.querySelectorAll('[data-app-name]').forEach(function (el) { el.textContent = WCB_CONFIG.APP_NAME + ' · ' + WCB_CONFIG.APP_FULLNAME; });

    loading.remove();
    document.getElementById('app').classList.remove('hidden');
    if (typeof WCB_BELL !== 'undefined') WCB_BELL.start(USER);   // 🔔 chuông đăng ký mới (js/bell.js)

    const go = function () {
      const id = (location.hash || '').replace(/^#\/?/, '') || landingId(USER);
      if (!location.hash) history.replaceState(null, '', '#' + id);
      switching = switching.then(function () { return show(id); });
    };
    window.addEventListener('hashchange', go);
    go();
  }

  return {
    start: start, toast: toast, esc: esc, roleText: roleText,
    featuresOf: featuresOf, canSee: canSee, landingOf: landingOf,
    user: function () { return USER; }
  };
})();