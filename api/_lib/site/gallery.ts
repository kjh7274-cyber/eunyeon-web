// =====================================================================================
// 갤러리 데이터
//
// 사진은 관리자 페이지(/admin/gallery)에서 올리고 삭제합니다.
// - 사진 파일: Supabase Storage 'gallery' 버킷
// - 제목·분류·날짜: Supabase 'gallery' 테이블
//
// DB에 등록된 사진이 하나도 없거나 DB 연결에 실패하면, 아래 SAMPLE_GALLERY(샘플 이미지)를 대신 보여줍니다.
// =====================================================================================
import { GALLERY_TABLE, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, keyHeaders } from './supabase'

export const GALLERY_CATEGORIES = ['경호', '경비·보안', '미화·위생', '혼잡교통유도'] as const

export type GalleryItem = {
  src: string
  title: string
  category: string
  date: string
  sample?: boolean
}

export type GalleryRow = {
  id: number
  title: string
  category: string
  image_url: string
  storage_path: string
  taken_at: string
  created_at: string
}

export async function fetchGalleryRows(key = SUPABASE_PUBLISHABLE_KEY): Promise<GalleryRow[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/${GALLERY_TABLE}?select=*&order=taken_at.desc,created_at.desc`,
    { headers: keyHeaders(key) },
  )
  if (!res.ok) throw new Error(`gallery fetch failed: ${res.status} ${await res.text()}`)
  return (await res.json()) as GalleryRow[]
}

/** 공개 갤러리 페이지용: DB 사진이 있으면 DB 사진, 없으면 샘플 */
export async function loadGallery(): Promise<GalleryItem[]> {
  try {
    const rows = await fetchGalleryRows()
    if (rows.length > 0) {
      return rows.map((r) => ({ src: r.image_url, title: r.title, category: r.category, date: r.taken_at }))
    }
  } catch (e) {
    console.error(e)
  }
  return SAMPLE_GALLERY
}

// 샘플 이미지 (DB에 사진이 없을 때만 표시)
export const SAMPLE_GALLERY: GalleryItem[] = [
  { src: '/gallery/sample-12.jpg', title: '옥외 CCTV 관제 설비 점검', category: '경비·보안', date: '2026-11-20', sample: true },
  { src: '/gallery/sample-10.jpg', title: '기업 행사장 근접 경호', category: '경호', date: '2026-11-15', sample: true },
  { src: '/gallery/sample-03.jpg', title: '사무 공간 정기 미화', category: '미화·위생', date: '2026-11-10', sample: true },
  { src: '/gallery/sample-11.jpg', title: '공사 구간 교통 유도', category: '혼잡교통유도', date: '2026-11-05', sample: true },
  { src: '/gallery/sample-01.jpg', title: '통합 관제 카메라 운영', category: '경비·보안', date: '2026-10-28', sample: true },
  { src: '/gallery/sample-07.jpg', title: '행사 전 경호 브리핑', category: '경호', date: '2026-10-21', sample: true },
  { src: '/gallery/sample-04.jpg', title: '공용 공간 소독·방역', category: '미화·위생', date: '2026-10-14', sample: true },
  { src: '/gallery/sample-06.jpg', title: '현장 안전 관리 인력 배치', category: '혼잡교통유도', date: '2026-10-07', sample: true },
  { src: '/gallery/sample-05.jpg', title: '사옥 내부 순찰', category: '경비·보안', date: '2026-09-30', sample: true },
  { src: '/gallery/sample-08.jpg', title: '위생 관리 장비 점검', category: '미화·위생', date: '2026-09-23', sample: true },
  { src: '/gallery/sample-02.jpg', title: '보안 구역 출입 관리', category: '경비·보안', date: '2026-09-16', sample: true },
  { src: '/gallery/sample-09.jpg', title: '공동주택 단지 순찰', category: '경비·보안', date: '2026-09-09', sample: true },
]
