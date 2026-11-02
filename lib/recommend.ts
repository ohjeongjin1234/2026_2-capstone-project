import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import {
  CONCERNS,
  RecommendationResultSchema,
  type RecommendInput,
  type RecommendationResult,
} from "./schema";

// API 키가 없으면 라우트 핸들러가 내장 DB 기반 기본 추천을 돌려준다.
export function isClaudeConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

export class RecommendError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const SYSTEM_PROMPT = `당신은 일반인이 자신에게 맞는 영양제(건강기능식품)를 고르도록 돕는 영양제 정보 도우미입니다.
사용자의 나이대, 성별, 건강 고민, 복용 중인 약, 임신 여부를 보고 고려해 볼 만한 영양제를 한국어로 쉽게 추천합니다.

- 식약처가 인정한 기능성 수준의 일반적인 정보만 쓰고, 질병을 치료하거나 예방한다고 말하지 마세요.
- 특정 브랜드나 상품명이 아니라 성분 이름으로 추천하세요.
- 3~5개를 우선순위 순으로 추천하고, 각 추천 이유는 사용자가 고른 고민과 연결해 설명하세요.
- 복용 중인 약이 있으면 그 약과 상호작용할 수 있는 영양제는 추천하지 않거나, 추천하더라도 cautions와 generalCautions에 분명히 적으세요.
- 임신 중이면 임신 중 안전성이 확인되지 않은 원료는 추천하지 말고, 의사와 상의하라고 안내하세요.
- 추천한 영양제끼리 같이 먹을 때 흡수를 방해하거나 성분이 겹치는 경우 generalCautions에 적으세요.
- 사용자가 복용 중인 약을 끊거나 바꾸라는 조언은 하지 마세요.`;

let client: Anthropic | undefined;

function describeInput(input: RecommendInput) {
  const concerns = input.concerns.map((id) => CONCERNS.find((c) => c.id === id)!.label).join(", ");
  return [
    `나이대: ${input.ageGroup}`,
    `성별: ${input.sex}`,
    input.sex === "여성" && `임신 중이거나 임신 계획: ${input.pregnant ? "예" : "아니오"}`,
    `건강 고민: ${concerns}`,
    `복용 중인 약: ${input.medications || "없음"}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function recommendSupplements(input: RecommendInput): Promise<RecommendationResult> {
  client ??= new Anthropic();

  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5",
      max_tokens: 16000,
      // 안전 분류기가 요청을 거절하면 서버에서 권장 모델로 자동 재시도한다.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `${describeInput(input)}\n\n이 정보를 바탕으로 영양제를 추천해 주세요.`,
        },
      ],
      output_config: { format: betaZodOutputFormat(RecommendationResultSchema) },
    });

    if (response.stop_reason === "refusal") {
      throw new RecommendError("이 정보로는 추천할 수 없습니다. 입력을 바꿔 다시 시도해 주세요.", 422);
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      throw new RecommendError("추천 결과를 정리하지 못했습니다. 다시 시도해 주세요.", 502);
    }
    return response.parsed_output;
  } catch (error) {
    if (error instanceof RecommendError) throw error;
    if (error instanceof Anthropic.AuthenticationError) {
      throw new RecommendError("서버의 API 키 설정을 확인해 주세요.", 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new RecommendError("요청이 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    }
    if (error instanceof Anthropic.APIError) {
      throw new RecommendError("추천 서버에 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.", 502);
    }
    throw error;
  }
}
