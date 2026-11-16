import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { CONCERNS } from "@/lib/schema";
import { getAllSupplements } from "@/lib/supplement-db";

// 검색엔진에 알려줄 이 페이지의 공식 주소 (https://www.nutrivida.kr). layout의 metadataBase 기준.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// 메인은 짧게: 무엇을 할 수 있는지 보여주고, 자세한 내용은 각 페이지에서 본다.
const SHORTCUTS = [
  { title: "맞춤 추천", description: "질문에 답하면 AI가 골라드려요", href: "/recommend" },
  { title: "영양제 백과", description: "효능·섭취량·주의사항", href: "/supplements" },
  { title: "어디에 좋을까?", description: "3D로 먹어 보면 알려드려요", href: "/desk" },
  { title: "영양제 상식", description: "라벨 읽는 법, 먹는 때", href: "/guide" },
];

export default async function Home() {
  const supplements = await getAllSupplements();
  const concerns = CONCERNS.filter((c) => supplements.some((s) => s.concerns.includes(c.id)));
  const latestGuides = [...GUIDES].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-14 px-5 pt-12 sm:gap-16 sm:px-4 sm:pt-16">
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
      </section>

      {/* 바로가기 4칸 */}
      <nav aria-label="바로가기">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {SHORTCUTS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex h-full flex-col gap-1 rounded-2xl bg-mint px-4 py-4 hover:bg-brand-soft sm:px-5"
              >
                <span className="text-[1.05rem] font-bold text-foreground">{item.title}</span>
                <span className="text-[0.85rem] leading-5 text-ink-soft">{item.description}</span>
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
                href={`/supplements#${concern.id}`}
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
    </main>
  );
}
