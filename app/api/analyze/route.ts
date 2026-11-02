import {
  AnalyzeError,
  analyzePrescription,
  isClaudeConfigured,
  isSupportedImageType,
} from "@/lib/analyze";
import { DEMO_ANALYSIS } from "@/lib/drug-db";
import type { AnalyzeResponse } from "@/lib/schema";

// Claude는 base64 기준 5MB까지 받으므로 원본은 약 3.7MB로 제한한다.
// 브라우저에서 미리 축소해서 보내기 때문에 보통 1MB 미만이다.
const MAX_IMAGE_BYTES = 3.7 * 1024 * 1024;

function fail(error: string, status: number) {
  return Response.json({ ok: false, error } satisfies AnalyzeResponse, { status });
}

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const image = formData?.get("image");

  if (!(image instanceof File)) {
    return fail("사진 파일이 필요합니다.", 400);
  }
  if (!isSupportedImageType(image.type)) {
    return fail("JPG, PNG, WEBP, GIF 사진만 올릴 수 있습니다.", 415);
  }
  if (image.size > MAX_IMAGE_BYTES) {
    return fail("사진 용량이 너무 큽니다.", 413);
  }

  if (!isClaudeConfigured()) {
    return Response.json({ ok: true, demo: true, result: DEMO_ANALYSIS } satisfies AnalyzeResponse);
  }

  // 사진은 분석에만 쓰고 서버에 저장하지 않는다.
  const base64 = Buffer.from(await image.arrayBuffer()).toString("base64");

  try {
    const result = await analyzePrescription(base64, image.type);
    return Response.json({ ok: true, demo: false, result } satisfies AnalyzeResponse);
  } catch (error) {
    if (error instanceof AnalyzeError) {
      return fail(error.message, error.status);
    }
    console.error("prescription analysis failed", error);
    return fail("알 수 없는 오류가 발생했습니다.", 500);
  }
}
