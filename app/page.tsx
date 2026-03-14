import { Suspense } from 'react';
import { getNewsByCategory } from '@/lib/supabase';
import { NewsCategory, NewsRow, News } from '@/types';
import NewsCard from '@/components/NewsCard';
import CategoryTabs from '@/components/CategoryTabs';

// Supabase snake_case → camelCase 변환
function toNews(row: NewsRow): News {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    originalUrl: row.original_url,
    source: row.source,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    category: row.category,
  };
}

// 유효한 카테고리 목록
const VALID_CATEGORIES: NewsCategory[] = ['산업 전반', '바이브 코딩', 'LLM 관련', '기타'];

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const { category } = await searchParams;

  // searchParams의 category가 유효한 값인지 검증
  const validCategory = VALID_CATEGORIES.includes(category as NewsCategory)
    ? (category as NewsCategory)
    : undefined;

  const rows = await getNewsByCategory(validCategory);
  const newsList = rows.map(toNews);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        AI 뉴스
      </h1>

      {/* 카테고리 탭 — 클라이언트 컴포넌트 */}
      <Suspense>
        <CategoryTabs />
      </Suspense>

      {/* 뉴스 카드 목록 */}
      <div className="mt-6 flex flex-col gap-4">
        {newsList.length === 0 ? (
          <p className="text-sm text-zinc-400">해당 카테고리의 뉴스가 없습니다.</p>
        ) : (
          newsList.map((news) => <NewsCard key={news.id} news={news} />)
        )}
      </div>
    </main>
  );
}
