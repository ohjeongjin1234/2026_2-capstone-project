import { RecommendError, isClaudeConfigured, recommendSupplements } from "@/lib/recommend";
import { RecommendInputSchema, type RecommendResponse } from "@/lib/schema";
import { recommendFromDb } from "@/lib/supplement-db";

function fail(error: string, status: number) {
  return Response.json({ ok: false, error } satisfies RecommendResponse, { status });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = RecommendInputSchema.safeParse(body);

  if (!parsed.success) {
    return fail("입력한 내용을 다시 확인해 주세요.", 400);
  }
  const input = parsed.data;

  if (!isClaudeConfigured()) {
    return Response.json({
      ok: true,
      source: "basic",
      result: recommendFromDb(input),
    } satisfies RecommendResponse);
  }

  try {
    const result = await recommendSupplements(input);
    return Response.json({ ok: true, source: "ai", result } satisfies RecommendResponse);
  } catch (error) {
    if (error instanceof RecommendError) {
      return fail(error.message, error.status);
    }
    console.error("supplement recommendation failed", error);
    return fail("알 수 없는 오류가 발생했습니다.", 500);
  }
}
