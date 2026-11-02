import type { Metadata } from "next";
import Link from "next/link";
import Disclaimer from "@/components/Disclaimer";
import TextSizeToggle from "@/components/TextSizeToggle";
import { getSiteUrl } from "@/lib/site-url";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description:
    "처방받은 약 정보부터 주변 약국, 약국·편의점에서 살 수 있는 약까지 쉽고 크게 안내합니다.",
};

// 저장된 글자 크기를 첫 화면이 그려지기 전에 적용한다 (새로고침 시 깜빡임 방지).
const TEXT_SIZE_SCRIPT = `(function(){try{if(localStorage.getItem("text-size")==="large")document.documentElement.setAttribute("data-text-size","large")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-text-size="normal" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <meta name="naver-site-verification" content="a49932589d1a66f44fc5960266f887cec16ebbfe" />
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-black text-brand sm:text-xl">
              <span aria-hidden className="hidden text-2xl sm:inline">
                💊
              </span>
              {SITE_NAME}
            </Link>
            <TextSizeToggle />
          </div>
        </header>

        <div className="flex flex-1 flex-col">{children}</div>

        <footer className="mt-8 border-t border-line bg-white">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-1 px-4 py-6 text-center text-sm text-ink-soft">
            <div>이름: Oh jeong Jin</div>
            <div>이메일: jmhojj@gmail.com</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
