'use client';

import { useState } from 'react';
import { useAuth, useClerk } from '@clerk/nextjs';
import { News, NewsCategory } from '@/types';
import ReaderModal from '@/components/ReaderModal';

// 카테고리별 뱃지 색상
const CATEGORY_COLOR: Record<NewsCategory, string> = {
  'LLM 관련': 'bg-violet-100 text-violet-700',
  '바이브 코딩': 'bg-blue-100 text-blue-700',
  '산업 전반': 'bg-emerald-100 text-emerald-700',
  '기타': 'bg-zinc-100 text-zinc-600',
};

type Props = {
  news: News;
};

export default function NewsCard({ news }: Props) {
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const [showReader, setShowReader] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Notion에 뉴스 저장
  const handleSaveToNotion = async () => {
    // 미로그인 시 Clerk 로그인 모달 표시
    if (!isSignedIn) {
      openSignIn({ fallbackRedirectUrl: '/dashboard' });
      return;
    }
    if (saving || saved) return;
    setSaving(true);
    try {
      const res = await fetch('/api/notion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(news),
      });
      if (!res.ok) {
        const { error } = await res.json();
        alert(error ?? 'Notion 저장에 실패했습니다.');
        return;
      }
      setSaved(true);
    } catch {
      alert('네트워크 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 날짜를 한국어 형식으로 변환
  const formattedDate = new Date(news.publishedAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        {/* 카테고리 뱃지 + 출처 */}
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_COLOR[news.category]}`}>
            {news.category}
          </span>
          <span className="text-xs text-zinc-400">{news.source}</span>
        </div>

        {/* 제목 */}
        <h2 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
          {news.title}
        </h2>

        {/* 요약 */}
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {news.summary}
        </p>

        {/* 하단: 날짜 + 원문 보기 + Notion 저장 버튼 */}
        <div className="mt-1 flex items-center justify-between">
          <span className="text-xs text-zinc-400">{formattedDate}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setShowReader(true)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              원문 보기
            </button>
            {/* Notion 저장 버튼 */}
            <button
              onClick={handleSaveToNotion}
              disabled={saving || saved}
              className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {saving ? '저장 중...' : saved ? '저장됨' : 'Notion 저장'}
            </button>
          </div>
        </div>
      </div>

      {/* 읽기 모드 모달 */}
      {showReader && (
        <ReaderModal
          url={news.originalUrl}
          onClose={() => setShowReader(false)}
        />
      )}
    </>
  );
}
