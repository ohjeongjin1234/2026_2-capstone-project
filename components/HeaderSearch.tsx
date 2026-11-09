import Form from "next/form";

// 헤더 가운데의 둥근 검색창. 눌러서 찾기 버튼 없이도 Enter로 검색된다.
export default function HeaderSearch({ className = "" }: { className?: string }) {
  return (
    <Form
      action="/search"
      role="search"
      className={`flex h-12 items-center gap-2 rounded-full bg-surface pr-2 pl-5 focus-within:ring-2 focus-within:ring-brand ${className}`}
    >
      <span aria-hidden className="text-lg">
        💊
      </span>
      <span aria-hidden className="h-4 w-px bg-line" />
      <label htmlFor="header-search" className="sr-only">
        영양제 이름, 성분 또는 건강 고민 검색
      </label>
      <input
        id="header-search"
        name="q"
        type="search"
        placeholder="영양제 검색"
        className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-ink-soft/70"
      />
      <button
        type="submit"
        aria-label="검색"
        className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-white hover:text-brand"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
      </button>
    </Form>
  );
}
