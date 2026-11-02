"use client";

import { useEffect, useRef, useState } from "react";
import SupplementCard from "@/components/SupplementCard";
import type { SupplementRecord } from "@/lib/supplement-db";
import { PILL_LABEL, getBottleStyle } from "./bottle-styles";
import type { DeskScene, DeskStage } from "./DeskScene";

type Stage = DeskStage | "loading" | "unsupported";

function shortName(name: string) {
  return name.split(" (")[0];
}

export default function SupplementDesk3D({ supplements }: { supplements: SupplementRecord[] }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<DeskScene | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let instance: DeskScene | null = null;

    (async () => {
      // 병 라벨을 캔버스에 그리기 전에 웹폰트가 준비되길 기다린다.
      await document.fonts?.ready;
      // three.js는 이 페이지에서만 쓰므로 필요할 때 불러온다.
      const { DeskScene } = await import("./DeskScene");
      if (cancelled || !host.current) return;
      try {
        instance = new DeskScene(
          host.current,
          supplements.map((s) => ({ id: s.id, name: shortName(s.name), look: getBottleStyle(s.id) })),
          {
            onStage: (next, id) => {
              setStage(next);
              setSelectedId(id);
            },
            onHover: setHoverId,
            onBusy: setBusy,
          },
          window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        );
        scene.current = instance;
      } catch {
        setStage("unsupported");
      }
    })();

    return () => {
      cancelled = true;
      instance?.dispose();
      scene.current = null;
    };
  }, [supplements]);

  const selected = supplements.find((s) => s.id === selectedId) ?? null;
  const hovered = supplements.find((s) => s.id === hoverId) ?? null;
  const look = selected ? getBottleStyle(selected.id) : null;

  function choose(id: string) {
    if (stage === "unsupported") {
      setSelectedId(id);
      return;
    }
    void scene.current?.pick(id);
  }

  const instruction = (() => {
    switch (stage) {
      case "loading":
        return "책상을 준비하고 있어요…";
      case "unsupported":
        return "이 기기에서는 3D 책상을 볼 수 없어요. 아래 목록에서 영양제를 골라주세요.";
      case "desk":
        return "책상 위 영양제 병을 하나 집어 보세요.";
      case "held":
        return `${shortName(selected!.name)} 병을 집었어요. 뚜껑을 눌러 열어보세요.`;
      case "opened":
        return "뚜껑을 열었어요. 병을 눌러 손바닥에 털어보세요.";
      case "poured":
        return `손바닥에 알약이 나왔어요! (${PILL_LABEL[look!.pill]})`;
    }
  })();

  const info = selected && (stage === "poured" || stage === "unsupported") && (
    <SupplementCard supplement={selected} />
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#dfe9d8] shadow-card">
        <div
          ref={host}
          aria-hidden
          className={`h-[64vh] max-h-[760px] min-h-[440px] w-full ${stage === "unsupported" ? "hidden" : ""}`}
        />

        <p
          aria-live="polite"
          className="pointer-events-none absolute top-4 left-4 max-w-[calc(100%-2rem)] rounded-2xl bg-white/90 px-4 py-2 text-lg font-bold text-foreground shadow-card backdrop-blur lg:max-w-md"
        >
          {instruction}
        </p>

        {hovered && stage === "desk" && (
          <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-foreground/85 px-5 py-2 text-lg font-black text-white">
            {hovered.name}
          </p>
        )}

        {stage === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="size-12 animate-spin rounded-full border-4 border-brand/30 border-t-brand" />
          </div>
        )}

        {/* 넓은 화면에서는 3D 장면 오른쪽에 정보 카드를 띄운다 */}
        {info && stage === "poured" && (
          <div className="absolute inset-y-4 right-4 hidden w-[440px] motion-safe:animate-[desk-info_0.5s_ease_both] overflow-y-auto rounded-[2rem] lg:block">
            {info}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {stage === "held" && (
          <ActionButton primary disabled={busy} onClick={() => void scene.current?.openLid()}>
            <span aria-hidden>🔓</span> 뚜껑 열기
          </ActionButton>
        )}
        {stage === "opened" && (
          <ActionButton primary disabled={busy} onClick={() => void scene.current?.pour()}>
            <span aria-hidden>✋</span> 손바닥에 털기
          </ActionButton>
        )}
        {stage === "poured" && (
          <ActionButton primary disabled={busy} onClick={() => void scene.current?.putDown()}>
            <span aria-hidden>↩</span> 다른 영양제 고르기
          </ActionButton>
        )}
        {(stage === "held" || stage === "opened") && (
          <ActionButton disabled={busy} onClick={() => void scene.current?.putDown()}>
            내려놓기
          </ActionButton>
        )}
      </div>

      {/* 좁은 화면에서는 장면 아래에 정보 카드를 보여준다 */}
      {info && <div className={stage === "poured" ? "lg:hidden" : ""}>{info}</div>}

      <section aria-labelledby="desk-list-title" className="flex flex-col gap-3">
        <h2 id="desk-list-title" className="text-xl font-black text-foreground">
          목록에서 골라 집기
        </h2>
        <ul className="flex flex-wrap gap-2">
          {supplements.map((supplement) => {
            const active = supplement.id === selectedId;
            return (
              <li key={supplement.id}>
                <button
                  type="button"
                  disabled={busy || stage === "loading"}
                  aria-pressed={active}
                  onClick={() => choose(supplement.id)}
                  className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 text-base font-bold transition disabled:opacity-60 ${
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-white text-foreground hover:border-brand"
                  }`}
                >
                  <span
                    aria-hidden
                    className="size-3 rounded-full ring-1 ring-black/10"
                    style={{ background: getBottleStyle(supplement.id).lid }}
                  />
                  {shortName(supplement.name)}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function ActionButton({
  primary,
  disabled,
  onClick,
  children,
}: {
  primary?: boolean;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-16 items-center gap-2 rounded-2xl px-7 text-xl font-black shadow-card disabled:opacity-60 ${
        primary
          ? "bg-accent text-white hover:bg-accent-dark"
          : "border-2 border-brand bg-white text-brand hover:bg-brand-soft"
      }`}
    >
      {children}
    </button>
  );
}
