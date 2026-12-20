/*********************************************************
 *  thk | CÔNG VIỆC: 📚 ÔN THI SINH VIÊN  – bản 2.0
 *  Màn 1: các đợt ôn thi đã kết nối (thẻ) – Mở, 🔗 Sheet, ⚙️ Sửa kết nối, 🗄 Cất gọn
 *  Màn 2 (mở 1 đợt):
 *    🧾 Duyệt     : lấy danh sách chờ cấp, tích Loại bỏ, bấm Cấp dữ liệu
 *    📤 Cần gửi   : học viên đã cấp nhưng CHƯA gửi thông tin (mail hoặc Zalo)
 *    ✅ Đã gửi    : học viên đã gửi xong (mail hoặc tự đánh dấu đã gửi Zalo) – tìm được
 *    🗂 Loại / thu hồi
 *    ✉️ Mẫu tin nhắn: dùng chung cho mail và tin nhắn Zalo
 *  Bấm 1 học viên -> cửa sổ: thông tin, các môn (mã, tài liệu, nhóm Zalo), nội dung tin nhắn
 *  để 📋 sao chép gửi Zalo / ✉️ gửi mail / ✔ đánh dấu đã gửi.
 *  Cấp quyền Drive + gửi mail chạy bằng GMAIL CHỦ TÀI LIỆU (script trong file Sheet).
 *********************************************************/
