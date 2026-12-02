// Vercel: Edge 런타임에서 실행 (운영 배포)
export const config = { runtime: 'edge' }

import { Hono } from 'hono'
import { handle } from 'hono/cloudflare-pages'
import { adminLogin, adminLogout, isAdmin, isAdminConfigured } from './_lib/admin-auth'
import { registerGalleryAdmin } from './_lib/admin-gallery'
import { SERVICES, SITE_URL } from './_lib/site/data'
import { esc } from './_lib/site/layout'
import { aboutPage, businessPage, contactPage, galleryPage, homePage, locationPage, notFoundPage } from './_lib/site/pages'

const app = new Hono()

// [설정] Supabase 정보 (관리자 비밀번호는 환경변수 ADMIN_PASSWORD 로 관리 - api/_lib/admin-auth.ts)
const supabaseUrl = 'https://hoilnupfbjxgkcuxmuic.supabase.co';
const supabaseKey = 'sb_publishable_NopKJDiBeH2L6cRE5jRcgA_8ghEbBBi'; // 공개 키: 문의 "등록"만 가능 (contacts RLS)

// 관리자 화면의 문의 조회·상태 변경·삭제는 비밀 키(환경변수 SUPABASE_SERVICE_ROLE_KEY)로만 수행
const adminKey = (c: any): string => (c.env as any)?.SUPABASE_SERVICE_ROLE_KEY || '';
const noKeyText = "서버에 SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않아 문의 목록을 불러올 수 없습니다.";

// --- [공개 홈페이지] (페이지 코드는 api/site/ 폴더에서 관리) ---
app.get('/', (c) => c.html(homePage()))
app.get('/about', (c) => c.html(aboutPage()))
app.get('/about/location', (c) => c.html(locationPage()))
app.get('/business', (c) => c.redirect('/business/escort'))
app.get('/business/:slug', (c) => {
  const html = businessPage(c.req.param('slug'))
  return html ? c.html(html) : c.html(notFoundPage(), 404)
})
app.get('/gallery', async (c) => c.html(await galleryPage()))
app.get('/contact', (c) => c.html(contactPage()))

// --- [검색엔진용 사이트맵] (공식 도메인 SITE_URL 기준, 사업분야 페이지는 data.ts 에서 자동 생성) ---
app.get('/sitemap.xml', (c) => {
  const paths = ['/', '/about', '/about/location', ...SERVICES.map((s) => `/business/${s.slug}`), '/gallery', '/contact']
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>
`
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8' })
})

// --- [관리자 로그인 화면] ---
app.get('/admin/login', async (c) => {
  if (await isAdmin(c)) return c.redirect('/admin');
  const notConfigured = !isAdminConfigured(c);
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Eunyeon Admin | Login</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-slate-950 text-white flex items-center justify-center h-screen font-sans">
      <div class="bg-slate-900 p-10 rounded-lg border border-white/10 shadow-2xl w-full max-w-sm">
        <div class="text-center mb-8">
          <h1 class="text-2xl font-bold tracking-tighter text-[#D4AF37]">EUNYEON <span class="text-white">ADMIN</span></h1>
          <p class="text-zinc-500 text-sm mt-2 font-medium">관리자 암호를 입력하세요.</p>
        </div>
        ${notConfigured ? '<p class="mb-4 px-3 py-2 rounded text-xs bg-red-500/10 text-red-300 border border-red-500/20">서버에 ADMIN_PASSWORD 환경변수가 설정되지 않아 로그인할 수 없습니다.</p>' : ''}
        <form method="POST" action="/admin/login" class="flex flex-col gap-4">
          <input type="password" name="password" placeholder="비밀번호" required 
                 class="bg-slate-950 border border-zinc-700 px-4 py-3 rounded outline-none focus:border-[#D4AF37] transition-colors" />
          <button type="submit" class="bg-[#D4AF37] text-black font-bold py-3 rounded hover:bg-[#F5D76E] transition-colors">로그인</button>
        </form>
      </div>
    </body>
    </html>
  `);
});

