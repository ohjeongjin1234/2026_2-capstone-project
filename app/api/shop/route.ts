import { searchProducts } from "@/lib/shop";
import { getSupplement } from "@/lib/supplement-db";

// 추천 결과 화면(브라우저)에서 영양제별 판매 상품을 불러올 때 쓴다.
// 아무 검색어나 받지 않고, 영양제 백과에 있는 id만 받아 그 이름으로 검색한다.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const supplement = await getSupplement(id);
  if (!supplement) return Response.json({ items: [] }, { status: 404 });
  const items = await searchProducts(supplement.name.split(" (")[0]);
  return Response.json({ items }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
