import Link from "next/link";
import type { SupplementRecord } from "@/lib/supplement-db";
import { AREA_LABEL, BLURB, BODY_BENEFITS, type BodyArea } from "./body-benefits";

// 부위별 번호 배지 자리와, 배지에서 선을 그어 가리킬 지점 (viewBox 0 0 200 400 기준).
// 면역·활력처럼 몸 전체에 해당하는 부위는 가리킬 지점이 없다.
const SPOT: Record<BodyArea, { badge: [number, number]; target?: [number, number] }> = {
  brain: { badge: [24, 20], target: [90, 27] },
  eyes: { badge: [176, 38], target: [111, 45] },
  mouth: { badge: [24, 60], target: [94, 58] },
  skin: { badge: [178, 82], target: [131, 92] },
  blood: { badge: [178, 116], target: [116, 116] },
  muscle: { badge: [184, 160], target: [150, 148] },
  liver: { badge: [20, 150], target: [76, 150] },
  gut: { badge: [176, 200], target: [116, 200] },
  womb: { badge: [24, 238], target: [94, 238] },
  bones: { badge: [176, 322], target: [126, 322] },
  immunity: { badge: [24, 96] },
  energy: { badge: [176, 262] },
};

// 켜진 부위는 실제 장기와 비슷한 색으로 칠하고 은은하게 빛나게, 꺼진 부위는 옅은 윤곽만 남긴다.
const ORGAN_COLOR: Record<BodyArea, { fill: string; stroke: string }> = {
  brain: { fill: "#f7b3c2", stroke: "#c4506f" },
  eyes: { fill: "#ffffff", stroke: "#2f6fd6" },
  mouth: { fill: "#e8697a", stroke: "#b23a4c" },
  skin: { fill: "#fbd5bf", stroke: "#e07a52" },
  blood: { fill: "#e5484d", stroke: "#a51d24" },
  muscle: { fill: "#de7a62", stroke: "#a8452f" },
  liver: { fill: "#b6533a", stroke: "#7c2f1d" },
  gut: { fill: "#f4ad8a", stroke: "#c46a43" },
  womb: { fill: "#ee93bd", stroke: "#b8487c" },
  bones: { fill: "#fbf3dc", stroke: "#a88a4a" },
  immunity: { fill: "none", stroke: "#16a34a" },
  energy: { fill: "#facc15", stroke: "#facc15" },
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

const GLOW = "motion-safe:animate-[body-glow_1.8s_ease-in-out_infinite]";

// 몸 윤곽의 오른쪽 절반(머리 꼭대기 → 가랑이). 각 줄은 [제어점1, 제어점2, 끝점] 곡선이다.
// 왼쪽 절반은 이것을 좌우로 뒤집어 거꾸로 이어 붙여, 이음새 없는 하나의 매끈한 실루엣을 만든다.
type Pt = [number, number];
const RIGHT_HALF: [Pt, Pt, Pt][] = [
  [[113, 10], [122, 20], [122, 36]], // 머리
  [[122, 50], [116, 59], [109, 63]], // 턱
  [[108, 68], [109, 73], [111, 77]], // 목
  [[120, 81], [132, 83], [139, 89]], // 어깨선
  [[145, 94], [147, 103], [147, 113]], // 어깨
  [[148, 132], [151, 150], [153, 168]], // 위팔
  [[155, 188], [158, 206], [160, 224]], // 아래팔
  [[163, 232], [164, 245], [159, 251]], // 손
  [[155, 256], [149, 252], [150, 243]],
  [[150, 230], [148, 214], [146, 198]], // 아래팔 안쪽
  [[144, 176], [141, 148], [138, 124]], // 위팔 안쪽 → 겨드랑이
  [[137, 142], [135, 157], [132, 172]], // 허리
  [[130, 190], [136, 208], [137, 226]], // 골반
  [[138, 248], [135, 270], [132, 292]], // 허벅지
  [[130, 306], [129, 316], [129, 326]], // 무릎
  [[130, 344], [128, 362], [125, 376]], // 종아리
  [[125, 382], [131, 386], [131, 390]], // 발
  [[131, 395], [112, 395], [110, 390]],
  [[109, 380], [108, 364], [108, 350]], // 다리 안쪽
  [[108, 334], [107, 320], [106, 306]],
  [[105, 288], [104, 272], [101, 260]], // 가랑이
];

function bodyOutline() {
  const mirror = ([x, y]: Pt): Pt => [200 - x, y];
  const fmt = ([x, y]: Pt) => `${x} ${y}`;
  let d = "M100 10";
  for (const [c1, c2, end] of RIGHT_HALF) d += ` C${fmt(c1)} ${fmt(c2)} ${fmt(end)}`;
  // 왼쪽: 같은 곡선을 거꾸로(끝점 → 시작점) 좌우 반전해 이어 붙인다.
  const starts: Pt[] = [[100, 10], ...RIGHT_HALF.map((seg) => seg[2])];
  d += ` L${fmt(mirror(starts[starts.length - 1]))}`;
  for (let i = RIGHT_HALF.length - 1; i >= 0; i--) {
    const [c1, c2] = RIGHT_HALF[i];
    d += ` C${fmt(mirror(c2))} ${fmt(mirror(c1))} ${fmt(mirror(starts[i]))}`;
  }
  return `${d} Z`;
}

const BODY_PATH = bodyOutline();

function BodyFigure({ areas }: { areas: BodyArea[] }) {
  const on = new Set(areas);
  // 켜진 부위만 그린다. 실제 장기와 비슷한 색에 은은한 빛을 더한다.
  const organ = (area: BodyArea) => ({
    fill: ORGAN_COLOR[area].fill,
    stroke: ORGAN_COLOR[area].stroke,
    filter: "url(#organ-glow)",
    className: GLOW,
  });
  const skinOn = on.has("skin");

  return (
    <svg viewBox="0 0 200 400" aria-hidden className="w-full overflow-visible">
      <defs>
        <radialGradient id="energy-glow">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="body-fill" x1="0" x2="1">
          <stop offset="0%" stopColor={skinOn ? "#f7c9ae" : "#d9e6e3"} />
          <stop offset="50%" stopColor={skinOn ? "#fde6d8" : "#eef5f3"} />
          <stop offset="100%" stopColor={skinOn ? "#f7c9ae" : "#d9e6e3"} />
        </linearGradient>
        <filter id="organ-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blur" />
          <feFlood floodColor="#ffffff" floodOpacity="0.95" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 활력: 몸 전체에 퍼지는 노란 빛 */}
      {on.has("energy") && (
        <ellipse cx="100" cy="200" rx="100" ry="198" fill="url(#energy-glow)" className="motion-safe:animate-[body-glow_2.4s_ease-in-out_infinite]" />
      )}

      {/* 면역: 몸을 감싸는 보호막 */}
      {on.has("immunity") && (
        <ellipse
          cx="100"
          cy="204"
          rx="86"
          ry="194"
          fill="rgb(22 163 74 / 0.05)"
          stroke="#16a34a"
          strokeWidth="2.5"
          strokeDasharray="9 7"
          className="motion-safe:animate-[body-glow_2s_ease-in-out_infinite]"
        />
      )}

      {/* 몸: 이음새 없는 하나의 윤곽. 피부가 켜지면 살구색으로 물들고 윤곽이 빛난다. */}
      <path
        d={BODY_PATH}
        fill="url(#body-fill)"
        stroke={skinOn ? ORGAN_COLOR.skin.stroke : "#b9cdc8"}
        strokeWidth={skinOn ? 2.5 : 1.5}
        strokeLinejoin="round"
        className={skinOn ? GLOW : undefined}
      />

      {/* 혈액·혈관: 심장에서 온몸으로 뻗는 혈관. 켜지면 피가 흐르듯 움직인다. */}
      {on.has("blood") && (
        <g fill="none" stroke="#e5484d" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="5 4" opacity="0.85" className="motion-safe:animate-[vessel-flow_1s_linear_infinite]">
          <path d="M110 106 C106 92 102 80 100 66" />
          <path d="M106 112 C90 104 70 100 60 114 C55 140 51 170 47 200 C45 216 43 230 42 240" />
          <path d="M116 110 C130 102 140 104 141 118 C145 148 149 176 153 204 C155 220 157 232 158 240" />
          <path d="M108 128 C104 170 96 220 90 262 C88 300 86 340 84 378" />
          <path d="M112 128 C112 170 106 220 110 262 C112 300 114 340 116 378" />
        </g>
      )}

      <g strokeWidth="1.6" strokeLinejoin="round">
        {on.has("brain") && (
          <g {...organ("brain")}>
            <path d="M100 15 C87 13 80 20 80 29 C80 37 87 41 100 41 C113 41 120 37 120 29 C120 20 113 13 100 15 Z" />
            <path d="M100 16 L100 40 M87 22 C91 26 87 30 91 34 M113 22 C109 26 113 30 109 34 M93 18 C95 22 92 25 95 28 M107 18 C105 22 108 25 105 28" fill="none" />
          </g>
        )}
        {on.has("eyes") && (
          <>
            <g {...organ("eyes")}>
              <path d="M85 45 Q91 40 97 45 Q91 50 85 45 Z" />
              <path d="M103 45 Q109 40 115 45 Q109 50 103 45 Z" />
            </g>
            <circle cx="91" cy="45" r="2.3" fill="#2f6fd6" />
            <circle cx="109" cy="45" r="2.3" fill="#2f6fd6" />
          </>
        )}
        {on.has("mouth") && <path d="M92 56 Q96 53 100 55 Q104 53 108 56 Q100 62 92 56 Z" {...organ("mouth")} />}
        {on.has("muscle") && (
          <g {...organ("muscle")}>
            <path d="M141 122 C150 126 153 140 151 156 C150 166 145 170 142 166 C138 154 137 136 141 122 Z" />
            <path d="M144 132 C146 142 147 152 146 162" fill="none" />
          </g>
        )}
        {on.has("liver") && (
          <path d="M66 144 C76 136 96 136 108 142 C110 148 104 156 94 160 C84 164 72 162 66 156 C63 152 63 148 66 144 Z" {...organ("liver")} />
        )}
        {on.has("blood") && (
          <path
            d="M116 128 C104 120 100 112 103 106 C105 102 111 101 114 105 C116 100 123 100 126 104 C130 111 124 120 116 128 Z"
            {...organ("blood")}
          />
        )}
        {on.has("gut") && (
          <g {...organ("gut")}>
            <path d="M80 180 C80 174 84 172 90 172 L110 172 C116 172 120 174 120 180 L120 214 C120 220 116 222 110 222 L104 222 L104 214 L112 214 L112 180 L88 180 L88 214 L96 214 L96 222 L90 222 C84 222 80 220 80 214 Z" />
            <path d="M92 186 C97 184 103 184 108 186 C110 190 103 192 97 192 C92 193 90 197 95 198 C100 199 107 198 108 202 C108 207 101 207 96 207" fill="none" />
          </g>
        )}
        {on.has("womb") && (
          <g {...organ("womb")}>
            <path d="M92 232 C92 228 108 228 108 232 C110 240 104 246 102 248 L98 248 C96 246 90 240 92 232 Z" />
            <path d="M92 232 C88 230 84 232 82 236 M108 232 C112 230 116 232 118 236" fill="none" />
          </g>
        )}
        {on.has("bones") &&
          [82, 118].map((x) => (
            <g key={x} {...organ("bones")}>
              <path d={`M${x - 7} 307 L${x + 7} 307 L${x + 8} 316 C${x + 8} 320 ${x - 8} 320 ${x - 8} 316 Z`} />
              <path d={`M${x - 8} 324 C${x - 8} 322 ${x + 8} 322 ${x + 8} 324 L${x + 6} 336 L${x - 6} 336 Z`} />
              <ellipse cx={x} cy="320" rx="4" ry="3.5" />
            </g>
          ))}
      </g>

      {/* 번호 배지와 가리키는 선 */}
      {areas.map((area, i) => {
        const { badge, target } = SPOT[area];
        return (
          <g key={area} className="motion-safe:animate-[fade-in_0.4s_ease_both]" style={{ animationDelay: `${300 + i * 150}ms` }}>
            {target && (
              <>
                <line x1={badge[0]} y1={badge[1]} x2={target[0]} y2={target[1]} stroke="#095c39" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx={target[0]} cy={target[1]} r="2.5" fill="#095c39" />
              </>
            )}
            <circle cx={badge[0]} cy={badge[1]} r="12" className="fill-brand stroke-white" strokeWidth="3" />
            <text x={badge[0]} y={badge[1] + 5} textAnchor="middle" className="fill-white text-[14px] font-bold">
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

      <div className="flex flex-col gap-4">
        <div className="mx-auto w-[150px] sm:w-[170px]">
          <BodyFigure areas={benefits.map((b) => b.area)} />
        </div>
        <ol className="flex flex-col gap-3">
          {benefits.map(({ area, text, detail }, i) => (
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
                <span className="text-foreground">{text}</span>
                {detail && (
                  <>
                    <br />
                    <span className="text-[0.95rem] leading-6 text-ink-soft">{detail}</span>
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <dl className="flex flex-col gap-2 rounded-2xl bg-surface px-4 py-3 text-[0.95rem] leading-6">
        <div>
          <dt className="font-bold text-foreground">이렇게 드세요</dt>
          <dd className="text-ink-soft">{supplement.howToTake}</dd>
        </div>
        {supplement.cautions[0] && (
          <div>
            <dt className="font-bold text-danger">꼭 확인하세요</dt>
            <dd className="text-ink-soft">{supplement.cautions[0]}</dd>
          </div>
        )}
      </dl>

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
