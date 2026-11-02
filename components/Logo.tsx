// NutriVida 로고. 잎 모양 마크와 "Nutri"(초록 글자) + "Vida"(오렌지 글자) 워드마크.
// 같은 마크를 app/icon.svg(파비콘)에도 쓴다.
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="10" fill="#0e7a4c" />
      <path d="M8 23C8 14 14 8 24 8c0 10-6 16-15 16Z" fill="#fff" />
      <path d="M9.5 22.5 19 13" stroke="#0e7a4c" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="23.5" cy="23.5" r="3.5" fill="#f97316" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
          Nutri<span className="text-accent">Vida</span>
        </span>
        <span className="mt-1 hidden text-xs font-bold text-ink-soft sm:block">뉴트리비다 · 맞춤 영양제</span>
      </span>
    </span>
  );
}
