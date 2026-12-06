import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Disclaimer from "@/components/Disclaimer";
import ProductList from "@/components/ProductList";
import { hasBottleStyle } from "@/components/desk/bottle-styles";
import { GUIDES, formatDate } from "@/lib/guides";
import { CONCERNS } from "@/lib/schema";
import { getAllSupplements, getSupplement } from "@/lib/supplement-db";
import { getSupplementDetail } from "@/lib/supplement-details";
import { getSupplementPhoto } from "@/lib/supplement-photos";
import { getSiteUrl } from "@/lib/site-url";
import { SITE_NAME } from "@/lib/site";

// 영양제 상세 페이지는 빌드할 때 모두 만들어 두고, 목록에 없는 주소는 404로 보낸다.
export const dynamicParams = false;

export async function generateStaticParams() {
  const supplements = await getAllSupplements();
  return supplements.filter((s) => getSupplementDetail(s.id)).map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const supplement = await getSupplement(id);
  const detail = getSupplementDetail(id);
  if (!supplement || !detail) return {};
  const title = `${supplement.name} 효능, 하루 섭취량, 주의사항`;
  // 실물 사진이 있으면 공유 이미지로 쓰고, 없으면 사이트 기본 공유 이미지를 쓴다.
  const shareImage = getSupplementPhoto(id)?.src ?? "/opengraph-image";
  return {
    title,
    description: detail.summary,
    alternates: { canonical: `/supplements/${id}` },
    // 자체 openGraph를 지정하면 app/opengraph-image가 상속되지 않으므로 공유 이미지를 직접 넣는다.
    openGraph: { type: "article", title, description: detail.summary, modifiedTime: detail.updated, images: shareImage },
    twitter: { card: "summary_large_image", images: shareImage },
  };
}

// 섹션 제목: 본문보다 확실히 크게, 왼쪽 초록 막대로 새 섹션이 시작되는 곳이 눈에 띄게 한다.
const h2Class = "border-l-4 border-brand-bright pl-3 text-[1.45rem] leading-snug font-bold tracking-tight";
const pClass = "text-[1.05rem] leading-8 text-foreground";

