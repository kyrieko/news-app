'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { NewsCategory } from '@/types';

// 탭 목록 (전체 포함)
const TABS: { label: string; value: NewsCategory | '' }[] = [
  { label: '전체', value: '' },
  { label: '산업 전반', value: '산업 전반' },
  { label: '바이브 코딩', value: '바이브 코딩' },
  { label: 'LLM 관련', value: 'LLM 관련' },
  { label: '기타', value: '기타' },
];

type Props = {
  basePath?: string;
};

export default function CategoryTabs({ basePath = '/' }: Props) {
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get('category') ?? '';

  return (
    <div className="flex gap-2 flex-wrap">
      {TABS.map((tab) => {
        const isActive = tab.value === currentCategory;
        const href = tab.value ? `${basePath}?category=${encodeURIComponent(tab.value)}` : basePath;

        return (
          <Link
            key={tab.value}
            href={href}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
