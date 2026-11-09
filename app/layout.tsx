import type { Metadata } from "next";
import Link from "next/link";
import Disclaimer from "@/components/Disclaimer";
import HeaderSearch from "@/components/HeaderSearch";
import Logo from "@/components/Logo";
import TextSizeToggle from "@/components/TextSizeToggle";
import { getSiteUrl } from "@/lib/site-url";
import { NAV_LINKS, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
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
        <header className="sticky top-0 z-20 bg-white/95 shadow-[0_1px_0_rgb(17_24_39/0.06)] backdrop-blur">
          <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3">
            <Link href="/" aria-label={`${SITE_NAME} 처음 화면`} className="shrink-0">
              <Logo />
            </Link>
            <HeaderSearch className="mx-auto hidden w-full max-w-md md:flex" />
            <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
              <nav aria-label="주요 메뉴" className="hidden xl:block">
                <ul className="flex items-center">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="rounded-full px-3 py-2 text-base font-bold text-ink-soft hover:text-brand"
                      >
                        {link.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <TextSizeToggle />
            </div>
          </div>
          <div className="px-4 pb-3 md:hidden">
            <HeaderSearch className="w-full" />
          </div>
        </header>

        <div className="flex flex-1 flex-col">{children}</div>

        <footer className="mt-16 bg-foreground text-white">
          <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-12 md:grid-cols-[1fr_1.4fr]">
            <div className="flex flex-col gap-3">
              <span className="text-2xl font-black tracking-tight">
                Nutri<span className="text-accent-bright">Vida</span>
              </span>
              <p className="leading-8 text-white/80">
                생명(Vida)을 위한 영양(Nutri).
                <br />
                나에게 맞는 영양제를 쉽고 크게 알려드려요.
              </p>
              <ul className="flex flex-col gap-1 text-white/80">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="underline-offset-4 hover:text-white hover:underline">
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4 rounded-3xl bg-white/5 p-6 [&_p]:text-white/80 [&_strong]:text-white">
              <Disclaimer />
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-6 text-sm text-white/70 sm:flex-row sm:justify-between">
              <span>© {new Date().getFullYear()} NutriVida · nutrivida.kr</span>
              <span>
                운영: Oh jeong Jin · 문의: jmhojj@gmail.com
              </span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
