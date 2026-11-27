// =====================================================================================
// 관리자 - 갤러리 관리 (/admin/gallery)
// - 목록 / 사진 업로드 / 삭제
// - 업로드·삭제는 서버 환경변수 SUPABASE_SERVICE_ROLE_KEY 로만 수행합니다. (브라우저에 노출되지 않음)
// - 필요한 DB 테이블·Storage 버킷은 supabase/migrations/20261127000000_gallery.sql 로 생성합니다.
// =====================================================================================
import type { Context, Hono } from 'hono'
import { getCookie } from 'hono/cookie'
import { GALLERY_CATEGORIES, type GalleryRow, fetchGalleryRows } from './site/gallery'
import { esc } from './site/layout'
import { GALLERY_BUCKET, GALLERY_TABLE, SUPABASE_URL, keyHeaders, publicImageUrl } from './site/supabase'

const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// 기존 관리자 페이지와 동일한 로그인 확인 방식 (보안 개선 시 이 함수도 함께 수정)
const isAdmin = (c: Context) => getCookie(c, 'admin_session') === 'true'
const serviceKey = (c: Context): string | undefined => (c.env as any)?.SUPABASE_SERVICE_ROLE_KEY

const MESSAGES: Record<string, { type: 'ok' | 'err'; text: string }> = {
  uploaded: { type: 'ok', text: '사진이 등록되었습니다.' },
  deleted: { type: 'ok', text: '사진이 삭제되었습니다.' },
  nokey: { type: 'err', text: '서버에 SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않아 업로드·삭제를 할 수 없습니다.' },
  nofile: { type: 'err', text: '사진 파일을 선택해 주세요.' },
  type: { type: 'err', text: 'JPG, PNG, WEBP 형식의 사진만 올릴 수 있습니다.' },
  size: { type: 'err', text: '사진 용량은 10MB 이하여야 합니다.' },
  title: { type: 'err', text: '제목을 1~100자로 입력해 주세요.' },
  category: { type: 'err', text: '분류를 선택해 주세요.' },
  upload: { type: 'err', text: '사진 파일 저장에 실패했습니다. Storage 버킷 설정을 확인해 주세요.' },
  insert: { type: 'err', text: '사진 정보 저장에 실패했습니다. gallery 테이블 설정을 확인해 주세요.' },
  delete: { type: 'err', text: '삭제에 실패했습니다. 잠시 후 다시 시도해 주세요.' },
}

const todayKST = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)

