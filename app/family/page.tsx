import type { Metadata } from "next";
import { ProsePage } from "@/components/Prose";
import { FAMILY_SITES } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAMILY SITE",
  description: "nutrivida와 함께하는 친구 사이트를 소개합니다.",
  alternates: { canonical: "/family" },
};

export default function FamilyPage() {
  return (
    <ProsePage title="FAMILY SITE" lead="nutrivida와 함께하는 친구 사이트예요. 카드를 누르면 새 탭에서 열립니다.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {FAMILY_SITES.map((site) => (
          <li key={site.href}>
            <a
              href={site.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-28 flex-col justify-between gap-3 rounded-3xl border border-line/80 bg-white p-6 transition-colors hover:border-brand-bright"
            >
              <span className="text-[1.25rem] font-bold tracking-tight text-foreground">{site.name}</span>
              <span className="text-base font-semibold text-brand">
                {site.href} <span aria-hidden>↗</span>
                <span className="sr-only">(새 탭에서 열림)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </ProsePage>
  );
}
