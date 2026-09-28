import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { PrescriptionAnalysisSchema, type PrescriptionAnalysis } from "./schema";

export const SUPPORTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;
export type SupportedImageType = (typeof SUPPORTED_IMAGE_TYPES)[number];

export function isSupportedImageType(type: string): type is SupportedImageType {
  return (SUPPORTED_IMAGE_TYPES as readonly string[]).includes(type);
}

// API 키가 없으면 라우트 핸들러가 데모 데이터를 돌려준다.
export function isClaudeConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

export class AnalyzeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const SYSTEM_PROMPT = `당신은 일반인이 자신이 처방받은 약을 이해하도록 돕는 의약품 정보 도우미입니다.
사용자가 올린 조제약 봉투(약봉투) 또는 처방전 사진에서 약 이름과 봉투에 적힌 복용법을 읽고, 각 약에 대한 일반적인 의약품 정보를 한국어로 쉽게 정리합니다.

- prescribedDosage와 prescriptionSummary에는 사진에 적힌 내용만 그대로 옮기고, 보이지 않는 내용을 추측해서 채우지 마세요.
- 효능, 부작용, 복용 방법, 주의사항은 국내 허가 정보 수준의 일반적인 내용을 일반인이 이해할 수 있는 말로 짧게 쓰세요.
- 약 이름이 흐리거나 잘려서 확실하지 않으면 confidence를 low로 표시하세요.
- 환자 이름, 주민등록번호, 병원·약국 이름, 연락처 같은 개인정보는 어떤 필드에도 적지 마세요.
- 사진이 약봉투나 처방전이 아니면 isPrescription을 false로 하고 drugs는 빈 배열로 두세요.
- 처방된 용량을 바꾸라는 조언은 하지 말고, 필요하면 약사나 의사와 상담하라고 안내하세요.`;

let client: Anthropic | undefined;

export async function analyzePrescription(
  base64Image: string,
  mediaType: SupportedImageType,
): Promise<PrescriptionAnalysis> {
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
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: base64Image },
            },
            { type: "text", text: "이 약봉투에 있는 약들을 정리해 주세요." },
          ],
        },
      ],
      output_config: { format: betaZodOutputFormat(PrescriptionAnalysisSchema) },
    });

    if (response.stop_reason === "refusal") {
      throw new AnalyzeError("이 사진은 분석할 수 없습니다. 다른 사진으로 시도해 주세요.", 422);
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      throw new AnalyzeError("분석 결과를 정리하지 못했습니다. 다시 시도해 주세요.", 502);
    }
    return response.parsed_output;
  } catch (error) {
    if (error instanceof AnalyzeError) throw error;
    if (error instanceof Anthropic.AuthenticationError) {
      throw new AnalyzeError("서버의 API 키 설정을 확인해 주세요.", 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new AnalyzeError("요청이 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    }
    if (error instanceof Anthropic.BadRequestError) {
      throw new AnalyzeError("이미지를 처리할 수 없습니다. 다른 사진으로 시도해 주세요.", 400);
    }
    if (error instanceof Anthropic.APIError) {
      throw new AnalyzeError("분석 서버에 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.", 502);
    }
    throw error;
  }
}
