import { clientKey, takeAiQuota } from "@/lib/rate-limit";
import { isClaudeConfigured, recommendSupplements } from "@/lib/recommend";
import { RecommendInputSchema, type RecommendInput, type RecommendNotice, type RecommendResponse } from "@/lib/schema";
import { recommendFromDb } from "@/lib/supplement-db";

function fail(error: string, status: number) {
  return Response.json({ ok: false, error } satisfies RecommendResponse, { status });
}

// AI를 쓸 수 없을 때도 빈손으로 돌려보내지 않고 내장 정보로 고른 기본 추천을 보여준다.
function basic(input: RecommendInput, notice?: RecommendNotice) {
  return Response.json({ ok: true, source: "basic", result: recommendFromDb(input), notice } satisfies RecommendResponse);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = RecommendInputSchema.safeParse(body);

  if (!parsed.success) {
    return fail("입력한 내용을 다시 확인해 주세요.", 400);
  }
  const input = parsed.data;

  if (!isClaudeConfigured()) return basic(input);
  if (!takeAiQuota(clientKey(request))) return basic(input, "rate-limited");

  try {
    const result = await recommendSupplements(input);
    return Response.json({ ok: true, source: "ai", result } satisfies RecommendResponse);
  } catch (error) {
    console.error("supplement recommendation failed, falling back to basic", error);
    return basic(input, "ai-unavailable");
  }
}
