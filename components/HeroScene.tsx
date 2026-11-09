// 홈 화면 메인 그림. 열린 배송 상자 속 영양제 패키지와 알약 파우치.
// 사진 대신 SVG로 그려서 가볍고 어떤 화면 크기에서도 선명하다.
export default function HeroScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 420" aria-hidden className={className}>
      <defs>
        <radialGradient id="scene-floor" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eceeef" />
        </radialGradient>
        <filter id="scene-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <linearGradient id="scene-cardboard" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6a877" />
          <stop offset="1" stopColor="#b98757" />
        </linearGradient>
      </defs>

      <rect width="600" height="420" fill="url(#scene-floor)" />

      {/* 열린 배송 상자 */}
      <ellipse cx="190" cy="350" rx="150" ry="26" fill="#000" opacity="0.12" filter="url(#scene-shadow)" />
      <path d="M60 150 L130 70 L330 96 L280 186Z" fill="#c99a69" />
      <path d="M60 150 L280 186 L280 360 L60 320Z" fill="url(#scene-cardboard)" />
      <path d="M280 186 L330 96 L330 280 L280 360Z" fill="#a8774a" />
      <path d="M78 156 L130 92 L314 114 L274 178Z" fill="#8f6440" />
      {/* 뚜껑 날개 */}
      <path d="M130 70 L120 10 L326 40 L330 96Z" fill="#dcb284" />
      <path d="M60 150 L8 112 L74 46 L130 70Z" fill="#cf9f6d" />

      {/* 상자 속 패키지 */}
      <g transform="translate(110 120) rotate(-8)">
        <rect width="170" height="118" rx="6" fill="#fbfbf8" />
        <rect y="100" width="170" height="18" fill="#eef0ec" />
        <circle cx="124" cy="58" r="30" fill="none" stroke="#16a34a" strokeWidth="5" />
        <circle cx="116" cy="53" r="3.5" fill="#16a34a" />
        <circle cx="134" cy="53" r="3.5" fill="#16a34a" />
        <ellipse cx="125" cy="68" rx="5" ry="7" fill="#16a34a" />
        <text x="14" y="38" fontSize="13" fontWeight="800" fill="#16a34a" fontFamily="Pretendard, sans-serif">
          뉴트리비다
        </text>
        <rect x="14" y="48" width="44" height="12" rx="6" fill="none" stroke="#16a34a" strokeWidth="1.5" />
      </g>

      {/* 세워진 패키지 */}
      <ellipse cx="430" cy="236" rx="96" ry="18" fill="#000" opacity="0.1" filter="url(#scene-shadow)" />
      <path d="M352 82 L496 64 L512 74 L368 92Z" fill="#f1f2ee" />
      <path d="M352 82 L368 92 L368 238 L352 226Z" fill="#dfe2dc" />
      <path d="M368 92 L512 74 L512 220 L368 238Z" fill="#fbfbf8" />
      <ellipse cx="452" cy="160" rx="38" ry="40" fill="none" stroke="#16a34a" strokeWidth="6" />
      <circle cx="441" cy="152" r="4.5" fill="#16a34a" />
      <circle cx="464" cy="150" r="4.5" fill="#16a34a" />
      <ellipse cx="454" cy="173" rx="6" ry="9" fill="#16a34a" />
      <text x="384" y="120" fontSize="15" fontWeight="800" fill="#16a34a" fontFamily="Pretendard, sans-serif" transform="rotate(-7 384 120)">
        뉴트리비다
      </text>

      {/* 알약 파우치 */}
      <g transform="translate(420 268) rotate(-6)">
        <rect width="62" height="88" rx="4" fill="#fff" />
        <rect x="8" y="10" width="30" height="5" rx="2.5" fill="#cfd4cf" />
        <rect x="8" y="20" width="20" height="5" rx="2.5" fill="#cfd4cf" />
        <rect x="8" y="64" width="46" height="14" rx="3" fill="#13231a" />
      </g>
      <g transform="translate(378 286) rotate(-14)">
        <rect width="18" height="58" rx="3" fill="#fff" />
        <rect x="4" y="8" width="10" height="4" rx="2" fill="#cfd4cf" />
      </g>

      {/* 흩어진 알약 */}
      <g transform="rotate(-70 352 284)">
        <rect x="336" y="276" width="32" height="15" rx="7.5" fill="#7c3f1d" />
      </g>
      <g transform="rotate(-80 380 322)">
        <rect x="364" y="314" width="32" height="15" rx="7.5" fill="#f5f0e6" />
        <rect x="364" y="314" width="16" height="15" rx="7.5" fill="#c2410c" />
      </g>
      <ellipse cx="358" cy="352" rx="10" ry="8" fill="#e8c46a" />
      <ellipse cx="398" cy="270" rx="8" ry="6" fill="#f4f1ea" stroke="#ddd" />
    </svg>
  );
}
