# 데이터 가져오기 규칙

이 프로젝트에서 데이터를 가져오는 방법에 대한 규칙을 정의합니다.

---

## 핵심 원칙

### 1. 서버 컴포넌트에서만 데이터를 가져온다

모든 데이터 가져오기는 **서버 컴포넌트(Server Component)** 를 통해서만 이루어져야 합니다.

**허용:**
```tsx
// app/page.tsx — 서버 컴포넌트 (기본값)
export default async function HomePage() {
  const newsList = await getNewsList(); // 서버에서 직접 호출
  return <NewsCard news={newsList} />;
}
```

**금지:**
```tsx
// ❌ 클라이언트 컴포넌트에서 데이터 가져오기 금지
'use client';
useEffect(() => {
  fetch('/api/news').then(...); // 금지
}, []);
```

---

### 2. 라우트 핸들러(Route Handler)를 데이터 가져오기에 사용하지 않는다

`app/api/` 아래의 라우트 핸들러는 **외부 시스템 연동**(Cron Job, Notion 저장 등)에만 사용합니다.
브라우저가 페이지를 렌더링할 때 필요한 데이터를 가져오는 용도로 사용하지 않습니다.

| 용도 | 허용 여부 |
|---|---|
| Cron Job으로 RSS 수집 트리거 | ✅ 허용 |
| Notion에 뉴스 저장 | ✅ 허용 |
| 페이지 렌더링용 뉴스 목록 조회 | ❌ 금지 |

---

### 3. 데이터베이스 쿼리는 `/data` 디렉터리 안의 헬퍼 함수를 통해 실행한다

Supabase 등 데이터베이스에 직접 접근하는 코드는 `/data` 디렉터리 안에 작성합니다.
서버 컴포넌트나 다른 서버 로직에서 DB에 접근할 때는 반드시 이 헬퍼 함수를 호출합니다.

**디렉터리 구조:**
```
data/
├── news.ts        # 뉴스 관련 DB 쿼리 함수
└── (기타).ts      # 필요에 따라 도메인별로 파일 분리
```

**헬퍼 함수 예시:**
```ts
// data/news.ts
import { supabase } from '@/lib/supabase';
import { NewsCategory, NewsRow } from '@/types';

// 카테고리별 뉴스 목록 조회
export async function getNewsList(category?: NewsCategory): Promise<NewsRow[]> {
  let query = supabase
    .from('news')
    .select('*')
    .order('published_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}
```

**서버 컴포넌트에서 사용 예시:**
```tsx
// app/page.tsx
import { getNewsList } from '@/data/news'; // /data 헬퍼 함수 사용

export default async function HomePage() {
  const rows = await getNewsList();
  // ...
}
```

---

## 요약

| 규칙 | 내용 |
|---|---|
| 데이터 가져오기 위치 | 서버 컴포넌트에서만 |
| 라우트 핸들러 사용 범위 | 외부 시스템 연동(Cron, Notion)에만 한정 |
| DB 쿼리 위치 | `/data` 디렉터리 안의 헬퍼 함수 |
| 클라이언트에서 직접 fetch | 금지 |
