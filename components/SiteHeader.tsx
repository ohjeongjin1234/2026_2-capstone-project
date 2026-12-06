"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import HeaderSearch from "./HeaderSearch";
import { LogoMark } from "./Logo";
import TextSizeToggle from "./TextSizeToggle";
import { SERVICES } from "@/lib/site";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-white print:hidden">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5">
        <Link href="/" aria-label="nutrivida 처음 화면" className="flex shrink-0 items-center gap-1.5">
          <LogoMark className="size-7" />
          <span className="text-xl font-bold tracking-tight text-brand-bright">
            nutri<span className="text-accent-bright">vida</span>
          </span>
        </Link>

        <HeaderSearch className="mx-auto hidden w-full max-w-sm md:flex" />

        <Link
          href="/recommend"
          className="ml-auto hidden shrink-0 text-base font-bold text-brand hover:underline sm:block md:ml-0"
        >
          무료 추천받기
        </Link>
        {/* 모바일에서는 헤더 검색창이 숨겨지므로 검색 페이지로 가는 돋보기 버튼을 대신 보여준다. */}
        <Link
          href="/search"
          aria-label="영양제 검색"
          className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface sm:ml-0 md:hidden"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="전체 메뉴 열기"
          aria-expanded={open}
          className="-mr-2 -ml-2 flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface md:ml-0"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="전체 메뉴">
          <button
            type="button"
            aria-label="메뉴 닫기"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/30 animate-[fade-in_0.2s_ease-out]"
          />
          <nav className="absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col gap-6 bg-white p-6 shadow-xl animate-[drawer-in_0.25s_ease-out]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xl font-bold">
                <LogoMark className="size-8" />
                nutri<span className="-ml-2 text-accent-bright">vida</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="메뉴 닫기"
                className="flex size-10 items-center justify-center rounded-full text-2xl hover:bg-surface"
              >
                ×
              </button>
            </div>
            <ul className="flex flex-col gap-1">
              {SERVICES.map((service) => (
                <li key={service.title}>
                  {service.href ? (
                    <Link
                      href={service.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-2xl px-3 py-3 text-lg font-bold hover:bg-surface"
                    >
                      {service.title}
                    </Link>
                  ) : (
                    <span className="flex items-center gap-3 px-3 py-3 text-lg font-bold text-ink-soft/60">
                      {service.title}
                      <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-sm">준비 중</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
              <span className="font-bold text-ink-soft">글자 크기</span>
              <TextSizeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
