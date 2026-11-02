import Link from "next/link";
import HeroArt from "@/components/HeroArt";
import RecommendForm from "@/components/RecommendForm";
import { SERVICES, type Service } from "@/lib/site";

const TRUST_POINTS = [
  { title: "식약처 기능성 기준", description: "인정된 기능성 수준의 정보만 알려드려요" },
  { title: "먹는 약까지 고려", description: "함께 먹으면 안 되는 조합을 걸러드려요" },
  { title: "개인정보 저장 안 함", description: "입력한 내용은 추천에만 쓰고 바로 지워요" },
];

export default function Home() {
  return (
    <main className="flex flex-col gap-16">
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft to-background">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-8 px-4 pt-12 pb-16 md:grid-cols-[1.2fr_1fr] md:pt-16">
          <div className="flex flex-col gap-6">
            <span className="self-start rounded-full bg-white px-4 py-1.5 text-base font-bold text-brand shadow-card">
              <span aria-hidden className="mr-1 inline-block size-2 rounded-full bg-accent-bright align-middle" />
              AI 맞춤 영양제 추천
            </span>
            <h1 className="text-4xl leading-tight font-black tracking-tight text-foreground sm:text-5xl sm:leading-tight">
              나에게 꼭 맞는 영양제,
              <br />
              <span className="text-brand">NutriVida</span>가 골라드려요
            </h1>
            <p className="text-xl leading-9 text-ink-soft">
              나이와 건강 고민만 고르면 어떤 영양제를, 언제, 어떻게 먹으면 좋은지 쉽고 크게 알려드려요.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="#recommend"
                className="flex h-16 items-center justify-center rounded-2xl bg-accent px-8 text-xl font-black text-white shadow-card hover:bg-accent-dark"
              >
                내 영양제 찾기 →
              </Link>
              <Link
                href="/search"
                className="flex h-16 items-center justify-center rounded-2xl border-2 border-brand bg-white px-8 text-xl font-bold text-brand hover:bg-brand-soft"
              >
                영양제 검색하기
              </Link>
            </div>
          </div>
          <HeroArt className="mx-auto hidden w-full max-w-sm md:block" />
        </div>
      </section>

      <section aria-label="NutriVida의 약속" className="relative mx-auto -mt-20 w-full max-w-5xl px-4">
        <ul className="grid gap-4 rounded-3xl bg-white p-6 shadow-card sm:grid-cols-3">
          {TRUST_POINTS.map((point) => (
            <li key={point.title} className="flex gap-3">
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-black text-white"
              >
                ✓
              </span>
              <span className="flex flex-col">
                <strong className="text-lg font-black text-foreground">{point.title}</strong>
                <span className="text-base leading-7 text-ink-soft">{point.description}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label="서비스 메뉴" className="mx-auto w-full max-w-5xl px-4">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => (
            <li key={service.title}>
              <ServiceTile service={service} />
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto w-full max-w-3xl px-4">
        <RecommendForm />
      </div>
    </main>
  );
}

function ServiceTile({ service }: { service: Service }) {
  const comingSoon = !service.href;
  const body = (
    <>
      <span
        aria-hidden
        className={`flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl ${
          comingSoon ? "bg-line/60" : "bg-brand-soft"
        }`}
      >
        {service.icon}
      </span>
      <span className="flex flex-col items-start">
        {comingSoon && (
          <span className="mb-1 rounded-full bg-line px-3 py-0.5 text-sm font-bold text-ink-soft">
            준비 중
          </span>
        )}
        <span className="text-xl font-black">{service.title}</span>
        <span className="text-base leading-7 text-ink-soft">{service.description}</span>
      </span>
    </>
  );

  if (!service.href) {
    return (
      <div
        aria-disabled
        className="flex h-full items-center gap-4 rounded-3xl border-2 border-dashed border-line bg-white/60 p-5 text-foreground/60 sm:flex-col sm:items-start sm:gap-3"
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={service.href}
      className="group flex h-full items-center gap-4 rounded-3xl border-2 border-transparent bg-white p-5 text-foreground shadow-card transition hover:-translate-y-0.5 hover:border-brand sm:flex-col sm:items-start sm:gap-3"
    >
      {body}
    </Link>
  );
}
