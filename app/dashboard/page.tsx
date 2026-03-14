import { Suspense } from 'react';
import { getNewsList } from '@/data/news';
import { NewsRow, News, NewsCategory } from '@/types';
import NewsCard from '@/components/NewsCard';
import CategoryTabs from '@/components/CategoryTabs';
import CollectButton from '@/components/CollectButton';

// 유효한 카테고리 목록
const VALID_CATEGORIES: NewsCategory[] = ['산업 전반', '바이브 코딩', 'LLM 관련', '기타'];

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

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function DashboardPage({ searchParams }: Props) {
  const { category } = await searchParams;

  // 유효한 카테고리인지 검증
  const validCategory = VALID_CATEGORIES.includes(category as NewsCategory)
    ? (category as NewsCategory)
    : undefined;

  const rows = await getNewsList(validCategory);
  const newsList = rows.map(toNews);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* 헤더: 제목 + 뉴스 수집 버튼 */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          대시보드
        </h1>
        <CollectButton />
      </div>

      {/* 카테고리 탭 */}
      <Suspense>
        <CategoryTabs basePath="/dashboard" />
      </Suspense>

      {/* 뉴스 카드 목록 — 모바일 1열, 태블릿 2열, 데스크탑 3열 */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {newsList.length === 0 ? (
          <p className="text-sm text-zinc-400">뉴스가 없습니다.</p>
        ) : (
          newsList.map((news) => <NewsCard key={news.id} news={news} />)
        )}
      </div>
    </main>
  );
}
