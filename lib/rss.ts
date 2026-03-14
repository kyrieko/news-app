import Parser from 'rss-parser';

// RSS 피드 아이템 타입
export type RssItem = {
  title: string;
  content: string;
  link: string;
  source: string;
  publishedAt: string;
};

// 수집할 RSS 피드 목록
const RSS_FEEDS = [
  { url: 'https://feeds.feedburner.com/venturebeat/SZYF', source: 'VentureBeat AI' },
  { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', source: 'TechCrunch AI' },
  { url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', source: 'The Verge AI' },
];

const parser = new Parser();

/**
 * 모든 RSS 피드를 파싱하여 최신 뉴스 아이템 목록을 반환합니다.
 */
export async function fetchRssFeeds(): Promise<RssItem[]> {
  const results: RssItem[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url);
      const items = (parsed.items ?? []).slice(0, 5); // 피드당 최대 5개

      for (const item of items) {
        results.push({
          title: item.title ?? '',
          content: item.contentSnippet ?? item.content ?? item.summary ?? '',
          link: item.link ?? '',
          source: feed.source,
          publishedAt: item.pubDate ?? new Date().toISOString(),
        });
      }
    } catch (err) {
      // 특정 피드 실패 시 전체를 중단하지 않고 계속 진행
      console.error(`RSS 파싱 실패 (${feed.source}):`, err);
    }
  }

  return results;
}
