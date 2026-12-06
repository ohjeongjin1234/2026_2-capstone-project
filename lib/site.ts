export const SITE_NAME = "nutrivida 뉴트리비다";

export const SITE_DESCRIPTION =
  "나이와 건강 고민에 맞는 영양제 추천부터 영양제 정보, 함께 먹으면 안 되는 조합까지 쉽고 크게 안내합니다.";

export type Service = {
  icon: string;
  title: string;
  description: string;
  // 아직 만들지 않은 기능은 href 없이 "준비 중"으로 보여준다.
  href?: string;
};

export const SERVICES: Service[] = [
  {
    icon: "🎯",
    title: "맞춤 영양제 추천",
    description: "몇 가지 질문에 답하면 골라드려요",
    href: "/recommend",
  },
  {
    icon: "🗓️",
    title: "영양제 플래너",
    description: "먹는 영양제를 언제 먹을지 하루 계획을 짜 드려요",
    href: "/planner",
  },
  {
    icon: "📖",
    title: "영양제 상식",
    description: "라벨 읽는 법부터 먹는 때까지 정리했어요",
    href: "/guide",
  },
  {
    icon: "💊",
    title: "영양제 백과",
    description: "영양제별 효능, 섭취량, 주의사항을 정리했어요",
    href: "/supplements",
  },
  {
    icon: "🧴",
    title: "어디에 좋을까?",
    description: "3D로 영양제를 먹어 보면 몸의 어디에 좋은지 보여드려요",
    href: "/desk",
  },
];
// 검색은 모든 페이지 상단에 검색창이 있어 메뉴에서 뺐다.

// 푸터에 두는 사이트 정보 링크
export const INFO_LINKS = [
  { title: "소개", href: "/about" },
  { title: "문의하기", href: "/contact" },
  { title: "개인정보처리방침", href: "/privacy" },
  { title: "FAMILY SITE", href: "/family" },
] as const;

// 친구 사이트. /family 페이지 카드와 푸터의 접이식 목록에 함께 쓴다.
export const FAMILY_SITES = [
  { name: "detourai.co.kr", href: "https://detourai.co.kr" },
  { name: "itcert-study.kr", href: "https://itcert-study.kr" },
  { name: "refrirecipe.kr", href: "https://refrirecipe.kr" },
  { name: "mustock.kr", href: "https://mustock.kr" },
  { name: "meowbow.co.kr", href: "https://meowbow.co.kr" },
  { name: "zombisurvival.com", href: "https://zombisurvival.com" },
  { name: "pianote.kr", href: "https://pianote.kr" },
  { name: "internetmuseum.kr", href: "https://internetmuseum.kr" },
  { name: "msgcase.kr", href: "https://msgcase.kr" },
  { name: "giftfinder.kr", href: "https://giftfinder.kr" },
  { name: "capsulepop.co.kr", href: "https://capsulepop.co.kr" },
  { name: "whereto.co.kr", href: "https://whereto.co.kr" },
  { name: "salarytinythief.com", href: "https://www.salarytinythief.com" },
  { name: "seeunext.co.kr", href: "https://www.seeunext.co.kr" },
  { name: "bcourse.co.kr", href: "https://bcourse.co.kr" },
  { name: "goblin-suriver.kr", href: "https://www.goblin-suriver.kr" },
  { name: "tripdart.kr", href: "https://tripdart.kr" },
  { name: "lasttrain.kr", href: "https://lasttrain.kr" },
  { name: "1q2w3e4r5t.com", href: "https://1q2w3e4r5t.com" },
  { name: "carryaout.co.kr", href: "https://www.carryaout.co.kr" },
  { name: "oneclickai.co.kr", href: "https://oneclickai.co.kr" },
] as const;

export const NAV_LINKS = SERVICES.filter((service): service is Service & { href: string } =>
  Boolean(service.href),
);
