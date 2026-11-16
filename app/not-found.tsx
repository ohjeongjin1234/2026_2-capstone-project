import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-5 py-20">
      <p className="text-base font-semibold text-brand-bright">404</p>
      <h1 className="text-[1.8rem] leading-snug font-bold tracking-tight">찾으시는 페이지가 없어요</h1>
      <p className="text-base leading-7 text-ink-soft">
        주소가 바뀌었거나 잘못 입력되었을 수 있어요. 아래에서 원하시는 곳으로 이동해 주세요.
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link href="/" className="flex h-12 items-center rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-dark">
          처음 화면으로
        </Link>
        <Link href="/guide" className="flex h-12 items-center rounded-full border border-line px-6 font-semibold hover:bg-surface">
          영양제 상식
        </Link>
        <Link href="/search" className="flex h-12 items-center rounded-full border border-line px-6 font-semibold hover:bg-surface">
          영양제 찾기
        </Link>
      </div>
    </main>
  );
}