function Dots({ items, tone = "brand" }: { items: string[]; tone?: "brand" | "danger" }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[1.05rem] leading-8">
          <span
            aria-hidden
            className={`mt-3.5 size-1.5 shrink-0 rounded-full ${tone === "danger" ? "bg-danger" : "bg-brand-bright"}`}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function SupplementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supplement = await getSupplement(id);
  const detail = getSupplementDetail(id);
  if (!supplement || !detail) notFound();

  const photo = getSupplementPhoto(id);
  const concernLabels =supplement.concerns.map((c) => CONCERNS.find((x) => x.id === c)!.label);
  const relatedGuides = detail.guides
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter((g): g is (typeof GUIDES)[number] => Boolean(g));
  const others = (await getAllSupplements()).filter(
    (s) => s.id !== id && s.concerns.some((c) => supplement.concerns.includes(c)) && getSupplementDetail(s.id),
  );

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/supplements/${id}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `${supplement.name} 효능, 하루 섭취량, 주의사항`,
      description: detail.summary,
      dateModified: detail.updated,
      mainEntityOfPage: pageUrl,
      author: { "@type": "Organization", name: SITE_NAME, url: siteUrl },
      publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: detail.faq.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-5 pt-10 pb-8 sm:pt-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="위치" className="text-[0.95rem] font-medium text-ink-soft">
        <Link href="/supplements" className="-my-3.5 inline-block py-3.5 hover:text-brand hover:underline">
          영양제 백과
        </Link>
        <span aria-hidden> › </span>
        <span>{supplement.category}</span>
      </nav>

      <article className="mt-4">
        <header className="border-b border-line pb-8">
          {photo && (
            <figure className="mb-7">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface">
                <Image
                  src={photo.src}
                  alt={`${supplement.name} 영양제`}
                  fill
                  priority
                  sizes="(min-width: 672px) 632px, 100vw"
                  className="object-cover"
                />
              </div>
              {photo.credit && <figcaption className="mt-2 text-sm text-ink-soft">{photo.credit}</figcaption>}
            </figure>
          )}
          <h1 className="text-[1.9rem] leading-snug font-bold tracking-tight sm:text-[2.2rem]">{supplement.name}</h1>
          <p className="mt-4 text-[1.05rem] leading-8 text-ink-soft">{detail.summary}</p>
          {concernLabels.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {concernLabels.map((label) => (
                <li key={label} className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-brand">
                  {label}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 text-[0.95rem] text-ink-soft">
            글 nutrivida <span aria-hidden>|</span> {formatDate(detail.updated)} 수정
          </p>
          {hasBottleStyle(id) && (
            <Link
              href={`/desk?pick=${id}`}
              className="mt-5 inline-flex h-12 items-center rounded-2xl bg-mint px-5 text-base font-semibold text-brand hover:bg-brand-soft"
            >
              3D로 먹어 보고 몸 어디에 좋은지 보기 →
            </Link>
          )}
        </header>

        {/* 한눈에 보기: 대부분이 찾는 '얼마나, 언제, 무엇을 조심' 세 가지를 글 맨 앞에 모은다. */}
        <section aria-labelledby="at-a-glance" className="mt-8 rounded-3xl bg-mint px-6 py-6">
          <h2 id="at-a-glance" className="text-[1.2rem] font-bold text-brand-dark">
            한눈에 보기
          </h2>
          <dl className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
              <dt className="shrink-0 text-base font-bold text-brand sm:w-28">하루 얼마나</dt>
              <dd className="text-[1.05rem] leading-7 font-semibold">{supplement.dailyIntake}</dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
              <dt className="shrink-0 text-base font-bold text-brand sm:w-28">언제 먹나요</dt>
              <dd className="text-[1.05rem] leading-7">{supplement.howToTake}</dd>
            </div>
            {supplement.cautions.length > 0 && (
              <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
                <dt className="shrink-0 text-base font-bold text-danger sm:w-28">꼭 주의</dt>
                <dd className="text-[1.05rem] leading-7">{supplement.cautions[0]}</dd>
              </div>
            )}
          </dl>
        </section>

        <div className="flex flex-col gap-14 pt-12">
          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>{supplement.name}, 어떤 영양제인가요</h2>
            {detail.intro.map((text) => (
              <p key={text} className={pClass}>
                {text}
              </p>
            ))}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>식약처가 인정한 기능성</h2>
            <Dots items={supplement.effects} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>이런 분께 필요할 수 있어요</h2>
            <Dots items={detail.whoNeeds} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>하루 얼마나 먹어야 하나요</h2>
            <p className={pClass}>
              영양제로 먹을 때 일반적인 양은 <strong>{supplement.dailyIntake}</strong>예요.
            </p>
            {detail.intakeTable && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[0.98rem] leading-7">
                  <thead>
                    <tr className="border-b-2 border-foreground/80">
                      <th className="py-2.5 pr-4 font-semibold whitespace-nowrap">{detail.intakeTable.head[0]}</th>
                      <th className="py-2.5 font-semibold">{detail.intakeTable.head[1]}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.intakeTable.rows.map(([a, b]) => (
                      <tr key={a} className="border-b border-line align-top">
                        <td className="py-3 pr-4 font-semibold">{a}</td>
                        <td className="py-3 text-ink-soft">{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {detail.intakeTable?.note && (
              <p className="rounded-2xl bg-caution-soft px-5 py-4 text-[0.98rem] leading-7">{detail.intakeTable.note}</p>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>언제, 어떻게 먹나요</h2>
            <p className={pClass}>{supplement.howToTake}</p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>음식으로 먼저 챙겨 보세요</h2>
            <Dots items={detail.foods} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>제품 고를 때 확인할 것</h2>
            <Dots items={detail.choosing} />
            {/* 판매 상품은 가격이 자주 바뀌어 페이지를 열 때 불러온다. 키가 없으면 보이지 않는다. */}
            <ProductList id={supplement.id} name={supplement.name.split(" (")[0]} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>함께 먹을 때 주의할 약과 영양제</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[0.98rem] leading-7">
                <thead>
                  <tr className="border-b-2 border-foreground/80">
                    <th className="py-2.5 pr-4 font-semibold whitespace-nowrap">함께 먹는 것</th>
                    <th className="py-2.5 font-semibold">알아둘 점</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.interactions.map((row) => (
                    <tr key={row.with} className="border-b border-line align-top">
                      <td className="py-3 pr-4 font-semibold">{row.with}</td>
                      <td className="py-3 text-ink-soft">{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-2xl bg-danger-soft px-5 py-5">
            <h2 className="text-[1.15rem] font-bold text-danger">꼭 확인하세요</h2>
            <Dots items={supplement.cautions} tone="danger" />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className={h2Class}>자주 묻는 질문</h2>
            <dl className="flex flex-col divide-y divide-line border-y border-line">
              {detail.faq.map(({ q, a }) => (
                <div key={q} className="py-5">
                  <dt className="text-[1.05rem] font-bold">Q. {q}</dt>
                  <dd className="mt-2 text-[1.02rem] leading-8 text-ink-soft">{a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <footer className="mt-12 flex flex-col gap-6 border-t border-line pt-8">
          <div>
            <h2 className="text-base font-bold">참고한 자료</h2>
            <ul className="mt-2 flex flex-col gap-1 text-[0.95rem] leading-7 text-ink-soft">
              {detail.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ul>
          </div>
          <div className="text-[0.95rem] leading-7">
            <Disclaimer />
          </div>
          <Link
            href="/recommend"
            className="flex h-14 items-center justify-center rounded-2xl bg-brand px-6 text-lg font-semibold text-white hover:bg-brand-dark"
          >
            나에게 맞는 영양제 추천받기
          </Link>
        </footer>
      </article>

      {relatedGuides.length > 0 && (
        <aside aria-labelledby="related-guides" className="mt-16">
          <h2 id="related-guides" className="text-lg font-bold">
            함께 읽어보세요
          </h2>
          <ul className="mt-3 border-t border-line">
            {relatedGuides.map((guide) => (
              <li key={guide.slug} className="border-b border-line">
                <Link href={`/guide/${guide.slug}`} className="block py-4 text-[1.02rem] font-semibold hover:text-brand">
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {others.length > 0 && (
        <aside aria-labelledby="related-supplements" className="mt-12">
          <h2 id="related-supplements" className="text-lg font-bold">
            비슷한 고민의 영양제
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map((other) => (
              <li key={other.id}>
                <Link
                  href={`/supplements/${other.id}`}
                  className="block rounded-full border border-line bg-white px-4 py-2 font-semibold hover:border-brand hover:text-brand"
                >
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </main>
  );
}
