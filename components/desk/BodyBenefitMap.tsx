import Link from "next/link";
import type { SupplementRecord } from "@/lib/supplement-db";
import { AREA_LABEL, BLURB, BODY_BENEFITS, type BodyArea } from "./body-benefits";

// 부위 번호 배지를 놓을 자리 (viewBox 0 0 200 400 기준)
const BADGE: Record<BodyArea, [number, number]> = {
  brain: [134, 22],
  eyes: [64, 46],
  mouth: [60, 80],
  skin: [138, 64],
  blood: [140, 116],
  liver: [50, 160],
  gut: [140, 200],
  womb: [62, 236],
  bones: [150, 312],
  muscle: [176, 140],
  immunity: [182, 30],
  energy: [18, 30],
};

// 이름 끝 글자에 받침이 있으면 "이", 없으면 "가"를 붙인다. (마그네슘이, 비타민D가, 오메가3이)
function withSubject(name: string) {
  const last = name.at(-1) ?? "";
  const code = last.charCodeAt(0) - 0xac00;
  let batchim: boolean;
  if (code >= 0 && code < 11172) batchim = code % 28 !== 0;
  else if (/[0-9]/.test(last)) batchim = "013678".includes(last); // 영·일·삼·육·칠·팔
  else batchim = /[LMNR]/i.test(last); // 엘·엠·엔·알
  return `${name}${batchim ? "이" : "가"}`;
}

// "제품에 표시된 1일 섭취량 (보통 1일 1정)" → "보통 1일 1정", "1일 10~15mg (임신 중에는…)" → "1일 10~15mg"
function shortIntake(intake: string) {
  const [main, extra] = intake.split(" (");
  return main.startsWith("제품") && extra ? extra.replace(/\)$/, "") : main;
}

function organClass(active: boolean) {
  return active
    ? "fill-brand-bright/80 stroke-brand motion-safe:animate-[body-glow_1.8s_ease-in-out_infinite]"
    : "fill-white/60 stroke-[#c3cdc6]";
}

