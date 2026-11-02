import Form from "next/form";

export default function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <Form action="/search" className="flex w-full flex-col gap-3 sm:flex-row">
      <label htmlFor="drug-search" className="sr-only">
        약 이름, 성분 또는 증상
      </label>
      <input
        id="drug-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="예: 타이레놀, 감기, 가래"
        className="h-16 min-w-0 rounded-2xl sm:flex-1 border-2 border-foreground/40 bg-white px-5 text-xl text-foreground placeholder:text-ink-soft/70 focus:border-brand"
      />
      <button
        type="submit"
        className="h-16 shrink-0 rounded-2xl bg-brand px-8 text-xl font-bold text-white hover:bg-brand-dark"
      >
        찾기
      </button>
    </Form>
  );
}
