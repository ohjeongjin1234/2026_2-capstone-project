import Link from "next/link";
import ProductList from "./ProductList";
import type { Recommendation, SupplementInfo } from "@/lib/schema";

type SupplementCardProps = {
  supplement: SupplementInfo & Partial<Pick<Recommendation, "reason" | "priority">>;
  // 추천 결과에서 몇 번째 추천인지. 검색·책상 화면에서는 없다.
  rank?: number;
  // 영양제 상세 페이지 주소. 있으면 카드 아래에 '자세히 보기' 링크를 보여준다.
  href?: string;
  // 3D 책상에서 이 영양제를 바로 집는 주소. 추천 이유를 몸 그림으로 확인하게 이어준다.
  deskHref?: string;
  // 영양제 백과 id. 있으면 카드 아래에 판매 상품(네이버 쇼핑)을 불러와 보여준다.
  shopId?: string;
};

const PRIORITY_LABEL = {
  high: "먼저 챙겨보세요",
  medium: "필요하면 더해보세요",
} as const;

export default function SupplementCard({ supplement, rank, href, deskHref, shopId }: SupplementCardProps) {
  return (
    <article className="flex flex-col gap-5 rounded-3xl border border-line/80 bg-white p-6 sm:p-7">
      <header className="flex items-start gap-4">
        {rank !== undefined && (
          <span
            aria-label={`${rank}번째 추천`}
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold tabular-nums ${
              supplement.priority === "medium" ? "bg-surface text-ink-soft" : "bg-brand-bright text-white"
            }`}
          >
            {rank}
          </span>
        )}
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            {supplement.priority && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${
                  supplement.priority === "high" ? "bg-mint text-brand" : "bg-surface text-ink-soft"
                }`}
              >
                {PRIORITY_LABEL[supplement.priority]}
              </span>
            )}
            {supplement.category && (
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-sm font-medium text-ink-soft">
                {supplement.category}
              </span>
            )}
          </div>
          <h3 className="text-[1.4rem] font-bold tracking-tight text-foreground">{supplement.name}</h3>
        </div>
      </header>

      {supplement.reason && (
        <p className="rounded-2xl bg-mint px-5 py-4 text-base leading-7 font-medium text-brand-dark">
          {supplement.reason}
        </p>
      )}

      {supplement.effects.length > 0 && (
        <section>
          <h4 className="text-base font-semibold text-foreground">이런 데 도움이 돼요</h4>
          <ul className="mt-2 flex flex-col gap-1.5">
            {supplement.effects.map((item) => (
              <li key={item} className="flex gap-2.5 text-base leading-7 text-ink-soft">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-bright" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-surface px-5 py-4">
          <dt className="text-sm font-medium text-ink-soft">하루 섭취량</dt>
          <dd className="mt-1 text-base leading-7 text-foreground">{supplement.dailyIntake}</dd>
        </div>
        <div className="rounded-2xl bg-surface px-5 py-4">
          <dt className="text-sm font-medium text-ink-soft">이렇게 드세요</dt>
          <dd className="mt-1 text-base leading-7 text-foreground">{supplement.howToTake}</dd>
        </div>
      </dl>

      {supplement.cautions.length > 0 && (
        <section className="rounded-2xl bg-danger-soft px-5 py-4">
          <h4 className="text-base font-semibold text-danger">꼭 확인하세요</h4>
          <ul className="mt-2 flex flex-col gap-1.5">
            {supplement.cautions.map((item) => (
              <li key={item} className="flex gap-2.5 text-base leading-7 text-foreground">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-danger" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {shopId && <ProductList id={shopId} name={supplement.name.split(" (")[0]} />}

      {(href || deskHref) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {deskHref && (
            <Link
              href={deskHref}
              className="flex h-12 items-center gap-2 rounded-2xl bg-mint px-5 text-base font-semibold text-brand hover:bg-brand-soft"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z M4 7.5 12 12l8-4.5M12 12v9" strokeLinejoin="round" />
              </svg>
              3D로 먹어 보고 몸 어디에 좋은지 보기
            </Link>
          )}
          {href && (
            <Link href={href} className="text-base font-semibold text-brand underline-offset-4 hover:underline">
              {supplement.name} 자세히 보기 →
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