function BodyFigure({ areas }: { areas: BodyArea[] }) {
  const on = new Set(areas);
  return (
    <svg viewBox="0 0 200 400" aria-hidden className="w-full overflow-visible">
      <defs>
        <radialGradient id="energy-glow">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 활력: 몸 전체에 은은한 빛 */}
      {on.has("energy") && (
        <ellipse
          cx="100"
          cy="190"
          rx="110"
          ry="200"
          fill="url(#energy-glow)"
          className="motion-safe:animate-[body-glow_2.4s_ease-in-out_infinite]"
        />
      )}

      {/* 면역: 몸을 감싸는 보호막 */}
      {on.has("immunity") && (
        <ellipse
          cx="100"
          cy="200"
          rx="94"
          ry="196"
          fill="none"
          strokeWidth="3"
          strokeDasharray="10 8"
          className="stroke-brand-bright motion-safe:animate-[body-glow_2s_ease-in-out_infinite]"
        />
      )}

      {/* 몸 실루엣 */}
      <g className="fill-[#dde5df] stroke-[#dde5df]" strokeLinecap="round">
        <circle cx="100" cy="45" r="28" stroke="none" />
        <rect x="90" y="68" width="20" height="18" rx="6" stroke="none" />
        <path d="M60 92 Q100 80 140 92 L146 172 Q142 236 134 252 L66 252 Q58 236 54 172 Z" stroke="none" />
        <line x1="62" y1="100" x2="38" y2="236" strokeWidth="22" />
        <line x1="138" y1="100" x2="162" y2="236" strokeWidth="22" />
        <line x1="82" y1="248" x2="78" y2="384" strokeWidth="28" />
        <line x1="118" y1="248" x2="122" y2="384" strokeWidth="28" />
      </g>

      {/* 부위 */}
      <g strokeWidth="2">
        <ellipse cx="100" cy="32" rx="17" ry="11" className={organClass(on.has("brain"))} />
        <ellipse cx="90" cy="48" rx="5" ry="3.5" className={organClass(on.has("eyes"))} />
        <ellipse cx="110" cy="48" rx="5" ry="3.5" className={organClass(on.has("eyes"))} />
        <ellipse cx="100" cy="63" rx="7" ry="3" className={organClass(on.has("mouth"))} />
        <circle cx="85" cy="60" r="5" className={organClass(on.has("skin"))} />
        <circle cx="115" cy="60" r="5" className={organClass(on.has("skin"))} />
        <path
          d="M110 134 C96 124 96 110 104 108 C108 107 110 110 110 112 C110 110 112 107 116 108 C124 110 124 124 110 134 Z"
          className={organClass(on.has("blood"))}
        />
        <ellipse cx="86" cy="160" rx="19" ry="10" transform="rotate(-12 86 160)" className={organClass(on.has("liver"))} />
        <rect x="80" y="182" width="40" height="34" rx="14" className={organClass(on.has("gut"))} />
        <ellipse cx="100" cy="236" rx="11" ry="7" className={organClass(on.has("womb"))} />
        <ellipse cx="148" cy="150" rx="8" ry="20" transform="rotate(-10 148 150)" className={organClass(on.has("muscle"))} />
        <circle cx="80" cy="312" r="9" className={organClass(on.has("bones"))} />
        <circle cx="120" cy="312" r="9" className={organClass(on.has("bones"))} />
      </g>

      {/* 번호 배지 */}
      {areas.map((area, i) => {
        const [x, y] = BADGE[area];
        return (
          <g key={area} className="motion-safe:animate-[fade-in_0.4s_ease_both]" style={{ animationDelay: `${300 + i * 150}ms` }}>
            <circle cx={x} cy={y} r="13" className="fill-brand stroke-white" strokeWidth="3" />
            <text x={x} y={y + 5} textAnchor="middle" className="fill-white text-[15px] font-bold">
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// 영양제를 먹은 뒤 3D 화면 위에 띄우는 결과 카드. 몸 그림 + 부위별 한 줄 설명만 짧게 보여준다.
export default function BodyBenefitMap({ supplement, name }: { supplement: SupplementRecord; name: string }) {
  const benefits = BODY_BENEFITS[supplement.id] ?? [];

  return (
    <section
      aria-labelledby="body-map-title"
      className="flex flex-col gap-4 rounded-[2rem] bg-white/95 p-5 shadow-card backdrop-blur sm:p-6"
    >
      <header>
        <p className="text-sm font-semibold text-brand">꿀꺽! 먹었어요</p>
        <h2 id="body-map-title" className="mt-0.5 text-[1.35rem] font-bold tracking-tight text-foreground">
          {withSubject(name)} 돕는 곳
        </h2>
        {BLURB[supplement.id] && (
          <p className="mt-2 text-[0.98rem] leading-7 text-ink-soft">{BLURB[supplement.id]}</p>
        )}
      </header>

      <div className="grid grid-cols-[110px_1fr] items-center gap-4 sm:grid-cols-[130px_1fr]">
        <BodyFigure areas={benefits.map((b) => b.area)} />
        <ol className="flex flex-col gap-3">
          {benefits.map(({ area, text }, i) => (
            <li
              key={area}
              className="flex gap-2.5 motion-safe:animate-[banner-in_0.4s_ease_both]"
              style={{ animationDelay: `${300 + i * 150}ms` }}
            >
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                {i + 1}
              </span>
              <p className="text-base leading-7">
                <strong className="font-bold text-foreground">{AREA_LABEL[area]}</strong>
                <br />
                <span className="text-ink-soft">{text}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-4">
        <p className="text-[0.95rem] text-ink-soft">
          섭취량 <strong className="font-semibold text-foreground">{shortIntake(supplement.dailyIntake)}</strong>
        </p>
        <Link
          href={`/supplements/${supplement.id}`}
          className="text-base font-semibold text-brand underline-offset-4 hover:underline"
        >
          자세히 보기 →
        </Link>
      </div>
      <p className="-mt-2 text-sm leading-6 text-ink-soft">
        식약처가 인정한 기능성을 그림으로 나타낸 것이며, 질병의 치료·예방 효과를 뜻하지 않아요.
      </p>
    </section>
  );
}
