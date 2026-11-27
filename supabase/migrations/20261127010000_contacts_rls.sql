-- =====================================================================================
-- contacts (홈페이지 문의) 보안 정책
-- - 공개 키(anon / publishable): 문의 "등록"만 가능. 조회·수정·삭제 불가.
-- - 관리자 화면: 서버의 비밀 키(service_role / secret)로 조회·상태 변경·삭제 (RLS 우회)
-- 여러 번 실행해도 안전합니다.
-- =====================================================================================

alter table public.contacts enable row level security;

-- 기존에 만들어 둔 정책이 있다면 정리
drop policy if exists "contacts public insert" on public.contacts;

-- 등록만 허용 (입력 길이 제한 + 상태값은 '대기중'으로만 등록 가능)
create policy "contacts public insert"
  on public.contacts for insert
  to anon, authenticated
  with check (
    char_length(coalesce(name, ''))    between 1 and 100
    and char_length(coalesce(phone, '')) between 1 and 50
    and char_length(coalesce(service, '')) <= 50
    and char_length(coalesce(message, '')) <= 5000
    and coalesce(status, '대기중') = '대기중'
  );

-- 공개 키 권한을 "등록"으로 한정 (RLS와 함께 이중 방어)
revoke select, update, delete, truncate, references, trigger on public.contacts from anon, authenticated;
grant insert on public.contacts to anon, authenticated;
