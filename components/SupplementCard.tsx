import type { Recommendation, SupplementInfo } from "@/lib/schema";

type SupplementCardProps = {
  supplement: SupplementInfo & Partial<Pick<Recommendation, "reason" | "priority">>;
};

const PRIORITY_LABEL = {
  high: "먼저 챙겨보세요",
  medium: "필요하면 더해보세요",
} as const;

export default function SupplementCard({ supplement }: SupplementCardProps) {
  return (
    <article className="relative flex flex-col gap-6 overflow-hidden rounded-[2rem] bg-white p-6 shadow-card sm:p-8">
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-1.5 ${
          supplement.priority === "medium" ? "bg-line" : "bg-gradient-to-r from-brand to-accent-bright"
        }`}
      />
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          {supplement.priority && (
            <span
              className={`rounded-full px-3 py-1 text-base font-bold ${
                supplement.priority === "high" ? "bg-accent text-white" : "bg-line text-foreground"
              }`}
            >
              {PRIORITY_LABEL[supplement.priority]}
            </span>
          )}
          {supplement.category && (
            <span className="rounded-full bg-brand-soft px-3 py-1 text-base font-bold text-brand">
              {supplement.category}
            </span>
          )}
        </div>
        <h3 className="text-2xl font-black text-foreground">{supplement.name}</h3>
      </header>

      {supplement.reason && (
        <p className="rounded-2xl border-l-4 border-brand bg-brand-soft px-5 py-4 text-lg font-semibold leading-8 text-brand-dark">
          💡 {supplement.reason}
        </p>
      )}

      <InfoList icon="✅" title="이런 데 도움이 돼요" items={supplement.effects} />

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-background px-5 py-4">
          <h4 className="text-lg font-black text-foreground">📏 하루 섭취량</h4>
          <p className="mt-1 text-lg leading-8 text-foreground">{supplement.dailyIntake}</p>
        </section>
        <section className="rounded-2xl bg-background px-5 py-4">
          <h4 className="text-lg font-black text-foreground">💧 이렇게 드세요</h4>
          <p className="mt-1 text-lg leading-8 text-foreground">{supplement.howToTake}</p>
        </section>
      </div>

      {supplement.cautions.length > 0 && (
        <section className="rounded-2xl bg-danger-soft px-5 py-4">
          <h4 className="text-xl font-black text-danger">❗ 꼭 확인하세요</h4>
          <ul className="mt-2 list-disc space-y-2 pl-6 text-lg leading-8 text-foreground">
            {supplement.cautions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function InfoList({ icon, title, items }: { icon: string; title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className="text-xl font-black text-foreground">
        {icon} {title}
      </h4>
      <ul className="mt-2 list-disc space-y-2 pl-6 text-lg leading-8 text-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
