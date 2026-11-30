"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  DEFAULT_ROUTINE,
  MEDICATIONS,
  SLOT_IDS,
  SLOT_LABEL,
  formatTime,
  makePlan,
  toMinutes,
  type MedId,
  type Routine,
  type SlotId,
} from "@/lib/planner";

// 고른 영양제·약·생활 시간은 이 기기(브라우저)에만 기억해 두고 서버로 보내지 않는다.
const STORAGE_KEY = "nutrivida-planner";

type Item = { id: string; name: string };
type Saved = { ids: string[]; meds: { id: MedId; slot: SlotId }[]; routine: Routine };

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};
const readStored = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

// 저장된 값을 읽는다. 예전 형식(영양제 id 배열)도 받아 준다. 깨진 값은 기본값으로.
function parseStored(raw: string | null, supplements: Item[]): Saved {
  const empty: Saved = { ids: [], meds: [], routine: DEFAULT_ROUTINE };
  try {
    const data: unknown = JSON.parse(raw ?? "null");
    const validIds = (list: unknown) =>
      Array.isArray(list) ? list.filter((id): id is string => supplements.some((s) => s.id === id)) : [];
    if (Array.isArray(data)) return { ...empty, ids: validIds(data) };
    if (!data || typeof data !== "object") return empty;
    const obj = data as Partial<Saved>;
    return {
      ids: validIds(obj.ids),
      meds: Array.isArray(obj.meds)
        ? obj.meds.filter((m) => MEDICATIONS.some((x) => x.id === m?.id) && SLOT_IDS.includes(m?.slot))
        : [],
      routine: { ...DEFAULT_ROUTINE, ...(obj.routine ?? {}) },
    };
  } catch {
    return empty;
  }
}

const ROUTINE_FIELDS: { key: keyof Omit<Routine, "skipBreakfast">; label: string; short: string }[] = [
  { key: "wake", label: "일어나는 시간", short: "기상" },
  { key: "breakfast", label: "아침 식사", short: "아침" },
  { key: "lunch", label: "점심 식사", short: "점심" },
  { key: "dinner", label: "저녁 식사", short: "저녁" },
  { key: "bed", label: "잠드는 시간", short: "취침" },
];

// 자주 있는 하루 유형. 누르면 다섯 시간을 한 번에 맞춘다.
const ROUTINE_PRESETS: { label: string; hint: string; routine: Omit<Routine, "skipBreakfast"> }[] = [
  {
    label: "일찍 일어나요",
    hint: "6시 기상 · 10시 취침",
    routine: { wake: "06:00", breakfast: "06:30", lunch: "12:00", dinner: "18:00", bed: "22:00" },
  },
  {
    label: "보통이에요",
    hint: "7시 기상 · 11시 취침",
    routine: { wake: "07:00", breakfast: "08:00", lunch: "12:30", dinner: "18:30", bed: "23:00" },
  },
  {
    label: "늦게 일어나요",
    hint: "9시 기상 · 새벽 1시 취침",
    routine: { wake: "09:00", breakfast: "09:30", lunch: "13:00", dinner: "19:00", bed: "01:00" },
  },
];

