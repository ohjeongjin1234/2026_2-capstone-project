"use client";

import { useEffect, useRef, useState } from "react";
import Disclaimer from "./Disclaimer";
import SupplementCard from "./SupplementCard";
import {
  AGE_GROUPS,
  CONCERNS,
  MAX_CONCERNS,
  SEXES,
  type ConcernId,
  type RecommendInput,
  type RecommendResponse,
  type RecommendationResult,
} from "@/lib/schema";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; source: "ai" | "basic"; result: RecommendationResult };

export default function RecommendForm() {
  const [ageGroup, setAgeGroup] = useState<RecommendInput["ageGroup"] | null>(null);
  const [sex, setSex] = useState<RecommendInput["sex"] | null>(null);
  const [concerns, setConcerns] = useState<ConcernId[]>([]);
  const [pregnant, setPregnant] = useState(false);
  const [medications, setMedications] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const resultRef = useRef<HTMLDivElement>(null);

  // 결과가 나오면 화면을 결과 위치로 옮겨준다. 스크롤을 찾기 어려운 분들을 위해서.
  useEffect(() => {
    if (state.status === "done") {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [state.status]);

  function toggleConcern(id: ConcernId) {
    setConcerns((current) =>
      current.includes(id)
        ? current.filter((c) => c !== id)
        : current.length < MAX_CONCERNS
          ? [...current, id]
          : current,
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ageGroup || !sex || concerns.length === 0) {
      setState({ status: "error", message: "나이대, 성별, 건강 고민을 모두 골라주세요." });
      return;
    }

    setState({ status: "loading" });
    const input: RecommendInput = {
      ageGroup,
      sex,
      concerns,
      pregnant: sex === "여성" && pregnant,
      medications: medications.trim(),
    };

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = (await response.json()) as RecommendResponse;
      if (!data.ok) {
        setState({ status: "error", message: data.error });
      } else if (data.result.recommendations.length === 0) {
        setState({
          status: "error",
          message: "조건에 맞는 영양제를 찾지 못했어요. 건강 고민을 바꿔서 다시 해보세요.",
        });
      } else {
        setState({ status: "done", source: data.source, result: data.result });
      }
    } catch {
      setState({ status: "error", message: "인터넷 연결을 확인하고 다시 시도해 주세요." });
    }
  }

  const loading = state.status === "loading";

  return (
    <section id="recommend" className="flex scroll-mt-28 flex-col gap-8">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-8 overflow-hidden rounded-[1.75rem] bg-white shadow-[0_4px_24px_-6px_rgb(17_24_39/0.12)]"
      >
        <div className="px-6 pt-9 text-center sm:px-8">
          <p className="text-base font-medium text-ink-soft/70">1분이면 끝나요</p>
          <h2 className="mt-1 text-[1.7rem] font-bold tracking-tight text-foreground">
            나에게 맞는 <span className="text-brand-bright">영양제 찾기</span>
          </h2>
          <p className="mt-2 text-base leading-7 text-ink-soft">
            몇 가지만 골라주시면 고려해 볼 만한 영양제를 알려드려요.
          </p>
        </div>

        <div className="flex flex-col gap-8 px-6 pb-8 sm:px-8">
          <ChoiceGroup step={1} legend="나이대" options={AGE_GROUPS} value={ageGroup} onChange={setAgeGroup} />
          <ChoiceGroup step={2} legend="성별" options={SEXES} value={sex} onChange={setSex} />

          {sex === "여성" && (
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-accent-soft px-5 py-4 text-lg font-bold text-foreground">
              <input
                type="checkbox"
                checked={pregnant}
                onChange={(event) => setPregnant(event.target.checked)}
                className="size-6 accent-brand"
              />
              임신 중이거나 임신을 계획하고 있어요
            </label>
          )}

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 flex items-center gap-3 text-xl font-black text-foreground">
              <StepBadge step={3} />
              건강 고민 <span className="text-base font-bold text-ink-soft">(최대 {MAX_CONCERNS}개)</span>
            </legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CONCERNS.map((concern) => {
                const checked = concerns.includes(concern.id);
                const disabled = !checked && concerns.length >= MAX_CONCERNS;
                return (
                  <label
                    key={concern.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-3 text-lg font-bold transition has-focus-visible:outline-3 has-focus-visible:outline-brand ${
                      checked
                        ? "border-brand bg-brand text-white shadow-card"
                        : "border-line bg-background text-foreground hover:border-brand hover:bg-white"
                    } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleConcern(concern.id)}
                      className="sr-only"
                    />
                    <span aria-hidden>{concern.icon}</span>
                    {concern.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <label htmlFor="medications" className="flex items-center gap-3 text-xl font-black text-foreground">
              <StepBadge step={4} />
              지금 먹고 있는 약 <span className="text-base font-bold text-ink-soft">(선택)</span>
            </label>
            <textarea
              id="medications"
              value={medications}
              onChange={(event) => setMedications(event.target.value)}
              maxLength={300}
              rows={2}
              placeholder="예: 혈압약, 와파린, 갑상선약"
              className="rounded-2xl border-2 border-line bg-background px-5 py-3 text-xl text-foreground placeholder:text-ink-soft/70 focus:border-brand focus:bg-white"
            />
            <p className="text-base text-ink-soft">함께 먹으면 안 되는 영양제를 걸러내는 데 쓰고, 저장하지 않아요.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="h-20 w-full rounded-2xl bg-accent text-2xl font-black text-white shadow-card hover:bg-accent-dark disabled:opacity-70"
          >
            {loading ? "영양제를 고르고 있어요…" : "영양제 추천받기"}
          </button>
          {loading && (
            <p role="status" className="-mt-4 text-center text-lg text-ink-soft">
              잠시만 기다려 주세요. 1분 정도 걸릴 수 있어요.
            </p>
          )}

          {state.status === "error" && (
            <p
              role="alert"
              className="rounded-2xl border-2 border-danger/30 bg-danger-soft px-5 py-4 text-lg font-semibold leading-8 text-danger"
            >
              {state.message}
            </p>
          )}
        </div>
      </form>

      {state.status === "done" && (
        <div ref={resultRef} className="scroll-mt-28">
          <RecommendationList source={state.source} result={state.result} />
        </div>
      )}
    </section>
  );
}

function StepBadge({ step }: { step: number }) {
  return (
    <span
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-base font-black text-brand"
    >
      {step}
    </span>
  );
}

function ChoiceGroup<T extends string>({
  step,
  legend,
  options,
  value,
  onChange,
}: {
  step: number;
  legend: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 flex items-center gap-3 text-xl font-black text-foreground">
        <StepBadge step={step} />
        {legend}
      </legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label
            key={option}
            className={`cursor-pointer rounded-full border-2 px-5 py-2 text-lg font-bold transition has-focus-visible:outline-3 has-focus-visible:outline-brand ${
              value === option
                ? "border-brand bg-brand text-white shadow-card"
                : "border-line bg-background text-foreground hover:border-brand hover:bg-white"
            }`}
          >
            <input
              type="radio"
              name={legend}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function RecommendationList({ source, result }: { source: "ai" | "basic"; result: RecommendationResult }) {
  return (
    <div className="flex flex-col gap-6" aria-live="polite">
      {source === "basic" && (
        <p className="rounded-2xl border-2 border-caution/30 bg-caution-soft px-5 py-4 text-base font-semibold text-caution">
          지금은 기본 추천입니다. (ANTHROPIC_API_KEY가 설정되지 않아 내장 정보로 골랐어요)
        </p>
      )}

      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black text-foreground">
          추천 영양제 <span className="text-brand">{result.recommendations.length}가지</span>
        </h2>
        {result.summary && <p className="text-xl leading-9 text-foreground">{result.summary}</p>}
      </div>

      {result.generalCautions.length > 0 && (
        <div className="rounded-3xl bg-caution-soft px-6 py-5">
          <h3 className="text-xl font-black text-caution">함께 알아두세요</h3>
          <ul className="mt-2 list-disc space-y-2 pl-6 text-lg leading-8 text-foreground">
            {result.generalCautions.map((caution) => (
              <li key={caution}>{caution}</li>
            ))}
          </ul>
        </div>
      )}

      {result.recommendations.map((supplement, index) => (
        <SupplementCard key={`${supplement.name}-${index}`} supplement={supplement} />
      ))}

      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Disclaimer />
      </div>
    </div>
  );
}
