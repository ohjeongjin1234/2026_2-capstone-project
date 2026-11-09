import Link from "next/link";
import HeroScene from "@/components/HeroScene";
import RecommendForm from "@/components/RecommendForm";

const PROMOS = [
  { eyebrow: "병을 열어 알약까지", title: "3D 영양제 책상\n구경해보세요", href: "/desk", icon: "🧴" },
  { eyebrow: "1분이면 끝나요", title: "무료 맞춤 추천\n바로 받기", href: "/#recommend", icon: "🎁" },
];

const PROMISES = [
  { icon: "🏛️", title: "식약처 기능성 기준", description: "인정된 기능성 수준의 정보만 알려드려요" },
  { icon: "💊", title: "먹는 약까지 고려", description: "함께 먹으면 안 되는 조합을 걸러드려요" },
  { icon: "🔒", title: "개인정보 저장 안 함", description: "입력한 내용은 추천에만 쓰고 바로 지워요" },
];

export default function Home() {
  return (
    <main className="flex flex-col">
      {/* 상단 홍보 타일 2개 */}
      <nav aria-label="바로가기" className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-0.5 sm:gap-3 sm:px-4 sm:pt-4">
        {PROMOS.map((promo, i) => (
          <Link
            key={promo.href}
            href={promo.href}
            className={`group relative flex min-h-[6.5rem] flex-col justify-center overflow-hidden px-4 py-4 sm:min-h-32 sm:rounded-2xl sm:px-7 ${
              i === 0 ? "bg-[#eef6e4]" : "bg-mint"
            }`}
          >
            <span className="text-[0.8rem] font-bold text-brand sm:text-base">{promo.eyebrow}</span>
            <span className="text-[0.95rem] leading-snug font-bold whitespace-pre-line text-foreground sm:text-xl">
              {promo.title}
            </span>
            <span
              aria-hidden
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/15 text-sm text-white transition group-hover:bg-brand sm:right-6 sm:size-9"
            >
              ›
            </span>
            <span aria-hidden className="absolute right-1 -bottom-2 text-4xl opacity-90 sm:right-20 sm:text-6xl">
              {promo.icon}
            </span>
          </Link>
        ))}
      </nav>

      {/* 메인: 제목 + 그림 + 버튼 */}
      <section aria-labelledby="home-headline" className="mx-auto w-full max-w-6xl sm:px-4">
        <h1
          id="home-headline"
          className="px-5 pt-10 pb-6 text-center text-[1.6rem] leading-snug font-bold tracking-tight text-foreground sm:pt-14 sm:text-[2.4rem]"
        >
          내 건강을 위한 특별한 선택
          <br />
          <span className="text-brand-bright">나만을 위한 영양제!</span>
        </h1>

        <div className="relative overflow-hidden bg-[#eceeef] sm:rounded-[2rem]">
          <HeroScene className="mx-auto block w-full max-w-4xl" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#eceeef] to-transparent" />
          <div className="relative mx-auto -mt-16 flex max-w-md flex-col gap-3 px-5 pb-8 sm:-mt-20 sm:pb-10">
            <Link
              href="/#recommend"
              className="flex h-14 items-center justify-center gap-1 rounded-full bg-gradient-to-r from-brand-bright to-brand text-lg font-bold text-white shadow-[0_8px_20px_-8px_rgb(14_122_76/0.6)] hover:brightness-110"
            >
              나에게 딱 맞는 영양제 찾기 <span aria-hidden>›</span>
            </Link>
            <Link
              href="/search"
              className="flex h-14 items-center justify-center gap-1 rounded-full border-2 border-brand-bright bg-white text-lg font-bold text-brand hover:bg-mint"
            >
              직접 검색하기 <span aria-hidden>›</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 서비스 미리보기 카드 */}
      <section aria-labelledby="services-headline" className="mx-auto w-full max-w-6xl px-5 pt-20 sm:px-4 sm:pt-28">
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-base font-medium text-ink-soft/70">어르신도 쉽게 쓰는 맞춤 영양제 도우미</p>
          <h2
            id="services-headline"
            className="text-[1.45rem] leading-snug font-medium tracking-tight sm:text-[2rem] sm:leading-snug"
          >
            추천, 성분, 복용 궁합까지
            <br />
            <strong className="font-bold">뉴트리비다 하나로 맞춤 관리하세요</strong>
          </h2>
        </div>

        <ul className="no-scrollbar -mx-5 mt-10 flex snap-x gap-3 overflow-x-auto px-5 pt-2 pb-8 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-[1.45fr_0.9fr_0.9fr_1.5fr] lg:overflow-visible">
          <PreviewCard href="/#recommend" label="맞춤 추천" value="고민 3개" sub="나이·성별 반영" className="w-72">
            <span className="flex gap-2 text-[0.7rem] text-ink-soft">
              <Legend color="bg-[#bbf7d0]">피로</Legend>
              <Legend color="bg-[#93c5fd]">뼈</Legend>
              <Legend color="bg-[#5eead4]">눈</Legend>
            </span>
            <span className="mt-2.5 grid grid-cols-4 gap-1.5">
              {["😴", "🦴", "👀"].map((icon) => (
                <span key={icon} className="flex aspect-square items-center justify-center rounded-xl bg-surface text-2xl">
                  {icon}
                </span>
              ))}
              <span className="flex aspect-square items-center justify-center rounded-xl bg-mint text-xl font-bold text-brand">
                +
              </span>
            </span>
          </PreviewCard>

          <PreviewCard href="/desk" label="영양제 책상" value="3D" className="w-44">
            <span aria-hidden className="flex h-[4.2rem] items-end justify-center gap-2">
              <span className="h-11 w-7 rounded-t-lg rounded-b-md bg-brand-bright" />
              <span className="h-[3.6rem] w-8 rounded-t-lg rounded-b-md bg-accent-bright" />
              <span className="h-9 w-7 rounded-t-lg rounded-b-md bg-[#facc15]" />
            </span>
            <span className="mt-2 block text-[0.65rem] text-ink-soft/70">병을 열어 알약 확인</span>
          </PreviewCard>

          <PreviewCard href="/search" label="영양제 찾기" value="이름·성분" className="w-44">
            <span className="flex items-end justify-between">
              <span className="text-[0.8rem] leading-tight">
                <strong className="font-bold text-brand">고민</strong>
                <span className="text-ink-soft/80">으로도</span>
                <br />
                <span className="text-ink-soft/80">찾아요</span>
              </span>
              <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-mint text-xl">
                🔍
              </span>
            </span>
          </PreviewCard>

          <PreviewCard label="복용 궁합" value="안전 체크" sub="예시 화면" comingSoon className="w-80">
            <span className="flex flex-col gap-1.5 text-[0.8rem] font-bold">
              <span className="flex items-center justify-between rounded-xl bg-mint px-3 py-2 text-brand">
                칼슘 + 비타민D <span>함께 좋아요</span>
              </span>
              <span className="flex items-center justify-between rounded-xl bg-danger-soft px-3 py-2 text-danger">
                철분 + 칼슘 <span>시간 나눠요</span>
              </span>
            </span>
          </PreviewCard>
        </ul>
      </section>

      {/* 약속 */}
      <section aria-labelledby="promise-headline" className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-4">
        <h2 id="promise-headline" className="text-[1.45rem] font-bold tracking-tight sm:text-[1.8rem]">
          뉴트리비다의 약속
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {PROMISES.map((promise) => (
            <li key={promise.title} className="flex items-center gap-4 rounded-2xl bg-surface p-5">
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl">
                {promise.icon}
              </span>
              <span className="flex flex-col">
                <strong className="text-base font-bold">{promise.title}</strong>
                <span className="text-[0.85rem] leading-6 text-ink-soft">{promise.description}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto w-full max-w-3xl px-4 pt-20">
        <RecommendForm />
      </div>
    </main>
  );
}

function Legend({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1">
      <span aria-hidden className={`size-2 rounded-sm ${color}`} />
      {children}
    </span>
  );
}

function PreviewCard({
  href,
  label,
  value,
  sub,
  comingSoon,
  className = "",
  children,
}: {
  href?: string;
  label: string;
  value: string;
  sub?: string;
  comingSoon?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between text-[0.72rem] text-ink-soft/80">
        {label}
        {comingSoon && <span className="rounded-full bg-surface px-2 py-0.5 text-[0.65rem] font-bold">준비 중</span>}
      </span>
      <span className="mt-0.5 mb-4 flex items-baseline gap-1.5">
        <strong className="text-lg font-bold text-foreground">{value}</strong>
        {sub && <span className="text-[0.8rem] text-ink-soft/70">| {sub}</span>}
      </span>
      <span className="mt-auto block">{children}</span>
    </>
  );

  const base =
    "flex h-full flex-col rounded-[1.25rem] bg-white p-5 shadow-[0_4px_24px_-6px_rgb(17_24_39/0.12)] transition";

  return (
    <li className={`shrink-0 snap-start lg:w-auto ${className}`}>
      {href ? (
        <Link href={href} className={`${base} hover:-translate-y-1 hover:shadow-[0_10px_30px_-8px_rgb(17_24_39/0.2)]`}>
          {body}
        </Link>
      ) : (
        <div aria-disabled className={base}>
          {body}
        </div>
      )}
    </li>
  );
}
