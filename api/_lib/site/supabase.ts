// =====================================================================================
// Supabase 연결 정보 (공개 페이지 / 갤러리 관리용)
// - SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: 공개 키(읽기 전용, RLS로 보호). api/index.tsx 와 같은 값입니다.
// - 갤러리 업로드·삭제는 서버 환경변수 SUPABASE_SERVICE_ROLE_KEY(비밀 키)로만 수행합니다.
//   이 키는 절대 코드에 적지 말고 Cloudflare Pages 환경변수(Secret) / 로컬 .env.local 에만 넣어 주세요.
// =====================================================================================

export const SUPABASE_URL = 'https://hoilnupfbjxgkcuxmuic.supabase.co'
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_NopKJDiBeH2L6cRE5jRcgA_8ghEbBBi'

export const GALLERY_BUCKET = 'gallery'
export const GALLERY_TABLE = 'gallery'

export const keyHeaders = (key: string): Record<string, string> => ({ apikey: key, Authorization: `Bearer ${key}` })

export const publicImageUrl = (path: string) =>
  `${SUPABASE_URL}/storage/v1/object/public/${GALLERY_BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`
