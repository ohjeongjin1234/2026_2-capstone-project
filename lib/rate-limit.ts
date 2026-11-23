// AI 추천 요청을 접속 주소(IP)별로 세어, 짧은 시간에 너무 많이 부르지 못하게 한다. (API 비용 폭탄 방지)
// 서버 메모리에만 잠깐 두고 저장하지 않는다. Vercel처럼 서버가 여러 대로 늘어나면 서버마다 따로 세므로
// 완벽한 제한은 아니고, 한 사람이 연달아 누르는 정도를 막는 1차 방어선이다.

const WINDOW_MS = 10 * 60 * 1000; // 10분
const MAX_REQUESTS = 5; // 10분에 5번까지 AI 추천
const MAX_TRACKED = 10_000; // 메모리가 끝없이 늘지 않게 기억하는 주소 수 상한

const hits = new Map<string, number[]>();

export function takeAiQuota(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > MAX_TRACKED) {
    for (const [k, times] of hits) {
      if (times.every((time) => now - time >= WINDOW_MS)) hits.delete(k);
    }
    // 그래도 많으면 가장 오래된 것부터 지운다 (Map은 넣은 순서를 기억한다).
    for (const k of hits.keys()) {
      if (hits.size <= MAX_TRACKED) break;
      hits.delete(k);
    }
  }
  return true;
}

// Vercel은 실제 접속 주소를 x-forwarded-for 맨 앞에 넣어 준다.
export function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}
