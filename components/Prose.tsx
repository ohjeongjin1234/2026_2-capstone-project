// 소개·문의·개인정보처리방침처럼 글로 된 페이지의 공통 틀.
export function ProsePage({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 pt-12 pb-8 sm:pt-16">
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">{title}</h1>
      {lead && <p className="mt-4 text-[1.05rem] leading-8 text-ink-soft">{lead}</p>}
      <div className="mt-10 flex flex-col gap-10">{children}</div>
    </main>
  );
}

export function ProseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-line pt-8 [&_p]:text-[1.02rem] [&_p]:leading-8">
      <h2 className="text-[1.25rem] font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-[1.02rem] leading-8">
          <span aria-hidden className="mt-3.5 size-1.5 shrink-0 rounded-full bg-brand-bright" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
