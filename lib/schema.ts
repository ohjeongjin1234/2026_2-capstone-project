import { z } from "zod";

// Claude 구조화 출력(structured outputs)과 화면 표시에 함께 쓰는 스키마.
// .describe() 문구는 모델이 각 필드를 어떻게 채울지 알려주는 지시문 역할을 한다.
export const DrugInfoSchema = z.object({
  name: z.string().describe("봉투에 표기된 약 이름(제품명). 용량 표기 포함"),
  ingredient: z.string().describe("주성분. 확실하지 않으면 빈 문자열"),
  category: z.string().describe("약의 분류 (예: 해열진통제, 위장약, 항생제)"),
  prescribedDosage: z
    .string()
    .describe(
      "봉투에 적힌 이 약의 용법·용량을 사진에 보이는 그대로 옮김 (예: 1회 1정 · 1일 3회 · 식후 30분). 적혀 있지 않으면 빈 문자열",
    ),
  effects: z.array(z.string()).describe("주요 효능·효과, 쉬운 말로 짧게"),
  sideEffects: z.array(z.string()).describe("흔하거나 알아두어야 할 부작용"),
  howToTake: z.string().describe("일반적인 올바른 복용 방법"),
  precautions: z.array(z.string()).describe("복용 시 주의사항 (음주, 운전, 병용 금기 등)"),
  confidence: z
    .enum(["high", "medium", "low"])
    .describe("사진에서 약 이름을 얼마나 확실하게 읽었는지"),
});

export const PrescriptionAnalysisSchema = z.object({
  isPrescription: z.boolean().describe("사진이 약봉투 또는 처방전인지 여부"),
  drugs: z.array(DrugInfoSchema),
  prescriptionSummary: z
    .string()
    .describe("봉투 전체의 복용 안내 요약 (예: 3일분 · 1일 3회 · 식후 30분). 없으면 빈 문자열"),
  generalWarnings: z
    .array(z.string())
    .describe("함께 처방된 약들 사이의 상호작용이나 공통 주의사항"),
});

export type DrugInfo = z.infer<typeof DrugInfoSchema>;
export type PrescriptionAnalysis = z.infer<typeof PrescriptionAnalysisSchema>;

export type AnalyzeResponse =
  | { ok: true; demo: boolean; result: PrescriptionAnalysis }
  | { ok: false; error: string };
