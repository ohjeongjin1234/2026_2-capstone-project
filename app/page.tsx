import Link from "next/link";
import HeroBanner from "@/components/HeroBanner";
import RecommendForm from "@/components/RecommendForm";

const TRUST_POINTS = [
  "식약처 기능성 기준",
  "먹는 약까지 고려",
  "개인정보 저장 안 함",
];

export default function Home() {
  return (
    <main className="flex flex-col">
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:pt-8">
        <HeroBanner />
      </div>

      <section aria-labelledby="home-headline" className="mx-auto w-full max-w-6xl px-4 pt-20 pb-6 sm:pt-28">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-base font-semibold text-ink-soft/80 sm:text-lg">어르신도 쉽게 쓰는 맞춤 영양제 도우미</p>
          <h1
            id="home-headline"
            className="text-3xl leading-snug font-bold tracking-tight text-foreground sm:text-[2.6rem] sm:leading-snug"
          >
            추천, 성분 정보, 복용 궁합까지
            <br />
            <strong className="font-black">NutriVida 하나로 맞춤 관리하세요</strong>
          </h1>
          <ul className="mt-2 flex flex-wrap justify-center gap-2">
            {TRUST_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand"
              >
                <span aria-hidden>✓</span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.35fr]">
          <li>
            <PreviewCard href="/#recommend" label="맞춤 추천" value="고민 3가지" sub="나이·성별에 맞춰">
              <div className="flex gap-2">
                {[
                  ["😴", "피로"],
                  ["🦴", "뼈 건강"],
                  ["👀", "눈 건강"],
                ].map(([icon, text]) => (
                  <span
                    key={text}
                    className="flex flex-1 flex-col items-center gap-1 rounded-2xl bg-surface py-3 text-sm font-bold text-ink-soft"
                  >
                    <span aria-hidden className="text-2xl">
                      {icon}
                    </span>
                    {text}
                  </span>
                ))}
              </div>
            </PreviewCard>
          </li>
          <li>
            <PreviewCard href="/desk" label="영양제 책상" value="3D" sub="병을 열어 확인">
              <div aria-hidden className="flex h-[4.6rem] items-end justify-center gap-2">
                <span className="h-12 w-8 rounded-t-lg rounded-b-md bg-brand" />
                <span className="h-16 w-9 rounded-t-lg rounded-b-md bg-accent-bright" />
                <span className="h-10 w-8 rounded-t-lg rounded-b-md bg-[#facc15]" />
              </div>
            </PreviewCard>
          </li>
          <li>
            <PreviewCard href="/search" label="영양제 찾기" value="이름·성분" sub="고민으로도 검색">
              <div className="flex h-[4.6rem] items-center">
                <span className="flex w-full items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm text-ink-soft">
                  <span aria-hidden>🔍</span>
                  비타민D
                </span>
              </div>
            </PreviewCard>
          </li>
          <li>
            <PreviewCard label="복용 궁합" value="안전 체크" sub="곧 만나요" comingSoon>
              <div className="flex flex-col gap-2 text-sm font-bold">
                <span className="flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2 text-brand">
                  칼슘 + 비타민D <span>좋아요</span>
                </span>
                <span className="flex items-center justify-between rounded-xl bg-danger-soft px-3 py-2 text-danger">
                  철분 + 칼슘 <span>시간 나눠요</span>
                </span>
              </div>
            </PreviewCard>
          </li>
        </ul>
      </section>

      <div className="mx-auto w-full max-w-3xl px-4 pt-16">
        <RecommendForm />
      </div>
    </main>
  );
}

function PreviewCard({
  href,
  label,
  value,
  sub,
  comingSoon,
  children,
}: {
  href?: string;
  label: string;
  value: string;
  sub: string;
  comingSoon?: boolean;
  children: React.ReactNode;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between text-sm font-semibold text-ink-soft">
        {label}
        {comingSoon ? (
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-bold">준비 중</span>
        ) : (
          <span aria-hidden className="text-ink-soft/50 transition group-hover:translate-x-0.5 group-hover:text-brand">
            →
          </span>
        )}
      </span>
      <span className="flex items-baseline gap-2">
        <strong className="text-xl font-black text-foreground">{value}</strong>
        <span className="text-sm text-ink-soft/80">| {sub}</span>
      </span>
      <div className="mt-auto pt-3">{children}</div>
    </>
  );

  const className =
    "group flex h-full flex-col gap-1 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-line/60 transition";

  if (!href) {
    return (
      <div aria-disabled className={`${className} opacity-80`}>
        {body}
      </div>
    );
  }

  return (
    <Link href={href} className={`${className} hover:-translate-y-1 hover:ring-brand/40`}>
      {body}
    </Link>
  );
}
