/*********************************************************
 *  thk | MỤC QUẢN TRỊ: 🎨 CÀI ĐẶT WEB  (bản 1.0, cần Mã.gs có lệnh webCfgSave)
 *  Đổi tên web, màu, tên mục, thứ tự và ẩn / hiện mục trên menu. Chỉ mở ở chế độ quản trị.
 *  Bảng màu và cách áp dụng nằm trong js/layout.js (WEB_MAU, apDungWeb).
 *********************************************************/
(function () {
  let NHAP = null;      // bản đang sửa, giữ lại khi đóng tab hoặc đổi chế độ để không mất

  WCB_VIEW({
    id: 'web',
    title: 'Cài đặt web',
    sub: 'Tên, màu và menu, áp dụng cho mọi tài khoản',
    actions: '',
    css: `
.wb { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 16px; align-items: start; }
.wb .card { margin-bottom: 14px; } .wb h3 { font-size: 16px; margin-bottom: 10px; }
.wb-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; } .wb-2 label { display: block; font-size: 13px; font-weight: 700; margin-bottom: 5px; }
.wb-mau { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.wb-mau button { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid var(--field-border); border-radius: 12px; background: #fff; font: inherit; font-size: 14px; font-weight: 700; color: var(--text); cursor: pointer; text-align: left; }
.wb-mau i { width: 30px; height: 30px; border-radius: 9px; flex: none; border: 1px solid rgba(0, 0, 0, .12); }
.wb-mau button.on { box-shadow: 0 0 0 2px var(--text); }
.wb-row { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto auto; gap: 10px; align-items: center; padding: 7px 0; border-top: 1px solid var(--line); }
.wb-row:first-child { border-top: 0; } .wb-row.an .ic, .wb-row.an .input { opacity: .5; }
.wb-row .ic { font-size: 19px; text-align: center; } .wb-row .di { display: flex; gap: 4px; }
.wb-row .di button { width: 34px; height: 34px; border: 1px solid var(--field-border); border-radius: 10px; background: #fff; font: inherit; cursor: pointer; } .wb-row .di button:disabled { opacity: .3; cursor: default; }
.wb-row label { display: flex; gap: 6px; align-items: center; font-size: 14px; cursor: pointer; white-space: nowrap; }
.wb-ghi { font-size: 13px; color: var(--text-faint); margin-top: 8px; }
.wb-phai { position: sticky; top: 10px; }
/* Khung xem trước */
.wb-xem { display: grid; grid-template-columns: 148px 1fr; gap: 0; border-radius: 18px; padding: 10px; min-height: 330px; font-size: 12.5px; }
.wb-xem .t { padding: 6px 0 6px 4px; min-width: 0; } .wb-xem .t b { display: block; font-size: 14px; overflow-wrap: anywhere; line-height: 1.25; } .wb-xem .t small { font-size: 11px; }
.wb-xem .t div { padding: 6px 8px; margin-top: 2px; border-radius: 9px 0 0 9px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .wb-xem .t div.on { background: #fff; color: #1c1915; font-weight: 700; }
.wb-xem .p { background: #fff; border-radius: 14px; padding: 12px; border: 1px solid; }
.wb-xem .p span { display: inline-block; margin-top: 12px; padding: 6px 14px; border-radius: 999px; font-weight: 700; border: 1px solid; }
.wb-nut { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; align-items: center; }
@media (max-width: 1100px) { .wb { grid-template-columns: 1fr; } .wb-phai { position: static; } }
@media (max-width: 560px) { .wb-2 { grid-template-columns: 1fr; } .wb-row { grid-template-columns: 26px minmax(0, 1fr) auto; } .wb-row label { grid-column: 2 / -1; } }
`,
    html: `
<div class="wb">
  <div>
    <div class="card glass"><h3>Tên web</h3><div class="wb-2">
      <div><label for="wbTen">Tên chính</label><input class="input" id="wbTen" maxlength="30"></div>
      <div><label for="wbPhu">Dòng chữ nhỏ bên dưới</label><input class="input" id="wbPhu" maxlength="40"></div></div></div>
    <div class="card glass"><h3>Màu của chế độ thường</h3><div class="wb-mau" id="wbMau"></div>
      <div class="wb-ghi">Chế độ quản trị luôn có khung xanh đậm để dễ nhận ra.</div></div>
    <div class="card glass"><h3>Menu</h3><div id="wbMenu"></div>
      <div class="wb-ghi">Trang chủ luôn ở đầu, các mục quản trị luôn ở cuối. Bỏ tích Hiện thì mục đó ẩn với mọi người ở chế độ thường. Ẩn không phải là bỏ quyền, muốn chặn ai thì vào Quản lý tài khoản.</div></div>
  </div>
  <div class="wb-phai"><div class="card glass"><h3>Xem trước</h3><div id="wbXem"></div>
    <div class="wb-nut"><button class="btn btn-primary" type="button" id="wbLuu">💾 Lưu cho mọi người</button><button class="btn btn-ghost" type="button" id="wbBo">Bỏ thay đổi</button></div>
    <div class="wb-nut"><button class="btn btn-danger btn-sm" type="button" id="wbGoc">↺ Về mặc định</button></div>
    <div class="wb-ghi" id="wbTt" role="status"></div></div></div>
</div>`,

    mount: function (ctx) {
      const $ = ctx.$, esc = ctx.esc, toast = ctx.toast;
      const LAM = function () { return WCB_MENU.filter(function (m) { return m.perm; }); };
      const mauDang = function () { const w = docWebNho(); return w && Object.prototype.hasOwnProperty.call(WEB_MAU, w.mau || '') ? w.mau : 'vang'; };
      function dang() {       // cài đặt đang dùng
        return { ten: WCB_CONFIG.APP_NAME, tenPhu: WCB_CONFIG.APP_FULLNAME, mau: mauDang(), menu: LAM().map(function (m) { return { id: m.id, ten: m.label, an: m.an ? 1 : 0 }; }) };
      }
      function sua() { return JSON.stringify(NHAP) !== JSON.stringify(dang()); }
      function muc(id) { return WCB_MENU.find(function (m) { return m.id === id; }); }

      function veMenu() {
        $('wbMenu').innerHTML = NHAP.menu.map(function (x, i) {
          const m = muc(x.id);
          return '<div class="wb-row' + (x.an ? ' an' : '') + '" data-i="' + i + '"><span class="ic">' + m.icon + '</span><input class="input" maxlength="30" data-ten value="' + esc(x.ten) + '" placeholder="' + esc(m.goc) + '" aria-label="Tên mục ' + esc(m.goc) + '">' +
            '<span class="di"><button type="button" data-di="-1" title="Lên trên" aria-label="Đưa ' + esc(m.goc) + ' lên"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-di="1" title="Xuống dưới" aria-label="Đưa ' + esc(m.goc) + ' xuống"' + (i < NHAP.menu.length - 1 ? '' : ' disabled') + '>↓</button></span>' +
            '<label><input type="checkbox" data-hien' + (x.an ? '' : ' checked') + '> Hiện</label></div>';
        }).join('');
      }
      function veXem() {
        const c = WEB_MAU[NHAP.mau], ds = NHAP.menu.filter(function (x) { return !x.an; }), moi = sua();
        $('wbXem').innerHTML = '<div class="wb-xem" style="background:linear-gradient(165deg,' + c.nen1 + ',' + c.nen2 + ');color:' + c.chu + '"><div class="t"><b>' + esc(NHAP.ten || '(chưa có tên)') + '</b><small style="color:' + c.chu2 + '">' + esc(NHAP.tenPhu) + '</small>' +
          '<div style="margin-top:10px">🏠 Trang chủ</div>' + ds.map(function (x, i) { return '<div' + (i ? '' : ' class="on"') + '>' + muc(x.id).icon + ' ' + esc(x.ten || muc(x.id).goc) + '</div>'; }).join('') + '</div>' +
          '<div class="p" style="border-color:' + c.vien + ';color:#1c1915"><b style="font-size:14px">' + esc(ds.length ? ds[0].ten || muc(ds[0].id).goc : 'Trang chủ') + '</b><br><span style="background:linear-gradient(135deg,' + c.nut1 + ',' + c.nut2 + ');border-color:' + c.nhan2 + ';color:' + c.chu + '">Nút chính</span><br><b style="display:inline-block;margin-top:12px;color:' + c.nhan + '">Chữ nhấn</b></div></div>';
        $('wbMau').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === NHAP.mau); b.setAttribute('aria-pressed', b.dataset.m === NHAP.mau ? 'true' : 'false'); });
        $('wbLuu').disabled = $('wbBo').disabled = !moi;
        $('wbTt').textContent = moi ? '● Có thay đổi chưa lưu.' : '';
      }
      function ve() { $('wbTen').value = NHAP.ten; $('wbPhu').value = NHAP.tenPhu; veMenu(); veXem(); }

      $('wbMau').innerHTML = Object.keys(WEB_MAU).map(function (k) { const c = WEB_MAU[k]; return '<button type="button" data-m="' + k + '"><i style="background:linear-gradient(165deg,' + c.nen1 + ',' + c.nen2 + ')"></i>' + esc(c.ten) + '</button>'; }).join('');
      $('wbMau').addEventListener('click', function (e) { const b = e.target.closest('[data-m]'); if (b) { NHAP.mau = b.dataset.m; veXem(); } });
      $('wbTen').addEventListener('input', function () { NHAP.ten = this.value.trim(); veXem(); });
      $('wbPhu').addEventListener('input', function () { NHAP.tenPhu = this.value.trim(); veXem(); });
      $('wbMenu').addEventListener('input', function (e) {
        const r = e.target.closest('[data-i]'), x = NHAP.menu[+r.dataset.i];
        if (e.target.matches('[data-ten]')) x.ten = e.target.value.trim();
        else { x.an = e.target.checked ? 0 : 1; r.classList.toggle('an', !!x.an); }
        veXem();
      });
      $('wbMenu').addEventListener('click', function (e) {
        const b = e.target.closest('[data-di]'); if (!b) return;
        const i = +b.closest('[data-i]').dataset.i, j = i + Number(b.dataset.di), L = NHAP.menu;
        if (j < 0 || j >= L.length) return;
        L.splice(j, 0, L.splice(i, 1)[0]); veMenu(); veXem();
        const n = $('wbMenu').querySelector('[data-i="' + j + '"] [data-di="' + b.dataset.di + '"]'); if (n && !n.disabled) n.focus();      // bấm tiếp được luôn
      });
      async function gui(w, btn) {
        const cu = btn.innerHTML; btn.disabled = true; btn.textContent = 'Đang lưu…';
        try { const r = await WCB.call('webCfgSave', { web: w }); WCB_LAYOUT.doiWeb(r.web); NHAP = dang(); toast(r.message, 'success'); }
        catch (e) { toast(/Yêu cầu không hợp lệ/.test(e.message) ? 'Apps Script chưa có bản Mã.gs mới (hoặc chưa triển khai phiên bản mới).' : e.message, 'error'); }
        btn.innerHTML = cu; btn.disabled = false; ve();
      }
      $('wbLuu').addEventListener('click', async function () {
        if (!NHAP.ten) { toast('Tên web đang trống.', 'error'); $('wbTen').focus(); return; }
        if (NHAP.menu.every(function (x) { return x.an; }) && !await HOI.hoi('Ẩn hết các mục?\nỞ chế độ thường mọi người chỉ còn thấy Trang chủ.')) return;
        NHAP.menu.forEach(function (x) { if (!x.ten) x.ten = muc(x.id).goc; });
        // Tên giống tên gốc thì không lưu, để sau này đổi trong code vẫn có tác dụng
        gui({ ten: NHAP.ten, tenPhu: NHAP.tenPhu, mau: NHAP.mau, menu: NHAP.menu.map(function (x) { return { id: x.id, ten: x.ten === muc(x.id).goc ? '' : x.ten, an: x.an }; }) }, this);
      });
      $('wbBo').addEventListener('click', function () { NHAP = dang(); ve(); });
      $('wbGoc').addEventListener('click', async function () { if (await HOI.hoi('Bỏ mọi thay đổi và về giao diện mặc định?\nTên web, màu, tên mục và thứ tự menu trở lại như ban đầu, áp dụng cho mọi người.', { danger: true })) gui(null, this); });

      // Bản nháp cũ thiếu mục mới thì bỏ, lấy lại từ đầu
      if (!NHAP || NHAP.menu.length !== LAM().length) NHAP = dang();
      ve();
    }
  });
})();
