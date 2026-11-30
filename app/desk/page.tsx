import type { Metadata } from "next";
import Link from "next/link";
import { hasBottleStyle } from "@/components/desk/bottle-styles";
import SupplementDesk3D from "@/components/desk/SupplementDesk3D";
import { getAllSupplements } from "@/lib/supplement-db";

export const metadata: Metadata = {
  title: "어디에 좋을까? 3D로 먹어 보는 영양제",
  description: "책상 위 영양제 병을 골라 뚜껑을 열고 알약을 먹어 보면, 그 영양제가 몸의 어디에 도움이 되는지 그림으로 보여드려요.",
  alternates: { canonical: "/desk" },
};

export default async function DeskPage({ searchParams }: { searchParams: Promise<{ pick?: string | string[] }> }) {
  const supplements = (await getAllSupplements()).filter((s) => hasBottleStyle(s.id));
  // 추천 결과·영양제 백과에서 '3D로 먹어 보기'로 들어오면 그 병을 바로 집는다.
  const { pick } = await searchParams;
  const initialId = typeof pick === "string" && supplements.some((s) => s.id === pick) ? pick : undefined;

  return (
    <main className="flex flex-col gap-8">
      <section className="bg-gradient-to-b from-brand-soft to-background">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pt-10 pb-4">
          <Link href="/" className="self-start text-lg font-bold text-brand underline underline-offset-4">
            ← 처음 화면으로
          </Link>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">어디에 좋을까?</h1>
          <p className="-mt-2 text-xl leading-9 text-ink-soft">
            내 책상 앞에 앉았다고 생각해 보세요. 영양제 병을 집어 뚜껑을 열고, 손바닥에 털어 먹어 보면
            몸의 어디에 도움이 되는지 그림으로 보여드려요.
          </p>
          <Link href="/recommend" className="self-start text-lg font-semibold text-brand underline-offset-4 hover:underline">
            어떤 영양제를 먹어 볼지 모르겠다면, 맞춤 추천부터 받아 보세요 →
          </Link>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-4">
        <SupplementDesk3D supplements={supplements} initialId={initialId} />
      </div>
    </main>
  );
}
