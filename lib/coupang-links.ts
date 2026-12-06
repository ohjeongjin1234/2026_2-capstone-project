// 쿠팡 링크. 기본은 "<영양제 이름> 영양제" 쿠팡 검색 결과로 보낸다.
// 특정 상품 페이지(https://www.coupang.com/vp/products/...)나 파트너스 링크(https://link.coupang.com/a/...)로
// 보내고 싶은 영양제만 아래에 적는다. 적힌 링크가 검색 링크보다 먼저 쓰인다.
export const COUPANG_LINKS: Record<string, string> = {
  // 예: "vitamin-d": "https://www.coupang.com/vp/products/1234567",
};

export function getCoupangLink(id: string, name: string) {
  return COUPANG_LINKS[id] || `https://www.coupang.com/np/search?q=${encodeURIComponent(`${name} 영양제`)}`;
}

// 파트너스 링크는 수수료를 받으므로 고지 문구가 필요하다.
export function isCoupangPartnerLink(url: string) {
  return url.startsWith("https://link.coupang.com/");
}

// 공정위 '추천·보증 등에 관한 표시·광고 심사지침'에 따라 파트너스 링크 근처에 꼭 보여야 하는 문구.
export const COUPANG_DISCLOSURE = "쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