export function registerGalleryAdmin(app: Hono<any>) {
  // --- 목록 + 업로드 폼 ---
  app.get('/admin/gallery', async (c) => {
    if (!isAdmin(c)) return c.redirect('/admin/login')
    const key = serviceKey(c)
    let rows: GalleryRow[] = []
    let loadError = false
    try {
      rows = await fetchGalleryRows(key)
    } catch (e) {
      console.error(e)
      loadError = true
    }
    const msg = MESSAGES[c.req.query('msg') || '']
    return c.html(galleryAdminHTML(rows, { hasKey: !!key, loadError, msg }))
  })

  // --- 업로드 ---
  app.post('/admin/gallery/upload', async (c) => {
    if (!isAdmin(c)) return c.redirect('/admin/login')
    const key = serviceKey(c)
    if (!key) return c.redirect('/admin/gallery?msg=nokey')

    const body = await c.req.parseBody()
    const file = body.file
    const title = String(body.title || '').trim()
    const category = String(body.category || '')
    const takenAt = /^\d{4}-\d{2}-\d{2}$/.test(String(body.taken_at || '')) ? String(body.taken_at) : todayKST()

    if (!(file instanceof File) || file.size === 0) return c.redirect('/admin/gallery?msg=nofile')
    const ext = ALLOWED_TYPES[file.type]
    if (!ext) return c.redirect('/admin/gallery?msg=type')
    if (file.size > MAX_BYTES) return c.redirect('/admin/gallery?msg=size')
    if (title.length < 1 || title.length > 100) return c.redirect('/admin/gallery?msg=title')
    if (!(GALLERY_CATEGORIES as readonly string[]).includes(category)) return c.redirect('/admin/gallery?msg=category')

    const path = `${takenAt.slice(0, 4)}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`

    const up = await fetch(`${SUPABASE_URL}/storage/v1/object/${GALLERY_BUCKET}/${path}`, {
      method: 'POST',
      headers: { ...keyHeaders(key), 'Content-Type': file.type, 'x-upsert': 'false', 'cache-control': '31536000' },
      body: await file.arrayBuffer(),
    })
    if (!up.ok) {
      console.error('gallery storage upload error:', up.status, await up.text())
      return c.redirect('/admin/gallery?msg=upload')
    }

    const ins = await fetch(`${SUPABASE_URL}/rest/v1/${GALLERY_TABLE}`, {
      method: 'POST',
      headers: { ...keyHeaders(key), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ title, category, taken_at: takenAt, storage_path: path, image_url: publicImageUrl(path) }),
    })
    if (!ins.ok) {
      console.error('gallery insert error:', ins.status, await ins.text())
      await removeObject(key, path) // 정보 저장 실패 시 올라간 파일 정리
      return c.redirect('/admin/gallery?msg=insert')
    }
    return c.redirect('/admin/gallery?msg=uploaded')
  })

  // --- 삭제 ---
  app.post('/admin/gallery/delete', async (c) => {
    if (!isAdmin(c)) return c.redirect('/admin/login')
    const key = serviceKey(c)
    if (!key) return c.redirect('/admin/gallery?msg=nokey')

    const body = await c.req.parseBody()
    const id = Number(body.id)
    if (!Number.isInteger(id) || id <= 0) return c.redirect('/admin/gallery?msg=delete')

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${GALLERY_TABLE}?id=eq.${id}&select=storage_path`, {
        headers: keyHeaders(key),
      })
      const [row] = res.ok ? ((await res.json()) as { storage_path: string }[]) : []
      const del = await fetch(`${SUPABASE_URL}/rest/v1/${GALLERY_TABLE}?id=eq.${id}`, {
        method: 'DELETE',
        headers: keyHeaders(key),
      })
      if (!del.ok) throw new Error(`gallery delete error: ${del.status} ${await del.text()}`)
      if (row?.storage_path) await removeObject(key, row.storage_path)
    } catch (e) {
      console.error(e)
      return c.redirect('/admin/gallery?msg=delete')
    }
    return c.redirect('/admin/gallery?msg=deleted')
  })
}

async function removeObject(key: string, path: string) {
  try {
    await fetch(`${SUPABASE_URL}/storage/v1/object/${GALLERY_BUCKET}`, {
      method: 'DELETE',
      headers: { ...keyHeaders(key), 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: [path] }),
    })
  } catch (e) {
    console.error('gallery storage delete error:', e)
  }
}

function galleryAdminHTML(
  rows: GalleryRow[],
  opts: { hasKey: boolean; loadError: boolean; msg?: { type: 'ok' | 'err'; text: string } },
): string {
  const notice = (type: 'ok' | 'err', text: string) =>
    `<div class="mb-6 px-4 py-3 rounded text-sm ${type === 'ok' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-300 border border-red-500/20'}">${esc(text)}</div>`

  const cards = rows
    .map(
      (r) => `
      <div class="bg-slate-900/50 border border-white/10 rounded-lg overflow-hidden flex flex-col">
        <a href="${esc(r.image_url)}" target="_blank" rel="noopener" class="block aspect-[4/3] bg-black/30">
          <img src="${esc(r.image_url)}" alt="" loading="lazy" class="w-full h-full object-cover" />
        </a>
        <div class="p-4 flex-1 flex flex-col gap-1">
          <span class="text-[11px] font-semibold text-[#D4AF37]">${esc(r.category)}</span>
          <span class="text-sm font-bold text-zinc-100 break-all">${esc(r.title)}</span>
          <span class="text-xs text-zinc-500">${esc(r.taken_at)}</span>
          <form method="POST" action="/admin/gallery/delete" class="mt-3" onsubmit="return confirm('이 사진을 삭제하시겠습니까? 삭제 후 복구할 수 없습니다.');">
            <input type="hidden" name="id" value="${r.id}" />
            <button type="submit" ${opts.hasKey ? '' : 'disabled'} class="w-full text-red-400 hover:text-red-300 bg-red-400/10 hover:bg-red-400/20 px-3 py-1.5 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed">삭제</button>
          </form>
        </div>
      </div>`,
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Eunyeon Admin | 갤러리 관리</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#020617] text-white p-6 md:p-12 font-sans">
  <div class="max-w-6xl mx-auto">
    <header class="flex flex-wrap gap-4 justify-between items-center mb-10 border-b border-white/10 pb-6">
      <h1 class="text-2xl font-bold tracking-tight">Eunyeon <span class="text-[#D4AF37]">Admin Center</span></h1>
      <div class="flex items-center gap-4 text-sm">
        <a href="/admin" class="text-zinc-400 hover:text-white">문의 관리</a>
        <a href="/admin/gallery" class="text-[#D4AF37] font-bold">갤러리 관리</a>
        <a href="/gallery" target="_blank" class="text-zinc-400 hover:text-white">갤러리 보기 ↗</a>
        <a href="/admin/logout" class="text-xs bg-white/10 px-3 py-1.5 rounded hover:bg-white/20 transition-colors">로그아웃</a>
      </div>
    </header>

    ${opts.msg ? notice(opts.msg.type, opts.msg.text) : ''}
    ${!opts.hasKey ? notice('err', MESSAGES.nokey.text) : ''}
    ${opts.loadError ? notice('err', '갤러리 목록을 불러오지 못했습니다. Supabase에 gallery 테이블이 생성되었는지 확인해 주세요.') : ''}

    <section class="bg-slate-900/50 border border-white/10 rounded-lg p-6 mb-10">
      <h2 class="text-lg font-bold mb-5">사진 등록</h2>
      <form method="POST" action="/admin/gallery/upload" enctype="multipart/form-data" class="grid md:grid-cols-[220px_1fr] gap-6" data-upload>
        <label class="aspect-[4/3] rounded border border-dashed border-zinc-600 bg-slate-950 flex items-center justify-center text-zinc-500 text-xs text-center cursor-pointer overflow-hidden" data-preview>
          <span>사진 선택<br>(JPG·PNG·WEBP, 10MB 이하)</span>
          <input type="file" name="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
        </label>
        <div class="flex flex-col gap-4">
          <div>
            <label class="block text-xs text-zinc-400 mb-1.5">제목</label>
            <input type="text" name="title" maxlength="100" required placeholder="예) 기업 사옥 야간 순찰" class="w-full bg-slate-950 border border-zinc-700 px-4 py-2.5 rounded outline-none focus:border-[#D4AF37]" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-zinc-400 mb-1.5">분류</label>
              <select name="category" required class="w-full bg-slate-950 border border-zinc-700 px-4 py-2.5 rounded outline-none focus:border-[#D4AF37]">
                <option value="">선택</option>
                ${GALLERY_CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs text-zinc-400 mb-1.5">날짜</label>
              <input type="date" name="taken_at" value="${todayKST()}" class="w-full bg-slate-950 border border-zinc-700 px-4 py-2.5 rounded outline-none focus:border-[#D4AF37] [color-scheme:dark]" />
            </div>
          </div>
          <div class="flex items-center gap-4">
            <button type="submit" ${opts.hasKey ? '' : 'disabled'} class="bg-[#D4AF37] text-black font-bold px-6 py-2.5 rounded hover:bg-[#F5D76E] transition-colors disabled:opacity-40 disabled:cursor-not-allowed" data-submit>등록하기</button>
            <span class="text-xs text-zinc-500" data-status>큰 사진은 등록 시 자동으로 가로·세로 최대 2000px로 줄여서 올립니다.</span>
          </div>
        </div>
      </form>
    </section>

    <section>
      <div class="flex justify-between items-end mb-4">
        <h2 class="text-lg font-bold">등록된 사진 <span class="text-[#D4AF37]">${rows.length}</span>장</h2>
        ${rows.length === 0 && !opts.loadError ? '<span class="text-xs text-zinc-500">등록된 사진이 없으면 홈페이지 갤러리에는 샘플 이미지가 표시됩니다.</span>' : ''}
      </div>
      ${rows.length ? `<div class="grid grid-cols-2 md:grid-cols-4 gap-4">${cards}</div>` : '<div class="p-10 text-center text-zinc-500 border border-white/10 rounded-lg">등록된 사진이 없습니다.</div>'}
    </section>
  </div>

<script>
(function () {
  var form = document.querySelector('[data-upload]');
  if (!form) return;
  var input = form.querySelector('input[type=file]');
  var preview = form.querySelector('[data-preview]');
  var status = form.querySelector('[data-status]');
  var btn = form.querySelector('[data-submit]');
  var MAX = 2000;

  input.addEventListener('change', function () {
    var f = input.files && input.files[0];
    if (!f) return;
    var url = URL.createObjectURL(f);
    preview.style.backgroundImage = 'url(' + url + ')';
    preview.style.backgroundSize = 'cover';
    preview.style.backgroundPosition = 'center';
    preview.querySelector('span').style.visibility = 'hidden';
  });

  function shrink(file) {
    return new Promise(function (resolve) {
      if (!/^image\\/(jpeg|png|webp)$/.test(file.type)) return resolve(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, r = Math.min(1, MAX / Math.max(w, h));
        if (r === 1 && file.size <= 1.5 * 1024 * 1024) return resolve(file);
        var cv = document.createElement('canvas');
        cv.width = Math.round(w * r); cv.height = Math.round(h * r);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cv.toBlob(function (b) {
          if (!b) return resolve(file);
          resolve(new File([b], file.name.replace(/\\.\\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { resolve(file); };
      img.src = URL.createObjectURL(file);
    });
  }

  form.addEventListener('submit', function (e) {
    if (form.dataset.ready) return;
    e.preventDefault();
    var f = input.files && input.files[0];
    if (!f) { status.textContent = '사진 파일을 선택해 주세요.'; status.className = 'text-xs text-red-300'; return; }
    btn.disabled = true; status.textContent = '사진을 준비하는 중입니다...';
    shrink(f).then(function (out) {
      try { var dt = new DataTransfer(); dt.items.add(out); input.files = dt.files; } catch (err) {}
      status.textContent = '업로드 중입니다...';
      form.dataset.ready = '1';
      form.submit();
    });
  });
})();
</script>
</body>
</html>`
}
