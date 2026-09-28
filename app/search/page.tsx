import type { Metadata } from "next";
import Link from "next/link";
import DrugCard from "@/components/DrugCard";
import SearchForm from "@/components/SearchForm";
import { POPULAR_KEYWORDS, searchDrugs } from "@/lib/drug-db";

export const metadata: Metadata = {
  title: "약 이름으로 찾기",
};

export default async function SearchPage(props: PageProps<"/search">) {
  const { q } = await props.searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const results = await searchDrugs(query);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <Link href="/" className="self-start text-lg font-bold text-brand underline underline-offset-4">
        ← 처음 화면으로
      </Link>

      <section className="flex flex-col gap-4">
        <h1 className="text-4xl font-black text-foreground">약 이름으로 찾기</h1>
        <SearchForm defaultValue={query} />
      </section>

      {!query && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold text-foreground">많이 찾는 약</h2>
          <div className="flex flex-wrap gap-3">
            {POPULAR_KEYWORDS.map((keyword) => (
              <Link
                key={keyword}
                href={`/search?q=${encodeURIComponent(keyword)}`}
                className="rounded-full border-2 border-line bg-white px-5 py-2 text-lg font-bold text-foreground hover:border-brand hover:bg-brand-soft"
              >
                {keyword}
              </Link>
            ))}
          </div>
        </section>
      )}

      {query && (
        <p className="text-xl text-foreground">
          <strong>&lsquo;{query}&rsquo;</strong> 검색 결과 <strong>{results.length}개</strong>
        </p>
      )}

      {query && results.length === 0 && (
        <p className="rounded-3xl border-2 border-line bg-white px-6 py-5 text-lg leading-8 text-ink-soft">
          찾는 약이 없어요. 약 이름을 다시 확인하거나, 성분 이름(예: 아세트아미노펜)으로 찾아보세요.
        </p>
      )}

      <div className="flex flex-col gap-6">
        {results.map((drug) => (
          <DrugCard key={drug.id} drug={drug} />
        ))}
      </div>
    </main>
  );
}
