import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import heroDesk from "@/public/hero-desk.jpg";
import { GUIDES } from "@/lib/guides";
import { CONCERNS, RecommendInputSchema, type RecommendRequest } from "@/lib/schema";
import { getAllSupplements, recommendFromDb } from "@/lib/supplement-db";

// 검색엔진에 알려줄 이 페이지의 공식 주소 (https://www.nutrivida.kr). layout의 metadataBase 기준.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// 메인은 짧게: 무엇을 할 수 있는지 보여주고, 자세한 내용은 각 페이지에서 본다.
// '어디에 좋을까?'(3D)는 위쪽 큰 그림으로 옮겼다.
const SHORTCUTS = [
  { title: "맞춤 추천", description: "질문에 답하면 골라드려요", href: "/recommend" },
  { title: "영양제 플래너", description: "언제 무엇을 먹을지 정리", href: "/planner" },
  { title: "영양제 상식", description: "라벨 읽는 법, 먹는 때", href: "/guide" },
  { title: "영양제 백과", description: "효능·섭취량·주의사항", href: "/supplements" },
];

// 메인에 보여주는 예시 고민 하나. 결과는 실제 기본 추천 규칙으로 계산해서, 설문을 하면 같은 답이 나온다.
const EXAMPLE: { question: string; input: RecommendRequest } = {
  question: "30대 여자, 햇빛 부족에 눈이 피곤해요",
  input: {
    ageGroup: "30대",
    sex: "여성",
    concerns: ["fatigue", "eyes"],
    sunlight: "거의 안 쬐어요",
    habits: ["화면을 오래 봐요"],
    pillLimit: "하루 3~4알",
  },
};

export default async function Home() {
  const supplements = await getAllSupplements();
  const concerns = CONCERNS.filter((c) => supplements.some((s) => s.concerns.includes(c.id)));
  const latestGuides = [...GUIDES].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3);
  // 한 줄에 들어가도록 짧은 이름만 쓴다 (종합비타민·미네랄 → 종합비타민).
  const examplePicks = recommendFromDb(RecommendInputSchema.parse(EXAMPLE.input)).recommendations.map(
    (r) => r.name.split(" (")[0].split("·")[0],
  );

  return (
    <main className="flex w-full flex-col">
      {/* 첫 화면 띠: 제목·버튼·3D·예시까지 배경색을 깔아 아래 내용과 구분한다 */}
      <div className="bg-gradient-to-b from-mint to-brand-soft/60">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-5 pt-12 pb-10 sm:px-4 sm:pt-16 sm:pb-12">
          {/* 제목 + 핵심 버튼 */}
          <section aria-labelledby="home-headline" className="flex flex-col items-center text-center">
            <h1 id="home-headline" className="text-[1.6rem] leading-snug font-bold tracking-tight sm:text-[2.4rem]">
              내 건강을 위한 특별한 선택
              <br />
              <span className="text-brand-bright">나만을 위한 영양제!</span>
            </h1>
            <p className="mt-3 text-base leading-7 text-ink-soft sm:text-lg">
              식약처 기준으로 정리한 영양제 정보와, 드시는 약까지 살펴보는 맞춤 추천
            </p>
            <div className="mt-7 flex w-full max-w-xl flex-col gap-3 sm:flex-row">
              <Link
                href="/recommend"
                className="flex h-14 items-center sm:flex-1 justify-center gap-1 rounded-2xl bg-brand text-lg font-bold text-white hover:bg-brand-dark"
              >
                나에게 딱 맞는 영양제 찾기 <span aria-hidden>›</span>
              </Link>
              <Link
                href="/search"
                className="flex h-14 items-center sm:flex-1 justify-center gap-1 rounded-2xl border-2 border-brand-bright bg-white text-lg font-bold text-brand hover:bg-mint"
              >
                직접 검색하기 <span aria-hidden>›</span>
              </Link>
            </div>

            {/* 3D '어디에 좋을까?'로 들어가는 작은 가로 배너 */}
            <Link
              href="/desk"
              className="group mt-8 flex w-full max-w-xl items-center gap-4 overflow-hidden rounded-2xl border border-line bg-white p-2.5 pr-5 text-left hover:border-brand"
            >
              <Image
                src={heroDesk}
                alt="책상 위에 놓인 여러 영양제 병 3D 장면"
                priority
                placeholder="blur"
                sizes="160px"
                className="aspect-[16/10] w-28 shrink-0 rounded-xl object-cover sm:w-36"
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-semibold text-brand-bright">어디에 좋을까? · 3D</span>
                <span className="text-[1.02rem] leading-snug font-bold text-foreground sm:text-lg">
                  영양제를 먹어 보면 몸 어디에 좋은지 보여드려요
                </span>
              </span>
              <span aria-hidden className="ml-auto shrink-0 text-xl text-brand transition group-hover:translate-x-0.5">
                ›
              </span>
            </Link>
          </section>

          {/* 예시 고민 한 줄: 누르면 맞춤 추천으로 */}
          <Link
            href="/recommend"
            className="flex max-w-full items-center gap-2 self-center rounded-2xl bg-white/80 px-4 py-2 text-[0.92rem] shadow-sm hover:bg-white sm:rounded-full"
          >
            <span className="shrink-0 rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-brand">예시</span>
            <span className="min-w-0 leading-6 text-ink-soft sm:truncate">
              &ldquo;{EXAMPLE.question}&rdquo; <span aria-hidden>→</span>
              <span className="sr-only">추천:</span>{" "}
              <span className="font-semibold text-brand">{examplePicks.join(", ")}</span>
            </span>
          </Link>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-14 px-5 pt-10 sm:gap-16 sm:px-4 sm:pt-12">
        {/* 바로가기 4칸 */}
        <nav aria-label="바로가기">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {SHORTCUTS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full flex-col gap-1 rounded-2xl bg-brand px-4 py-4 text-white shadow-card transition hover:bg-brand-dark sm:px-5"
                >
                  <span className="flex items-center justify-between gap-2 text-[1.1rem] font-bold">
                    {item.title}
                    <span aria-hidden className="transition group-hover:translate-x-0.5">›</span>
                  </span>
                  <span className="text-[0.95rem] leading-6 text-white/85">{item.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 고민별: 한 줄 버튼만 두고 자세한 목록은 영양제 백과에서 */}
        <section aria-labelledby="concern-headline">
          <h2 id="concern-headline" className="text-[1.3rem] font-bold tracking-tight">
            어떤 게 고민이세요?
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {concerns.map((concern) => (
              <li key={concern.id}>
                <Link
                  href={`/supplements?concern=${concern.id}`}
                  className="block rounded-full border border-line bg-white px-4 py-2 text-[0.98rem] font-semibold hover:border-brand hover:text-brand"
                >
                  {concern.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 새 글: 제목만 */}
        <section aria-labelledby="guide-headline">
          <div className="flex items-end justify-between gap-4">
            <h2 id="guide-headline" className="text-[1.3rem] font-bold tracking-tight">
              새로 올라온 영양제 상식
            </h2>
            <Link href="/guide" className="shrink-0 text-base font-semibold text-brand hover:underline">
              전체 보기
            </Link>
          </div>
          <ul className="mt-3 border-t border-foreground/80">
            {latestGuides.map((guide) => (
              <li key={guide.slug} className="border-b border-line">
                <Link href={`/guide/${guide.slug}`} className="flex items-baseline justify-between gap-4 py-4 hover:text-brand">
                  <span className="text-[1.02rem] font-semibold">{guide.title}</span>
                  <span className="shrink-0 text-sm text-ink-soft">{guide.minutes}분</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
