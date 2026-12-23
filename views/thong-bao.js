/*********************************************************
 *  thk | CÔNG VIỆC: 📣 TẠO THÔNG BÁO (gửi nhóm Zalo)  – bản 1.0
 *  Thông báo gồm 5 phần:
 *    1. Tiêu đề   2. Mở đầu   3. 👉 Đăng ký ngay theo khu vực (CỐ ĐỊNH)   4. Ưu đãi   5. Kêu gọi
 *  Phần 1, 2, 4, 5 lấy từ thẻ "TB mẫu" trong dtthk (mỗi phần 50 mẫu).
 *  Sửa mẫu NGAY TRÊN WEB: nút ✏️ trên từng phần (sửa nhanh) hoặc 📝 Quản lý mẫu (sửa cả bộ).
 *  Khu vực + link đăng ký lấy từ thẻ "TB khu vực" (sửa ngay trên web: nút ⚙️ Khu vực & link).
 *  Các bước trên web: ① Chọn khu vực → ② Chọn nội dung → ③ Duyệt rồi sao chép.
 *********************************************************/
(function () {
  const NEED_VERSION = '1.1';     // phiên bản Notice.gs mà trang này cần
  const FIXED = '👉 Đăng ký ngay theo khu vực:';   // ✏️ Có thể sửa: phần 3 cố định
  const PARTS = [                 // ✏️ Có thể sửa: tên hiển thị của từng phần
    { key: 'title', no: 1, name: 'Tiêu đề' },
    { key: 'intro', no: 2, name: 'Mở đầu' },
    { key: 'fixed', no: 3, name: 'Đăng ký theo khu vực' },
    { key: 'gift',  no: 4, name: 'Ưu đãi' },
    { key: 'cta',   no: 5, name: 'Kêu gọi' }
  ];
  const MODES = [                 // Nội dung theo khu vực
    { id: 'link',  label: 'Chỉ link' },
    { id: 'thang', label: 'Theo tháng' },
    { id: 'ngay',  label: 'Theo ngày' },
    { id: 'sapco', label: 'Sắp có' }
  ];
  const STORE = 'thk_tb';

  WCB_VIEW({
    id: 'notice',
    title: 'Tạo thông báo',
    sub: 'Ghép thông báo mở đăng ký thi MOS để gửi nhóm Zalo',
    actions: '<button class="btn btn-ghost btn-sm" id="tbTplBtn" type="button">📝 Quản lý mẫu</button>' +
             '<button class="btn btn-ghost btn-sm" id="tbAreasBtn" type="button">⚙️ Khu vực &amp; link</button>' +
             '<button class="btn btn-ghost btn-sm" id="tbReload" type="button" title="Tải lại mẫu từ Google Sheet">↻ Tải lại mẫu</button>',

    css: `
.tb-grid { display: grid; grid-template-columns: minmax(0, 1fr) 470px; gap: 22px; align-items: start; }
.tb-left { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.tb-card { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 18px 22px 20px; }
.tb-hd { display: flex; align-items: center; gap: 10px; font-size: 17px; font-weight: 700; color: var(--text); margin-bottom: 14px; }
.tb-hd small { font-weight: 400; font-size: 13px; color: var(--text-faint); }
.tb-hd .sp { margin-left: auto; }
.tb-no { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 14px; font-weight: 700; color: #2e2103; background: linear-gradient(135deg, #fbd157, #f1b72c); flex: none; }
.tb-sub { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 700; color: var(--text-soft); margin: 18px 0 10px; text-transform: uppercase; letter-spacing: .04em; }
.tb-sub .sp { margin-left: auto; text-transform: none; letter-spacing: 0; }

/* ① Khu vực */
.tb-areas { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; }
.tb-area { display: flex; gap: 10px; align-items: flex-start; padding: 12px 14px; border: 1px solid var(--k-edge); border-radius: 14px; cursor: pointer; transition: border-color .15s, background .15s; }
.tb-area:hover { border-color: #e8cf8e; }
.tb-area.on { border-color: #e0a21a; background: #fffaf0; box-shadow: 0 0 0 3px rgba(224,162,26,.12); }
.tb-area input { width: 18px; height: 18px; margin-top: 2px; accent-color: #d99a0b; flex: none; }
.tb-area b { display: block; font-size: 15.5px; }
.tb-area .lk { display: block; font: 12px ui-monospace, Consolas, monospace; color: var(--text-faint); word-break: break-all; margin-top: 3px; }
.tb-area .lk.miss { font-family: inherit; font-size: 12.5px; color: #b4232f; font-weight: 700; }

/* ② Nội dung theo khu vực */
.tb-month { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 14.5px; color: var(--text-soft); }
.tb-month input { height: 38px; width: 190px; }
.tb-ao { border: 1px solid var(--k-edge); border-radius: 14px; padding: 12px 14px; margin-bottom: 10px; }
.tb-ao-top { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.tb-ao-top b { min-width: 110px; font-size: 15px; }
.tb-seg { display: inline-flex; background: #f7f4ee; border: 1px solid var(--k-edge); border-radius: 999px; padding: 3px; gap: 2px; }
.tb-seg button { border: 0; background: transparent; font: inherit; font-size: 13.5px; font-weight: 600; color: var(--text-soft); padding: 5px 13px; border-radius: 999px; cursor: pointer; }
.tb-seg button.on { background: #fff; color: #7a4f00; box-shadow: 0 1px 4px rgba(60,48,25,.15); }
.tb-ao-ex { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; font-size: 13.5px; color: var(--text-soft); }
.tb-ao-ex input { height: 34px; width: 170px; }
.tb-chip { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: #7a4f00; background: #fff4d6; border-radius: 999px; padding: 3px 6px 3px 11px; }
.tb-chip button { border: 0; background: rgba(122,79,0,.12); width: 18px; height: 18px; border-radius: 50%; cursor: pointer; font-size: 11px; line-height: 1; color: #7a4f00; }
.tb-ao-prev { margin-top: 8px; font-size: 13px; color: var(--text-faint); }
.tb-none { font-size: 14px; color: var(--text-faint); padding: 6px 0; }

/* ② 5 phần */
.tb-part { border: 1px solid var(--k-edge); border-radius: 14px; padding: 12px 14px; margin-bottom: 10px; }
.tb-part.fixed { background: #faf8f4; border-style: dashed; }
.tb-part-hd { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 700; color: var(--text-soft); }
.tb-part-hd .n { color: #a86b00; }
.tb-part-hd .tb-nav { margin-left: auto; display: flex; align-items: center; gap: 4px; }
.tb-part-hd .tb-nav button { border: 1px solid var(--k-edge); background: #fff; border-radius: 8px; min-width: 30px; height: 28px; cursor: pointer; font: inherit; font-size: 13px; font-weight: 700; color: var(--text-soft); }
.tb-part-hd .tb-nav button:hover { border-color: #e0a21a; color: #7a4f00; }
.tb-part-hd .tb-nav select { height: 28px; border: 1px solid var(--k-edge); border-radius: 8px; font: inherit; font-size: 13px; padding: 0 4px; background: #fff; }
.tb-part-tx { margin-top: 8px; font-size: 15px; line-height: 1.55; color: var(--text); white-space: pre-wrap; }

/* ③ Duyệt */
.tb-right { position: sticky; top: 12px; }
.tb-phone { margin-top: 14px; border-radius: 22px; background: #e9eef5; border: 1px solid #dde3ec; overflow: hidden; }
.tb-phone-hd { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: #0068ff; color: #fff; font-family: system-ui, Arial, sans-serif; font-size: 14px; font-weight: 600; }
.tb-phone-hd i { width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,.25); display: grid; place-items: center; font-style: normal; }
.tb-phone-bd { padding: 14px; max-height: calc(100vh - 360px); min-height: 260px; overflow-y: auto; }
.tb-bubble { background: #fff; border-radius: 14px; padding: 12px 14px; font-family: system-ui, 'Segoe UI', Arial, sans-serif; font-size: 14.5px; line-height: 1.5; color: #081c36; white-space: pre-wrap; word-break: break-word; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
.tb-bubble.ph { color: #7a8699; text-align: center; padding: 40px 14px; }
.tb-bubble a { color: #0068ff; }
.tb-warn { margin-top: 12px; font-size: 13.5px; line-height: 1.5; }
.tb-warn div { padding: 8px 12px; border-radius: 10px; background: #fff4d6; color: #7a4f00; margin-bottom: 6px; }
.tb-warn div.bad { background: #fdecee; color: #b4232f; }
.tb-btns { display: flex; gap: 10px; margin-top: 14px; }
.tb-btns .btn { flex: 1; justify-content: center; height: 46px; font-size: 15px; }
.tb-count { text-align: right; font-size: 12.5px; color: var(--text-faint); margin-top: 8px; }

/* Sửa nhanh 1 mẫu */
.tb-part-hd .tb-nav .ed { min-width: auto; padding: 0 9px; }
.tb-edit { margin-top: 8px; }
.tb-edit textarea, .tb-ti textarea { width: 100%; min-height: 76px; resize: vertical; font: inherit; font-size: 15px; line-height: 1.5; padding: 10px 12px; border: 1px solid #e0a21a; border-radius: 12px; outline: none; box-shadow: 0 0 0 3px rgba(224,162,26,.14); background: #fff; color: var(--text); }
.tb-edit-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 8px; font-size: 12.5px; color: var(--text-faint); }
.tb-edit-bar .sp { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }

/* Cửa sổ quản lý mẫu */
.tb-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
.tb-tabs button { border: 1px solid var(--k-edge); background: #fff; border-radius: 999px; padding: 6px 14px; font: inherit; font-size: 14px; font-weight: 700; color: var(--text-soft); cursor: pointer; }
.tb-tabs button.on { background: #fff4d6; border-color: #e0a21a; color: #7a4f00; }
.tb-ttool { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
.tb-ttool input.input { height: 36px; flex: 1; min-width: 180px; }
.tb-tlist { max-height: 52vh; overflow-y: auto; padding-right: 4px; }
.tb-ti { display: grid; grid-template-columns: 22px 30px minmax(0, 1fr) 36px; gap: 8px; align-items: start; margin-bottom: 8px; border-radius: 12px; }
.tb-ti > input { width: 17px; height: 17px; margin-top: 12px; accent-color: #d99a0b; cursor: pointer; }
.tb-ti.sel textarea { border-color: #e88; background: #fff7f7; }
.tb-tall { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; color: var(--text-soft); cursor: pointer; white-space: nowrap; }
.tb-tall input { width: 17px; height: 17px; accent-color: #d99a0b; }
.tb-ttool .sp { flex: 1; }
.tb-tdelsel:not(:disabled) { color: #b4232f; border-color: #f0b9bf; }
.tb-bulk { border: 1px dashed #e0a21a; border-radius: 14px; padding: 12px; margin-bottom: 12px; background: #fffaf0; }
.tb-bulk textarea, .tb-ttext { width: 100%; resize: vertical; font: inherit; font-size: 14.5px; line-height: 1.55; padding: 10px 12px; border: 1px solid var(--k-edge); border-radius: 12px; outline: none; background: #fff; color: var(--text); }
.tb-bulk textarea { min-height: 150px; }
.tb-ttext { min-height: 52vh; }
.tb-bulk textarea:focus, .tb-ttext:focus { border-color: #e0a21a; box-shadow: 0 0 0 3px rgba(224,162,26,.14); }
.tb-tinfo { margin-right: auto; font-size: 13px; color: var(--text-faint); align-self: center; }
.tb-tinfo.dirty { color: #b4232f; }
.tb-ti .no { font-size: 13px; font-weight: 700; color: #a86b00; padding-top: 10px; text-align: right; }
.tb-ti textarea { min-height: 58px; font-size: 14.5px; border-color: var(--k-edge); box-shadow: none; }
.tb-ti textarea:focus { border-color: #e0a21a; box-shadow: 0 0 0 3px rgba(224,162,26,.14); }
.tb-ti button { border: 1px solid var(--k-edge); background: #fff; border-radius: 10px; height: 36px; cursor: pointer; }
.tb-ti button:hover { border-color: #e88; }
.tb-tnote { font-size: 12.5px; color: var(--text-faint); margin-top: 8px; }

/* Cửa sổ sửa khu vực */
.tb-mrow { display: grid; grid-template-columns: 170px minmax(0, 1fr) 36px; gap: 8px; margin-bottom: 8px; }
.tb-mrow input { height: 38px; }
.tb-mrow button { border: 1px solid var(--k-edge); background: #fff; border-radius: 10px; cursor: pointer; }
.tb-mhd { display: grid; grid-template-columns: 170px minmax(0, 1fr) 36px; gap: 8px; font-size: 12.5px; font-weight: 700; color: var(--text-faint); margin-bottom: 6px; }

@media (max-width: 1250px) { .tb-grid { grid-template-columns: minmax(0, 1fr); } .tb-right { position: static; } .tb-phone-bd { max-height: none; } }
@media (max-width: 700px) { .tb-card { padding: 16px; } .tb-seg button { padding: 5px 9px; white-space: nowrap; font-size: 13px; } .tb-part-hd { flex-wrap: wrap; } .tb-part-hd .tb-nav { margin-left: 0; width: 100%; } .tb-hd { flex-wrap: wrap; } .tb-mrow, .tb-mhd { grid-template-columns: 1fr 36px; } .tb-mrow .lkin { grid-column: 1 / 2; } .tb-mhd span:nth-child(2) { display: none; } }
`,

    html: `
<div class="alert alert-error hidden" id="tbErr"></div>
<div class="tb-grid" id="tbMain">
  <div class="tb-left">
    <!-- ① KHU VỰC -->
    <section class="tb-card">
      <div class="tb-hd"><span class="tb-no">1</span> Chọn khu vực <small>link đăng ký lấy sẵn</small>
        <button class="btn btn-ghost btn-sm sp" id="tbAreasBtn2" type="button">✏️ Sửa link</button></div>
      <div class="tb-areas" id="tbAreas"><div class="tb-none">Đang tải…</div></div>
    </section>

    <!-- ② NỘI DUNG -->
    <section class="tb-card">
      <div class="tb-hd"><span class="tb-no">2</span> Chọn nội dung</div>
      <div class="tb-month">📅 Tháng thi ghi trên tiêu đề: <input class="input" type="month" id="tbMonth"> <span id="tbMonthTx" style="font-weight:700;color:#7a4f00"></span></div>

      <div class="tb-sub">Nội dung theo khu vực</div>
      <div id="tbAreaOpts"></div>

      <div class="tb-sub">5 phần của thông báo
        <button class="btn btn-ghost btn-sm sp" id="tbShuffle" type="button">🎲 Trộn ngẫu nhiên</button></div>
      <div id="tbParts"></div>
    </section>
  </div>

  <!-- ③ DUYỆT -->
  <aside class="tb-right">
    <section class="tb-card">
      <div class="tb-hd"><span class="tb-no">3</span> Duyệt &amp; sao chép</div>
      <button class="btn btn-primary" id="tbReview" type="button" style="width:100%;justify-content:center;height:46px;font-size:15px">👁 Duyệt nội dung</button>
      <div class="tb-phone">
        <div class="tb-phone-hd"><i>👥</i> Nhóm Zalo · xem trước</div>
        <div class="tb-phone-bd"><div class="tb-bubble ph" id="tbPreview">Bấm <b>👁 Duyệt nội dung</b> để xem tin nhắn trước khi sao chép.</div></div>
      </div>
      <div class="tb-warn" id="tbWarn"></div>
      <div class="tb-btns"><button class="btn btn-primary" id="tbCopy" type="button" disabled>📋 Sao chép tin nhắn</button></div>
      <div class="tb-count" id="tbCount"></div>
    </section>
  </aside>
</div>

<!-- Cửa sổ: quản lý mẫu (xóa hàng loạt, thêm hàng loạt, sửa cả bộ dạng văn bản) -->
<div class="modal-backdrop hidden" id="tbMTpl">
  <div class="modal glass" style="max-width:960px">
    <h3>📝 Quản lý mẫu thông báo</h3>
    <div class="tb-tabs" id="tbTTabs"></div>

    <!-- Dạng từng mẫu -->
    <div id="tbTListView">
      <div class="tb-ttool">
        <input class="input" id="tbTQ" placeholder="🔍 Tìm trong mẫu… (chọn tất cả chỉ chọn mẫu đang hiện)" autocomplete="off">
        <label class="tb-tall"><input type="checkbox" id="tbTAll"> Chọn tất cả</label>
        <button class="btn btn-ghost btn-sm tb-tdelsel" id="tbTDelSel" type="button" disabled>🗑 Xóa đã chọn</button>
      </div>
      <div class="tb-ttool">
        <button class="btn btn-ghost btn-sm" id="tbTAdd" type="button">➕ Thêm 1 mẫu</button>
        <button class="btn btn-ghost btn-sm" id="tbTBulkBtn" type="button">📥 Thêm hàng loạt</button>
        <button class="btn btn-ghost btn-sm" id="tbTIns" type="button" title="Chèn {THANG} vào chỗ đang gõ">＋ {THANG}</button>
        <span class="sp"></span>
        <button class="btn btn-ghost btn-sm" id="tbTToText" type="button">📄 Sửa cả bộ dạng văn bản</button>
        <button class="btn btn-ghost btn-sm" id="tbTReset" type="button">↺ Khôi phục mẫu gốc</button>
      </div>
      <div class="tb-bulk hidden" id="tbTBulk">
        <textarea id="tbTBulkTx" placeholder="Dán nhiều mẫu vào đây – MỖI DÒNG LÀ 1 MẪU.&#10;(Mẫu nào dài nhiều dòng thì để 1 dòng trống giữa các mẫu.)"></textarea>
        <div class="tb-edit-bar"><span id="tbTBulkN">→ 0 mẫu</span><span class="sp">
          <button class="btn btn-ghost btn-sm" type="button" id="tbTBulkCancel">Hủy</button>
          <button class="btn btn-primary btn-sm" type="button" id="tbTBulkAdd">➕ Thêm vào danh sách</button></span></div>
      </div>
      <div class="tb-tlist" id="tbTList"></div>
    </div>

    <!-- Dạng văn bản: sửa / thay toàn bộ -->
    <div id="tbTTextView" class="hidden">
      <div class="tb-ttool">
        <button class="btn btn-ghost btn-sm" id="tbTToList" type="button">🧩 Về dạng từng mẫu</button>
        <button class="btn btn-ghost btn-sm" id="tbTClear" type="button">🧹 Xóa trắng</button>
        <button class="btn btn-ghost btn-sm" id="tbTIns2" type="button">＋ {THANG}</button>
        <span class="sp"></span><b id="tbTTextN" style="font-size:13.5px;color:#7a4f00"></b>
      </div>
      <textarea id="tbTText" class="tb-ttext" spellcheck="false"></textarea>
    </div>

    <div class="tb-tnote">MỖI DÒNG LÀ 1 MẪU (mẫu nhiều dòng: để 1 dòng trống giữa các mẫu). Gõ <b>{THANG}</b> ở chỗ cần ghi tháng thi. Mọi thay đổi chỉ ghi vào Google Sheet khi bấm <b>✔ Lưu phần này</b>.</div>
    <div class="modal-actions">
      <span id="tbTInfo" class="tb-tinfo"></span>
      <button class="btn btn-ghost" type="button" id="tbTClose">Đóng</button>
      <button class="btn btn-primary" type="button" id="tbTSave">✔ Lưu phần này</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: khu vực & link đăng ký -->
<div class="modal-backdrop hidden" id="tbMAreas">
  <div class="modal glass" style="max-width:760px">
    <h3>⚙️ Khu vực &amp; link đăng ký</h3>
    <p style="font-size:13.5px;color:var(--text-soft);margin:-8px 0 14px">Lưu vào thẻ "TB khu vực" trong Google Sheet. Lần sau tạo thông báo, link tự điền sẵn.</p>
    <div class="tb-mhd"><span>Khu vực</span><span>Link đăng ký</span><span></span></div>
    <div id="tbMRows"></div>
    <button class="btn btn-ghost btn-sm" id="tbMAdd" type="button">➕ Thêm khu vực</button>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" id="tbMClose">Hủy</button>
      <button class="btn btn-primary" type="button" id="tbMSave">✔ Lưu</button>
    </div>
  </div>
</div>
`,

    mount: function (ctx) {
      const esc = ctx.esc || WCB_LAYOUT.esc;
      const $ = function (id) { return document.getElementById(id); };
      let DATA = null;          // { templates, areas }
      let ST = loadState();     // lựa chọn của người dùng (trình duyệt nhớ)
      let REVIEWED = '';        // nội dung đã duyệt

      /* ---------- Lưu / đọc lựa chọn ---------- */
      function nextMonth() {
        const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      }
      function loadState() {
        let s = null;
        try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* bỏ qua */ }
        s = s || {};
        s.sel = Array.isArray(s.sel) ? s.sel : null;
        const d = new Date(), thisMonth = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
        s.month = /^\d{4}-\d{2}$/.test(s.month || '') && s.month >= thisMonth ? s.month : nextMonth();   // tháng đã qua thì tự chuyển sang tháng sau
        s.opt = s.opt || {};
        s.idx = s.idx || {};
        return s;
      }
      function saveState() { try { localStorage.setItem(STORE, JSON.stringify(ST)); } catch (e) { /* bỏ qua */ } }

      /* ---------- Định dạng ---------- */
      function monthTx(ym) { const p = String(ym || '').split('-'); return p.length === 2 ? p[1] + '/' + p[0] : ''; }
      function datesTx(list) {
        const sorted = list.slice().sort();
        const groups = [];
        sorted.forEach(function (d) {
          const p = d.split('-'), key = p[1] + '/' + p[0];
          let g = groups[groups.length - 1];
          if (!g || g.key !== key) { g = { key: key, mm: p[1], days: [] }; groups.push(g); }
          g.days.push(p[2]);
        });
        return groups.map(function (g) { return g.days.join(', ') + '/' + g.mm; }).join(' và ');
      }
      function fill(t) { return String(t || '').replace(/\{THANG\}/g, monthTx(ST.month)); }

      /* ---------- ① Khu vực ---------- */
      function areas() { return (DATA && DATA.areas) || []; }
      function selected() { return areas().filter(function (a) { return ST.sel.indexOf(a.name) >= 0; }); }
      function optOf(name) {
        const o = ST.opt[name] || (ST.opt[name] = { mode: 'link', month: '', dates: [] });
        if (!Array.isArray(o.dates)) o.dates = [];
        return o;
      }
      function drawAreas() {
        if (!ST.sel) ST.sel = areas().map(function (a) { return a.name; });
        ST.sel = ST.sel.filter(function (n) { return areas().some(function (a) { return a.name === n; }); });
        $('tbAreas').innerHTML = areas().map(function (a) {
          const on = ST.sel.indexOf(a.name) >= 0;
          return '<label class="tb-area' + (on ? ' on' : '') + '"><input type="checkbox" data-area="' + esc(a.name) + '"' + (on ? ' checked' : '') + '>' +
            '<span><b>📍 ' + esc(a.name) + '</b>' + (a.link ? '<span class="lk">' + esc(a.link.replace(/^https?:\/\//, '')) + '</span>' : '<span class="lk miss">⚠️ Chưa có link – bấm ✏️ Sửa link</span>') + '</span></label>';
        }).join('') || '<div class="tb-none">Chưa có khu vực. Bấm ✏️ Sửa link để thêm.</div>';
      }
      $('tbAreas').addEventListener('change', function (e) {
        const cb = e.target.closest('[data-area]'); if (!cb) return;
        const n = cb.dataset.area;
        ST.sel = ST.sel.filter(function (x) { return x !== n; });
        if (cb.checked) ST.sel.push(n);
        changed(); drawAreas(); drawAreaOpts();
      });

      /* ---------- ② Nội dung theo khu vực ---------- */
      function areaExtra(a) {
        const o = optOf(a.name);
        if (o.mode === 'thang') return ' (thi tháng ' + monthTx(o.month || ST.month) + ')';
        if (o.mode === 'ngay') return o.dates.length ? ' (thi ngày ' + datesTx(o.dates) + ')' : '';
        if (o.mode === 'sapco') return ' (lịch thi sắp có)';
        return '';
      }
      function areaLine(a) { return '📍 ' + a.name + areaExtra(a) + ': ' + (a.link || '[chưa có link]'); }
      function drawAreaOpts() {
        const list = selected();
        $('tbAreaOpts').innerHTML = list.length ? list.map(function (a) {
          const o = optOf(a.name);
          let ex = '';
          if (o.mode === 'thang') ex = '<div class="tb-ao-ex">Tháng thi: <input class="input" type="month" data-amonth="' + esc(a.name) + '" value="' + esc(o.month || ST.month) + '"></div>';
          if (o.mode === 'ngay') ex = '<div class="tb-ao-ex">Ngày thi: <input class="input" type="date" data-adate="' + esc(a.name) + '">' +
            '<button class="btn btn-ghost btn-sm" type="button" data-aadd="' + esc(a.name) + '">＋ Thêm ngày</button>' +
            o.dates.slice().sort().map(function (d) { const p = d.split('-'); return '<span class="tb-chip">' + p[2] + '/' + p[1] + '<button type="button" data-adel="' + esc(a.name) + '" data-d="' + d + '" title="Bỏ ngày này">✕</button></span>'; }).join('') +
            (o.dates.length ? '' : '<span style="color:#b4232f">← chọn ít nhất 1 ngày</span>') + '</div>';
          return '<div class="tb-ao"><div class="tb-ao-top"><b>📍 ' + esc(a.name) + '</b><span class="tb-seg">' +
            MODES.map(function (m) { return '<button type="button" data-amode="' + esc(a.name) + '" data-m="' + m.id + '"' + (o.mode === m.id ? ' class="on"' : '') + '>' + m.label + '</button>'; }).join('') +
            '</span></div>' + ex + '<div class="tb-ao-prev">→ ' + esc(areaLine(a)) + '</div></div>';
        }).join('') : '<div class="tb-none">Chọn ít nhất 1 khu vực ở bước ①.</div>';
        drawParts();
      }
      $('tbAreaOpts').addEventListener('click', function (e) {
        const m = e.target.closest('[data-amode]');
        if (m) { optOf(m.dataset.amode).mode = m.dataset.m; changed(); drawAreaOpts(); return; }
        const add = e.target.closest('[data-aadd]');
        if (add) {
          const inp = document.querySelector('[data-adate="' + CSS.escape(add.dataset.aadd) + '"]');
          const v = inp && inp.value;
          if (!v) { ctx.toast('Chọn ngày trong ô lịch trước rồi bấm ＋ Thêm ngày.', 'error'); return; }
          const o = optOf(add.dataset.aadd);
          if (o.dates.indexOf(v) < 0) o.dates.push(v);
          changed(); drawAreaOpts(); return;
        }
        const del = e.target.closest('[data-adel]');
        if (del) { const o = optOf(del.dataset.adel); o.dates = o.dates.filter(function (d) { return d !== del.dataset.d; }); changed(); drawAreaOpts(); }
      });
      $('tbAreaOpts').addEventListener('change', function (e) {
        const mi = e.target.closest('[data-amonth]');
        if (mi) { optOf(mi.dataset.amonth).month = mi.value; changed(); drawAreaOpts(); return; }
        const di = e.target.closest('[data-adate]');   // chọn ngày xong là tự thêm luôn
        if (di && di.value) { const o = optOf(di.dataset.adate); if (o.dates.indexOf(di.value) < 0) o.dates.push(di.value); changed(); drawAreaOpts(); }
      });

      $('tbMonth').addEventListener('change', function () {
        if (!this.value) return;
        ST.month = this.value; $('tbMonthTx').textContent = '→ ' + monthTx(ST.month);
        changed(); drawAreaOpts();
      });

      /* ---------- ② 5 phần ---------- */
      function pool(k) { return (DATA && DATA.templates && DATA.templates[k]) || []; }
      function idx(k) {
        const n = pool(k).length;
        if (!n) return -1;
        let i = ST.idx[k];
        if (typeof i !== 'number' || i < 0 || i >= n) i = ST.idx[k] = 0;
        return i;
      }
      function partText(k) {
        if (k === 'fixed') return FIXED + '\n' + (selected().map(areaLine).join('\n') || '(chưa chọn khu vực)');
        const i = idx(k);
        return i < 0 ? '' : fill(pool(k)[i]);
      }
      function drawParts() {
        $('tbParts').innerHTML = PARTS.map(function (p) {
          if (p.key === 'fixed') {
            return '<div class="tb-part fixed"><div class="tb-part-hd"><span class="n">Phần ' + p.no + '</span> · ' + p.name + ' <span style="font-weight:400">🔒 cố định, tự ghép link</span></div>' +
              '<div class="tb-part-tx">' + esc(partText('fixed')) + '</div></div>';
          }
          const n = pool(p.key).length, i = idx(p.key);
          let opts = '';
          for (let j = 0; j < n; j++) opts += '<option value="' + j + '"' + (j === i ? ' selected' : '') + '>Mẫu ' + (j + 1) + '</option>';
          return '<div class="tb-part"><div class="tb-part-hd"><span class="n">Phần ' + p.no + '</span> · ' + p.name +
            '<span class="tb-nav">' + (n ? '<button type="button" data-prev="' + p.key + '" title="Mẫu trước">◀</button>' +
            '<select data-pick="' + p.key + '" title="Chọn mẫu">' + opts + '</select><span style="font-weight:400;color:var(--text-faint)">/' + n + '</span>' +
            '<button type="button" data-next="' + p.key + '" title="Mẫu sau">▶</button>' +
            '<button type="button" data-rand="' + p.key + '" title="Chọn ngẫu nhiên">🎲</button>' : '') +
            '<button type="button" class="ed" data-edit="' + p.key + '" title="Sửa mẫu đang chọn">✏️ Sửa</button>' +
            '<button type="button" class="ed" data-new="' + p.key + '" title="Viết thêm mẫu mới">➕</button></span></div>' +
            (EDIT && EDIT.key === p.key ? editorHtml(p.key) :
            '<div class="tb-part-tx">' + (n ? esc(partText(p.key)) : '<span style="color:#b4232f">Phần này chưa có mẫu – bấm ➕ để viết mẫu đầu tiên.</span>') + '</div>') + '</div>';
        }).join('');
      }
      /* ---------- Sửa nhanh 1 mẫu ngay trên phần ---------- */
      let EDIT = null;   // { key, isNew }
      function editorHtml(k) {
        const raw = EDIT.text != null ? EDIT.text : (EDIT.isNew ? '' : (pool(k)[idx(k)] || ''));
        return '<div class="tb-edit"><textarea id="tbEditTx" maxlength="1500" placeholder="Viết nội dung mẫu… (gõ {THANG} để chèn tháng thi)">' + esc(raw) + '</textarea>' +
          '<div class="tb-edit-bar">' + (EDIT.isNew ? '➕ Mẫu mới sẽ thêm vào cuối danh sách' : '✏️ Đang sửa Mẫu ' + (idx(k) + 1)) +
          '<span class="sp"><button class="btn btn-ghost btn-sm" type="button" data-ins>＋ {THANG}</button>' +
          (EDIT.isNew ? '' : '<button class="btn btn-ghost btn-sm" type="button" data-delone title="Xóa mẫu này">🗑 Xóa mẫu</button>') +
          '<button class="btn btn-ghost btn-sm" type="button" data-cancel>Hủy</button>' +
          '<button class="btn btn-primary btn-sm" type="button" data-saveone>💾 Lưu</button></span></div></div>';
      }
      function insertAt(ta, text) {
        if (!ta) return;
        const a = ta.selectionStart, b = ta.selectionEnd;
        ta.value = ta.value.slice(0, a) + text + ta.value.slice(b);
        ta.focus(); ta.selectionStart = ta.selectionEnd = a + text.length;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
      async function savePart(k, items, okMsg) {
        const res = await WCB.call('noticeSaveTemplates', { part: k, items: items });
        DATA.templates = res.templates;
        ctx.toast(okMsg || 'Đã lưu mẫu.', 'success');
      }
      $('tbParts').addEventListener('input', function (e) { if (EDIT && e.target.id === 'tbEditTx') EDIT.text = e.target.value; });
      $('tbParts').addEventListener('click', async function (e) {
        const ed = e.target.closest('[data-edit],[data-new]');
        if (ed) {
          const k = ed.dataset.edit || ed.dataset.new;
          if (ed.dataset.edit && !pool(k).length) { EDIT = { key: k, isNew: true }; }
          else EDIT = { key: k, isNew: !!ed.dataset.new };
          drawParts(); const ta = $('tbEditTx'); if (ta) { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; }
          return;
        }
        if (!EDIT) return;
        if (e.target.closest('[data-ins]')) { insertAt($('tbEditTx'), '{THANG}'); return; }
        if (e.target.closest('[data-cancel]')) { EDIT = null; drawParts(); return; }
        const k = EDIT.key, list = pool(k).slice();
        const btn = e.target.closest('[data-saveone],[data-delone]'); if (!btn) return;
        if (btn.dataset.delone !== undefined) {
          if (!await HOI.hoi('Xóa Mẫu ' + (idx(k) + 1) + ' khỏi phần này?')) return;
          list.splice(idx(k), 1);
        } else {
          const t = $('tbEditTx').value.trim();
          if (!t) { ctx.toast('Nội dung mẫu đang trống.', 'error'); return; }
          if (EDIT.isNew) list.push(t); else list[idx(k)] = t;
        }
        btn.disabled = true;
        try {
          await savePart(k, list, btn.dataset.delone !== undefined ? 'Đã xóa mẫu.' : (EDIT.isNew ? 'Đã thêm mẫu mới (Mẫu ' + list.length + ').' : 'Đã lưu mẫu.'));
          if (EDIT.isNew && btn.dataset.saveone !== undefined) ST.idx[k] = list.length - 1;
          EDIT = null; changed(); drawParts();
        } catch (err) { ctx.toast(err.message, 'error'); btn.disabled = false; }
      });

      /* ---------- Quản lý mẫu: xóa hàng loạt, thêm hàng loạt, sửa cả bộ ---------- */
      let TTAB = 'title', TDIRTY = false, TTEXT = false;
      const VAR_PARTS = PARTS.filter(function (p) { return p.key !== 'fixed'; });
      // Tách văn bản thành danh sách mẫu: mỗi dòng 1 mẫu; nếu có dòng trống thì dòng trống là ranh giới
      function splitItems(t) {
        t = String(t || '').replace(/\r\n?/g, '\n').trim();
        if (!t) return [];
        const parts = /\n[ \t]*\n/.test(t) ? t.split(/\n[ \t]*\n+/) : t.split('\n');
        return parts.map(function (x) { return x.trim(); }).filter(Boolean);
      }
      function joinItems(list) {
        return list.join(list.some(function (x) { return x.indexOf('\n') >= 0; }) ? '\n\n' : '\n');
      }
      function tItem(t, i) {
        return '<div class="tb-ti"><input type="checkbox" data-tsel title="Chọn mẫu này"><span class="no">' + (i + 1) + '</span>' +
          '<textarea maxlength="1500" data-ti>' + esc(t) + '</textarea><button type="button" data-tdel title="Xóa mẫu này">🗑</button></div>';
      }
      function listItems() {
        return Array.prototype.map.call($('tbTList').querySelectorAll('[data-ti]'), function (t) { return t.value.trim(); }).filter(Boolean);
      }
      function curItems() { return TTEXT ? splitItems($('tbTText').value) : listItems(); }
      function tRenum() { Array.prototype.forEach.call($('tbTList').children, function (r, i) { r.querySelector('.no').textContent = i + 1; }); }
      function tInfo() {
        const n = curItems().length, before = pool(TTAB).length;
        $('tbTInfo').innerHTML = n + ' mẫu' + (TDIRTY ? ' <b>· chưa lưu</b> (trước đó ' + before + ')' : '');
        $('tbTInfo').classList.toggle('dirty', TDIRTY);
        if (TTEXT) $('tbTTextN').textContent = '→ ' + n + ' mẫu';
        const sel = $('tbTList').querySelectorAll('[data-tsel]:checked').length;
        $('tbTDelSel').disabled = !sel;
        $('tbTDelSel').textContent = '🗑 Xóa đã chọn' + (sel ? ' (' + sel + ')' : '');
        Array.prototype.forEach.call($('tbTList').children, function (r) { r.classList.toggle('sel', r.querySelector('[data-tsel]').checked); });
      }
      function dirty() { TDIRTY = true; tInfo(); }
      function setMode(text) {
        if (text === TTEXT) return;
        if (text) $('tbTText').value = joinItems(listItems());
        else { $('tbTList').innerHTML = splitItems($('tbTText').value).map(tItem).join(''); $('tbTAll').checked = false; $('tbTQ').value = ''; }
        TTEXT = text;
        $('tbTListView').classList.toggle('hidden', text);
        $('tbTTextView').classList.toggle('hidden', !text);
        if (text) $('tbTText').focus();
        tInfo();
      }
      function tDraw() {
        $('tbTTabs').innerHTML = VAR_PARTS.map(function (p) {
          return '<button type="button" data-ttab="' + p.key + '"' + (p.key === TTAB ? ' class="on"' : '') + '>Phần ' + p.no + ' · ' + p.name + ' (' + pool(p.key).length + ')</button>';
        }).join('');
        $('tbTList').innerHTML = pool(TTAB).map(tItem).join('');
        $('tbTText').value = joinItems(pool(TTAB));
        $('tbTQ').value = ''; $('tbTAll').checked = false;
        $('tbTBulk').classList.add('hidden'); $('tbTBulkTx').value = '';
        TDIRTY = false; tInfo();
      }
      function tOpen() { if (!DATA) return; TTEXT = false; $('tbTListView').classList.remove('hidden'); $('tbTTextView').classList.add('hidden'); tDraw(); $('tbMTpl').classList.remove('hidden'); }
      async function tClose() {
        if (TDIRTY && !await HOI.hoi('Có thay đổi chưa lưu. Vẫn đóng?')) return;
        $('tbMTpl').classList.add('hidden');
      }
      $('tbTplBtn').addEventListener('click', tOpen);
      $('tbTClose').addEventListener('click', tClose);
      $('tbMTpl').addEventListener('click', function (e) { if (e.target === this) tClose(); });
      $('tbTTabs').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-ttab]'); if (!b || b.dataset.ttab === TTAB) return;
        if (TDIRTY && !await HOI.hoi('Phần này có thay đổi chưa lưu. Chuyển phần khác sẽ bỏ thay đổi?')) return;
        TTAB = b.dataset.ttab; tDraw();
        if (TTEXT) $('tbTText').value = joinItems(pool(TTAB));
      });

      // Dạng từng mẫu
      $('tbTList').addEventListener('input', function (e) { if (e.target.matches('[data-ti]')) dirty(); });
      $('tbTList').addEventListener('change', function (e) { if (e.target.matches('[data-tsel]')) tInfo(); });
      $('tbTList').addEventListener('click', function (e) {
        const b = e.target.closest('[data-tdel]'); if (!b) return;
        b.parentNode.remove(); tRenum(); dirty();
      });
      function visibleRows() { return Array.prototype.filter.call($('tbTList').children, function (r) { return r.style.display !== 'none'; }); }
      $('tbTAll').addEventListener('change', function () {
        const on = this.checked;
        Array.prototype.forEach.call($('tbTList').children, function (r) { r.querySelector('[data-tsel]').checked = false; });
        visibleRows().forEach(function (r) { r.querySelector('[data-tsel]').checked = on; });
        tInfo();
      });
      $('tbTDelSel').addEventListener('click', async function () {
        const rows = Array.prototype.filter.call($('tbTList').children, function (r) { return r.querySelector('[data-tsel]').checked; });
        if (!rows.length) return;
        if (!await HOI.hoi('Xóa ' + rows.length + ' mẫu đã chọn?\n(Chỉ ghi vào Google Sheet khi bấm ✔ Lưu phần này.)')) return;
        rows.forEach(function (r) { r.remove(); });
        $('tbTAll').checked = false; tRenum(); dirty();
        ctx.toast('Đã xóa ' + rows.length + ' mẫu khỏi danh sách. Bấm ✔ Lưu phần này để ghi lại.', 'success');
      });
      let LAST_TA = null;
      $('tbTList').addEventListener('focusin', function (e) { if (e.target.matches('[data-ti]')) LAST_TA = e.target; });
      $('tbTIns').addEventListener('click', function () {
        if (!LAST_TA || !document.body.contains(LAST_TA)) { ctx.toast('Bấm vào ô mẫu cần chèn trước.', 'error'); return; }
        insertAt(LAST_TA, '{THANG}');
      });
      $('tbTAdd').addEventListener('click', function () {
        $('tbTQ').value = ''; filterT();
        $('tbTList').insertAdjacentHTML('beforeend', tItem('', $('tbTList').children.length));
        const ta = $('tbTList').lastElementChild.querySelector('textarea');
        ta.scrollIntoView({ block: 'center' }); ta.focus(); dirty();
      });
      function filterT() {
        const q = $('tbTQ').value.trim().toLowerCase();
        Array.prototype.forEach.call($('tbTList').children, function (r) {
          r.style.display = !q || r.querySelector('textarea').value.toLowerCase().indexOf(q) >= 0 ? '' : 'none';
        });
        $('tbTAll').checked = false;
        Array.prototype.forEach.call($('tbTList').children, function (r) { r.querySelector('[data-tsel]').checked = false; });
        tInfo();
      }
      $('tbTQ').addEventListener('input', filterT);

      // Thêm hàng loạt
      $('tbTBulkBtn').addEventListener('click', function () {
        const box = $('tbTBulk'); box.classList.toggle('hidden');
        if (!box.classList.contains('hidden')) $('tbTBulkTx').focus();
      });
      $('tbTBulkTx').addEventListener('input', function () { $('tbTBulkN').textContent = '→ ' + splitItems(this.value).length + ' mẫu'; });
      $('tbTBulkCancel').addEventListener('click', function () { $('tbTBulkTx').value = ''; $('tbTBulkN').textContent = '→ 0 mẫu'; $('tbTBulk').classList.add('hidden'); });
      $('tbTBulkAdd').addEventListener('click', function () {
        const add = splitItems($('tbTBulkTx').value);
        if (!add.length) { ctx.toast('Chưa có mẫu nào để thêm.', 'error'); return; }
        $('tbTQ').value = ''; filterT();
        const start = $('tbTList').children.length;
        $('tbTList').insertAdjacentHTML('beforeend', add.map(function (t, i) { return tItem(t, start + i); }).join(''));
        $('tbTBulkTx').value = ''; $('tbTBulkN').textContent = '→ 0 mẫu'; $('tbTBulk').classList.add('hidden');
        $('tbTList').lastElementChild.scrollIntoView({ block: 'end' });
        dirty();
        ctx.toast('Đã thêm ' + add.length + ' mẫu vào danh sách. Bấm ✔ Lưu phần này để ghi lại.', 'success');
      });

      // Dạng văn bản (sửa / thay toàn bộ)
      $('tbTToText').addEventListener('click', function () { setMode(true); });
      $('tbTToList').addEventListener('click', function () { setMode(false); });
      $('tbTText').addEventListener('input', dirty);
      $('tbTClear').addEventListener('click', async function () {
        if ($('tbTText').value.trim() && !await HOI.hoi('Xóa trắng để dán bộ mẫu mới?')) return;
        $('tbTText').value = ''; $('tbTText').focus(); dirty();
      });
      $('tbTIns2').addEventListener('click', function () { insertAt($('tbTText'), '{THANG}'); });

      $('tbTReset').addEventListener('click', async function () {
        const p = VAR_PARTS.filter(function (x) { return x.key === TTAB; })[0];
        if (!await HOI.hoi('Khôi phục 50 mẫu gốc cho "Phần ' + p.no + ' · ' + p.name + '"?\nToàn bộ mẫu hiện tại của phần này sẽ bị thay thế.')) return;
        const btn = this; btn.disabled = true;
        try {
          const res = await WCB.call('noticeResetTemplates', { part: TTAB });
          DATA.templates = res.templates; tDraw(); changed(); drawParts();
          ctx.toast('Đã khôi phục mẫu gốc.', 'success');
        } catch (err) { ctx.toast(err.message, 'error'); }
        btn.disabled = false;
      });
      $('tbTSave').addEventListener('click', async function () {
        const items = curItems();
        if (!items.length && !await HOI.hoi('Phần này sẽ không còn mẫu nào. Vẫn lưu?')) return;
        const btn = this; btn.disabled = true; btn.textContent = 'Đang lưu…';
        try {
          await savePart(TTAB, items, 'Đã lưu ' + items.length + ' mẫu vào Google Sheet.');
          const keepText = TTEXT; tDraw(); if (keepText) $('tbTText').value = joinItems(pool(TTAB));
          EDIT = null; changed(); drawParts();
        } catch (err) { ctx.toast(err.message, 'error'); }
        btn.disabled = false; btn.textContent = '✔ Lưu phần này';
      });

      function rand(k) {
        const n = pool(k).length; if (n < 2) return;
        let j; do { j = Math.floor(Math.random() * n); } while (j === ST.idx[k]);
        ST.idx[k] = j;
      }
      $('tbParts').addEventListener('click', function (e) {
        const b = e.target.closest('[data-prev],[data-next],[data-rand]'); if (!b) return;
        const k = b.dataset.prev || b.dataset.next || b.dataset.rand, n = pool(k).length;
        if (EDIT) EDIT.text = null;   // đổi mẫu khi đang sửa -> sửa mẫu mới chọn
        if (b.dataset.rand) rand(k);
        else ST.idx[k] = (idx(k) + (b.dataset.next ? 1 : n - 1)) % n;
        changed(); drawParts();
      });
      $('tbParts').addEventListener('change', function (e) {
        const s = e.target.closest('[data-pick]'); if (!s) return;
        ST.idx[s.dataset.pick] = +s.value; changed(); drawParts();
      });
      $('tbShuffle').addEventListener('click', function () {
        ['title', 'intro', 'gift', 'cta'].forEach(rand); changed(); drawParts();
        ctx.toast('Đã trộn ngẫu nhiên 4 phần. Bấm 👁 Duyệt để xem.', 'success');
      });

      /* ---------- ③ Duyệt & sao chép ---------- */
      function build() {
        return PARTS.map(function (p) { return partText(p.key); }).filter(Boolean).join('\n\n');
      }
      function problems() {
        const out = [];
        const list = selected();
        if (!list.length) out.push({ bad: true, t: 'Chưa chọn khu vực nào ở bước ①.' });
        list.forEach(function (a) {
          if (!a.link) out.push({ bad: true, t: '📍 ' + a.name + ' chưa có link đăng ký – bấm ⚙️ Khu vực & link để điền.' });
          const o = optOf(a.name);
          if (o.mode === 'ngay' && !o.dates.length) out.push({ bad: true, t: '📍 ' + a.name + ' đang chọn "Theo ngày" nhưng chưa có ngày thi.' });
        });
        return out;
      }
      function changed() {
        saveState();
        if (REVIEWED) {
          $('tbCopy').disabled = true;
          $('tbWarn').innerHTML = '<div>✏️ Nội dung đã thay đổi – bấm <b>👁 Duyệt nội dung</b> lại trước khi sao chép.</div>';
        }
      }
      function linkify(t) {
        return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
      }
      $('tbReview').addEventListener('click', function () {
        if (!DATA) return;
        const msg = build();
        const pr = problems();
        $('tbPreview').classList.remove('ph');
        $('tbPreview').innerHTML = linkify(msg);
        $('tbWarn').innerHTML = pr.map(function (p) { return '<div class="' + (p.bad ? 'bad' : '') + '">⚠️ ' + esc(p.t) + '</div>'; }).join('');
        REVIEWED = msg;
        $('tbCopy').disabled = false;
        $('tbCount').textContent = msg.length + ' ký tự · ' + selected().length + ' khu vực';
        if (window.innerWidth <= 1250) $('tbPreview').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      $('tbCopy').addEventListener('click', function () {
        if (!REVIEWED) return;
        const done = function () { ctx.toast('Đã sao chép! Mở nhóm Zalo và dán (Ctrl+V).', 'success'); };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(REVIEWED).then(done, fallback);
        } else fallback();
        function fallback() {
          const ta = document.createElement('textarea');
          ta.value = REVIEWED; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { ctx.toast('Không sao chép được, hãy bôi đen nội dung xem trước rồi Ctrl+C.', 'error'); }
          ta.remove();
        }
      });

      /* ---------- Cửa sổ khu vực & link ---------- */
      function mRow(a) {
        return '<div class="tb-mrow"><input class="input" maxlength="60" placeholder="vd: Hà Nội" value="' + esc(a.name || '') + '" data-mn>' +
          '<input class="input lkin" maxlength="500" placeholder="https://… (link đăng ký)" value="' + esc(a.link || '') + '" data-ml>' +
          '<button type="button" data-mdel title="Xóa khu vực">✕</button></div>';
      }
      function openAreas() {
        $('tbMRows').innerHTML = (areas().length ? areas() : [{}]).map(mRow).join('');
        $('tbMAreas').classList.remove('hidden');
      }
      function closeAreas() { $('tbMAreas').classList.add('hidden'); }
      $('tbAreasBtn').addEventListener('click', openAreas);
      $('tbAreasBtn2').addEventListener('click', openAreas);
      $('tbMClose').addEventListener('click', closeAreas);
      $('tbMAreas').addEventListener('click', function (e) { if (e.target === this) closeAreas(); });
      ctx.on(document, 'keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (!$('tbMTpl').classList.contains('hidden')) tClose(); else closeAreas();
      });
      $('tbMAdd').addEventListener('click', function () {
        $('tbMRows').insertAdjacentHTML('beforeend', mRow({}));
        $('tbMRows').lastElementChild.querySelector('input').focus();
      });
      $('tbMRows').addEventListener('click', function (e) { const b = e.target.closest('[data-mdel]'); if (b) b.parentNode.remove(); });
      $('tbMSave').addEventListener('click', async function () {
        const rows = Array.prototype.map.call($('tbMRows').children, function (r) {
          return { name: r.querySelector('[data-mn]').value.trim(), link: r.querySelector('[data-ml]').value.trim() };
        }).filter(function (a) { return a.name || a.link; });
        const bad = rows.filter(function (a) { return !a.name; })[0];
        if (bad) { ctx.toast('Có dòng chưa ghi tên khu vực.', 'error'); return; }
        const badLink = rows.filter(function (a) { return a.link && !/^https?:\/\/\S+$/i.test(a.link); })[0];
        if (badLink) { ctx.toast('Link của "' + badLink.name + '" phải bắt đầu bằng https://', 'error'); return; }
        const btn = this; btn.disabled = true; btn.textContent = 'Đang lưu…';
        try {
          const oldNames = areas().map(function (a) { return a.name; });
          const res = await WCB.call('noticeSaveAreas', { areas: rows });
          DATA.areas = res.areas;
          // khu vực mới thêm thì tự chọn luôn
          res.areas.forEach(function (a) { if (oldNames.indexOf(a.name) < 0 && ST.sel.indexOf(a.name) < 0) ST.sel.push(a.name); });
          closeAreas(); changed(); drawAreas(); drawAreaOpts();
          ctx.toast('Đã lưu khu vực & link vào Google Sheet.', 'success');
        } catch (err) { ctx.toast(err.message, 'error'); }
        btn.disabled = false; btn.textContent = '✔ Lưu';
      });

      /* ---------- Tải dữ liệu ---------- */
      async function load() {
        $('tbErr').classList.add('hidden');
        try {
          const res = await WCB.call('noticeData');
          DATA = res;
          if (res.version !== NEED_VERSION) {
            $('tbErr').textContent = 'Apps Script chưa cập nhật Notice.gs bản mới (' + NEED_VERSION + ').';
            $('tbErr').classList.remove('hidden');
          }
          drawAreas(); drawAreaOpts();
        } catch (err) {
          const msg = /không hợp lệ/i.test(err.message)
            ? 'Apps Script chưa có file Notice.gs (hoặc chưa triển khai phiên bản mới). Xem hướng dẫn cài đặt.'
            : err.message;
          $('tbErr').textContent = msg; $('tbErr').classList.remove('hidden');
          $('tbAreas').innerHTML = '<div class="tb-none">Không tải được dữ liệu.</div>';
        }
      }
      $('tbReload').addEventListener('click', function () { REVIEWED = ''; EDIT = null; load().then(function () { if (DATA) ctx.toast('Đã tải lại mẫu từ Google Sheet.', 'success'); }); });

      $('tbMonth').value = ST.month;
      $('tbMonthTx').textContent = '→ ' + monthTx(ST.month);
      load();
    }
  });
})();