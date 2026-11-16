import { ImageResponse } from "next/og";

// 카카오톡·SNS에 링크를 공유할 때 보이는 미리보기 이미지. 빌드할 때 한 번 만들어진다.
export const alt = "nutrivida 뉴트리비다 · 나에게 맞는 영양제를 쉽고 크게";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 사이트 본문과 같은 Pretendard(OFL). 한글이 들어가므로 글꼴을 직접 넣어야 한다.
const PRETENDARD = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/packages/pretendard/dist/public/static";
const loadFont = (weight: string) => fetch(`${PRETENDARD}/Pretendard-${weight}.otf`).then((res) => res.arrayBuffer());

export default async function Image() {
  const [bold, medium] = await Promise.all([loadFont("Bold"), loadFont("Medium")]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 88px",
          background: "#ffffff",
          borderBottom: "24px solid #0e7a4c",
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* components/Logo.tsx의 LogoMark와 같은 마크 */}
          <svg width="96" height="96" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="10" fill="#0e7a4c" />
            <path d="M8 23C8 14 14 8 24 8c0 10-6 16-15 16Z" fill="#fff" />
            <path d="M9.5 22.5 19 13" stroke="#0e7a4c" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="23.5" cy="23.5" r="3.5" fill="#f97316" />
          </svg>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, letterSpacing: "-0.02em" }}>
            <span style={{ color: "#16a34a" }}>nutri</span>
            <span style={{ color: "#f97316" }}>vida</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, color: "#13231a", letterSpacing: "-0.03em", lineHeight: 1.2 }}>
            나에게 맞는 영양제를 쉽고 크게
          </div>
          <div style={{ fontSize: 36, fontWeight: 500, color: "#46534c" }}>
            맞춤 추천 · 영양제 백과 · 함께 먹으면 안 되는 조합
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Pretendard", data: bold, weight: 700, style: "normal" },
        { name: "Pretendard", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
