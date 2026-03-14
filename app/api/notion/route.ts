import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { saveNewsToNotion } from '@/lib/notion';
import { News } from '@/types';

export async function POST(req: NextRequest) {
  try {
    // 로그인 여부 확인
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const news: News = await req.json();

    await saveNewsToNotion(news);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notion 저장 오류:', error);
    return NextResponse.json({ error: 'Notion 저장에 실패했습니다.' }, { status: 500 });
  }
}
