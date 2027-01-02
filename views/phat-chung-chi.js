/*********************************************************
 *  thk | MỤC: 🎓 PHÁT CHỨNG CHỈ  (bản 5.1 — gọn: 4 thẻ, mỗi thẻ 1 việc)
 *  - 📦 Chờ đóng gói: tự lấy bạn mới điền form. Soạn xong thì tích ✔, bấm "Chuyển sang Vận chuyển".
 *       Bạn điền lại / trùng hiện ngay phía trên để xử lý. Gói tạm để lại xem bằng nút lọc "Bảo lưu".
 *  - 🚚 Vận chuyển: sao chép bảng cho Viettel Post, gửi hàng xong bấm "Đánh dấu đã gửi".
 *  - ✅ Đã gửi: xếp theo ngày gửi.
 *  - 👥 Học viên: tra mọi học viên trong các danh sách, đang ở bước nào.
 *  - Số chứng chỉ = số môn (đủ Word, Excel, PowerPoint thì thêm 1 Associate) trừ số đã nhận. Sửa "Đã nhận" thì tự tính lại.
 *  - ⚙️ Cài đặt: link form, lời nhắn, file dữ liệu, kiểu form từng sheet, Hạng Mục (gộp 1 cửa sổ).
 *  Dữ liệu vẫn lưu ở Google Sheet "thk - Đóng gói chứng chỉ" như cũ. Máy chủ: CertForm.gs 3.8.
 *********************************************************/
