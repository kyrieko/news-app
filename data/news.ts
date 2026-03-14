import { createClient } from '@supabase/supabase-js';
import { NewsCategory, NewsRow } from '@/types';

// 서버 전용 클라이언트 — service_role 키로 RLS 우회
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
);

/**
 * 카테고리별 뉴스를 최신순으로 조회합니다.
 * category가 없으면 전체 뉴스를 반환합니다.
 */
export async function getNewsList(category?: NewsCategory): Promise<NewsRow[]> {
  let query = supabase
    .from('news')
    .select('*')
    .order('published_at', { ascending: false });

  // 카테고리가 지정된 경우 필터 적용
  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`뉴스 조회 실패: ${error.message}`);
  }

  return data ?? [];
}
