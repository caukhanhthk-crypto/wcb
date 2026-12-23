/*********************************************************
 *  thk | Hộp thông báo chung, hiện ở GIỮA màn hình
 *  Thay cho khung thông báo xám của trình duyệt.
 *
 *  HOI.hoi('Câu hỏi?\nGiải thích thêm')  -> hỏi Đồng ý / Không
 *  HOI.bao('Đã xong.\nChi tiết')         -> báo kết quả, 1 nút Đã hiểu
 *  HOI.nhap('Tên mới:', 'tên cũ')        -> hỏi và cho gõ chữ
 *  HOI.lanNua(nút, 'Ấn lần nữa để cấp')  -> nút đổi đỏ, ấn lần 2 mới làm
 *********************************************************/
const HOI = (function () {
  'use strict';

  /* ✏️ Có thể sửa: chữ trên các nút */
  const NUT_DONG_Y = 'Đồng ý', NUT_KHONG = 'Không', NUT_DA_HIEU = 'Đã hiểu', NUT_LUU = 'Lưu';
  /* ✏️ Có thể sửa: câu hỏi bắt đầu bằng các chữ này thì nút Đồng ý có màu đỏ */
  const NGUY_HIEM = /^(Bỏ|Xóa|Thu hồi|Hủy|Đẩy|Khôi phục|Trả|Lấy lại|Bên tổ chức hủy)/i;
  /* ✏️ Có thể sửa: nút "Ấn lần nữa" tự trở lại bình thường sau mấy giây */
  const CHO_GIAY = 6;

  /* ✏️ Có thể sửa: màu sắc, kích thước */
  const CSS = `
.hoi-nen { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgba(40, 32, 20, .32); backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); animation: hoiNen .15s ease-out; }
.hoi-hop { width: 100%; max-width: 480px; max-height: 88vh; display: flex; flex-direction: column; box-sizing: border-box; padding: 24px 26px 20px;
  background: #fff; color: #1c1915; border: 1px solid #ece7de; border-top: 5px solid #f1b72c; border-radius: 22px; box-shadow: 0 24px 60px rgba(40, 32, 20, .25); animation: hoiHop .2s ease-out; }
.hoi-hop.do { border-top-color: #d92d20; }
.hoi-dau { display: flex; gap: 12px; align-items: flex-start; }
.hoi-dau i { flex: none; width: 38px; height: 38px; display: grid; place-items: center; border-radius: 50%; background: #fff4d6; font-style: normal; font-size: 19px; }
.hoi-hop.do .hoi-dau i { background: #fde8e8; }
.hoi-dau b { font-size: 18px; line-height: 1.4; padding-top: 5px; overflow-wrap: anywhere; }
.hoi-chu { margin: 10px 0 0 50px; overflow-y: auto; white-space: pre-line; font-size: 15px; line-height: 1.55; color: #3f3a33; overflow-wrap: anywhere; }
.hoi-hop input { width: 100%; box-sizing: border-box; margin-top: 14px; height: 42px; padding: 0 14px; font: inherit; font-size: 15px; border: 1px solid #e2dbcf; border-radius: 12px; }
.hoi-nut { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
.hoi-nut button { min-width: 104px; }
.hoi-hop.do .hoi-nut .btn-primary, .btn.hoi-lan2 { background: #d92d20 !important; border-color: #b42318 !important; color: #fff !important; }
@keyframes hoiNen { from { opacity: 0; } }
@keyframes hoiHop { from { opacity: 0; transform: translateY(10px) scale(.97); } }
@media (max-width: 520px) { .hoi-chu { margin-left: 0; } .hoi-nut button { flex: 1; } }
@media (prefers-reduced-motion: reduce) { .hoi-nen, .hoi-hop { animation: none; } }
`;

  const st = document.createElement('style'); st.id = 'hoiCss'; st.textContent = CSS; document.head.appendChild(st);

  let DONG = null;      // hàm đóng hộp đang mở

  function mo(kind, text, opt) {
    opt = opt || {};
    if (DONG) DONG(false);
    return new Promise(function (xong) {
      // Câu đầu là tiêu đề đậm, phần còn lại là giải thích
      const t = String(text == null ? '' : text).trim();
      const m = t.match(/^([^\n]*?\?)[ \t]+(?=\S)([\s\S]+)$/) || t.match(/^([^\n]*)\n([\s\S]+)$/) || [0, t, ''];
      const danger = kind === 'hoi' && (opt.danger === undefined ? NGUY_HIEM.test(t) : opt.danger);
      const truoc = document.activeElement;
      const nen = document.createElement('div'); nen.className = 'hoi-nen';
      nen.innerHTML = '<div class="hoi-hop' + (danger ? ' do' : '') + '" role="alertdialog" aria-modal="true" aria-labelledby="hoiT" aria-describedby="hoiC">' +
        '<div class="hoi-dau"><i aria-hidden="true">' + (kind === 'bao' ? '🔔' : kind === 'nhap' ? '✏️' : danger ? '⚠️' : '❓') + '</i><b id="hoiT"></b></div>' +
        '<div class="hoi-chu" id="hoiC"></div>' + (kind === 'nhap' ? '<input type="text" maxlength="200" aria-labelledby="hoiT">' : '') +
        '<div class="hoi-nut">' + (kind === 'bao' ? '' : '<button class="btn btn-ghost" type="button" data-kg></button>') + '<button class="btn btn-primary" type="button" data-ok></button></div></div>';
      const q = function (s) { return nen.querySelector(s); };
      q('#hoiT').textContent = m[1]; q('#hoiC').textContent = m[2].trim(); if (!m[2].trim()) q('#hoiC').remove();
      const ok = q('[data-ok]'), kg = q('[data-kg]'), inp = q('input');
      ok.textContent = opt.ok || (kind === 'bao' ? NUT_DA_HIEU : kind === 'nhap' ? NUT_LUU : NUT_DONG_Y);
      if (kg) kg.textContent = opt.khong || NUT_KHONG;
      if (inp) inp.value = opt.value || '';

      function dong(yes) {
        if (DONG !== dong) return;
        DONG = null;
        window.removeEventListener('keydown', phim, true); window.removeEventListener('hashchange', roi);
        nen.remove();
        if (truoc && document.contains(truoc) && truoc.focus) truoc.focus({ preventScroll: true });
        xong(kind === 'nhap' ? (yes ? inp.value : null) : !!yes);
      }
      function roi() { if (kind !== 'bao') dong(false); }     // chuyển sang mục khác khi đang hỏi = Không
      function phim(e) {                                       // phím bấm chỉ có tác dụng trong hộp này
        e.stopPropagation();
        const o = [inp, kg, ok].filter(Boolean), i = o.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); dong(false); }
        else if (e.key === 'Tab') { e.preventDefault(); o[(i + (e.shiftKey ? -1 : 1) + o.length) % o.length].focus(); }
        else if (i < 0) { e.preventDefault(); ok.focus(); }
        else if (e.key === 'Enter' && e.repeat) e.preventDefault();
        else if (e.key === 'Enter' && inp && o[i] === inp && !e.isComposing) { e.preventDefault(); dong(true); }
      }
      DONG = dong;
      ok.addEventListener('click', function () { dong(true); });
      if (kg) kg.addEventListener('click', function () { dong(false); });
      nen.addEventListener('click', function (e) { e.stopPropagation(); });
      nen.addEventListener('mousedown', function (e) { if (e.target === nen) e.preventDefault(); });   // bấm ra ngoài: giữ nguyên nút đang chọn
      window.addEventListener('keydown', phim, true); window.addEventListener('hashchange', roi);
      document.body.appendChild(nen);
      if (inp) { inp.focus(); inp.select(); } else ok.focus();
    });
  }

  /* Ấn lần 1: nút đổi đỏ và đổi chữ (trả về false). Ấn lần 2: trả về true.
     khoa: nội dung sắp làm; nếu nội dung đổi giữa 2 lần ấn thì phải ấn lại từ đầu. */
  function lanNua(nut, chu, khoa) {
    khoa = String(khoa === undefined ? chu : khoa);
    const cu = nut._hoi, dung = cu && cu.khoa === khoa;
    if (dung && Date.now() - cu.luc < 400) return false;       // bấm đúp nhanh: chưa tính là lần 2
    if (cu) cu.tat();
    if (dung) return true;
    const goc = nut.innerHTML;
    nut.textContent = chu; nut.classList.add('hoi-lan2');
    const x = nut._hoi = { khoa: khoa, luc: Date.now(), tat: function () {
      clearTimeout(x.hen); nut._hoi = null; nut.classList.remove('hoi-lan2');
      if (nut.textContent === chu) nut.innerHTML = goc;
    } };
    x.hen = setTimeout(x.tat, CHO_GIAY * 1000);
    return false;
  }

  return {
    hoi: function (text, opt) { return mo('hoi', text, opt); },
    bao: function (text, opt) { return mo('bao', text, opt); },
    nhap: function (text, value) { return mo('nhap', text, { value: value }); },
    lanNua: lanNua
  };
})();