(function () {
  /* ✏️ Có thể sửa: link trang điền thông tin gửi cho học viên */
  const FORM_URL = 'https://dky-guichungchi-mos-anhthetime.pages.dev';
  /* ✏️ Có thể sửa: mở mục này sau bao nhiêu phút thì tự lấy bạn mới điền form 1 lần nữa */
  const AUTO_MIN = 5;
  const NEED_VER = '3.8';      // bản CertForm.gs cần có
  const OK_VERS = ['3.7', '3.8'];   // bản vẫn chạy được (3.7: gói mới chưa tự trừ số đã nhận)
  const CACHE = {};

  WCB_VIEW({
    id: 'cert',
    title: 'Phát chứng chỉ',
    sub: 'Soạn, gửi và tra cứu chứng chỉ MOS của học viên',
    // Nút trên thanh tiêu đề
    actions: '<button class="btn btn-ghost btn-sm" id="pcCopyLink" type="button" title="Sao chép link form để gửi học viên">🔗 Sao chép link form</button>' +
             '<a class="btn btn-ghost btn-sm hidden" id="pcSheet" target="_blank" rel="noopener" title="Mở file Đóng gói chứng chỉ">📄 Google Sheet</a>' +
             '<button class="btn btn-ghost btn-sm" id="pcSetup" type="button" title="Link form, lời nhắn, file dữ liệu, kiểu form">⚙️ Cài đặt</button>' +
             '<button class="btn btn-primary btn-sm" id="pcSync" type="button" title="Lấy bạn mới điền form và tải lại dữ liệu">↻ Cập nhật</button>',

    css: `
/* ===== 4 thẻ ===== */
.pc-tabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.pc-tab { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border: 1px solid var(--line); border-radius: 16px; background: #fff; font: inherit; color: var(--text); text-align: left; cursor: pointer; transition: border-color .15s, box-shadow .15s; }
.pc-tab:hover { box-shadow: 0 6px 16px rgba(60, 48, 25, .08); }
.pc-tab.on { border-color: #e0a21a; background: #fffaf0; box-shadow: 0 0 0 2px #fde7a8; }
.pc-tab b { font-size: 26px; line-height: 1; min-width: 28px; }
.pc-tab span { font-size: 15px; font-weight: 700; }
.pc-tab small { display: block; font-size: 12.5px; font-weight: 400; color: var(--text-soft); }
/* ===== Thanh công cụ ===== */
.pc-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.pc-bar .input { width: auto; flex: 0 0 auto; }
.pc-bar #pcSearch { flex: 1 1 220px; max-width: 340px; }
.pc-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.pc-chip { padding: 6px 12px; border-radius: 999px; border: 1px solid var(--field-border); background: #fff; font: inherit; font-size: 13px; font-weight: 600; color: var(--text); cursor: pointer; }
.pc-chip.on { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
.pc-sp { flex: 1; }
.pc-hint { font-size: 13px; color: var(--text-soft); }
/* ===== Danh sách gói ===== */
.pc-list { border: 1px solid var(--k-edge, #ece7de); border-radius: 16px; overflow: hidden; background: #fff; }
.pc-grp { padding: 8px 14px; background: #fbf6ea; color: #5c3d00; font-weight: 800; font-size: 14px; border-top: 1px solid var(--line); }
.pc-list > :first-child { border-top: 0; }
.pc-row { display: grid; gap: 14px; padding: 12px 14px; border-top: 1px solid var(--line); font-size: 13.5px; line-height: 1.45; align-items: start; }
.pc-row > div { min-width: 0; }
.pc-row.w { grid-template-columns: 46px minmax(0, 1.05fr) minmax(0, 1.5fr) minmax(0, 1.5fr) minmax(0, .95fr); }
.pc-row.v { grid-template-columns: 46px minmax(0, 1.1fr) minmax(0, 1.6fr) minmax(0, 1.25fr) minmax(0, 1fr) 96px; }
.pc-row.h { grid-template-columns: 34px minmax(0, 1.15fr) minmax(0, 1.2fr) minmax(0, 1.2fr) minmax(0, 1.5fr) 130px; }
.pc-head { background: #f5f3ee; border-top: 0; padding-top: 8px; padding-bottom: 8px; font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--text-faint); }
.pc-empty { padding: 28px 16px; text-align: center; color: var(--text-soft); }
/* ✏️ Màu dòng (giống màu trong Google Sheet) */
.pc-row.c-xanh { background: #dcebd6; } .pc-row.c-do { background: #fae3e3; } .pc-row.c-tim { background: #ebe6f3; } .pc-row.c-vang { background: #fff2c9; }
/* ✏️ Màu dòng đã tích "Đã soạn xong" */
.pc-row.pc-done { background: #d5f2e8; box-shadow: inset 4px 0 0 #0f766e; }
.pc-tick { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.pc-tick input { width: 24px; height: 24px; accent-color: #0f766e; cursor: pointer; }
.pc-tick span { font-size: 12px; color: var(--text-faint); }
.pc-note { font-size: 12.5px; color: var(--text-soft); overflow-wrap: anywhere; }
/* Nhãn : giá trị */
.pc-kv { display: grid; grid-template-columns: 74px minmax(0, 1fr); column-gap: 6px; align-items: start; }
.pc-kv > i { font-style: normal; font-size: 12.5px; color: var(--text-faint); padding-top: 3px; }
.pc-qty { display: flex; align-items: center; gap: 6px; }
.pc-qty .pc-ed { font-size: 19px; font-weight: 800; min-width: 30px; text-align: center; padding: 0 6px; background: rgba(255, 255, 255, .7); border: 1px solid var(--field-border); }
.pc-plus { font-size: 12.5px; font-weight: 700; color: #8a4b00; }
/* Ô sửa tay */
.pc-ed { padding: 2px 5px; border-radius: 7px; border: 1px solid transparent; white-space: pre-wrap; overflow-wrap: anywhere; outline: none; cursor: text; }
.pc-ed:hover { border-color: #e0c988; background: rgba(255, 255, 255, .7); }
.pc-ed:focus { border-color: #e0a21a; background: #fff; box-shadow: 0 0 0 2px #fde7a8; }
.pc-ed:empty::before { content: attr(data-ph); color: var(--text-faint); font-weight: 400; }
.pc-ed.b { font-weight: 700; } .pc-ed.sm { font-size: 12.5px; }
.pc-ed.saving { border-color: #f59e0b; }
/* ✏️ Khung cam "Khai thêm" */
.pc-ed.more:not(:empty) { background: #fff1d6; border-color: #f0b95a; color: #8a4b00; font-weight: 700; width: fit-content; }
.pc-memo { background: rgba(255, 255, 255, .6); border: 1px dashed var(--field-border); min-height: 42px; }
.pc-act { display: flex; gap: 6px; align-items: center; margin-top: 6px; flex-wrap: wrap; }
.pc-act select { font: inherit; font-size: 12.5px; padding: 4px 6px; border-radius: 9px; border: 1px solid var(--field-border); background: #fff; }
.pc-act .btn, .pc-row .btn-sm { padding: 4px 10px; font-size: 12.5px; }
/* ===== Cần xem lại ===== */
.pc-rv { border: 1px solid #f2cfd2; border-radius: 16px; background: #fdf6f6; padding: 12px 14px; }
.pc-rv h4 { margin: 0 0 4px; font-size: 15px; color: #b4232f; }
.pc-rvi { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; padding: 10px 0; border-top: 1px solid #f2dfe0; font-size: 13.5px; }
.pc-rvi .btns { display: flex; gap: 6px; flex-wrap: wrap; align-items: flex-start; justify-content: flex-end; }
.pc-diff { margin-top: 4px; display: grid; grid-template-columns: 80px minmax(0, 1fr); gap: 2px 8px; }
.pc-diff i { font-style: normal; color: var(--text-faint); }
.pc-diff s { color: var(--text-faint); } .pc-diff b { color: #14532d; }
.pc-rv details { font-size: 13px; color: var(--text-soft); margin-top: 6px; }
/* Trạng thái ở thẻ Học viên */
.pc-st { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12.5px; font-weight: 700; border: 0; font-family: inherit; background: #eee9df; color: #5b5346; }
button.pc-st { cursor: pointer; } button.pc-st:hover { box-shadow: 0 0 0 2px #f1c75a; }
.pc-st.wait { background: #fff1d6; color: #8a4b00; } .pc-st.ship { background: #e0f2fe; color: #075985; } .pc-st.sent { background: #dcf3e4; color: #166534; } .pc-st.hold { background: #ede7f6; color: #5b3a8c; }
/* ===== Cài đặt ===== */
.pc-wide { max-width: 860px !important; }
.pc-sec { padding: 14px 0; border-top: 1px solid var(--line); }
.pc-sec:first-of-type { border-top: 0; padding-top: 0; }
.pc-sec h4 { margin: 0 0 8px; font-size: 15px; }
.pc-line { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.pc-line .input { flex: 1; min-width: 200px; }
.pc-file { border: 1px solid var(--k-edge, #ece7de); border-radius: 14px; padding: 12px 14px; margin-bottom: 10px; }
.pc-sh { display: grid; grid-template-columns: minmax(0, 1fr) 90px 210px; gap: 10px; align-items: center; padding: 6px 0; border-top: 1px solid var(--line); font-size: 14px; }
.pc-sh select { font: inherit; font-size: 13.5px; padding: 6px 8px; border-radius: 10px; border: 1px solid var(--field-border); background: #fff; }
.pc-sh.san select { background: #e6f6ec; color: #1f6b3d; font-weight: 700; }
.pc-guide { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pc-guide textarea { min-height: 300px; font-size: 13.5px; line-height: 1.5; }
@media (max-width: 1000px) {
  .pc-tabs { grid-template-columns: 1fr 1fr; }
  .pc-head { display: none !important; }
  .pc-row.w, .pc-row.v, .pc-row.h { grid-template-columns: 40px minmax(0, 1fr); }
  .pc-row > div:nth-child(n+3) { grid-column: 2; }
}
@media (max-width: 640px) { .pc-guide, .pc-rvi { grid-template-columns: 1fr; } .pc-rvi .btns { justify-content: flex-start; } .pc-sh { grid-template-columns: 1fr auto; } .pc-sh select { grid-column: 1 / -1; } .pc-tab { padding: 10px 12px; gap: 8px; } .pc-tab b { font-size: 21px; } }
`,

    html: `
<div class="pc-tabs" id="pcTabs"></div>

<!-- Bạn điền lại sau khi đã xuất, hoặc trùng chứng chỉ -->
<div class="pc-rv hidden" id="pcReview"></div>

<div class="pc-bar">
  <input class="input" id="pcSearch" placeholder="🔍 Tìm tên, CCCD, SĐT...">
  <select class="input" id="pcArea" aria-label="Lọc khu vực"></select>
  <select class="input" id="pcColor" aria-label="Lọc màu">
    <option value="">Mọi màu</option><option value="xanh">🟩 Xanh</option><option value="do">🟥 Đỏ</option><option value="tim">🟪 Tím</option><option value="vang">🟨 Vàng</option><option value="none">Không màu</option>
  </select>
  <select class="input hidden" id="pcWhere" aria-label="Lọc danh sách" style="max-width:300px"></select>
  <div class="pc-chips" id="pcChips"></div>
  <span class="pc-sp"></span>
  <button class="btn btn-ghost btn-sm hidden" id="pcCopy" type="button"></button>
  <button class="btn btn-primary btn-sm hidden" id="pcMain" type="button"></button>
</div>
<div class="pc-hint" id="pcHint"></div>
<div class="pc-list" id="pcBody"><div class="pc-empty">Đang tải...</div></div>

<!-- ===== CỬA SỔ: CÀI ĐẶT ===== -->
<div class="modal-backdrop hidden" id="pcMSet">
  <div class="modal glass pc-wide">
    <h3>⚙️ Cài đặt Phát chứng chỉ</h3>
    <div class="pc-sec">
      <h4>🔗 Link form gửi học viên</h4>
      <div class="pc-line"><input class="input mono" id="pcLink" readonly><button class="btn btn-ghost" id="pcLinkCopy" type="button">Sao chép</button><a class="btn btn-ghost" id="pcLinkOpen" target="_blank" rel="noopener">Mở thử</a></div>
    </div>
    <div class="pc-sec">
      <h4>📣 Lời nhắn ở đầu form</h4>
      <textarea class="input" id="pcNotice" rows="3" maxlength="2000" placeholder="Để trống = không hiện. vd: Hạn chót điền thông tin: 20/12/2026."></textarea>
      <div style="text-align:right;margin-top:8px"><button class="btn btn-primary btn-sm" id="pcNoticeSave" type="button">Lưu lời nhắn</button></div>
    </div>
    <div class="pc-sec">
      <h4>📄 File dữ liệu học viên</h4>
      <div id="pcFiles"><div class="pc-note">Đang tải...</div></div>
      <div class="pc-line"><input class="input" id="pcUrl" placeholder="Dán link Google Sheet để thêm file"><button class="btn btn-ghost" id="pcAdd" type="button">＋ Thêm file</button></div>
      <div class="pc-note" style="margin-top:10px"><b>Thường:</b> học viên tự chọn môn, ngày thi, phiên bản và cho biết đã nhận chứng chỉ nào.<br>
        <b>Có sẵn chứng chỉ:</b> form lấy môn và ngày từ sheet (Bảng chuẩn, cột D đến I), học viên chỉ khai thêm chứng chỉ còn thiếu. Dữ liệu form ghi từ cột N.</div>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" data-pc-close>Đóng</button></div>
  </div>
</div>

<!-- ===== CỬA SỔ: HẠNG MỤC ===== -->
<div class="modal-backdrop hidden" id="pcMGuide">
  <div class="modal glass pc-wide">
    <h3 id="pcGTitle">✏️ Hạng Mục</h3>
    <div class="pc-note" style="margin-bottom:10px">Mỗi dòng = 1 ý (1 hàng trong Google Sheet). Học viên đọc 2 phần này trước khi điền form.</div>
    <div class="pc-guide">
      <div><b>Những điều lưu ý</b> <span class="pc-note">(cột A)</span><textarea class="input" id="pcGA"></textarea></div>
      <div><b>Cách tra chứng chỉ</b> <span class="pc-note">(cột B)</span><textarea class="input" id="pcGB"></textarea></div>
    </div>
    <div class="modal-actions"><button class="btn btn-ghost" type="button" data-pc-close>Đóng</button><button class="btn btn-primary" type="button" id="pcGSave">Lưu vào Google Sheet</button></div>
  </div>
</div>
`,

    mount: function (ctx) {
      const esc = ctx.esc, toast = ctx.toast;
      const $ = function (id) { return document.getElementById(id); };
      const ST = { wait: 'Chờ đóng gói', hold: 'Bảo lưu', ship: 'Vận chuyển', sent: 'Đã gửi' };
      const COLORS = [['', 'Màu'], ['xanh', '🟩 Xanh'], ['do', '🟥 Đỏ'], ['tim', '🟪 Tím'], ['vang', '🟨 Vàng']];
      const AREA_ORDER = ['Đà Nẵng', 'Hà Nội', 'Hồ Chí Minh'];   // ✏️ thứ tự khu vực
      let TAB = 'wait', CHIP = 'all', SYNCING = false, VER_OK = false, GID = '';
      let SAVING = Promise.resolve();   // các ô đang lưu: tải lại phải chờ lưu xong
      const SEL = {};
      try { TAB = localStorage.getItem('thk_pk_tab') || 'wait'; } catch (e) { /* bỏ qua */ }
      if (TAB === 'filled') TAB = 'hv';
      if (['wait', 'ship', 'sent', 'hv'].indexOf(TAB) < 0) TAB = 'wait';

      function busy(btn, on, text) {
        if (on) { btn.dataset.old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>' + (text ? ' ' + text : ''); }
        else { btn.disabled = false; if (btn.dataset.old) btn.innerHTML = btn.dataset.old; }
      }
      function digits(t) { return String(t || '').replace(/\D/g, '').replace(/^0+/, ''); }
      // Viết tắt tên môn: Word → W, Excel → E, PowerPoint → PPT
      function ab(t) { return String(t || '').replace(/PowerPoint/g, 'PPT').replace(/\bWord\b/g, 'W').replace(/\bExcel\b/g, 'E'); }
      function stOf(x) { return Object.keys(ST).find(function (k) { return ST[k] === x.st; }) || 'wait'; }
      function areaOf(x) { return x.area || 'Chưa rõ khu vực'; }
      function pack(key) { return (CACHE.pack || []).find(function (x) { return x.key === key; }); }
      function isUrl(m) { return /^https?:\/\//.test(m || ''); }
      function copyLink() {
        navigator.clipboard.writeText(FORM_URL).then(function () { toast('Đã sao chép link form.', 'success'); }, function () { toast('Không sao chép được. Link: ' + FORM_URL, 'error'); });
      }

      /* ================= TẢI DỮ LIỆU ================= */
      async function loadPack() {
        await SAVING;
        try {
          const r = await WCB.call('certPackList', {});
          CACHE.pack = (r.rows || []).map(function (x) { ['subs', 'dates', 'more', 'gotSub'].forEach(function (k) { x[k] = ab(x[k]); }); return x; });
          CACHE.rv = (r.review || []).map(function (v) { v.subs = ab(v.subs); v.dates = ab(v.dates); return v; });
          CACHE.err = '';
          if (r.url) { CACHE.url = r.url; }
        } catch (e) { CACHE.err = e.message; toast(e.message, 'error'); }
        // Đang gõ dở trong 1 ô thì chưa vẽ lại, tránh mất chữ
        if (!typing()) draw();
      }
      function typing() { const a = document.activeElement; return !!(a && a.dataset && a.dataset.ed && $('pcBody').contains(a)); }
      async function loadList() {
        try { const r = await WCB.call('certList', {}); CACHE.list = r.list || []; CACHE.listErr = ''; }
        catch (e) { CACHE.listErr = e.message; }
        if (TAB === 'hv') draw(); else drawTabs();
      }
      async function loadCfg() {
        try {
          const r = await WCB.call('certCfg', {});
          VER_OK = OK_VERS.indexOf(r.version) >= 0;
          if (r.version !== NEED_VER) toast('Apps Script chưa cập nhật CertForm.gs bản mới (' + NEED_VER + ').' + (VER_OK ? ' Gói mới sẽ chưa tự trừ số chứng chỉ đã nhận.' : ' Tạm thời không tự lấy form mới.'), 'error');
          CACHE.files = r.files || []; $('pcNotice').value = r.notice || '';
          drawFiles(); drawTabs();
        } catch (e) { $('pcFiles').innerHTML = '<div class="pc-note">' + esc(e.message) + '</div>'; }
      }
      // Lấy bạn mới điền form thành gói mới, rồi tải lại. auto = tự chạy khi mở mục (không báo nếu không có gì mới)
      async function sync(auto) {
        if (SYNCING) return;
        if (auto && (!VER_OK || Date.now() - (CACHE.syncAt || 0) < AUTO_MIN * 60000)) return;
        SYNCING = true; CACHE.syncAt = Date.now();
        const b = $('pcSync'); busy(b, true, 'Đang lấy form mới...');
        try {
          if (VER_OK) {
            await SAVING;
            const r = await WCB.call('certPackExport', {});
            if (r.added || r.review) toast((r.added ? 'Có ' + r.added + ' gói mới. ' : '') + (r.review ? 'Có ' + r.review + ' bạn cần xem lại.' : ''), 'success');
            else if (!auto) toast('Chưa có bạn nào mới điền form.', 'info');
            if (!auto || r.added || r.review) await loadPack();
          } else await loadPack();
          if (CACHE.list && (!auto || TAB === 'hv')) await loadList();
        } catch (e) { toast(e.message, 'error'); }
        SYNCING = false; busy(b, false);
      }

      /* ================= VẼ GIAO DIỆN ================= */
      // Ô sửa tay: bấm vào để sửa, rời ô là tự lưu
      function ed(x, f, cls, ph) { return '<div class="pc-ed ' + (cls || '') + '" contenteditable="true" spellcheck="false" data-ed="' + f + '" data-ph="' + esc(ph || '—') + '">' + esc(x[f]) + '</div>'; }
      function kv(label, html) { return '<i>' + label + '</i><div>' + html + '</div>'; }
      function colorSel(x) { return '<select data-color title="Màu dòng">' + COLORS.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === (x.color || '') ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select>'; }
      function lines(t) { return String(t || '').split('\n').filter(function (s) { return s.trim(); }).length; }
      // Gói lấy từ sheet "Có sẵn chứng chỉ" (kiểu Thường: học viên điền thẳng môn và ngày, không có Khai thêm)
      function isCC(x) { return /^Có sẵn trong danh sách/.test(x.dates || ''); }
      // Tên môn có trong 1 đoạn chữ, vd "W 16/10/2026" hoặc "Word, Excel" -> { W: 1, E: 1 }
      function monIn(t) { const o = {}; t = String(t || '').replace(/power\s*point|\bppt\b|\bpp\b/gi, 'PPT').replace(/\b(word|w)\b/gi, 'W').replace(/\b(excel|e)\b/gi, 'E').replace(/associate|specialist/gi, 'Associate'); (t.match(/(^|[^A-Za-zÀ-ỹ])(W|E|PPT|Associate)(?![A-Za-zÀ-ỹ])/g) || []).forEach(function (m) { o[m.replace(/[^A-Za-z]/g, '')] = 1; }); return o; }
      // Số chứng chỉ theo công thức (giống certQty_ trong CertForm.gs): tổng và số đã nhận
      function qtyOf(x) {
        const got = monIn(x.gotSub), g = Object.keys(got);
        if (isCC(x)) { const has = monIn(x.subs); return { all: lines(x.subs), got: g.filter(function (m) { return has[m]; }).length }; }
        const has = monIn(String(x.dates || '').replace(/Phiên bản.*/, ''));
        g.forEach(function (m) { has[m] = 1; });
        const n = ['W', 'E', 'PPT'].filter(function (m) { return has[m]; }).length;
        return { all: n === 3 ? 4 : n, got: g.length };
      }
      function certText(x) { return [x.subs, x.more ? 'Khai thêm: ' + String(x.more).replace(/\n/g, ', ') : ''].filter(Boolean).join('\n'); }

      function hitCommon(x) {
        const q = $('pcSearch').value.trim(), fA = $('pcArea').value, fC = $('pcColor').value;
        if (q && !TIM.khop([x.who, x.vName, x.phone, x.vPhone, x.zalo, x.cccd].join(' '), q)) return false;
        if (fA && areaOf(x) !== fA) return false;
        if (fC && (fC === 'none' ? !!x.color : x.color !== fC)) return false;
        return true;
      }
      function drawTabs() {
        const n = { wait: 0, hold: 0, ship: 0, sent: 0 };
        (CACHE.pack || []).forEach(function (x) { n[stOf(x)]++; });
        const rv = (CACHE.rv || []).filter(function (v) { return v.state === 'Chưa xử lý'; }).length;
        const all = CACHE.list ? CACHE.list.length : (CACHE.files || []).reduce(function (a, f) { return a + (f.sheets || []).reduce(function (c, s) { return c + (s.ok ? Number(s.count) || 0 : 0); }, 0); }, 0);
        const last = (CACHE.pack || []).find(function (x) { return stOf(x) === 'sent' && x.sentAt; });
        const v = function (k) { return CACHE.pack ? n[k] : '…'; };
        const T = [
          ['wait', v('wait'), '📦 Chờ đóng gói', [rv ? rv + ' cần xem lại' : '', n.hold ? n.hold + ' bảo lưu' : ''].filter(Boolean).join(' · ') || 'soạn chứng chỉ'],
          ['ship', v('ship'), '🚚 Vận chuyển', 'tạo đơn và gửi hàng'],
          ['sent', v('sent'), '✅ Đã gửi', last ? 'gần nhất ' + esc(String(last.sentAt).split(' ')[0]) : 'chưa gửi gói nào'],
          ['hv', all || '…', '👥 Học viên', 'tra cứu mọi danh sách']];
        $('pcTabs').innerHTML = T.map(function (t) { return '<button type="button" class="pc-tab' + (TAB === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '"><b>' + t[1] + '</b><span>' + t[2] + '<small>' + t[3] + '</small></span></button>'; }).join('');
        if (CACHE.url) { $('pcSheet').href = CACHE.url; $('pcSheet').classList.remove('hidden'); }
      }
      function chips(list) {
        if (!list.some(function (c) { return c[0] === CHIP; })) CHIP = 'all';
        $('pcChips').innerHTML = list.map(function (c) { return '<button type="button" class="pc-chip' + (CHIP === c[0] ? ' on' : '') + '" data-chip="' + c[0] + '">' + c[1] + ' (' + c[2] + ')</button>'; }).join('');
      }
      function draw() {
        drawTabs();
        const hv = TAB === 'hv';
        $('pcArea').classList.toggle('hidden', hv); $('pcColor').classList.toggle('hidden', hv); $('pcWhere').classList.toggle('hidden', !hv);
        $('pcReview').classList.add('hidden'); $('pcCopy').classList.add('hidden'); $('pcMain').classList.add('hidden');
        const areas = {};
        (CACHE.pack || []).forEach(function (x) { areas[areaOf(x)] = 1; });
        const cur = $('pcArea').value;
        $('pcArea').innerHTML = '<option value="">Mọi khu vực</option>' + Object.keys(areas).sort(function (a, b) {
          const i = AREA_ORDER.indexOf(a), j = AREA_ORDER.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b);
        }).map(function (a) { return '<option value="' + esc(a) + '"' + (a === cur ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('');
        if (hv) { drawPeople(); return; }
        if (!CACHE.pack) { chips([]); $('pcHint').textContent = ''; $('pcBody').innerHTML = '<div class="pc-empty">' + esc(CACHE.err || 'Đang tải...') + '</div>'; return; }
        if (TAB === 'wait') { drawReview(); drawWait(); }
        else { drawShip(); }
      }

      /* ---------- 📦 Chờ đóng gói ---------- */
      function drawWait() {
        const wait = CACHE.pack.filter(function (x) { return stOf(x) === 'wait'; }), hold = CACHE.pack.filter(function (x) { return stOf(x) === 'hold'; });
        const done = wait.filter(function (x) { return x.done === '1'; });
        const F = { all: wait, todo: wait.filter(function (x) { return x.done !== '1'; }), done: done, more: wait.filter(function (x) { return x.more; }), hold: hold };
        chips([['all', 'Tất cả', F.all.length], ['todo', 'Chưa soạn', F.todo.length], ['done', '✔ Đã soạn', F.done.length], ['more', '➕ Có khai thêm', F.more.length], ['hold', '⏸ Bảo lưu', F.hold.length]]);
        const isHold = CHIP === 'hold';
        $('pcHint').textContent = isHold ? 'Các gói tạm để lại. Bấm "Đóng gói" để đưa về danh sách soạn.' : 'Soạn xong gói nào thì tích ô ✔ của gói đó. Bấm vào chữ để sửa, tự lưu khi rời ô.';
        $('pcMain').classList.toggle('hidden', isHold || !done.length);
        $('pcMain').textContent = '🚚 Chuyển ' + done.length + ' gói đã soạn sang Vận chuyển';
        const rows = F[CHIP].filter(hitCommon);
        let area = null;
        $('pcBody').innerHTML = (rows.length ? '<div class="pc-row w pc-head"><div>' + (isHold ? '' : 'Xong') + '</div><div>Học viên</div><div>Chứng chỉ cần soạn</div><div>Người nhận</div><div>Ghi chú</div></div>' : '') + rows.map(function (x) {
          let h = '';
          if (areaOf(x) !== area) { area = areaOf(x); h = '<div class="pc-grp">📍 ' + esc(area) + ' · ' + rows.filter(function (y) { return areaOf(y) === area; }).length + ' gói</div>'; }
          const dn = !isHold && x.done === '1';
          const c = qtyOf(x), calc = Math.max(0, c.all - c.got);
          const minus = c.got ? '<span class="pc-note">' + (Number(x.qty) === calc ? '= ' + c.all + ' trừ ' + c.got + ' đã nhận' : 'công thức: ' + c.all + ' trừ ' + c.got + ' đã nhận = ' + calc) + '</span>' : '';
          const plus = x.more && Number(x.qty) <= calc ? '<span class="pc-plus" title="Số chứng chỉ chưa gồm phần khai thêm. Kiểm tra đúng thì sửa số bên trái">+' + lines(x.more) + ' khai thêm, chưa tính</span>' : '';
          return h + '<div class="pc-row w ' + (dn ? 'pc-done' : x.color ? 'c-' + esc(x.color) : '') + '" data-k="' + esc(x.key) + '">' +
            '<div class="pc-tick">' + (isHold ? '' : '<input type="checkbox" data-done' + (dn ? ' checked' : '') + ' title="Đã soạn xong" aria-label="Đã soạn xong">') + '<span>' + esc(x.stt) + '</span></div>' +
            '<div>' + ed(x, 'who', 'b') + '<div class="pc-kv">' + kv('Thi tại', ed(x, 'area')) + '</div><div class="pc-note" style="padding:2px 5px">' + esc(x.list) + '<br>Điền form ' + esc(x.fillAt) + '</div></div>' +
            '<div><div class="pc-qty">' + ed(x, 'qty') + '<span>chứng chỉ</span>' + minus + plus + '</div><div class="pc-kv" style="margin-top:4px">' +
              kv('Danh sách', ed(x, 'subs', 'b')) + (isCC(x) || x.more ? kv('Khai thêm', ed(x, 'more', 'more', 'Chưa khai')) : '') + kv('Form điền', ed(x, 'dates')) + kv('Đã nhận', ed(x, 'gotSub')) + '</div></div>' +
            '<div class="pc-kv">' + kv('Điện thoại', ed(x, 'phone', 'b')) + kv('Zalo', ed(x, 'zalo')) + kv('Địa chỉ', ed(x, 'addr')) +
              kv(isUrl(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Bản đồ</a>' : 'Bản đồ', ed(x, 'maps', 'sm')) + '</div>' +
            '<div>' + ed(x, 'myNote', 'pc-memo', 'Ghi chú...') + '<div class="pc-act">' + colorSel(x) +
              (isHold ? '<button class="btn btn-primary btn-sm" type="button" data-to="wait">📦 Đóng gói</button>' : '<button class="btn btn-ghost btn-sm" type="button" data-to="hold" title="Tạm để lại, chưa soạn gói này">⏸ Bảo lưu</button>') + '</div></div></div>';
        }).join('') || '<div class="pc-empty">' + (F[CHIP].length ? 'Không có gói phù hợp bộ lọc.' : isHold ? 'Không có gói bảo lưu.' : CHIP === 'all' ? 'Đã soạn hết. Bạn mới điền form sẽ tự hiện ở đây.' : 'Không có gói nào.') + '</div>';
      }

      /* ---------- Cần xem lại (hiện trên danh sách chờ) ---------- */
      function drawReview() {
        const rv = CACHE.rv || [], todo = rv.filter(function (v) { return v.state === 'Chưa xử lý'; }), old = rv.filter(function (v) { return v.state !== 'Chưa xử lý'; });
        $('pcReview').classList.toggle('hidden', !todo.length);
        if (!todo.length) return;
        const row = function (label, a, b) {
          a = String(a || '').replace(/\n/g, ', '); b = String(b || '').replace(/\n/g, ', ');
          return a === b ? '' : '<i>' + label + '</i><div>' + (a ? '<s>' + esc(a) + '</s> → ' : '') + '<b>' + esc(b || '(trống)') + '</b></div>';
        };
        $('pcReview').innerHTML = '<h4>🔍 ' + todo.length + ' bạn cần xem lại</h4>' + todo.map(function (v) {
          const refill = /điền lại/i.test(v.reason);
          const olds = (CACHE.pack || []).filter(function (x) { return x.src === v.src; }), open = olds.filter(function (x) { return stOf(x) !== 'sent'; });
          const o = refill ? (open[open.length - 1] || olds[olds.length - 1]) : null;
          let diff = '';
          if (o) {
            diff = row('Danh sách', o.subs, v.subs) + row('Form điền', o.dates + (o.more ? '\nKhai thêm: ' + String(o.more).replace(/\n/g, ', ') : ''), v.dates) + row('Điện thoại', o.phone, v.phone) + row('Địa chỉ', o.addr, v.addr);
            if (!diff) diff = '<i>Thay đổi</i><div>Môn, ngày, điện thoại và địa chỉ giống gói cũ.</div>';
          } else diff = row('Danh sách', '', v.subs) + row('Form điền', '', v.dates) + row('Điện thoại', '', v.phone) + row('Địa chỉ', '', v.addr);
          return '<div class="pc-rvi" data-rk="' + esc(v.rk) + '"><div><b>' + esc(v.who) + '</b><div class="pc-note">' + esc(v.reason) + ' · ' + esc(v.list) + ' · điền lúc ' + esc(v.fillAt) + '</div><div class="pc-diff">' + diff + '</div></div>' +
            '<div class="btns">' + (refill && open.length ? '<button class="btn btn-primary btn-sm" type="button" data-rv="update" title="Ghi thông tin mới vào gói cũ">Dùng thông tin mới</button>' : '') +
              '<button class="btn btn-ghost btn-sm" type="button" data-rv="add" title="Tạo thêm 1 gói nữa cho bạn này">Tạo gói mới</button>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-rv="skip">Bỏ qua</button></div></div>';
        }).join('') + (old.length ? '<details><summary>Đã xử lý (' + old.length + ')</summary>' + old.map(function (v) { return '<div>' + esc(v.who) + ' · ' + esc(v.reason) + ' · <b>' + esc(v.state) + '</b></div>'; }).join('') + '</details>' : '');
      }

      /* ---------- 🚚 Vận chuyển · ✅ Đã gửi ---------- */
      function shipRows() { return (CACHE.pack || []).filter(function (x) { return stOf(x) === 'ship' && hitCommon(x); }); }
      // Quy tắc chung: có tích thì làm với gói đã tích, không tích gì thì làm với mọi gói đang hiện
      function picked() { const r = shipRows(), s = r.filter(function (x) { return SEL[x.key]; }); return s.length ? s : r; }
      function shipBtns() {
        const p = picked(), some = p.some(function (x) { return SEL[x.key]; });
        const t = (some ? p.length + ' gói đã chọn' : 'cả ' + p.length + ' gói');
        $('pcCopy').classList.toggle('hidden', !p.length); $('pcMain').classList.toggle('hidden', !p.length);
        $('pcCopy').textContent = '📋 Sao chép ' + t + ' cho Viettel Post';
        $('pcMain').textContent = '✅ Đánh dấu đã gửi ' + t;
      }
      function drawShip() {
        const ship = TAB === 'ship';
        chips([]); $('pcChips').innerHTML = '';
        if (ship) Object.keys(SEL).forEach(function (k) { const x = pack(k); if (!x || stOf(x) !== 'ship' || !hitCommon(x)) delete SEL[k]; });   // gói bị lọc ẩn thì bỏ tích
        const all = CACHE.pack.filter(function (x) { return stOf(x) === TAB; }), rows = all.filter(hitCommon);
        $('pcHint').textContent = ship ? 'Chỉ gửi vài gói thì tích các gói đó. Không tích gì là làm với tất cả gói đang hiện.' : '';
        if (ship) shipBtns();
        const day = function (x) { return String(x.sentAt || '').split(' ')[0] || 'Chưa rõ ngày'; };
        let d = null;
        $('pcBody').innerHTML = (rows.length ? '<div class="pc-row v pc-head"><div>' + (ship ? 'Chọn' : '') + '</div><div>Người nhận</div><div>Địa chỉ</div><div>Hàng gửi</div><div>Ghi chú</div><div></div></div>' : '') + rows.map(function (x) {
          let h = '';
          if (!ship && day(x) !== d) { d = day(x); h = '<div class="pc-grp">📅 ' + esc(d) + ' · ' + rows.filter(function (y) { return day(y) === d; }).length + ' gói</div>'; }
          return h + '<div class="pc-row v ' + (x.color ? 'c-' + esc(x.color) : '') + '" data-k="' + esc(x.key) + '">' +
            '<div class="pc-tick">' + (ship ? '<input type="checkbox" data-sel' + (SEL[x.key] ? ' checked' : '') + ' aria-label="Chọn gói này">' : '') + '<span>' + esc(x.stt) + '</span></div>' +
            '<div>' + ed(x, 'vName', 'b') + ed(x, 'vPhone') + '</div><div>' + ed(x, 'vAddr') + '</div>' +
            '<div>' + ed(x, 'vItem') + '<div class="pc-kv">' + kv('Số lượng', ed(x, 'vQty', 'b')) + kv('Khối lượng', ed(x, 'vWeight')) + '</div><div class="pc-note" style="padding:0 5px;white-space:pre-line">' + esc(certText(x)) + '</div></div>' +
            '<div>' + ed(x, 'myNote', 'pc-memo', 'Ghi chú...') + '<div class="pc-act">' + colorSel(x) + '</div></div>' +
            '<div><button class="btn btn-ghost btn-sm" type="button" data-to="' + (ship ? 'wait' : 'ship') + '" title="' + (ship ? 'Trả về Chờ đóng gói' : 'Trả về Vận chuyển') + '">↩ Trả lại</button><div class="pc-note" style="margin-top:4px">' + (ship ? 'Soạn ' + esc(x.packAt) : 'Gửi ' + esc(x.sentAt)) + '</div></div></div>';
        }).join('') || '<div class="pc-empty">' + (all.length ? 'Không có gói phù hợp bộ lọc.' : ship ? 'Chưa có gói nào chờ gửi. Tích ✔ ở Chờ đóng gói rồi chuyển sang đây.' : 'Chưa gửi gói nào.') + '</div>';
      }

      /* ---------- 👥 Học viên ---------- */
      function drawPeople() {
        $('pcHint').textContent = '';
        if (!CACHE.list) { chips([]); $('pcChips').innerHTML = ''; $('pcBody').innerHTML = '<div class="pc-empty">' + esc(CACHE.listErr || 'Đang tải danh sách học viên...') + '</div>'; return; }
        const all = CACHE.list, wh = {}, cnt = {}, at = {};
        all.forEach(function (x) { wh[x.file + '|' + x.sheet] = x.sheet + ' · ' + x.fileName; const k = digits(x.cccd); cnt[k] = (cnt[k] || 0) + 1; });
        // Tìm gói theo sheet; sheet đã gộp / đổi tên thì tìm theo CCCD + giờ điền
        const luot = function (cccd, gio) { return 'luot|' + digits(cccd).replace(/^0+/, '') + '|' + String(gio || '').trim(); };
        (CACHE.pack || []).forEach(function (p) { at[p.src] = p; if (p.fillAt) at[luot(p.cccd, p.fillAt)] = p; });
        const cur = wh[$('pcWhere').value] ? $('pcWhere').value : '';
        $('pcWhere').innerHTML = '<option value="">Mọi danh sách</option>' + Object.keys(wh).map(function (k) { return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + esc(wh[k]) + '</option>'; }).join('');
        const list = all.filter(function (x) { return !cur || x.file + '|' + x.sheet === cur; });
        const F = { all: list, yes: list.filter(function (x) { return x.filled; }), no: list.filter(function (x) { return !x.filled; }), more: list.filter(function (x) { return x.xw || x.xe || x.xp; }), dup: list.filter(function (x) { return cnt[digits(x.cccd)] > 1; }) };
        chips([['all', 'Tất cả', F.all.length], ['yes', 'Đã điền form', F.yes.length], ['no', 'Chưa điền', F.no.length], ['more', '➕ Khai thêm', F.more.length], ['dup', 'Ở nhiều danh sách', F.dup.length]]);
        const q = $('pcSearch').value.trim();
        const rows = F[CHIP].filter(function (x) { return TIM.khop([x.name, x.cccd, x.phone, x.zalo, x.tel, x.n1, x.n2].join(' '), q); });
        const subs = function (a, b, c, d) { return [['W', a], ['E', b], ['PPT', c], ['Associate', d]].filter(function (x) { return x[1]; }).map(function (x) { return esc(x[0] + ' ' + x[1]); }).join('<br>'); };
        $('pcBody').innerHTML = (rows.length ? '<div class="pc-row h pc-head"><div>#</div><div>Học viên</div><div>Chứng chỉ trong danh sách</div><div>Form đã điền</div><div>Liên hệ, địa chỉ</div><div>Đang ở</div></div>' : '') + rows.map(function (x, i) {
          const p = at[x.key] || (x.at ? at[luot(x.cccd, x.at)] : null), s = p ? stOf(p) : '';
          const xs = subs(x.xw, x.xe, x.xp);
          return '<div class="pc-row h"><div class="pc-note">' + (i + 1) + '</div>' +
            '<div><b>' + esc(x.name) + '</b><div>' + esc(x.cccd) + '</div><div class="pc-note">' + esc(x.sheet) + ' · ' + esc(x.fileName) + '</div>' + (cnt[digits(x.cccd)] > 1 ? '<div class="pc-note">⚠ Có ở ' + cnt[digits(x.cccd)] + ' danh sách</div>' : '') +
              [x.n1, x.n2].filter(Boolean).map(function (n) { return '<div class="pc-note">🗒 ' + esc(n) + '</div>'; }).join('') + '</div>' +
            '<div><b>' + esc(x.count) + ' chứng chỉ</b>' + (x.ver ? ' · ' + esc(x.ver) : '') + '<div>' + subs(x.w, x.e, x.p, x.mode === 'cc' ? x.sp : '') + '</div><div class="pc-note">' + esc(x.month || x.larea) + '</div></div>' +
            '<div>' + (x.filled ? (x.mode === 'cc' ? 'Theo danh sách' : subs(x.fw, x.fe, x.fp)) + '<div class="pc-note">' + esc([x.area, x.fver].filter(Boolean).join(' · ')) + '</div>' + (xs ? '<div class="pc-ed more" style="margin:3px 0">➕ Khai thêm<br>' + xs + '</div>' : '') +
              (x.got ? '<div class="pc-note">' + esc(x.got) + (x.gotSub ? ': ' + esc(x.gotSub) : '') + '</div>' : '') + '<div class="pc-note">' + esc(x.at) + (Number(x.times) > 1 ? ' · lần ' + esc(x.times) : '') + '</div>' : '<span class="pc-note">Chưa điền form</span>') + '</div>' +
            '<div>' + (x.phone ? '<b>' + esc(x.phone) + '</b>' + (x.zalo ? ' · Zalo ' + esc(x.zalo) : '') : x.tel ? esc(x.tel) + ' <span class="pc-note">(số trong danh sách)</span>' : '') + '<div>' + esc(x.addr) + '</div>' +
              (x.maps ? '<div class="pc-note">' + (isUrl(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Bản đồ</a>' : '📍 ' + esc(x.maps)) + '</div>' : '') + (x.note ? '<div class="pc-note">📝 ' + esc(x.note) + '</div>' : '') + '</div>' +
            '<div>' + (p ? '<button type="button" class="pc-st ' + s + '" data-go="' + s + '" data-who="' + esc(x.cccd) + '" title="Mở gói này">' + ST[s] + '</button>' + (s === 'sent' ? '<div class="pc-note">' + esc(p.sentAt) + '</div>' : '') : '<span class="pc-st">' + (x.filled ? 'Chưa thành gói' : 'Chờ điền form') + '</span>') + '</div></div>';
        }).join('') || '<div class="pc-empty">Không có học viên phù hợp.</div>';
      }

      /* ================= THAO TÁC ================= */
      function go(tab, chip) {
        TAB = tab; CHIP = chip || 'all';
        try { localStorage.setItem('thk_pk_tab', TAB); } catch (e) { /* bỏ qua */ }
        draw(); if (TAB === 'hv' && !CACHE.list) loadList();
      }
      $('pcTabs').addEventListener('click', function (e) { const t = e.target.closest('[data-tab]'); if (t) { $('pcSearch').value = ''; go(t.dataset.tab); } });
      $('pcChips').addEventListener('click', function (e) { const c = e.target.closest('[data-chip]'); if (c) { CHIP = c.dataset.chip; draw(); } });
      $('pcSearch').addEventListener('input', draw);
      ['pcArea', 'pcColor', 'pcWhere'].forEach(function (id) { $(id).addEventListener('change', draw); });
      $('pcSync').addEventListener('click', function () { sync(false); });
      $('pcCopyLink').addEventListener('click', copyLink);

      // Lưu 1 gói: đổi trên màn hình ngay, máy chủ báo lỗi thì trả lại như cũ
      function save(x, fields) {
        const old = {}; Object.keys(fields).forEach(function (k) { old[k] = x[k]; x[k] = fields[k]; });
        const p = WCB.call('certPackSet', { key: x.key, fields: fields }).then(function (r) { return r; }, function (er) {
          Object.keys(old).forEach(function (k) { if (x[k] === fields[k]) x[k] = old[k]; });
          toast('Chưa lưu được: ' + er.message, 'error'); return null;
        });
        SAVING = Promise.all([SAVING, p]);
        return p;
      }
      $('pcBody').addEventListener('focusin', function (e) { const d = e.target.closest('[data-ed]'); if (d) d.dataset.old = d.innerText; });
      $('pcBody').addEventListener('focusout', async function (e) {
        const d = e.target.closest('[data-ed]'); if (!d) return;
        const v = d.innerText.replace(/\u00a0/g, ' ').trim();
        if (v === (d.dataset.old || '').trim()) { if (!v) d.textContent = ''; return; }
        const x = pack(d.closest('[data-k]').dataset.k); if (!x) return;
        const f = {}; f[d.dataset.ed] = v;
        // Sửa "Đã nhận" -> số chứng chỉ tự tăng / giảm theo (giữ phần bạn đã tự sửa tay)
        if (d.dataset.ed === 'gotSub') {
          const a = qtyOf(x), b = qtyOf(Object.assign({}, x, { gotSub: v })), n = Number(x.qty);
          if (x.qty !== '' && !isNaN(n)) f.qty = String(Math.max(0, n + (b.all - b.got) - (a.all - a.got)));
        }
        d.classList.add('saving');
        const r = await save(x, f);
        d.classList.remove('saving');
        if (r && r.resort) await loadPack();   // đổi tên / ngày / khu vực -> thứ tự thay đổi
        else if (!typing()) draw();
      });
      $('pcBody').addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target.dataset && e.target.dataset.ed) { e.target.innerText = e.target.dataset.old || ''; e.target.blur(); } });
      $('pcBody').addEventListener('change', async function (e) {
        const tr = e.target.closest('[data-k]'); if (!tr) return;
        const x = pack(tr.dataset.k); if (!x) return;
        if (e.target.matches('[data-color]')) { const p = save(x, { color: e.target.value }); draw(); if (!await p) draw(); }
        else if (e.target.matches('[data-done]')) { const p = save(x, { done: e.target.checked ? '1' : '' }); draw(); if (!await p) draw(); }
        else if (e.target.matches('[data-sel]')) { if (e.target.checked) SEL[x.key] = 1; else delete SEL[x.key]; shipBtns(); }
      });
      async function setStatus(keys, to, btn) {
        busy(btn, true);
        try { await SAVING; const r = await WCB.call('certPackStatus', { keys: keys, to: to }); toast(r.message, 'success'); await loadPack(); }
        catch (e) { toast(e.message, 'error'); draw(); }
        btn.disabled = false;
      }
      $('pcBody').addEventListener('click', function (e) {
        const g = e.target.closest('[data-go]');
        if (g) { $('pcSearch').value = g.dataset.who; $('pcArea').value = ''; $('pcColor').value = ''; go(g.dataset.go === 'hold' ? 'wait' : g.dataset.go, g.dataset.go === 'hold' ? 'hold' : 'all'); return; }
        const b = e.target.closest('button[data-to]'); if (b) setStatus([b.closest('[data-k]').dataset.k], b.dataset.to, b);
      });
      // Nút chính: Chờ đóng gói -> chuyển sang Vận chuyển ; Vận chuyển -> đánh dấu đã gửi
      $('pcMain').addEventListener('click', function () {
        if (TAB === 'wait') {
          setStatus(CACHE.pack.filter(function (x) { return stOf(x) === 'wait' && x.done === '1'; }).map(function (x) { return x.key; }), 'ship', this);
        } else if (TAB === 'ship') {
          const keys = picked().map(function (x) { return x.key; });
          if (!keys.length || !HOI.lanNua(this, 'Ấn lần nữa: ' + keys.length + ' gói đã gửi', keys.join())) return;
          keys.forEach(function (k) { delete SEL[k]; });
          setStatus(keys, 'sent', this);
        }
      });
      // Sao chép 6 cột đúng mẫu Viettel Post
      $('pcCopy').addEventListener('click', function () {
        const rows = picked();
        const tsv = rows.map(function (x) { return [x.vName, x.vPhone, x.vAddr, x.vItem, x.vQty, x.vWeight].map(function (c) { return String(c || '').replace(/[\t\n]+/g, ' '); }).join('\t'); }).join('\n');
        navigator.clipboard.writeText(tsv).then(function () { toast('Đã sao chép ' + rows.length + ' dòng. Dán vào Excel hoặc file Viettel Post.', 'success'); }, function () { toast('Không sao chép được.', 'error'); });
      });
      $('pcReview').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-rv]'); if (!b) return;
        const rk = b.closest('[data-rk]').dataset.rk;
        if (b.dataset.rv === 'add' && !HOI.lanNua(b, 'Ấn lần nữa để tạo', rk)) return;
        busy(b, true);
        try { await SAVING; const r = await WCB.call('certReviewAct', { rk: rk, act: b.dataset.rv }); toast(r.message, 'success'); await loadPack(); }
        catch (er) { toast(er.message, 'error'); busy(b, false); }
      });

      /* ================= ⚙️ CÀI ĐẶT ================= */
      function drawFiles() {
        $('pcFiles').innerHTML = (CACHE.files || []).map(function (f) {
          return '<div class="pc-file" data-f="' + esc(f.id) + '"><div class="pc-line" style="margin-bottom:8px"><b style="flex:1;min-width:180px" title="' + (f.added ? 'Thêm lúc ' + esc(f.added) + (f.by ? ' · @' + esc(f.by) : '') : '') + '">' + esc(f.name) + '</b>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-a="guide" title="Sửa phần lưu ý và cách tra chứng chỉ trên form">✏️ Hạng Mục</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-a="scan" title="Bấm khi vừa thêm hoặc đổi tên sheet">↻ Quét lại</button>' +
            '<a class="btn btn-ghost btn-sm" href="https://docs.google.com/spreadsheets/d/' + esc(f.id) + '/edit" target="_blank" rel="noopener">Mở file</a>' +
            '<button class="btn btn-danger btn-sm" type="button" data-a="del">Bỏ file</button></div>' +
            ((f.sheets || []).map(function (s) {
              return s.ok ? '<div class="pc-sh' + (s.mode === 'cc' ? ' san' : '') + '"><span>' + esc(s.name) + '</span><span class="pc-note">' + s.count + ' bạn</span><select data-mode="' + esc(s.name) + '" aria-label="Kiểu form của sheet ' + esc(s.name) + '"><option value="">📝 Thường</option><option value="cc"' + (s.mode === 'cc' ? ' selected' : '') + '>🎓 Có sẵn chứng chỉ</option></select></div>'
                : '<div class="pc-note" style="padding:4px 0">⛔ ' + esc(s.name) + ': bỏ qua (' + esc(s.reason || '') + ')</div>';
            }).join('') || '<div class="pc-note">Chưa quét. Bấm ↻ Quét lại.</div>') + '</div>';
        }).join('') || '<div class="pc-note" style="margin-bottom:8px">Chưa có file nào.</div>';
      }
      function closeModal() { ['pcMSet', 'pcMGuide'].forEach(function (id) { $(id).classList.add('hidden'); }); }
      function closeTop() { if (!$('pcMGuide').classList.contains('hidden')) $('pcMGuide').classList.add('hidden'); else closeModal(); }
      ['pcMSet', 'pcMGuide'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === this || e.target.closest('[data-pc-close]')) closeTop(); }); });
      ctx.on(document, 'keydown', function (e) { if (e.key === 'Escape') closeTop(); });
      $('pcSetup').addEventListener('click', function () { $('pcMSet').classList.remove('hidden'); });
      $('pcLink').value = FORM_URL; $('pcLinkOpen').href = FORM_URL;
      $('pcLinkCopy').addEventListener('click', copyLink);
      $('pcNoticeSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu...');
        try { const r = await WCB.call('certCfg', { save: true, notice: $('pcNotice').value }); $('pcNotice').value = r.notice || ''; toast(r.message, 'success'); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });
      function filesChanged(files) { CACHE.files = files; drawFiles(); CACHE.syncAt = 0; if (CACHE.list) loadList(); else drawTabs(); }
      $('pcAdd').addEventListener('click', async function () {
        const url = $('pcUrl').value.trim();
        if (!url) { toast('Vui lòng dán link Google Sheet.', 'error'); return; }
        const b = this; busy(b, true, 'Đang xét từng sheet...');
        try {
          const r = await WCB.call('certAddFile', { url: url });
          $('pcUrl').value = ''; filesChanged(r.files);
          toast(r.message + ' Nhận ' + r.scan.filter(function (s) { return s.ok; }).length + ' sheet học viên.' + (r.guideCreated ? ' Đã tạo thẻ Hạng Mục, bấm ✏️ để điền.' : ''), 'success');
        } catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });
      $('pcFiles').addEventListener('change', async function (e) {
        const s = e.target.closest('[data-mode]'); if (!s) return;
        s.disabled = true;
        try { const r = await WCB.call('certSetSheetMode', { id: s.closest('[data-f]').dataset.f, sheet: s.dataset.mode, mode: s.value }); toast(r.message, 'success'); filesChanged(r.files); }
        catch (er) { toast(er.message, 'error'); drawFiles(); }
      });
      $('pcFiles').addEventListener('click', async function (e) {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        const id = b.closest('[data-f]').dataset.f, f = (CACHE.files || []).find(function (x) { return x.id === id; });
        if (b.dataset.a === 'guide') { openGuide(id, f); return; }
        if (b.dataset.a === 'del' && !await HOI.hoi('Bỏ file "' + (f ? f.name : '') + '" khỏi danh sách?\nHọc viên trong file này sẽ không tra cứu / điền được nữa. File Google Sheet vẫn còn nguyên.')) return;
        busy(b, true);
        try { const r = await WCB.call(b.dataset.a === 'del' ? 'certRemoveFile' : 'certRescan', { id: id }); toast(r.message, 'success'); filesChanged(r.files); }
        catch (er) { toast(er.message, 'error'); busy(b, false); }
      });
      async function openGuide(id, f) {
        GID = id; $('pcGTitle').textContent = '✏️ Hạng Mục · ' + (f ? f.name : '');
        $('pcGA').value = 'Đang tải...'; $('pcGB').value = ''; $('pcGSave').disabled = true;
        $('pcMGuide').classList.remove('hidden');
        try { const g = await WCB.call('certGuide', { id: id }); if (GID !== id) return; $('pcGA').value = (g.a || []).join('\n'); $('pcGB').value = (g.b || []).join('\n'); $('pcGSave').disabled = false; }
        catch (e) { toast(e.message, 'error'); $('pcMGuide').classList.add('hidden'); }
      }
      $('pcGSave').addEventListener('click', async function () {
        const get = function (id) { return $(id).value.split('\n').map(function (x) { return x.trim(); }).filter(String); };
        const b = this; busy(b, true, 'Đang lưu...');
        try { const r = await WCB.call('certSaveGuide', { id: GID, a: get('pcGA'), b: get('pcGB') }); toast(r.message, 'success'); $('pcMGuide').classList.add('hidden'); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });

      /* ================= KHỞI ĐỘNG ================= */
      const pane = $('pcTabs').closest('.vpane');
      draw();
      const ready = Promise.all([loadCfg(), loadPack(), TAB === 'hv' ? loadList() : null]);
      // Chỉ tự lấy form mới khi bạn thật sự mở mục này (không chạy khi web tải ngầm)
      ready.then(function () { if (!pane || !(pane.classList.contains('vbg') || pane.classList.contains('off'))) sync(true); });
      if (ctx.onShow) ctx.onShow(function () { ready.then(function () { sync(true); }); });
    }
  });
})();
