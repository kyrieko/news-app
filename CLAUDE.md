# CLAUDE.md

Claude Code가 이 프로젝트에서 작업할 때 참고하는 가이드입니다.

---

## 프로젝트 설명

해외 AI 뉴스를 자동으로 수집하여 Claude API로 한국어 번역/요약한 뒤,
로그인한 사용자에게 카드 형태로 보여주는 웹 앱입니다.
관심 있는 뉴스는 버튼 한 번으로 Notion에 저장할 수 있습니다.

자세한 내용은 `PRD.md` 참고.

데이터 가져오기 규칙은 `data-fetching.md` 참고.

---

## 기술 스택

| 역할 | 기술 |
|---|---|
| 프레임워크 | Next.js 15 (App Router) |
| 언어 | TypeScript |
| 스타일 | Tailwind CSS |
| 로그인 | Clerk |
| 데이터베이스 | Supabase (PostgreSQL) |
| 뉴스 수집 | rss-parser |
| 번역/요약 | Claude API (claude-sonnet-4-6) |
| Notion 저장 | Notion MCP 서버 |
| 배포 | Vercel |
| 자동 수집 | Vercel Cron Jobs |

---

## 코딩 규칙

- 변수/함수 이름은 **카멜 케이스** 사용 (예: `newsTitle`, `fetchRssFeed`)
- 컴포넌트 이름은 **파스칼 케이스** 사용 (예: `NewsCard`, `LoginButton`)
- 들여쓰기는 **2칸**
- 주석은 **한국어**로 작성
- 타입은 반드시 명시 (TypeScript `any` 사용 금지)
- 컴포넌트는 **함수형**으로만 작성
- API 호출은 반드시 `try/catch`로 에러 처리
- 하드코딩된 문자열 대신 상수로 분리

---

## 파일 구조

```
news-app-2/
├── app/                        # Next.js App Router 페이지
│   ├── layout.tsx              # 전체 레이아웃 (Clerk Provider 포함)
│   ├── page.tsx                # 메인 페이지 (뉴스 카드 목록)
│   ├── sign-in/                # 로그인 페이지
│   │   └── [[...sign-in]]/
│   │       └── page.tsx
│   └── api/                    # API Route Handlers
│       ├── collect/
│       │   └── route.ts        # RSS 수집 + Claude 번역/요약
│       └── notion/
│           └── route.ts        # Notion 저장
├── components/                 # 재사용 가능한 UI 컴포넌트
│   ├── NewsCard.tsx            # 뉴스 카드 컴포넌트
│   └── Header.tsx              # 헤더 (로그인/로그아웃 버튼)
├── lib/                        # 외부 서비스 연동 로직
│   ├── supabase.ts             # Supabase 클라이언트
│   ├── claude.ts               # Claude API 호출
│   ├── rss.ts                  # RSS 피드 파싱
│   └── notion.ts               # Notion API 호출
├── types/                      # TypeScript 타입 정의
│   └── index.ts
├── .env.local                  # 환경 변수 (Git에 절대 올리지 않음)
├── .gitignore
├── CLAUDE.md                   # 이 파일
├── PRD.md                      # 제품 요구사항 문서
└── next.config.ts
```

---

## 주의 사항

### API 키 및 민감한 정보 관리

- API 키, 비밀번호, DB URL 등 **민감한 정보는 코드에 직접 쓰지 않는다.**
- 반드시 `.env.local` 파일에 저장하고 `process.env.변수명` 으로 불러온다.
- `.env.local` 파일은 **절대 Git에 커밋하지 않는다.** (`.gitignore`에 포함)
- `.env.local` 예시:

```
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=여기에_키_입력
CLERK_SECRET_KEY=여기에_키_입력

# Supabase
NEXT_PUBLIC_SUPABASE_URL=여기에_URL_입력
NEXT_PUBLIC_SUPABASE_ANON_KEY=여기에_키_입력

# Claude (Anthropic)
ANTHROPIC_API_KEY=여기에_키_입력

# Notion
NOTION_API_KEY=여기에_키_입력
NOTION_DATABASE_ID=여기에_ID_입력
```

### 기타 주의 사항

- 클라이언트에서 사용하는 환경 변수는 반드시 `NEXT_PUBLIC_` 접두사를 붙인다.
- 서버에서만 사용하는 API 키는 `NEXT_PUBLIC_` 을 붙이지 않는다. (보안)
- Supabase, Claude, Notion API 호출은 모두 **서버 사이드(API Route)** 에서만 실행한다.
- `console.log`에 API 키나 사용자 정보를 출력하지 않는다.
