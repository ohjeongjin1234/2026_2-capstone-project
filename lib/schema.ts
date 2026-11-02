import { z } from "zod";

// 사용자가 추천 설문에서 고르는 건강 고민. id는 API 요청과 영양제 DB 태그에 함께 쓴다.
export const CONCERNS = [
  { id: "fatigue", label: "피로·활력", icon: "⚡" },
  { id: "immunity", label: "면역력", icon: "🛡️" },
  { id: "eyes", label: "눈 건강", icon: "👀" },
  { id: "bones", label: "뼈·관절", icon: "🦴" },
  { id: "gut", label: "장 건강", icon: "🌱" },
  { id: "sleep", label: "수면·스트레스", icon: "🌙" },
  { id: "blood", label: "혈행·혈관", icon: "❤️" },
  { id: "skin", label: "피부", icon: "✨" },
  { id: "liver", label: "간 건강", icon: "🍃" },
] as const;

export type ConcernId = (typeof CONCERNS)[number]["id"];

const CONCERN_IDS = CONCERNS.map((c) => c.id) as [ConcernId, ...ConcernId[]];

export const AGE_GROUPS = ["10대", "20대", "30대", "40대", "50대", "60대 이상"] as const;
export const SEXES = ["여성", "남성"] as const;

export const MAX_CONCERNS = 3;

// 추천 요청 입력. 라우트 핸들러에서 요청 본문을 검증할 때 쓴다.
export const RecommendInputSchema = z.object({
  ageGroup: z.enum(AGE_GROUPS),
  sex: z.enum(SEXES),
  concerns: z.array(z.enum(CONCERN_IDS)).min(1).max(MAX_CONCERNS),
  pregnant: z.boolean(),
  medications: z.string().trim().max(300),
});

export type RecommendInput = z.infer<typeof RecommendInputSchema>;

// Claude 구조화 출력(structured outputs)과 화면 표시에 함께 쓰는 스키마.
// .describe() 문구는 모델이 각 필드를 어떻게 채울지 알려주는 지시문 역할을 한다.
export const SupplementInfoSchema = z.object({
  name: z.string().describe("영양제(성분) 이름 (예: 비타민D, 오메가3). 특정 상품명은 쓰지 않음"),
  category: z.string().describe("분류 (예: 비타민, 미네랄, 지방산, 유산균, 식물성 원료)"),
  effects: z.array(z.string()).describe("식약처 인정 기능성 수준의 주요 기능, 쉬운 말로 짧게"),
  dailyIntake: z.string().describe("성인 기준 일반적인 하루 섭취량 (예: 1일 1,000~2,000IU)"),
  howToTake: z.string().describe("언제, 어떻게 먹으면 좋은지 (식후, 아침 등)"),
  cautions: z.array(z.string()).describe("섭취 시 주의사항 (과다 섭취, 약물 상호작용, 질환 등)"),
});

export const RecommendationSchema = SupplementInfoSchema.extend({
  reason: z.string().describe("이 사람에게 추천하는 이유. 사용자가 고른 고민과 연결해 한두 문장으로"),
  priority: z
    .enum(["high", "medium"])
    .describe("high는 우선 고려할 영양제, medium은 필요하면 추가로 고려할 영양제"),
});

export const RecommendationResultSchema = z.object({
  summary: z.string().describe("추천 결과를 한두 문장으로 요약"),
  recommendations: z.array(RecommendationSchema).describe("추천 영양제 3~5개, 우선순위 높은 순"),
  generalCautions: z
    .array(z.string())
    .describe("복용 중인 약과의 상호작용, 임신, 추천한 영양제끼리 함께 먹을 때의 주의사항"),
});

export type SupplementInfo = z.infer<typeof SupplementInfoSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
export type RecommendationResult = z.infer<typeof RecommendationResultSchema>;

// source: "ai"는 Claude 맞춤 추천, "basic"은 API 키 없이 내장 DB로 고른 기본 추천.
export type RecommendResponse =
  | { ok: true; source: "ai" | "basic"; result: RecommendationResult }
  | { ok: false; error: string };
