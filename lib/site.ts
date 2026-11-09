export const SITE_NAME = "NutriVida 뉴트리비다";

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
    description: "몇 가지 질문에 답하면 AI가 골라드려요",
    href: "/recommend",
  },
  {
    icon: "🧴",
    title: "영양제 책상",
    description: "병을 열어 안에 든 알약을 살펴보세요",
    href: "/desk",
  },
  {
    icon: "🔍",
    title: "영양제 찾기",
    description: "영양제 이름이나 고민으로 찾아보세요",
    href: "/search",
  },
  {
    icon: "⚠️",
    title: "같이 먹으면 안 되는 조합",
    description: "영양제와 약의 궁합을 알려드려요",
  },
];

export const NAV_LINKS = SERVICES.filter((service): service is Service & { href: string } =>
  Boolean(service.href),
);
