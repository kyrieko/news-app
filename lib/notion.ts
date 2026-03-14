import { Client } from '@notionhq/client';
import { News } from '@/types';

const notion = new Client({ auth: process.env.NOTION_API_KEY });

const DATABASE_ID = process.env.NOTION_DATABASE_ID as string;

// 뉴스를 Notion 데이터베이스에 저장
export async function saveNewsToNotion(news: News): Promise<void> {
  await notion.pages.create({
    parent: { database_id: DATABASE_ID },
    properties: {
      // 제목
      제목: {
        title: [{ text: { content: news.title } }],
      },
      // 요약
      요약: {
        rich_text: [{ text: { content: news.summary } }],
      },
      // 원문 URL
      원문URL: {
        url: news.originalUrl,
      },
      // 출처
      출처: {
        rich_text: [{ text: { content: news.source } }],
      },
      // 카테고리
      카테고리: {
        select: { name: news.category },
      },
      // 발행일
      발행일: {
        date: { start: news.publishedAt },
      },
    },
  });
}