(function () {
  const NEED = '2.1';   // phiên bản CapQuyenTaiLieu.gs cần có
  const STORE_ARC = 'thk_ot_arc';
  // ✏️ Có thể sửa: mẫu tin nhắn mặc định (khi đợt chưa lưu mẫu)
  const DEF_TPL = {
    subj: 'Anh The Time - Tài liệu ôn thi của {TEN}',
    head: 'Chào {TEN},\nAnh The Time gửi em thông tin các môn ôn thi em đã đăng ký:',
    each: '📘 {MON}\n🔑 Mã kích hoạt: {MA}\n📂 Tài liệu: {LINK}\n📖 Hướng dẫn học: {HD}\n💬 Nhóm Zalo {NHOM}: {LINKZALO}',
    foot: 'Có gì thắc mắc em nhắn Zalo trợ giảng 0981 577 136 nhé. Chúc em ôn thi tốt!\nAnh The Time'
  };
  const PH = [['{TEN}', 'Tên Zalo'], ['{GMAIL}', 'Gmail'], ['{MON}', 'Tên môn'], ['{MA}', 'Mã kích hoạt'], ['{LINK}', 'Link tài liệu'], ['{HD}', 'Hướng dẫn học'], ['{NHOM}', 'Tên nhóm Zalo'], ['{LINKZALO}', 'Link nhóm Zalo']];

  WCB_VIEW({
    id: 'onthi',
    title: 'Ôn thi sinh viên',
    sub: 'Đợt ôn thi đã kết nối',
    actions:
      '<span class="ot-actg" id="otActList"><button class="btn btn-primary btn-sm" id="otAddBtn" type="button">＋ Kết nối đợt</button></span>' +
      '<span class="ot-actg hidden" id="otActWork">' +
        '<button class="btn btn-ghost btn-sm" id="otBack" type="button">← Đợt</button>' +
        '<a class="btn btn-ghost btn-sm" id="otSheet" target="_blank" rel="noopener" title="Mở file Google Sheet của đợt">🔗 Google Sheet</a>' +
        '<button class="btn btn-ghost btn-sm" id="otConnBtn" type="button">⚙️ Kết nối</button>' +
        '<button class="btn btn-ghost btn-sm" id="otReload" type="button" title="Tải lại">↻</button>' +
      '</span>',

    css: `
.ot-actg { display: inline-flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ot-actg.hidden { display: none; }
/* Màn 1: thẻ đợt */
.ot-files { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 14px; }
.ot-fc { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.ot-fc .hd { display: flex; gap: 12px; align-items: flex-start; }
.ot-fc .ic { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; font-size: 22px; background: linear-gradient(135deg, #fff6dc, #ffe39a); box-shadow: inset 0 0 0 1px #f3d27a; flex: none; }
.ot-fc .nm { font-size: 16.5px; font-weight: 700; line-height: 1.3; }
.ot-fc .meta { font-size: 12.5px; color: var(--text-faint); margin-top: 2px; }
.ot-fc .ft { display: flex; gap: 6px; align-items: center; border-top: 1px solid var(--line); padding-top: 10px; margin-top: auto; }
.ot-fc .ft .open { flex: 1; justify-content: center; }
.ot-fc.add { border-style: dashed; background: #faf8f4; align-items: center; justify-content: center; text-align: center; cursor: pointer; min-height: 150px; color: var(--text-soft); }
.ot-fc.add b { font-size: 15px; color: var(--text); }
.ot-arc { margin-top: 16px; background: #faf8f4; border: 1px solid var(--line); border-radius: 16px; }
.ot-arc-h { display: flex; align-items: center; gap: 10px; padding: 12px 16px; cursor: pointer; font-weight: 700; }
.ot-arc-h .sp { flex: 1; }
.ot-arc-h small { font-weight: 400; color: var(--text-faint); }
.ot-arc-b { padding: 0 16px 12px; }
.ot-arc-i { display: flex; align-items: center; gap: 8px; padding: 9px 0; border-top: 1px solid var(--line); font-size: 14px; }
.ot-arc-i .t { flex: 1; min-width: 0; }
.ot-arc-i small { color: var(--text-faint); }
/* Màn 2 */
.ot-strip { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 10px 16px; font-size: 13.5px; color: var(--text-soft); margin-bottom: 12px; }
.ot-strip b { color: var(--text); }
.ot-strip .acc { font-weight: 700; color: #1f6b3d; background: #e6f6ec; border-radius: 999px; padding: 2px 10px; }
.ot-strip .sp { flex: 1; }
.ot-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--line); margin-bottom: 14px; flex-wrap: wrap; }
.ot-tabs button { border: 0; background: none; font: inherit; font-size: 15px; font-weight: 700; color: var(--text-faint); padding: 8px 13px 10px; cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -1px; }
.ot-tabs button.on { color: var(--text); border-bottom-color: #e0a21a; }
.ot-tabs button span { font-size: 12px; font-weight: 700; background: #f3efe8; color: var(--text-soft); padding: 1px 8px; border-radius: 999px; margin-left: 4px; }
.ot-tabs button.on span { background: #fff4d6; color: #7a4f00; }
.ot-tabs button span.hot { background: #e5383b; color: #fff; }
.ot-card { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 14px 16px; }
.ot-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.ot-bar .sp { flex: 1; }
.ot-bar input.input, .ot-bar select.input { height: 36px; width: auto; }
.ot-sum { font-size: 14px; color: var(--text-soft); }
.ot-sum b { color: var(--text); }
.ot-g { border: 1px solid var(--k-edge); border-radius: 14px; margin-bottom: 10px; overflow: hidden; }
.ot-gh { display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: center; padding: 10px 14px; background: #faf8f4; font-size: 13.5px; color: var(--text-soft); }
.ot-gh b { font-size: 15px; color: var(--text); }
.ot-gh .sp { flex: 1; }
.ot-gh a { color: #a86b00; }
.ot-r { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 9px 14px; border-top: 1px solid var(--line); font-size: 14px; }
.ot-r input[type=checkbox] { width: 18px; height: 18px; accent-color: #d99a0b; cursor: pointer; }
.ot-r.out { background: #fdf1f1; }
.ot-r.out .mon { text-decoration: line-through; color: var(--text-faint); }
.ot-r .note { font-size: 12.5px; color: var(--text-faint); }
/* Danh sách học viên (Cần gửi / Đã gửi / Khác) */
.ot-st { display: grid; grid-template-columns: 34px minmax(170px, 1.1fr) minmax(0, 2fr) 190px; gap: 12px; align-items: center; padding: 11px 14px; border: 1px solid var(--k-edge); border-radius: 14px; margin-bottom: 8px; cursor: pointer; transition: border-color .15s, background .15s; background: #fff; }
.ot-st:hover { border-color: #e8cf8e; background: #fffaf0; }
.ot-st.head { cursor: default; border: 0; background: none; padding-top: 0; padding-bottom: 4px; font-size: 12px; font-weight: 700; color: var(--text-faint); text-transform: uppercase; letter-spacing: .04em; }
.ot-st input[type=checkbox] { width: 18px; height: 18px; accent-color: #d99a0b; cursor: pointer; }
.ot-st .who b { display: block; font-size: 15px; }
.ot-st .who span { display: block; font-size: 12.5px; color: var(--text-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ot-mons { display: flex; flex-wrap: wrap; gap: 5px; }
.ot-mon { font-size: 12.5px; background: #f7f4ee; border: 1px solid var(--k-edge); border-radius: 999px; padding: 2px 10px; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ot-mon.err { background: #fdecee; border-color: #f0b9bf; color: #b4232f; }
.ot-mon.off { text-decoration: line-through; color: var(--text-faint); }
.ot-st .stt { text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.ot-chip { display: inline-block; font-size: 12px; font-weight: 700; padding: 2px 9px; border-radius: 999px; background: #f3efe8; color: var(--text-soft); white-space: nowrap; }
.ot-chip.ok { background: #e6f6ec; color: #1f6b3d; }
.ot-chip.bad { background: #fdecee; color: #b4232f; }
.ot-chip.wait { background: #fff4d6; color: #7a4f00; }
.ot-chip.gray { background: #eceae6; color: #6a6358; }
.ot-chip.zalo { background: #e7f0ff; color: #0052cc; }
.ot-code { font: 700 13px ui-monospace, Consolas, monospace; background: #fff8e1; border: 1px dashed #e8cf8e; border-radius: 8px; padding: 2px 8px; cursor: pointer; }
.ot-small { font-size: 12.5px; color: var(--text-faint); }
.ot-empty { text-align: center; padding: 34px 16px; color: var(--text-faint); }
.ot-empty .big { font-size: 40px; }
.ot-selbar { position: sticky; bottom: 10px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; background: #fff; border: 1px solid #e8cf8e; border-radius: 14px; box-shadow: 0 10px 30px rgba(60,48,25,.18); padding: 10px 14px; margin-top: 10px; z-index: 5; }
/* Mẫu */
.ot-tpl { display: grid; grid-template-columns: minmax(0, 1fr) 420px; gap: 16px; align-items: start; }
.ot-tpl label { display: block; font-size: 13px; font-weight: 700; margin: 10px 0 4px; }
.ot-tpl textarea, .ot-tpl input, .ot-sm textarea, .ot-sm input { width: 100%; font: inherit; font-size: 14px; line-height: 1.5; border: 1px solid var(--field-border); border-radius: 12px; padding: 8px 12px; background: #fff; color: var(--text); }
.ot-tpl textarea { min-height: 90px; resize: vertical; }
.ot-ph { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.ot-ph button { border: 1px solid var(--k-edge); background: #fff; border-radius: 999px; padding: 3px 10px; font: inherit; font-size: 12.5px; cursor: pointer; }
.ot-prev { white-space: pre-wrap; font-family: system-ui, Arial, sans-serif; font-size: 13.5px; line-height: 1.55; background: #faf8f4; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; max-height: 60vh; overflow: auto; }
/* Cửa sổ học viên */
.ot-sm { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 18px; }
.ot-info { display: grid; grid-template-columns: 110px 1fr; gap: 6px 10px; font-size: 14px; margin-bottom: 12px; }
.ot-info span { color: var(--text-faint); }
.ot-info b { font-weight: 600; word-break: break-word; }
.ot-sub { border: 1px solid var(--k-edge); border-radius: 12px; padding: 10px 12px; margin-bottom: 8px; font-size: 13.5px; }
.ot-sub .t { display: flex; gap: 8px; align-items: center; font-weight: 700; font-size: 14px; }
.ot-sub .t .sp { flex: 1; }
.ot-sub .l { margin-top: 5px; display: flex; gap: 6px; align-items: baseline; color: var(--text-soft); word-break: break-all; }
.ot-sub .l a { color: #a86b00; }
.ot-sub.off { opacity: .6; }
.ot-sm .lab { font-size: 13px; font-weight: 700; margin: 8px 0 4px; display: flex; align-items: center; gap: 8px; }
.ot-sm .lab .sp { flex: 1; }
.ot-sm textarea { min-height: 330px; resize: vertical; font-family: system-ui, Arial, sans-serif; font-size: 13.5px; }
.ot-sent { border-radius: 12px; padding: 10px 12px; font-size: 13.5px; margin-bottom: 8px; background: #e6f6ec; color: #1f6b3d; font-weight: 600; }
.ot-sent.no { background: #fff4d6; color: #7a4f00; }
/* Kết nối */
.ot-form label { display: block; font-size: 13px; font-weight: 700; margin: 10px 0 4px; }
.ot-form input { width: 100%; }
.ot-guide { font-size: 13.5px; line-height: 1.6; background: #faf8f4; border-radius: 12px; padding: 10px 14px; margin-top: 12px; }
.ot-guide summary { cursor: pointer; font-weight: 700; }
.ot-guide ol { margin: 6px 0 0 18px; }
@media (max-width: 1100px) {
  .ot-tpl, .ot-sm { grid-template-columns: 1fr; }
  .ot-st { grid-template-columns: 30px 1fr; }
  .ot-st > :nth-child(n+3) { grid-column: 2; }
  .ot-st .stt { align-items: flex-start; text-align: left; flex-direction: row; flex-wrap: wrap; }
  .ot-st.head { display: none; }
}
`,

    html: `
<div class="alert alert-error hidden" id="otErr"></div>

<!-- ===== MÀN 1: CÁC ĐỢT ===== -->
<div id="otList">
  <div class="ot-files" id="otFiles"></div>
  <div class="ot-arc hidden" id="otArc">
    <div class="ot-arc-h" id="otArcH">🗄 Đã cất gọn <span class="ot-chip" id="otArcN">0</span> <small>đợt đã xong, không hiện ở trên</small><span class="sp"></span><span id="otArcT">Mở ▾</span></div>
    <div class="ot-arc-b hidden" id="otArcB"></div>
  </div>
</div>

<!-- ===== MÀN 2: 1 ĐỢT ===== -->
<div id="otWork" class="hidden">
  <div class="ot-strip" id="otStrip">Đang kết nối…</div>
  <div class="ot-tabs" id="otTabs">
    <button type="button" data-tab="duyet" class="on">🧾 Duyệt <span id="otNDuyet">0</span></button>
    <button type="button" data-tab="send">📤 Cần gửi <span id="otNSend">0</span></button>
    <button type="button" data-tab="sent">✅ Đã gửi <span id="otNSent">0</span></button>
    <button type="button" data-tab="other">🗂 Loại / thu hồi <span id="otNOther">0</span></button>
    <button type="button" data-tab="tpl">✉️ Mẫu tin nhắn</button>
  </div>

  <div id="otPDuyet" class="ot-card">
    <div class="ot-bar">
      <button class="btn btn-ghost" type="button" id="otRefresh" title="Đọc lại sheet Data, lọc học viên hợp lệ (tự bỏ trùng)">↻ Lấy danh sách chờ cấp</button>
      <span class="ot-sum" id="otDSum"></span><span class="sp"></span>
      <button class="btn btn-primary" type="button" id="otCap" disabled>✅ Cấp dữ liệu</button>
    </div>
    <div id="otDList"></div>
  </div>

  <div id="otPList" class="ot-card hidden">
    <div class="ot-bar">
      <input class="input" id="otQ" placeholder="🔍 Tìm tên, gmail, SĐT, môn, mã kích hoạt…" style="flex:1;min-width:220px" autocomplete="off">
      <select class="input hidden" id="otHow"><option value="">Mọi cách gửi</option><option value="mail">✉️ Gửi mail</option><option value="zalo">💬 Gửi Zalo</option></select>
      <span id="otSendActs" class="ot-actg">
        <button class="btn btn-ghost" type="button" id="otShare">🔁 Chia sẻ lại tài liệu lỗi</button>
        <button class="btn btn-ghost" type="button" id="otFillAll" title="Điền nội dung theo mẫu cho các học viên chưa có nội dung">✨ Điền nội dung theo mẫu</button>
        <button class="btn btn-primary" type="button" id="otMailAll">✉️ Gửi mail các học viên sẵn sàng</button>
      </span>
    </div>
    <div id="otSList"></div>
    <div class="ot-selbar hidden" id="otSel"><b id="otSelN"></b><span style="flex:1"></span>
      <button class="btn btn-ghost btn-sm" type="button" id="otSelClear">Bỏ chọn</button>
      <button class="btn btn-ghost btn-sm" type="button" id="otSelMail">✉️ Gửi mail</button>
      <button class="btn btn-primary btn-sm" type="button" id="otSelMark">✔ Đánh dấu đã gửi (Zalo)</button></div>
  </div>

  <div id="otPTpl" class="ot-card hidden">
    <div class="ot-tpl">
      <div>
        <div style="color:var(--text-soft);font-size:13.5px">Dùng chung cho <b>mail</b> và <b>tin nhắn Zalo</b>. Nội dung = <b>Mở đầu</b> + <b>mỗi môn 1 khối</b> + <b>Kết thư</b>. Bấm vào chữ trong ngoặc nhọn để chèn. Dòng nào có chỗ {…} trống (vd môn miễn phí không có mã) tự bỏ.</div>
        <div class="ot-ph" id="otPh"></div>
        <label>Tiêu đề mail</label><input class="input" id="otTSubj" maxlength="200">
        <label>Mở đầu</label><textarea id="otTHead"></textarea>
        <label>Mỗi môn</label><textarea id="otTEach" style="min-height:130px"></textarea>
        <label>Kết thư</label><textarea id="otTFoot"></textarea>
        <div class="ot-bar" style="margin-top:12px"><button class="btn btn-primary" type="button" id="otTSave">💾 Lưu mẫu</button></div>
      </div>
      <div><label>Xem trước (học viên mới nhất)</label><div class="ot-prev" id="otTPrev">Chưa có học viên đã cấp.</div></div>
    </div>
  </div>
</div>

<!-- Cửa sổ: 1 học viên -->
<div class="modal-backdrop hidden" id="otMStu">
  <div class="modal glass" style="max-width:1080px">
    <h3 id="otSTitle">Học viên</h3>
    <div class="ot-sm">
      <div>
        <div class="ot-info" id="otSInfo"></div>
        <div class="lab">📚 Các môn đăng ký</div>
        <div id="otSSubs"></div>
      </div>
      <div>
        <div id="otSSent"></div>
        <div class="lab">✉️ Tiêu đề mail</div><input class="input" id="otSSubj" maxlength="200">
        <div class="lab">💬 Nội dung (sao chép gửi Zalo, hoặc gửi mail)<span class="sp"></span>
          <button class="btn btn-ghost btn-sm" type="button" id="otSFill" title="Điền lại theo mẫu">✨ Theo mẫu</button></div>
        <textarea id="otSText"></textarea>
      </div>
    </div>
    <div class="modal-actions" style="flex-wrap:wrap">
      <button class="btn btn-ghost" type="button" id="otSUnmark" style="margin-right:auto">↩ Bỏ đánh dấu đã gửi</button>
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-ghost" type="button" id="otSSave">💾 Lưu nội dung</button>
      <button class="btn btn-ghost" type="button" id="otSCopy">📋 Sao chép tin nhắn</button>
      <button class="btn btn-ghost" type="button" id="otSMark">✔ Đánh dấu đã gửi (Zalo)</button>
      <button class="btn btn-primary" type="button" id="otSMail">✉️ Gửi mail</button>
    </div>
  </div>
</div>

<!-- Cửa sổ: kết nối đợt -->
<div class="modal-backdrop hidden" id="otMConn">
  <div class="modal glass" style="max-width:720px">
    <h3 id="otFTitle">➕ Kết nối đợt ôn thi</h3>
    <div class="ot-form">
      <label>Tên đợt</label><input class="input" id="otFName" maxlength="80" placeholder="vd: Ôn thi SV APD Đợt 4 HK1 2026-2027">
      <label>Link file Google Sheet (để mở nhanh)</label><input class="input" id="otFSheet" placeholder="https://docs.google.com/spreadsheets/d/…">
      <label>Link Ứng dụng web của script trong file (kết thúc bằng /exec)</label><input class="input" id="otFApi" placeholder="https://script.google.com/macros/s/…/exec">
      <label>Mã kết nối</label><input class="input" id="otFKey" type="password" autocomplete="off" placeholder="dán mã từ menu Anh The Time > 6. Kết nối web thk">
    </div>
    <details class="ot-guide"><summary>📖 Cách lấy link Ứng dụng web và mã kết nối (làm bằng gmail chủ tài liệu)</summary>
      <ol>
        <li>Đăng nhập Google bằng <b>gmail chủ tài liệu</b>, mở file Sheet đợt ôn thi.</li>
        <li>Tiện ích mở rộng → Apps Script → dán <b>CapQuyenTaiLieu.gs bản 2.1</b> → Lưu.</li>
        <li>Quay lại Sheet, tải lại trang → menu <b>Anh The Time → 6. Kết nối web thk</b> → chép <b>mã kết nối</b>.</li>
        <li>Apps Script: <b>Triển khai → Tác vụ triển khai mới</b> → <b>Ứng dụng web</b> → Thực thi: <b>Tôi</b> → Ai có quyền truy cập: <b>Bất kỳ ai</b> → chép link <b>/exec</b>.</li>
      </ol></details>
    <div class="modal-actions">
      <button class="btn btn-ghost" type="button" id="otFDel" style="margin-right:auto;color:#b4232f">🗑 Bỏ đợt khỏi thk</button>
      <button class="btn btn-ghost" type="button" data-ot-close>Đóng</button>
      <button class="btn btn-primary" type="button" id="otFSave">✔ Lưu &amp; kiểm tra</button>
    </div>
  </div>
</div>
`,

    mount: function (ctx) {
      const esc = ctx.esc || WCB_LAYOUT.esc, toast = ctx.toast;
      const $ = function (id) { return document.getElementById(id); };
      let FILES = [], CUR = '', INFO = null, DUYET = [], CP = [], TPL = null, TAB = 'duyet', SEL = {}, STU = '', EDIT_ID = '';

      function busy(b, on, t) { if (!b) return; if (on) { b.dataset.t = b.innerHTML; b.disabled = true; if (t) b.textContent = t; } else { b.disabled = false; if (b.dataset.t) b.innerHTML = b.dataset.t; } }
      function err(msg) { $('otErr').textContent = msg || ''; $('otErr').classList.toggle('hidden', !msg); }
      async function api(op, args) { return WCB.call('ontCall', Object.assign({ id: CUR, op: op }, args || {})); }
      function closeM() { ['otMStu', 'otMConn'].forEach(function (id) { $(id).classList.add('hidden'); }); }
      document.querySelectorAll('[data-ot-close]').forEach(function (b) { b.addEventListener('click', closeM); });
      ['otMStu', 'otMConn'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === this) closeM(); }); });
      ctx.on(document, 'keydown', function (e) { if (e.key === 'Escape') closeM(); });
      async function copy(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } }
      function groupBy(list) {
        const m = new Map();
        list.forEach(function (x) { if (!m.has(x.ma)) m.set(x.ma, []); m.get(x.ma).push(x); });
        return Array.from(m.entries());
      }
      function clean(rows) { return (rows || []).map(function (x) { x.sdt = String(x.sdt || '').replace(/^'/, ''); return x; }); }
      function short(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
      function oldScript(e) { return /không hợp lệ: markSent/i.test(e.message) ? 'Script trong file Sheet chưa phải bản ' + NEED + '. Dán CapQuyenTaiLieu.gs mới rồi Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới.' : e.message; }

      /* ================= MÀN 1: CÁC ĐỢT ================= */
      function showList() {
        CUR = ''; closeM();
        $('otList').classList.remove('hidden'); $('otWork').classList.add('hidden');
        $('otActList').classList.remove('hidden'); $('otActWork').classList.add('hidden');
        ctx.setSub && ctx.setSub('Đợt ôn thi đã kết nối');
        drawFiles();
      }
      function drawFiles() {
        const act = FILES.filter(function (f) { return !f.archived; }), arc = FILES.filter(function (f) { return f.archived; });
        $('otFiles').innerHTML = act.map(function (f) {
          return '<div class="ot-fc"><div class="hd"><div class="ic">📚</div><div style="min-width:0"><div class="nm">' + esc(f.name) + '</div>' +
            '<div class="meta">Thêm ' + esc(f.added || '') + (f.by ? ' · @' + esc(f.by) : '') + '</div></div></div>' +
            '<div class="ft"><button class="btn btn-primary btn-sm open" type="button" data-open="' + esc(f.id) + '">Mở</button>' +
            '<a class="btn btn-ghost btn-sm" href="' + esc(f.sheetUrl) + '" target="_blank" rel="noopener" title="Mở Google Sheet">🔗</a>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-edit="' + esc(f.id) + '" title="Sửa kết nối">⚙️</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-arc="' + esc(f.id) + '" title="Cất gọn (đợt đã xong)">🗄</button></div></div>';
        }).join('') + '<div class="ot-fc add" id="otAddCard"><div style="font-size:28px">＋</div><b>Kết nối đợt ôn thi</b><span class="ot-small">Dán link Ứng dụng web + mã kết nối</span></div>';
        $('otArc').classList.toggle('hidden', !arc.length);
        $('otArcN').textContent = arc.length;
        $('otArcB').innerHTML = arc.map(function (f) {
          return '<div class="ot-arc-i"><div class="t"><b>' + esc(f.name) + '</b> <small>· cất ngày ' + esc(f.archived) + '</small></div>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-open="' + esc(f.id) + '">Mở xem</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-unarc="' + esc(f.id) + '">↩ Lấy ra</button>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-del="' + esc(f.id) + '" title="Bỏ khỏi thk">🗑</button></div>';
        }).join('');
        let open = false; try { open = localStorage.getItem(STORE_ARC) === '1'; } catch (e) { /* bỏ qua */ }
        $('otArcB').classList.toggle('hidden', !open); $('otArcT').textContent = open ? 'Đóng ▴' : 'Mở ▾';
      }
      $('otArcH').addEventListener('click', function () {
        const open = $('otArcB').classList.toggle('hidden') === false;
        $('otArcT').textContent = open ? 'Đóng ▴' : 'Mở ▾';
        try { localStorage.setItem(STORE_ARC, open ? '1' : '0'); } catch (e) { /* bỏ qua */ }
      });
      async function onFilesClick(e) {
        if (e.target.closest('#otAddCard')) { openConn(null); return; }
        const o = e.target.closest('[data-open]'); if (o) { openFile(o.dataset.open); return; }
        const ed = e.target.closest('[data-edit]'); if (ed) { openConn(FILES.find(function (f) { return f.id === ed.dataset.edit; })); return; }
        const a = e.target.closest('[data-arc],[data-unarc]');
        if (a) {
          const on = !!a.dataset.arc;
          if (on && !confirm('Cất gọn đợt này? Đợt chuyển xuống ngăn "Đã cất gọn" (vẫn mở xem được).')) return;
          try { const r = await WCB.call('ontArchive', { id: a.dataset.arc || a.dataset.unarc, on: on }); FILES = r.files; drawFiles(); toast(r.message, 'success'); } catch (er) { toast(er.message, 'error'); }
          return;
        }
        const d = e.target.closest('[data-del]');
        if (d) {
          if (!confirm('Bỏ đợt này khỏi thk? (file Google Sheet và dữ liệu vẫn giữ nguyên)')) return;
          try { const r = await WCB.call('ontRemoveFile', { id: d.dataset.del }); FILES = r.files; drawFiles(); toast(r.message, 'success'); } catch (er) { toast(er.message, 'error'); }
        }
      }
      $('otFiles').addEventListener('click', onFilesClick);
      $('otArcB').addEventListener('click', onFilesClick);
      $('otAddBtn').addEventListener('click', function () { openConn(null); });

      async function loadFiles() {
        try { const r = await WCB.call('ontFiles'); FILES = r.files || []; err(''); }
        catch (e) { err(/không hợp lệ/i.test(e.message) ? 'Apps Script wcb-api chưa có OnThi.gs mới (hoặc chưa triển khai phiên bản mới).' : e.message); }
        drawFiles();
      }

      /* ================= MÀN 2: 1 ĐỢT ================= */
      function openFile(id) {
        const f = FILES.find(function (x) { return x.id === id; }); if (!f) return;
        CUR = id; SEL = {};
        $('otList').classList.add('hidden'); $('otWork').classList.remove('hidden');
        $('otActList').classList.add('hidden'); $('otActWork').classList.remove('hidden');
        $('otSheet').href = f.sheetUrl;
        ctx.setSub && ctx.setSub('📄 ' + f.name + (f.archived ? ' · 🗄 đã cất gọn' : ''));
        loadAll();
      }
      $('otBack').addEventListener('click', showList);
      $('otReload').addEventListener('click', function () { loadAll(); });

      async function loadAll(refresh) {
        err('');
        $('otStrip').textContent = 'Đang kết nối tới script của file ôn thi…';
        try {
          const res = await Promise.all([api('info'), api('duyet', { refresh: !!refresh }), api('list'), api('tpl')]);
          INFO = res[0]; DUYET = clean(res[1].rows); CP = clean(res[2].rows); TPL = res[3].tpl || DEF_TPL;
          if (INFO.version !== NEED) err('Script trong file Sheet đang là bản ' + (INFO.version || 'cũ') + '. Hãy dán CapQuyenTaiLieu.gs bản ' + NEED + ' rồi Triển khai → Quản lý tác vụ triển khai → ✏️ → Phiên bản mới (để dùng ✔ Đánh dấu đã gửi).');
          drawAll(); drawTplForm();
        } catch (e) {
          $('otStrip').innerHTML = '⚠️ Không kết nối được. Bấm <b>⚙️ Kết nối</b> để kiểm tra link Ứng dụng web và mã kết nối.';
          err(e.message);
        }
      }
      function drawAll() { drawStrip(); drawDuyet(); drawList(); if (STU && !$('otMStu').classList.contains('hidden')) openStu(STU, true); }

      // Phân loại từng học viên (lượt đăng ký)
      function students() {
        return groupBy(CP).map(function (g) {
          const rows = g[1], cap = rows.filter(function (x) { return x.tt === 'Đã cấp'; });
          const sentRow = rows.find(function (x) { return String(x.mail).indexOf('Đã gửi') === 0; });
          const sent = sentRow ? sentRow.mail : '';
          const kind = !cap.length ? 'other' : sent ? 'sent' : 'send';
          return { ma: g[0], rows: rows, cap: cap, x: rows[0], sent: sent, zalo: /^Đã gửi Zalo/.test(sent), kind: kind,
            hasBody: cap.some(function (y) { return String(y.noiDung).trim(); }),
            shareErr: cap.some(function (y) { return /^(Lỗi|Chờ)/.test(y.share); }),
            mailErr: (rows.find(function (y) { return /^Lỗi/.test(y.mail); }) || {}).mail || '' };
        });
      }
      function drawStrip() {
        const S = students(), n = function (k) { return S.filter(function (s) { return s.kind === k; }).length; };
        $('otStrip').innerHTML = '✉️ Cấp quyền &amp; gửi mail bằng <span class="acc">' + esc(INFO.account || '?') + '</span>' +
          '<span>Hạn mức mail hôm nay còn <b>' + esc(INFO.quota) + '</b></span>' +
          '<span>📤 Cần gửi <b>' + n('send') + '</b> · ✅ Đã gửi <b>' + n('sent') + '</b></span><span class="sp"></span><span>📄 ' + esc(INFO.ssName || '') + '</span>';
        $('otNDuyet').textContent = DUYET.length;
        $('otNSend').textContent = n('send'); $('otNSend').classList.toggle('hot', n('send') > 0);
        $('otNSent').textContent = n('sent'); $('otNOther').textContent = n('other');
      }

      /* ---------- Tabs ---------- */
      $('otTabs').addEventListener('click', function (e) {
        const b = e.target.closest('[data-tab]'); if (!b) return;
        TAB = b.dataset.tab; SEL = {};
        document.querySelectorAll('#otTabs [data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
        $('otPDuyet').classList.toggle('hidden', TAB !== 'duyet');
        $('otPList').classList.toggle('hidden', ['send', 'sent', 'other'].indexOf(TAB) < 0);
        $('otPTpl').classList.toggle('hidden', TAB !== 'tpl');
        if (TAB === 'tpl') drawTplPrev(); else drawList();
      });

      /* ---------- 🧾 DUYỆT ---------- */
      function drawDuyet() {
        const nLoai = DUYET.filter(function (x) { return x.loai; }).length, nCap = DUYET.length - nLoai;
        $('otDSum').innerHTML = DUYET.length ? 'Sẽ cấp <b>' + nCap + '</b> môn · Loại bỏ <b>' + nLoai + '</b> môn · ' + groupBy(DUYET).length + ' lượt đăng ký' : '';
        $('otCap').disabled = !DUYET.length;
        $('otCap').textContent = '✅ Cấp dữ liệu' + (DUYET.length ? ' (' + nCap + ' môn)' : '');
        if (!DUYET.length) { $('otDList').innerHTML = '<div class="ot-empty"><div class="big">✅</div>Không có học viên hợp lệ nào chờ cấp.<br>Bấm <b>↻ Lấy danh sách chờ cấp</b> để đọc lại đăng ký mới.</div>'; return; }
        $('otDList').innerHTML = groupBy(DUYET).map(function (g) {
          const x = g[1][0];
          return '<div class="ot-g"><div class="ot-gh"><b>' + esc(x.zalo || '(không tên)') + '</b><span>' + esc(x.gmail) + '</span><span>📞 ' + esc(x.sdt) + '</span>' +
            (x.khoa ? '<span>Khóa ' + esc(x.khoa) + '</span>' : '') + '<span>🕒 ' + esc(x.time) + '</span><span class="sp"></span>' +
            (x.bill ? '<a href="' + esc(x.bill) + '" target="_blank" rel="noopener">🧾 Xem bill</a>' : '<span class="ot-chip bad">Chưa có bill</span>') + '</div>' +
            (x.note ? '<div class="ot-r" style="grid-template-columns:1fr"><span class="note">💬 ' + esc(x.note) + '</span></div>' : '') +
            g[1].map(function (r) {
              return '<label class="ot-r' + (r.loai ? ' out' : '') + '"><input type="checkbox" data-tick="' + esc(r.ma) + '|' + r.stt + '"' + (r.loai ? ' checked' : '') + ' title="Tích = Loại bỏ, không cấp môn này">' +
                '<span class="mon">' + esc(r.mon) + '</span><span>' + (r.loai ? '<span class="ot-chip bad">Loại bỏ</span>' : '<span class="ot-chip ok">Sẽ cấp</span>') + '</span></label>';
            }).join('') + '</div>';
        }).join('') + '<div class="ot-small" style="margin-top:6px">Tích ô = <b>Loại bỏ</b> môn đó (ghi luôn vào sheet Duyệt). Học viên trùng đã được tự loại, không hiện ở đây.</div>';
      }
      $('otDList').addEventListener('change', async function (e) {
        const cb = e.target.closest('[data-tick]'); if (!cb) return;
        const p = cb.dataset.tick.split('|'), stt = Number(p.pop()), ma = p.join('|');
        const row = DUYET.find(function (x) { return x.ma === ma && x.stt === stt; }); if (!row) return;
        row.loai = cb.checked; drawDuyet();
        try { await api('tick', { items: [{ ma: ma, stt: stt, on: row.loai }] }); }
        catch (er) { row.loai = !row.loai; drawDuyet(); toast(er.message, 'error'); }
      });
      $('otRefresh').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lọc…');
        try { const r = await api('duyet', { refresh: true }); DUYET = clean(r.rows); drawDuyet(); drawStrip(); toast('Có ' + DUYET.length + ' môn hợp lệ chờ cấp.', 'success'); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      $('otCap').addEventListener('click', async function () {
        const nLoai = DUYET.filter(function (x) { return x.loai; }).length, nCap = DUYET.length - nLoai;
        if (!confirm('Cấp dữ liệu?\n- Cấp: ' + nCap + ' môn\n- Loại bỏ: ' + nLoai + ' môn\n\nWeb sẽ cấp mã, ghi sheet Cấp phát và chia sẻ tài liệu Drive bằng ' + (INFO && INFO.account) + '.')) return;
        const b = this; busy(b, true, 'Đang cấp… (có thể mất 1 phút)');
        try { const r = await api('cap', { expect: { cap: nCap, loai: nLoai } }); alert(r.message + '\n\nHọc viên vừa cấp nằm ở tab 📤 Cần gửi.'); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- 📤 CẦN GỬI / ✅ ĐÃ GỬI / 🗂 KHÁC ---------- */
      function readyMail() { return students().filter(function (s) { return s.kind === 'send' && s.hasBody; }); }
      function drawList() {
        if (['send', 'sent', 'other'].indexOf(TAB) < 0) return;
        $('otSendActs').classList.toggle('hidden', TAB !== 'send');
        $('otHow').classList.toggle('hidden', TAB !== 'sent');
        const S = students();
        const nErr = S.filter(function (s) { return s.kind === 'send' && s.shareErr; }).length;
        $('otShare').textContent = '🔁 Chia sẻ lại tài liệu lỗi' + (nErr ? ' (' + nErr + ')' : ''); $('otShare').disabled = !nErr;
        const nNoBody = S.filter(function (s) { return s.kind === 'send' && !s.hasBody; }).length;
        $('otFillAll').textContent = '✨ Điền nội dung theo mẫu' + (nNoBody ? ' (' + nNoBody + ')' : ''); $('otFillAll').disabled = !nNoBody;
        const nReady = readyMail().length;
        $('otMailAll').textContent = '✉️ Gửi mail ' + nReady + ' học viên sẵn sàng'; $('otMailAll').disabled = !nReady;

        const q = $('otQ').value.trim().toLowerCase(), how = $('otHow').value;
        const list = S.filter(function (s) {
          if (s.kind !== TAB) return false;
          if (TAB === 'sent' && how === 'zalo' && !s.zalo) return false;
          if (TAB === 'sent' && how === 'mail' && s.zalo) return false;
          if (q && s.rows.map(function (x) { return [x.zalo, x.gmail, x.sdt, x.mon, x.code, x.ma].join(' '); }).join(' ').toLowerCase().indexOf(q) < 0) return false;
          return true;
        }).reverse();   // mới nhất lên trên
        if (!list.length) {
          $('otSList').innerHTML = '<div class="ot-empty"><div class="big">' + (TAB === 'send' ? '🎉' : '📭') + '</div>' +
            (q || how ? 'Không có học viên nào khớp.' : TAB === 'send' ? 'Đã gửi hết cho mọi học viên.' : TAB === 'sent' ? 'Chưa gửi cho học viên nào.' : 'Không có học viên bị loại / thu hồi.') + '</div>';
          drawSel(); return;
        }
        const canSel = TAB === 'send';
        $('otSList').innerHTML = '<div class="ot-st head"><span></span><span>Học viên</span><span>Môn đăng ký</span><span style="text-align:right">Trạng thái</span></div>' +
          list.map(function (s) {
            const x = s.x;
            const st = s.kind === 'sent' ? (s.zalo ? '<span class="ot-chip zalo">💬 ' + esc(s.sent.replace(/^Đã gửi Zalo/, 'Đã gửi Zalo')) + '</span>' : '<span class="ot-chip ok">✉️ ' + esc(s.sent) + '</span>')
              : s.kind === 'send' ? (s.hasBody ? '<span class="ot-chip wait">Sẵn sàng gửi</span>' : '<span class="ot-chip gray">Chưa soạn nội dung</span>')
              : '<span class="ot-chip gray">' + esc(s.rows.map(function (y) { return y.tt; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ')) + '</span>';
            return '<div class="ot-st" data-stu="' + esc(s.ma) + '">' +
              (canSel ? '<input type="checkbox" data-sel="' + esc(s.ma) + '"' + (SEL[s.ma] ? ' checked' : '') + ' title="Chọn">' : '<span></span>') +
              '<div class="who"><b>' + esc(x.zalo || '(không tên)') + '</b><span>' + esc(x.gmail) + '</span><span>📞 ' + esc(x.sdt) + ' · 🕒 ' + esc(x.time) + '</span></div>' +
              '<div class="ot-mons">' + s.rows.map(function (y) {
                return '<span class="ot-mon' + (y.tt !== 'Đã cấp' ? ' off' : /^(Lỗi|Chờ)/.test(y.share) ? ' err' : '') + '" title="' + esc(y.mon + (y.share ? ' · ' + y.share : '')) + '">' + esc(short(y.mon.replace(/^Hệ đại trà:\s*/, 'HĐT: ').replace(/^Chất lượng cao:\s*/, 'CLC: '), 38)) + '</span>';
              }).join('') + '</div>' +
              '<div class="stt">' + st + (s.shareErr ? '<span class="ot-chip bad">📂 Lỗi chia sẻ</span>' : '') + (s.mailErr ? '<span class="ot-chip bad" title="' + esc(s.mailErr) + '">Lỗi mail</span>' : '') + '</div></div>';
          }).join('');
        drawSel();
      }
      $('otQ').addEventListener('input', drawList);
      $('otHow').addEventListener('change', drawList);
      $('otSList').addEventListener('click', function (e) {
        if (e.target.closest('[data-sel]')) return;
        const r = e.target.closest('[data-stu]'); if (r) openStu(r.dataset.stu);
      });
      $('otSList').addEventListener('change', function (e) {
        const cb = e.target.closest('[data-sel]'); if (!cb) return;
        if (cb.checked) SEL[cb.dataset.sel] = 1; else delete SEL[cb.dataset.sel];
        drawSel();
      });
      function drawSel() {
        const n = Object.keys(SEL).length;
        $('otSel').classList.toggle('hidden', !n || TAB !== 'send');
        $('otSelN').textContent = 'Đã chọn ' + n + ' học viên';
      }
      $('otSelClear').addEventListener('click', function () { SEL = {}; drawList(); });
      async function sendMail(mas, btn) {
        const S = students().filter(function (s) { return mas.indexOf(s.ma) >= 0; });
        const noBody = S.filter(function (s) { return !s.hasBody; });
        if (noBody.length) { toast(noBody.length + ' học viên chưa có nội dung. Bấm ✨ Điền nội dung theo mẫu trước.', 'error'); return false; }
        if (!confirm('Gửi mail cho ' + S.length + ' học viên bằng ' + (INFO && INFO.account) + '?\nHạn mức còn ' + (INFO && INFO.quota) + ' mail hôm nay.')) return false;
        busy(btn, true, 'Đang gửi…');
        try { const r = await api('mail', { mas: mas }); alert(r.message + '\n\nHọc viên đã gửi chuyển sang tab ✅ Đã gửi.'); SEL = {}; await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(btn, false);
        return true;
      }
      async function markSent(mas, undo, btn) {
        busy(btn, true, 'Đang lưu…');
        try {
          const r = await api('markSent', { mas: mas, undo: !!undo });
          toast(undo ? 'Đã bỏ đánh dấu – học viên quay lại tab 📤 Cần gửi.' : 'Đã đánh dấu đã gửi ' + mas.length + ' học viên – chuyển sang tab ✅ Đã gửi.', 'success');
          SEL = {}; await loadAll(); return r;
        } catch (er) { toast(oldScript(er), 'error'); }
        finally { busy(btn, false); }
      }
      $('otSelMail').addEventListener('click', function () { sendMail(Object.keys(SEL), this); });
      $('otSelMark').addEventListener('click', function () {
        const mas = Object.keys(SEL);
        if (!confirm('Đánh dấu ĐÃ GỬI (qua Zalo) cho ' + mas.length + ' học viên đã chọn?')) return;
        markSent(mas, false, this);
      });
      $('otMailAll').addEventListener('click', function () { sendMail(readyMail().map(function (s) { return s.ma; }), this); });
      $('otShare').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang chia sẻ…');
        try { const r = await api('share'); const s = r.share || {}; toast('Chia sẻ: ' + s.ok + ' thành công, ' + s.loi + ' lỗi' + (s.conLai ? ' (còn, bấm lại)' : '') + '.', s.loi ? 'error' : 'success'); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      $('otFillAll').addEventListener('click', async function () {
        const S = students().filter(function (s) { return s.kind === 'send' && !s.hasBody; });
        if (!S.length) return;
        if (!confirm('Điền tiêu đề + nội dung theo mẫu cho ' + S.length + ' học viên chưa có nội dung? (chưa gửi)')) return;
        const items = []; S.forEach(function (s) { mailItems(s.ma, buildMsg(s.ma, TPL || DEF_TPL)).forEach(function (x) { items.push(x); }); });
        const b = this; busy(b, true, 'Đang điền…');
        try { await api('mailSet', { items: items }); toast('Đã điền nội dung cho ' + S.length + ' học viên.', 'success'); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- Ghép tin nhắn từ mẫu ---------- */
      function fillTpl(t, x) {
        const map = { '{TEN}': x.zalo, '{GMAIL}': x.gmail, '{MON}': x.mon, '{MA}': x.code, '{LINK}': x.link, '{HD}': x.hd, '{NHOM}': x.nhom, '{LINKZALO}': x.linkZalo };
        return String(t || '').split('\n').filter(function (line) {   // dòng mà mọi chỗ {…} đều trống -> bỏ
          const ks = line.match(/\{[A-Z]+\}/g);
          return !ks || ks.some(function (k) { return !(k in map) || String(map[k] || '').trim(); });
        }).map(function (line) { return line.replace(/\{[A-Z]+\}/g, function (k) { return k in map ? String(map[k] || '') : k; }); }).join('\n');
      }
      function buildMsg(ma, tpl) {   // -> { subj, text } cho các môn Đã cấp của học viên
        const rows = CP.filter(function (x) { return x.ma === ma && x.tt === 'Đã cấp'; });
        if (!rows.length) return { subj: '', text: '' };
        const parts = [];
        if (String(tpl.head || '').trim()) parts.push(fillTpl(tpl.head, rows[0]));
        rows.forEach(function (x) { parts.push(fillTpl(tpl.each, x)); });
        if (String(tpl.foot || '').trim()) parts.push(fillTpl(tpl.foot, rows[0]));
        return { subj: fillTpl(tpl.subj, rows[0]), text: parts.join('\n\n') };
      }
      function savedMsg(ma) {   // nội dung đã lưu trong sheet (ghép các ô Nội dung)
        const rows = CP.filter(function (x) { return x.ma === ma && x.tt === 'Đã cấp'; });
        return { subj: (rows.find(function (x) { return String(x.tieuDe).trim(); }) || {}).tieuDe || '', text: rows.map(function (x) { return String(x.noiDung).trim(); }).filter(Boolean).join('\n\n') };
      }
      // Ghi vào sheet: cả nội dung vào ô của môn đầu, các môn sau để trống (mail vẫn gộp 1 thư)
      function mailItems(ma, msg) {
        return CP.filter(function (x) { return x.ma === ma && x.tt === 'Đã cấp'; }).map(function (x, i) {
          return { row: x.row, ma: x.ma, stt: x.stt, tieuDe: i === 0 ? msg.subj : '', noiDung: i === 0 ? msg.text : '' };
        });
      }

      /* ---------- Cửa sổ 1 học viên ---------- */
      function openStu(ma, keepText) {
        const s = students().find(function (y) { return y.ma === ma; }); if (!s) return;
        STU = ma;
        const x = s.x;
        $('otSTitle').textContent = '👤 ' + (x.zalo || x.gmail);
        $('otSInfo').innerHTML = [['Tên Zalo', x.zalo], ['Gmail', x.gmail], ['SĐT Zalo', x.sdt], ['Khóa', x.khoa], ['Đăng ký lúc', x.time], ['Mã đăng ký', x.ma]]
          .map(function (p) { return '<span>' + p[0] + '</span><b>' + esc(p[1] || '—') + '</b>'; }).join('') +
          (x.bill ? '<span>Bill</span><b><a href="' + esc(x.bill) + '" target="_blank" rel="noopener" style="color:#a86b00">🧾 Xem bill</a></b>' : '');
        $('otSSubs').innerHTML = s.rows.map(function (r) {
          const on = r.tt === 'Đã cấp';
          const line = function (ic, label, val, link) {
            if (!val) return '';
            return '<div class="l">' + ic + ' <span style="flex:none">' + label + ':</span> ' + (link ? '<a href="' + esc(val) + '" target="_blank" rel="noopener">' + esc(short(val, 60)) + '</a>' : '<span>' + esc(val) + '</span>') +
              ' <button class="btn btn-ghost btn-sm" type="button" data-cp="' + esc(val) + '" title="Sao chép" style="padding:0 8px;height:24px">⧉</button></div>';
          };
          return '<div class="ot-sub' + (on ? '' : ' off') + '"><div class="t">📘 ' + esc(r.mon) + '<span class="sp"></span>' +
            (on ? '' : '<span class="ot-chip gray">' + esc(r.tt) + '</span>') +
            (on && r.id ? '<button class="btn btn-ghost btn-sm" type="button" data-revoke="' + r.row + '" title="Gỡ quyền xem tài liệu Drive của môn này">↩ Thu hồi</button>' : '') + '</div>' +
            (r.code ? '<div class="l">🔑 <span>Mã kích hoạt:</span> <span class="ot-code" data-cp="' + esc(r.code) + '">' + esc(r.code) + '</span></div>' : '') +
            line('📂', 'Tài liệu', r.link, /^https?:/.test(r.link)) + line('💬', 'Nhóm Zalo ' + esc(r.nhom || ''), r.linkZalo, true) +
            (r.share ? '<div class="l ot-small">' + (/^Thành công/.test(r.share) ? '✅' : /^Lỗi/.test(r.share) ? '⚠️' : 'ℹ️') + ' ' + esc(r.share) + '</div>' : '') + '</div>';
        }).join('');
        const sent = s.sent;
        $('otSSent').innerHTML = s.kind === 'other' ? '<div class="ot-sent no">Học viên này không còn môn nào "Đã cấp".</div>'
          : sent ? '<div class="ot-sent">' + (s.zalo ? '💬 ' : '✉️ ') + esc(sent) + '</div>'
          : '<div class="ot-sent no">⏳ Chưa gửi thông tin cho học viên này.</div>';
        if (!keepText) {
          const sv = savedMsg(ma), msg = sv.text ? sv : buildMsg(ma, TPL || DEF_TPL);
          $('otSSubj').value = msg.subj; $('otSText').value = msg.text;
        }
        const cap = s.kind !== 'other';
        $('otSMail').disabled = !cap || !!sent; $('otSMark').disabled = !cap || !!sent; $('otSSave').disabled = !cap;
        $('otSMark').classList.toggle('hidden', !!sent); $('otSMail').classList.toggle('hidden', !!sent);
        $('otSUnmark').classList.toggle('hidden', !sent);
        $('otMStu').classList.remove('hidden');
      }
      $('otSSubs').addEventListener('click', async function (e) {
        const c = e.target.closest('[data-cp]');
        if (c) { await copy(c.dataset.cp); toast('Đã sao chép.', 'success'); return; }
        const rv = e.target.closest('[data-revoke]');
        if (rv) {
          const r = CP.find(function (x) { return x.row === Number(rv.dataset.revoke); }); if (!r) return;
          if (!confirm('Thu hồi quyền tài liệu môn "' + r.mon + '" của ' + r.zalo + '?\nHọc viên sẽ không mở được tài liệu Drive của môn này nữa.')) return;
          busy(rv, true, '…');
          try { const res = await api('revoke', { items: [{ row: r.row, ma: r.ma, stt: r.stt }] }); alert(res.message); await loadAll(); }
          catch (er) { toast(er.message, 'error'); busy(rv, false); }
        }
      });
      $('otSFill').addEventListener('click', function () {
        const m = buildMsg(STU, TPL || DEF_TPL); $('otSSubj').value = m.subj; $('otSText').value = m.text;
      });
      function stuMsg() { return { subj: $('otSSubj').value.trim(), text: $('otSText').value.trim() }; }
      $('otSCopy').addEventListener('click', async function () {
        const t = stuMsg().text;
        if (!t) { toast('Nội dung đang trống.', 'error'); return; }
        await copy(t);
        toast('Đã sao chép! Dán vào Zalo của học viên, gửi xong bấm ✔ Đánh dấu đã gửi.', 'success');
        $('otSMark').classList.add('btn-primary'); $('otSMark').classList.remove('btn-ghost');
      });
      $('otSSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu…');
        try { await api('mailSet', { items: mailItems(STU, stuMsg()) }); toast('Đã lưu nội dung.', 'success'); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });
      $('otSMark').addEventListener('click', async function () {
        if (!confirm('Bạn đã gửi tin nhắn (Zalo) cho học viên này? Đánh dấu ĐÃ GỬI và chuyển sang tab ✅ Đã gửi.')) return;
        const b = this, m = stuMsg();
        try { if (m.text) await api('mailSet', { items: mailItems(STU, m) }); } catch (er) { /* vẫn đánh dấu */ }
        const r = await markSent([STU], false, b);
        if (r) closeM();
        b.classList.remove('btn-primary'); b.classList.add('btn-ghost');
      });
      $('otSUnmark').addEventListener('click', async function () {
        if (!confirm('Bỏ đánh dấu đã gửi? Học viên quay lại tab 📤 Cần gửi (có thể gửi lại).')) return;
        await markSent([STU], true, this);
      });
      $('otSMail').addEventListener('click', async function () {
        const m = stuMsg();
        if (!m.text) { toast('Nội dung đang trống. Bấm ✨ Theo mẫu hoặc tự viết.', 'error'); return; }
        const s = students().find(function (y) { return y.ma === STU; });
        if (!confirm('Gửi mail tới ' + s.x.gmail + ' bằng ' + (INFO && INFO.account) + '?')) return;
        const b = this; busy(b, true, 'Đang gửi…');
        try { await api('mailSet', { items: mailItems(STU, m) }); const r = await api('mail', { mas: [STU] }); toast(r.message.replace(/\n/g, ' '), 'success'); closeM(); await loadAll(); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- ✉️ MẪU TIN NHẮN ---------- */
      function curTpl() { return { subj: $('otTSubj').value, head: $('otTHead').value, each: $('otTEach').value, foot: $('otTFoot').value }; }
      function drawTplForm() {
        const t = TPL || DEF_TPL;
        $('otTSubj').value = t.subj || ''; $('otTHead').value = t.head || ''; $('otTEach').value = t.each || ''; $('otTFoot').value = t.foot || '';
        $('otPh').innerHTML = PH.map(function (p) { return '<button type="button" data-ph="' + p[0] + '">' + p[0] + ' <span style="color:var(--text-faint)">' + esc(p[1]) + '</span></button>'; }).join('');
        drawTplPrev();
      }
      function drawTplPrev() {
        const last = CP.filter(function (x) { return x.tt === 'Đã cấp'; }).slice(-1)[0];
        if (!last) { $('otTPrev').textContent = 'Chưa có học viên đã cấp để xem trước.'; return; }
        const m = buildMsg(last.ma, curTpl());
        $('otTPrev').textContent = 'Đến: ' + last.gmail + '\nTiêu đề: ' + m.subj + '\n────────\n' + m.text;
      }
      let LAST_TA = null;
      ['otTSubj', 'otTHead', 'otTEach', 'otTFoot'].forEach(function (id) {
        $(id).addEventListener('focus', function () { LAST_TA = this; });
        $(id).addEventListener('input', drawTplPrev);
      });
      $('otPh').addEventListener('click', function (e) {
        const b = e.target.closest('[data-ph]'); if (!b) return;
        const ta = LAST_TA || $('otTEach'); const a = ta.selectionStart || ta.value.length;
        ta.value = ta.value.slice(0, a) + b.dataset.ph + ta.value.slice(ta.selectionEnd || a);
        ta.focus(); ta.selectionStart = ta.selectionEnd = a + b.dataset.ph.length; drawTplPrev();
      });
      $('otTSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang lưu…');
        try { const r = await api('tpl', { save: true, tpl: curTpl() }); TPL = r.tpl; toast('Đã lưu mẫu cho đợt này.', 'success'); }
        catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      /* ---------- ⚙️ Kết nối ---------- */
      function openConn(f) {
        EDIT_ID = f ? f.id : '';
        $('otFTitle').textContent = f ? '⚙️ Kết nối: ' + f.name : '➕ Kết nối đợt ôn thi';
        $('otFName').value = f ? f.name : ''; $('otFSheet').value = f ? f.sheetUrl : ''; $('otFApi').value = f ? f.apiUrl : ''; $('otFKey').value = '';
        $('otFKey').placeholder = f ? 'để trống = giữ mã kết nối cũ' : 'dán mã từ menu Anh The Time > 6. Kết nối web thk';
        $('otFDel').classList.toggle('hidden', !f);
        $('otMConn').classList.remove('hidden');
      }
      $('otConnBtn').addEventListener('click', function () { openConn(FILES.find(function (f) { return f.id === CUR; })); });
      $('otFDel').addEventListener('click', async function () {
        if (!EDIT_ID || !confirm('Bỏ đợt này khỏi thk? (file Google Sheet và dữ liệu vẫn giữ nguyên)')) return;
        try { const r = await WCB.call('ontRemoveFile', { id: EDIT_ID }); FILES = r.files; toast(r.message, 'success'); showList(); }
        catch (er) { toast(er.message, 'error'); }
      });
      $('otFSave').addEventListener('click', async function () {
        const b = this; busy(b, true, 'Đang kiểm tra kết nối…');
        try {
          const r = await WCB.call('ontSaveFile', { id: EDIT_ID, name: $('otFName').value, sheetUrl: $('otFSheet').value, apiUrl: $('otFApi').value, key: $('otFKey').value });
          FILES = r.files; toast(r.message, 'success'); closeM();
          if (CUR) openFile(CUR); else drawFiles();
        } catch (er) { toast(er.message, 'error'); }
        busy(b, false);
      });

      loadFiles();
    }
  });
})();