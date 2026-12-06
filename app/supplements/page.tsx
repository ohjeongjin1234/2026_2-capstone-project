import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CONCERNS } from "@/lib/schema";
import { getAllSupplements } from "@/lib/supplement-db";
import { getSupplementDetail } from "@/lib/supplement-details";
import { getSupplementPhoto } from "@/lib/supplement-photos";

export const metadata: Metadata = {
  title: "영양제 백과",
  description:
    "비타민D, 오메가3, 유산균, 마그네슘 등 자주 먹는 영양제의 효능, 하루 섭취량, 먹는 때, 함께 먹으면 안 되는 약을 영양제별로 정리했어요.",
  alternates: { canonical: "/supplements" },
};

const chipClass = "flex min-h-11 items-center rounded-full border px-4 text-base font-semibold";
const chipOn = "border-brand bg-brand text-white";
const chipOff = "border-line bg-white text-foreground hover:border-brand hover:text-brand";

export default async function SupplementListPage(props: PageProps<"/supplements">) {
  const { concern: raw } = await props.searchParams;
  const concernId = Array.isArray(raw) ? raw[0] : raw;
  const activeConcern = CONCERNS.find((c) => c.id === concernId);

  const all = (await getAllSupplements()).filter((s) => getSupplementDetail(s.id));
  const supplements = activeConcern ? all.filter((s) => s.concerns.includes(activeConcern.id)) : all;
  // 해당 영양제가 하나도 없는 고민은 버튼을 보여주지 않는다.
  const concerns = CONCERNS.filter((c) => all.some((s) => s.concerns.includes(c.id)));

  return (
    <main className="mx-auto w-full max-w-4xl px-5 pt-12 pb-8 sm:pt-16">
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">영양제 백과</h1>
      <p className="mt-3 max-w-2xl text-[1.05rem] leading-8 text-ink-soft">
        자주 먹는 영양제 {all.length}가지의 효능, 하루 섭취량, 먹는 때, 함께 먹으면 안 되는 약을 정리했어요. 수치는
        식품의약품안전처 기준과 한국인 영양소 섭취기준을 따릅니다.
      </p>

      <nav aria-label="고민별로 보기" className="mt-8">
        <h2 className="text-lg font-bold">고민별로 보기</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          <li>
            <Link
              href="/supplements"
              aria-current={activeConcern ? undefined : "page"}
              className={`${chipClass} ${activeConcern ? chipOff : chipOn}`}
            >
              전체
            </Link>
          </li>
          {concerns.map((c) => (
            <li key={c.id}>
              <Link
                href={`/supplements?concern=${c.id}`}
                aria-current={activeConcern?.id === c.id ? "page" : undefined}
                className={`${chipClass} ${activeConcern?.id === c.id ? chipOn : chipOff}`}
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-8 text-base font-semibold text-ink-soft">
        {activeConcern ? `${activeConcern.label} 관련 영양제 ` : "전체 영양제 "}
        <span className="text-brand">{supplements.length}가지</span>
      </p>

      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {supplements.map((supplement) => {
          const photo = getSupplementPhoto(supplement.id);
          return (
            <li key={supplement.id}>
              <Link
                href={`/supplements/${supplement.id}`}
                className="group flex h-full gap-4 rounded-3xl border border-line bg-white p-5 hover:border-brand hover:shadow-soft"
              >
                {photo && (
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-surface">
                    <Image src={photo.src} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[1.25rem] leading-snug font-bold group-hover:text-brand">{supplement.name}</h3>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[0.9rem] font-medium text-ink-soft">
                      {supplement.category}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-1">
                    {supplement.effects.slice(0, 2).map((effect) => (
                      <li key={effect} className="flex gap-2 text-base leading-7 text-foreground">
                        <span aria-hidden className="mt-3 size-1.5 shrink-0 rounded-full bg-brand-bright" />
                        {effect}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto pt-1 text-base font-semibold text-brand">자세히 보기 →</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