// --- [관리자 로그인 처리] ---
app.post('/admin/login', async (c) => {
  const body = await c.req.parseBody();
  if (await adminLogin(c, String(body.password ?? ''))) {
    return c.redirect('/admin');
  }
  return c.html("<script>alert('비밀번호가 틀렸습니다.'); history.back();</script>");
});

// --- [관리자 메인 목록] ---
app.get('/admin', async (c) => {
  if (!(await isAdmin(c))) return c.redirect('/admin/login');

  const key = adminKey(c);
  if (!key) return c.text(noKeyText, 500);

  let contacts: any[] = [];
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/contacts?select=*&order=created_at.desc`, {
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      }
    });
    if (!res.ok) throw new Error('데이터베이스 연동 실패');
    contacts = (await res.json()) as any[]; 
  } catch (err) {
    console.error(err);
    return c.text("데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.", 500);
  }

  return c.html(getAdminHTML(contacts));
});

// --- [상태 변경 처리] ---
app.post('/admin/status', async (c) => {
  if (!(await isAdmin(c))) return c.redirect('/admin/login');

  const body = await c.req.parseBody();
  const id = encodeURIComponent(String(body.id ?? ''));
  const currentStatus = body.status;
  const newStatus = currentStatus === '처리완료' ? '대기중' : '처리완료';
  const key = adminKey(c);
  if (!key) return c.text(noKeyText, 500);

  try {
    await fetch(`${supabaseUrl}/rest/v1/contacts?id=eq.${id}`, {
      method: 'PATCH',
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ status: newStatus })
    });
  } catch (e) {
    console.error(e);
  }
  return c.redirect('/admin');
});

// --- [삭제 처리] ---
app.post('/admin/delete', async (c) => {
  if (!(await isAdmin(c))) return c.redirect('/admin/login');

  const body = await c.req.parseBody();
  const id = encodeURIComponent(String(body.id ?? ''));
  const key = adminKey(c);
  if (!key) return c.text(noKeyText, 500);

  try {
    await fetch(`${supabaseUrl}/rest/v1/contacts?id=eq.${id}`, {
      method: 'DELETE',
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      }
    });
  } catch (e) {
    console.error(e);
  }
  return c.redirect('/admin');
});

// --- [관리자 로그아웃] ---
app.get('/admin/logout', (c) => {
  adminLogout(c);
  return c.redirect('/admin/login');
});

app.post('/contact', async (c) => {
  const { name, phone, service, message } = await c.req.json()

  const dbRes = await fetch(`${supabaseUrl}/rest/v1/contacts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({ name, phone, service, message })
  })

  if (!dbRes.ok) {
    const errText = await dbRes.text()
    console.error('Supabase insert error:', errText)
    return c.json({ error: 'DB insert failed' }, 500)
  }

  // 이메일 발송 — waitUntil로 응답 반환 후에도 Worker가 완료까지 대기
  const emailPromise = fetch(`${supabaseUrl}/functions/v1/send-contact-email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${supabaseKey}`
    },
    body: JSON.stringify({ name, phone, service, message })
  }).catch(e => console.error('Email dispatch error:', e))

  c.executionCtx.waitUntil(emailPromise)
  return c.json({ ok: true })
})


