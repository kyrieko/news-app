import { NextRequest, NextResponse } from 'next/server';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';

// 읽기 모드 응답 타입
type ReaderResult = {
  title: string;
  content: string;
  byline: string | null;
};

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url');

  if (!url) {
    return NextResponse.json({ message: 'url 파라미터가 필요합니다.' }, { status: 400 });
  }

  try {
    // 원문 HTML 가져오기
    const res = await fetch(url, {
      headers: {
        // 일부 사이트의 봇 차단 우회
        'User-Agent': 'Mozilla/5.0 (compatible; NewsReader/1.0)',
      },
    });

    if (!res.ok) {
      return NextResponse.json({ message: '원문을 가져올 수 없습니다.' }, { status: 502 });
    }

    const html = await res.text();

    // Readability로 본문 추출
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    if (!article) {
      return NextResponse.json({ message: '본문을 추출할 수 없습니다.' }, { status: 422 });
    }

    const result: ReaderResult = {
      title: article.title ?? '',
      content: article.content ?? '',
      byline: article.byline ?? null,
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error('리더 API 오류:', err);
    return NextResponse.json({ message: '원문 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
