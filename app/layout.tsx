import type { Metadata } from "next";
import Link from "next/link";
import Disclaimer from "@/components/Disclaimer";
import SiteHeader from "@/components/SiteHeader";
import { getSiteUrl } from "@/lib/site-url";
import { OPERATOR } from "@/lib/operator";
import { FAMILY_SITES, INFO_LINKS, NAV_LINKS, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: `${SITE_NAME} | 맞춤 영양제 추천`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, locale: "ko_KR", type: "website" },
  // 공유 미리보기를 작은 썸네일 대신 큰 이미지로 보여준다. 이미지는 app/opengraph-image.tsx.
  twitter: { card: "summary_large_image" },
};

// 구글 검색 결과에 "nutrivida.kr" 대신 사이트 이름이 뜨도록 알려준다.
const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "nutrivida",
  alternateName: ["뉴트리비다", SITE_NAME],
  url: getSiteUrl(),
};

// Google 태그 (GTM-MMS3Z76V). dataLayer를 준비한다.
const GOOGLE_TAG_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`;

// 저장된 글자 크기를 첫 화면이 그려지기 전에 적용한다 (새로고침 시 깜빡임 방지).
const TEXT_SIZE_SCRIPT = `(function(){try{if(localStorage.getItem("text-size")==="large")document.documentElement.setAttribute("data-text-size","large")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-text-size="normal" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <meta name="naver-site-verification" content="a49932589d1a66f44fc5960266f887cec16ebbfe" />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MMS3Z76V" />
        <script dangerouslySetInnerHTML={{ __html: GOOGLE_TAG_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }} />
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
        {/* 키보드·화면 낭독기 사용자가 헤더를 건너뛰고 바로 본문으로 갈 수 있게 한다. 포커스될 때만 보인다. */}
        <a
          href="#main-content"
          className="sr-only rounded-xl bg-brand px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          본문으로 바로가기
        </a>
        <SiteHeader />

        <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          {children}
        </div>

        <footer className="mt-24 border-t border-line bg-surface print:hidden">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 text-ink-soft md:flex-row md:justify-between">
            <div className="flex flex-col gap-3">
              <span className="text-xl font-bold tracking-tight text-foreground">
                nutri<span className="text-accent-bright">vida</span>
              </span>
              <ul className="flex flex-wrap gap-x-5 text-base font-medium">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-foreground">
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="flex flex-wrap gap-x-5 text-[0.95rem]">
                {INFO_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`inline-flex min-h-11 items-center ${link.href === "/privacy" ? "font-semibold text-foreground hover:underline" : "hover:text-foreground"}`}
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
              {/* 친구 사이트 목록. <details>는 접혀 있어도 링크가 HTML에 그대로 남는다. */}
              <details className="text-[0.95rem]">
                <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold hover:text-foreground">
                  친구 사이트 목록 펼치기
                </summary>
                <ul className="flex flex-wrap gap-x-5">
                  {FAMILY_SITES.map((site) => (
                    <li key={site.href}>
                      <a
                        href={site.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center hover:text-foreground"
                      >
                        {site.name}
                        <span className="sr-only"> (새 탭에서 열림)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
              <p className="text-sm text-ink-soft">
                © {new Date().getFullYear()} nutrivida <span aria-hidden>|</span> 운영 {OPERATOR.name}{" "}
                <span aria-hidden>|</span> {OPERATOR.email}
              </p>
            </div>
            <div className="flex max-w-md flex-col gap-2 text-base [&_p]:text-ink-soft [&_strong]:text-foreground">
              <Disclaimer />
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
