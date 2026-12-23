/*********************************************************
 *  thk | 🔔 CHUÔNG THÔNG BÁO ĐĂNG KÝ MỚI
 *  - Nút 🔔 trên thanh trên cùng + số đỏ "chưa đọc"
 *  - Số đỏ cạnh mục "Đăng ký thi MOS" / "Phát chứng chỉ" ở menu, và trên tab trình duyệt "(3) ..."
 *  - Web tự kiểm tra lại mỗi ~1 phút (kể cả khi bạn không bấm tải lại trang)
 *  - Có đăng ký mới: hiện thông báo nhỏ + tiếng "ting", và (nếu bật) báo ra màn hình máy tính
 *  - Bấm 🔔: hiện 2 biểu tượng (Đăng ký thi MOS, Phát chứng chỉ) kèm số mới; bấm biểu tượng để xem chi tiết
 *  - Số đỏ chỉ về 0 khi bấm nút "✓ Đánh dấu đã đọc hết"
 *  Cần Apps Script có file TinMoi.gs.
 *********************************************************/
const WCB_BELL = (function () {
  const POLL_VISIBLE = 60 * 1000;      // ✏️ Đang mở tab web: kiểm tra mỗi 60 giây
  const POLL_HIDDEN = 3 * 60 * 1000;   // ✏️ Đang ở tab khác: kiểm tra mỗi 3 phút
  const SHOW_N = 8;                    // ✏️ Mỗi mục hiện sẵn bao nhiêu dòng (bấm "Xem thêm" để hiện hết)
  const SOUND = true;                  // ✏️ false = tắt tiếng "ting"
  const TYPES = {
    mos:  { nav: 'mosreg', icon: '📝', label: 'Đăng ký thi MOS', unit: 'đăng ký thi MOS mới' },
    cert: { nav: 'cert',   icon: '🎓', label: 'Phát chứng chỉ', unit: 'học viên điền form chứng chỉ' }
  };

  let USER = null, DATA = null, LAST = 0, BUSY = false, PREV = null, BROKEN = '';
  let OPEN = false, MORE = {}, VIEW = '', SEEN_AT = 0;   // VIEW: mục đang xem chi tiết ('' = màn 2 biểu tượng)
  const esc = function (s) { return WCB_LAYOUT.esc(s); };
  const $ = function (id) { return document.getElementById(id); };

  const CSS = `
.bell-wrap { position: relative; display: inline-flex; }
.bell-btn { position: relative; font-size: 15px; padding: 5px 11px !important; }
.bell-btn.ring { animation: bellRing 1s ease 2; }
@keyframes bellRing { 0%,100% { transform: rotate(0); } 15% { transform: rotate(14deg); } 30% { transform: rotate(-12deg); } 45% { transform: rotate(9deg); } 60% { transform: rotate(-6deg); } 75% { transform: rotate(3deg); } }
.bell-n, .nav-n { display: inline-grid; place-items: center; min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px; background: #e5383b; color: #fff; font: 700 11.5px/1 system-ui, Arial, sans-serif; box-shadow: 0 0 0 2px #fff; }
.bell-n { position: absolute; top: -7px; right: -7px; }
.nav-n { margin-left: auto; }
.sb-mini .nav-n { position: absolute; top: 4px; right: 6px; margin: 0; }
.sidebar .nav a { position: relative; }
.bell-panel { position: absolute; top: calc(100% + 10px); right: 0; z-index: 200; width: 420px; max-width: calc(100vw - 24px); background: #fff; border: 1px solid #ece7de; border-radius: 18px; box-shadow: 0 22px 50px rgba(60,48,25,.22); overflow: hidden; text-align: left; }
.bell-hd { display: flex; align-items: center; gap: 8px; padding: 14px 16px 10px; border-bottom: 1px solid #f1ede6; }
.bell-hd b { font-size: 16px; }
.bell-hd small { color: var(--text-faint); font-size: 12px; margin-left: auto; }
.bell-hd button { border: 1px solid #ece7de; background: #fff; border-radius: 8px; height: 28px; min-width: 30px; cursor: pointer; }
.bell-bd { max-height: min(66vh, 560px); overflow-y: auto; padding: 4px 0 6px; }
.bell-sec { display: flex; align-items: center; gap: 8px; padding: 10px 16px 6px; font-size: 13.5px; font-weight: 700; color: var(--text-soft); }
.bell-sec .tag { font-size: 12px; color: #fff; background: #e5383b; padding: 1px 8px; border-radius: 999px; }
.bell-sec a { margin-left: auto; font-size: 13px; color: #a86b00; text-decoration: none; font-weight: 700; }
.bell-it { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 10px; align-items: start; padding: 9px 16px; cursor: pointer; text-decoration: none; color: var(--text); }
.bell-it:hover { background: #fffaf0; text-decoration: none; color: var(--text); }
.bell-it.new { background: #fff7e0; }
.bell-it.new:hover { background: #fff1c9; }
.bell-it i { width: 9px; height: 9px; border-radius: 50%; margin-top: 6px; background: transparent; }
.bell-it.new i { background: #e5383b; }
.bell-it b { display: block; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bell-it span { display: block; font-size: 12.5px; color: var(--text-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bell-it em { font-style: normal; font-size: 12px; color: var(--text-faint); white-space: nowrap; margin-top: 2px; }
.bell-more { display: block; width: calc(100% - 32px); margin: 2px 16px 6px; border: 1px dashed #e2dbcf; background: #fff; border-radius: 10px; padding: 6px; font: inherit; font-size: 13px; color: var(--text-soft); cursor: pointer; }
.bell-none { padding: 26px 16px; text-align: center; color: var(--text-faint); font-size: 14px; }
.bell-ft { border-top: 1px solid #f1ede6; padding: 10px 16px; font-size: 12.5px; color: var(--text-faint); display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.bell-ft button { border: 1px solid #ece7de; background: #fff; border-radius: 999px; padding: 4px 11px; font: inherit; font-size: 12.5px; font-weight: 700; color: var(--text-soft); cursor: pointer; }
.bell-err { padding: 14px 16px; font-size: 13.5px; color: #b4232f; }
.bell-ic { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; padding: 14px 16px; }
.bell-ic button { position: relative; display: grid; justify-items: center; gap: 4px; padding: 16px 10px 13px; border: 1px solid #ece7de; border-radius: 16px; background: #fff; font: inherit; color: var(--text); cursor: pointer; }
.bell-ic button:hover { background: #fffaf0; border-color: #f0dca6; }
.bell-ic .ic { font-size: 30px; line-height: 1.2; }
.bell-ic b { font-size: 14px; }
.bell-ic small { font-size: 12.5px; color: var(--text-faint); }
.bell-ic .has small { color: #b4232f; font-weight: 700; }
.bell-ic .bell-n { top: 8px; right: 8px; }
.bell-rd { display: block; width: calc(100% - 32px); margin: 0 16px 14px; border: 0; border-radius: 12px; padding: 10px; background: #1f6b3d; color: #fff; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
.bell-rd:hover { background: #17512e; }
.bell-rd:disabled { background: #eeeae2; color: var(--text-faint); cursor: default; }
@media (max-width: 700px) { .bell-panel { position: fixed; top: 64px; right: 12px; left: 12px; width: auto; } }
`;

  /* ---------- Khởi động ---------- */
  function start(user) {
    USER = user;
    const canMos = canSee('mosreg'), canCert = canSee('cert');
    if (!canMos && !canCert) return;          // không có mục nào cần báo -> không hiện chuông
    const st = document.createElement('style'); st.id = 'css-bell'; st.textContent = CSS; document.head.appendChild(st);
    const logout = $('logoutBtn');
    const wrap = document.createElement('span');
    wrap.className = 'bell-wrap';
    wrap.innerHTML = '<button class="btn btn-ghost btn-sm bell-btn" id="bellBtn" type="button" title="Đăng ký mới">🔔<span class="bell-n hidden" id="bellN">0</span></button>' +
      '<div class="bell-panel hidden" id="bellPanel"></div>';
    logout.parentNode.insertBefore(wrap, logout);

    $('bellBtn').addEventListener('click', function (e) { e.stopPropagation(); OPEN ? close() : open(); });
    $('bellPanel').addEventListener('click', onPanelClick);
    document.addEventListener('click', function (e) { if (OPEN && !e.target.closest('.bell-wrap')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && OPEN) close(); });
    window.addEventListener('hashchange', function () { if (OPEN) close(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - LAST > 20000) poll(); });
    window.addEventListener('focus', function () { if (Date.now() - LAST > 20000) poll(); });
    setInterval(function () {
      if (Date.now() - LAST >= (document.hidden ? POLL_HIDDEN : POLL_VISIBLE)) poll();
    }, 15000);
    poll();
  }
  function canSee(nav) { return WCB_LAYOUT.canSee(USER, WCB_MENU.find(function (m) { return m.id === nav; })); }

  /* ---------- Kiểm tra với Apps Script ---------- */
  async function poll() {
    if (BUSY) return;
    BUSY = true; LAST = Date.now();
    const t0 = Date.now();
    try {
      const res = await WCB.call('bellCheck');
      BROKEN = '';
      if (SEEN_AT >= t0) { BUSY = false; return; }   // vừa bấm "đã đọc hết": bỏ kết quả cũ
      const first = !DATA;
      DATA = res;
      paint();
      notifyNew(first);
      if (OPEN) render();
    } catch (err) {
      BROKEN = /không hợp lệ/i.test(err.message)
        ? 'Apps Script chưa có file TinMoi.gs (hoặc chưa triển khai phiên bản mới).'
        : 'Không kiểm tra được: ' + err.message;
      if (OPEN) render();
    }
    BUSY = false;
  }

  function unreadOf(type) {
    const g = DATA && DATA.groups.find(function (x) { return x.type === type; });
    return g ? g.unread : 0;
  }
  function totalUnread() { return DATA ? DATA.groups.reduce(function (s, g) { return s + g.unread; }, 0) : 0; }

  // Vẽ số đỏ: chuông, menu, tiêu đề tab
  function paint() {
    const n = totalUnread();
    const b = $('bellN');
    b.textContent = n > 99 ? '99+' : n;
    b.classList.toggle('hidden', !n);
    $('bellBtn').title = n ? n + ' đăng ký mới chưa xem' : 'Không có đăng ký mới';
    Object.keys(TYPES).forEach(function (t) {
      const a = document.querySelector('#sidebar [data-nav="' + TYPES[t].nav + '"]');
      if (!a) return;
      let s = a.querySelector('.nav-n');
      const k = unreadOf(t);
      if (!k) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('span'); s.className = 'nav-n'; a.appendChild(s); }
      s.textContent = k > 99 ? '99+' : k;
    });
    const base = document.title.replace(/^\(\d+\+?\)\s*/, '');
    document.title = (n ? '(' + (n > 99 ? '99+' : n) + ') ' : '') + base;
  }
  // Tiêu đề tab bị layout đổi khi chuyển mục -> gắn lại số
  new MutationObserver(function () {
    const n = totalUnread();
    if (n && !/^\(\d+\+?\)/.test(document.title)) document.title = '(' + (n > 99 ? '99+' : n) + ') ' + document.title;
  }).observe(document.querySelector('title') || document.head, { childList: true, characterData: true, subtree: true });

  // Có đăng ký mới so với lần trước -> báo
  function notifyNew(first) {
    const now = {};
    DATA.groups.forEach(function (g) { now[g.type] = g.unread; });
    if (first) {
      const n = totalUnread();
      if (n) WCB_LAYOUT.toast('🔔 Bạn có ' + n + ' đăng ký mới chưa xem. Bấm 🔔 để xem.', 'success');
    } else if (PREV) {
      const parts = [];
      DATA.groups.forEach(function (g) {
        const add = g.unread - (PREV[g.type] || 0);
        if (add > 0) {
          const names = g.items.filter(function (x) { return x.n; }).slice(0, add).map(function (x) { return x.name; });
          parts.push({ t: g.type, add: add, names: names });
        }
      });
      if (parts.length) {
        const msg = parts.map(function (p) {
          return 'Có ' + p.add + ' ' + TYPES[p.t].unit + (p.names.length ? ': ' + p.names.slice(0, 3).join(', ') + (p.names.length > 3 ? '…' : '') : '');
        }).join(' · ');
        WCB_LAYOUT.toast('🔔 ' + msg, 'success');
        ring(); ting();
        desktop(msg);
      }
    }
    PREV = now;
  }
  function ring() { const b = $('bellBtn'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring'); }
  function ting() {
    if (!SOUND) return;
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const ac = new A(), o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(1046, ac.currentTime); o.frequency.setValueAtTime(1318, ac.currentTime + 0.12);
      g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.5);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.52);
      setTimeout(function () { try { ac.close(); } catch (e) { /* bỏ qua */ } }, 800);
    } catch (e) { /* trình duyệt chặn âm thanh: bỏ qua */ }
  }
  function desktop(msg) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted' || !document.hidden) return;
      const n = new Notification('thk · Đăng ký mới', { body: msg, icon: 'logo.svg', tag: 'thk-bell' });
      n.onclick = function () { window.focus(); open(); n.close(); };
    } catch (e) { /* bỏ qua */ }
  }

  /* ---------- Bảng danh sách ---------- */
  function ago(ts) {
    const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    const d = new Date(ts);
    return Math.floor(s / 86400) === 1 ? 'hôm qua ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function render() {
    const p = $('bellPanel');
    let body = '';
    if (BROKEN && !DATA) body = '<div class="bell-err">⚠️ ' + esc(BROKEN) + '</div>';
    else if (!DATA) body = '<div class="bell-none">Đang kiểm tra…</div>';
    else {
      // Màn đầu: 2 biểu tượng + nút đánh dấu đã đọc
      if (!DATA.groups.some(function (g) { return g.type === VIEW; })) VIEW = '';
      if (!VIEW) {
        const n = totalUnread();
        body = '<div class="bell-ic">' + DATA.groups.map(function (g) {
          const T = TYPES[g.type];
          return '<button type="button" data-view="' + g.type + '" class="' + (g.unread ? 'has' : '') + '" title="Bấm để xem chi tiết"><span class="ic">' + T.icon + '</span><b>' + esc(T.label) + '</b>' +
            '<small>' + (g.unread ? g.unread + ' đăng ký mới' : 'Không có mới') + '</small>' + (g.unread ? '<span class="bell-n">' + (g.unread > 99 ? '99+' : g.unread) + '</span>' : '') + '</button>';
        }).join('') + '</div><button class="bell-rd" type="button" data-read' + (n ? '' : ' disabled') + '>' + (n ? '✓ Đánh dấu đã đọc hết' : '✓ Đã đọc hết') + '</button>';
      } else body = DATA.groups.filter(function (g) { return g.type === VIEW; }).map(function (g) {
        const T = TYPES[g.type];
        const nNew = g.items.filter(function (x) { return x.n; }).length;
        const list = MORE[g.type] ? g.items : g.items.slice(0, Math.max(SHOW_N, nNew));
        return '<div class="bell-sec">' + T.icon + ' ' + esc(T.label) + (g.unread ? ' <span class="tag">' + g.unread + ' mới</span>' : '') +
            '<a href="#' + T.nav + '" data-go="' + T.nav + '">Mở →</a></div>' +
          (g.items.length ? list.map(function (x) {
            return '<a class="bell-it' + (x.n ? ' new' : '') + '" href="#' + T.nav + '" data-go="' + T.nav + '"><i></i><div><b>' + esc(x.name) + '</b>' +
              '<span>' + esc([x.area, x.sub, x.file].filter(Boolean).join(' · ')) + '</span></div><em>' + ago(x.ts) + '</em></a>';
          }).join('') + (list.length < g.items.length ? '<button class="bell-more" type="button" data-more="' + g.type + '">Xem thêm ' + (g.items.length - list.length) + ' người</button>' : '')
          : '<div class="bell-none" style="padding:10px 16px">Chưa có ai trong ' + DATA.days + ' ngày qua.</div>');
      }).join('');
      body += (BROKEN ? '<div class="bell-err">⚠️ ' + esc(BROKEN) + '</div>' : '');
    }
    let dk = '';
    if ('Notification' in window) {
      dk = Notification.permission === 'granted' ? '💻 Đã bật báo ra màn hình máy tính'
        : Notification.permission === 'denied' ? '💻 Trình duyệt đang chặn thông báo của web này'
        : '<button type="button" data-desk>💻 Bật báo ra màn hình máy tính</button>';
    }
    const t = new Date(LAST);
    p.innerHTML = '<div class="bell-hd">' + (VIEW ? '<button type="button" data-view="" title="Về 2 biểu tượng">←</button>' : '') + '<b>🔔 Đăng ký mới</b><small>' + (LAST ? 'Cập nhật ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) : '') + '</small>' +
      '<button type="button" data-reload title="Kiểm tra ngay">↻</button></div>' +
      '<div class="bell-bd">' + body + '</div><div class="bell-ft">' + dk + '<span style="margin-left:auto">Tự kiểm tra mỗi phút</span></div>';
  }
  async function open() {
    OPEN = true; MORE = {}; VIEW = '';
    render();
    $('bellPanel').classList.remove('hidden');
    if (!DATA || Date.now() - LAST > 20000) await poll();
  }
  function close() { OPEN = false; $('bellPanel').classList.add('hidden'); }
  // Bấm "Đánh dấu đã đọc hết": số đỏ về 0
  async function markSeen() {
    if (!DATA || !totalUnread()) return;
    const types = [], tops = [];
    DATA.groups.forEach(function (g) { if (g.unread) { types.push(g.type); if (g.items[0]) tops.push(g.items[0].ts); } });
    const upto = Math.max.apply(null, tops.concat([0]));
    SEEN_AT = Date.now();
    DATA.groups.forEach(function (g) { g.unread = 0; g.items.forEach(function (x) { x.n = false; }); });
    PREV = {}; DATA.groups.forEach(function (g) { PREV[g.type] = 0; });
    paint(); if (OPEN) render();
    try { await WCB.call('bellSeen', { types: types, upto: upto }); }
    catch (e) { WCB_LAYOUT.toast('Chưa lưu được "đã đọc": ' + e.message, 'error'); SEEN_AT = 0; PREV = null; poll(); return; }
    SEEN_AT = Date.now();
  }
  function onPanelClick(e) {
    e.stopPropagation();   // vẽ lại bảng không bị hiểu nhầm là bấm ra ngoài
    const v = e.target.closest('[data-view]');
    if (v) { VIEW = v.dataset.view; render(); return; }
    if (e.target.closest('[data-read]')) { markSeen(); return; }
    const m = e.target.closest('[data-more]');
    if (m) { MORE[m.dataset.more] = true; render(); return; }
    if (e.target.closest('[data-reload]')) { poll(); return; }
    if (e.target.closest('[data-desk]')) {
      try { Notification.requestPermission().then(function () { render(); }); } catch (err) { /* bỏ qua */ }
      return;
    }
    if (e.target.closest('[data-go]')) close();
  }

  return { start: start, check: poll };
})();
