import Link from "next/link";
import RecommendForm from "@/components/RecommendForm";
import { SERVICES, type Service } from "@/lib/site";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-4xl font-black leading-snug text-foreground">
          나에게 필요한 영양제,
          <br />
          <span className="text-brand">쉽고 크게 골라드려요</span>
        </h1>
        <p className="text-xl leading-9 text-ink-soft">
          나이와 건강 고민만 고르면 어떤 영양제를, 어떻게 먹으면 좋은지 알려드려요.
        </p>
      </section>

      <nav aria-label="서비스 메뉴">
        <ul className="grid gap-4 sm:grid-cols-3">
          {SERVICES.map((service) => (
            <li key={service.title}>
              <ServiceTile service={service} />
            </li>
          ))}
        </ul>
      </nav>

      <RecommendForm />
    </main>
  );
}

function ServiceTile({ service }: { service: Service }) {
  const comingSoon = !service.href;
  const body = (
    <>
      <span aria-hidden className="text-4xl">
        {service.icon}
      </span>
      <span className="flex flex-col items-start">
        {comingSoon && (
          <span className="mb-1 rounded-full bg-line px-3 py-0.5 text-sm font-bold text-ink-soft">
            준비 중
          </span>
        )}
        <span className="text-xl font-black">{service.title}</span>
        <span className="text-base text-ink-soft">{service.description}</span>
      </span>
    </>
  );

  if (!service.href) {
    return (
      <div
        aria-disabled
        className="flex h-full items-center gap-4 rounded-3xl border-2 border-dashed sm:flex-col sm:items-start sm:gap-3 border-line bg-white/60 p-5 text-foreground/60"
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={service.href}
      className="flex h-full items-center gap-4 rounded-3xl border-2 border-line bg-white sm:flex-col sm:items-start sm:gap-3 p-5 text-foreground transition-colors hover:border-brand hover:bg-brand-soft"
    >
      {body}
    </Link>
  );
}