// "07:00"을 30분 앞뒤로 옮긴다. 자정을 넘으면 하루 안으로 되돌린다.
function shiftTime(time: string, delta: number) {
  const m = (((toMinutes(time) + delta) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export default function SupplementPlanner({
  supplements,
  initialIds,
  initialMeds,
}: {
  supplements: Item[];
  initialIds?: string[];
  initialMeds?: MedId[];
}) {
  const stored = useSyncExternalStore(subscribe, readStored, () => null);
  // 추천 결과에서 넘어온 영양제·약이 있으면 그것을, 이 화면에서 바꾸기 시작하면 바꾼 값을 쓴다.
  // 생활 시간은 링크로 넘어오지 않으므로 늘 저장된 값을 이어 쓴다.
  const [changed, setChanged] = useState<Partial<Saved>>(() => ({
    ...(initialIds && { ids: initialIds }),
    ...(initialMeds && {
      meds: initialMeds.map((id) => ({ id, slot: MEDICATIONS.find((m) => m.id === id)!.defaultSlot })),
    }),
  }));
  const current: Saved = { ...parseStored(stored, supplements), ...changed };

  function update(next: Partial<Saved>) {
    const merged = { ...current, ...next };
    setChanged(merged);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // 저장 공간을 못 쓰는 환경(사생활 보호 모드 등)이면 기억만 못 한다.
    }
  }

  const toggleSupplement = (id: string) =>
    update({ ids: current.ids.includes(id) ? current.ids.filter((v) => v !== id) : [...current.ids, id] });
  const toggleMed = (id: MedId) =>
    update({
      meds: current.meds.some((m) => m.id === id)
        ? current.meds.filter((m) => m.id !== id)
        : [...current.meds, { id, slot: MEDICATIONS.find((m) => m.id === id)!.defaultSlot }],
    });
  const setMedSlot = (id: MedId, slot: SlotId) =>
    update({ meds: current.meds.map((m) => (m.id === id ? { ...m, slot } : m)) });
  const setRoutine = (patch: Partial<Routine>) => update({ routine: { ...current.routine, ...patch } });

  const plan = makePlan(current);
  const nameOf = (id: string) => supplements.find((s) => s.id === id)?.name ?? id;
  const { routine } = current;
  const routineSummary = ROUTINE_FIELDS.filter((f) => !(f.key === "breakfast" && routine.skipBreakfast))
    .map((f) => `${f.short} ${formatTime(toMinutes(routine[f.key]))}`)
    .join(" · ");

  return (
    <div className="flex flex-col gap-8">
      {/* 1. 영양제 */}
      <section aria-labelledby="planner-pick" className="flex flex-col gap-3 print:hidden">
        <h2 id="planner-pick" className="text-xl font-bold">
          1. 어떤 영양제를 드시나요?{" "}
          <span className="text-base font-medium text-ink-soft">({current.ids.length}개 고름)</span>
        </h2>
        <ul className="flex flex-wrap gap-2">
          {supplements.map((s) => (
            <li key={s.id}>
              <Chip on={current.ids.includes(s.id)} onClick={() => toggleSupplement(s.id)}>
                {s.name}
              </Chip>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. 약 */}
      <section aria-labelledby="planner-meds" className="flex flex-col gap-3 print:hidden">
        <h2 id="planner-meds" className="text-xl font-bold">
          2. 드시는 약이 있나요? <span className="text-base font-medium text-ink-soft">(없으면 건너뛰세요)</span>
        </h2>
        <p className="-mt-1 text-base leading-7 text-ink-soft">
          약을 고르면 약 먹는 때를 시간표에 넣고, 약과 가까이 먹으면 안 되는 영양제는 시간을 떼어 드려요.
        </p>
        <ul className="flex flex-wrap gap-2">
          {MEDICATIONS.map((m) => (
            <li key={m.id}>
              <Chip on={current.meds.some((x) => x.id === m.id)} onClick={() => toggleMed(m.id)} tone="violet">
                {m.label}
              </Chip>
            </li>
          ))}
        </ul>
        {current.meds.length > 0 && (
          <ul className="flex flex-col gap-2 rounded-2xl bg-violet-soft/60 p-4">
            {current.meds.map((med) => {
              const info = MEDICATIONS.find((m) => m.id === med.id)!;
              return (
                <li key={med.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="min-w-28 text-base font-bold text-foreground">{info.label}</span>
                  {info.fixed ? (
                    <span className="text-base text-ink-soft">{info.fixed}</span>
                  ) : (
                    <label className="flex items-center gap-2 text-base text-ink-soft">
                      언제 드세요?
                      <select
                        value={med.slot}
                        onChange={(event) => setMedSlot(med.id, event.target.value as SlotId)}
                        className="h-11 rounded-xl border border-line bg-white px-3 text-base font-semibold text-foreground"
                      >
                        {SLOT_IDS.filter((s) => !(s === "breakfast" && routine.skipBreakfast)).map((s) => (
                          <option key={s} value={s}>
                            {SLOT_LABEL[s]}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 3. 생활 시간 */}
      <section aria-labelledby="planner-routine" className="print:hidden">
        <details className="group rounded-2xl border border-line bg-white">
          <summary className="flex cursor-pointer list-none flex-col gap-1 px-5 py-4">
            <span id="planner-routine" className="flex items-center justify-between gap-3 text-xl font-bold">
              3. 내 하루 시간에 맞추기
              <span aria-hidden className="text-base font-semibold text-brand group-open:hidden">
                바꾸기 ›
              </span>
            </span>
            <span className="text-[0.95rem] leading-6 text-ink-soft">{routineSummary}</span>
          </summary>
          <div className="flex flex-col gap-6 border-t border-line px-5 py-5">
            {/* 생활 유형을 고르면 다섯 시간을 한 번에 맞춘다 */}
            <div className="flex flex-col gap-2.5">
              <p className="text-base font-semibold text-foreground">나와 비슷한 하루를 골라 보세요</p>
              <ul className="grid gap-2 sm:grid-cols-3">
                {ROUTINE_PRESETS.map((preset) => {
                  const on = ROUTINE_FIELDS.every((f) => preset.routine[f.key] === routine[f.key]);
                  return (
                    <li key={preset.label}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setRoutine({ ...preset.routine, skipBreakfast: routine.skipBreakfast })}
                        className={`flex h-full w-full flex-col items-start gap-0.5 rounded-2xl border-2 px-4 py-3 text-left transition ${
                          on ? "border-brand bg-mint" : "border-line bg-white hover:border-brand"
                        }`}
                      >
                        <span className="text-[1.05rem] font-bold text-foreground">{preset.label}</span>
                        <span className="text-sm leading-6 text-ink-soft">{preset.hint}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* 시간마다 큰 글씨와 −/+ 버튼으로 30분씩 고친다 */}
            <div className="flex flex-col gap-2.5">
              <p className="text-base font-semibold text-foreground">시간이 조금 다르면 직접 고쳐 주세요</p>
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line">
                {ROUTINE_FIELDS.map((f) => {
                  const off = f.key === "breakfast" && routine.skipBreakfast;
                  const minutes = toMinutes(routine[f.key]);
                  return (
                    <li key={f.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
                      <span className="w-24 shrink-0 text-base font-semibold text-foreground">{f.label}</span>
                      <div className="flex items-center gap-2">
                        <StepButton
                          label={`${f.label} 30분 앞당기기`}
                          disabled={off}
                          onClick={() => setRoutine({ [f.key]: shiftTime(routine[f.key], -30) })}
                        >
                          −
                        </StepButton>
                        <output
                          aria-live="polite"
                          className={`w-28 text-center text-[1.2rem] font-bold tabular-nums ${off ? "text-ink-soft/50 line-through" : "text-foreground"}`}
                        >
                          {formatTime(minutes)}
                        </output>
                        <StepButton
                          label={`${f.label} 30분 늦추기`}
                          disabled={off}
                          onClick={() => setRoutine({ [f.key]: shiftTime(routine[f.key], 30) })}
                        >
                          +
                        </StepButton>
                      </div>
                      {f.key === "breakfast" && (
                        <button
                          type="button"
                          aria-pressed={routine.skipBreakfast}
                          onClick={() => setRoutine({ skipBreakfast: !routine.skipBreakfast })}
                          className={`ml-auto rounded-full border-2 px-3.5 py-1.5 text-[0.95rem] font-bold transition ${
                            routine.skipBreakfast
                              ? "border-brand bg-brand text-white"
                              : "border-line bg-white text-foreground hover:border-brand"
                          }`}
                        >
                          아침 안 먹어요
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {routine.skipBreakfast && (
                <p className="text-[0.95rem] leading-6 text-ink-soft">
                  아침 식후에 먹을 영양제는 점심·저녁 식후로 옮겨 드려요.
                </p>
              )}
            </div>
          </div>
        </details>
      </section>

      {/* 계획 */}
      {plan.length === 0 ? (
        <p className="rounded-3xl bg-surface px-6 py-8 text-center text-lg text-ink-soft">
          위에서 영양제를 고르면 하루 계획이 여기에 나와요.
          <br />
          무엇을 먹을지 모르겠다면{" "}
          <Link href="/recommend" className="font-semibold text-brand underline underline-offset-4">
            맞춤 추천
          </Link>
          부터 받아 보세요.
        </p>
      ) : (
        <section aria-labelledby="planner-plan" className="flex flex-col gap-4" aria-live="polite">
          <div className="flex items-end justify-between gap-4">
            <h2 id="planner-plan" className="text-xl font-bold">
              나의 하루 계획
            </h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="shrink-0 rounded-xl border border-line px-4 py-2 text-base font-semibold hover:bg-surface print:hidden"
            >
              인쇄하기
            </button>
          </div>
          <ol className="flex flex-col">
            {plan.map(({ slot, minutes, entries }, index) => (
              <li key={slot} className="flex gap-3 sm:gap-4">
                {/* 시간 줄 */}
                <div className="flex w-[4.5rem] shrink-0 flex-col items-center sm:w-20">
                  <span className="rounded-full bg-mint px-2 py-1 text-center text-[0.8rem] leading-tight font-bold text-brand tabular-nums sm:text-sm">
                    {formatTime(minutes)}
                  </span>
                  {index < plan.length - 1 && <span aria-hidden className="w-0.5 flex-1 bg-brand/20" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2 pb-6">
                  <h3 className="text-lg font-bold">{SLOT_LABEL[slot]}</h3>
                  <ul className="flex flex-col gap-2">
                    {entries.map((entry) =>
                      entry.kind === "med" ? (
                        <li
                          key={`med-${entry.id}`}
                          className="flex items-start gap-3 rounded-2xl border border-violet/25 bg-violet-soft px-5 py-4"
                        >
                          <span className="mt-0.5 shrink-0 rounded-md bg-violet px-1.5 py-0.5 text-xs font-bold text-white">
                            약
                          </span>
                          <span>
                            <span className="text-[1.1rem] font-bold text-foreground">{entry.label}</span>
                            <span className="mt-1 block text-base leading-7 text-ink-soft">{entry.why}</span>
                          </span>
                        </li>
                      ) : (
                        <li key={entry.id} className="rounded-2xl border border-line bg-white px-5 py-4">
                          <Link
                            href={`/supplements/${entry.id}`}
                            className="text-[1.1rem] font-bold text-foreground hover:text-brand"
                          >
                            {nameOf(entry.id)}
                          </Link>
                          <p className="mt-1 text-base leading-7 text-ink-soft">{entry.why}</p>
                          {entry.note && (
                            <p className="mt-2 rounded-xl bg-caution-soft px-3 py-2 text-[0.95rem] leading-6 text-foreground">
                              {entry.note}
                            </p>
                          )}
                          {entry.warning && (
                            <p className="mt-2 rounded-xl bg-danger-soft px-3 py-2 text-[0.95rem] leading-6 font-medium text-danger">
                              {entry.warning}
                            </p>
                          )}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
          <p className="text-sm leading-6 text-ink-soft">
            시간은 입력하신 생활 시간을 기준으로 한 예시예요. 식후는 식사 30분 뒤, 자기 전은 잠들기 30분 전으로
            잡았어요. 제품에 표시된 섭취 방법이 다르면 제품 안내를 따르고, 약 복용 시간은 처방한 의사·약사의 안내가
            먼저예요.
          </p>
        </section>
      )}
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full border-2 border-line bg-white text-2xl leading-none font-bold text-foreground hover:border-brand disabled:opacity-40 disabled:hover:border-line"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}

function Chip({
  on,
  onClick,
  tone = "brand",
  children,
}: {
  on: boolean;
  onClick: () => void;
  tone?: "brand" | "violet";
  children: React.ReactNode;
}) {
  const onClass = tone === "violet" ? "border-violet bg-violet text-white" : "border-brand bg-brand text-white";
  const hover = tone === "violet" ? "hover:border-violet" : "hover:border-brand";
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border-2 px-4 py-2 text-base font-bold transition ${
        on ? onClass : `border-line bg-white text-foreground ${hover}`
      }`}
    >
      {children}
    </button>
  );
}
