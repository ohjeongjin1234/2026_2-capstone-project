// 홈 화면 히어로 일러스트. 햇살, 잎, 두 가지 색 캡슐로 "자연 + 영양"을 표현한다.
export default function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 320" aria-hidden className={className}>
      <defs>
        <clipPath id="hero-capsule-a">
          <rect x="88" y="138" width="72" height="64" />
        </clipPath>
        <clipPath id="hero-capsule-b">
          <rect x="196" y="214" width="40" height="44" />
        </clipPath>
      </defs>

      <circle cx="160" cy="166" r="146" fill="#e3f4ea" />
      <circle cx="252" cy="72" r="36" fill="#fdba74" />
      <circle cx="252" cy="72" r="22" fill="#fb923c" />

      {/* 잎 */}
      <path d="M44 250c0-66 50-104 116-104 0 66-46 112-116 104Z" fill="#34a36b" />
      <path d="M52 244 128 172" stroke="#e3f4ea" strokeWidth="4" strokeLinecap="round" />
      <path d="M150 74c-6 40 14 66 50 70-2-38-20-64-50-70Z" fill="#7cc89a" />

      {/* 큰 캡슐 */}
      <g transform="rotate(-32 160 170)">
        <rect x="88" y="138" width="144" height="64" rx="32" fill="#f97316" />
        <rect x="88" y="138" width="144" height="64" rx="32" fill="#0e7a4c" clipPath="url(#hero-capsule-a)" />
        <rect x="104" y="150" width="44" height="10" rx="5" fill="#fff" opacity="0.45" />
      </g>

      {/* 작은 캡슐 */}
      <g transform="rotate(28 216 236)">
        <rect x="180" y="214" width="72" height="44" rx="22" fill="#fff" stroke="#d9e2d6" strokeWidth="3" />
        <rect x="180" y="214" width="72" height="44" rx="22" fill="#facc15" clipPath="url(#hero-capsule-b)" />
      </g>

      {/* 알약 점 */}
      <circle cx="96" cy="96" r="10" fill="#fff" stroke="#d9e2d6" strokeWidth="3" />
      <circle cx="268" cy="168" r="8" fill="#0e7a4c" />
      <circle cx="120" cy="282" r="7" fill="#f97316" />
    </svg>
  );
}
