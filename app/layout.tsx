import type { Metadata } from "next";
import Link from "next/link";
import Disclaimer from "@/components/Disclaimer";
import SiteHeader from "@/components/SiteHeader";
import { getSiteUrl } from "@/lib/site-url";
import { OPERATOR } from "@/lib/operator";
import { INFO_LINKS, NAV_LINKS, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: `${SITE_NAME} | 맞춤 영양제 추천`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

// 저장된 글자 크기를 첫 화면이 그려지기 전에 적용한다 (새로고침 시 깜빡임 방지).
const TEXT_SIZE_SCRIPT = `(function(){try{if(localStorage.getItem("text-size")==="large")document.documentElement.setAttribute("data-text-size","large")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-text-size="normal" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <meta name="naver-site-verification" content="a49932589d1a66f44fc5960266f887cec16ebbfe" />
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_SCRIPT }} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1111170610142684"
          crossOrigin="anonymous"
        />
        {/* Pretendard 한글 웹폰트. 화면에 쓰인 글자만 내려받는 dynamic-subset 버전. */}
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />

        <div className="flex flex-1 flex-col">{children}</div>

        <footer className="mt-24 border-t border-line bg-surface">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 text-ink-soft md:flex-row md:justify-between">
            <div className="flex flex-col gap-3">
              <span className="text-xl font-bold tracking-tight text-foreground">
                Nutri<span className="text-accent-bright">Vida</span>
              </span>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9rem] font-medium">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-foreground">
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.85rem]">
                {INFO_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={link.href === "/privacy" ? "font-semibold text-foreground hover:underline" : "hover:text-foreground"}>
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="text-[0.8rem] text-ink-soft/80">
                © {new Date().getFullYear()} NutriVida <span aria-hidden>|</span> 운영 {OPERATOR.name}{" "}
                <span aria-hidden>|</span> {OPERATOR.email}
              </p>
            </div>
            <div className="flex max-w-md flex-col gap-2 text-[0.8rem] leading-6 [&_p]:text-ink-soft [&_strong]:text-foreground">
              <Disclaimer />
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
