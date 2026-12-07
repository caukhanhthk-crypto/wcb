/*********************************************************
 *  thk | MỤC: 🎓 PHÁT CHỨNG CHỈ  (bản 2.2)
 *  - 2 phần (nút trên thanh tiêu đề): 📝 Thu thập học viên · 📦 Đóng gói
 *  - 📦 Đóng gói: chọn học viên đã điền → soạn, tích "Đã soạn", bảo lưu, ghi chú
 *  - 🚚 Danh sách Viettel Post từ những học viên đã soạn
 *  - Link trang cho học viên điền thông tin nhận chứng chỉ
 *  - Nhiều file Google Sheet: dán link → Duyệt (web xét từng thẻ)
 *  - Sửa thẻ "Hạng Mục" của từng file: Những điều lưu ý / Cách tra chứng chỉ
 *  - Lời nhắn gửi học viên, danh sách ai đã điền / chưa điền
 *********************************************************/
(function () {
  /* ✏️ Có thể sửa: link trang điền thông tin gửi cho học viên */
  const FORM_URL = 'https://dky-guichungchi-mos-anhthetime.pages.dev';
  const CACHE = {};

  WCB_VIEW({
    id: 'cert',
    title: 'Phát chứng chỉ',
    sub: 'Học viên điền thông tin nhận chứng chỉ MOS',
    // 2 phần, đặt ngay trên thanh tiêu đề
    actions: '<div class="cc-tabs"><button class="cc-tab" type="button" data-cctab="collect">📝 Thu thập học viên</button>' +
             '<button class="cc-tab" type="button" data-cctab="pack">📦 Đóng gói <span class="n" id="ccTabPackN"></span></button></div>',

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
.cc-tbl input[type=checkbox] { width: 18px; height: 18px; accent-color: #b45309; cursor: pointer; }
.cc-packed { display: inline-block; margin-top: 3px; padding: 1px 8px; border-radius: 999px; background: #e0f2fe; color: #075985; font-size: 11.5px; font-weight: 700; }
.pk-tbl tr.done td { background: rgba(244, 196, 48, .8); }   /* ✏️ màu vàng nghệ "Đã soạn" */
.pk-tbl tr.hold td { background: rgba(148, 163, 184, .28); color: var(--text-soft); }
.pk-tbl tr.grp td { background: rgba(2, 132, 199, .12); font-weight: 800; font-size: 14px; }
.pk-tbl .note { width: 100%; min-width: 150px; padding: 6px 8px; font-size: 13px; }
.pk-tbl td.c { text-align: center; }
.vtp-tbl td, .vtp-tbl th { padding: 7px 10px; font-size: 13.5px; border-bottom: 1px solid var(--glass-border); }
`,

    html: `
<div class="cc-pane" data-pane="collect">
<div class="card glass">
  <div class="card-title">🔗 Link gửi học viên</div>
  <div class="card-sub">Học viên nhập số CCCD → web tìm trong <b>tất cả file, tất cả thẻ</b> đã duyệt → đọc lưu ý (thẻ <b>Hạng Mục</b> của file đó) → điền → xem lại → gửi. Có tên ở nhiều danh sách thì học viên chọn danh sách để điền; thông tin ghi vào <b>đúng hàng ở thẻ đó</b>.</div>
  <div class="cc-row">
    <input class="input" id="ccLink" readonly>
    <button class="btn btn-ghost" id="ccCopy" type="button">📋 Sao chép link</button>
    <a class="btn btn-ghost" id="ccOpen" target="_blank" rel="noopener">↗ Mở thử</a>
  </div>
</div>

<div class="card glass">
  <div class="card-title">📄 File dữ liệu</div>
  <div class="card-sub">Mỗi file: thẻ <b>Hạng Mục</b> (cột A "Những điều lưu ý", cột B "Cách tra chứng chỉ" — sửa bằng nút ✏️) và các thẻ danh sách học viên cùng cấu trúc (có cột <b>Số CCCD</b>), tên thẻ bạn tự đặt. File phải chia sẻ <b>quyền chỉnh sửa</b> cho tài khoản Google chạy Apps Script.</div>
  <div class="cc-row" style="margin-bottom:12px">
    <input class="input" id="ccUrl" placeholder="Dán link Google Sheet rồi bấm Duyệt">
    <button class="btn btn-primary" id="ccAdd" type="button">Duyệt</button>
  </div>
  <div id="ccFiles"><div class="cc-note">Đang tải...</div></div>
</div>

<div class="card glass">
  <div class="card-title">📣 Lời nhắn gửi học viên</div>
  <div class="card-sub">Hiện ở đầu trang điền, ngay dưới tiêu đề. Để trống = không hiện.</div>
  <textarea class="input" id="ccNotice" rows="3" maxlength="2000" placeholder="vd: Hạn chót điền thông tin: 20/12/2026. Chứng chỉ gửi trong tháng 12."></textarea>
  <div class="cc-row" style="margin-top:10px;justify-content:flex-end"><button class="btn btn-primary" id="ccSaveNotice" type="button">✔ Lưu lời nhắn</button></div>
</div>

<div class="card glass">
  <div class="card-title">📋 Danh sách học viên</div>
  <div class="cc-stats" id="ccStats"></div>
  <div class="cc-row" style="margin-bottom:10px">
    <select class="input" id="ccWhere" style="flex:none;width:auto;max-width:360px"></select>
    <input class="input" id="ccSearch" placeholder="Tìm tên, CCCD, SĐT...">
    <button class="btn btn-ghost" id="ccReload" type="button">↻ Tải lại</button>
  </div>
  <div class="cc-row" style="margin-bottom:10px">
    <button class="btn btn-ghost btn-sm" id="ccPickAll" type="button">☑ Chọn hết học viên đã điền (đang hiện)</button>
    <button class="btn btn-ghost btn-sm" id="ccPickNone" type="button">☐ Bỏ chọn</button>
    <button class="btn btn-primary btn-sm" id="ccToPack" type="button">📦 Chuyển sang đóng gói (0)</button>
    <span class="cc-note">Chỉ chọn được học viên đã điền. Học viên đã chuyển có nhãn 📦; chuyển lại sẽ cập nhật thông tin mới nhất.</span>
  </div>
  <div class="table-wrap"><table class="cc-tbl">
    <thead><tr><th></th><th>#</th><th>Học viên</th><th>Danh sách</th><th>Chứng chỉ</th><th>Trạng thái</th><th>Liên hệ</th><th>Thi (tự khai)</th><th>Địa chỉ nhận</th></tr></thead>
    <tbody id="ccBody"><tr><td colspan="9" class="cc-note">Đang tải...</td></tr></tbody>
  </table></div>
</div>

</div>

<div class="cc-pane hidden" data-pane="pack">
<div class="card glass">
  <div class="card-title">📦 Đóng gói</div>
  <div class="card-sub">Xếp theo khu vực thi <b>Đà Nẵng → Hà Nội → Hồ Chí Minh</b>, rồi theo ngày thi đậu <b>từ xa tới gần</b> (học viên có nhiều môn: lấy ngày sớm nhất). Tích <b>✔ Soạn xong</b> để tô vàng; <b>⏸ Bảo lưu</b> để giữ lại chưa gửi. Mọi thay đổi tự lưu vào Google Sheet "thk - Đóng gói chứng chỉ".</div>
  <div class="cc-stats" id="pkStats"></div>
  <div class="cc-row" style="margin-bottom:10px">
    <input class="input" id="pkSearch" placeholder="Tìm tên, CCCD, SĐT...">
    <button class="btn btn-ghost" id="pkReload" type="button">↻ Tải lại</button>
    <a class="btn btn-ghost hidden" id="pkOpen" target="_blank" rel="noopener">🔗 Mở Google Sheet</a>
    <button class="btn btn-primary" id="pkVtp" type="button">🚚 Chuyển danh sách Viettel Post</button>
  </div>
  <div class="table-wrap"><table class="cc-tbl pk-tbl">
    <thead><tr><th>#</th><th>✔ Soạn xong</th><th>Học viên</th><th>Chứng chỉ</th><th>Liên hệ</th><th>Thi (tự khai)</th><th>Địa chỉ nhận</th><th>Ghi chú</th><th>⏸ Bảo lưu</th><th></th></tr></thead>
    <tbody id="pkBody"><tr><td colspan="10" class="cc-note">Đang tải...</td></tr></tbody>
  </table></div>
</div>

<div class="card glass hidden" id="vtpCard">
  <div class="card-title">🚚 Danh sách Viettel Post</div>
  <div class="card-sub" id="vtpInfo"></div>
  <div class="cc-row" style="margin-bottom:10px">
    <button class="btn btn-primary" id="vtpCopy" type="button">📋 Sao chép cả bảng (dán vào Excel / Google Sheet)</button>
    <a class="btn btn-ghost" id="vtpOpen" target="_blank" rel="noopener">🔗 Mở thẻ Viettel Post</a>
  </div>
  <div class="table-wrap"><table class="vtp-tbl">
    <thead><tr><th>#</th><th>Tên người nhận</th><th>Số điện thoại</th><th>Địa chỉ</th><th></th><th></th><th></th></tr></thead>
    <tbody id="vtpBody"></tbody>
  </table></div>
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
      function closeModal() { $('ccMGuide').classList.add('hidden'); }
      document.querySelectorAll('[data-cc-close]').forEach(function (b) { b.addEventListener('click', closeModal); });
      $('ccMGuide').addEventListener('click', function (e) { if (e.target === this) closeModal(); });

      /* ---------- 2 phần: Thu thập học viên / Đóng gói ---------- */
      function showPane(name) {
        document.querySelectorAll('.cc-pane').forEach(function (p) { p.classList.toggle('hidden', p.dataset.pane !== name); });
        document.querySelectorAll('[data-cctab]').forEach(function (b) { b.classList.toggle('on', b.dataset.cctab === name); });
        try { localStorage.setItem('thk_cc_tab', name); } catch (e) { /* bỏ qua */ }
      }
      document.querySelectorAll('[data-cctab]').forEach(function (b) { b.addEventListener('click', function () { showPane(b.dataset.cctab); }); });
      let firstPane = 'collect';
      try { firstPane = localStorage.getItem('thk_cc_tab') || 'collect'; } catch (e) { /* bỏ qua */ }
      showPane(firstPane === 'pack' ? 'pack' : 'collect');

      $('ccLink').value = FORM_URL; $('ccOpen').href = FORM_URL;
      $('ccCopy').addEventListener('click', function () {
        navigator.clipboard.writeText(FORM_URL).then(function () { toast('Đã sao chép link.', 'success'); }, function () { $('ccLink').select(); });
      });

      /* ---------- File ---------- */
      function drawFiles() {
        const files = CACHE.files || [];
        $('ccFiles').innerHTML = files.map(function (f) {
          const chips = (f.sheets || []).map(function (s) {
            return s.ok ? '<span class="cc-chip">📋 ' + esc(s.name) + ' · ' + s.count + ' học viên</span>'
              : '<span class="cc-chip bad" title="' + esc(s.reason || '') + '">⛔ ' + esc(s.name) + ' (bỏ qua)</span>';
          }).join('') || '<span class="cc-note">Chưa quét — bấm ↻ Quét lại</span>';
          return '<div class="cc-file"><div class="top"><div><b>📄 ' + esc(f.name) + '</b><div class="cc-note">' + (f.added ? 'Thêm lúc ' + esc(f.added) + (f.by ? ' · @' + esc(f.by) : '') : '') + '</div></div>' +
            '<div class="cc-row">' +
              '<button class="btn btn-primary btn-sm" type="button" data-guide="' + esc(f.id) + '">✏️ Hạng Mục</button>' +
              '<button class="btn btn-ghost btn-sm" type="button" data-scan="' + esc(f.id) + '">↻ Quét lại</button>' +
              '<a class="btn btn-ghost btn-sm" href="https://docs.google.com/spreadsheets/d/' + esc(f.id) + '/edit" target="_blank" rel="noopener">🔗 Mở</a>' +
              '<button class="btn btn-danger btn-sm" type="button" data-del="' + esc(f.id) + '">✖ Bỏ</button>' +
            '</div></div><div class="cc-chips">' + chips + '</div></div>';
        }).join('') || '<div class="cc-note">Chưa có file nào. Dán link Google Sheet ở trên rồi bấm Duyệt.</div>';
      }
      async function loadCfg() {
        try {
          const r = await WCB.call('certCfg', {});
          if (r.version !== '2.1') toast('Apps Script chưa cập nhật CertForm.gs bản mới (2.1).', 'error');
          CACHE.files = r.files || []; $('ccNotice').value = r.notice || '';
          drawFiles(); loadList(); loadPack();
        } catch (e) { $('ccFiles').innerHTML = '<div class="cc-no">' + esc(e.message) + '</div>'; }
      }
      $('ccAdd').addEventListener('click', async function () {
        const url = $('ccUrl').value.trim();
        if (!url) { toast('Vui lòng dán link Google Sheet.', 'error'); return; }
        const b = this; busy(b, true, 'Đang xét từng thẻ...');
        try {
          const r = await WCB.call('certAddFile', { url: url });
          CACHE.files = r.files; $('ccUrl').value = ''; drawFiles();
          const ok = r.scan.filter(function (s) { return s.ok; }), bad = r.scan.filter(function (s) { return !s.ok; });
          toast(r.message + ' Nhận ' + ok.length + ' thẻ danh sách' + (bad.length ? ', bỏ qua ' + bad.length + ' thẻ' : '') + (r.guideCreated ? '. Đã tạo thẻ Hạng Mục — bấm ✏️ để điền.' : '.'), 'success');
          loadList();
        } catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });
      $('ccFiles').addEventListener('click', async function (e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.guide) { openGuide(b.dataset.guide); return; }
        if (b.dataset.scan) {
          busy(b, true);
          try { const r = await WCB.call('certRescan', { id: b.dataset.scan }); CACHE.files = r.files; drawFiles(); toast(r.message, 'success'); loadList(); }
          catch (er) { toast(er.message, 'error'); busy(b, false); }
          return;
        }
        if (b.dataset.del) {
          const f = (CACHE.files || []).find(function (x) { return x.id === b.dataset.del; });
          if (!confirm('Bỏ file "' + (f ? f.name : '') + '" khỏi danh sách?\nHọc viên trong file này sẽ không tra cứu / điền được nữa. File Google Sheet vẫn còn nguyên.')) return;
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
        try { const r = await WCB.call('certCfg', { save: true, notice: $('ccNotice').value }); $('ccNotice').value = r.notice || ''; toast(r.message, 'success'); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });

      /* ---------- Danh sách học viên ---------- */
      async function loadList() {
        if (!(CACHE.files || []).length) { CACHE.list = []; draw(); return; }
        $('ccBody').innerHTML = '<tr><td colspan="9" class="cc-note">Đang tải...</td></tr>';
        try { const r = await WCB.call('certList', {}); CACHE.list = r.list || []; draw(); }
        catch (e) { $('ccBody').innerHTML = '<tr><td colspan="9" class="cc-no">' + esc(e.message) + '</td></tr>'; }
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
        const rows = SHOWN = list.filter(function (x) {
          if (FILTER === 'yes' && !x.filled) return false;
          if (FILTER === 'no' && x.filled) return false;
          return !q || [x.name, x.cccd, x.phone, x.zalo].join(' ').toLowerCase().indexOf(q) >= 0;
        });
        const subs = function (a, b, c) { return [['Word', a], ['Excel', b], ['PPT', c]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join('<br>'); };
        $('ccBody').innerHTML = rows.map(function (x, i) {
          const dup = cnt[digits(x.cccd)] > 1;
          return '<tr><td>' + (x.filled ? '<input type="checkbox" data-pick="' + esc(x.key) + '"' + (PICK[x.key] ? ' checked' : '') + '>' : '') + '</td><td>' + (i + 1) + '</td>' +
            '<td><b>' + esc(x.name) + '</b><div class="cc-note">' + esc(x.cccd) + '</div>' + (x.packed ? '<span class="cc-packed">📦 Đã chuyển đóng gói</span> ' : '') + (dup ? '<span class="cc-dup" title="CCCD này có ở ' + cnt[digits(x.cccd)] + ' danh sách — học viên chọn danh sách khi điền">⚠ Có ở ' + cnt[digits(x.cccd)] + ' danh sách</span>' : '') + '</td>' +
            '<td>' + esc(x.sheet) + '<div class="cc-note">' + esc(x.fileName) + '</div><div class="cc-note">' + esc(x.month) + '</div></td>' +
            '<td>' + esc(x.count) + ' CC' + (x.ver ? ' · ' + esc(x.ver) : '') + '<div class="cc-note">' + subs(esc(x.w), esc(x.e), esc(x.p)) + '</div></td>' +
            '<td>' + (x.filled ? '<span class="cc-ok">✅ Đã điền</span><div class="cc-note">' + esc(x.at) + (Number(x.times) > 1 ? ' · lần ' + esc(x.times) : '') + '</div>' +
              '<div class="cc-note">' + esc(x.got) + (x.gotSub ? ': ' + esc(x.gotSub) : '') + '</div>' : '<span class="cc-no">⏳ Chưa điền</span>') + '</td>' +
            '<td>' + (x.phone ? '📞 ' + esc(x.phone) + '<div class="cc-note">Zalo ' + esc(x.zalo) + '</div>' : '') + '</td>' +
            '<td>' + (x.filled ? esc(x.area) + ' · ' + esc(x.fver) + '<div class="cc-note">' + subs(esc(x.fw), esc(x.fe), esc(x.fp)) + '</div>' : '') + '</td>' +
            '<td class="w">' + esc(x.addr) + (x.maps ? '<div class="cc-note">' + (/^https?:\/\//.test(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Google Maps</a>' : '📍 ' + esc(x.maps)) + '</div>' : '') +
              (x.note ? '<div class="cc-note">📝 ' + esc(x.note) + '</div>' : '') + '</td></tr>';
        }).join('') || '<tr><td colspan="9" class="cc-note">Không có học viên phù hợp.</td></tr>';
        pickCount();
      }

      /* ---------- Chọn học viên → đóng gói ---------- */
      let SHOWN = [];
      const PICK = {};
      function pickCount() { $('ccToPack').textContent = '📦 Chuyển sang đóng gói (' + Object.keys(PICK).length + ')'; }
      $('ccBody').addEventListener('change', function (e) {
        const k = e.target.dataset && e.target.dataset.pick; if (!k) return;
        if (e.target.checked) PICK[k] = 1; else delete PICK[k];
        pickCount();
      });
      $('ccPickAll').addEventListener('click', function () { SHOWN.forEach(function (x) { if (x.filled) PICK[x.key] = 1; }); draw(); });
      $('ccPickNone').addEventListener('click', function () { Object.keys(PICK).forEach(function (k) { delete PICK[k]; }); draw(); });
      $('ccToPack').addEventListener('click', async function () {
        const keys = Object.keys(PICK);
        if (!keys.length) { toast('Chưa chọn học viên nào. Tích ô ở đầu dòng hoặc bấm "Chọn hết học viên đã điền".', 'error'); return; }
        const b = this; busy(b, true, 'Đang chuyển...');
        try {
          const r = await WCB.call('certPackAdd', { keys: keys });
          keys.forEach(function (k) { delete PICK[k]; });
          toast(r.message + ' Đang mở phần 📦 Đóng gói.', 'success');
          loadList(); loadPack(); showPane('pack');
        } catch (e) { toast(e.message, 'error'); }
        busy(b, false); pickCount();
      });

      /* ---------- 📦 Đóng gói ---------- */
      let PK_FILTER = 'all';
      const AREA_ORDER = ['Đà Nẵng', 'Hà Nội', 'Hồ Chí Minh'];   // ✏️ thứ tự khu vực
      function dnum(t) { const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? Number(m[3]) * 10000 + Number(m[2]) * 100 + Number(m[1]) : 99999999; }
      async function loadPack() {
        try {
          const r = await WCB.call('certPackList', {});
          CACHE.pack = r.rows || [];
          if (r.url) { $('pkOpen').href = r.url; $('pkOpen').classList.remove('hidden'); }
          drawPack();
        } catch (e) { $('pkBody').innerHTML = '<tr><td colspan="10" class="cc-no">' + esc(e.message) + '</td></tr>'; }
      }
      function drawPack() {
        const all = CACHE.pack || [];
        const nd = all.filter(function (x) { return x.done && !x.hold; }).length, nh = all.filter(function (x) { return x.hold; }).length;
        const st = [['all', 'Tất cả', all.length], ['todo', '⏳ Chưa soạn', all.length - nd - nh], ['done', '✔ Đã soạn', nd], ['hold', '⏸ Bảo lưu', nh]];
        $('pkStats').innerHTML = st.map(function (s) { return '<div class="cc-stat' + (PK_FILTER === s[0] ? ' on' : '') + '" data-pf="' + s[0] + '">' + s[2] + '<small>' + s[1] + '</small></div>'; }).join('');
        $('pkVtp').textContent = '🚚 Chuyển danh sách Viettel Post (' + nd + ' đã soạn)';
        if ($('ccTabPackN')) $('ccTabPackN').textContent = all.length ? '(' + all.length + ')' : '';
        const q = $('pkSearch').value.trim().toLowerCase();
        const rows = all.filter(function (x) {
          if (PK_FILTER === 'todo' && (x.done || x.hold)) return false;
          if (PK_FILTER === 'done' && !(x.done && !x.hold)) return false;
          if (PK_FILTER === 'hold' && !x.hold) return false;
          return !q || [x.name, x.cccd, x.phone, x.zalo].join(' ').toLowerCase().indexOf(q) >= 0;
        });
        let html = '', area = null, n = 0;
        rows.forEach(function (x) {
          const a = AREA_ORDER.indexOf(x.area) >= 0 ? x.area : (x.area || 'Chưa rõ khu vực');
          if (a !== area) {
            area = a;
            const cnt = rows.filter(function (y) { return (AREA_ORDER.indexOf(y.area) >= 0 ? y.area : (y.area || 'Chưa rõ khu vực')) === a; }).length;
            html += '<tr class="grp"><td colspan="10">📍 ' + esc(a) + ' · ' + cnt + ' học viên</td></tr>';
          }
          n++;
          // Ngày thi (tự khai) xếp từ xa tới gần
          const ds = [['Word', x.fw], ['Excel', x.fe], ['PPT', x.fp]].filter(function (d) { return d[1]; }).sort(function (p, q2) { return dnum(p[1]) - dnum(q2[1]); });
          const off = [['Word', x.w], ['Excel', x.e], ['PPT', x.p]].filter(function (d) { return d[1]; }).map(function (d) { return d[0] + ' ' + esc(d[1]); }).join('<br>');
          html += '<tr class="' + (x.hold ? 'hold' : (x.done ? 'done' : '')) + '" data-k="' + esc(x.key) + '">' +
            '<td>' + n + '</td>' +
            '<td class="c"><input type="checkbox" data-f="done"' + (x.done ? ' checked' : '') + ' title="Đã soạn xong"></td>' +
            '<td><b>' + esc(x.name) + '</b><div class="cc-note">' + esc(x.cccd) + '</div><div class="cc-note">' + esc(x.list) + '</div></td>' +
            '<td>' + esc(x.count) + ' CC' + (x.ver ? ' · ' + esc(x.ver) : '') + '<div class="cc-note">' + off + '</div></td>' +
            '<td>📞 ' + esc(x.phone) + '<div class="cc-note">Zalo ' + esc(x.zalo) + '</div></td>' +
            '<td>' + esc(x.area) + (x.fver ? ' · ' + esc(x.fver) : '') + '<div class="cc-note">' + ds.map(function (d) { return d[0] + ' ' + esc(d[1]); }).join('<br>') + '</div>' +
              (x.got ? '<div class="cc-note">' + esc(x.got) + (x.gotSub ? ': ' + esc(x.gotSub) : '') + '</div>' : '') + '</td>' +
            '<td class="w">' + esc(x.addr) + (x.maps ? '<div class="cc-note">' + (/^https?:\/\//.test(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Google Maps</a>' : '📍 ' + esc(x.maps)) + '</div>' : '') +
              (x.note ? '<div class="cc-note">📝 HV: ' + esc(x.note) + '</div>' : '') + '</td>' +
            '<td><input class="input note" data-f="myNote" value="' + esc(x.myNote) + '" placeholder="Ghi chú..."></td>' +
            '<td class="c"><input type="checkbox" data-f="hold"' + (x.hold ? ' checked' : '') + ' title="Bảo lưu (chưa gửi)"></td>' +
            '<td><button class="btn btn-ghost btn-sm" type="button" data-rm="1" title="Bỏ khỏi danh sách đóng gói">✖</button></td></tr>';
        });
        $('pkBody').innerHTML = html || '<tr><td colspan="10" class="cc-note">Chưa có học viên. Ở bảng trên, chọn học viên đã điền rồi bấm 📦 Chuyển sang đóng gói.</td></tr>';
      }
      async function setPack(key, field, value) {
        const x = (CACHE.pack || []).find(function (y) { return y.key === key; });
        if (!x) return;
        const old = x[field];
        x[field] = value; drawPack();
        try { await WCB.call('certPackSet', { key: key, field: field, value: value }); }
        catch (e) { x[field] = old; drawPack(); toast(e.message, 'error'); }
      }
      $('pkBody').addEventListener('change', function (e) {
        const tr = e.target.closest('tr[data-k]'); const f = e.target.dataset.f;
        if (!tr || !f) return;
        if (f === 'myNote') setPack(tr.dataset.k, 'myNote', e.target.value.trim());
        else setPack(tr.dataset.k, f, e.target.checked);
      });
      $('pkBody').addEventListener('click', async function (e) {
        const b = e.target.closest('[data-rm]'); if (!b) return;
        const tr = b.closest('tr[data-k]');
        const x = (CACHE.pack || []).find(function (y) { return y.key === tr.dataset.k; });
        if (!confirm('Bỏ "' + (x ? x.name : '') + '" khỏi danh sách đóng gói?')) return;
        try { const r = await WCB.call('certPackRemove', { keys: [tr.dataset.k] }); toast(r.message, 'success'); loadPack(); loadList(); }
        catch (er) { toast(er.message, 'error'); }
      });
      $('pkStats').addEventListener('click', function (e) { const s = e.target.closest('[data-pf]'); if (s) { PK_FILTER = s.dataset.pf; drawPack(); } });
      $('pkSearch').addEventListener('input', drawPack);
      $('pkReload').addEventListener('click', loadPack);

      /* ---------- 🚚 Viettel Post ---------- */
      let VTP = [];
      $('pkVtp').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang tạo...');
        try {
          const r = await WCB.call('certVtp', {});
          VTP = r.rows || [];
          $('vtpInfo').innerHTML = 'Gồm <b>' + VTP.length + '</b> học viên đã tích ✔ Soạn xong (không tính bảo lưu), xếp như bảng Đóng gói. Đã ghi vào thẻ <b>Viettel Post</b> lúc ' + esc(r.at) + '. 3 cột cuối để bạn tự điền.';
          $('vtpOpen').href = r.url;
          $('vtpBody').innerHTML = VTP.map(function (v, i) { return '<tr><td>' + (i + 1) + '</td>' + v.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('');
          $('vtpCard').classList.remove('hidden');
          $('vtpCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) { toast(e.message, 'error'); }
        busy(b, false); drawPack();
      });
      $('vtpCopy').addEventListener('click', function () {
        const tsv = [['Tên người nhận', 'Số điện thoại', 'Địa chỉ', '', '', '']].concat(VTP).map(function (r) { return r.map(function (c) { return String(c || '').replace(/[\t\n]+/g, ' '); }).join('\t'); }).join('\n');
        navigator.clipboard.writeText(tsv).then(function () { toast('Đã sao chép ' + VTP.length + ' dòng. Dán vào Excel / Google Sheet.', 'success'); }, function () { toast('Không sao chép được, hãy mở thẻ Viettel Post.', 'error'); });
      });
      $('ccStats').addEventListener('click', function (e) { const s = e.target.closest('[data-f]'); if (s) { FILTER = s.dataset.f; draw(); } });
      $('ccWhere').addEventListener('change', draw);
      $('ccSearch').addEventListener('input', draw);
      $('ccReload').addEventListener('click', loadList);

      if (CACHE.files) drawFiles();
      if (CACHE.list) draw();
      if (CACHE.pack) drawPack();
      loadCfg();
    }
  });
})();