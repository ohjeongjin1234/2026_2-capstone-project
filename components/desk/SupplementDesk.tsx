"use client";

import { useEffect, useRef, useState } from "react";
import SupplementCard from "@/components/SupplementCard";
import type { SupplementRecord } from "@/lib/supplement-db";
import { Bottle, Pill } from "./Bottle";
import { PILL_LABEL, getBottleStyle } from "./bottle-styles";
import styles from "./SupplementDesk.module.css";

// 알약이 떨어질 자리 (병 입구 기준 px). 병 앞쪽 바닥에 흩어지도록 잡았다.
const PILL_SPOTS = [
  { x: -118, y: 196, r: -20 },
  { x: -78, y: 214, r: 30 },
  { x: -36, y: 200, r: 70 },
  { x: 4, y: 220, r: -10 },
  { x: 44, y: 204, r: 40 },
  { x: 84, y: 222, r: -35 },
  { x: -98, y: 232, r: 10 },
  { x: 58, y: 234, r: 80 },
];

function shortName(name: string) {
  return name.split(" (")[0];
}

export default function SupplementDesk({ supplements }: { supplements: SupplementRecord[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const bottleButtons = useRef(new Map<string, HTMLButtonElement>());
  const opened = supplements.find((s) => s.id === openId);

  function close() {
    const id = openId;
    setOpenId(null);
    // 닫은 뒤에는 방금 연 병으로 키보드 초점을 돌려준다.
    if (id) requestAnimationFrame(() => bottleButtons.current.get(id)?.focus());
  }

  return (
    <>
      <div className="overflow-hidden rounded-[2rem] shadow-card">
        <div className={`${styles.wall} flex items-end justify-between gap-4 px-6 pt-6 pb-4 sm:px-8`}>
          <p className="rounded-2xl bg-white/90 px-4 py-2 text-lg font-bold text-foreground shadow-card">
            <span aria-hidden>👆 </span>영양제 병을 눌러 뚜껑을 열어보세요
          </p>
          <DeskPlant />
        </div>

        <ul
          className={`${styles.desk} grid grid-cols-3 gap-x-2 gap-y-6 px-4 pt-8 pb-12 sm:grid-cols-5 sm:px-8 lg:grid-cols-7`}
        >
          {supplements.map((supplement) => {
            const look = getBottleStyle(supplement.id);
            return (
              <li key={supplement.id} className="flex justify-center">
                <button
                  type="button"
                  ref={(node) => {
                    if (node) bottleButtons.current.set(supplement.id, node);
                    else bottleButtons.current.delete(supplement.id);
                  }}
                  onClick={() => setOpenId(supplement.id)}
                  aria-haspopup="dialog"
                  aria-label={`${supplement.name} 뚜껑 열어보기`}
                  className={`${styles.bottleButton} ${openId === supplement.id ? styles.picked : ""} flex h-full flex-col items-center justify-end gap-2 rounded-2xl px-1 pt-2 pb-1`}
                >
                  <span className="flex flex-col items-center" style={{ width: `${Math.round(76 * look.size)}px` }}>
                    <Bottle look={look} className={`${styles.bottle} w-full`} />
                    <span className={styles.shadow} />
                  </span>
                  <span className="rounded-full bg-white/95 px-3 py-0.5 text-sm font-bold text-foreground shadow-card">
                    {shortName(supplement.name)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {opened && <OpenedBottle key={opened.id} supplement={opened} onClose={close} />}
    </>
  );
}

function OpenedBottle({ supplement, onClose }: { supplement: SupplementRecord; onClose: () => void }) {
  const look = getBottleStyle(supplement.id);
  const closeButton = useRef<HTMLButtonElement>(null);
  // onClose는 렌더마다 새로 만들어지므로 ref로 최신 값만 읽어 효과가 다시 실행되지 않게 한다.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    closeButton.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onCloseRef.current();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div
      className={`${styles.backdrop} fixed inset-0 z-50 flex items-end justify-center bg-foreground/60 backdrop-blur-sm sm:items-center sm:p-6`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="opened-bottle-title"
        className={`${styles.panel} relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-t-[2rem] bg-background sm:rounded-[2rem]`}
      >
        {/* 높이 0인 sticky 줄에 닫기 버튼을 올려, 내용 폭을 줄이지 않고 스크롤해도 항상 보이게 한다 */}
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            className="mt-4 mr-4 flex h-12 shrink-0 items-center gap-1 rounded-full border-2 border-brand bg-white px-4 text-lg font-bold text-brand shadow-card hover:bg-brand-soft"
          >
            <span aria-hidden>✕</span> 닫기
          </button>
        </div>

        <div className="grid md:grid-cols-[minmax(0,360px)_1fr]">
          <div
            className={`${styles.stage} flex flex-col items-center gap-4 overflow-hidden px-4 pt-20 pb-6 md:sticky md:top-0 md:self-start md:pt-8`}
          >
            <h2 id="opened-bottle-title" className="text-center text-2xl font-black text-foreground">
              {shortName(supplement.name)} 뚜껑을 열었어요
            </h2>
            <div className={styles.stageInner}>
              <div className={styles.held}>
                <Bottle look={look} part="body" className={styles.bottleBox} />
                <Bottle look={look} part="lid" className={`${styles.bottleBox} ${styles.lid}`} />
              </div>
              {PILL_SPOTS.map((spot, index) => (
                <span
                  key={index}
                  className={styles.pill}
                  style={
                    {
                      "--x": `${spot.x}px`,
                      "--y": `${spot.y}px`,
                      "--r": `${spot.r}deg`,
                      animationDelay: `${1 + index * 0.07}s`,
                    } as React.CSSProperties
                  }
                >
                  <Pill shape={look.pill} colors={look.pillColors} />
                </span>
              ))}
            </div>
            <p className="rounded-full bg-white px-4 py-1 text-base font-bold text-ink-soft shadow-card">
              알약 모양: {PILL_LABEL[look.pill]}
            </p>
          </div>

          <div className={`${styles.info} px-4 pt-4 pb-8 sm:px-8 md:pt-20`}>
            <SupplementCard supplement={supplement} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DeskPlant() {
  return (
    <svg viewBox="0 0 80 90" aria-hidden className="hidden h-24 w-auto shrink-0 sm:block">
      <path d="M40 52C26 44 14 26 18 8c14 8 22 24 22 44Z" fill="#34a36b" />
      <path d="M40 52c12-10 28-14 36-8-8 12-22 14-36 8Z" fill="#7cc89a" />
      <path d="M40 54C34 40 36 22 48 12c4 16 0 30-8 42Z" fill="#0e7a4c" />
      <path d="M22 52h36l-5 36H27Z" fill="#f97316" />
      <rect x="19" y="50" width="42" height="8" rx="3" fill="#c2410c" />
    </svg>
  );
}
