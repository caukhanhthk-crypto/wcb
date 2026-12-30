/*********************************************************
 *  thk | MỤC: 🔑 MÃ KÍCH HOẠT  bản 3.0: tab Mã đã dùng, xem riêng 🔑 MOS và 📚 Ôn thi (cần MaMos.gs 2.0)
 *    (bản 2.0 — "Quầy cấp mã")
 *  - 1 tab Cấp mã gộp Mã MOS + Nhóm khác (lọc bằng nút), mỗi môn hiện số mã còn lại
 *  - Phiếu cấp mã đứng cố định bên phải: môn đã chọn, Cấp cho, Cấp mã, tin nhắn gửi học viên
 *  - Cấp gần đây (thu hồi nhanh), Tồn kho dạng bảng, Lịch sử cấp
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
/* ----- Tab gạch chân ----- */
.mk-tabs { display: flex; gap: 24px; border-bottom: 1px solid var(--line); padding: 0 2px; }
.mk-tab { padding: 10px 0 11px; border: 0; border-bottom: 2px solid transparent; background: none; font: inherit; font-size: 15px; font-weight: 600; color: var(--text-soft); cursor: pointer; display: inline-flex; gap: 6px; align-items: center; }
.mk-tab:hover { color: var(--text); }
.mk-tab.active { color: var(--text); font-weight: 700; border-bottom-color: var(--sunny, #e0a21a); }
.mk-pill { display: inline-flex; align-items: center; gap: 5px; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.mk-pill::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.mk-pill.r { color: #b4232f; background: #fdf0f0; } .mk-pill.g { color: #2f7d4f; background: #eef7f1; } .mk-pill.a { color: #a86b00; background: #fff4d6; }

/* ----- Quầy cấp mã: trái chọn môn, phải phiếu cấp ----- */
.mk-grid { display: grid; grid-template-columns: minmax(0, 1fr) 520px; gap: 18px; align-items: start; }
.mk-tools { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.mk-tools .input { width: 340px; max-width: 100%; }
.mk-chip { height: 32px; padding: 0 13px; border-radius: 999px; border: 1px solid var(--field-border); background: #fff; font: inherit; font-size: 13.5px; font-weight: 600; color: var(--text); cursor: pointer; }
.mk-chip.on { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
.mk-gh { display: flex; align-items: center; gap: 10px; margin: 6px 0 8px; }
.mk-gh b { font-size: 15.5px; } .mk-gh .sub { color: var(--text-faint); font-size: 13px; }
.mk-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; margin-bottom: 14px; }
.pick { display: block; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; cursor: pointer; user-select: none; transition: border-color .15s, box-shadow .15s, transform .15s; }
.pick:hover { border-color: #dccfae; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(60,48,25,.08); }
.pick.checked { border-color: #e0a21a; background: #fffaf0; box-shadow: 0 0 0 2px #fde7a8; }
.pick.disabled { opacity: .5; cursor: not-allowed; transform: none; box-shadow: none; }
.pick .top { display: flex; gap: 9px; align-items: center; }
.pick input { width: 17px; height: 17px; flex: none; }
.pick .name { font-weight: 700; font-size: 14.5px; min-width: 0; }
.pick .st { display: flex; align-items: center; gap: 8px; margin-top: 9px; }
.mk-bar { flex: 1; height: 5px; border-radius: 9px; background: #f1ede6; overflow: hidden; min-width: 60px; }
.mk-bar i { display: block; height: 100%; border-radius: 9px; }
.pick .left { font-size: 12.5px; font-weight: 700; white-space: nowrap; }
.ok-c { color: #2f7d4f; } .ok-b { background: #2f7d4f; } .low-c { color: #b4232f; } .low-b { background: #b4232f; }
.empty-group { padding: 18px; text-align: center; font-size: 13.5px; color: var(--text-soft); background: #fff; border-radius: 12px; border: 1px dashed var(--field-border); }

/* Phiếu cấp mã (bên phải, đứng yên khi cuộn) */
.ticket { position: sticky; top: 12px; background: #fff !important; padding: 16px 18px !important; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 10px 30px rgba(120,80,0,.08) !important; max-height: calc(100vh - 24px); overflow-y: auto; }
.tk-head { display: flex; align-items: center; gap: 8px; }
.tk-head b { font-size: 17px; }
.sel-row { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-radius: 10px; background: #faf8f3; border: 1px solid var(--line); margin-bottom: 6px; font-weight: 600; font-size: 14px; }
.sel-row button { margin-left: auto; border: 0; background: none; cursor: pointer; color: var(--text-faint); font-size: 15px; }
.sel-row button:hover { color: #b4232f; }
.sel-empty { font-size: 13.5px; color: var(--text-faint); padding: 4px 2px; }
#issueBtn { height: 46px; font-size: 16px; justify-content: center; }
.tk-sep { border-top: 1px solid var(--line); padding-top: 12px; display: flex; align-items: center; gap: 8px; }
.part-title { font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--text-faint); display: block; margin-bottom: 6px; }
.msg-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.placeholder { font-size: 13.5px; color: var(--text-faint); padding: 2px 0; }
.code-block { display: flex; gap: 8px; align-items: center; justify-content: space-between; padding: 8px 10px; border-radius: 10px; background: #fff; border: 1px dashed #e0a21a; margin-bottom: 6px; }
.code-subject { font-weight: 700; font-size: 14px; }
.code-value { display: inline-block; margin-top: 3px; padding: 1px 9px; border-radius: 7px; background: #fff4d6; color: #5c3d00; font-family: ui-monospace, Consolas, 'Courier New', monospace; font-size: 17px; font-weight: 800; letter-spacing: .04em; user-select: all; word-break: break-all; }
.code-link { font-size: 12.5px; word-break: break-all; margin-top: 2px; }
.code-block.revoked { opacity: .55; border-style: solid; border-color: var(--line); }
.code-block.revoked .code-value { text-decoration: line-through; }
.code-block.revoked .code-subject::after { content: ' · đã thu hồi'; color: #b4232f; font-weight: 600; font-size: 11.5px; }
.guide-text { white-space: pre-wrap; font-size: 13.5px; line-height: 1.6; word-break: break-word; }
.search-part { margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--field-border); white-space: pre-wrap; font-size: 13.5px; line-height: 1.6; }
.search-part .subj { font-weight: 700; color: #7a4f00; }

/* Cấp gần đây + Lịch sử + Tồn kho */
.mk-recent { padding: 12px 14px !important; }
.mk-recent .hd { display: flex; align-items: center; margin-bottom: 8px; }
.mk-link { color: #a86b00; font-weight: 700; font-size: 13.5px; cursor: pointer; background: none; border: 0; font-family: inherit; }
.mk-link:hover { text-decoration: underline; }
.mono { font-family: ui-monospace, Consolas, 'Courier New', monospace; font-weight: 700; }
td.wrap { white-space: normal; min-width: 140px; max-width: 280px; }
.more-row { text-align: center; margin-top: 10px; }
.stock-tbl td { vertical-align: middle; }
.stock-tbl .mk-bar { width: 160px; flex: none; }
.toolbar { margin-bottom: 10px; gap: 8px; }

/* ----- Cửa sổ ----- */
.set-group { font-size: 13px; font-weight: 800; color: var(--text-soft); margin: 12px 0 8px; }
.set-row { display: grid; grid-template-columns: 200px 1fr; gap: 8px; align-items: center; margin-bottom: 8px; }
.set-row label { font-size: 13.5px; font-weight: 600; }
textarea.input { resize: vertical; min-height: 120px; line-height: 1.55; font-size: 13.5px; }
.modal { padding: 20px; }
.modal.wide { max-width: 760px; }
.field { margin-bottom: 12px; }
.new-box { padding: 10px 12px; margin-bottom: 12px; border-radius: 12px; background: #fffaf0; border: 1px dashed #e0a21a; }

/* ----- Màn hẹp ----- */
@media (max-width: 1300px) { .mk-grid { grid-template-columns: minmax(0, 1fr) 420px; } }
@media (max-width: 1000px) { .mk-grid { grid-template-columns: 1fr; } .ticket { position: static; max-height: none; } }
@media (max-width: 600px) { .set-row { grid-template-columns: 1fr; gap: 4px; } .mk-tabs { gap: 14px; overflow-x: auto; } }

.mk-cat { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 14px; background: #fff8e1; border: 1px solid #f0dca6; border-radius: 12px; padding: 10px 14px; margin-bottom: 12px; font-size: 14px; }
.mk-cat.hidden { display: none; }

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
<!-- 3 tab -->
<div class="mk-tabs" role="tablist">
  <button class="mk-tab active" type="button" data-view="issue">🔑 Cấp mã</button>
  <button class="mk-tab" type="button" data-view="stock">📦 Tồn kho <span class="mk-pill r hidden" id="lowDot"></span></button>
  <button class="mk-tab" type="button" data-view="history">🗄 Mã đã dùng</button>
</div>

<!-- Báo khi Apps Script chưa cập nhật bản mới -->
<div class="alert alert-error hidden" id="verAlert" style="margin:0">
  ⚠️ <b>Apps Script chưa chạy bản mới.</b> Vào Apps Script → dán file <b>MaMos.gs</b> mới → Ctrl + S →
  <b>Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới → Triển khai</b>, rồi tải lại trang này.
</div>
<div class="hidden" id="lowAlert"></div>

<!-- ===== CẤP MÃ: trái chọn môn, phải phiếu cấp ===== -->
<div class="mk-grid" id="vIssue">
  <div style="min-width:0">
    <div class="mk-tools">
      <input class="input" id="pkQ" placeholder="🔍 Tìm môn...">
      <button class="mk-chip on" type="button" data-gf="">Tất cả</button>
      <button class="mk-chip" type="button" data-gf="MOS">🔑 MOS</button>
      <button class="mk-chip" type="button" data-gf="Khác">🗂 Nhóm khác</button>
      <span style="flex:1"></span>
      <button class="btn btn-ghost btn-sm" type="button" data-pick-none>Bỏ chọn tất cả</button>
    </div>
    <div id="pickArea"></div>
    <div class="card glass mk-recent">
      <div class="hd"><b>Cấp gần đây</b><span style="flex:1"></span><button class="mk-link" type="button" data-view-go="history">Xem tất cả mã đã dùng →</button></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Mã</th><th>Môn</th><th>Cấp cho</th><th>Thời gian</th><th>Người cấp</th><th>Thao tác</th></tr></thead>
        <tbody id="recentBody"><tr><td colspan="6" style="text-align:center;padding:16px;color:var(--text-soft)">Đang tải...</td></tr></tbody>
      </table></div>
    </div>
  </div>

  <!-- Phiếu cấp mã -->
  <div class="card glass ticket">
    <div class="tk-head"><b>Phiếu cấp mã</b><span style="flex:1"></span><span class="mk-pill a" id="selCount">0 môn</span></div>
    <div id="selList"><div class="sel-empty">Tick môn bên trái để chọn.</div></div>
    <input class="input" id="issueTo" maxlength="300" placeholder="Cấp cho: tên, số điện thoại, ghi chú... (nhập tự do)">
    <button class="btn btn-primary" id="issueBtn" type="button">🔑 Cấp mã</button>
    <div class="tk-sep"><b>💬 Tin nhắn gửi học viên</b><span style="flex:1"></span><button class="btn btn-primary btn-sm" id="copyAllBtn" type="button">📋 Sao chép tất cả</button></div>
    <div><span class="part-title">Phần mã</span><div id="resultCodes"></div></div>
    <div><span class="part-title">Tin nhắn mẫu</span>
      <div class="guide-text" id="resultGuide">Đang tải...</div>
      <div class="search-part" id="resultSearch"></div>
    </div>
    <div class="msg-actions">
      <button class="btn btn-ghost btn-sm" id="copyCodeBtn" type="button">📋 Chỉ phần mã</button>
      <button class="btn btn-ghost btn-sm" id="copyGuideBtn" type="button">📋 Chỉ chữ</button>
      <button class="btn btn-ghost btn-sm" id="copyImgBtn" type="button">🖼 Sao chép ảnh</button>
    </div>
  </div>
</div>

<!-- ===== TỒN KHO ===== -->
<div class="card glass hidden" id="vStock">
  <div class="card-title">Tồn kho mã kích hoạt</div>
  <div class="card-sub">Môn còn từ <span class="lowN"></span> mã trở xuống được báo đỏ.</div>
  <div class="table-wrap"><table class="stock-tbl">
    <thead><tr><th>Môn</th><th>Nhóm</th><th>Còn lại</th><th>Đã cấp</th><th>Tổng</th><th>Trạng thái</th></tr></thead>
    <tbody id="stockArea"></tbody>
  </table></div>
</div>

<!-- ===== LỊCH SỬ CẤP ===== -->
<div class="card glass hidden" id="vHistory">
  <div class="card-title">Mã đã dùng</div>
  <div class="card-sub">Cất ở thẻ "mã đã dùng" trong wcb_data, rê chuột vào từng ô để xem ghi chú. Mới nhất ở trên.</div>
  <div class="mk-cat hidden" id="catBox"><span id="catTxt"></span><button class="btn btn-primary btn-sm" id="catBtn" type="button">🗄 Cất gọn</button></div>
  <div class="mk-tools" id="benBox">
    <button class="mk-chip on" type="button" data-ben="mos">🔑 MOS <span id="nMos"></span></button>
    <button class="mk-chip" type="button" data-ben="onthi">📚 Ôn thi <span id="nOnThi"></span></button>
  </div>
  <div class="toolbar">
    <input class="input" id="hSearch" placeholder="🔍 Tìm theo mã, người nhận, người cấp...">
    <select class="input" id="hSubject" aria-label="Lọc môn"></select>
    <button class="btn btn-ghost" id="reloadBtn" type="button">↻ Tải lại</button>
  </div>
  <div class="table-wrap">
    <table>
      <thead>
        <tr><th>Mã</th><th>Môn</th><th>Cấp cho</th><th>Thời gian</th><th>Người cấp</th><th id="hCot6">Thao tác</th></tr>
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
      let GF = CACHE.gf || '';                 // lọc nhóm đang xem: '' = tất cả, 'MOS', 'Khác'
      let SELSET = {};                         // các môn đang tick (giữ cả khi lọc / tìm)
      if (!CACHE.last) CACHE.last = null;      // kết quả lần cấp gần nhất
      let SHOWN = 100;
      const PAGE = 100;
      document.querySelectorAll('.lowN').forEach(function (el) { el.textContent = LOW; });

      /* ---------- Chuyển mục ---------- */
      const VIEWS = { issue: 'vIssue', stock: 'vStock', history: 'vHistory' };
      function showView(view) {
        document.querySelectorAll('.mk-tab').forEach(function (b) { b.classList.toggle('active', b.dataset.view === view); });
        Object.keys(VIEWS).forEach(function (k) { document.getElementById(VIEWS[k]).classList.toggle('hidden', k !== view); });
        if (view === 'issue') { renderPicks(); renderMessage(); }
      }
      document.querySelectorAll('.mk-tab').forEach(function (b) {
        b.addEventListener('click', function () { showView(b.dataset.view); });
      });
      document.querySelector('[data-view-go]').addEventListener('click', function () { showView('history'); });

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
        const ticked = Object.keys(SELSET);
        if (ticked.length) return ticked;
        const seen = {};
        return activeItems().map(function (it) { return it.subject; }).filter(function (n) { return seen[n] ? false : (seen[n] = true); });
      }
      function searchText(names) {
        return names.length ? SEARCH_TITLE + '\n' + names.map(function (n) { return SEARCH_BULLET + n; }).join('\n') : '';
      }
      /* Tin nhắn mẫu đầy đủ = thành phần 1 (hướng dẫn kích hoạt) + thành phần 2 (tìm khóa học) */
      // Nhóm của các môn (Mã MOS / Nhóm khác) để lấy đúng tin nhắn mẫu; chọn cả 2 nhóm thì ghép cả 2
      function groupsOf(names) {
        const gs = [];
        names.forEach(function (n) { const s = findSubject(n); const g = s ? s.group : G_MOS; if (gs.indexOf(g) < 0) gs.push(g); });
        return gs.length ? gs : [GF || G_MOS];
      }
      function guideFor(names) { return groupsOf(names).map(guideOf).filter(Boolean).join('\n\n'); }
      function fullGuide(names) {
        return [guideFor(names), searchText(names)].filter(Boolean).join('\n\n');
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
      function activeItems() { const L = CACHE.last; return L ? L.filter(function (x) { return !x.revoked; }) : []; }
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
        document.getElementById('verAlert').classList.toggle('hidden', parseFloat(mos.version) >= 2);
        MOS = mos;
        CACHE.mos = mos;
        renderLow();
        renderStock();
        renderPicks();
        renderSubjectSelects();
        renderMessage();
        renderHistory();
        renderRecent();
      }

      /* ---------- Cảnh báo đỏ ---------- */
      function renderLow() {
        const low = MOS.subjects.filter(function (s) { return s.left <= LOW; });
        const box = document.getElementById('lowAlert');
        const dot = document.getElementById('lowDot');
        box.classList.add('hidden');
        if (!low.length) { dot.classList.add('hidden'); return; }
        dot.textContent = low.length + ' sắp hết';
        dot.title = 'Sắp hết mã, cần nhập thêm: ' + low.map(function (s) { return s.name + ' (' + (s.left ? 'còn ' + s.left : 'HẾT') + ')'; }).join(' · ');
        dot.classList.remove('hidden');
      }

      /* ---------- Tồn kho ---------- */
      function stockBar(s) {
        const low = s.left <= LOW, pct = s.total ? Math.round(s.left / s.total * 100) : 0;
        return '<div class="mk-bar"><i class="' + (low ? 'low-b' : 'ok-b') + '" style="width:' + Math.max(pct, s.left ? 3 : 0) + '%"></i></div>';
      }
      function renderStock() {
        const rows = [G_MOS, G_OTHER].map(function (g) {
          return subjectsOf(g).map(function (s) {
            const low = s.left <= LOW;
            return '<tr><td><b>' + esc(s.name) + '</b></td><td>' + (g === G_MOS ? '🔑 Mã MOS' : '🗂 Nhóm khác') + '</td>' +
              '<td><div style="display:flex;align-items:center;gap:10px">' + stockBar(s) + '<b class="' + (low ? 'low-c' : 'ok-c') + '">' + s.left + '</b></div></td>' +
              '<td>' + s.used + '</td><td>' + s.total + '</td>' +
              '<td>' + (s.left === 0 ? '<span class="mk-pill r">Hết mã</span>' : low ? '<span class="mk-pill r">Sắp hết</span>' : '<span class="mk-pill g">Đủ</span>') + '</td></tr>';
          }).join('');
        }).join('');
        document.getElementById('stockArea').innerHTML = rows || '<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-soft)">Chưa có môn nào.</td></tr>';
      }

      /* ---------- Chọn môn ---------- */
      function pickHtml(s) {
        const off = s.left === 0;
        const on = !!SELSET[s.name] && !off;
        const low = s.left <= LOW;
        const pct = s.total ? Math.round(s.left / s.total * 100) : 0;
        const lab = off ? 'hết mã' : (low ? 'còn ' + s.left + ' · sắp hết' : 'còn ' + s.left + ' mã');
        return '<label class="pick' + (off ? ' disabled' : '') + (on ? ' checked' : '') + '">' +
          '<span class="top"><input type="checkbox" value="' + esc(s.name) + '"' + (off ? ' disabled' : '') + (on ? ' checked' : '') + '>' +
          '<span class="name">' + esc(s.name) + '</span></span>' +
          '<span class="st"><span class="mk-bar"><i class="' + (low ? 'low-b' : 'ok-b') + '" style="width:' + Math.max(pct, s.left ? 3 : 0) + '%"></i></span>' +
          '<span class="left ' + (low ? 'low-c' : 'ok-c') + '">' + lab + '</span></span>' +
        '</label>';
      }
      // Các nhóm hiện trên màn hình: S1, S2, MOS khác, Nhóm khác
      function pickGroups() {
        const mos = subjectsOf(G_MOS), oth = subjectsOf(G_OTHER);
        const s1 = mos.filter(function (s) { return /^S1\b/i.test(s.name); });
        const s2 = mos.filter(function (s) { return /^S2\b/i.test(s.name); });
        const rest = mos.filter(function (s) { return s1.indexOf(s) < 0 && s2.indexOf(s) < 0; });
        return [
          { key: 's1', title: 'S1', sub: 'Mã MOS', g: G_MOS, items: s1 },
          { key: 's2', title: 'S2', sub: 'Mã MOS', g: G_MOS, items: s2 },
          { key: 'mos', title: 'MOS khác', sub: 'Mã MOS', g: G_MOS, items: rest },
          { key: 'oth', title: 'Nhóm khác', sub: 'IC3, GEN AI, ICDL…', g: G_OTHER, items: oth }
        ];
      }
      function renderPicks() {
        const area = document.getElementById('pickArea');
        const q = (document.getElementById('pkQ').value || '').trim();
        document.querySelectorAll('[data-gf]').forEach(function (b) { b.classList.toggle('on', b.dataset.gf === GF); });
        let html = '';
        pickGroups().forEach(function (gr) {
          if (GF && gr.g !== GF) return;
          const items = gr.items.filter(function (s) { return TIM.khop(s.name, q); });
          if (!items.length && !(gr.key === 'oth' && !q && !gr.items.length && GF === G_OTHER)) return;
          html += '<div class="mk-gh"><b>' + esc(gr.title) + '</b><span class="sub">' + esc(gr.sub) + '</span><span style="flex:1"></span>' +
            (items.length ? '<button class="btn btn-ghost btn-sm" type="button" data-pick-col="' + gr.key + '">Chọn cả</button>' : '') + '</div>' +
            (items.length ? '<div class="mk-tiles" data-col="' + gr.key + '">' + items.map(pickHtml).join('') + '</div>'
              : '<div class="empty-group" style="margin-bottom:14px">Chưa có môn nào trong Nhóm khác.<br>Bấm <b>➕ Nhập mã</b> → chọn <b>"Thêm môn mới"</b> để tạo.</div>');
        });
        area.innerHTML = html || '<div class="empty-group" style="margin-bottom:14px">' + (MOS.subjects.length ? 'Không có môn nào khớp tìm kiếm.' : 'Đang tải danh sách môn...') + '</div>';
        renderSel();
      }
      // Phiếu cấp: môn đã chọn + nút Cấp N mã
      function renderSel() {
        Object.keys(SELSET).forEach(function (n) { const s = findSubject(n); if (!s || !s.left) delete SELSET[n]; });
        const names = Object.keys(SELSET);
        document.getElementById('selCount').textContent = names.length + ' môn';
        document.getElementById('selList').innerHTML = names.length
          ? names.map(function (n) { return '<div class="sel-row"><span>🔑 ' + esc(n) + '</span><button type="button" data-unpick="' + esc(n) + '" title="Bỏ môn này">✕</button></div>'; }).join('')
          : '<div class="sel-empty">Tick môn bên trái để chọn.</div>';
        const btn = document.getElementById('issueBtn');
        if (!btn.disabled) btn.innerHTML = names.length ? '🔑 Cấp ' + names.length + ' mã' : '🔑 Cấp mã';
        renderMessage();
      }
      document.getElementById('pickArea').addEventListener('change', function (e) {
        if (!e.target.matches('input')) return;
        if (e.target.checked) SELSET[e.target.value] = 1; else delete SELSET[e.target.value];
        e.target.closest('.pick').classList.toggle('checked', e.target.checked);
        renderSel();
      });
      document.getElementById('pickArea').addEventListener('click', function (e) {
        const colBtn = e.target.closest('[data-pick-col]');
        if (!colBtn) return;
        document.querySelectorAll('[data-col="' + colBtn.dataset.pickCol + '"] input').forEach(function (i) { if (!i.disabled) SELSET[i.value] = 1; });
        renderPicks();
      });
      document.querySelector('[data-pick-none]').addEventListener('click', function () { SELSET = {}; renderPicks(); });
      document.getElementById('selList').addEventListener('click', function (e) {
        const b = e.target.closest('[data-unpick]'); if (!b) return;
        delete SELSET[b.dataset.unpick]; renderPicks();
      });
      document.querySelectorAll('[data-gf]').forEach(function (b) {
        b.addEventListener('click', function () { GF = CACHE.gf = b.dataset.gf; renderPicks(); renderMessage(); });
      });
      document.getElementById('pkQ').addEventListener('input', renderPicks);

      function renderSubjectSelects() {
        const optsOf = function (g) {
          return subjectsOf(g).map(function (s) { return '<option value="' + esc(s.name) + '">' + esc(s.name) + '</option>'; }).join('');
        };
        const hs = document.getElementById('hSubject');
        const keep = hs.value;
        if (BEN !== 'onthi') hs.innerHTML = '<option value="">Tất cả môn</option>' +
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
        const subjects = Object.keys(SELSET);
        if (!subjects.length) { toast('Vui lòng chọn ít nhất 1 môn.', 'error'); return; }
        const btn = this;
        busy(btn, true, 'Đang cấp...');
        try {
          const res = await WCB.call('mosIssue', { subjects: subjects, to: document.getElementById('issueTo').value.trim() });
          CACHE.last = res.issued;
          SELSET = {};
          document.getElementById('issueTo').value = '';
          busy(btn, false);
          apply(res.mos);
          toast('Đã cấp ' + res.issued.length + ' mã.', 'success');
          if (window.innerWidth <= 1000) document.querySelector('.ticket').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (err) {
          toast(err.message, 'error');
          busy(btn, false);
          renderSel();
        }
      });

      /* ---------- Khung tin nhắn (nửa phải) ---------- */
      function renderMessage() {
        const box = document.getElementById('resultCodes');
        const L = CACHE.last;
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
        const g = guideFor(searchNames());
        const gb = document.getElementById('resultGuide');
        if (g) { gb.textContent = g; gb.style.color = ''; }
        else { gb.textContent = 'Chưa có tin nhắn mẫu. Thêm trong ⚙️ Cài đặt.'; gb.style.color = 'var(--text-faint)'; }
        renderSearch();
      }

      document.getElementById('resultCodes').addEventListener('click', async function (e) {
        const btn = e.target.closest('[data-revoke-last]');
        if (!btn) return;
        const it = CACHE.last[+btn.dataset.revokeLast];
        if (!await HOI.hoi('Thu hồi mã ' + it.code + ' (' + it.subject + ')? Mã sẽ trở lại như mới.')) return;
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
        const g = fullGuide(searchNames());
        if (!g) { toast('Chưa có tin nhắn mẫu.', 'error'); return; }
        copyText(g, 'Đã sao chép tin nhắn mẫu.');
      });
      document.getElementById('copyAllBtn').addEventListener('click', function () {
        if (!activeItems().length) { toast('Chưa có mã nào. Hãy cấp mã trước.', 'error'); return; }
        const seen = {};
        const names = activeItems().map(function (it) { return it.subject; }).filter(function (n) { return seen[n] ? false : (seen[n] = true); });
        const g = fullGuide(names);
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
        const g = fullGuide(searchNames());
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
      let BEN = CACHE.ben || 'mos';            // đang xem kho: 'mos' hoặc 'onthi'
      function khoRows() { return BEN === 'onthi' ? CACHE.onthi || [] : MOS.history; }
      // Mã Ôn thi chỉ tải khi bấm xem, để mục này mở nhanh
      async function loadOnThi() {
        try { CACHE.onthi = (await WCB.call('khoOnThi')).rows; }
        catch (err) { CACHE.onthi = CACHE.onthi || []; toast(/không hợp lệ/i.test(err.message) ? 'Hãy cập nhật MaMos.gs bản 2.0 trong Apps Script.' : err.message, 'error'); }
        renderHSubject(); renderHistory();
      }
      function renderHSubject() {
        if (BEN !== 'onthi') { renderSubjectSelects(); return; }
        const hs = document.getElementById('hSubject'), keep = hs.value, co = {};
        khoRows().forEach(function (h) { co[h.subject] = 1; });
        hs.innerHTML = '<option value="">Tất cả môn</option>' + Object.keys(co).sort(function (a, b) { return a.localeCompare(b, 'vi'); }).map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('');
        hs.value = co[keep] ? keep : '';
      }
      document.getElementById('benBox').addEventListener('click', function (e) {
        const b = e.target.closest('[data-ben]'); if (!b || b.dataset.ben === BEN) return;
        BEN = CACHE.ben = b.dataset.ben; SHOWN = PAGE;
        document.getElementById('hSubject').value = '';
        renderHSubject(); renderHistory();
        if (BEN === 'onthi') loadOnThi();
      });
      document.getElementById('catBtn').addEventListener('click', async function () {
        const btn = this;
        busy(btn, true, 'Đang cất...');
        try { const res = await WCB.call('mosCatGon'); busy(btn, false); apply(res.mos); toast(res.message, 'success'); }
        catch (err) { busy(btn, false); toast(err.message, 'error'); }
      });
      function filteredHistory() {
        const q = document.getElementById('hSearch').value.trim();
        const sub = document.getElementById('hSubject').value;
        return khoRows().filter(function (h) {
          if (sub && h.subject !== sub) return false;
          return TIM.khop(h.code + ' ' + h.to + ' ' + h.by + ' ' + h.subject + ' ' + h.time + ' ' + (h.dot || ''), q);
        });
      }
      function renderHistory() {
        const list = filteredHistory();
        const body = document.getElementById('hBody'), n = MOS.chuaCat || 0;
        document.querySelectorAll('[data-ben]').forEach(function (b) { b.classList.toggle('on', b.dataset.ben === BEN); });
        document.getElementById('nMos').textContent = MOS.history.length || '';
        document.getElementById('nOnThi').textContent = CACHE.onthi ? CACHE.onthi.length : '';
        document.getElementById('hCot6').textContent = BEN === 'onthi' ? 'Đợt' : 'Thao tác';
        document.getElementById('catBox').classList.toggle('hidden', !n || BEN === 'onthi');
        document.getElementById('catTxt').innerHTML = 'Còn <b>' + n + '</b> mã đã cấp nằm lẫn trong thẻ "mã mos".';
        if (BEN === 'onthi' && !CACHE.onthi) {
          body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-soft)">Đang tải...</td></tr>';
          document.getElementById('moreRow').classList.add('hidden');
          return;
        }
        if (!list.length) {
          body.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-soft)">' +
            (khoRows().length ? 'Không có mã nào khớp với tìm kiếm.' : 'Chưa cấp mã nào.') + '</td></tr>';
          document.getElementById('moreRow').classList.add('hidden');
          return;
        }
        body.innerHTML = list.slice(0, SHOWN).map(function (h) { return histRow(h, true); }).join('');
        const more = document.getElementById('moreRow');
        more.classList.toggle('hidden', list.length <= SHOWN);
        document.getElementById('moreBtn').textContent = 'Xem thêm (còn ' + Math.max(list.length - SHOWN, 0) + ')';
      }
      // 5 lần cấp gần nhất (ngay dưới danh sách môn)
      function histRow(h, withDelete) {
        const faint = '<span style="color:var(--text-faint)">không có thông tin</span>';
        const key = ' data-subject="' + esc(h.subject) + '" data-code="' + esc(h.code) + '"';
        return '<tr>' +
          '<td class="mono">' + esc(h.code) + '</td>' +
          '<td>' + esc(h.subject) + '</td>' +
          '<td class="wrap">' + (h.to ? esc(h.to) : faint) + '</td>' +
          '<td>' + (h.time ? esc(h.time) : faint) + '</td>' +
          '<td>' + (h.by ? esc(h.by) : faint) + '</td>' +
          (h.dot !== undefined ? '<td class="wrap">' + esc(h.dot) + '</td></tr>' : '<td><div class="actions">' +
            '<button class="btn btn-ghost btn-sm" type="button" data-act="copy"' + key + ' title="Sao chép mã + tin nhắn mẫu">📋</button>' +
            '<button class="btn btn-warn btn-sm" type="button" data-act="revoke"' + key + '>↩ Thu hồi</button>' +
            (withDelete ? '<button class="btn btn-danger btn-sm" type="button" data-act="delete"' + key + '>🗑 Xóa</button>' : '') +
          '</div></td>' +
        '</tr>');
      }
      /* ✏️ Có thể sửa: số lần cấp gần đây hiện dưới danh sách môn */
      const RECENT_N = 5;
      function renderRecent() {
        const list = (MOS.history || []).slice(0, RECENT_N);
        document.getElementById('recentBody').innerHTML = list.length ? list.map(function (h) { return histRow(h, false); }).join('')
          : '<tr><td colspan="6" style="text-align:center;padding:16px;color:var(--text-soft)">Chưa cấp mã nào.</td></tr>';
      }
      async function onHistClick(e) {
        const btn = e.target.closest('button[data-act]');
        if (!btn) return;
        const subject = btn.dataset.subject, code = btn.dataset.code;
        const s = findSubject(subject) || { link: '', group: G_MOS };
        if (btn.dataset.act === 'copy') {
          const g = fullGuide([subject]);
          copyText(codeBlockText({ subject: subject, code: code, link: s.link }) + (g ? '\n\n' + g : ''), 'Đã sao chép mã ' + code + '.');
          return;
        }
        const isDel = btn.dataset.act === 'delete';
        const ask = isDel
          ? 'XÓA HẲN mã ' + code + ' (' + subject + ') khỏi kho? Không thể hoàn tác.'
          : 'Thu hồi mã ' + code + ' (' + subject + ')? Mã sẽ trở lại như mới.';
        if (!await HOI.hoi(ask)) return;
        busy(btn, true);
        try {
          const res = await WCB.call(isDel ? 'mosDelete' : 'mosRevoke', { subject: subject, code: code });
          (CACHE.last || []).forEach(function (it) { if (it.subject === subject && it.code === code) it.revoked = true; });
          apply(res.mos);
          toast(res.message, 'success');
        } catch (err) {
          toast(err.message, 'error');
          busy(btn, false);
        }
      }
      document.getElementById('hBody').addEventListener('click', onHistClick);
      document.getElementById('recentBody').addEventListener('click', onHistClick);
      ['hSearch', 'hSubject'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', function () { SHOWN = PAGE; renderHistory(); });
      });
      document.getElementById('moreBtn').addEventListener('click', function () { SHOWN += PAGE; renderHistory(); });
      document.getElementById('reloadBtn').addEventListener('click', async function () {
        const btn = this;
        busy(btn, true);
        await load();
        if (BEN === 'onthi') await loadOnThi();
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
        const cur = GF ? subjectsOf(GF) : MOS.subjects;
        document.getElementById('iSubject').value = cur.length ? cur[0].name : (GF === G_OTHER ? '__new__' : document.getElementById('iSubject').value);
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
          if (res.created) { GF = CACHE.gf = G_OTHER; showView('issue'); }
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
          (CACHE.last || []).forEach(function (it) { if (links[it.subject] !== undefined) it.link = links[it.subject]; });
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
      if (BEN === 'onthi') { renderHSubject(); loadOnThi(); }
    }
  });
})();