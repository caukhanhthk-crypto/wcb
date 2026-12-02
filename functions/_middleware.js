/*********************************************************
 *  thk | Chọn trang theo địa chỉ web (chạy trên Cloudflare Pages)
 *  Cùng 1 kho code nhưng 3 địa chỉ:
 *   - thkdemo.pages.dev                        -> trang đăng nhập (như cũ)
 *   - tracuu-mos-anhthetime.pages.dev          -> trang tra cứu (tra-cuu.html)
 *   - dky-guichungchi-mos-anhthetime.pages.dev -> trang điền nhận chứng chỉ (gui-chung-chi.html)
 *  Làm ngay trên máy chủ nên Zalo / Facebook đọc đúng tiêu đề trang khi dán link.
 *********************************************************/
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname;
  let page = '';
  if (/guichungchi/i.test(host)) page = '/gui-chung-chi';
  else if (/tracuu|tra-cuu/i.test(host)) page = '/tra-cuu';
  if (page && (url.pathname === '/' || url.pathname === '/index.html' || url.pathname === '/index')) {
    const res = await context.env.ASSETS.fetch(new URL(page, url.origin));
    return new Response(res.body, { status: 200, headers: res.headers });
  }
  return context.next();
}