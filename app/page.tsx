import type { Metadata } from "next";
import Link from "next/link";
import HeroScene from "@/components/HeroScene";
import { GUIDES } from "@/lib/guides";

// 검색엔진에 알려줄 이 페이지의 공식 주소 (https://www.nutrivida.kr). layout의 metadataBase 기준.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const PROMOS = [
  { eyebrow: "병을 열어 알약까지", title: "3D 영양제 책상\n구경해보세요", href: "/desk" },
  { eyebrow: "질문에 답하면 AI가", title: "나만의 영양제\n추천받기", href: "/recommend" },
];

const PROMISES = [
  { title: "식약처 기능성 기준", description: "인정된 기능성 수준의 정보만 알려드려요" },
  { title: "먹는 약까지 고려", description: "함께 먹으면 안 되는 조합을 걸러드려요" },
  { title: "개인정보 저장 안 함", description: "입력한 내용은 추천에만 쓰고 바로 지워요" },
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
              href="/recommend"
              className="flex h-14 items-center justify-center gap-1 rounded-full bg-brand text-lg font-bold text-white hover:bg-brand-dark"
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

      {/* 추천 과정: 실제 설문·결과 화면 조각으로 보여주는 3단계 */}
      <section aria-labelledby="how-headline" className="mt-20 bg-mint sm:mt-28">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-4 sm:py-20">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex max-w-xl flex-col gap-3">
              <h2 id="how-headline" className="text-[1.6rem] leading-snug font-bold tracking-tight sm:text-[2.1rem]">
                질문 몇 개로,
                <br />
                고른 이유까지 알려드려요
              </h2>
              <p className="text-base leading-7 text-ink-soft">
                식습관과 생활 습관, 드시는 약을 함께 보고 AI가 영양제를 골라요. 왜 필요한지와 언제 먹으면 좋은지도
                같이 알려드려요.
              </p>
            </div>
            <Link
              href="/recommend"
              className="flex h-12 shrink-0 items-center justify-center self-start rounded-full bg-brand px-6 text-base font-semibold text-white hover:bg-brand-dark sm:self-auto"
            >
              2분 설문 시작하기
            </Link>
          </div>

          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
            <Step number={1} title="질문에 답해요" description="건강 고민, 식사, 햇빛, 운동처럼 몇 가지만 골라주세요.">
              <p className="text-[0.95rem] font-semibold">하루에 햇빛을 얼마나 쬐시나요?</p>
              <div className="mt-3 flex flex-col gap-1.5 text-[0.85rem]">
                <FakeOption>하루 30분 이상</FakeOption>
                <FakeOption>하루 10~30분</FakeOption>
                <FakeOption selected>거의 안 쬐어요</FakeOption>
              </div>
            </Step>

            <Step number={2} title="드시는 약과 맞춰봐요" description="이미 드시는 영양제와 겹치거나, 드시는 약과 맞지 않는 성분은 빼요.">
              <dl className="flex flex-col divide-y divide-line text-[0.85rem]">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-soft">드시는 약</dt>
                  <dd className="font-semibold">혈액을 묽게 하는 약</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-soft">이미 드시는 영양제</dt>
                  <dd className="font-semibold">종합비타민</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-soft">추천에서 빼요</dt>
                  <dd className="font-semibold text-danger">오메가3, 비타민B군</dd>
                </div>
              </dl>
            </Step>

            <Step number={3} title="이유와 함께 받아요" description="추천마다 고른 이유, 하루 섭취량, 먹는 때를 정리해 드려요.">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-bright text-sm font-bold text-white">
                  1
                </span>
                <span className="text-[1.05rem] font-bold">비타민D</span>
                <span className="rounded-full bg-mint px-2 py-0.5 text-[0.7rem] font-semibold text-brand">먼저 챙겨보세요</span>
              </div>
              <p className="mt-3 text-[0.85rem] leading-6 text-ink-soft">
                햇빛을 거의 쬐지 않으면 몸에서 비타민D를 만들기 어려워요. 기름에 녹는 비타민이라 식사 직후에 드세요.
              </p>
            </Step>
          </ol>
        </div>
      </section>

      {/* 가이드 글: 사람이 읽을 거리 */}
      <section aria-labelledby="guide-headline" className="mx-auto w-full max-w-6xl px-5 pt-20 sm:px-4 sm:pt-24">
        <div className="flex items-end justify-between gap-4">
          <h2 id="guide-headline" className="text-[1.6rem] leading-snug font-bold tracking-tight sm:text-[2.1rem]">
            영양제 가이드
          </h2>
          <Link href="/guide" className="shrink-0 pb-1 text-base font-semibold text-brand hover:underline">
            전체 보기
          </Link>
        </div>
        <ul className="mt-6 grid border-t border-foreground/80 md:grid-cols-3 md:gap-8 md:border-t-0">
          {GUIDES.slice(0, 3).map((guide) => (
            <li key={guide.slug} className="border-b border-line md:border-t-2 md:border-b-0 md:border-foreground/80">
              <Link href={`/guide/${guide.slug}`} className="group flex flex-col gap-2 py-5">
                <h3 className="text-[1.15rem] leading-snug font-bold group-hover:text-brand">{guide.title}</h3>
                <p className="text-[0.95rem] leading-7 text-ink-soft">{guide.summary}</p>
                <p className="text-sm text-ink-soft/80">{guide.minutes}분 읽기</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 약속: 카드 대신 가는 줄로 나눈 목록 */}
      <section aria-labelledby="promise-headline" className="mx-auto w-full max-w-6xl px-5 pt-20 sm:px-4 sm:pt-24">
        <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
          <h2 id="promise-headline" className="text-[1.6rem] leading-snug font-bold tracking-tight sm:text-[2.1rem]">
            안심하고
            <br />
            쓰실 수 있게
          </h2>
          <dl className="border-t border-foreground/80">
            {PROMISES.map((promise) => (
              <div
                key={promise.title}
                className="grid gap-1 border-b border-line py-5 sm:grid-cols-[13rem_1fr] sm:items-baseline sm:gap-6"
              >
                <dt className="text-[1.05rem] font-semibold">{promise.title}</dt>
                <dd className="text-[0.95rem] leading-7 text-ink-soft">{promise.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}

function Step({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <li className="group flex flex-col">
      {/* 단계 번호와 다음 단계로 이어지는 선 */}
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-brand text-base font-bold text-brand tabular-nums">
          {number}
        </span>
        <span aria-hidden className="h-px flex-1 bg-brand/25 md:group-last:hidden" />
      </div>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-1 text-[0.95rem] leading-7 text-ink-soft">{description}</p>
      <div aria-hidden className="mt-5 rounded-2xl border border-brand/10 bg-white p-5">
        {children}
      </div>
    </li>
  );
}

function FakeOption({ selected, children }: { selected?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
        selected ? "border-brand-bright bg-mint font-semibold text-brand" : "border-line text-foreground"
      }`}
    >
      {children}
      <span
        className={`size-4 rounded-full border ${selected ? "border-[5px] border-brand-bright" : "border-line"}`}
      />
    </span>
  );
}