// =====================================================================================
// [함수] 관리자 페이지 HTML (상태 변경 및 삭제 버튼 포함)
// =====================================================================================
function getAdminHTML(contacts: any[]): string {
  return `
    <!DOCTYPE html>
    <html lang="ko">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Eunyeon Admin Center</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-[#020617] text-white p-6 md:p-12 font-sans">
      <div class="max-w-6xl mx-auto">
        <header class="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
          <h1 class="text-2xl font-bold tracking-tight">Eunyeon <span class="text-[#D4AF37]">Admin Center</span></h1>
          <div class="flex items-center gap-6">
            <a href="/admin/gallery" class="text-sm text-zinc-400 hover:text-white">갤러리 관리</a>
            <span class="text-zinc-400 text-sm">총 문의: <b class="text-[#D4AF37]">${contacts.length}</b>건</span>
            <a href="/admin/logout" class="text-xs bg-white/10 px-3 py-1.5 rounded hover:bg-white/20 transition-colors">로그아웃</a>
          </div>
        </header>

        <div class="overflow-x-auto rounded-lg border border-white/10 bg-slate-900/50">
          <table class="w-full text-left text-sm">
            <thead class="bg-white/5 text-zinc-400 uppercase text-[10px] tracking-widest font-semibold">
              <tr>
                <th class="p-4">접수 일시</th>
                <th class="p-4">성함/회사</th>
                <th class="p-4">연락처</th>
                <th class="p-4">상세 내용</th>
                <th class="p-4 text-center">상태</th>
                <th class="p-4 text-center">관리</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              ${contacts.map(c => `
                <tr class="hover:bg-white/[0.02] transition-colors">
                  <td class="p-4 text-zinc-500 whitespace-nowrap">${new Date(c.created_at).toLocaleString('ko-KR')}</td>
                  <td class="p-4 font-bold text-zinc-100">${esc(c.name ?? '')}<br/><span class="text-xs text-zinc-500 font-normal">${esc(c.service ?? '')}</span></td>
                  <td class="p-4 text-zinc-300">${esc(c.phone ?? '')}</td>
                  <td class="p-4 text-zinc-400 max-w-xs truncate" title="${esc(c.message ?? '')}">${esc(c.message ?? '')}</td>
                  <td class="p-4 text-center">
                    <form method="POST" action="/admin/status" class="inline">
                      <input type="hidden" name="id" value="${esc(String(c.id))}" />
                      <input type="hidden" name="status" value="${esc(c.status || '대기중')}" />
                      <button type="submit" class="px-3 py-1 rounded text-xs font-bold transition-colors ${c.status === '처리완료' ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' : 'bg-[#D4AF37]/20 text-[#D4AF37] hover:bg-[#D4AF37]/30'}">
                        ${esc(c.status || '대기중')}
                      </button>
                    </form>
                  </td>
                  <td class="p-4 text-center">
                    <form method="POST" action="/admin/delete" class="inline" onsubmit="return confirm('정말 이 문의를 삭제하시겠습니까? 삭제 후 복구할 수 없습니다.');">
                      <input type="hidden" name="id" value="${esc(String(c.id))}" />
                      <button type="submit" class="text-red-400 hover:text-red-300 bg-red-400/10 hover:bg-red-400/20 px-3 py-1 rounded text-xs transition-colors">삭제</button>
                    </form>
                  </td>
                </tr>
              `).join('')}
              ${contacts.length === 0 ? '<tr><td colspan="6" class="p-8 text-center text-zinc-500">들어온 문의가 없습니다.</td></tr>' : ''}
            </tbody>
          </table>
        </div>
      </div>
    </body>
    </html>
  `;
}

// --- [관리자 - 갤러리 관리] (api/_lib/admin-gallery.ts) ---
registerGalleryAdmin(app)

// --- [404] ---
app.notFound((c) => c.html(notFoundPage(), 404))

// =====================================================================================
// 실행 진입점
// - Vercel(운영): default export. 환경변수는 process.env 에서 읽어 c.env 로 전달하고,
//   Vercel이 넘겨주는 context.waitUntil 을 c.executionCtx.waitUntil 로 연결합니다. (문의 메일 발송용)
// - 로컬 개발 서버(npm run dev): vite.config.ts 에서 named export 'app' 사용
// - Cloudflare Pages: onRequest (functions/[[path]].ts)
// =====================================================================================
const vercelEnv = () => ({
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
})

type VercelContext = { waitUntil?: (p: Promise<unknown>) => void }

export default function vercelHandler(req: Request, context?: VercelContext) {
  return app.fetch(req, vercelEnv(), {
    waitUntil: (p: Promise<unknown>) => {
      if (context?.waitUntil) context.waitUntil(p)
    },
    passThroughOnException() {},
    props: {},
  } as any)
}

export { app }
export const onRequest = handle(app)
