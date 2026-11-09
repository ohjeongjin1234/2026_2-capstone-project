import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES, formatDate } from "@/lib/guides";

export const metadata: Metadata = {
  title: "영양제 가이드",
  description: "영양제 라벨 읽는 법, 함께 먹으면 안 되는 조합, 비타민D 먹는 법처럼 영양제를 고르고 먹을 때 알아두면 좋은 내용을 정리했어요.",
  alternates: { canonical: "/guide" },
};

export default function GuideListPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 pt-12 pb-8 sm:pt-16">
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">영양제 가이드</h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-ink-soft">
        영양제를 고르고 먹을 때 자주 묻는 것들을 쉬운 말로 정리했어요. 수치와 기준은 식품의약품안전처 기준과 한국인
        영양소 섭취기준을 따릅니다.
      </p>

      <ul className="mt-10 border-t border-foreground/80">
        {GUIDES.map((guide) => (
          <li key={guide.slug} className="border-b border-line">
            <Link href={`/guide/${guide.slug}`} className="group flex flex-col gap-2 py-6">
              <h2 className="text-[1.2rem] leading-snug font-bold group-hover:text-brand">{guide.title}</h2>
              <p className="text-[0.95rem] leading-7 text-ink-soft">{guide.summary}</p>
              <p className="text-sm text-ink-soft/80">
                {guide.minutes}분 읽기 <span aria-hidden>|</span> {formatDate(guide.updated)} 수정
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

