import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { fetchRssFeeds } from '@/lib/rss';
import { translateAndSummarize } from '@/lib/claude';

// 서버 전용 Supabase 클라이언트 — secret 키로 RLS 우회
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!
);

export async function POST() {
  try {
    // 1. RSS 피드에서 최신 뉴스 수집
    const rssItems = await fetchRssFeeds();

    if (rssItems.length === 0) {
      return NextResponse.json({ message: '수집된 뉴스가 없습니다.', count: 0 });
    }

    // 2. 이미 저장된 URL 목록 조회 (중복 저장 방지)
    const links = rssItems.map((item) => item.link);
    const { data: existing } = await supabase
      .from('news')
      .select('original_url')
      .in('original_url', links);

    const existingUrls = new Set((existing ?? []).map((row) => row.original_url));

    // 3. 새로운 뉴스만 필터링
    const newItems = rssItems.filter((item) => !existingUrls.has(item.link));

    if (newItems.length === 0) {
      return NextResponse.json({ message: '새로운 뉴스가 없습니다.', count: 0 });
    }

    // 4. Claude API로 번역/요약 후 Supabase에 저장
    let savedCount = 0;
    for (const item of newItems) {
      try {
        const translated = await translateAndSummarize(item.title, item.content);

        const { error } = await supabase.from('news').insert({
          title: translated.title,
          summary: translated.summary,
          category: translated.category,
          original_url: item.link,
          source: item.source,
          published_at: new Date(item.publishedAt).toISOString(),
        });

        if (error) {
          console.error('뉴스 저장 실패:', error.message);
        } else {
          savedCount++;
        }
      } catch (err) {
        // 개별 뉴스 처리 실패 시 다음 뉴스 계속 처리
        console.error('번역/저장 실패:', err);
      }
    }

    return NextResponse.json({
      message: `${savedCount}개의 뉴스를 수집했습니다.`,
      count: savedCount,
    });
  } catch (err) {
    console.error('뉴스 수집 오류:', err);
    return NextResponse.json(
      { message: '뉴스 수집 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
