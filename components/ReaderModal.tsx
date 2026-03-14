'use client';

import { useEffect, useState } from 'react';

type ReaderResult = {
  title: string;
  content: string;
  byline: string | null;
};

type Status = 'loading' | 'success' | 'error';

type Props = {
  url: string;
  onClose: () => void;
};

export default function ReaderModal({ url, onClose }: Props) {
  const [status, setStatus] = useState<Status>('loading');
  const [article, setArticle] = useState<ReaderResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // ESC 키로 모달 닫기
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    // 스크롤 잠금
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const res = await fetch(`/api/reader?url=${encodeURIComponent(url)}`);
        const data = await res.json() as ReaderResult & { message?: string };

        if (!res.ok) {
          setErrorMsg(data.message ?? '원문을 불러올 수 없습니다.');
          setStatus('error');
          return;
        }

        setArticle(data);
        setStatus('success');
      } catch {
        setErrorMsg('원문을 불러오는 중 오류가 발생했습니다.');
        setStatus('error');
      }
    }

    fetchArticle();
  }, [url]);

  return (
    // 배경 오버레이
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      {/* 모달 본체 — 클릭 이벤트 전파 차단 */}
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-xl dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-700">
          <span className="text-sm font-medium text-zinc-500">읽기 모드</span>
          <div className="flex items-center gap-3">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-zinc-400 underline-offset-2 hover:underline"
            >
              원문 사이트 열기
            </a>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
              aria-label="닫기"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 모달 콘텐츠 */}
        <div className="overflow-y-auto px-8 py-6">
          {status === 'loading' && (
            <div className="flex items-center justify-center py-20 text-sm text-zinc-400">
              원문을 불러오는 중...
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <p className="text-sm text-zinc-500">{errorMsg}</p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400"
              >
                원문 사이트에서 열기
              </a>
            </div>
          )}

          {status === 'success' && article && (
            <article className="mx-auto max-w-2xl">
              {/* 제목 */}
              <h1 className="mb-2 text-2xl font-bold leading-snug text-zinc-900 dark:text-zinc-50">
                {article.title}
              </h1>

              {/* 작성자 */}
              {article.byline && (
                <p className="mb-6 text-sm text-zinc-400">{article.byline}</p>
              )}

              {/* 본문 */}
              <div
                className="prose prose-zinc prose-sm max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
