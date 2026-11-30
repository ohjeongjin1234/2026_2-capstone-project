// 네이버 쇼핑 검색 API로 영양제 성분별 판매 상품을 가져온다.
// NAVER_CLIENT_ID / NAVER_CLIENT_SECRET이 없으면 아무것도 보여주지 않는다 (상품 칸이 숨겨진다).
import { z } from "zod";

export function isShopConfigured() {
  return Boolean(process.env.NAVER_CLIENT_ID && process.env.NAVER_CLIENT_SECRET);
}

// 응답 모양이 예상과 다르면 조용히 빈 목록을 돌려주도록, 쓰는 필드만 검사한다.
const NaverShopSchema = z.object({
  items: z.array(
    z.object({
      title: z.string(),
      link: z.string().url(),
      image: z.string().url(),
      lprice: z.string(),
      mallName: z.string(),
      category2: z.string().optional(),
    }),
  ),
});

export type ShopItem = { title: string; link: string; image: string; price: number; mall: string };

// 검색어 뒤에 붙여 식품·건강식품 위주로 나오게 한다.
const QUERY_SUFFIX = " 영양제";

function stripTags(text: string) {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export async function searchProducts(name: string, count = 4): Promise<ShopItem[]> {
  if (!isShopConfigured()) return [];
  const url = new URL("https://openapi.naver.com/v1/search/shop.json");
  url.searchParams.set("query", `${name}${QUERY_SUFFIX}`);
  url.searchParams.set("display", "20");
  url.searchParams.set("sort", "sim");
  // 중고·렌탈·해외직구 상품은 뺀다.
  url.searchParams.set("exclude", "used:rental:cbshop");

  try {
    const response = await fetch(url, {
      headers: {
        "X-Naver-Client-Id": process.env.NAVER_CLIENT_ID!,
        "X-Naver-Client-Secret": process.env.NAVER_CLIENT_SECRET!,
      },
      // 같은 성분 검색은 하루 동안 다시 부르지 않는다 (API 호출 수 절약).
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!response.ok) {
      console.error("naver shop search failed", response.status);
      return [];
    }
    const parsed = NaverShopSchema.safeParse(await response.json());
    if (!parsed.success) {
      console.error("naver shop response changed", parsed.error.issues.slice(0, 3));
      return [];
    }
    // 건강식품 분류가 있으면 그것만, 없으면 검색 결과 그대로 쓴다.
    const health = parsed.data.items.filter((item) => item.category2 === "건강식품");
    return (health.length > 0 ? health : parsed.data.items).slice(0, count).map((item) => ({
      title: stripTags(item.title),
      link: item.link,
      image: item.image,
      price: Number(item.lprice) || 0,
      mall: item.mallName,
    }));
  } catch (error) {
    console.error("naver shop search error", error);
    return [];
  }
}
