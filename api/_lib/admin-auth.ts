// =====================================================================================
// 관리자 인증
// - 비밀번호: 서버 환경변수 ADMIN_PASSWORD (코드에 저장하지 않음)
// - 세션 쿠키: HMAC-SHA256 서명 + 만료시간 포함 → 값을 직접 만들거나 바꾸면 무효
//   서명 키는 ADMIN_SESSION_SECRET (없으면 ADMIN_PASSWORD 사용 → 비밀번호를 바꾸면 기존 로그인 모두 만료)
// - 쿠키 옵션: HttpOnly(스크립트 접근 차단), SameSite=Strict(외부 사이트 요청 위조 차단), HTTPS에서 Secure
// =====================================================================================
import type { Context } from 'hono'
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie'

const COOKIE = 'admin_session'
const SESSION_SECONDS = 60 * 60 * 12 // 12시간

type AdminEnv = { ADMIN_PASSWORD?: string; ADMIN_SESSION_SECRET?: string }
const env = (c: Context) => (c.env || {}) as AdminEnv

const adminPassword = (c: Context) => env(c).ADMIN_PASSWORD || ''
const sessionSecret = (c: Context) => env(c).ADMIN_SESSION_SECRET || env(c).ADMIN_PASSWORD || ''

/** 관리자 비밀번호가 서버에 설정되어 있는지 */
export const isAdminConfigured = (c: Context) => adminPassword(c).length > 0

/** 시간차 공격을 막기 위한 고정 시간 비교 (SHA-256 해시끼리 비교) */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder()
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ])
  const x = new Uint8Array(ha)
  const y = new Uint8Array(hb)
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

/** 비밀번호 확인 후 서명된 세션 쿠키 발급. 성공 시 true */
export async function adminLogin(c: Context, password: string): Promise<boolean> {
  if (!isAdminConfigured(c)) return false
  if (!(await safeEqual(password, adminPassword(c)))) return false
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  await setSignedCookie(c, COOKIE, `admin.${exp}`, sessionSecret(c), {
    path: '/',
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Strict',
    maxAge: SESSION_SECONDS,
  })
  return true
}

/** 서명이 유효하고 만료되지 않은 세션인지 확인 */
export async function isAdmin(c: Context): Promise<boolean> {
  if (!isAdminConfigured(c)) return false
  const value = await getSignedCookie(c, sessionSecret(c), COOKIE)
  if (!value || !value.startsWith('admin.')) return false
  const exp = Number(value.slice(6))
  return Number.isFinite(exp) && exp > Math.floor(Date.now() / 1000)
}

export function adminLogout(c: Context) {
  deleteCookie(c, COOKIE, { path: '/' })
}
