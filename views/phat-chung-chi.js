/*********************************************************
 *  thk | MỤC: 🎓 PHÁT CHỨNG CHỈ  (bản 2.0)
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
`,

    html: `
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
  <div class="table-wrap"><table class="cc-tbl">
    <thead><tr><th>#</th><th>Học viên</th><th>Danh sách</th><th>Chứng chỉ</th><th>Trạng thái</th><th>Liên hệ</th><th>Thi (tự khai)</th><th>Địa chỉ nhận</th></tr></thead>
    <tbody id="ccBody"><tr><td colspan="8" class="cc-note">Đang tải...</td></tr></tbody>
  </table></div>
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
          if (r.version !== '2.0') toast('Apps Script chưa cập nhật CertForm.gs bản mới (2.0).', 'error');
          CACHE.files = r.files || []; $('ccNotice').value = r.notice || '';
          drawFiles(); loadList();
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
        $('ccBody').innerHTML = '<tr><td colspan="8" class="cc-note">Đang tải...</td></tr>';
        try { const r = await WCB.call('certList', {}); CACHE.list = r.list || []; draw(); }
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
        const subs = function (a, b, c) { return [['Word', a], ['Excel', b], ['PPT', c]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join('<br>'); };
        $('ccBody').innerHTML = rows.map(function (x, i) {
          const dup = cnt[digits(x.cccd)] > 1;
          return '<tr><td>' + (i + 1) + '</td>' +
            '<td><b>' + esc(x.name) + '</b><div class="cc-note">' + esc(x.cccd) + '</div>' + (dup ? '<span class="cc-dup" title="CCCD này có ở ' + cnt[digits(x.cccd)] + ' danh sách — học viên chọn danh sách khi điền">⚠ Có ở ' + cnt[digits(x.cccd)] + ' danh sách</span>' : '') + '</td>' +
            '<td>' + esc(x.sheet) + '<div class="cc-note">' + esc(x.fileName) + '</div><div class="cc-note">' + esc(x.month) + '</div></td>' +
            '<td>' + esc(x.count) + ' CC' + (x.ver ? ' · ' + esc(x.ver) : '') + '<div class="cc-note">' + subs(esc(x.w), esc(x.e), esc(x.p)) + '</div></td>' +
            '<td>' + (x.filled ? '<span class="cc-ok">✅ Đã điền</span><div class="cc-note">' + esc(x.at) + (Number(x.times) > 1 ? ' · lần ' + esc(x.times) : '') + '</div>' +
              '<div class="cc-note">' + esc(x.got) + (x.gotSub ? ': ' + esc(x.gotSub) : '') + '</div>' : '<span class="cc-no">⏳ Chưa điền</span>') + '</td>' +
            '<td>' + (x.phone ? '📞 ' + esc(x.phone) + '<div class="cc-note">Zalo ' + esc(x.zalo) + '</div>' : '') + '</td>' +
            '<td>' + (x.filled ? esc(x.area) + ' · ' + esc(x.fver) + '<div class="cc-note">' + subs(esc(x.fw), esc(x.fe), esc(x.fp)) + '</div>' : '') + '</td>' +
            '<td class="w">' + esc(x.addr) + (x.maps ? '<div class="cc-note">' + (/^https?:\/\//.test(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Google Maps</a>' : '📍 ' + esc(x.maps)) + '</div>' : '') +
              (x.note ? '<div class="cc-note">📝 ' + esc(x.note) + '</div>' : '') + '</td></tr>';
        }).join('') || '<tr><td colspan="8" class="cc-note">Không có học viên phù hợp.</td></tr>';
      }
      $('ccStats').addEventListener('click', function (e) { const s = e.target.closest('[data-f]'); if (s) { FILTER = s.dataset.f; draw(); } });
      $('ccWhere').addEventListener('change', draw);
      $('ccSearch').addEventListener('input', draw);
      $('ccReload').addEventListener('click', loadList);

      if (CACHE.files) drawFiles();
      if (CACHE.list) draw();
      loadCfg();
    }
  });
})();