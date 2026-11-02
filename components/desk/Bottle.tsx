import type { BottleStyle, PillShape } from "./bottle-styles";

// 영양제 병 SVG (viewBox 100x160). 뚜껑이 열리는 애니메이션을 위해
// 병 몸통(part="body")과 뚜껑(part="lid")을 따로 그릴 수 있다. 두 SVG를 같은 자리에 겹치면 한 병이 된다.
export function Bottle({
  look,
  part = "all",
  className,
}: {
  look: BottleStyle;
  part?: "all" | "body" | "lid";
  className?: string;
}) {
  const labelSize = look.short.length <= 2 ? 26 : look.short.length === 3 ? 18 : 14;

  return (
    <svg viewBox="0 0 100 160" aria-hidden className={className} overflow="visible">
      {part !== "lid" && (
        <g>
          <rect x="30" y="32" width="40" height="10" rx="2" fill={look.body} />
          <rect x="30" y="32" width="40" height="10" rx="2" fill="#000" opacity="0.15" />
          <rect x="12" y="38" width="76" height="118" rx="18" fill={look.body} stroke="#000" strokeOpacity="0.1" strokeWidth="1.5" />
          <rect x="19" y="48" width="7" height="96" rx="3.5" fill="#fff" opacity="0.3" />
          <rect x="12" y="70" width="76" height="52" fill="#fff" />
          <rect x="12" y="70" width="76" height="4" fill={look.lid} />
          <rect x="12" y="118" width="76" height="4" fill={look.lid} />
          <text
            x="50"
            y="100"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={labelSize}
            fontWeight="900"
            fill="#13231a"
          >
            {look.short}
          </text>
          <text x="50" y="113" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#46534c">
            NutriVida
          </text>
        </g>
      )}
      {part !== "body" && (
        <g>
          <rect x="24" y="8" width="52" height="28" rx="6" fill={look.lid} />
          {[32, 40, 48, 56, 64].map((x) => (
            <line key={x} x1={x} y1="13" x2={x} y2="31" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
          ))}
          <rect x="24" y="8" width="52" height="6" rx="3" fill="#fff" opacity="0.25" />
        </g>
      )}
    </svg>
  );
}

export function Pill({ shape, colors }: { shape: PillShape; colors: [string, string] }) {
  const [main, sub] = colors;
  switch (shape) {
    case "capsule":
      return (
        <svg viewBox="0 0 40 18" width="40" height="18" aria-hidden>
          <rect width="40" height="18" rx="9" fill={sub} stroke="#000" strokeOpacity="0.12" />
          <path d="M9 0H20V18H9A9 9 0 0 1 9 0Z" fill={main} />
          <rect x="5" y="4" width="10" height="3" rx="1.5" fill="#fff" opacity="0.5" />
        </svg>
      );
    case "softgel":
      return (
        <svg viewBox="0 0 34 20" width="34" height="20" aria-hidden>
          <ellipse cx="17" cy="10" rx="16" ry="9.5" fill={main} opacity="0.92" stroke={sub} strokeWidth="1" />
          <ellipse cx="12" cy="6.5" rx="6" ry="2.5" fill="#fff" opacity="0.55" />
        </svg>
      );
    case "tablet":
      return (
        <svg viewBox="0 0 36 18" width="36" height="18" aria-hidden>
          <rect x="0.5" y="0.5" width="35" height="17" rx="8.5" fill={main} stroke={sub} />
          <line x1="18" y1="3" x2="18" y2="15" stroke={sub} strokeWidth="1.2" />
        </svg>
      );
    case "round":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
          <circle cx="12" cy="12" r="11" fill={main} stroke={sub} />
          <circle cx="9" cy="8" r="3" fill="#fff" opacity="0.35" />
        </svg>
      );
  }
}
