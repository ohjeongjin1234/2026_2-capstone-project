import Link from "next/link";
import PrescriptionScanner from "@/components/PrescriptionScanner";
import SearchForm from "@/components/SearchForm";
import { SERVICES, type Service } from "@/lib/site";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-4xl font-black leading-snug text-foreground">
          내가 먹는 약,
          <br />
          <span className="text-brand">쉽고 크게 알려드려요</span>
        </h1>
        <p className="text-xl leading-9 text-ink-soft">
          약봉투 사진 한 장이면 어떤 약인지, 어떻게 먹어야 하는지 알 수 있어요.
        </p>
      </section>

      <nav aria-label="서비스 메뉴">
        <ul className="grid gap-4 sm:grid-cols-2">
          {SERVICES.map((service) => (
            <li key={service.title}>
              <ServiceTile service={service} />
            </li>
          ))}
        </ul>
      </nav>

      <PrescriptionScanner />

      <section className="flex flex-col gap-4">
        <h2 className="text-3xl font-black text-foreground">약 이름으로 찾기</h2>
        <p className="text-lg text-ink-soft">약 이름, 성분, 증상 중 아는 것을 입력하세요.</p>
        <SearchForm />
      </section>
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
        className="flex h-full items-center gap-4 rounded-3xl border-2 border-dashed border-line bg-white/60 p-5 text-foreground/60"
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={service.href}
      className="flex h-full items-center gap-4 rounded-3xl border-2 border-line bg-white p-5 text-foreground transition-colors hover:border-brand hover:bg-brand-soft"
    >
      {body}
    </Link>
  );
}
