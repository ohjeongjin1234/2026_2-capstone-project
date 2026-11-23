// 추천 결과를 링크로 공유한다.
// 결과를 압축해 주소의 # 뒤에 담는다. # 뒷부분은 서버로 전송되지 않으므로 서버에 아무것도 저장하지 않는다.
import { z } from "zod";
import { RecommendationResultSchema, type RecommendationResult } from "./schema";

const SharedResultSchema = z.object({
  v: z.literal(1),
  source: z.enum(["ai", "basic"]),
  profile: z.array(z.string().max(40)).max(10),
  result: RecommendationResultSchema,
});

export type SharedResult = { source: "ai" | "basic"; profile: string[]; result: RecommendationResult };

export const SHARE_HASH_PREFIX = "#r=";

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string) {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const output = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(output).arrayBuffer());
}

export async function encodeSharedResult(shared: SharedResult) {
  const json = JSON.stringify({ v: 1, ...shared });
  const compressed = await pipe(new TextEncoder().encode(json), new CompressionStream("deflate-raw"));
  return toBase64Url(compressed);
}

// 주소가 잘렸거나 누군가 고쳐 쓴 경우에도 화면이 깨지지 않도록, 실패하면 null을 돌려준다.
export async function decodeSharedResult(code: string): Promise<SharedResult | null> {
  try {
    const bytes = await pipe(fromBase64Url(code), new DecompressionStream("deflate-raw"));
    const parsed = SharedResultSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    if (!parsed.success) return null;
    const { source, profile, result } = parsed.data;
    return { source, profile, result };
  } catch {
    return null;
  }
}
