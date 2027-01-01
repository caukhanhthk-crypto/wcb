/*********************************************************
 *  thk | CÔNG VIỆC: 💸 DANH SÁCH TIỀN HOÀN  – bản 1.0 (cần HoanTien.gs 1.0)
 *  - Mỗi nhóm (nơi thi, đợt ôn thi) có 1 mã hoàn 5 ký tự để ghi vào nội dung chuyển khoản
 *  - WCB_HOAN.mo({...}): cửa sổ thêm / sửa, mở được từ mục Đăng ký thi MOS và Ôn thi
 *    (nút 💸 trong hồ sơ học viên). Chỉ ghi vào danh sách hoàn, không sửa hồ sơ gốc.
 *********************************************************/
const WCB_HOAN = (function () {
  /* ✏️ Có thể sửa: các lý do gợi ý khi bấm vào ô Lý do (vẫn gõ tự do được) */
  const LY_DO = ['Hủy thi toàn bộ', 'Hủy bớt môn', 'Đã chuyển tiền nhưng không đăng ký nữa', 'Ôn thi, điểm thi dưới 5', 'Chuyển thừa tiền'];
  const PAGE = 100;              // ✏️ số người hiện mỗi lần
  const CHO = 'Chờ hoàn', XONG = 'Đã hoàn', MOI = '__moi__';

  /* ✏️ Có thể sửa: màu sắc */
  const CSS = `
.hh-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 14px; }
.hh-tab { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; padding: 9px 18px; border: 1px solid var(--k-edge, #ece7de); border-radius: 14px; background: #fff; font: inherit; text-align: left; color: var(--text); cursor: pointer; }
.hh-tab b { font-size: 15px; } .hh-tab span { font-size: 13px; color: var(--text-faint); }
.hh-tab:hover { background: #faf8f3; }
.hh-tab.on { background: #fff4d6; border-color: #e0a21a; }
.hh-bar .input { width: auto; } .hh-bar #hhQ { flex: 1; min-width: 200px; }
.hh-tbl td { white-space: normal; vertical-align: top; font-size: 14px; overflow-wrap: anywhere; }
.hh-tbl .phu { font-size: 12.5px; color: var(--text-faint); }
.hh-tbl .tien { font-weight: 700; font-size: 15px; white-space: nowrap; }
.hh-tbl .lam { display: flex; flex-wrap: wrap; gap: 6px; }
.hh-tbl .ghi { white-space: pre-line; }
.hh-ma { font: 700 14px ui-monospace, Consolas, monospace; letter-spacing: .06em; color: #7a4f00; background: #fff4d6; border: 1px solid #f0dca6; border-radius: 8px; padding: 2px 9px; cursor: pointer; }
.hh-ma:hover { background: #ffe8a3; }
.hh-trong { text-align: center; padding: 40px 16px; color: var(--text-soft); }
.hh-nen { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(40, 32, 20, .3); }
.hh-nen .modal { max-width: 640px; }
.hh-nen label.nh { display: block; font-size: 13px; font-weight: 700; margin: 12px 0 5px; color: var(--text-soft); }
.hh-nen label.nh i { color: #b4232f; font-style: normal; }
.hh-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.hh-mon { display: flex; flex-wrap: wrap; gap: 7px; }
.hh-mon label { display: flex; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid var(--field-border); border-radius: 10px; font-size: 14px; cursor: pointer; }
.hh-mon label:has(input:checked) { background: #fff4d6; border-color: #e0a21a; }
.hh-goi { font-size: 12.5px; color: var(--text-faint); margin-top: 4px; }
.hh-canh { margin-top: 12px; padding: 9px 13px; border-radius: 12px; background: #fdf3e7; border: 1px solid #f2d9b8; color: #8a3f05; font-size: 13.5px; }
.hh-moi { margin-top: 8px; padding: 2px 14px 14px; border: 1px dashed #e0a21a; border-radius: 12px; background: #fffaf0; }
.hh-nen textarea { min-height: 64px; resize: vertical; }
.hh-nen .ma5 { text-transform: uppercase; letter-spacing: .08em; }
.hh-gr { display: grid; grid-template-columns: minmax(0, 1fr) 96px 66px 158px; gap: 8px; align-items: center; padding: 8px 0; border-top: 1px solid var(--line); }
.hh-gr.an { opacity: .6; } .hh-gr .lam { display: flex; gap: 6px; justify-content: flex-end; }
@media (max-width: 760px) {
  .hh-2 { grid-template-columns: 1fr; }
  .hh-gr { grid-template-columns: minmax(0, 1fr) 96px; }
  .hh-tab { flex: 1; padding: 8px 12px; }
  .hh-tbl thead { display: none; } .hh-tbl, .hh-tbl tbody { display: block; }
  .hh-tbl tr { display: flex; flex-direction: column; gap: 6px; padding: 12px; border-bottom: 1px solid var(--k-edge, #ece7de); }
  .hh-tbl td { display: block; padding: 0; border: 0; } .hh-tbl td:empty { display: none; }
}
`;

  let DATA = null;            // { groups, rows } dùng chung cho mục Tiền hoàn và cửa sổ thêm
  let VE = null;              // hàm vẽ lại danh sách, khi mục Tiền hoàn đang mở
  let DONG = null;            // hàm đóng cửa sổ đang mở

  const esc = function (s) { return WCB_LAYOUT.esc(s); };
  const bao = function (t, k) { WCB_LAYOUT.toast(t, k || 'success'); };
  function tienChu(n) { return (Number(n) || 0).toLocaleString('vi-VN') + 'đ'; }
  // ✏️ Quy tắc gõ tiền: 870 = 870.000đ · 870k = 870.000đ · 1,2tr = 1.200.000đ · 870000 hoặc 870.000 = 870.000đ. Trống = 0, sai = -1
  function docTien(t) {
    t = String(t || '').trim().toLowerCase().replace(/\s|vnđ|vnd|đ/g, '');
    if (!t) return 0;
    const tr = t.match(/^(\d+)(?:[.,](\d+))?tr$/);
    if (tr) return Math.round(Number(tr[1] + '.' + (tr[2] || 0)) * 1e6);
    if (!/^\d[\d.,]*k?$/.test(t)) return -1;
    const n = Number(t.replace(/\D/g, ''));
    return /k$/.test(t) || n < 10000 ? n * 1000 : n;
  }
  function soGon(t) { return String(t || '').replace(/\D/g, '').replace(/^84/, '').replace(/^0+/, ''); }
  function coQuyen() {
    const u = WCB_LAYOUT.user();
    return !!u && WCB_LAYOUT.featuresOf(u).some(function (m) { return m.id === 'refund'; });
  }
  function loiCu(e) {
    return /Yêu cầu không hợp lệ/i.test(e.message) ? 'Apps Script chưa có file HoanTien.gs (hoặc chưa triển khai phiên bản mới).' : e.message;
  }
  async function goi(action, data) {
    try { const r = await WCB.call(action, data); DATA = { groups: r.groups, rows: r.rows }; if (VE) VE(); return r; }
    catch (e) { throw new Error(loiCu(e)); }
  }
  function ban(btn, on, chu) {
    if (on) { btn.dataset.cu = btn.innerHTML; btn.disabled = true; btn.textContent = chu || 'Đang lưu…'; }
    else { btn.disabled = false; if (btn.dataset.cu) btn.innerHTML = btn.dataset.cu; }
  }
  async function chep(t) {
    try { await navigator.clipboard.writeText(t); bao('Đã chép mã hoàn ' + t + '. Dán vào nội dung chuyển khoản.'); }
    catch (e) { bao('Không chép được. Mã hoàn là: ' + t, 'error'); }
  }

  /* ---------- Cửa sổ nổi (đè lên được cửa sổ của mục khác) ---------- */
  function cuaSo(html, coSua) {
    if (DONG) DONG();
    if (!document.getElementById('css-refund')) { const st = document.createElement('style'); st.id = 'css-refund'; st.textContent = CSS; document.head.appendChild(st); }
    const nen = document.createElement('div'); nen.className = 'hh-nen';
    nen.innerHTML = '<div class="modal glass" role="dialog" aria-modal="true">' + html + '</div>';
    function dong() { DONG = null; window.removeEventListener('keydown', phim, true); window.removeEventListener('hashchange', dong); nen.remove(); }
    async function thoat() { if (coSua && coSua() && !await HOI.hoi('Bỏ thông tin chưa lưu?')) return; if (DONG === dong) dong(); }
    function phim(e) {
      if (e.key !== 'Escape' || document.querySelector('.hoi-nen')) return;
      e.preventDefault(); e.stopPropagation(); thoat();
    }
    DONG = dong;
    window.addEventListener('keydown', phim, true); window.addEventListener('hashchange', dong);
    nen.addEventListener('mousedown', function (e) { if (e.target === nen) thoat(); });
    nen.addEventListener('click', function (e) { if (e.target.closest('[data-dong]')) thoat(); });
    document.body.appendChild(nen);
    return { nen: nen, q: function (s) { return nen.querySelector(s); }, dong: dong };
  }

  /* ================= THÊM / SỬA 1 NGƯỜI =================
   * o = { id, ten, sdt, gid, mon, diem, tien, lyDo, ghiChu }  (sửa: lấy từ danh sách)
   *     tu    : nơi thêm, vd "MOS · Hà Nội" (lần sau tự chọn lại đúng nhóm)
   *     monDs : [{ ten, chon }] các môn để tích
   *     tinh  : function (vị trí các môn đang tích) -> { tien, goi } số tiền gợi ý */
  async function mo(o) {
    o = o || {};
    if (!DATA) { try { await goi('refundList'); } catch (e) { bao(e.message, 'error'); return; } }
    const sua = !!o.id, tu = o.tu || 'Tự thêm', ds = o.monDs || [];
    // Nhóm chọn sẵn: nhóm dùng gần nhất cho cùng nơi thi / đợt này
    const truoc = tu !== 'Tự thêm' && DATA.rows.find(function (r) { return r.tu === tu; });
    let gid = o.gid || (truoc ? truoc.gid : '');
    const nhom = DATA.groups.filter(function (g) { return !g.an || g.id === gid; });
    const qt = WCB_LAYOUT.quanTri();        // tạo nhóm và mã hoàn: chỉ chế độ quản trị
    if (!nhom.length && !qt) { HOI.bao('Chưa có nhóm hoàn nào.\nQuản trị viên cần tạo nhóm và mã hoàn trước: bấm 🛠 Quản trị ở góc trên, vào Danh sách tiền hoàn → 🏷 Nhóm & mã hoàn.'); return; }
    if (!nhom.length) gid = MOI;
    let dau = '', tuGo = sua;       // tuGo: số tiền do bạn tự gõ, không tự tính lại nữa

    const w = cuaSo('<h3>' + (sua ? '✏️ Sửa thông tin hoàn tiền' : '💸 Thêm người cần hoàn tiền') + '</h3>' +
      '<div class="hh-2"><div><label class="nh" for="hhTen">Họ tên <i>*</i></label><input class="input" id="hhTen" maxlength="100" value="' + esc(o.ten) + '"></div>' +
        '<div><label class="nh" for="hhSdt">Số điện thoại</label><input class="input" id="hhSdt" maxlength="20" inputmode="tel" value="' + esc(o.sdt) + '"></div></div>' +
      '<label class="nh" for="hhGid">Nhóm <i>*</i></label><select class="input" id="hhGid"><option value="">Chọn nhóm…</option>' +
        nhom.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(g.ten + ' · ' + g.ma) + '</option>'; }).join('') + (qt ? '<option value="' + MOI + '">＋ Tạo nhóm mới…</option>' : '') + '</select>' +
      '<div class="hh-moi" id="hhMoi"><div class="hh-2"><div><label class="nh" for="hhMTen">Tên nhóm mới</label><input class="input" id="hhMTen" maxlength="80" placeholder="vd: MOS Hà Nội" value="' + esc(tu === 'Tự thêm' ? '' : tu.replace(' · ', ' ').slice(0, 80)) + '"></div>' +
        '<div><label class="nh" for="hhMMa">Mã hoàn (5 ký tự)</label><input class="input ma5" id="hhMMa" maxlength="5" placeholder="vd: MOSHN" autocomplete="off"></div></div></div>' +
      (ds.length ? '<label class="nh">Môn cần hoàn</label><div class="hh-mon" id="hhDs">' + ds.map(function (m, i) { return '<label><input type="checkbox" value="' + i + '"' + (m.chon ? ' checked' : '') + '> ' + esc(m.ten) + '</label>'; }).join('') + '</div>' : '') +
      '<div class="hh-2"><div' + (ds.length ? ' class="hidden"' : '') + '><label class="nh" for="hhMon">Môn</label><input class="input" id="hhMon" maxlength="300" placeholder="vd: Excel" value="' + esc(o.mon) + '"></div>' +
        '<div><label class="nh" for="hhDiem">Điểm thi (nếu có)</label><input class="input" id="hhDiem" maxlength="60" placeholder="vd: 4,5" value="' + esc(o.diem) + '"></div>' +
        '<div><label class="nh" for="hhTien">Số tiền hoàn</label><input class="input" id="hhTien" maxlength="16" placeholder="Gõ 870 = 870.000đ" autocomplete="off" value="' + (o.tien ? esc(Number(o.tien).toLocaleString('vi-VN')) : '') + '"><div class="hh-goi" id="hhGoi"></div></div></div>' +
      '<label class="nh" for="hhLyDo">Lý do</label><input class="input" id="hhLyDo" maxlength="300" list="hhLyDoDs" value="' + esc(o.lyDo) + '"><datalist id="hhLyDoDs">' + LY_DO.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>' +
      '<label class="nh" for="hhGhi">Ghi chú</label><textarea class="input" id="hhGhi" maxlength="1000">' + esc(o.ghiChu) + '</textarea>' +
      '<div class="hh-canh hidden" id="hhTrung"></div>' +
      '<div class="modal-actions" style="margin-top:16px;flex-wrap:wrap">' + (sua ? '<button class="btn btn-danger" type="button" id="hhXoa" style="margin-right:auto">🗑 Xóa</button>' : '') +
        '<button class="btn btn-ghost" type="button" data-dong>Đóng</button><button class="btn btn-primary" type="button" id="hhLuu">💾 Lưu</button></div>',
      function () { return chup() !== dau; });
    const q = w.q;
    q('#hhGid').value = gid;
    if (sua && o.tt === XONG) { q('#hhGid').disabled = true; q('#hhGid').title = 'Đã hoàn nên không đổi nhóm được'; }

    function chup() { return Array.prototype.map.call(w.nen.querySelectorAll('input, select, textarea'), function (e) { return e.type === 'checkbox' ? e.checked : e.value; }).join('|'); }
    function monChon() { return Array.prototype.map.call(w.nen.querySelectorAll('#hhDs input:checked'), function (c) { return Number(c.value); }); }
    function goiTien() {
      const k = o.tinh ? o.tinh(monChon()) : null;
      if (k && !tuGo) q('#hhTien').value = k.tien ? k.tien.toLocaleString('vi-VN') : '';
      const t = docTien(q('#hhTien').value);
      q('#hhGoi').textContent = [t < 0 ? 'Chưa đúng số tiền' : t ? '= ' + tienChu(t) : '', k && k.goi].filter(Boolean).join(' · ');
    }
    function hienMoi() { q('#hhMoi').classList.toggle('hidden', q('#hhGid').value !== MOI); }
    function trung() {
      const s = soGon(q('#hhSdt').value), L = s.length < 8 ? [] : DATA.rows.filter(function (r) { return r.id !== o.id && soGon(r.sdt) === s; });
      q('#hhTrung').classList.toggle('hidden', !L.length);
      q('#hhTrung').textContent = L.length ? '⚠ Số này đã có trong danh sách: ' + L.slice(0, 3).map(function (r) { return r.ten + ' (' + [r.nhom, r.mon, r.tien ? tienChu(r.tien) : '', r.tt].filter(Boolean).join(', ') + ')'; }).join('; ') + '. Vẫn lưu được nếu đây là lần hoàn khác.' : '';
    }
    q('#hhGid').addEventListener('change', hienMoi);
    q('#hhSdt').addEventListener('input', trung);
    q('#hhTien').addEventListener('input', function () { tuGo = true; goiTien(); });
    if (ds.length) q('#hhDs').addEventListener('change', goiTien);
    hienMoi(); goiTien(); trung(); dau = chup();
    setTimeout(function () { const e = q(o.ten ? '#hhLyDo' : '#hhTen'); if (e) e.focus(); }, 30);

    q('#hhLuu').addEventListener('click', async function () {
      const tien = docTien(q('#hhTien').value), g = q('#hhGid').value, b = this;
      const sai = function (id, t) { bao(t, 'error'); q(id).focus(); };
      if (!q('#hhTen').value.trim()) return sai('#hhTen', 'Chưa nhập họ tên.');
      if (!g) return sai('#hhGid', 'Hãy chọn nhóm.');
      if (g === MOI && !q('#hhMTen').value.trim()) return sai('#hhMTen', 'Chưa nhập tên nhóm mới.');
      if (g === MOI && !/^[a-z0-9]{5}$/i.test(q('#hhMMa').value.trim())) return sai('#hhMMa', 'Mã hoàn phải đúng 5 ký tự, chỉ gồm chữ không dấu và số.');
      if (ds.length && !monChon().length) { bao('Hãy tích ít nhất 1 môn cần hoàn.', 'error'); return; }
      if (tien < 0) return sai('#hhTien', 'Số tiền chưa đúng. Ví dụ gõ 870 = 870.000đ.');
      const gui = { rec: { id: o.id || '', ten: q('#hhTen').value.trim(), sdt: q('#hhSdt').value, gid: g === MOI ? '' : g, diem: q('#hhDiem').value.trim(), tien: tien, tu: tu,
        mon: ds.length ? monChon().map(function (i) { return ds[i].ten; }).join(', ') : q('#hhMon').value.trim(), lyDo: q('#hhLyDo').value.trim(), ghiChu: q('#hhGhi').value.trim() } };
      if (g === MOI) gui.newGroup = { ten: q('#hhMTen').value.trim(), ma: q('#hhMMa').value.trim() };
      ban(b, true);
      try { const r = await goi('refundSave', gui); if (DONG === w.dong) w.dong(); bao(r.message); }
      catch (e) { bao(e.message, 'error'); ban(b, false); }
    });
    if (sua) q('#hhXoa').addEventListener('click', async function () {
      if (!await HOI.hoi('Xóa ' + o.ten + ' khỏi danh sách tiền hoàn?\nKhông lấy lại được.')) return;
      ban(this, true, 'Đang xóa…');
      try { const r = await goi('refundDelete', { id: o.id }); if (DONG === w.dong) w.dong(); bao(r.message); }
      catch (e) { bao(e.message, 'error'); ban(this, false); }
    });
  }

  /* ================= NHÓM & MÃ HOÀN ================= */
  function moNhom() {
    if (!DATA) { bao('Danh sách chưa tải xong.', 'error'); return; }
    const w = cuaSo('<h3>🏷 Nhóm & mã hoàn</h3><div class="hh-goi" style="margin:-8px 0 12px">Mỗi nhóm 1 mã 5 ký tự, chỉ gồm chữ không dấu và số. Nhóm đã có người thì mã bị khóa và không xóa được, chỉ ẩn khỏi ô chọn.</div>' +
      '<div id="hhGrDs"></div><div class="modal-actions" style="margin-top:14px"><button class="btn btn-ghost" type="button" data-dong>Đóng</button></div>',
      function () { return Array.prototype.some.call(w.nen.querySelectorAll('.hh-gr input'), function (e) { return e.value !== e.defaultValue; }); });
    function ve() {
      const dem = {};
      DATA.rows.forEach(function (r) { dem[r.gid] = (dem[r.gid] || 0) + 1; });
      const dong = function (g) {
        const n = dem[g.id] || 0;
        return '<div class="hh-gr' + (g.an ? ' an' : '') + '" data-g="' + esc(g.id) + '"><input class="input" data-ten maxlength="80" aria-label="Tên nhóm" placeholder="Tên nhóm mới, vd: Ôn thi Đợt 4" value="' + esc(g.ten) + '">' +
          '<input class="input ma5" data-ma maxlength="5" aria-label="Mã hoàn" placeholder="OTD04" value="' + esc(g.ma) + '"' + (n ? ' disabled title="Nhóm đã có người nên khóa mã"' : '') + '>' +
          '<span class="hh-goi">' + (g.id ? n + ' người' : '') + '</span><div class="lam"><button class="btn btn-primary btn-sm" type="button" data-l="luu">' + (g.id ? 'Lưu' : '＋ Thêm') + '</button>' +
          (g.id ? '<button class="btn btn-ghost btn-sm" type="button" data-l="an">' + (g.an ? 'Hiện' : 'Ẩn') + '</button>' + (n ? '' : '<button class="btn btn-danger btn-sm" type="button" data-l="xoa" title="Xóa nhóm">🗑</button>') : '') + '</div></div>';
      };
      w.q('#hhGrDs').innerHTML = dong({ id: '', ten: '', ma: '' }) + DATA.groups.map(dong).join('');
    }
    ve();
    w.q('#hhGrDs').addEventListener('click', async function (e) {
      const b = e.target.closest('[data-l]'); if (!b) return;
      const d = b.closest('[data-g]'), g = DATA.groups.find(function (x) { return x.id === d.dataset.g; }), l = b.dataset.l;
      const ten = d.querySelector('[data-ten]').value.trim(), ma = d.querySelector('[data-ma]').value.trim();
      if (l === 'xoa' && !await HOI.hoi('Xóa nhóm "' + g.ten + '"?')) return;
      ban(b, true, '…');
      try {
        const r = l === 'xoa' ? await goi('refundGroupDelete', { id: g.id })
          : l === 'an' ? await goi('refundGroupSave', { id: g.id, ten: g.ten, ma: g.ma, an: !g.an })
          : await goi('refundGroupSave', { id: g ? g.id : '', ten: ten, ma: ma, an: !!(g && g.an) });
        bao(r.message); ve();
      } catch (er) { bao(er.message, 'error'); ban(b, false); }
    });
  }

  /* ================= MỤC TIỀN HOÀN ================= */
  WCB_VIEW({
    id: 'refund',
    title: 'Danh sách tiền hoàn',
    sub: 'Người cần hoàn tiền, theo nhóm và mã hoàn',
    css: CSS,
    actions: '<button class="btn btn-ghost btn-sm" type="button" id="hhNap">↻ Tải lại</button><button class="btn btn-ghost btn-sm" type="button" id="hhNhomBtn">🏷 Nhóm & mã hoàn</button><button class="btn btn-primary btn-sm" type="button" id="hhThem">➕ Thêm người</button>',
    html: '<div class="alert alert-error hidden" id="hhLoi" style="margin:0"></div>' +
      '<div class="card glass"><div class="hh-bar" id="hhTabs"></div>' +
      '<div class="hh-bar"><input class="input" id="hhQ" placeholder="🔍 Tìm tên, SĐT, mã hoàn, môn, lý do…" autocomplete="off"><select class="input" id="hhNhom" aria-label="Lọc theo nhóm"><option value="">Mọi nhóm</option></select></div>' +
      '<div class="table-wrap"><table class="hh-tbl"><thead><tr><th>Học viên</th><th>Nhóm, mã hoàn</th><th>Môn, điểm</th><th>Số tiền</th><th>Lý do, ghi chú</th><th>Trạng thái</th></tr></thead><tbody id="hhBody"></tbody></table></div>' +
      '<div style="text-align:center;margin-top:10px"><button class="btn btn-ghost btn-sm hidden" type="button" id="hhThemNua"></button></div></div>',

    mount: function (ctx) {
      const $ = ctx.$;
      let TAB = CHO, SO = PAGE;

      function ve() {
        if (!DATA) return;
        const cu = $('hhNhom').value;
        $('hhNhom').innerHTML = '<option value="">Mọi nhóm</option>' + DATA.groups.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(g.ten + ' · ' + g.ma) + '</option>'; }).join('');
        $('hhNhom').value = DATA.groups.some(function (g) { return g.id === cu; }) ? cu : '';
        const gid = $('hhNhom').value, q = $('hhQ').value.trim();
        const loc = DATA.rows.filter(function (r) { return (!gid || r.gid === gid) && TIM.khop([r.ten, r.sdt, r.ma, r.nhom, r.mon, r.lyDo, r.ghiChu].join(' '), q); });
        // Số người và tổng tiền trên các nút tính theo đúng nhóm, chữ đang lọc
        $('hhTabs').innerHTML = [[CHO, '⏳ Chờ hoàn'], [XONG, '✅ Đã hoàn'], ['', 'Tất cả']].map(function (t) {
          const L = loc.filter(function (r) { return !t[0] || r.tt === t[0]; });
          return '<button type="button" class="hh-tab' + (TAB === t[0] ? ' on' : '') + '" data-tt="' + t[0] + '"><b>' + t[1] + ' (' + L.length + ')</b><span>' + tienChu(L.reduce(function (a, r) { return a + r.tien; }, 0)) + '</span></button>';
        }).join('');
        const list = loc.filter(function (r) { return !TAB || r.tt === TAB; });
        $('hhBody').innerHTML = list.slice(0, SO).map(function (r) {
          const xong = r.tt === XONG;
          return '<tr data-id="' + esc(r.id) + '"><td><b>' + esc(r.ten) + '</b><div>' + esc(r.sdt) + '</div><div class="phu">' + esc(r.tu + ' · ' + r.taoLuc) + '</div></td>' +
            '<td>' + esc(r.nhom) + '<div style="margin-top:3px"><button type="button" class="hh-ma" data-ma="' + esc(r.ma) + '" title="Chép mã để dán vào nội dung chuyển khoản">' + esc(r.ma) + ' ⧉</button></div></td>' +
            '<td>' + esc(r.mon) + (r.diem ? '<div class="phu">Điểm: ' + esc(r.diem) + '</div>' : '') + '</td>' +
            '<td class="tien">' + (r.tien ? tienChu(r.tien) : '<span class="phu">Chưa ghi</span>') + '</td>' +
            '<td>' + esc(r.lyDo) + (r.ghiChu ? '<div class="phu ghi">' + esc(r.ghiChu) + '</div>' : '') + '</td>' +
            '<td><span class="badge ' + (xong ? 'badge-active' : 'badge-pending') + '">' + esc(r.tt) + '</span>' + (xong ? '<div class="phu">' + esc(r.hoanLuc + (r.nguoiHoan ? ' · @' + r.nguoiHoan : '')) + '</div>' : '') +
              '<div class="lam" style="margin-top:6px">' + (xong ? '<button class="btn btn-ghost btn-sm" type="button" data-l="tra">↩ Về chờ hoàn</button>' : '<button class="btn btn-ok btn-sm" type="button" data-l="xong">✅ Đã hoàn</button>') +
              '<button class="btn btn-ghost btn-sm" type="button" data-l="sua">✏️ Sửa</button></div></td></tr>';
        }).join('') || '<tr><td colspan="6"><div class="hh-trong">' + (q || gid ? 'Không có ai khớp bộ lọc.' : TAB === CHO ? 'Không có ai đang chờ hoàn.' : TAB === XONG ? 'Chưa hoàn cho ai.' : 'Danh sách trống. Bấm ➕ Thêm người để bắt đầu.') + '</div></td></tr>';
        $('hhThemNua').classList.toggle('hidden', list.length <= SO);
        $('hhThemNua').textContent = 'Xem thêm (còn ' + (list.length - SO) + ')';
      }
      async function nap() {
        if (!DATA) $('hhBody').innerHTML = '<tr><td colspan="6"><div class="hh-trong">Đang tải…</div></td></tr>';
        try { await goi('refundList'); $('hhLoi').classList.add('hidden'); return true; }
        catch (e) {
          $('hhLoi').textContent = e.message; $('hhLoi').classList.remove('hidden');
          if (!DATA) $('hhBody').innerHTML = '<tr><td colspan="6"><div class="hh-trong">Chưa tải được danh sách.</div></td></tr>';
        }
      }
      VE = ve;
      $('hhTabs').addEventListener('click', function (e) { const b = e.target.closest('[data-tt]'); if (b) { TAB = b.dataset.tt; SO = PAGE; ve(); } });
      ['input', 'change'].forEach(function (ev) { $(ev === 'input' ? 'hhQ' : 'hhNhom').addEventListener(ev, function () { SO = PAGE; ve(); }); });
      $('hhThemNua').addEventListener('click', function () { SO += PAGE; ve(); });
      $('hhThem').addEventListener('click', function () { mo({ gid: $('hhNhom').value }); });
      $('hhNhomBtn').addEventListener('click', moNhom);
      $('hhNap').addEventListener('click', async function () { ban(this, true, 'Đang tải…'); if (await nap()) bao('Đã tải lại danh sách.', 'info'); ban(this, false); });
      $('hhBody').addEventListener('click', async function (e) {
        const m = e.target.closest('[data-ma]'); if (m) { chep(m.dataset.ma); return; }
        const b = e.target.closest('[data-l]'); if (!b) return;
        const id = b.closest('[data-id]').dataset.id, r = DATA.rows.find(function (x) { return x.id === id; }), l = b.dataset.l;
        if (l === 'sua') { mo(r); return; }
        if (l === 'xong' && !HOI.lanNua(b, 'Ấn lần nữa: đã hoàn ' + (r.tien ? tienChu(r.tien) : '(chưa ghi tiền)'), r.id + r.tien)) return;
        if (l === 'tra' && !await HOI.hoi('Chuyển ' + r.ten + ' về Chờ hoàn?\nNgày hoàn đã ghi sẽ bị xóa.')) return;
        ban(b, true);
        try { bao((await goi('refundStatus', { id: id, done: l === 'xong' })).message); }
        catch (er) { bao(er.message, 'error'); ban(b, false); }
      });
      ve(); nap();
    },
    unmount: function () { VE = null; }
  });

  return { mo: mo, coQuyen: coQuyen, tienChu: tienChu };
})();
