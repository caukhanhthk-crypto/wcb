/*********************************************************
 *  thk | MỤC: 🎓 PHÁT CHỨNG CHỈ  (bản 4.0 — "Quy trình một màn hình")
 *  - Dải thiết lập form: Link gửi học viên · File dữ liệu · Lời nhắn trên form
 *  - Thanh quy trình: Đã điền form → Chờ đóng gói → Vận chuyển → Đã gửi (+ Bảo lưu, Xem lại)
 *  - Bộ lọc khu vực, màu, chỉ dòng đã đóng
 *  - 📝 Thu thập học viên: link, file dữ liệu (Hạng Mục), lời nhắn, danh sách ai đã điền
 *  - 📦 Đóng gói: 📤 Xuất đóng gói → Chờ đóng gói → (tích Đã đóng gói) 🚚 Vận chuyển
 *    → (Chốt) ✅ Đã gửi · ⏸ Bảo lưu · 🔍 Xem lại (trùng / điền lại). Sửa tay mọi ô, tự lưu.
 *  Dữ liệu đóng gói lưu ở Google Sheet riêng "thk - Đóng gói chứng chỉ".
 *********************************************************/
(function () {
  /* ✏️ Có thể sửa: link trang điền thông tin gửi cho học viên */
  const FORM_URL = 'https://dky-guichungchi-mos-anhthetime.pages.dev';
  const CACHE = {};

  WCB_VIEW({
    id: 'cert',
    title: 'Phát chứng chỉ',
    sub: 'Học viên điền thông tin nhận chứng chỉ MOS → đóng gói → gửi',
    // Nút trên thanh tiêu đề
    actions: '<button class="btn btn-ghost btn-sm" id="ccSetupBtn" type="button" title="Hiện / ẩn: link gửi học viên, file dữ liệu, lời nhắn trên form">⚙️ Thiết lập form <span id="ccSetupInfo"></span> ▾</button>' +
             '<button class="btn btn-primary btn-sm" id="pkExport" type="button" title="Lấy học viên đã điền mà chưa từng xuất">📤 Xuất đóng gói</button>' +
             '<a class="btn btn-ghost btn-sm hidden" id="pkOpen" target="_blank" rel="noopener">🔗 Google Sheet</a>' +
             '<button class="btn btn-ghost btn-sm" id="pkReload" type="button" title="Tải lại">↻</button>',

    css: `
.cc-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.cc-row .input { flex: 1; min-width: 220px; }
.cc-stats { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.cc-stat { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.5); border: 1px solid var(--glass-border); font-weight: 700; cursor: pointer; }
.cc-stat.on { background: #0284c7; color: #fff; border-color: #0284c7; }
.cc-stat small { display: block; font-weight: 500; font-size: 12px; opacity: .8; }
.cc-tbl td, .cc-tbl th { padding: 8px 10px; vertical-align: top; font-size: 13.5px; }
.cc-tbl td.w { max-width: 280px; white-space: normal; overflow-wrap: anywhere; }
.cc-ok { color: #166534; font-weight: 700; }
.cc-no { color: #9a3412; font-weight: 700; }
.cc-dup { display: inline-block; margin-top: 3px; padding: 1px 8px; border-radius: 999px; background: #f3e8ff; color: #6b21a8; font-size: 11.5px; font-weight: 700; }
.cc-note { font-size: 12.5px; color: var(--text-soft); }
.cc-file { padding: 12px 14px; border-radius: 14px; background: rgba(255,255,255,.5); border: 1px solid var(--glass-border); margin-bottom: 10px; }
.cc-file .top { display: flex; gap: 10px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
.cc-file .top b { font-size: 15px; }
.cc-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
.cc-chip { padding: 3px 10px; border-radius: 999px; font-size: 12.5px; font-weight: 600; background: rgba(14,165,233,.14); }
.cc-chip.bad { background: rgba(148,163,184,.25); color: var(--text-soft); font-weight: 500; }
.cc-wide { max-width: 980px !important; }
.cc-guide { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cc-guide textarea { min-height: 320px; font-size: 13.5px; line-height: 1.5; }
@media (max-width: 760px) { .cc-guide { grid-template-columns: 1fr; } }
.cc-tabs { display: flex; gap: 6px; padding: 4px; border-radius: 14px; background: rgba(255,255,255,.45); border: 1px solid var(--glass-border); margin-left: auto; }
.cc-tab { border: 0; background: transparent; padding: 8px 16px; border-radius: 10px; font: inherit; font-weight: 700; font-size: 14px; cursor: pointer; color: var(--text); }
.cc-tab:hover { background: rgba(255,255,255,.6); }
.cc-tab.on { background: #0284c7; color: #fff; box-shadow: 0 4px 12px rgba(2,132,199,.3); }
.cc-tab .n { font-weight: 600; opacity: .85; }
.cc-pane { display: flex; flex-direction: column; gap: 12px; }
.cc-pane.hidden { display: none; }
.cc-tbl input[type=checkbox] { width: 18px; height: 18px; accent-color: #0284c7; cursor: pointer; }
.cc-packed { display: inline-block; margin-top: 3px; padding: 1px 8px; border-radius: 999px; background: #e0f2fe; color: #075985; font-size: 11.5px; font-weight: 700; }
.pk-tbl td.c { text-align: center; }
.pk-tbl tr.grp td { background: rgba(2, 132, 199, .12); font-weight: 800; font-size: 14px; }
/* ✏️ Màu dòng (giống màu trong Google Sheet) */
.pk-tbl tr.c-xanh td { background: #b6d7a8; } .pk-tbl tr.c-do td { background: #f4cccc; }
.pk-tbl tr.c-tim td { background: #d9d2e9; } .pk-tbl tr.c-vang td { background: #ffe599; }
.pk-tbl tr.done-rv td { opacity: .55; }
.pk-ed { min-width: 0; padding: 3px 5px; border-radius: 6px; border: 1px dashed transparent; white-space: pre-wrap; overflow-wrap: anywhere; outline: none; }
.pk-ed:hover { border-color: rgba(2,132,199,.35); background: rgba(255,255,255,.45); }
.pk-ed:focus { border-color: #0284c7; background: #fff; }
.pk-ed.saving { border-color: #f59e0b; } .pk-ed.saved { border-color: #16a34a; }
.pk-ed.s { text-align: center; }
.pk-ed.nw { white-space: pre; overflow-wrap: normal; }
.pk-ed.xs { font-size: 11.5px; color: var(--text-soft); }
.pk-tbl .cc-note { white-space: normal; overflow-wrap: anywhere; }
/* Đóng gói: luôn vừa đủ chiều rộng, không kéo ngang */
.pk-wrap { overflow-x: visible !important; }
.pk-tbl { width: 100%; table-layout: fixed; }
.pk-tbl th, .pk-tbl td { padding: 6px 5px !important; font-size: 13px !important; overflow-wrap: anywhere; word-break: normal; }
.pk-tbl th { white-space: normal; line-height: 1.25; }
.pk-color { width: 100%; }
.pk-tbl .btn-sm { padding: 4px 6px; font-size: 12px; white-space: nowrap; }
/* ✏️ Màu dòng đã tích "Đã đóng gói" (chưa duyệt) */
.pk-tbl tr.is-done td { background: #7fd8be !important; }
.pk-tbl tr.is-done td:first-child { box-shadow: inset 4px 0 0 #0f766e; }
.pk-donetag { display: inline-block; margin-top: 2px; padding: 0 6px; border-radius: 999px; background: #0f766e; color: #fff; font-size: 11px; font-weight: 700; }
.pk-color { padding: 3px 4px; font-size: 12.5px; border-radius: 8px; border: 1px solid var(--glass-border); background: rgba(255,255,255,.7); }
.pk-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.pk-tabs .cc-stat { min-width: 120px; }
/* ===== Giao diện 4.0: một màn hình ===== */
#ccSetupBtn.on { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
#ccSetupInfo { font-weight: 500; color: var(--text-faint); }
.cf-strip { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, 1.15fr); gap: 12px; }
.cf-box { padding: 12px 14px !important; min-width: 0; }
.cf-h { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; min-height: 28px; }
.cf-k { font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--text-faint); }
.cf-box .cc-row .input { min-width: 0; font-size: 13px; padding: 7px 10px; }
.cf-ib { width: 36px; padding: 0 !important; height: 36px; justify-content: center; }
.cf-notice { font-size: 13.5px; line-height: 1.5; white-space: pre-wrap; max-height: 64px; overflow: hidden; color: var(--text); }
.cf-notice.is-empty { color: var(--text-faint); }
.cc-file { padding: 8px 10px !important; margin-bottom: 6px !important; }
.cc-file .top b { font-size: 14px !important; }
.cc-chips { margin-top: 5px !important; }
.cc-chip { background: #fff4d6 !important; color: #5c3d00; font-size: 12px !important; }
.cf-flow { display: flex; align-items: stretch; gap: 8px; flex-wrap: wrap; }
.cf-st { flex: 1 1 150px; min-width: 130px; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 11px 14px; cursor: pointer; text-align: left; font: inherit; color: var(--text); transition: border-color .15s, box-shadow .15s, transform .15s; }
.cf-st:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(60,48,25,.08); }
.cf-st b { display: block; font-size: 26px; line-height: 1.1; }
.cf-st .l { font-size: 14px; font-weight: 700; }
.cf-st .s { font-size: 12.5px; color: var(--text-soft); }
.cf-st.on { border-color: #e0a21a; background: #fffaf0; box-shadow: 0 0 0 2px #fde7a8; }
.cf-st.side { flex: 0 1 140px; }
.cf-st.alert { border-color: #f2cfd2; background: #fdf6f6; } .cf-st.alert b { color: #b4232f; }
.cf-arr { align-self: center; color: #c9a24a; font-size: 20px; }
.cf-gap { width: 12px; }
.cf-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.cf-bar .input { width: auto; flex: 0 0 auto; }
.cf-bar #pkSearch { flex: 1 1 260px; max-width: 360px; }
.cf-chk { display: inline-flex; gap: 6px; align-items: center; font-weight: 600; font-size: 13.5px; cursor: pointer; }
.pk-tbl tr.grp td { background: #fbf6ea !important; color: #5c3d00; }
.cc-chip.mode { border: 0; cursor: pointer; font: inherit; font-size: 12px; font-weight: 600; }
.cc-chip.mode:hover { box-shadow: 0 0 0 2px #f1c75a; }
.cc-chip.mode.cc { background: #e6f6ec !important; color: #1f6b3d; }
.cc-chip.mode i { font-style: normal; opacity: .7; }
.cc-mopt { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border: 1px solid var(--k-edge, #ece7de); border-radius: 14px; margin-bottom: 10px; cursor: pointer; }
.cc-mopt:has(input:checked) { border-color: #e0a21a; background: #fffaf0; box-shadow: 0 0 0 3px rgba(224,162,26,.14); }
.cc-mopt input { width: 18px; height: 18px; margin-top: 3px; accent-color: #d99a0b; flex: none; }
.cc-mopt b { font-size: 15.5px; }
.cc-mopt p { margin: 4px 0 0; font-size: 13.5px; line-height: 1.55; color: var(--text-soft); }
.cc-mopt code { background: #f7f4ee; border-radius: 6px; padding: 0 5px; font-size: 12.5px; }
@media (max-width: 1200px) { .cf-strip { grid-template-columns: 1fr; } }
@media (max-width: 700px) { .cf-arr { display: none; } }
`,

    html: `
<!-- ===== Dải thiết lập form học viên (thu gọn, bấm "⚙️ Thiết lập form" trên thanh tiêu đề để hiện) ===== -->
<div class="cf-strip hidden" id="cfStrip">
  <div class="card glass cf-box">
    <div class="cf-h"><span class="cf-k">🔗 Link gửi học viên</span></div>
    <div class="cc-row">
      <input class="input mono" id="ccLink" readonly>
      <button class="btn btn-ghost cf-ib" id="ccCopy" type="button" title="Sao chép link">⧉</button>
      <a class="btn btn-ghost cf-ib" id="ccOpen" target="_blank" rel="noopener" title="Mở thử">↗</a>
    </div>
  </div>
  <div class="card glass cf-box">
    <div class="cf-h"><span class="cf-k">📄 File dữ liệu</span><span style="flex:1"></span><button class="btn btn-ghost btn-sm" id="ccAddToggle" type="button">＋ Thêm file</button></div>
    <div class="cc-row hidden" id="ccAddRow" style="margin-bottom:8px">
      <input class="input" id="ccUrl" placeholder="Dán link Google Sheet rồi bấm Duyệt">
      <button class="btn btn-primary btn-sm" id="ccAdd" type="button">Duyệt</button>
    </div>
    <div id="ccFiles"><div class="cc-note">Đang tải...</div></div>
  </div>
  <div class="card glass cf-box">
    <div class="cf-h"><span class="cf-k">📣 Lời nhắn trên form</span><span style="flex:1"></span><button class="btn btn-ghost btn-sm" id="ccNoticeEdit" type="button">✏️ Sửa</button></div>
    <div class="cf-notice is-empty" id="ccNoticeView">Chưa có lời nhắn.</div>
  </div>
</div>

<!-- ===== Thanh quy trình ===== -->
<div class="cf-flow" id="pkTabs"></div>

<!-- ===== Danh sách học viên đã điền form ===== -->
<div class="card glass hidden" id="ccListBox">
  <div class="cc-stats" id="ccStats"></div>
  <div class="cc-row" style="margin-bottom:10px">
    <select class="input" id="ccWhere" style="flex:none;width:auto;max-width:360px"></select>
    <input class="input" id="ccSearch" placeholder="Tìm tên, CCCD, SĐT...">
    <button class="btn btn-ghost" id="ccReload" type="button">↻ Tải lại</button>
  </div>
  <div class="table-wrap"><table class="cc-tbl">
    <thead><tr><th>#</th><th>Học viên</th><th>Danh sách</th><th>Chứng chỉ</th><th>Trạng thái</th><th>Liên hệ</th><th>Thi (tự khai)</th><th>Địa chỉ nhận</th></tr></thead>
    <tbody id="ccBody"><tr><td colspan="8" class="cc-note">Đang tải...</td></tr></tbody>
  </table></div>
</div>

<!-- ===== Bảng gói hàng ===== -->
<div id="pkBox" style="display:flex;flex-direction:column;gap:10px">
  <div class="cf-bar">
    <input class="input" id="pkSearch" placeholder="🔍 Tìm tên, CCCD, SĐT...">
    <select class="input" id="pkArea" aria-label="Lọc khu vực"></select>
    <select class="input" id="pkColor" aria-label="Lọc màu">
      <option value="">Màu: Tất cả</option><option value="xanh">🟩 Xanh</option><option value="do">🟥 Đỏ</option><option value="tim">🟪 Tím</option><option value="vang">🟨 Vàng</option><option value="none">Không màu</option>
    </select>
    <label class="cf-chk hidden" id="pkDoneBox"><input type="checkbox" id="pkDoneOnly"> Chỉ dòng đã đóng</label>
    <span style="flex:1"></span>
    <span class="cc-row hidden" id="pkWaitBar">
      <button class="btn btn-ghost btn-sm" id="pkExport2" type="button" title="Lấy học viên đã điền mà chưa từng xuất">📤 Lấy dữ liệu (Xuất đóng gói)</button>
      <span class="cc-note">Tích ✔ khi đóng xong →</span>
      <button class="btn btn-primary btn-sm" id="pkApprove" type="button">✅ Duyệt sang Vận chuyển (0)</button>
    </span>
    <span class="cc-row hidden" id="pkShipBar">
      <button class="btn btn-ghost btn-sm" id="pkPickAll" type="button">☑ Chọn hết</button>
      <button class="btn btn-ghost btn-sm" id="pkPickNone" type="button">☐ Bỏ chọn</button>
      <button class="btn btn-ghost btn-sm" id="pkCopy" type="button">📋 Sao chép bảng (Excel / Viettel Post)</button>
      <button class="btn btn-primary btn-sm" id="pkSend" type="button">✅ Chốt đã gửi (0)</button>
    </span>
  </div>
  <div class="table-wrap pk-wrap"><table class="cc-tbl pk-tbl">
    <colgroup id="pkCols"></colgroup>
    <thead id="pkHead"></thead>
    <tbody id="pkBody"><tr><td class="cc-note">Đang tải...</td></tr></tbody>
  </table></div>
</div>

<!-- ===== CỬA SỔ: LỜI NHẮN ===== -->
<div class="modal-backdrop hidden" id="ccMNotice">
  <div class="modal glass" style="max-width:640px">
    <h3>📣 Lời nhắn trên form</h3>
    <div class="cc-note" style="margin-bottom:8px">Hiện ở đầu trang điền, ngay dưới tiêu đề. Để trống = không hiện.</div>
    <textarea class="input" id="ccNotice" rows="6" maxlength="2000" placeholder="vd: Hạn chót điền thông tin: 20/12/2026. Chứng chỉ gửi trong tháng 12."></textarea>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-cc-close>Hủy</button>
      <button class="btn btn-primary" id="ccSaveNotice" type="button">✔ Lưu lời nhắn</button>
    </div>
  </div>
</div>

<!-- ===== CỬA SỔ: CÀI ĐẶT CHẾ ĐỘ CỦA 1 THẺ ===== -->
<div class="modal-backdrop hidden" id="ccMMode">
  <div class="modal glass" style="max-width:640px">
    <h3 id="ccMTitle">⚙️ Cài đặt thẻ</h3>
    <div class="cc-note" style="margin-bottom:12px">Chọn cách form học viên hoạt động cho danh sách này. Mỗi thẻ cài riêng.</div>
    <label class="cc-mopt"><input type="radio" name="ccMode" value=""><div><b>📝 Thường</b>
      <p>Như hiện nay: học viên tự chọn môn đã đậu + ngày thi, phiên bản thi, và cho biết đã nhận chứng chỉ nào chưa.</p></div></label>
    <label class="cc-mopt"><input type="radio" name="ccMode" value="cc"><div><b>🎓 Có sẵn chứng chỉ</b>
      <p>Chỉ đọc cột gốc: <code>B</code> Họ tên · <code>C</code> Số CCCD · <code>E</code> MOS Word · <code>F</code> MOS Excel · <code>G</code> MOS PowerPoint · <code>H</code> MOS Associate (bỏ qua cột D Phiên bản).<br>
      Học viên nhập CCCD là thấy ngay mình có chứng chỉ nào, ngày nào (hiện suốt tới khi gửi xong). Form <b>bỏ</b> mục "Môn đã thi đậu" và "Đã nhận chứng chỉ chưa".</p></div></label>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-cc-close>Hủy</button>
      <button class="btn btn-primary" type="button" id="ccMSave">✔ Lưu cài đặt</button>
    </div>
  </div>
</div>

<div class="modal-backdrop hidden" id="ccMGuide">
  <div class="modal glass cc-wide">
    <h3 id="ccGTitle">✏️ Thẻ Hạng Mục</h3>
    <div class="cc-note" style="margin-bottom:10px">Mỗi dòng = 1 ý (1 hàng trong Google Sheet). Học viên đọc 2 phần này trước khi điền; phần "Cách tra chứng chỉ" còn hiện lại lúc học viên điền ngày thi đậu.</div>
    <div class="cc-guide">
      <div><b>Những điều lưu ý</b> <span class="cc-note">(cột A)</span><textarea class="input" id="ccGA"></textarea></div>
      <div><b>Cách tra chứng chỉ</b> <span class="cc-note">(cột B)</span><textarea class="input" id="ccGB"></textarea></div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" data-cc-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="ccGSave">✔ Lưu vào Google Sheet</button>
    </div>
  </div>
</div>
`,

    mount: function (ctx) {
      const esc = ctx.esc, toast = ctx.toast;
      const $ = function (id) { return document.getElementById(id); };
      let FILTER = 'all', GID = '';
      function busy(btn, on, text) {
        if (on) { btn.dataset.old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>' + (text ? ' ' + text : ''); }
        else { btn.disabled = false; if (btn.dataset.old) btn.innerHTML = btn.dataset.old; }
      }
      function closeModal() { $('ccMGuide').classList.add('hidden'); $('ccMNotice').classList.add('hidden'); $('ccMMode').classList.add('hidden'); }
      $('ccMMode').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
      document.querySelectorAll('[data-cc-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
      $('ccMGuide').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
      $('ccMNotice').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
      ctx.on(document, 'keydown', function (e) { if (e.key === 'Escape') closeModal(); });
      // Thu gọn / mở dải thiết lập form (trình duyệt nhớ lựa chọn)
      function setSetup(on) {
        $('cfStrip').classList.toggle('hidden', !on);
        $('ccSetupBtn').classList.toggle('on', on);
        $('ccSetupBtn').lastChild.textContent = on ? ' ▴' : ' ▾';
        try { localStorage.setItem('thk_cc_setup', on ? '1' : '0'); } catch (e) { /* bỏ qua */ }
      }
      let SETUP_ON = false;
      try { SETUP_ON = localStorage.getItem('thk_cc_setup') === '1'; } catch (e) { /* bỏ qua */ }
      setSetup(SETUP_ON);
      $('ccSetupBtn').addEventListener('click', function () { SETUP_ON = !SETUP_ON; setSetup(SETUP_ON); });
      $('ccAddToggle').addEventListener('click', function () { $('ccAddRow').classList.toggle('hidden'); if (!$('ccAddRow').classList.contains('hidden')) $('ccUrl').focus(); });
      function drawNotice() {
        const t = $('ccNotice').value.trim();
        $('ccNoticeView').textContent = t || 'Chưa có lời nhắn.';
        $('ccNoticeView').classList.toggle('is-empty', !t);
      }
      $('ccNoticeEdit').addEventListener('click', function () { $('ccMNotice').classList.remove('hidden'); $('ccNotice').focus(); });

      $('ccLink').value = FORM_URL; $('ccOpen').href = FORM_URL;
      $('ccCopy').addEventListener('click', function () {
        navigator.clipboard.writeText(FORM_URL).then(function () { toast('Đã sao chép link.', 'success'); }, function () { $('ccLink').select(); });
      });

      /* ---------- File ---------- */
      function drawFiles() {
        const files = CACHE.files || [];
        $('ccSetupInfo').textContent = '· ' + files.length + ' file';
        $('ccFiles').innerHTML = files.map(function (f) {
          const chips = (f.sheets || []).map(function (s) {
            return s.ok ? '<button type="button" class="cc-chip mode' + (s.mode === 'cc' ? ' cc' : '') + '" data-mode="' + esc(f.id) + '" data-sheet="' + esc(s.name) + '" title="Bấm để cài đặt chế độ của thẻ này">' +
                (s.mode === 'cc' ? '🎓 ' : '') + esc(s.name) + ' · ' + s.count + ' <i>⚙️</i></button>'
              : '<span class="cc-chip bad" title="' + esc(s.reason || '') + '">⛔ ' + esc(s.name) + ' (bỏ qua)</span>';
          }).join('') || '<span class="cc-note">Chưa quét — bấm ↻ Quét lại</span>';
          return '<div class="cc-file"><div class="top"><div style="min-width:0"><b title="' + (f.added ? 'Thêm lúc ' + esc(f.added) + (f.by ? ' · @' + esc(f.by) : '') : '') + '">📄 ' + esc(f.name) + '</b></div>' +
            '<div class="cc-row" style="gap:4px">' +
              '<button class="btn btn-ghost btn-sm" type="button" data-guide="' + esc(f.id) + '">✏️ Hạng Mục</button>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-scan="' + esc(f.id) + '" title="Quét lại các thẻ">↻</button>' +
              '<a class="btn btn-ghost btn-sm" href="https://docs.google.com/spreadsheets/d/' + esc(f.id) + '/edit" target="_blank" rel="noopener" title="Mở Google Sheet">🔗</a>' +
              '<button class="btn btn-danger btn-sm" type="button" data-del="' + esc(f.id) + '" title="Bỏ file khỏi danh sách">✖</button>' +
            '</div></div><div class="cc-chips">' + chips + '</div></div>';
        }).join('') || '<div class="cc-note">Chưa có file nào. Bấm ＋ Thêm file.</div>';
      }
      async function loadCfg() {
        try {
          const r = await WCB.call('certCfg', {});
          if (r.version !== '3.4') toast('Apps Script chưa cập nhật CertForm.gs bản mới (3.4).', 'error');
          CACHE.files = r.files || []; $('ccNotice').value = r.notice || ''; drawNotice();
          drawFiles(); loadList(); loadPack();
        } catch (e) { $('ccFiles').innerHTML = '<div class="cc-no">' + esc(e.message) + '</div>'; }
      }
      $('ccAdd').addEventListener('click', async function () {
        const url = $('ccUrl').value.trim();
        if (!url) { toast('Vui lòng dán link Google Sheet.', 'error'); return; }
        const b = this; busy(b, true, 'Đang xét từng thẻ...');
        try {
          const r = await WCB.call('certAddFile', { url: url });
          CACHE.files = r.files; $('ccUrl').value = ''; $('ccAddRow').classList.add('hidden'); drawFiles();
          const ok = r.scan.filter(function (s) { return s.ok; }), bad = r.scan.filter(function (s) { return !s.ok; });
          toast(r.message + ' Nhận ' + ok.length + ' thẻ danh sách' + (bad.length ? ', bỏ qua ' + bad.length + ' thẻ' : '') + (r.guideCreated ? '. Đã tạo thẻ Hạng Mục — bấm ✏️ để điền.' : '.'), 'success');
          loadList();
        } catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });
      // ⚙️ Cài đặt chế độ từng thẻ
      let MODE_AT = null;
      $('ccMSave').addEventListener('click', async function () {
        if (!MODE_AT) return;
        const r0 = document.querySelector('input[name="ccMode"]:checked');
        const b = this; busy(b, true, 'Đang lưu...');
        try {
          const r = await WCB.call('certSetSheetMode', { id: MODE_AT.id, sheet: MODE_AT.sheet, mode: r0 ? r0.value : '' });
          CACHE.files = r.files; drawFiles(); closeModal(); toast(r.message, 'success'); loadList();
        } catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      $('ccFiles').addEventListener('click', async function (e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.mode) {
          const f = (CACHE.files || []).find(function (x) { return x.id === b.dataset.mode; });
          const sh = f && (f.sheets || []).find(function (x) { return x.name === b.dataset.sheet; });
          MODE_AT = { id: b.dataset.mode, sheet: b.dataset.sheet };
          $('ccMTitle').textContent = '⚙️ Cài đặt thẻ "' + b.dataset.sheet + '"' + (f ? ' · ' + f.name : '');
          document.querySelectorAll('input[name="ccMode"]').forEach(function (r) { r.checked = r.value === ((sh && sh.mode) || ''); });
          $('ccMMode').classList.remove('hidden');
          return;
        }
        if (b.dataset.guide) { openGuide(b.dataset.guide); return; }
        if (b.dataset.scan) {
          busy(b, true);
          try { const r = await WCB.call('certRescan', { id: b.dataset.scan }); CACHE.files = r.files; drawFiles(); toast(r.message, 'success'); loadList(); }
          catch (er) { toast(er.message, 'error'); busy(b, false); }
          return;
        }
        if (b.dataset.del) {
          const f = (CACHE.files || []).find(function (x) { return x.id === b.dataset.del; });
          if (!await HOI.hoi('Bỏ file "' + (f ? f.name : '') + '" khỏi danh sách?\nHọc viên trong file này sẽ không tra cứu / điền được nữa. File Google Sheet vẫn còn nguyên.')) return;
          busy(b, true);
          try { const r = await WCB.call('certRemoveFile', { id: b.dataset.del }); CACHE.files = r.files; drawFiles(); toast(r.message, 'success'); loadList(); }
          catch (er) { toast(er.message, 'error'); busy(b, false); }
        }
      });

      /* ---------- Hạng Mục ---------- */
      async function openGuide(id) {
        const f = (CACHE.files || []).find(function (x) { return x.id === id; });
        GID = id;
        $('ccGTitle').textContent = '✏️ Hạng Mục · ' + (f ? f.name : '');
        $('ccGA').value = 'Đang tải...'; $('ccGB').value = '';
        $('ccMGuide').classList.remove('hidden');
        try { const g = await WCB.call('certGuide', { id: id }); $('ccGA').value = (g.a || []).join('\n'); $('ccGB').value = (g.b || []).join('\n'); }
        catch (e) { toast(e.message, 'error'); closeModal(); }
      }
      $('ccGSave').addEventListener('click', async function () {
        const lines = function (id) { return $(id).value.split('\n').map(function (x) { return x.trim(); }).filter(String); };
        const b = this; busy(b, true, 'Đang lưu...');
        try { const r = await WCB.call('certSaveGuide', { id: GID, a: lines('ccGA'), b: lines('ccGB') }); toast(r.message, 'success'); closeModal(); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });

      /* ---------- Lời nhắn ---------- */
      $('ccSaveNotice').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu...');
        try { const r = await WCB.call('certCfg', { save: true, notice: $('ccNotice').value }); $('ccNotice').value = r.notice || ''; drawNotice(); closeModal(); toast(r.message, 'success'); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });

      /* ---------- Danh sách học viên ---------- */
      // Danh sách học viên đã điền: chỉ tải khi bấm ô "Đã điền form" (cho nhanh)
      let LIST_ON = false;
      async function loadList() {
        if (!LIST_ON) return;
        if (!(CACHE.files || []).length) { CACHE.list = []; draw(); return; }
        $('ccBody').innerHTML = '<tr><td colspan="8" class="cc-note">Đang tải...</td></tr>';
        try { const r = await WCB.call('certList', {}); CACHE.list = r.list || []; draw(); drawPack(); }
        catch (e) { $('ccBody').innerHTML = '<tr><td colspan="8" class="cc-no">' + esc(e.message) + '</td></tr>'; }
      }
      function digits(t) { return String(t || '').replace(/\D/g, '').replace(/^0+/, ''); }
      function draw() {
        const all = CACHE.list || [];
        // Danh sách để lọc: file · thẻ
        const wh = {};
        all.forEach(function (x) { wh[x.file + '|' + x.sheet] = x.fileName + ' · ' + x.sheet; });
        const cur = $('ccWhere').value || 'all';
        $('ccWhere').innerHTML = '<option value="all">Tất cả danh sách</option>' + Object.keys(wh).map(function (k) { return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + esc(wh[k]) + '</option>'; }).join('');
        // CCCD có ở nhiều danh sách
        const cnt = {};
        all.forEach(function (x) { const k = digits(x.cccd); cnt[k] = (cnt[k] || 0) + 1; });
        const list = all.filter(function (x) { return cur === 'all' || (x.file + '|' + x.sheet) === cur; });
        const nf = list.filter(function (x) { return x.filled; }).length;
        const st = [['all', 'Tất cả', list.length], ['yes', '✅ Đã điền', nf], ['no', '⏳ Chưa điền', list.length - nf]];
        $('ccStats').innerHTML = st.map(function (s) { return '<div class="cc-stat' + (FILTER === s[0] ? ' on' : '') + '" data-f="' + s[0] + '">' + s[2] + '<small>' + s[1] + '</small></div>'; }).join('');
        const q = $('ccSearch').value.trim().toLowerCase();
        const rows = list.filter(function (x) {
          if (FILTER === 'yes' && !x.filled) return false;
          if (FILTER === 'no' && x.filled) return false;
          return !q || [x.name, x.cccd, x.phone, x.zalo].join(' ').toLowerCase().indexOf(q) >= 0;
        });
        const subs = function (a, b, c, d) { return [['Word', a], ['Excel', b], ['PPT', c], ['Associate', d]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join('<br>'); };
        $('ccBody').innerHTML = rows.map(function (x, i) {
          const dup = cnt[digits(x.cccd)] > 1;
          return '<tr><td>' + (i + 1) + '</td>' +
            '<td><b>' + esc(x.name) + '</b><div class="cc-note">' + esc(x.cccd) + '</div>' + (x.packed ? '<span class="cc-packed">📦 Đã xuất đóng gói</span> ' : '') + (dup ? '<span class="cc-dup" title="CCCD này có ở ' + cnt[digits(x.cccd)] + ' danh sách — học viên chọn danh sách khi điền">⚠ Có ở ' + cnt[digits(x.cccd)] + ' danh sách</span>' : '') + '</td>' +
            '<td>' + esc(x.sheet) + '<div class="cc-note">' + esc(x.fileName) + '</div><div class="cc-note">' + esc(x.month) + '</div></td>' +
            '<td>' + esc(x.count) + ' CC' + (x.ver ? ' · ' + esc(x.ver) : '') + (x.mode === 'cc' ? ' <span class="cc-note" title="Thẻ ở chế độ Có sẵn chứng chỉ">🎓</span>' : '') + '<div class="cc-note">' + subs(esc(x.w), esc(x.e), esc(x.p), x.mode === 'cc' ? esc(x.sp) : '') + '</div></td>' +
            '<td>' + (x.filled ? '<span class="cc-ok">✅ Đã điền</span><div class="cc-note">' + esc(x.at) + (Number(x.times) > 1 ? ' · lần ' + esc(x.times) : '') + '</div>' +
              '<div class="cc-note">' + esc(x.got) + (x.gotSub ? ': ' + esc(x.gotSub) : '') + '</div>' : '<span class="cc-no">⏳ Chưa điền</span>') + '</td>' +
            '<td>' + (x.phone ? '📞 ' + esc(x.phone) + '<div class="cc-note">Zalo ' + esc(x.zalo) + '</div>' : '') + '</td>' +
            '<td>' + (x.filled ? esc([x.area, x.fver].filter(Boolean).join(' · ')) + '<div class="cc-note">' + (x.mode === 'cc' ? 'Theo danh sách' : subs(esc(x.fw), esc(x.fe), esc(x.fp))) + '</div>' : '') + '</td>' +
            '<td class="w">' + esc(x.addr) + (x.maps ? '<div class="cc-note">' + (/^https?:\/\//.test(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Google Maps</a>' : '📍 ' + esc(x.maps)) + '</div>' : '') +
              (x.note ? '<div class="cc-note">📝 ' + esc(x.note) + '</div>' : '') + '</td></tr>';
        }).join('') || '<tr><td colspan="8" class="cc-note">Không có học viên phù hợp.</td></tr>';
      }

      /* ================= 📦 ĐÓNG GÓI ================= */
      const ST = { wait: 'Chờ đóng gói', hold: 'Bảo lưu', ship: 'Vận chuyển', sent: 'Đã gửi' };
      const TABS = [['wait', '📦 Chờ đóng gói'], ['ship', '🚚 Vận chuyển'], ['sent', '✅ Đã gửi'], ['hold', '⏸ Bảo lưu'], ['rv', '🔍 Xem lại']];
      const COLORS = [['', '—'], ['xanh', '🟩 Xanh'], ['do', '🟥 Đỏ'], ['tim', '🟪 Tím'], ['vang', '🟨 Vàng']];
      const AREA_ORDER = ['Đà Nẵng', 'Hà Nội', 'Hồ Chí Minh'];   // ✏️ thứ tự khu vực
      let PK_TAB = 'wait';
      const SEL = {};
      try { PK_TAB = localStorage.getItem('thk_pk_tab') || 'wait'; } catch (e) { /* bỏ qua */ }
      if (PK_TAB === 'filled') PK_TAB = 'wait';   // danh sách đã điền: chỉ mở khi bấm (cho nhanh)

      async function loadPack() {
        try {
          const r = await WCB.call('certPackList', {});
          // Viết tắt tên môn: Word → W, Excel → E, PowerPoint → PPT (cho gọn)
          const ab = function (t) { return String(t || '').replace(/PowerPoint/g, 'PPT').replace(/\bWord\b/g, 'W').replace(/\bExcel\b/g, 'E'); };
          CACHE.pack = (r.rows || []).map(function (x) { x.subs = ab(x.subs); x.dates = ab(x.dates); x.gotSub = ab(x.gotSub); return x; });
          CACHE.rv = (r.review || []).map(function (v) { v.subs = ab(v.subs); v.dates = ab(v.dates); return v; });
          if (r.url) { $('pkOpen').href = r.url; $('pkOpen').classList.remove('hidden'); }
          drawPack();
        } catch (e) { $('pkBody').innerHTML = '<tr><td class="cc-no">' + esc(e.message) + '</td></tr>'; }
      }
      function stOf(x) { return Object.keys(ST).find(function (k) { return ST[k] === x.st; }) || 'wait'; }
      // Ô sửa tay: bấm vào để sửa, rời ô là tự lưu
      function ed(x, f, cls) { return '<div class="pk-ed ' + (cls || '') + '" contenteditable="true" spellcheck="false" data-ed="' + f + '">' + esc(x[f]) + '</div>'; }
      function colorSel(x) { return '<select class="pk-color" data-color title="Màu dòng">' + COLORS.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === (x.color || '') ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>'; }
      function mapsLink(m) { return m ? '<div class="cc-note">' + (/^https?:\/\//.test(m) ? '<a href="' + esc(m) + '" target="_blank" rel="noopener">📍 Google Maps</a>' : '📍 ' + esc(m)) + '</div>' : ''; }
      function cols(ws) { const t = ws.reduce(function (a, b) { return a + b; }, 0); $('pkCols').innerHTML = ws.map(function (w) { return '<col style="width:' + (w * 100 / t).toFixed(2) + '%">'; }).join(''); }
      function areaOf(x) { return AREA_ORDER.indexOf(x.area) >= 0 ? x.area : (x.area || 'Chưa rõ khu vực'); }

      function drawPack() {
        const all = CACHE.pack || [], rv = CACHE.rv || [];
        const cnt = { wait: 0, hold: 0, ship: 0, sent: 0, rv: rv.filter(function (v) { return v.state === 'Chưa xử lý'; }).length };
        all.forEach(function (x) { cnt[stOf(x)]++; });
        const nDone = all.filter(function (x) { return stOf(x) === 'wait' && x.done === '1'; }).length;
        // Thanh quy trình: Đã điền form → Chờ đóng gói → Vận chuyển → Đã gửi · Bảo lưu · Xem lại
        const L = CACHE.list;
        const nFilled = L ? L.filter(function (x) { return x.filled; }).length : null;
        const nNotPacked = L ? L.filter(function (x) { return x.filled && !x.packed; }).length : 0;
        const lastSent = all.filter(function (x) { return stOf(x) === 'sent' && x.sentAt; }).map(function (x) { return String(x.sentAt); })[0];
        const card = function (k, num, label, sub, cls) {
          return '<button class="cf-st' + (cls ? ' ' + cls : '') + (PK_TAB === k ? ' on' : '') + '" type="button" data-pt="' + k + '"><b>' + num + '</b><div class="l">' + label + '</div><div class="s">' + sub + '</div></button>';
        };
        $('pkTabs').innerHTML =
          card('filled', nFilled == null ? '—' : nFilled, '📝 Đã điền form', nFilled == null ? 'bấm để xem danh sách' : (nNotPacked ? nNotPacked + ' chưa xuất đóng gói' : 'đã xuất hết')) + '<span class="cf-arr">➜</span>' +
          card('wait', cnt.wait, '📦 Chờ đóng gói', nDone ? nDone + ' đã đóng xong' : 'tích ✔ khi đóng xong') + '<span class="cf-arr">➜</span>' +
          card('ship', cnt.ship, '🚚 Vận chuyển', 'chờ chốt đã gửi') + '<span class="cf-arr">➜</span>' +
          card('sent', cnt.sent, '✅ Đã gửi', lastSent ? 'gần nhất ' + esc(lastSent.split(' ')[0]) : 'chưa gửi gói nào') + '<span class="cf-gap"></span>' +
          card('hold', cnt.hold, '⏸ Bảo lưu', 'tạm chưa đóng', 'side') +
          card('rv', cnt.rv, '🔍 Xem lại', cnt.rv ? 'cần xử lý' : 'không có', 'side' + (cnt.rv ? ' alert' : ''));
        // Đã điền form: hiện danh sách học viên thay cho bảng gói
        const isList = PK_TAB === 'filled';
        $('ccListBox').classList.toggle('hidden', !isList);
        $('pkBox').classList.toggle('hidden', isList);
        if (isList) { if (!LIST_ON) { LIST_ON = true; if (CACHE.list) draw(); loadList(); } return; }
        $('pkShipBar').classList.toggle('hidden', PK_TAB !== 'ship');
        $('pkWaitBar').classList.toggle('hidden', PK_TAB !== 'wait');
        $('pkDoneBox').classList.toggle('hidden', PK_TAB !== 'wait');
        $('pkApprove').textContent = '✅ Duyệt sang Vận chuyển (' + nDone + ')';
        // Bộ lọc khu vực (lấy từ dữ liệu)
        const areas = {};
        all.forEach(function (x) { areas[areaOf(x)] = 1; });
        const curA = $('pkArea').value;
        $('pkArea').innerHTML = '<option value="">Khu vực: Tất cả</option>' + Object.keys(areas).sort(function (a, b) {
          const ia = AREA_ORDER.indexOf(a), ib = AREA_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
        }).map(function (a) { return '<option value="' + esc(a) + '"' + (a === curA ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('');
        const fA = $('pkArea').value, fC = $('pkColor').value, fD = PK_TAB === 'wait' && $('pkDoneOnly').checked;
        const q = $('pkSearch').value.trim().toLowerCase();
        const hit = function (x) {
          if (q && [x.who, x.vName, x.phone, x.zalo, x.cccd].join(' ').toLowerCase().indexOf(q) < 0) return false;
          if (fA && areaOf(x) !== fA) return false;
          if (fC && (fC === 'none' ? !!x.color : x.color !== fC)) return false;
          if (fD && x.done !== '1') return false;
          return true;
        };
        if (PK_TAB === 'rv') { cols([3, 18, 12, 14, 8, 8, 10, 14, 7, 12]); return drawReview(rv.filter(function (v) { return !q || [v.who, v.phone].join(' ').toLowerCase().indexOf(q) >= 0; })); }
        const rows = all.filter(function (x) { return stOf(x) === PK_TAB && hit(x); });
        // Thứ tự lấy đúng như Google Sheet (Apps Script sắp xếp chung), # = cột STT trong Sheet
        if (PK_TAB === 'ship' || PK_TAB === 'sent') return drawShip(rows);
        // Chờ đóng gói / Bảo lưu
        $('pkHead').innerHTML = '<tr><th>#</th>' + (PK_TAB === 'wait' ? '<th title="Đã đóng gói">✔</th>' : '') + '<th>Họ tên - CCCD</th><th>Môn đăng ký</th><th>SĐT người nhận</th><th>SĐT Zalo</th>' +
          '<th>Ngày đậu đã điền</th><th>Môn đã nhận</th><th>Số CC</th><th>Địa chỉ</th><th>Khu vực thi</th><th>Ghi chú</th><th>Màu</th><th></th></tr>';
        const nc = PK_TAB === 'wait' ? 14 : 13;
        // Độ rộng cột (%): rộng cho cột nhiều chữ
        cols((PK_TAB === 'wait' ? [2.5, 3] : [2.5]).concat([11.5, 9.5, 8.5, 8.5, 10, 5, 3.5, 15.5, 6, 8, 5.5, PK_TAB === 'wait' ? 6 : 9]));
        let html = '', area = null, n = 0;
        rows.forEach(function (x) {
          if (areaOf(x) !== area) {
            area = areaOf(x);
            html += '<tr class="grp"><td colspan="' + nc + '">📍 ' + esc(area) + ' · ' + rows.filter(function (y) { return areaOf(y) === area; }).length + ' gói</td></tr>';
          }
          const dn = PK_TAB === 'wait' && x.done === '1';
          html += '<tr class="' + (dn ? 'is-done' : (x.color ? 'c-' + x.color : '')) + '" data-k="' + esc(x.key) + '"><td>' + esc(x.stt || ++n) + '</td>' +
            (PK_TAB === 'wait' ? '<td class="c"><input type="checkbox" data-done' + (dn ? ' checked' : '') + ' title="Đã đóng gói xong"></td>' : '') +
            '<td>' + ed(x, 'who') + '<div class="cc-note">' + esc(x.list) + '</div>' + (dn ? '<span class="pk-donetag">✔ ĐÃ ĐÓNG GÓI</span>' : '') + '</td>' +
            '<td>' + ed(x, 'subs', 'nw') + '</td><td>' + ed(x, 'phone', 'nw') + '</td><td>' + ed(x, 'zalo', 'nw') + '</td>' +
            '<td>' + ed(x, 'dates', 'nw') + '</td><td>' + ed(x, 'gotSub') + '</td><td>' + ed(x, 'qty', 's') + '</td>' +
            '<td>' + ed(x, 'addr') + '<div class="cc-note" style="margin-top:4px">Google Maps:</div>' + ed(x, 'maps', 'xs') + mapsLink(x.maps) + '</td>' +
            '<td>' + ed(x, 'area') + '</td><td>' + ed(x, 'myNote') + '</td><td>' + colorSel(x) + '</td>' +
            '<td>' + (PK_TAB === 'wait' ? '<button class="btn btn-ghost btn-sm" type="button" data-to="hold" title="Bảo lưu: chưa đóng chứng chỉ học viên này">⏸ Bảo lưu</button>'
              : '<button class="btn btn-primary btn-sm" type="button" data-to="wait" title="Thêm vào danh sách đóng gói">➕ Đóng gói</button>') + '</td></tr>';
        });
        $('pkBody').innerHTML = html || '<tr><td colspan="' + nc + '" class="cc-note">' + (PK_TAB === 'wait' ? 'Chưa có gói nào. <button class="btn btn-primary btn-sm" type="button" data-export>📤 Xuất đóng gói</button> để lấy học viên đã điền.' : 'Không có học viên bảo lưu.') + '</td></tr>';
      }
      // Vận chuyển / Đã gửi: 6 cột như danh sách Viettel Post
      function drawShip(rows) {
        const ship = PK_TAB === 'ship';
        Object.keys(SEL).forEach(function (k) { if (!rows.some(function (x) { return x.key === k; })) delete SEL[k]; });
        cols((ship ? [3] : []).concat([3, 17, 9, 25, 11, 6, 7, 11, 7, 8, ship ? 4 : 8]));
        $('pkHead').innerHTML = '<tr>' + (ship ? '<th></th>' : '') + '<th>#</th><th>Tên người nhận</th><th>Số điện thoại</th><th>Địa chỉ</th><th>Nội dung</th><th>Số lượng</th><th>Khối lượng</th><th>Ghi chú</th><th>Màu</th><th>' + (ship ? 'Đóng gói lúc' : 'Gửi lúc') + '</th><th></th></tr>';
        $('pkBody').innerHTML = rows.map(function (x, i) {
          return '<tr class="' + (x.color ? 'c-' + x.color : '') + '" data-k="' + esc(x.key) + '">' +
            (ship ? '<td class="c"><input type="checkbox" data-sel' + (SEL[x.key] ? ' checked' : '') + '></td>' : '') + '<td>' + esc(x.stt || i + 1) + '</td>' +
            '<td>' + ed(x, 'vName') + '</td><td>' + ed(x, 'vPhone', 'nw') + '</td><td>' + ed(x, 'vAddr') + '</td><td>' + ed(x, 'vItem') + '</td>' +
            '<td>' + ed(x, 'vQty', 's') + '</td><td>' + ed(x, 'vWeight', 's') + '</td><td>' + ed(x, 'myNote') + '</td><td>' + colorSel(x) + '</td>' +
            '<td class="cc-note">' + esc(ship ? x.packAt : x.sentAt) + '</td>' +
            '<td>' + (ship ? '<button class="btn btn-ghost btn-sm" type="button" data-to="wait" title="Bỏ dấu đã đóng gói, trả về Chờ đóng gói">↩</button>'
              : '<button class="btn btn-ghost btn-sm" type="button" data-to="ship" title="Hoàn tác: trả về Vận chuyển">↩ Hoàn tác</button>') + '</td></tr>';
        }).join('') || '<tr><td colspan="12" class="cc-note">' + (ship ? 'Chưa có gói nào. Ở 📦 Chờ đóng gói, tích ✔ Đã đóng rồi bấm ✅ Duyệt để chuyển sang đây.' : 'Chưa gửi gói nào.') + '</td></tr>';
        $('pkSend').textContent = '✅ Chốt đã gửi (' + Object.keys(SEL).length + ')';
      }
      function drawReview(rows) {
        $('pkHead').innerHTML = '<tr><th>#</th><th>Lý do</th><th>Danh sách</th><th>Họ tên - CCCD</th><th>Môn đăng ký</th><th>SĐT</th><th>Ngày đậu đã điền</th><th>Địa chỉ</th><th>Điền lúc</th><th>Xử lý</th></tr>';
        $('pkBody').innerHTML = rows.map(function (v, i) {
          const todo = v.state === 'Chưa xử lý';
          return '<tr class="' + (todo ? '' : 'done-rv') + '" data-rk="' + esc(v.rk) + '"><td>' + (i + 1) + '</td><td><b>' + esc(v.reason) + '</b><div class="cc-note">Phát hiện ' + esc(v.at) + '</div></td>' +
            '<td>' + esc(v.list) + '</td><td>' + esc(v.who) + '</td><td>' + esc(v.subs) + '</td><td>' + esc(v.phone) + '</td><td>' + esc(v.dates) + '</td><td class="w">' + esc(v.addr) + '</td><td>' + esc(v.fillAt) + '</td>' +
            '<td>' + (todo ? '<div class="cc-row"><button class="btn btn-primary btn-sm" type="button" data-rv="add">➕ Thêm vào danh sách đóng gói</button>' +
              (/điền lại/i.test(v.reason) && !/Đã gửi/.test(v.reason) ? '<button class="btn btn-ghost btn-sm" type="button" data-rv="update">🔄 Cập nhật gói cũ</button>' : '') +
              '<button class="btn btn-ghost btn-sm" type="button" data-rv="skip">✖ Bỏ qua</button></div>' : '<span class="cc-note">' + esc(v.state) + '</span>') + '</td></tr>';
        }).join('') || '<tr><td colspan="10" class="cc-note">Không có trường hợp nào cần xem lại.</td></tr>';
      }

      // Sửa tay: lưu khi rời ô
      $('pkBody').addEventListener('focusin', function (e) { const d = e.target.closest('[data-ed]'); if (d) d.dataset.old = d.innerText; });
      $('pkBody').addEventListener('focusout', async function (e) {
        const d = e.target.closest('[data-ed]'); if (!d) return;
        const v = d.innerText.replace(/ /g, ' ').trim();
        if (v === (d.dataset.old || '').trim()) return;
        const tr = d.closest('tr[data-k]'); const x = (CACHE.pack || []).find(function (y) { return y.key === tr.dataset.k; });
        const f = d.dataset.ed, fields = {}; fields[f] = v;
        d.classList.add('saving');
        try {
          const r = await WCB.call('certPackSet', { key: tr.dataset.k, fields: fields });
          if (x) x[f] = v; d.classList.remove('saving'); d.classList.add('saved'); setTimeout(function () { d.classList.remove('saved'); }, 900);
          if (r.resort) loadPack();   // đổi khu vực / ngày -> thứ tự thay đổi (web và Sheet cùng đổi)
        }
        catch (er) { d.classList.remove('saving'); d.innerText = d.dataset.old || ''; toast(er.message, 'error'); }
      });
      $('pkBody').addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target.dataset && e.target.dataset.ed) { e.target.innerText = e.target.dataset.old || ''; e.target.blur(); } });
      async function setStatus(keys, to, btn) {
        if (btn) busy(btn, true);
        try { const r = await WCB.call('certPackStatus', { keys: keys, to: to }); toast(r.message, 'success'); await loadPack(); loadList(); }
        catch (e) { toast(e.message, 'error'); if (btn) busy(btn, false); }
      }
      $('pkBody').addEventListener('change', async function (e) {
        const tr = e.target.closest('tr[data-k]'); if (!tr) return;
        if (e.target.matches('[data-color]')) {
          const x = (CACHE.pack || []).find(function (y) { return y.key === tr.dataset.k; });
          const c = e.target.value;
          if (!tr.classList.contains('is-done')) tr.className = c ? 'c-' + c : '';
          try { await WCB.call('certPackSet', { key: tr.dataset.k, fields: { color: c } }); if (x) x.color = c; }
          catch (er) { toast(er.message, 'error'); }
        } else if (e.target.matches('[data-done]')) {
          // Tích "Đã đóng": chỉ đổi màu dòng, chưa chuyển sang Vận chuyển
          const x = (CACHE.pack || []).find(function (y) { return y.key === tr.dataset.k; });
          const v = e.target.checked ? '1' : '';
          if (x) x.done = v; drawPack();
          try { await WCB.call('certPackSet', { key: tr.dataset.k, fields: { done: v } }); }
          catch (er) { if (x) x.done = v ? '' : '1'; drawPack(); toast(er.message, 'error'); }
        } else if (e.target.matches('[data-sel]')) {
          if (e.target.checked) SEL[tr.dataset.k] = 1; else delete SEL[tr.dataset.k];
          $('pkSend').textContent = '✅ Chốt đã gửi (' + Object.keys(SEL).length + ')';
        }
      });
      $('pkExport2').addEventListener('click', function () { $('pkExport').click(); });
      $('pkBody').addEventListener('click', async function (e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-export')) { $('pkExport').click(); return; }
        const tr = b.closest('tr');
        if (b.dataset.to) {
          const x = (CACHE.pack || []).find(function (y) { return y.key === tr.dataset.k; });
          const msg = { hold: 'Bảo lưu "' + (x ? x.who : '') + '"? Gói này sẽ rời danh sách đóng gói.', wait: '', ship: 'Hoàn tác: đưa gói này về 🚚 Vận chuyển?' }[b.dataset.to];
          if (msg && !await HOI.hoi(msg)) return;
          setStatus([tr.dataset.k], b.dataset.to, b);
        } else if (b.dataset.rv) {
          if (b.dataset.rv === 'add' && !await HOI.hoi('Thêm trường hợp này thành 1 gói mới trong 📦 Chờ đóng gói?')) return;
          busy(b, true);
          try { const r = await WCB.call('certReviewAct', { rk: tr.dataset.rk, act: b.dataset.rv }); toast(r.message, 'success'); await loadPack(); }
          catch (er) { toast(er.message, 'error'); busy(b, false); }
        }
      });
      $('pkTabs').addEventListener('click', function (e) {
        const t = e.target.closest('[data-pt]'); if (!t) return;
        PK_TAB = t.dataset.pt; try { localStorage.setItem('thk_pk_tab', PK_TAB); } catch (er) { /* bỏ qua */ }
        drawPack();
      });
      $('pkSearch').addEventListener('input', drawPack);
      ['pkArea', 'pkColor', 'pkDoneOnly'].forEach(function (id) { $(id).addEventListener('change', drawPack); });
      $('pkReload').addEventListener('click', async function () { const b = this; busy(b, true); await loadPack(); if (LIST_ON) await loadList(); busy(b, false); toast('Đã tải lại.', 'info'); });
      $('pkExport').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang xuất...');
        try {
          const r = await WCB.call('certPackExport', {});
          toast(r.message, r.added || r.review ? 'success' : 'info');
          PK_TAB = r.added ? 'wait' : (r.review ? 'rv' : (PK_TAB === 'filled' ? 'wait' : PK_TAB));
          await loadPack(); loadList();
        } catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });
      $('pkApprove').addEventListener('click', async function () {
        const keys = (CACHE.pack || []).filter(function (x) { return stOf(x) === 'wait' && x.done === '1'; }).map(function (x) { return x.key; });
        if (!keys.length) { toast('Chưa tích ✔ Đã đóng dòng nào.', 'error'); return; }
        if (!await HOI.hoi('Duyệt ' + keys.length + ' gói đã đóng, chuyển sang 🚚 Vận chuyển?')) return;
        setStatus(keys, 'ship', this);
      });
      // 🚚 Vận chuyển: chọn, sao chép, chốt đã gửi
      function shipRows() {
        const q = $('pkSearch').value.trim().toLowerCase(), fA = $('pkArea').value, fC = $('pkColor').value;
        return (CACHE.pack || []).filter(function (x) {
          return stOf(x) === 'ship' && (!q || [x.who, x.vName, x.phone].join(' ').toLowerCase().indexOf(q) >= 0) &&
            (!fA || areaOf(x) === fA) && (!fC || (fC === 'none' ? !x.color : x.color === fC));
        });
      }
      $('pkPickAll').addEventListener('click', function () { shipRows().forEach(function (x) { SEL[x.key] = 1; }); drawPack(); });
      $('pkPickNone').addEventListener('click', function () { Object.keys(SEL).forEach(function (k) { delete SEL[k]; }); drawPack(); });
      $('pkCopy').addEventListener('click', function () {
        const rows = shipRows().filter(function (x) { return !Object.keys(SEL).length || SEL[x.key]; });
        const tsv = rows.map(function (x) { return [x.vName, x.vPhone, x.vAddr, x.vItem, x.vQty, x.vWeight].map(function (c) { return String(c || '').replace(/[\t\n]+/g, ' '); }).join('\t'); }).join('\n');
        navigator.clipboard.writeText(tsv).then(function () { toast('Đã sao chép ' + rows.length + ' dòng' + (Object.keys(SEL).length ? ' đã chọn' : '') + '. Dán vào Excel / file Viettel Post.', 'success'); }, function () { toast('Không sao chép được.', 'error'); });
      });
      $('pkSend').addEventListener('click', async function () {
        const keys = Object.keys(SEL);
        if (!keys.length) { toast('Tích chọn các gói đã gửi hàng trước.', 'error'); return; }
        if (!await HOI.hoi('Chốt ' + keys.length + ' gói là ĐÃ GỬI? Các gói này chuyển sang ✅ Đã gửi.')) return;
        keys.forEach(function (k) { delete SEL[k]; });
        setStatus(keys, 'sent', this);
      });

      $('ccStats').addEventListener('click', function (e) { const s = e.target.closest('[data-f]'); if (s) { FILTER = s.dataset.f; draw(); } });
      $('ccWhere').addEventListener('change', draw);
      $('ccSearch').addEventListener('input', draw);
      $('ccReload').addEventListener('click', loadList);

      if (CACHE.files) drawFiles();
      if (CACHE.pack || true) drawPack();
      loadCfg();
    }
  });
})();