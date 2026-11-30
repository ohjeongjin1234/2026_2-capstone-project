"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ShopItem } from "@/lib/shop";

// 영양제 성분별 판매 상품 (네이버 쇼핑 검색 결과). 상품이 없거나 API 키가 없으면 아무것도 그리지 않는다.
// items를 주면 그대로 보여주고(서버에서 미리 가져온 경우), 없으면 id로 /api/shop에서 불러온다.
export default function ProductList({ id, name, items: given }: { id: string; name: string; items?: ShopItem[] }) {
  const [loaded, setLoaded] = useState<ShopItem[]>([]);

  useEffect(() => {
    if (given) return;
    let cancelled = false;
    fetch(`/api/shop?id=${encodeURIComponent(id)}`)
      .then((response) => (response.ok ? response.json() : { items: [] }))
      .then((data: { items: ShopItem[] }) => !cancelled && setLoaded(data.items))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id, given]);

  const items = given ?? loaded;
  if (items.length === 0) return null;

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
              <span className="text-xs text-ink-soft">{item.mall}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-5 text-ink-soft">
        네이버 쇼핑 검색 결과로, nutrivida가 특정 제품을 추천하는 것은 아니에요. 제품마다 함량이 다르니 라벨의 1일
        섭취량을 꼭 확인하세요.{" "}
        <Link href="/contact" className="font-semibold text-brand underline-offset-2 hover:underline">
          제품 소개·광고 문의
        </Link>
      </p>
    </section>
  );
}
