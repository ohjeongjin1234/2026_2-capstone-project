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
};

export const PILL_LABEL: Record<PillShape, string> = {
  capsule: "캡슐",
  softgel: "연질캡슐",
  tablet: "정제",
  round: "원형 정제",
};

const BOTTLE_STYLES: Record<string, BottleStyle> = {
  multivitamin: { body: "#fef3c7", lid: "#f97316", short: "멀티", pill: "tablet", pillColors: ["#f4a261", "#e76f51"], size: 1.1 },
  "vitamin-b": { body: "#b45309", lid: "#1f2937", short: "B", pill: "tablet", pillColors: ["#fcd34d", "#d97706"], size: 0.95 },
  "vitamin-d": { body: "#fff7ed", lid: "#facc15", short: "D", pill: "softgel", pillColors: ["#fbbf24", "#f59e0b"], size: 0.85 },
  calcium: { body: "#ffffff", lid: "#60a5fa", short: "Ca", pill: "tablet", pillColors: ["#f8fafc", "#cbd5e1"], size: 1.05 },
  omega3: { body: "#1d4ed8", lid: "#0f172a", short: "Ω3", pill: "softgel", pillColors: ["#f59e0b", "#b45309"], size: 1.1 },
  lutein: { body: "#ea580c", lid: "#7c2d12", short: "루테인", pill: "softgel", pillColors: ["#f97316", "#c2410c"], size: 0.9 },
  probiotics: { body: "#ecfccb", lid: "#16a34a", short: "유산균", pill: "capsule", pillColors: ["#86efac", "#ffffff"], size: 0.95 },
  magnesium: { body: "#ede9fe", lid: "#7c3aed", short: "Mg", pill: "tablet", pillColors: ["#e9d5ff", "#a78bfa"], size: 1 },
  "vitamin-c": { body: "#ffedd5", lid: "#f97316", short: "C", pill: "round", pillColors: ["#fb923c", "#ea580c"], size: 1 },
  zinc: { body: "#e5e7eb", lid: "#475569", short: "Zn", pill: "tablet", pillColors: ["#e2e8f0", "#94a3b8"], size: 0.85 },
  collagen: { body: "#fce7f3", lid: "#db2777", short: "콜라겐", pill: "capsule", pillColors: ["#f9a8d4", "#ffffff"], size: 1.05 },
  "milk-thistle": { body: "#166534", lid: "#a16207", short: "밀크씨슬", pill: "capsule", pillColors: ["#a3e635", "#fef08a"], size: 0.95 },
  iron: { body: "#7f1d1d", lid: "#1c1917", short: "Fe", pill: "round", pillColors: ["#dc2626", "#991b1b"], size: 0.9 },
  folate: { body: "#e0f2fe", lid: "#0284c7", short: "엽산", pill: "tablet", pillColors: ["#fde68a", "#f59e0b"], size: 0.9 },
};

const DEFAULT_STYLE: BottleStyle = {
  body: "#f1f5f9",
  lid: "#0e7a4c",
  short: "?",
  pill: "tablet",
  pillColors: ["#ffffff", "#cbd5e1"],
  size: 1,
};

export function getBottleStyle(id: string): BottleStyle {
  return BOTTLE_STYLES[id] ?? DEFAULT_STYLE;
}
