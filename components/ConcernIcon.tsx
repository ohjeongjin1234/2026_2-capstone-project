import { ORGAN_COLOR } from "./desk/body-benefits";
import { CONCERNS, type ConcernId } from "@/lib/schema";

// 건강 고민 선택지 옆에 붙는 신체 부위 아이콘. 색은 3D 책상의 몸 그림에서 같은 부위 색을 쓴다.
const PATHS: Record<ConcernId, React.ReactNode> = {
  fatigue: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />,
  immunity: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  eyes: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  bones: (
    <path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z" />
  ),
  gut: <path d="M5 4v1a2 2 0 0 0 2 2h10a2 2 0 0 1 0 4H7a2 2 0 0 0 0 4h10a2 2 0 0 1 0 4h-5v1" />,
  sleep: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />,
  blood: <path d="M12 3c3.5 4.5 6 7.7 6 10.5a6 6 0 0 1-12 0C6 10.7 8.5 7.5 12 3Z" />,
  skin: <path d="m12 4 1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8L12 4Z" />,
  liver: (
    <path d="M4 9c0-2 2-3.5 5-3.5 4 0 7-1 9.5-1.5 1.5-.3 2.5 1 2 2.5C19 11 15 17 10.5 18.5 8 19.3 6.5 18 6 16 5.5 13.5 4 12 4 9Z" />
  ),
};

// 활력(노랑)은 흰 바탕에서 잘 안 보여 한 단계 진한 색을 쓴다.
const READABLE: Partial<Record<string, string>> = { energy: "#ca8a04" };

export default function ConcernIcon({ id, className = "size-11" }: { id: ConcernId; className?: string }) {
  const area = CONCERNS.find((c) => c.id === id)!.area;
  const color = READABLE[area] ?? ORGAN_COLOR[area].stroke;
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-xl ${className}`}
      style={{ background: `${color}1a`, color }}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-[60%]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {PATHS[id]}
      </svg>
    </span>
  );
}
