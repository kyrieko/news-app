'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CollectButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  async function handleCollect() {
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/collect', { method: 'POST' });
      const data = await res.json() as { message: string; count: number };
      setMessage(data.message);

      // 새 뉴스가 저장된 경우 페이지를 새로고침해서 목록 갱신
      if (data.count > 0) {
        router.refresh();
      }
    } catch {
      setMessage('뉴스 수집 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleCollect}
        disabled={isLoading}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? '수집 중...' : '뉴스 수집'}
      </button>
      {message && (
        <span className="text-sm text-zinc-500">{message}</span>
      )}
    </div>
  );
}
