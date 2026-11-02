import Form from "next/form";

export default function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <Form action="/search" className="flex w-full flex-col gap-3 sm:flex-row">
      <label htmlFor="supplement-search" className="sr-only">
        영양제 이름, 성분 또는 건강 고민
      </label>
      <input
        id="supplement-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="예: 비타민D, 오메가3, 피로"
        className="h-16 min-w-0 rounded-2xl border-2 border-line bg-white px-5 text-xl text-foreground shadow-card placeholder:text-ink-soft/70 focus:border-brand sm:flex-1"
      />
      <button
        type="submit"
        className="h-16 shrink-0 rounded-2xl bg-accent px-8 text-xl font-bold text-white shadow-card hover:bg-accent-dark"
      >
        찾기
      </button>
    </Form>
  );
}
