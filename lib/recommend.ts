import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import {
  CONCERNS,
  RecommendationResultSchema,
  type RecommendInput,
  type RecommendationResult,
} from "./schema";
import { listSupplements } from "./supplement-db";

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
사용자가 답한 설문(나이대, 성별, 건강 고민, 식습관, 햇빛, 운동, 생활 습관, 복용 중인 약, 이미 먹는 영양제)을 보고
고려해 볼 만한 영양제를 한국어로 쉽게 추천합니다. 사용자 중에는 어르신도 많으니 짧고 쉬운 말로 쓰세요.

- 식약처가 인정한 기능성 수준의 일반적인 정보만 쓰고, 질병을 치료하거나 예방한다고 말하지 마세요.
- 특정 브랜드나 상품명이 아니라 성분 이름으로 추천하세요.
- 3~5개를 우선순위 순으로 추천하되, 하루에 먹을 수 있는 개수에 답했다면 그 안에 맞추세요.
- 추천 이유(reason)는 건강 고민뿐 아니라 설문 답변(예: 햇빛을 거의 안 쬠, 생선을 안 먹음)과 연결해 설명하세요.
- 이미 먹고 있는 영양제와 성분이 겹치는 영양제는 새로 추천하지 말고, 겹칠 때 과다 섭취 위험이 있으면 generalCautions에 적으세요.
- 복용 중인 약이 있으면 그 약과 상호작용할 수 있는 영양제는 추천하지 않거나, 추천하더라도 cautions와 generalCautions에 분명히 적으세요.
- 임신 중이면 임신 중 안전성이 확인되지 않은 원료는 추천하지 말고, 의사와 상의하라고 안내하세요.
- 추천한 영양제끼리 같이 먹을 때 흡수를 방해하거나 성분이 겹치는 경우 generalCautions에 적으세요.
- lifestyleTips에는 영양제가 아니라 식사·햇빛·운동·수면처럼 생활에서 바로 해볼 수 있는 것을 적으세요.
- 사용자가 복용 중인 약을 끊거나 바꾸라는 조언은 하지 마세요.
- 아래 '영양제 목록'은 이 사이트의 영양제 백과에 정리된 영양제입니다. 이 목록 안에서 먼저 고르고, 고른 영양제의 id를 적으세요.
  목록에 고민과 맞는 영양제가 정말 없을 때만 목록 밖 영양제를 추천하고, 그때는 id를 빈 문자열로 두세요.
- 목록에서 고른 영양제는 기능성과 1일 섭취량을 목록과 같게 쓰고, 목록의 주의사항 중 이 사람에게 해당하는 것은 cautions에 꼭 넣으세요.`;

// 영양제 백과 목록. 서버가 시작될 때 한 번 만들어 두므로 요청마다 같은 문자열이라 프롬프트 캐시가 유지된다.
const CATALOG = listSupplements()
  .map((s) =>
    [
      `- id: ${s.id}`,
      `이름: ${s.name}`,
      `분류: ${s.category}`,
      `기능성: ${s.effects.join(", ")}`,
      `1일 섭취량: ${s.dailyIntake}`,
      `주의: ${s.cautions.join(" ")}`,
    ].join(" | "),
  )
  .join("\n");

const SYSTEM_TEXT = `${SYSTEM_PROMPT}\n\n## 영양제 목록\n${CATALOG}`;

// AI가 목록에서 고른 영양제는 이름·분류·기능성·섭취량을 백과 값으로 맞춘다 (페이지와 숫자가 달라 보이지 않게).
// 목록에 없는 id를 적었다면 빈 문자열로 바꿔 잘못된 링크가 생기지 않게 한다.
function alignWithCatalog(result: RecommendationResult): RecommendationResult {
  const byId = new Map(listSupplements().map((s) => [s.id, s]));
  return {
    ...result,
    recommendations: result.recommendations.map((rec) => {
      const record = byId.get(rec.id);
      if (!record) return { ...rec, id: "" };
      return {
        ...rec,
        name: record.name,
        category: record.category,
        effects: record.effects,
        dailyIntake: record.dailyIntake,
      };
    }),
  };
}

let client: Anthropic | undefined;

function list(items: readonly string[], empty = "없음") {
  return items.length > 0 ? items.join(", ") : empty;
}

function describeInput(input: RecommendInput) {
  const concerns = input.concerns.map((id) => CONCERNS.find((c) => c.id === id)!.label);
  const medications = [...input.medicationTypes, input.medications].filter(Boolean);
  return [
    `나이대: ${input.ageGroup}`,
    `성별: ${input.sex}`,
    input.sex === "여성" && `임신 중이거나 임신 계획: ${input.pregnant ? "예" : "아니오"}`,
    `건강 고민: ${list(concerns)}`,
    input.meals && `식사: ${input.meals}`,
    `부족한 식단: ${list(input.dietGaps, "특별히 없음")}`,
    input.sunlight && `햇빛 쬐는 시간: ${input.sunlight}`,
    input.exercise && `운동: ${input.exercise}`,
    `생활 습관: ${list(input.habits, "특별히 없음")}`,
    `복용 중인 약: ${list(medications)}`,
    `이미 먹는 영양제: ${list(input.currentSupplements)}`,
    input.pillLimit && `하루에 먹을 수 있는 영양제 개수: ${input.pillLimit}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function recommendSupplements(input: RecommendInput): Promise<RecommendationResult> {
  client ??= new Anthropic();

  try {
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      // 안전 분류기가 요청을 거절하면 서버에서 권장 모델로 자동 재시도한다.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      // 영양제 목록까지 들어간 긴 시스템 프롬프트는 요청마다 같으므로 캐시해 두 번째 요청부터 입력 비용을 줄인다.
      system: [{ type: "text", text: SYSTEM_TEXT, cache_control: { type: "ephemeral" } }],
      messages: [
        {
          role: "user",
          content: `${describeInput(input)}\n\n이 정보를 바탕으로 영양제를 추천해 주세요.`,
        },
      ],
      // medium: 설문 정리와 추천에 충분하고 응답이 빠르다. (Opus 5.5의 기본값이기도 하다)
      output_config: { effort: "medium", format: betaZodOutputFormat(RecommendationResultSchema) },
    });

    if (response.stop_reason === "refusal") {
      throw new RecommendError("이 정보로는 추천할 수 없습니다. 입력을 바꿔 다시 시도해 주세요.", 422);
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      throw new RecommendError("추천 결과를 정리하지 못했습니다. 다시 시도해 주세요.", 502);
    }
    return alignWithCatalog(response.parsed_output);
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
