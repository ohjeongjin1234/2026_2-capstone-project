"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COUPANG_DISCLOSURE, getCoupangLink, isCoupangPartnerLink } from "@/lib/coupang-links";
import type { ShopItem } from "@/lib/shop";

// 영양제 성분별 판매 상품 (네이버 쇼핑 검색 결과). 상품이 없거나 API 키가 없으면 아무것도 그리지 않는다.
// items를 주면 그대로 보여주고(서버에서 미리 가져온 경우), 없으면 id로 /api/shop에서 불러온다.
export default function ProductList({ id, name, items: given }: { id: string; name: string; items?: ShopItem[] }) {
  // null이면 아직 불러오는 중. 불러오는 동안 대체 링크가 잠깐 보였다 사라지지 않게 구분한다.
  const [loaded, setLoaded] = useState<ShopItem[] | null>(null);

  useEffect(() => {
    if (given) return;
    let cancelled = false;
    fetch(`/api/shop?id=${encodeURIComponent(id)}`)
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data: { items: ShopItem[] }) => !cancelled && setLoaded(data.items))
      .catch(() => !cancelled && setLoaded([]));
    return () => {
      cancelled = true;
    };
  }, [id, given]);

  const items = given ?? loaded;
  if (items === null) return null;
  // 상품을 못 불러오면(API 키 없음·검색 실패) 대형 쇼핑몰 검색 결과로 바로 보내는 버튼을 보여준다.
  if (items.length === 0) return <ShopSearchLinks id={id} name={name} />;

  return (
    <section aria-label={`${name} 판매 상품`} className="flex flex-col gap-3">
      <h4 className="text-base font-semibold text-foreground">{name} 제품 둘러보기</h4>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {items.map((item) => (
          <li key={item.link}>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex h-full flex-col gap-1.5 rounded-2xl border border-line bg-white p-2.5 hover:border-brand"
            >
              {/* 쇼핑몰 이미지는 외부 주소라 next/image 최적화 대신 그대로 불러온다. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt="" loading="lazy" className="aspect-square w-full rounded-xl bg-surface object-contain" />
              <span className="line-clamp-2 text-sm leading-5 text-foreground">{item.title}</span>
              <span className="mt-auto text-[0.95rem] font-bold text-foreground tabular-nums">
                {item.price > 0 ? `${item.price.toLocaleString("ko-KR")}원~` : "가격 보기"}
              </span>
              <span className="text-sm text-ink-soft">{item.mall}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="text-sm leading-6 text-ink-soft">
        네이버 쇼핑 검색 결과로, nutrivida가 특정 제품을 추천하는 것은 아니에요. 제품마다 함량이 다르니 라벨의 1일
        섭취량을 꼭 확인하세요.{" "}
        <Link href="/contact" className="font-semibold text-brand underline-offset-2 hover:underline">
          제품 소개·광고 문의
        </Link>
      </p>
    </section>
  );
}

const shopButtonClass =
  "flex h-12 items-center rounded-2xl bg-brand px-5 text-base font-semibold text-white hover:bg-brand-dark";

// 판매 제품으로 가는 버튼. 외부에서 링크로 들어와도 열리는 주소만 쓴다.
// - 네이버: search.shopping.naver.com은 외부 링크로 들어오면 '쇼핑 서비스 접속 제한'이 떠서 네이버 통합검색으로 보낸다.
// - 쿠팡: lib/coupang-links.ts에 적은 링크, 없으면 쿠팡 검색 결과로 보낸다.
//   쿠팡은 리퍼러 없는 외부 접속을 막는 경우가 있어 noreferrer를 붙이지 않는다.
function ShopSearchLinks({ id, name }: { id: string; name: string }) {
  const naverUrl = `https://search.naver.com/search.naver?where=nexearch&query=${encodeURIComponent(`${name} 영양제`)}`;
  const coupangUrl = getCoupangLink(id, name);
  const isPartner = isCoupangPartnerLink(coupangUrl);
  return (
    <section aria-label={`${name} 구매처`} className="flex flex-col gap-3">
      <h4 className="text-base font-semibold text-foreground">{name} 제품 찾아보기</h4>
      <div className="flex flex-wrap gap-2.5">
        <a
          href={coupangUrl}
          target="_blank"
          rel={isPartner ? "noopener sponsored" : "noopener nofollow"}
          className={shopButtonClass}
        >
          쿠팡에서 보기 ↗
        </a>
        <a href={naverUrl} target="_blank" rel="noopener noreferrer nofollow" className={shopButtonClass}>
          네이버에서 보기 ↗
        </a>
      </div>
      <p className="text-sm leading-6 text-ink-soft">
        {isPartner && <>{COUPANG_DISCLOSURE} </>}
        제품마다 함량이 다르니 라벨의 1일 섭취량을 꼭 확인하세요.{" "}
        <Link href="/contact" className="font-semibold text-brand underline-offset-2 hover:underline">
          제품 소개·광고 문의
        </Link>
      </p>
    </section>
  );
}
