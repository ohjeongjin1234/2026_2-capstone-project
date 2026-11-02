import type { DrugInfo } from "@/lib/schema";

type DrugCardProps = {
  drug: Omit<DrugInfo, "prescribedDosage" | "confidence"> &
    Partial<Pick<DrugInfo, "prescribedDosage" | "confidence">>;
};

const CONFIDENCE_NOTE = {
  high: null,
  medium: "약 이름 일부를 추측했어요. 봉투에 적힌 이름과 같은지 확인해 주세요.",
  low: "약 이름이 잘 보이지 않았어요. 봉투와 꼭 비교하고, 약국에 확인해 주세요.",
} as const;

export default function DrugCard({ drug }: DrugCardProps) {
  const confidenceNote = drug.confidence ? CONFIDENCE_NOTE[drug.confidence] : null;

  return (
    <article className="flex flex-col gap-6 rounded-3xl border-2 border-line bg-white p-6">
      <header className="flex flex-col gap-2">
        {drug.category && (
          <span className="self-start rounded-full bg-brand-soft px-3 py-1 text-base font-bold text-brand">
            {drug.category}
          </span>
        )}
        <h3 className="text-2xl font-black text-foreground">{drug.name}</h3>
        {drug.ingredient && <p className="text-lg text-ink-soft">성분: {drug.ingredient}</p>}
      </header>

      {confidenceNote && (
        <p className="rounded-2xl border-2 border-caution/30 bg-caution-soft px-4 py-3 text-lg font-semibold text-caution">
          ⚠️ {confidenceNote}
        </p>
      )}

      {drug.prescribedDosage && (
        <div className="rounded-2xl bg-brand px-5 py-4 text-white">
          <div className="text-base font-bold opacity-90">처방받은 복용량</div>
          <div className="mt-1 text-2xl font-black">{drug.prescribedDosage}</div>
        </div>
      )}

      <InfoList icon="✅" title="이런 효과가 있어요" items={drug.effects} />
      <InfoList icon="🔔" title="이런 부작용이 있을 수 있어요" items={drug.sideEffects} />

      <section>
        <h4 className="text-xl font-black text-foreground">💧 이렇게 드세요</h4>
        <p className="mt-2 text-lg leading-8 text-foreground">{drug.howToTake}</p>
      </section>

      {drug.precautions.length > 0 && (
        <section className="rounded-2xl bg-danger-soft px-5 py-4">
          <h4 className="text-xl font-black text-danger">❗ 꼭 지켜주세요</h4>
          <ul className="mt-2 list-disc space-y-2 pl-6 text-lg leading-8 text-foreground">
            {drug.precautions.map((item) => (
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
