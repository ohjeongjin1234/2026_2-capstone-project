"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import HeroArt from "./HeroArt";

type Slide = {
  eyebrow: string;
  title: string;
  highlight: string;
  href: string;
  cta: string;
  art: ReactNode;
};

const SLIDES: Slide[] = [
  {
    eyebrow: "나이, 건강 고민, 먹는 약까지 꼼꼼하게",
    title: "나에게 꼭 맞는 영양제",
    highlight: "NutriVida가 골라드려요",
    href: "#recommend",
    cta: "내 영양제 찾기",
    art: <HeroArt className="h-full w-auto" />,
  },
  {
    eyebrow: "병을 열고 안에 든 알약을 직접 확인",
    title: "한눈에 보는 3D",
    highlight: "영양제 책상",
    href: "/desk",
    cta: "책상 구경하기",
    art: <BottleArt />,
  },
  {
    eyebrow: "이름, 성분, 건강 고민 무엇이든",
    title: "궁금한 영양제를",
    highlight: "쉽고 크게 찾아보세요",
    href: "/search",
    cta: "영양제 검색하기",
    art: <SearchArt />,
  },
];

const INTERVAL_MS = 6000;

export default function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="NutriVida 소개"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative overflow-hidden rounded-[2rem] bg-surface"
    >
      <div
        key={index}
        aria-live={paused ? "polite" : "off"}
        className="grid min-h-[17rem] items-center gap-4 px-7 py-9 animate-[banner-in_0.5s_ease-out] sm:px-12 md:grid-cols-[1.3fr_1fr] md:py-10"
      >
        <div className="flex flex-col items-start gap-3">
          <p className="text-base font-semibold text-ink-soft sm:text-lg">{slide.eyebrow}</p>
          <h2 className="text-3xl leading-snug font-black tracking-tight text-foreground sm:text-4xl sm:leading-snug">
            {slide.title}
            <br />
            <span className="text-accent-bright">{slide.highlight}</span>
          </h2>
          <Link
            href={slide.href}
            className="mt-3 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-base font-bold text-white hover:bg-brand"
          >
            {slide.cta}
            <span aria-hidden>→</span>
          </Link>
        </div>
        <div aria-hidden className="hidden h-60 justify-center md:flex">
          {slide.art}
        </div>
      </div>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5 md:left-auto md:right-10 md:translate-x-0">
        {SLIDES.map((s, i) => (
          <button
            key={s.href}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${i + 1}번째 소개 보기`}
            aria-current={i === index}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-6 bg-foreground/70" : "w-2 bg-foreground/20 hover:bg-foreground/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

function BottleArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-auto">
      <ellipse cx="120" cy="214" rx="78" ry="10" fill="#e3e7ec" />
      <rect x="64" y="70" width="112" height="144" rx="26" fill="#0e7a4c" />
      <rect x="64" y="112" width="112" height="60" fill="#fff" />
      <rect x="84" y="128" width="72" height="8" rx="4" fill="#0e7a4c" opacity="0.6" />
      <rect x="84" y="144" width="48" height="8" rx="4" fill="#f97316" opacity="0.8" />
      <rect x="80" y="54" width="80" height="20" rx="6" fill="#095c39" />
      {/* 열린 뚜껑 */}
      <g transform="rotate(-24 150 30)">
        <rect x="96" y="14" width="96" height="30" rx="10" fill="#f97316" />
        <rect x="106" y="22" width="34" height="6" rx="3" fill="#fff" opacity="0.5" />
      </g>
      {/* 튀어나온 알약 */}
      <g transform="rotate(30 196 96)">
        <rect x="176" y="86" width="44" height="20" rx="10" fill="#facc15" />
        <rect x="176" y="86" width="22" height="20" rx="10" fill="#fff" />
      </g>
      <circle cx="40" cy="120" r="9" fill="#fdba74" />
      <circle cx="210" cy="160" r="7" fill="#34a36b" />
    </svg>
  );
}

function SearchArt() {
  return (
    <svg viewBox="0 0 240 240" className="h-full w-auto">
      <circle cx="120" cy="120" r="96" fill="#e3f4ea" />
      <g transform="rotate(-28 108 108)">
        <rect x="62" y="88" width="92" height="40" rx="20" fill="#f97316" />
        <rect x="62" y="88" width="46" height="40" rx="20" fill="#0e7a4c" />
      </g>
      <circle cx="108" cy="108" r="58" fill="none" stroke="#13231a" strokeWidth="12" />
      <path d="m150 150 44 44" stroke="#13231a" strokeWidth="16" strokeLinecap="round" />
      <circle cx="196" cy="56" r="10" fill="#facc15" />
      <circle cx="44" cy="190" r="7" fill="#0e7a4c" />
    </svg>
  );
}
