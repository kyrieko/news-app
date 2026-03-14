-- ============================================================
-- news 테이블 생성
-- Supabase SQL Editor에서 실행하세요.
-- ============================================================

-- 카테고리 허용값 상수 (CHECK 제약에서 사용)
-- '산업 전반' | '바이브 코딩' | 'LLM 관련' | '기타'

-- news 테이블
create table public.news (
  id          uuid        primary key default gen_random_uuid(),
  title       text        not null,
  summary     text        not null,
  original_url text       not null unique,
  source      text        not null,
  published_at timestamptz not null,
  created_at  timestamptz not null default now(),
  category    text        not null default '기타'
    check (category in ('산업 전반', '바이브 코딩', 'LLM 관련', '기타'))
);

-- 최신 뉴스 조회 성능을 위한 인덱스
create index idx_news_published_at on public.news (published_at desc);

-- RLS 활성화
alter table public.news enable row level security;

-- 로그인한 사용자(authenticated)만 조회 허용
create policy "authenticated users can read news"
  on public.news
  for select
  to authenticated
  using (true);

-- ============================================================
-- 테스트용 데이터 삽입 (선택사항)
-- ============================================================
-- insert into public.news (title, summary, original_url, source, published_at)
-- values (
--   '테스트 뉴스 제목',
--   '한국어 요약 내용입니다.',
--   'https://example.com/test-news',
--   'TechCrunch',
--   now()
-- );
