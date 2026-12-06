import type { Metadata } from "next";
import SupplementPlanner from "@/components/SupplementPlanner";
import { MEDICATIONS, canPlan, type MedId } from "@/lib/planner";
import { getAllSupplements } from "@/lib/supplement-db";

export const metadata: Metadata = {
  title: "영양제 플래너: 언제 무엇을 먹을까?",
  description:
    "먹고 있는 영양제를 고르면 아침·점심·저녁·자기 전으로 나눠 하루 복용 계획을 짜 드려요. 같이 먹으면 흡수를 방해하는 조합은 시간을 떼어 드려요.",
  alternates: { canonical: "/planner" },
};

export default async function PlannerPage({ searchParams }: { searchParams: Promise<{ ids?: string | string[]; meds?: string | string[] }> }) {
  const supplements = (await getAllSupplements())
    .filter((s) => canPlan(s.id))
    .map((s) => ({ id: s.id, name: s.name.split(" (")[0] }));
  // 추천 결과에서 '하루 계획 짜기'로 들어오면 그 영양제들을 미리 골라 둔다.
  const { ids, meds } = await searchParams;
  const initialIds =
    typeof ids === "string" ? ids.split(",").filter((id) => supplements.some((s) => s.id === id)) : undefined;
  const initialMeds =
    typeof meds === "string"
      ? meds.split(",").filter((id): id is MedId => MEDICATIONS.some((m) => m.id === id))
      : undefined;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pt-10 pb-16 sm:pt-14 print:max-w-none print:px-0 print:pt-0 print:pb-0">
      {/* 인쇄할 때는 소개 글 대신 계획표만 남긴다. */}
      <header className="flex flex-col gap-3 print:hidden">
        <p className="text-base font-semibold text-brand-bright">영양제 플래너</p>
        <h1 className="text-[1.9rem] leading-tight font-bold tracking-tight sm:text-[2.3rem]">
          언제, 무엇을 먹을지
          <br />
          하루 계획을 짜 드려요
        </h1>
        <p className="text-lg leading-8 text-ink-soft">
          먹고 있거나 먹을 영양제와 드시는 약, 하루 생활 시간을 알려 주세요. 흡수가 잘 되는 때에 맞추고, 같이 먹으면
          흡수를 방해하는 조합은 시간을 떼어 드려요.
        </p>
      </header>
      <SupplementPlanner supplements={supplements} initialIds={initialIds} initialMeds={initialMeds} />
    </main>
  );
}
