/*********************************************************
 *  thk | MỤC: 🎓 PHÁT CHỨNG CHỈ  (bản 1.0)
 *  - Link trang cho học viên điền thông tin nhận chứng chỉ
 *  - Chọn file dữ liệu (Google Sheet có thẻ "Điền cc" và "Mục lục")
 *  - Lời nhắn gửi học viên (hiện ở đầu trang điền)
 *  - Xem ai đã điền / chưa điền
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
.cc-note { font-size: 12.5px; color: var(--text-soft); }
`,

    html: `
<div class="card glass">
  <div class="card-title">🔗 Link gửi học viên</div>
  <div class="card-sub">Học viên nhập số CCCD → đọc lưu ý (thẻ <b>Mục lục</b>) → điền thông tin → xem lại → gửi. Thông tin ghi vào <b>cùng hàng có số CCCD đó</b> trong thẻ <b>Điền cc</b>, ở các cột bên phải (web tự thêm tiêu đề cột). Bạn xóa các ô đã điền trên Google Sheet thì học viên điền lại như mới.</div>
  <div class="cc-row">
    <input class="input" id="ccLink" readonly>
    <button class="btn btn-ghost" id="ccCopy" type="button">📋 Sao chép link</button>
    <a class="btn btn-ghost" id="ccOpen" target="_blank" rel="noopener">↗ Mở thử</a>
  </div>
</div>

<div class="card glass">
  <div class="card-title">📄 File dữ liệu</div>
  <div class="card-sub" id="ccFileInfo">Đang tải...</div>
  <div class="cc-row">
    <input class="input" id="ccUrl" placeholder="Dán link Google Sheet có thẻ Điền cc và Mục lục">
    <button class="btn btn-primary" id="ccSaveUrl" type="button">✔ Lưu file</button>
  </div>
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
    <input class="input" id="ccSearch" placeholder="Tìm tên, CCCD, SĐT...">
    <button class="btn btn-ghost" id="ccReload" type="button">↻ Tải lại</button>
  </div>
  <div class="table-wrap"><table class="cc-tbl">
    <thead><tr><th>#</th><th>Học viên</th><th>Chứng chỉ</th><th>Trạng thái</th><th>Liên hệ</th><th>Thi (tự khai)</th><th>Địa chỉ nhận</th></tr></thead>
    <tbody id="ccBody"><tr><td colspan="7" class="cc-note">Đang tải...</td></tr></tbody>
  </table></div>
</div>
`,

    mount: function (ctx) {
      const esc = ctx.esc, toast = ctx.toast;
      const $ = function (id) { return document.getElementById(id); };
      let FILTER = 'all';
      function busy(btn, on, text) {
        if (on) { btn.dataset.old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>' + (text ? ' ' + text : ''); }
        else { btn.disabled = false; if (btn.dataset.old) btn.innerHTML = btn.dataset.old; }
      }

      $('ccLink').value = FORM_URL; $('ccOpen').href = FORM_URL;
      $('ccCopy').addEventListener('click', function () {
        navigator.clipboard.writeText(FORM_URL).then(function () { toast('Đã sao chép link.', 'success'); }, function () { $('ccLink').select(); });
      });

      function showCfg(r) {
        $('ccFileInfo').innerHTML = r.fileId
          ? 'Đang dùng: <b>' + esc(r.fileName) + '</b>' + (r.fileUrl ? ' · <a href="' + esc(r.fileUrl) + '" target="_blank" rel="noopener">🔗 Mở Google Sheet</a>' : '')
          : '<span class="cc-no">Chưa chọn file — học viên chưa điền được.</span>';
        $('ccNotice').value = r.notice || '';
      }
      async function loadCfg() {
        try {
          const r = await WCB.call('certCfg', {});
          if (r.version !== '1.0') toast('Apps Script chưa cập nhật CertForm.gs bản mới.', 'error');
          showCfg(r);
          if (r.fileId) loadList();
          else $('ccBody').innerHTML = '<tr><td colspan="7" class="cc-note">Chưa chọn file dữ liệu.</td></tr>';
        } catch (e) { $('ccFileInfo').textContent = e.message; }
      }
      $('ccSaveUrl').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu...');
        try { const r = await WCB.call('certCfg', { save: true, url: $('ccUrl').value }); showCfg(r); $('ccUrl').value = ''; toast(r.message, 'success'); loadList(); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });
      $('ccSaveNotice').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu...');
        try { const r = await WCB.call('certCfg', { save: true, notice: $('ccNotice').value }); showCfg(r); toast(r.message, 'success'); }
        catch (e) { toast(e.message, 'error'); }
        busy(b, false);
      });

      async function loadList() {
        try { const r = await WCB.call('certList', {}); CACHE.list = r.list || []; draw(); }
        catch (e) { $('ccBody').innerHTML = '<tr><td colspan="7" class="cc-no">' + esc(e.message) + '</td></tr>'; }
      }
      function draw() {
        const list = CACHE.list || [];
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
          return '<tr><td>' + (i + 1) + '</td>' +
            '<td><b>' + esc(x.name) + '</b><div class="cc-note">' + esc(x.cccd) + '</div><div class="cc-note">' + esc(x.month) + '</div></td>' +
            '<td>' + esc(x.count) + ' CC' + (x.ver ? ' · ' + esc(x.ver) : '') + '<div class="cc-note">' + subs(esc(x.w), esc(x.e), esc(x.p)) + '</div></td>' +
            '<td>' + (x.filled ? '<span class="cc-ok">✅ Đã điền</span><div class="cc-note">' + esc(x.at) + (Number(x.times) > 1 ? ' · lần ' + esc(x.times) : '') + '</div>' +
              '<div class="cc-note">' + esc(x.got) + (x.gotSub ? ': ' + esc(x.gotSub) : '') + '</div>' : '<span class="cc-no">⏳ Chưa điền</span>') + '</td>' +
            '<td>' + (x.phone ? '📞 ' + esc(x.phone) + '<div class="cc-note">Zalo ' + esc(x.zalo) + '</div>' : '') + '</td>' +
            '<td>' + (x.filled ? esc(x.area) + ' · ' + esc(x.fver) + '<div class="cc-note">' + subs(esc(x.fw), esc(x.fe), esc(x.fp)) + '</div>' : '') + '</td>' +
            '<td class="w">' + esc(x.addr) + (x.maps ? '<div class="cc-note">' + (/^https?:\/\//.test(x.maps) ? '<a href="' + esc(x.maps) + '" target="_blank" rel="noopener">📍 Google Maps</a>' : '📍 ' + esc(x.maps)) + '</div>' : '') +
              (x.note ? '<div class="cc-note">📝 ' + esc(x.note) + '</div>' : '') + '</td></tr>';
        }).join('') || '<tr><td colspan="7" class="cc-note">Không có học viên phù hợp.</td></tr>';
      }
      $('ccStats').addEventListener('click', function (e) { const s = e.target.closest('[data-f]'); if (s) { FILTER = s.dataset.f; draw(); } });
      $('ccSearch').addEventListener('input', draw);
      $('ccReload').addEventListener('click', loadList);

      if (CACHE.list) draw();
      loadCfg();
    }
  });
})();