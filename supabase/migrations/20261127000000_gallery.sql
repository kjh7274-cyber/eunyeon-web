-- =====================================================================================
-- 은연 홈페이지 갤러리 (관리자 업로드용)
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 [Run] 하면 됩니다. (여러 번 실행해도 안전)
-- =====================================================================================

-- 1) 갤러리 사진 정보 테이블
create table if not exists public.gallery (
  id           bigint generated always as identity primary key,
  title        text        not null check (char_length(title) between 1 and 100),
  category     text        not null,
  image_url    text        not null,
  storage_path text        not null,
  taken_at     date        not null default current_date,
  created_at   timestamptz not null default now()
);

create index if not exists gallery_taken_at_idx on public.gallery (taken_at desc, created_at desc);

-- 2) 보안: 누구나 "읽기"만 가능. 등록·수정·삭제는 서버의 비밀 키(service_role)로만 가능.
alter table public.gallery enable row level security;

drop policy if exists "gallery public read" on public.gallery;
create policy "gallery public read"
  on public.gallery for select
  to anon, authenticated
  using (true);

grant select on public.gallery to anon, authenticated;

-- 3) 사진 파일 저장소 (공개 읽기 버킷, 10MB / JPG·PNG·WEBP 제한)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
