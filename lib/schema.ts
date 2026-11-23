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

// 생활 습관 설문 선택지. 문구 그대로 AI에게 전달되므로 사람이 읽기 쉬운 말로 쓴다.
export const MEAL_PATTERNS = ["규칙적으로 먹어요", "가끔 거르는 편이에요", "자주 거르거나 불규칙해요"] as const;
export const DIET_GAPS = [
  "채소·과일을 적게 먹어요",
  "생선을 거의 안 먹어요",
  "고기를 거의 안 먹어요",
  "우유·유제품을 거의 안 먹어요",
] as const;
export const SUNLIGHT_LEVELS = ["하루 30분 이상", "하루 10~30분", "거의 안 쬐어요"] as const;
export const EXERCISE_LEVELS = ["주 3회 이상", "주 1~2회", "거의 안 해요"] as const;
export const HABITS = [
  "술을 자주 마셔요",
  "담배를 피워요",
  "커피를 하루 3잔 이상 마셔요",
  "스트레스를 많이 받아요",
  "화면을 오래 봐요",
] as const;
export const MEDICATION_TYPES = [
  "혈압약",
  "당뇨약",
  "혈액을 묽게 하는 약 (와파린, 아스피린 등)",
  "갑상선약",
  "위장약 (위산 억제제)",
  "콜레스테롤약",
] as const;
export const CURRENT_SUPPLEMENTS = [
  "종합비타민",
  "비타민D",
  "오메가3",
  "유산균",
  "칼슘·마그네슘",
  "비타민C",
] as const;
export const PILL_LIMITS = ["하루 1~2알", "하루 3~4알", "상관없어요"] as const;

// 추천 요청 입력. 라우트 핸들러에서 요청 본문을 검증할 때 쓴다.
// 생활 습관 항목은 기본값이 있어서 빠져 있어도 요청이 실패하지 않는다.
export const RecommendInputSchema = z.object({
  ageGroup: z.enum(AGE_GROUPS),
  sex: z.enum(SEXES),
  pregnant: z.boolean().default(false),
  concerns: z.array(z.enum(CONCERN_IDS)).min(1).max(MAX_CONCERNS),
  meals: z.enum(MEAL_PATTERNS).optional(),
  dietGaps: z.array(z.enum(DIET_GAPS)).default([]),
  sunlight: z.enum(SUNLIGHT_LEVELS).optional(),
  exercise: z.enum(EXERCISE_LEVELS).optional(),
  habits: z.array(z.enum(HABITS)).default([]),
  medicationTypes: z.array(z.enum(MEDICATION_TYPES)).default([]),
  medications: z.string().trim().max(300).default(""),
  currentSupplements: z.array(z.enum(CURRENT_SUPPLEMENTS)).default([]),
  pillLimit: z.enum(PILL_LIMITS).optional(),
});

export type RecommendInput = z.infer<typeof RecommendInputSchema>;
// 브라우저가 보내는 요청 본문. 기본값이 있는 항목은 빠져도 된다.
export type RecommendRequest = z.input<typeof RecommendInputSchema>;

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
  id: z
    .string()
    .describe("'영양제 목록'에서 고른 영양제면 그 id (예: vitamin-d). 목록에 없는 영양제를 추천했다면 빈 문자열"),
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
  lifestyleTips: z
    .array(z.string())
    .describe("설문에 답한 생활 습관(식사, 햇빛, 운동, 음주 등)을 바탕으로 영양제 말고 생활에서 바꿔볼 점 2~4개, 쉬운 말로 짧게"),
});

export type SupplementInfo = z.infer<typeof SupplementInfoSchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
export type RecommendationResult = z.infer<typeof RecommendationResultSchema>;

// source: "ai"는 Claude 맞춤 추천, "basic"은 API 키 없이 내장 DB로 고른 기본 추천.
// notice: AI 대신 기본 추천을 보여준 이유. "rate-limited"는 짧은 시간에 요청이 많을 때, "ai-unavailable"은 AI 호출이 실패했을 때.
export type RecommendNotice = "rate-limited" | "ai-unavailable";
export type RecommendResponse =
  | { ok: true; source: "ai" | "basic"; result: RecommendationResult; notice?: RecommendNotice }
  | { ok: false; error: string };
