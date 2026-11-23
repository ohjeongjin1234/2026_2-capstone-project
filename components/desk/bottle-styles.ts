// 영양제 책상에 놓이는 병과 알약의 모양. 영양제 DB의 id로 찾는다.
// 화면 표현용 정보라서 영양제 정보(lib/supplement-db.ts)와 분리해 둔다.
export type PillShape = "capsule" | "softgel" | "tablet" | "round";

export type BottleStyle = {
  body: string;
  lid: string;
  // 병 라벨에 크게 적는 짧은 이름
  short: string;
  pill: PillShape;
  pillColors: [string, string];
  // 병 크기 배율. 책상 위 병들이 조금씩 달라 보이게 한다.
  size: number;
  // gloss: 매끈하게 빛나는 PET 병(갈색·남색 등). 없으면 반무광 흰 HDPE 병.
  finish?: "gloss";
};

export const PILL_LABEL: Record<PillShape, string> = {
  capsule: "캡슐",
  softgel: "연질캡슐",
  tablet: "정제",
  round: "원형 정제",
};

const BOTTLE_STYLES: Record<string, BottleStyle> = {
  // 실제 영양제 병처럼 흰 HDPE 병이 대부분이고, 빛에 약한 성분은 갈색·진한 색 PET 병에 담는다.
  multivitamin: { body: "#f4f1ea", lid: "#d9622b", short: "멀티", pill: "tablet", pillColors: ["#d99a62", "#b8703e"], size: 1.1 },
  "vitamin-b": { body: "#6b3510", lid: "#23262b", short: "B", pill: "tablet", pillColors: ["#e9c46a", "#c99a3a"], size: 0.95, finish: "gloss" },
  "vitamin-d": { body: "#f6f3ec", lid: "#e2aa2b", short: "D", pill: "softgel", pillColors: ["#f2b63c", "#d9861c"], size: 0.85 },
  calcium: { body: "#f5f5f2", lid: "#3f74b5", short: "Ca", pill: "tablet", pillColors: ["#f3f1ea", "#d9d6cc"], size: 1.05 },
  omega3: { body: "#1d2f55", lid: "#16181d", short: "Ω3", pill: "softgel", pillColors: ["#e8a93a", "#b8741c"], size: 1.1, finish: "gloss" },
  lutein: { body: "#5a2a12", lid: "#2a1a10", short: "루테인", pill: "softgel", pillColors: ["#e2722a", "#b04a14"], size: 0.9, finish: "gloss" },
  probiotics: { body: "#f2f4ee", lid: "#2f8a4e", short: "유산균", pill: "capsule", pillColors: ["#a8d8b0", "#f5f3ee"], size: 0.95 },
  magnesium: { body: "#f3f2f5", lid: "#5b449a", short: "Mg", pill: "tablet", pillColors: ["#e8e4ee", "#c9c0da"], size: 1 },
  "vitamin-c": { body: "#f6f1e8", lid: "#e2702a", short: "C", pill: "round", pillColors: ["#f0a25a", "#d9772c"], size: 1 },
  zinc: { body: "#e6e8ea", lid: "#4a525c", short: "Zn", pill: "tablet", pillColors: ["#e4e6e8", "#b8bec4"], size: 0.85 },
  collagen: { body: "#f6f0f1", lid: "#b8476e", short: "콜라겐", pill: "capsule", pillColors: ["#efc1cf", "#f7f4f0"], size: 1.05 },
  "milk-thistle": { body: "#24402c", lid: "#a8842e", short: "밀크씨슬", pill: "capsule", pillColors: ["#b9c96a", "#efe3a8"], size: 0.95, finish: "gloss" },
  iron: { body: "#4a1717", lid: "#1c1917", short: "Fe", pill: "round", pillColors: ["#b8352c", "#7f1d1d"], size: 0.9, finish: "gloss" },
  folate: { body: "#f1f5f7", lid: "#2a76ad", short: "엽산", pill: "tablet", pillColors: ["#f0d58a", "#d9a84a"], size: 0.9 },
  coq10: { body: "#5c2c0e", lid: "#c2410c", short: "Q10", pill: "softgel", pillColors: ["#e8601c", "#a8360c"], size: 0.9, finish: "gloss" },
  biotin: { body: "#f7f3f4", lid: "#c0567a", short: "비오틴", pill: "tablet", pillColors: ["#f7f4f0", "#e2d8d2"], size: 0.85 },
  glucosamine: { body: "#f2f4f6", lid: "#1f7a8c", short: "글루코", pill: "tablet", pillColors: ["#f5f2ea", "#d6d0c2"], size: 1.1 },
  // 홍삼·프로폴리스는 진액·액상이 더 흔하지만, 책상에서는 알약을 털어 먹으므로 캡슐 제품으로 그린다.
  "red-ginseng": { body: "#5a1414", lid: "#b8902e", short: "홍삼", pill: "capsule", pillColors: ["#7a2e1a", "#c9a227"], size: 1, finish: "gloss" },
  propolis: { body: "#6b4410", lid: "#1c1917", short: "프로폴리스", pill: "softgel", pillColors: ["#8a5a1c", "#5c3a10"], size: 0.85, finish: "gloss" },
};

const DEFAULT_STYLE: BottleStyle = {
  body: "#f2f2ef",
  lid: "#0e7a4c",
  short: "?",
  pill: "tablet",
  pillColors: ["#ffffff", "#cbd5e1"],
  size: 1,
};

// 병 모양이 정해진 영양제만 책상에 올린다.
export function hasBottleStyle(id: string) {
  return id in BOTTLE_STYLES;
}

export function getBottleStyle(id: string): BottleStyle {
  return BOTTLE_STYLES[id] ?? DEFAULT_STYLE;
}
