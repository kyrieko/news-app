import Anthropic from '@anthropic-ai/sdk';
import { NewsCategory } from '@/types';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Claude API 응답 타입
type TranslateResult = {
  title: string;
  summary: string;
  category: NewsCategory;
};

// 카테고리 분류 기준 설명
const CATEGORY_GUIDE = `
- 산업 전반: AI 시장 동향, 기업 투자/인수, 규제, 정책, 채용 등 산업 전체에 관한 뉴스
- 바이브 코딩: AI를 활용한 코딩 도구, 코드 생성, 개발자 생산성 관련 뉴스
- LLM 관련: 대형 언어 모델(LLM) 출시, 성능 비교, 연구, 파인튜닝 관련 뉴스
- 기타: 위 카테고리에 해당하지 않는 뉴스
`.trim();

/**
 * 영어 뉴스를 한국어로 번역/요약하고 카테고리를 분류합니다.
 */
export async function translateAndSummarize(
  title: string,
  content: string
): Promise<TranslateResult> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `다음 영어 AI 뉴스를 한국어로 번역하고 요약한 뒤, 카테고리를 분류해 주세요.

## 카테고리 기준
${CATEGORY_GUIDE}

## 원문 제목
${title}

## 원문 내용
${content}

## 응답 형식 (JSON만 출력, 다른 텍스트 없이)
{
  "title": "한국어로 번역한 제목",
  "summary": "한국어로 3~5줄 요약한 내용",
  "category": "산업 전반 | 바이브 코딩 | LLM 관련 | 기타 중 하나"
}`,
      },
    ],
  });

  // 텍스트 블록 추출
  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude API 응답에서 텍스트를 찾을 수 없습니다.');
  }

  // 코드 블록(```json ... ```)으로 감싸진 경우 JSON 부분만 추출
  const jsonText = textBlock.text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();

  // JSON 파싱
  const parsed = JSON.parse(jsonText) as TranslateResult;

  // 카테고리 유효성 검사
  const validCategories: NewsCategory[] = ['산업 전반', '바이브 코딩', 'LLM 관련', '기타'];
  if (!validCategories.includes(parsed.category)) {
    parsed.category = '기타';
  }

  return parsed;
}
