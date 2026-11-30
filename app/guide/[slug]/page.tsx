import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Disclaimer from "@/components/Disclaimer";
import ProductList from "@/components/ProductList";
import { GUIDES, formatDate, getGuide, type GuideBlock } from "@/lib/guides";
import { getAllSupplements } from "@/lib/supplement-db";
import { getSupplementDetail } from "@/lib/supplement-details";

// 가이드 글은 빌드할 때 모두 만들어 두고, 목록에 없는 주소는 404로 보낸다.
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guide/${guide.slug}` },
    // 자체 openGraph를 지정하면 app/opengraph-image가 상속되지 않으므로 공유 이미지를 직접 넣는다.
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.summary,
      modifiedTime: guide.updated,
      images: "/opengraph-image",
    },
    twitter: { card: "summary_large_image", images: "/opengraph-image" },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const others = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);
  // 이 글을 '함께 읽어보세요'로 연결해 둔 영양제 상세 페이지
  const allSupplements = await getAllSupplements();
  const relatedSupplements = allSupplements.filter((s) => getSupplementDetail(s.id)?.guides.includes(guide.slug));

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pt-10 pb-8 sm:pt-14">
      <nav aria-label="위치" className="text-[0.95rem] font-medium text-ink-soft">
        <Link href="/guide" className="-my-3.5 inline-block py-3.5 hover:text-brand hover:underline">
          영양제 상식
        </Link>
      </nav>

      <article className="mt-4">
        <header className="border-b border-line pb-8">
          <h1 className="text-[1.9rem] leading-snug font-bold tracking-tight sm:text-[2.2rem]">{guide.title}</h1>
          <p className="mt-4 text-[1.05rem] leading-8 text-ink-soft">{guide.summary}</p>
          <p className="mt-5 text-[0.95rem] text-ink-soft">
            글 nutrivida <span aria-hidden>|</span> {formatDate(guide.updated)} 수정 <span aria-hidden>|</span>{" "}
            {guide.minutes}분 읽기
          </p>
        </header>

        <div className="flex flex-col gap-10 pt-8">
          {guide.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-[1.3rem] leading-snug font-bold tracking-tight">{section.heading}</h2>
              <div className="mt-4 flex flex-col gap-4">
                {section.blocks.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* 글에 나온 영양제의 실제 판매 상품. 너무 길어지지 않게 두 가지까지만. */}
        {relatedSupplements.length > 0 && (
          <div className="mt-12 flex flex-col gap-8">
            {relatedSupplements.slice(0, 2).map((s) => (
              <ProductList key={s.id} id={s.id} name={s.name.split(" (")[0]} />
            ))}
          </div>
        )}

        <footer className="mt-12 flex flex-col gap-6 border-t border-line pt-8">
          <div>
            <h2 className="text-base font-bold">참고한 자료</h2>
            <ul className="mt-2 flex flex-col gap-1 text-[0.95rem] leading-7 text-ink-soft">
              {guide.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </div>
          <div className="text-[0.95rem] leading-7">
            <Disclaimer />
          </div>
          <Link
            href={guide.next.href}
            className="flex h-14 items-center justify-center rounded-2xl bg-brand px-6 text-lg font-semibold text-white hover:bg-brand-dark"
          >
            {guide.next.label}
          </Link>
        </footer>
      </article>

      {relatedSupplements.length > 0 && (
        <aside aria-labelledby="related-supplements" className="mt-16">
          <h2 id="related-supplements" className="text-lg font-bold">
            이 글에 나온 영양제 자세히 보기
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {relatedSupplements.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/supplements/${s.id}`}
                  className="block rounded-full border border-line bg-white px-4 py-2 font-semibold hover:border-brand hover:text-brand"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      <aside aria-labelledby="more-guides" className="mt-16">
        <h2 id="more-guides" className="text-lg font-bold">
          함께 읽어보세요
        </h2>
        <ul className="mt-3 border-t border-line">
          {others.map((other) => (
            <li key={other.slug} className="border-b border-line">
              <Link href={`/guide/${other.slug}`} className="block py-4 text-[1.02rem] font-semibold hover:text-brand">
                {other.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "p":
      return <p className="text-[1.05rem] leading-8 text-foreground">{block.text}</p>;
    case "list":
      return (
        <ul className="flex flex-col gap-2.5">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-[1.05rem] leading-8">
              <span aria-hidden className="mt-3.5 size-1.5 shrink-0 rounded-full bg-brand-bright" />
              {item}
            </li>
          ))}
        </ul>
      );
    case "note":
      return (
        <p className="rounded-2xl bg-caution-soft px-5 py-4 text-[0.98rem] leading-7 text-foreground">{block.text}</p>
      );
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.98rem] leading-7">
            <thead>
              <tr className="border-b-2 border-foreground/80">
                <th className="py-2.5 pr-4 font-semibold whitespace-nowrap">{block.head[0]}</th>
                <th className="py-2.5 font-semibold">{block.head[1]}</th>
              </tr>
            </thead>
            <tbody>
              {block.rows.map(([a, b]) => (
                <tr key={a} className="border-b border-line align-top">
                  <td className="py-3 pr-4 font-semibold">{a}</td>
                  <td className="py-3 text-ink-soft">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
