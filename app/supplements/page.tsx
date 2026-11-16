import type { Metadata } from "next";
import Link from "next/link";
import { CONCERNS } from "@/lib/schema";
import { getAllSupplements } from "@/lib/supplement-db";
import { getSupplementDetail } from "@/lib/supplement-details";

export const metadata: Metadata = {
  title: "영양제 백과",
  description:
    "비타민D, 오메가3, 유산균, 마그네슘 등 자주 먹는 영양제의 효능, 하루 섭취량, 먹는 때, 함께 먹으면 안 되는 약을 영양제별로 정리했어요.",
  alternates: { canonical: "/supplements" },
};

export default async function SupplementListPage() {
  const supplements = (await getAllSupplements()).filter((s) => getSupplementDetail(s.id));

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pt-12 pb-8 sm:pt-16">
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">영양제 백과</h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-ink-soft">
        자주 먹는 영양제 {supplements.length}가지의 효능, 하루 섭취량, 먹는 때, 함께 먹으면 안 되는 약을 정리했어요.
        수치는 식품의약품안전처 기준과 한국인 영양소 섭취기준을 따릅니다.
      </p>

      <ul className="mt-10 border-t border-foreground/80">
        {supplements.map((supplement) => (
          <li key={supplement.id} className="border-b border-line">
            <Link href={`/supplements/${supplement.id}`} className="group flex flex-col gap-2 py-6">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[1.2rem] leading-snug font-bold group-hover:text-brand">{supplement.name}</h2>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-[0.8rem] font-medium text-ink-soft">
                  {supplement.category}
                </span>
              </div>
              <p className="text-base leading-7 text-ink-soft">{getSupplementDetail(supplement.id)!.summary}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-14">
        <h2 className="text-lg font-bold">고민별로 찾아보기</h2>
        <div className="mt-4 flex flex-col gap-5">
          {CONCERNS.map((concern) => {
            const matched = supplements.filter((s) => s.concerns.includes(concern.id));
            if (matched.length === 0) return null;
            return (
              <div key={concern.id} id={concern.id} className="scroll-mt-24 rounded-2xl target:bg-mint target:p-4">
                <h3 className="font-semibold">{concern.label}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {matched.map((s) => (
                    <li key={s.id}>
                      <Link
                        href={`/supplements/${s.id}`}
                        className="flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-base font-semibold hover:border-brand hover:text-brand"
                      >
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
