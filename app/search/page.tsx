import type { Metadata } from "next";
import Link from "next/link";
import SearchForm from "@/components/SearchForm";
import SupplementCard from "@/components/SupplementCard";
import { POPULAR_KEYWORDS, searchSupplements } from "@/lib/supplement-db";

export async function generateMetadata(props: PageProps<"/search">): Promise<Metadata> {
  const { q } = await props.searchParams;
  return {
    title: "영양제 찾기",
    description: "영양제 이름이나 피로, 눈 건강 같은 건강 고민으로 효능, 하루 섭취량, 주의사항을 찾아보세요.",
    alternates: { canonical: "/search" },
    // 검색어가 붙은 결과 페이지는 상세 페이지와 내용이 겹치므로 색인하지 않는다.
    ...(q ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function SearchPage(props: PageProps<"/search">) {
  const { q } = await props.searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const results = await searchSupplements(query);

  return (
    <main className="flex flex-col gap-8">
      <section className="bg-gradient-to-b from-brand-soft to-background">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-10 pb-8">
          <Link href="/" className="self-start text-lg font-bold text-brand underline underline-offset-4">
            ← 처음 화면으로
          </Link>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">영양제 찾기</h1>
          <p className="-mt-2 text-xl leading-9 text-ink-soft">영양제 이름이나 건강 고민으로 찾아보세요.</p>
          <SearchForm defaultValue={query} />
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4">
        {!query && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-foreground">많이 찾는 영양제</h2>
            <div className="flex flex-wrap gap-3">
              {POPULAR_KEYWORDS.map((keyword) => (
                <Link
                  key={keyword}
                  href={`/search?q=${encodeURIComponent(keyword)}`}
                  className="rounded-full border-2 border-transparent bg-white px-5 py-2 text-lg font-bold text-foreground shadow-card hover:border-brand hover:text-brand"
                >
                  # {keyword}
                </Link>
              ))}
            </div>
          </section>
        )}

        {query && (
          <p className="text-xl text-foreground">
            <strong>&lsquo;{query}&rsquo;</strong> 검색 결과{" "}
            <strong className="text-brand">{results.length}개</strong>
          </p>
        )}

        {query && results.length === 0 && (
          <p className="rounded-3xl bg-white px-6 py-5 text-lg leading-8 text-ink-soft shadow-card">
            찾는 영양제가 없어요. 성분 이름(예: 비타민D)이나 건강 고민(예: 피로, 눈 건강)으로 찾아보세요.
          </p>
        )}

        <div className="flex flex-col gap-6">
          {results.map((supplement) => (
            <SupplementCard key={supplement.id} supplement={supplement} href={`/supplements/${supplement.id}`} />
          ))}
        </div>
      </div>
    </main>
  );
}
