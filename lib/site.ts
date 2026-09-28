export const SITE_NAME = "우리동네 약 길잡이";

export type Service = {
  icon: string;
  title: string;
  description: string;
  // 아직 만들지 않은 기능은 href 없이 "준비 중"으로 보여준다.
  href?: string;
};

export const SERVICES: Service[] = [
  {
    icon: "📷",
    title: "약봉투 사진으로 알아보기",
    description: "사진을 찍으면 무슨 약인지 알려드려요",
    href: "#scan",
  },
  {
    icon: "🔍",
    title: "약 이름으로 찾기",
    description: "약 이름이나 증상으로 찾아보세요",
    href: "/search",
  },
  {
    icon: "🏥",
    title: "주변 약국 찾기",
    description: "가까운 약국과 문 연 시간을 알려드려요",
  },
  {
    icon: "🏪",
    title: "약국·편의점 상비약",
    description: "처방 없이 살 수 있는 약을 알려드려요",
  },
];
