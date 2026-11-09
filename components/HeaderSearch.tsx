import Form from "next/form";

// 헤더 가운데의 둥근 검색창. Enter 또는 돋보기 버튼으로 검색한다.
export default function HeaderSearch({ className = "" }: { className?: string }) {
  return (
    <Form
      action="/search"
      role="search"
      className={`flex h-11 items-center rounded-full bg-surface pr-1.5 pl-5 focus-within:ring-2 focus-within:ring-brand/60 ${className}`}
    >
      <label htmlFor="header-search" className="sr-only">
        영양제 이름, 성분 또는 건강 고민 검색
      </label>
      <input
        id="header-search"
        name="q"
        type="search"
        placeholder="영양제 검색"
        className="h-full min-w-0 flex-1 bg-transparent text-[0.9rem] text-foreground outline-none placeholder:text-ink-soft/60"
      />
      <button
        type="submit"
        aria-label="검색"
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-soft/70 hover:bg-white hover:text-brand"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
      </button>
    </Form>
  );
}
