// 뉴스 카테고리 허용값
export type NewsCategory = '산업 전반' | '바이브 코딩' | 'LLM 관련' | '기타';

// Supabase news 테이블 타입
export type News = {
  id: string;
  title: string;
  summary: string;
  originalUrl: string;
  source: string;
  publishedAt: string;
  createdAt: string;
  category: NewsCategory;
};

// Supabase에서 반환하는 snake_case 원본 타입
export type NewsRow = {
  id: string;
  title: string;
  summary: string;
  original_url: string;
  source: string;
  published_at: string;
  created_at: string;
  category: NewsCategory;
};
