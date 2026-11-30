/*********************************************************
 *  thk | MỤC: 🔑 MÃ KÍCH HOẠT
 *  File này được khung app.html nạp sẵn. Khi bấm mục trên sidebar,
 *  nội dung bên dưới được đưa vào trang mà KHÔNG tải lại trang.
 *********************************************************/
(function () {
  // Dữ liệu giữ lại giữa các lần chuyển mục (mở lại hiện ngay, cập nhật ngầm)
  const CACHE = {};

  WCB_VIEW({
    id: 'codes',
    title: 'Mã kích hoạt',
    sub: 'Cấp, thu hồi, nhập mã và xem lịch sử cấp',

    // Nút trên thanh tiêu đề (bên cạnh nút Đăng xuất)
    actions: `
<button class="btn btn-ghost btn-sm" id="importBtn" type="button">➕ <span class="btn-text">Nhập mã</span></button>
<button class="btn btn-ghost btn-sm" id="settingsBtn" type="button">⚙️ <span class="btn-text">Cài đặt</span></button>
`,

    // Giao diện riêng của mục
    css: `
/* ----- Thanh mục ----- */
.cat-bar { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 4px; align-self: flex-start; border-radius: 14px; }
.cat {
  padding: 7px 14px; border: 1px solid transparent; border-radius: 10px;
  background: transparent; color: var(--text-soft);
  font: inherit; font-weight: 600; font-size: 13.5px; cursor: pointer;
  transition: background var(--fast), color var(--fast);
}
.cat:hover { background: rgba(255, 255, 255, .35); color: var(--text); }
.cat.active { background: #fff; color: var(--primary-strong); box-shadow: 0 3px 10px rgba(22, 92, 160, .14); }
.cat .dot {
  display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; margin-left: 6px;
  border-radius: 999px; background: var(--danger); color: #fff; font-size: 11px; font-weight: 700;
}

/* ----- Cảnh báo sắp hết mã (đỏ) ----- */
.low-alert {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px;
  padding: 8px 14px; border-radius: 12px;
  background: rgba(255, 228, 230, .92); border: 1px solid rgba(190, 18, 60, .35);
  color: #9f1239; font-size: 13px; font-weight: 600;
}
.low-alert b { font-weight: 800; }

/* ----- Bố cục 2 nửa: trái cấp mã, phải tin nhắn ----- */
.issue-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; align-items: start; }
.msg-panel { position: sticky; top: 14px; max-height: calc(100vh - 28px); overflow-y: auto; }

/* Chọn môn: S1 một cột, S2 một cột */
.pick-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.pick-col { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.col-head {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 4px 4px 4px 10px; border-radius: 10px;
  background: rgba(11, 143, 214, .12); color: var(--primary-strong);
  font-size: 13px; font-weight: 800; letter-spacing: .03em;
}
.col-head.s2 { background: rgba(245, 180, 11, .18); color: #92400e; }
.pick-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.pick-col .pick-list { grid-template-columns: 1fr; }   /* S1, S2: mỗi bên 1 cột dọc */
.pick-tools { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
.pick {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 10px; border-radius: 11px;
  background: rgba(255, 255, 255, .42); border: 1px solid var(--glass-border);
  cursor: pointer; user-select: none; font-size: 13.5px;
  transition: background var(--fast), border-color var(--fast), box-shadow var(--fast);
}
.pick:hover { background: rgba(255, 255, 255, .65); }
.pick input { width: 16px; height: 16px; accent-color: var(--primary); flex-shrink: 0; }
.pick.checked { background: #fff; border-color: var(--primary); box-shadow: 0 3px 10px rgba(11, 143, 214, .18); }
.pick.low { border-color: rgba(190, 18, 60, .45); }
.pick.disabled { opacity: .55; cursor: not-allowed; }
.pick .name { font-weight: 600; min-width: 0; }
.pick .tag { margin-left: auto; font-size: 11px; font-weight: 700; color: var(--danger); white-space: nowrap; }
.issue-row { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.empty-group { padding: 18px; text-align: center; font-size: 13px; color: var(--text-soft); background: rgba(255, 255, 255, .35); border-radius: 12px; border: 1px dashed rgba(11, 42, 74, .2); }

/* Khung tin nhắn */
.part { background: rgba(255, 255, 255, .62); border: 1px solid var(--glass-border); border-radius: 13px; padding: 10px 12px; margin-top: 10px; }
.part-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 4px; }
.part-title { font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--text-faint); }
.msg-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.placeholder { font-size: 13px; color: var(--text-faint); padding: 6px 0; }
.code-block { padding: 8px 0; border-top: 1px dashed rgba(11, 42, 74, .18); display: flex; gap: 8px; align-items: flex-start; justify-content: space-between; }
.code-block:first-of-type { border-top: none; padding-top: 2px; }
.code-subject { font-weight: 700; font-size: 13.5px; }
.code-value {
  display: inline-block; margin: 4px 0 2px;
  padding: 3px 10px; border-radius: 8px;
  background: #fef3c7; border: 1px solid #f1c232; color: #7c4a03;
  font-family: ui-monospace, Consolas, 'Courier New', monospace;
  font-size: 18px; font-weight: 800; letter-spacing: .04em;
  user-select: all; word-break: break-all;
}
.code-link { font-size: 12px; word-break: break-all; }
.code-block.revoked .code-value { text-decoration: line-through; opacity: .5; }
.code-block.revoked .code-subject::after { content: ' · đã thu hồi'; color: var(--danger); font-weight: 600; font-size: 11px; }
.guide-text { white-space: pre-wrap; font-size: 13px; line-height: 1.6; word-break: break-word; }
.search-part { margin-top: 8px; padding-top: 8px; border-top: 1px dashed rgba(11, 42, 74, .2); white-space: pre-wrap; font-size: 13px; line-height: 1.6; }
.search-part .subj { font-weight: 700; color: var(--primary-strong); }

/* ----- Tồn kho ----- */
.stock-group { margin-top: 6px; }
.stock-group h3 { font-size: 13px; font-weight: 800; color: var(--text-soft); margin: 8px 0 8px; }
.stock { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
.stock .stat { padding: 12px 14px; }
.stock .stat-label { font-size: 13px; font-weight: 700; color: var(--text); }
.stock .stat-value { font-size: 24px; margin-top: 2px; }
.stock .stat-sub { font-size: 12px; color: var(--text-faint); }
.stock .stat.low { background: rgba(255, 228, 230, .75); border-color: rgba(190, 18, 60, .45); }
.stock .stat.low .stat-value { color: var(--danger); }
.stock .warn-tag { margin-top: 4px; font-size: 11.5px; font-weight: 700; color: var(--danger); }

/* ----- Lịch sử ----- */
.toolbar { margin-bottom: 10px; gap: 8px; }
.mono { font-family: ui-monospace, Consolas, 'Courier New', monospace; font-weight: 700; }
td.wrap { white-space: normal; min-width: 140px; max-width: 260px; }
.more-row { text-align: center; margin-top: 10px; }

/* ----- Cửa sổ ----- */
.set-group { font-size: 13px; font-weight: 800; color: var(--text-soft); margin: 12px 0 8px; }
.set-row { display: grid; grid-template-columns: 180px 1fr; gap: 8px; align-items: center; margin-bottom: 8px; }
.set-row label { font-size: 13px; font-weight: 600; }
textarea.input { resize: vertical; min-height: 120px; line-height: 1.55; font-size: 13.5px; }
.modal { padding: 20px; }
.modal.wide { max-width: 760px; }
.field { margin-bottom: 12px; }
.new-box { padding: 10px 12px; margin-bottom: 12px; border-radius: 12px; background: rgba(240, 249, 255, .9); border: 1px dashed rgba(3, 105, 161, .35); }

/* ----- Màn hẹp ----- */
@media (max-width: 1100px) {
  .issue-layout { grid-template-columns: 1fr; }
  .msg-panel { position: static; max-height: none; }
}
@media (max-width: 1400px) {
  .pick-list { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .set-row { grid-template-columns: 1fr; gap: 4px; }
}

/* ----- Khung dựng ảnh tin nhắn mẫu (ẩn ngoài màn hình) ----- */
#shareCard {
  position: fixed; left: -10000px; top: 0; width: 620px; padding: 22px;
  background: linear-gradient(170deg, #46b6f1 0%, #7dcff8 55%, #e6f5fe 100%);
  font-family: 'Be Vietnam Pro', 'Segoe UI', sans-serif; color: #0b2a4a;
}
#shareCard .sc-inner { background: #ffffff; border-radius: 18px; padding: 22px 24px; box-shadow: 0 10px 30px rgba(3, 60, 110, .18); white-space: pre-wrap; font-size: 16px; line-height: 1.8; word-break: break-word; }
`,

    // Nội dung mục
    html: `
<!-- Thanh mục -->
<div class="cat-bar glass" role="tablist">
  <button class="cat active" type="button" data-view="issue" data-group="MOS">🔑 Mã MOS</button>
  <button class="cat" type="button" data-view="issue" data-group="Khác">🗂 Nhóm khác</button>
  <button class="cat" type="button" data-view="stock">📦 Tồn kho<span class="dot hidden" id="lowDot"></span></button>
  <button class="cat" type="button" data-view="history">🕘 Lịch sử cấp</button>
</div>

<!-- Báo khi Apps Script chưa cập nhật bản mới -->
<div class="alert alert-error hidden" id="verAlert" style="margin:0">
  ⚠️ <b>Apps Script chưa chạy bản mới.</b> Vào Apps Script → dán file <b>MaMos.gs</b> mới → Ctrl + S →
  <b>Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới → Triển khai</b>, rồi tải lại trang này.
  Trong lúc chờ, trang vẫn cấp mã MOS được nhưng chưa dùng được Nhóm khác.
</div>

<!-- Cảnh báo đỏ: môn còn ít mã -->
<div class="low-alert hidden" id="lowAlert"></div>

<!-- ===== CẤP MÃ (trái) + TIN NHẮN (phải) — dùng chung cho Mã MOS và Nhóm khác ===== -->
<div class="issue-layout" id="vIssue">

  <!-- Nửa trái: chọn môn và cấp -->
  <div class="card glass">
    <div class="card-title" id="issueTitle">Cấp mã MOS</div>
    <div class="card-sub">Tick một hoặc nhiều môn. Mỗi môn cấp 1 mã chưa dùng nằm trên cùng.</div>
    <div id="pickArea"></div>
    <div class="issue-row">
      <input class="input" id="issueTo" maxlength="300" placeholder="Cấp cho: tên, số điện thoại, ghi chú... (nhập tự do)">
      <button class="btn btn-primary" id="issueBtn" type="button">🔑 Cấp mã</button>
    </div>
  </div>

  <!-- Nửa phải: tin nhắn gửi học viên (luôn hiện) -->
  <div class="card glass msg-panel">
    <div class="part-head">
      <div class="card-title" style="margin:0">💬 Tin nhắn gửi học viên</div>
      <button class="btn btn-primary btn-sm" id="copyAllBtn" type="button">📋 Sao chép tất cả</button>
    </div>
    <div class="part">
      <div class="part-head">
        <span class="part-title">Phần mã</span>
        <button class="btn btn-ghost btn-sm" id="copyCodeBtn" type="button">📋 Sao chép phần mã</button>
      </div>
      <div id="resultCodes"></div>
    </div>
    <div class="part">
      <div class="part-head">
        <span class="part-title">Tin nhắn mẫu</span>
        <div class="msg-actions">
          <button class="btn btn-ghost btn-sm" id="copyGuideBtn" type="button">📋 Sao chép chữ</button>
          <button class="btn btn-ghost btn-sm" id="copyImgBtn" type="button">🖼 Sao chép ảnh</button>
        </div>
      </div>
      <div class="guide-text" id="resultGuide">Đang tải...</div>
      <div class="search-part" id="resultSearch"></div>
    </div>
  </div>
</div>

<!-- ===== TỒN KHO ===== -->
<div class="card glass hidden" id="vStock">
  <div class="card-title">Tồn kho mã kích hoạt</div>
  <div class="card-sub">Môn còn từ <span class="lowN"></span> mã trở xuống được báo đỏ.</div>
  <div id="stockArea"></div>
</div>

<!-- ===== LỊCH SỬ CẤP ===== -->
<div class="card glass hidden" id="vHistory">
  <div class="card-title">Lịch sử cấp</div>
  <div class="card-sub">Mã đã cấp là ô tô vàng nghệ trong thẻ "mã mos". Mới nhất ở trên.</div>
  <div class="toolbar">
    <input class="input" id="hSearch" placeholder="🔍 Tìm theo mã, người nhận, người cấp...">
    <select class="input" id="hSubject" aria-label="Lọc môn"></select>
    <button class="btn btn-ghost" id="reloadBtn" type="button">↻ Tải lại</button>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Mã</th><th>Môn</th><th>Cấp cho</th><th>Thời gian</th><th>Người cấp</th><th>Thao tác</th></tr>
      </thead>
      <tbody id="hBody">
        <tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-soft)">Đang tải...</td></tr>
      </tbody>
    </table>
  </div>
  <div class="more-row hidden" id="moreRow"><button class="btn btn-ghost btn-sm" id="moreBtn" type="button">Xem thêm</button></div>
</div>

<!-- ===== CỬA SỔ: NHẬP MÃ / THÊM MÔN MỚI ===== -->
<div class="modal-backdrop hidden" id="mImport">
  <form class="modal glass" id="formImport" autocomplete="off">
    <h3>➕ Nhập mã</h3>
    <div class="field">
      <label for="iSubject">Môn áp dụng</label>
      <select class="input" id="iSubject"></select>
    </div>
    <div class="new-box hidden" id="newBox">
      <div class="field">
        <label for="iNewName">Tên môn mới (đưa vào 🗂 Nhóm khác)</label>
        <input class="input" id="iNewName" maxlength="60" placeholder="vd: IC3 GS6 Level 1">
      </div>
      <div class="field" style="margin-bottom:0">
        <label for="iNewLink">Link tài liệu (không bắt buộc)</label>
        <input class="input" id="iNewLink" placeholder="https://...">
      </div>
    </div>
    <div class="field">
      <label for="iCodes">Danh sách mã (mỗi dòng 1 mã)</label>
      <textarea class="input" id="iCodes" placeholder="Dán mã vào đây&#10;Mỗi dòng một mã"></textarea>
      <span class="hint" id="iCount">0 mã</span>
    </div>
    <p class="hint" style="margin-bottom:10px">Mã được thêm vào cuối cột của môn. Mã trùng (đã có ở bất kỳ môn nào) và dòng trống sẽ tự bỏ qua. Môn mới có thể tạo trước, nhập mã sau.</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-close>Hủy</button>
      <button class="btn btn-primary" type="submit" id="iSubmit">Nhập mã</button>
    </div>
  </form>
</div>

<!-- ===== CỬA SỔ: CÀI ĐẶT ===== -->
<div class="modal-backdrop hidden" id="mSettings">
  <form class="modal glass wide" id="formSettings" autocomplete="off">
    <h3>⚙️ Cài đặt mã kích hoạt</h3>
    <div class="card-sub">Link tài liệu từng môn (hiện dưới mã khi cấp)</div>
    <div id="setLinks"></div>
    <div class="field" style="margin-top:10px">
      <label for="setGuideMos">Tin nhắn mẫu — 🔑 Mã MOS</label>
      <textarea class="input" id="setGuideMos" style="min-height:170px"></textarea>
    </div>
    <div class="field">
      <label for="setGuideOther">Tin nhắn mẫu — 🗂 Nhóm khác</label>
      <textarea class="input" id="setGuideOther" style="min-height:120px" placeholder="Để trống nếu chưa có"></textarea>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-close>Hủy</button>
      <button class="btn btn-primary" type="submit" id="setSubmit">Lưu cài đặt</button>
    </div>
  </form>
</div>

<!-- Khung dựng ảnh -->
<div id="shareCard" aria-hidden="true"></div>
`,

    // Chạy mỗi khi mở mục
    mount: function (ctx) {
      /* ✏️ Có thể sửa: còn từ số mã này trở xuống thì báo đỏ */
      const LOW = 10;

      /* ✏️ Có thể sửa: thành phần 2 của tin nhắn mẫu (hướng dẫn tìm khóa học).
         Bên dưới dòng này sẽ tự liệt kê các môn đang tick / vừa cấp. */
      const SEARCH_TITLE = '🔎 Vào KHÓA HỌC >>> Trên thanh tìm kiếm nhập môn học:';
      const SEARCH_BULLET = '👉 ';

      const esc = WCB_LAYOUT.esc;
      const toast = WCB_LAYOUT.toast;
      const G_MOS = 'MOS', G_OTHER = 'Khác';
      const GROUP_LABEL = { 'MOS': '🔑 Mã MOS', 'Khác': '🗂 Nhóm khác' };
      let MOS = { subjects: [], history: [], guides: {} };
      let GROUP = G_MOS;                       // nhóm đang xem
      const LASTS = CACHE.lasts || (CACHE.lasts = { 'MOS': null, 'Khác': null }); // kết quả cấp gần nhất của từng nhóm
      let SHOWN = 100;
      const PAGE = 100;
      document.querySelectorAll('.lowN').forEach(function (el) { el.textContent = LOW; });

      /* ---------- Chuyển mục ---------- */
      const VIEWS = { issue: 'vIssue', stock: 'vStock', history: 'vHistory' };
      function showView(view, group) {
        if (group) GROUP = group;
        document.querySelectorAll('.cat').forEach(function (b) {
          b.classList.toggle('active', b.dataset.view === view && (view !== 'issue' || b.dataset.group === GROUP));
        });
        Object.keys(VIEWS).forEach(function (k) { document.getElementById(VIEWS[k]).classList.toggle('hidden', k !== view); });
        if (view === 'issue') {
          document.getElementById('issueTitle').textContent = GROUP === G_MOS ? 'Cấp mã MOS' : 'Cấp mã Nhóm khác';
          renderPicks();
          renderMessage();
        }
      }
      document.querySelectorAll('.cat').forEach(function (b) {
        b.addEventListener('click', function () { showView(b.dataset.view, b.dataset.group); });
      });

      /* ---------- Tiện ích ---------- */
      function busy(btn, on, text) {
        if (on) { btn.dataset.old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>' + (text ? ' ' + text : ''); }
        else { btn.disabled = false; btn.innerHTML = btn.dataset.old || btn.innerHTML; }
      }
      async function copyText(text, okMsg) {
        try {
          await navigator.clipboard.writeText(text);
        } catch (e) {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e2) { /* bỏ qua */ }
          ta.remove();
        }
        toast(okMsg || 'Đã sao chép.', 'success');
      }
      function subjectsOf(group) { return MOS.subjects.filter(function (s) { return s.group === group; }); }
      function findSubject(name) { return MOS.subjects.find(function (x) { return x.name === name; }); }
      function guideOf(group) { return (MOS.guides && MOS.guides[group]) || ''; }

      /* Thành phần 2: môn đang tick; nếu không tick môn nào thì lấy các môn vừa cấp */
      function searchNames() {
        const ticked = Array.prototype.map.call(document.querySelectorAll('#pickArea input:checked'), function (i) { return i.value; });
        if (ticked.length) return ticked;
        const seen = {};
        return activeItems().map(function (it) { return it.subject; }).filter(function (n) { return seen[n] ? false : (seen[n] = true); });
      }
      function searchText(names) {
        return names.length ? SEARCH_TITLE + '\n' + names.map(function (n) { return SEARCH_BULLET + n; }).join('\n') : '';
      }
      /* Tin nhắn mẫu đầy đủ = thành phần 1 (hướng dẫn kích hoạt) + thành phần 2 (tìm khóa học) */
      function fullGuide(group, names) {
        return [guideOf(group), searchText(names)].filter(Boolean).join('\n\n');
      }
      function renderSearch() {
        const box = document.getElementById('resultSearch');
        const names = searchNames();
        if (!names.length) {
          box.innerHTML = '<span style="color:var(--text-faint)">' + esc(SEARCH_TITLE) + '\n(tick môn bên trái để hiện tên môn)</span>';
          return;
        }
        box.innerHTML = esc(SEARCH_TITLE) + '\n' + names.map(function (n) {
          return esc(SEARCH_BULLET) + '<span class="subj">' + esc(n) + '</span>';
        }).join('\n');
      }

      /* ---------- Soạn nội dung ---------- */
      function codeBlockText(item) {
        return '🔑 ' + item.subject + '\n' +
               'MÃ KÍCH HOẠT: ' + item.code +
               (item.link ? '\n📄 Tài liệu: ' + item.link : '');
      }
      function activeItems() { const L = LASTS[GROUP]; return L ? L.filter(function (x) { return !x.revoked; }) : []; }
      function codesText() { return activeItems().map(codeBlockText).join('\n\n'); }

      /* ---------- Tải dữ liệu ---------- */
      async function load() {
        try {
          const res = await WCB.call('mosOverview');
          apply(res.mos);
        } catch (err) {
          toast(err.message, 'error');
          document.getElementById('resultGuide').textContent = '';
          document.getElementById('hBody').innerHTML =
            '<tr><td colspan="6"><div class="alert alert-error" style="margin:0">' + esc(err.message) + '</div></td></tr>';
        }
      }
      function apply(mos) {
        // Tương thích khi Apps Script còn bản cũ (chưa có nhóm, chỉ có 1 tin nhắn mẫu)
        if (!mos.guides) mos.guides = { 'MOS': mos.guide || '', 'Khác': '' };
        (mos.subjects || []).forEach(function (s) { if (!s.group) s.group = /\bMOS\b/i.test(s.name) ? G_MOS : G_OTHER; });
        document.getElementById('verAlert').classList.toggle('hidden', !!mos.version);
        MOS = mos;
        CACHE.mos = mos;
        renderLow();
        renderStock();
        renderPicks();
        renderSubjectSelects();
        renderMessage();
        renderHistory();
      }

      /* ---------- Cảnh báo đỏ ---------- */
      function renderLow() {
        const low = MOS.subjects.filter(function (s) { return s.left <= LOW; });
        const box = document.getElementById('lowAlert');
        const dot = document.getElementById('lowDot');
        if (!low.length) { box.classList.add('hidden'); dot.classList.add('hidden'); return; }
        box.innerHTML = '⚠️ Sắp hết mã, cần nhập thêm: ' + low.map(function (s) {
          return '<span><b>' + esc(s.name) + '</b> (' + (s.left ? 'còn ' + s.left : 'HẾT') + ')</span>';
        }).join(' · ');
        box.classList.remove('hidden');
        dot.textContent = low.length;
        dot.classList.remove('hidden');
      }

      /* ---------- Tồn kho ---------- */
      function stockCards(list) {
        return list.map(function (s) {
          const low = s.left <= LOW;
          return '<div class="stat glass' + (low ? ' low' : '') + '">' +
            '<div class="stat-label">' + esc(s.name) + '</div>' +
            '<div class="stat-value">' + s.left + '</div>' +
            '<div class="stat-sub">còn lại · đã cấp ' + s.used + ' / tổng ' + s.total + '</div>' +
            (low ? '<div class="warn-tag">⚠️ ' + (s.left ? 'Sắp hết, nhập thêm' : 'Hết mã') + '</div>' : '') +
          '</div>';
        }).join('');
      }
      function renderStock() {
        document.getElementById('stockArea').innerHTML = [G_MOS, G_OTHER].map(function (g) {
          const list = subjectsOf(g);
          return '<div class="stock-group"><h3>' + GROUP_LABEL[g] + '</h3>' +
            (list.length ? '<div class="stock">' + stockCards(list) + '</div>' : '<div class="empty-group">Chưa có môn nào.</div>') +
          '</div>';
        }).join('');
      }

      /* ---------- Chọn môn ---------- */
      function pickHtml(s, checked) {
        const off = s.left === 0;
        const on = checked[s.name] && !off;
        const tag = off ? 'Hết mã' : (s.left <= LOW ? '⚠️ còn ' + s.left : '');
        return '<label class="pick' + (off ? ' disabled' : '') + (on ? ' checked' : '') + (s.left <= LOW ? ' low' : '') + '">' +
          '<input type="checkbox" value="' + esc(s.name) + '"' + (off ? ' disabled' : '') + (on ? ' checked' : '') + '>' +
          '<span class="name">' + esc(s.name) + '</span>' +
          (tag ? '<span class="tag">' + tag + '</span>' : '') +
        '</label>';
      }
      function renderPicks() {
        const area = document.getElementById('pickArea');
        const checked = {};
        area.querySelectorAll('input:checked').forEach(function (i) { checked[i.value] = true; });
        const list = subjectsOf(GROUP);

        if (GROUP === G_MOS) {
          // S1 một cột, S2 một cột; môn MOS khác (nếu có) nằm dưới
          const s1 = list.filter(function (s) { return /^S1\b/i.test(s.name); });
          const s2 = list.filter(function (s) { return /^S2\b/i.test(s.name); });
          const rest = list.filter(function (s) { return s1.indexOf(s) < 0 && s2.indexOf(s) < 0; });
          const col = function (label, cls, items) {
            return '<div class="pick-col"><div class="col-head ' + cls + '"><span>' + label + '</span>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-pick-col="' + cls + '">Chọn cả</button></div>' +
              '<div class="pick-list" data-col="' + cls + '">' + items.map(function (s) { return pickHtml(s, checked); }).join('') + '</div></div>';
          };
          area.innerHTML =
            '<div class="pick-cols">' + col('S1', 's1', s1) + col('S2', 's2', s2) + '</div>' +
            (rest.length ? '<div class="pick-list" style="margin-top:8px">' + rest.map(function (s) { return pickHtml(s, checked); }).join('') + '</div>' : '') +
            '<div class="pick-tools" style="margin:10px 0 0"><button class="btn btn-ghost btn-sm" type="button" data-pick-none>Bỏ chọn tất cả</button></div>';
        } else {
          area.innerHTML = list.length
            ? '<div class="pick-tools"><button class="btn btn-ghost btn-sm" type="button" data-pick-col="all">Chọn tất cả</button>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-pick-none>Bỏ chọn</button></div>' +
              '<div class="pick-list" data-col="all">' + list.map(function (s) { return pickHtml(s, checked); }).join('') + '</div>'
            : '<div class="empty-group">Chưa có môn nào trong Nhóm khác.<br>Bấm <b>➕ Nhập mã</b> → chọn <b>"Thêm môn mới"</b> để tạo.</div>';
        }
      }
      document.getElementById('pickArea').addEventListener('change', function (e) {
        if (e.target.matches('input')) e.target.closest('.pick').classList.toggle('checked', e.target.checked);
        renderSearch();
      });
      document.getElementById('pickArea').addEventListener('click', function (e) {
        const colBtn = e.target.closest('[data-pick-col]');
        const noneBtn = e.target.closest('[data-pick-none]');
        if (!colBtn && !noneBtn) return;
        const scope = colBtn ? '[data-col="' + colBtn.dataset.pickCol + '"] input' : '#pickArea input';
        document.querySelectorAll(scope).forEach(function (i) {
          i.checked = !!colBtn && !i.disabled;
          i.closest('.pick').classList.toggle('checked', i.checked);
        });
        renderSearch();
      });

      function renderSubjectSelects() {
        const optsOf = function (g) {
          return subjectsOf(g).map(function (s) { return '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>'; }).join('');
        };
        const hs = document.getElementById('hSubject');
        const keep = hs.value;
        hs.innerHTML = '<option value="">Tất cả môn</option>' +
          '<optgroup label="Mã MOS">' + optsOf(G_MOS) + '</optgroup>' +
          '<optgroup label="Nhóm khác">' + optsOf(G_OTHER) + '</optgroup>';
        hs.value = keep;
        const is = document.getElementById('iSubject');
        const keep2 = is.value;
        is.innerHTML =
          '<optgroup label="Mã MOS">' + optsOf(G_MOS) + '</optgroup>' +
          '<optgroup label="Nhóm khác">' + optsOf(G_OTHER) + '<option value="__new__">➕ Thêm môn mới...</option></optgroup>';
        if (keep2) is.value = keep2;
      }

      /* ---------- Cấp mã ---------- */
      document.getElementById('issueBtn').addEventListener('click', async function () {
        const subjects = Array.prototype.map.call(document.querySelectorAll('#pickArea input:checked'), function (i) { return i.value; });
        if (!subjects.length) { toast('Vui lòng chọn ít nhất 1 môn.', 'error'); return; }
        const btn = this;
        const group = GROUP;
        busy(btn, true, 'Đang cấp...');
        try {
          const res = await WCB.call('mosIssue', { subjects: subjects, to: document.getElementById('issueTo').value.trim() });
          LASTS[group] = res.issued;
          document.querySelectorAll('#pickArea input').forEach(function (i) { i.checked = false; });
          document.getElementById('issueTo').value = '';
          apply(res.mos);
          toast('Đã cấp ' + res.issued.length + ' mã.', 'success');
          if (window.innerWidth <= 1100) document.querySelector('.msg-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (err) {
          toast(err.message, 'error');
        }
        busy(btn, false);
      });

      /* ---------- Khung tin nhắn (nửa phải) ---------- */
      function renderMessage() {
        const box = document.getElementById('resultCodes');
        const L = LASTS[GROUP];
        if (!L || !L.length) {
          box.innerHTML = '<div class="placeholder">Mã sẽ hiện ở đây sau khi bấm "Cấp mã".</div>';
        } else {
          box.innerHTML = L.map(function (it, i) {
            return '<div class="code-block' + (it.revoked ? ' revoked' : '') + '">' +
              '<div style="min-width:0;flex:1">' +
                '<div class="code-subject">🔑 ' + esc(it.subject) + '</div>' +
                '<div class="code-value">' + esc(it.code) + '</div>' +
                (it.link ? '<div class="code-link">📄 Tài liệu: <a href="' + esc(it.link) + '" target="_blank" rel="noopener">' + esc(it.link) + '</a></div>' : '') +
              '</div>' +
              (it.revoked ? '' : '<button class="btn btn-danger btn-sm" type="button" data-revoke-last="' + i + '">↩ Thu hồi</button>') +
            '</div>';
          }).join('');
        }
        const g = guideOf(GROUP);
        const gb = document.getElementById('resultGuide');
        if (g) { gb.textContent = g; gb.style.color = ''; }
        else { gb.textContent = 'Chưa có tin nhắn mẫu cho ' + (GROUP === G_MOS ? 'Mã MOS' : 'Nhóm khác') + '. Thêm trong ⚙️ Cài đặt.'; gb.style.color = 'var(--text-faint)'; }
        renderSearch();
      }

      document.getElementById('resultCodes').addEventListener('click', async function (e) {
        const btn = e.target.closest('[data-revoke-last]');
        if (!btn) return;
        const it = LASTS[GROUP][+btn.dataset.revokeLast];
        if (!confirm('Thu hồi mã ' + it.code + ' (' + it.subject + ')? Mã sẽ trở lại như mới.')) return;
        busy(btn, true);
        try {
          const res = await WCB.call('mosRevoke', { subject: it.subject, code: it.code });
          it.revoked = true;
          apply(res.mos);
          toast(res.message, 'success');
        } catch (err) {
          toast(err.message, 'error');
          busy(btn, false);
        }
      });

      document.getElementById('copyCodeBtn').addEventListener('click', function () {
        if (!activeItems().length) { toast('Chưa có mã nào. Hãy cấp mã trước.', 'error'); return; }
        copyText(codesText(), 'Đã sao chép phần mã.');
      });
      document.getElementById('copyGuideBtn').addEventListener('click', function () {
        const g = fullGuide(GROUP, searchNames());
        if (!g) { toast('Chưa có tin nhắn mẫu.', 'error'); return; }
        copyText(g, 'Đã sao chép tin nhắn mẫu.');
      });
      document.getElementById('copyAllBtn').addEventListener('click', function () {
        if (!activeItems().length) { toast('Chưa có mã nào. Hãy cấp mã trước.', 'error'); return; }
        const seen = {};
        const names = activeItems().map(function (it) { return it.subject; }).filter(function (n) { return seen[n] ? false : (seen[n] = true); });
        const g = fullGuide(GROUP, names);
        copyText(codesText() + (g ? '\n\n' + g : ''), 'Đã sao chép cả phần mã và tin nhắn mẫu.');
      });

      /* ---------- Sao chép ảnh tin nhắn mẫu (không tải về) ---------- */
      let h2cLoading = null;
      function loadH2C() {
        if (window.html2canvas) return Promise.resolve();
        if (!h2cLoading) {
          h2cLoading = new Promise(function (ok, fail) {
            const s = document.createElement('script');
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
            s.onload = ok;
            s.onerror = function () { h2cLoading = null; fail(new Error('Không tải được công cụ tạo ảnh. Kiểm tra mạng.')); };
            document.head.appendChild(s);
          });
        }
        return h2cLoading;
      }
      async function guideImageBlob(text) {
        await loadH2C();
        const box = document.getElementById('shareCard');
        box.innerHTML = '<div class="sc-inner"></div>';
        box.firstChild.textContent = text;
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const canvas = await window.html2canvas(box, { scale: 2, backgroundColor: null, logging: false });
        return await new Promise(function (ok) { canvas.toBlob(ok, 'image/png'); });
      }
      document.getElementById('copyImgBtn').addEventListener('click', async function () {
        const g = fullGuide(GROUP, searchNames());
        if (!g) { toast('Chưa có tin nhắn mẫu để tạo ảnh.', 'error'); return; }
        if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) {
          toast('Trình duyệt này chưa hỗ trợ sao chép ảnh. Hãy dùng Chrome hoặc Edge.', 'error');
          return;
        }
        const btn = this;
        busy(btn, true, 'Đang tạo ảnh...');
        try {
          // Tạo ClipboardItem ngay trong lúc bấm để trình duyệt cho phép ghi
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': guideImageBlob(g) })]);
          toast('Đã sao chép ảnh tin nhắn mẫu. Dán (Ctrl + V) vào Zalo để gửi.', 'success');
        } catch (err) {
          toast('Không sao chép được ảnh: ' + (err && err.message ? err.message : 'lỗi trình duyệt'), 'error');
        }
        busy(btn, false);
      });

      /* ---------- Lịch sử ---------- */
      function filteredHistory() {
        const q = document.getElementById('hSearch').value.trim().toLowerCase();
        const sub = document.getElementById('hSubject').value;
        return MOS.history.filter(function (h) {
          if (sub && h.subject !== sub) return false;
          if (!q) return true;
          return (h.code + ' ' + h.to + ' ' + h.by + ' ' + h.subject + ' ' + h.time).toLowerCase().indexOf(q) >= 0;
        });
      }
      function renderHistory() {
        const list = filteredHistory();
        const body = document.getElementById('hBody');
        if (!list.length) {
          body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-soft)">' +
            (MOS.history.length ? 'Không có mã nào khớp với tìm kiếm.' : 'Chưa cấp mã nào.') + '</td></tr>';
          document.getElementById('moreRow').classList.add('hidden');
          return;
        }
        const faint = '<span style="color:var(--text-faint)">không có thông tin</span>';
        body.innerHTML = list.slice(0, SHOWN).map(function (h) {
          const key = ' data-subject="' + esc(h.subject) + '" data-code="' + esc(h.code) + '"';
          return '<tr>' +
            '<td class="mono">' + esc(h.code) + '</td>' +
            '<td>' + esc(h.subject) + '</td>' +
            '<td class="wrap">' + (h.to ? esc(h.to) : faint) + '</td>' +
            '<td>' + (h.time ? esc(h.time) : faint) + '</td>' +
            '<td>' + (h.by ? esc(h.by) : faint) + '</td>' +
            '<td><div class="actions">' +
              '<button class="btn btn-ghost btn-sm" type="button" data-act="copy"' + key + ' title="Sao chép mã + tin nhắn mẫu">📋</button>' +
              '<button class="btn btn-warn btn-sm" type="button" data-act="revoke"' + key + '>↩ Thu hồi</button>' +
              '<button class="btn btn-danger btn-sm" type="button" data-act="delete"' + key + '>🗑 Xóa</button>' +
            '</div></td>' +
          '</tr>';
        }).join('');
        const more = document.getElementById('moreRow');
        more.classList.toggle('hidden', list.length <= SHOWN);
        document.getElementById('moreBtn').textContent = 'Xem thêm (còn ' + Math.max(list.length - SHOWN, 0) + ')';
      }
      document.getElementById('hBody').addEventListener('click', async function (e) {
        const btn = e.target.closest('button[data-act]');
        if (!btn) return;
        const subject = btn.dataset.subject, code = btn.dataset.code;
        const s = findSubject(subject) || { link: '', group: G_MOS };
        if (btn.dataset.act === 'copy') {
          const g = fullGuide(s.group, [subject]);
          copyText(codeBlockText({ subject: subject, code: code, link: s.link }) + (g ? '\n\n' + g : ''), 'Đã sao chép mã ' + code + '.');
          return;
        }
        const isDel = btn.dataset.act === 'delete';
        const ask = isDel
          ? 'XÓA HẲN mã ' + code + ' (' + subject + ') khỏi kho? Không thể hoàn tác.'
          : 'Thu hồi mã ' + code + ' (' + subject + ')? Mã sẽ trở lại như mới.';
        if (!confirm(ask)) return;
        busy(btn, true);
        try {
          const res = await WCB.call(isDel ? 'mosDelete' : 'mosRevoke', { subject: subject, code: code });
          Object.keys(LASTS).forEach(function (k) {
            (LASTS[k] || []).forEach(function (it) { if (it.subject === subject && it.code === code) it.revoked = true; });
          });
          apply(res.mos);
          toast(res.message, 'success');
        } catch (err) {
          toast(err.message, 'error');
          busy(btn, false);
        }
      });
      ['hSearch', 'hSubject'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () { SHOWN = PAGE; renderHistory(); });
      });
      document.getElementById('moreBtn').addEventListener('click', function () { SHOWN += PAGE; renderHistory(); });
      document.getElementById('reloadBtn').addEventListener('click', async function () {
        const btn = this;
        busy(btn, true);
        await load();
        busy(btn, false);
        toast('Đã tải lại dữ liệu.', 'info');
      });

      /* ---------- Cửa sổ nổi ---------- */
      function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
      function closeModals() { document.querySelectorAll('.modal-backdrop').forEach(function (m) { m.classList.add('hidden'); }); }
      document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeModals); });
      document.querySelectorAll('.modal-backdrop').forEach(function (m) {
        m.addEventListener('click', function (e) { if (e.target === m) closeModals(); });
      });
      ctx.on(document, 'keydown', function (e) { if (e.key === 'Escape') closeModals(); });

      /* ---------- Nhập mã / thêm môn mới ---------- */
      function countLines() {
        const n = document.getElementById('iCodes').value.split(/\r?\n/).filter(function (x) { return x.trim(); }).length;
        document.getElementById('iCount').textContent = n + ' mã';
      }
      function toggleNew() {
        const isNew = document.getElementById('iSubject').value === '__new__';
        document.getElementById('newBox').classList.toggle('hidden', !isNew);
        document.getElementById('iSubmit').textContent = isNew ? 'Tạo môn và nhập mã' : 'Nhập mã';
        if (isNew) document.getElementById('iNewName').focus();
      }
      document.getElementById('iCodes').addEventListener('input', countLines);
      document.getElementById('iSubject').addEventListener('change', toggleNew);
      document.getElementById('importBtn').addEventListener('click', function () {
        document.getElementById('iCodes').value = '';
        document.getElementById('iNewName').value = '';
        document.getElementById('iNewLink').value = '';
        const cur = subjectsOf(GROUP);
        document.getElementById('iSubject').value = cur.length ? cur[0].name : (GROUP === G_OTHER ? '__new__' : document.getElementById('iSubject').value);
        countLines();
        toggleNew();
        openModal('mImport');
        if (document.getElementById('iSubject').value !== '__new__') document.getElementById('iCodes').focus();
      });
      document.getElementById('formImport').addEventListener('submit', async function (e) {
        e.preventDefault();
        const isNew = document.getElementById('iSubject').value === '__new__';
        const codes = document.getElementById('iCodes').value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
        const payload = { codes: codes };
        if (isNew) {
          payload.newName = document.getElementById('iNewName').value.trim();
          payload.newLink = document.getElementById('iNewLink').value.trim();
          if (!payload.newName) { toast('Vui lòng nhập tên môn mới.', 'error'); return; }
        } else {
          payload.subject = document.getElementById('iSubject').value;
          if (!codes.length) { toast('Chưa có mã nào.', 'error'); return; }
        }
        const btn = document.getElementById('iSubmit');
        busy(btn, true, 'Đang lưu...');
        try {
          const res = await WCB.call('mosImport', payload);
          apply(res.mos);
          closeModals();
          toast(res.message, (res.added || res.created) ? 'success' : 'info');
          if (res.created) showView('issue', G_OTHER);
        } catch (err) {
          toast(err.message, 'error');
        }
        busy(btn, false);
      });

      /* ---------- Cài đặt ---------- */
      document.getElementById('settingsBtn').addEventListener('click', function () {
        let i = 0;
        document.getElementById('setLinks').innerHTML = [G_MOS, G_OTHER].map(function (g) {
          const list = subjectsOf(g);
          if (!list.length) return '';
          return '<div class="set-group">' + GROUP_LABEL[g] + '</div>' + list.map(function (s) {
            i++;
            return '<div class="set-row"><label for="sl' + i + '">' + esc(s.name) + '</label>' +
              '<input class="input" id="sl' + i + '" data-name="' + esc(s.name) + '" value="' + esc(s.link) + '" placeholder="https://..."></div>';
          }).join('');
        }).join('');
        document.getElementById('setGuideMos').value = guideOf(G_MOS);
        document.getElementById('setGuideOther').value = guideOf(G_OTHER);
        openModal('mSettings');
      });
      document.getElementById('formSettings').addEventListener('submit', async function (e) {
        e.preventDefault();
        const links = {};
        document.querySelectorAll('#setLinks input').forEach(function (i) { links[i.dataset.name] = i.value.trim(); });
        const guides = {};
        guides[G_MOS] = document.getElementById('setGuideMos').value;
        guides[G_OTHER] = document.getElementById('setGuideOther').value;
        const btn = document.getElementById('setSubmit');
        busy(btn, true, 'Đang lưu...');
        try {
          const res = await WCB.call('mosSaveSettings', { links: links, guides: guides });
          Object.keys(LASTS).forEach(function (k) {
            (LASTS[k] || []).forEach(function (it) { if (links[it.subject] !== undefined) it.link = links[it.subject]; });
          });
          apply(res.mos);
          closeModals();
          toast(res.message, 'success');
        } catch (err) {
          toast(err.message, 'error');
        }
        busy(btn, false);
      });

      /* ---------- Khởi động ---------- */
      if (CACHE.mos) apply(CACHE.mos);   // hiện ngay dữ liệu lần trước
      load();                            // rồi cập nhật mới nhất
    }
  });
})();