"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ConcernIcon from "./ConcernIcon";
import Disclaimer from "./Disclaimer";
import RecommendHowItWorks from "./RecommendHowItWorks";
import SupplementCard from "./SupplementCard";
import { hasBottleStyle } from "./desk/bottle-styles";
import { CURRENT_TO_IDS, SURVEY_TO_MED } from "@/lib/planner";
import { SHARE_HASH_PREFIX, decodeSharedResult, encodeSharedResult } from "@/lib/share-result";
import {
  AGE_GROUPS,
  CONCERNS,
  CURRENT_SUPPLEMENTS,
  DIET_GAPS,
  EXERCISE_LEVELS,
  HABITS,
  MAX_CONCERNS,
  MEAL_PATTERNS,
  MEDICATION_TYPES,
  PILL_LIMITS,
  SEXES,
  SUNLIGHT_LEVELS,
  answerChips,
  type ConcernId,
  type RecommendRequest,
  type RecommendNotice,
  type RecommendResponse,
  type RecommendationResult,
} from "@/lib/schema";

// 설문 답변. 아직 답하지 않은 항목은 undefined.
type Answers = {
  sex?: (typeof SEXES)[number];
  pregnant?: boolean;
  ageGroup?: (typeof AGE_GROUPS)[number];
  concerns: ConcernId[];
  meals?: (typeof MEAL_PATTERNS)[number];
  dietGaps: (typeof DIET_GAPS)[number][];
  sunlight?: (typeof SUNLIGHT_LEVELS)[number];
  exercise?: (typeof EXERCISE_LEVELS)[number];
  habits: (typeof HABITS)[number][];
  medicationTypes: (typeof MEDICATION_TYPES)[number][];
  medications: string;
  currentSupplements: (typeof CURRENT_SUPPLEMENTS)[number][];
  pillLimit?: (typeof PILL_LIMITS)[number];
};

const EMPTY_ANSWERS: Answers = {
  concerns: [],
  dietGaps: [],
  habits: [],
  medicationTypes: [],
  medications: "",
  currentSupplements: [],
};

type Option = { value: string; label: string; icon?: ConcernId };

type Question = {
  id: string;
  title: string;
  hint?: string;
  // 이 질문을 보여줄지. 예: 임신 질문은 여성에게만.
  when?: (a: Answers) => boolean;
} & (
  | { kind: "single"; options: Option[]; get: (a: Answers) => string | undefined; set: (a: Answers, v: string) => Answers }
  | {
      kind: "multi";
      options: Option[];
      max?: number;
      min?: number;
      get: (a: Answers) => string[];
      set: (a: Answers, v: string[]) => Answers;
      withText?: boolean;
    }
);

const toOptions = (values: readonly string[]): Option[] => values.map((v) => ({ value: v, label: v }));

const QUESTIONS: Question[] = [
  {
    id: "sex",
    title: "성별을 알려주세요",
    kind: "single",
    options: toOptions(SEXES),
    get: (a) => a.sex,
    set: (a, v) => ({ ...a, sex: v as Answers["sex"], pregnant: v === "여성" ? a.pregnant : false }),
  },
  {
    id: "pregnant",
    title: "임신 중이거나 임신을 계획하고 있나요?",
    hint: "임신 중에는 피해야 하는 성분이 있어요.",
    when: (a) => a.sex === "여성",
    kind: "single",
    options: [
      { value: "yes", label: "네, 임신 중이거나 계획 중이에요" },
      { value: "no", label: "아니요" },
    ],
    get: (a) => (a.pregnant === undefined ? undefined : a.pregnant ? "yes" : "no"),
    set: (a, v) => ({ ...a, pregnant: v === "yes" }),
  },
  {
    id: "age",
    title: "나이대를 골라주세요",
    kind: "single",
    options: toOptions(AGE_GROUPS),
    get: (a) => a.ageGroup,
    set: (a, v) => ({ ...a, ageGroup: v as Answers["ageGroup"] }),
  },
  {
    id: "concerns",
    title: "요즘 가장 신경 쓰이는 건강 고민은 무엇인가요?",
    hint: `최대 ${MAX_CONCERNS}개까지 고를 수 있어요.`,
    kind: "multi",
    min: 1,
    max: MAX_CONCERNS,
    options: CONCERNS.map((c) => ({ value: c.id, label: c.label, icon: c.id })),
    get: (a) => a.concerns,
    set: (a, v) => ({ ...a, concerns: v as ConcernId[] }),
  },
  {
    id: "meals",
    title: "식사는 규칙적으로 하시나요?",
    kind: "single",
    options: toOptions(MEAL_PATTERNS),
    get: (a) => a.meals,
    set: (a, v) => ({ ...a, meals: v as Answers["meals"] }),
  },
  {
    id: "diet",
    title: "평소 식단에서 해당하는 것을 골라주세요",
    hint: "없으면 그냥 다음으로 넘어가세요.",
    kind: "multi",
    options: toOptions(DIET_GAPS),
    get: (a) => a.dietGaps,
    set: (a, v) => ({ ...a, dietGaps: v as Answers["dietGaps"] }),
  },
  {
    id: "sunlight",
    title: "하루에 햇빛을 얼마나 쬐시나요?",
    hint: "비타민D는 햇빛을 받아야 몸에서 만들어져요.",
    kind: "single",
    options: toOptions(SUNLIGHT_LEVELS),
    get: (a) => a.sunlight,
    set: (a, v) => ({ ...a, sunlight: v as Answers["sunlight"] }),
  },
  {
    id: "exercise",
    title: "운동은 얼마나 자주 하시나요?",
    hint: "걷기, 등산 같은 가벼운 운동도 포함이에요.",
    kind: "single",
    options: toOptions(EXERCISE_LEVELS),
    get: (a) => a.exercise,
    set: (a, v) => ({ ...a, exercise: v as Answers["exercise"] }),
  },
  {
    id: "habits",
    title: "생활 습관 중 해당하는 것을 골라주세요",
    hint: "없으면 그냥 다음으로 넘어가세요.",
    kind: "multi",
    options: toOptions(HABITS),
    get: (a) => a.habits,
    set: (a, v) => ({ ...a, habits: v as Answers["habits"] }),
  },
  {
    id: "medications",
    title: "지금 드시는 약이 있나요?",
    hint: "영양제와 함께 먹으면 안 되는 약이 있어서 꼭 여쭤봐요.",
    kind: "multi",
    withText: true,
    options: toOptions(MEDICATION_TYPES),
    get: (a) => a.medicationTypes,
    set: (a, v) => ({ ...a, medicationTypes: v as Answers["medicationTypes"] }),
  },
  {
    id: "current",
    title: "이미 드시고 있는 영양제가 있나요?",
    hint: "같은 성분을 겹쳐 드시지 않도록 빼고 추천해 드려요.",
    kind: "multi",
    options: toOptions(CURRENT_SUPPLEMENTS),
    get: (a) => a.currentSupplements,
    set: (a, v) => ({ ...a, currentSupplements: v as Answers["currentSupplements"] }),
  },
  {
    id: "pillLimit",
    title: "하루에 영양제를 몇 알까지 드실 수 있나요?",
    kind: "single",
    options: toOptions(PILL_LIMITS),
    get: (a) => a.pillLimit,
    set: (a, v) => ({ ...a, pillLimit: v as Answers["pillLimit"] }),
  },
];

const LOADING_MESSAGES = [
  "답변을 정리하고 있어요",
  "생활 습관을 살펴보고 있어요",
  "드시는 약과 맞지 않는 성분을 거르고 있어요",
  "나에게 맞는 영양제를 고르고 있어요",
];

type Phase =
  | { name: "intro" }
  | { name: "question"; index: number }
  | { name: "loading" }
  | { name: "error"; message: string }
  | { name: "result"; source: "ai" | "basic"; result: RecommendationResult; notice?: RecommendNotice }
  // 다른 사람이 보낸 공유 링크로 들어온 결과
  | { name: "shared"; source: "ai" | "basic"; result: RecommendationResult; profile: string[] };

// aiEnabled: 서버에 AI 키가 설정돼 있는지. 없으면 처음부터 'AI' 대신 '맞춤 추천'이라고 안내한다.
export default function RecommendSurvey({ aiEnabled }: { aiEnabled: boolean }) {
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  // 다음 질문으로 넘어가는 중에는 또 누르지 못하게 한다 (두 번 눌러 질문을 건너뛰는 것 방지).
  const advancing = useRef(false);

  const visible = QUESTIONS.filter((q) => !q.when || q.when(answers));

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  // 공유 링크(/recommend#r=...)로 들어오면 담긴 결과를 바로 보여준다.
  useEffect(() => {
    const { hash } = window.location;
    if (!hash.startsWith(SHARE_HASH_PREFIX)) return;
    decodeSharedResult(hash.slice(SHARE_HASH_PREFIX.length)).then((shared) => {
      if (shared) setPhase({ name: "shared", ...shared });
      else setPhase({ name: "error", message: "공유 링크가 잘못되었거나 일부가 잘렸어요. 링크를 다시 받아 주세요." });
    });
  }, []);

  function goTo(index: number) {
    if (index < 0) setPhase({ name: "intro" });
    else if (index >= visible.length) submit();
    else setPhase({ name: "question", index });
  }

  async function submit() {
    const { sex, ageGroup } = answers;
    if (!sex || !ageGroup || answers.concerns.length === 0) {
      setPhase({ name: "error", message: "성별, 나이대, 건강 고민에 답해 주세요." });
      return;
    }
    setPhase({ name: "loading" });
    const body: RecommendRequest = { ...answers, sex, ageGroup, pregnant: answers.pregnant ?? false };
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as RecommendResponse;
      if (!data.ok) setPhase({ name: "error", message: data.error });
      else setPhase({ name: "result", source: data.source, result: data.result, notice: data.notice });
    } catch {
      setPhase({ name: "error", message: "인터넷 연결을 확인하고 다시 시도해 주세요." });
    }
  }

  function restart() {
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
    setAnswers(EMPTY_ANSWERS);
    setPhase({ name: "intro" });
  }

  // 서비스 소개(예시 질문·결과)는 시작 전 화면에만 둔다. 설문 중에 보이면 실제 질문처럼 헷갈린다.
  if (phase.name === "intro")
    return (
      <>
        <Intro count={visible.length} aiEnabled={aiEnabled} onStart={() => goTo(0)} />
        <RecommendHowItWorks aiEnabled={aiEnabled} />
      </>
    );
  if (phase.name === "loading") return <Loading aiEnabled={aiEnabled} />;
  if (phase.name === "error")
    return (
      <Centered>
        <p className="text-lg font-semibold text-danger">{phase.message}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => goTo(visible.length - 1)} className={SECONDARY_BUTTON}>
            답변 고치기
          </button>
          <button type="button" onClick={submit} className={PRIMARY_BUTTON}>
            다시 시도
          </button>
        </div>
      </Centered>
    );
  if (phase.name === "result")
    return <Result
        source={phase.source}
        result={phase.result}
        profile={answerChips(answers)}
        takingIds={answers.currentSupplements.flatMap((name) => CURRENT_TO_IDS[name])}
        medIds={answers.medicationTypes.map((m) => SURVEY_TO_MED[m])}
        notice={phase.notice}
        onRestart={restart}
      />;
  if (phase.name === "shared")
    return <Result source={phase.source} result={phase.result} profile={phase.profile} onRestart={restart} shared />;

  const index = Math.min(phase.index, visible.length - 1);
  const question = visible[index];
  const isLast = index === visible.length - 1;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col px-5 pt-4 pb-32 md:pb-16">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label="이전 질문"
          className="-ml-2 flex size-10 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-surface"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div
          role="progressbar"
          aria-label="설문 진행"
          aria-valuemin={1}
          aria-valuemax={visible.length}
          aria-valuenow={index + 1}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface"
        >
          <div
            className="h-full rounded-full bg-brand-bright transition-[width] duration-300"
            style={{ width: `${((index + 1) / visible.length) * 100}%` }}
          />
        </div>
        <span className="w-12 shrink-0 text-right text-sm font-medium text-ink-soft tabular-nums">
          {index + 1}/{visible.length}
        </span>
      </div>

      <fieldset key={question.id} className="mt-10 flex flex-col animate-[banner-in_0.3s_ease-out]">
        <legend className="text-[1.6rem] leading-snug font-bold tracking-tight text-foreground">
          {question.title}
        </legend>
        {question.hint && <p className="mt-2 text-base text-ink-soft">{question.hint}</p>}

        <div className="mt-8 flex flex-col gap-2.5">
          {question.kind === "single"
            ? question.options.map((option) => (
                <OptionButton
                  key={option.value}
                  label={option.label}
                  icon={option.icon}
                  selected={question.get(answers) === option.value}
                  onClick={() => {
                    if (advancing.current) return;
                    advancing.current = true;
                    setAnswers(question.set(answers, option.value));
                    // 하나만 고르는 질문은 잠깐 선택 표시를 보여준 뒤 다음 질문으로 넘어간다.
                    setTimeout(() => {
                      advancing.current = false;
                      if (!isLast) goTo(index + 1);
                    }, 220);
                  }}
                />
              ))
            : question.options.map((option) => {
                const selected = question.get(answers);
                const on = selected.includes(option.value);
                const full = question.max !== undefined && selected.length >= question.max;
                return (
                  <OptionButton
                    key={option.value}
                    label={option.label}
                    icon={option.icon}
                    selected={on}
                    multi
                    disabled={!on && full}
                    onClick={() =>
                      setAnswers(
                        question.set(
                          answers,
                          on ? selected.filter((v) => v !== option.value) : [...selected, option.value],
                        ),
                      )
                    }
                  />
                );
              })}

          {question.kind === "multi" && question.withText && (
            <label className="mt-2 flex flex-col gap-2">
              <span className="text-sm font-medium text-ink-soft">그 밖에 드시는 약 (선택)</span>
              <input
                id="survey-medications"
                type="text"
                maxLength={300}
                value={answers.medications}
                onChange={(event) => setAnswers({ ...answers, medications: event.target.value })}
                placeholder="예: 골다공증약, 항생제"
                className="h-14 rounded-2xl border border-line bg-white px-5 text-base outline-none placeholder:text-ink-soft/60 focus:border-brand-bright"
              />
            </label>
          )}
        </div>
      </fieldset>

      {(question.kind === "multi" || (isLast && question.get(answers))) && (
        <>
          {/* 넓은 화면: 마지막 선택지 바로 아래에 둬서 고른 뒤 바로 누를 수 있게 한다. */}
          <div className="mt-8 hidden md:block">
            <NextButton question={question} answers={answers} isLast={isLast} aiEnabled={aiEnabled} onNext={() => goTo(index + 1)} />
          </div>
          {/* 휴대폰: 엄지가 닿는 화면 맨 아래에 고정한다. */}
          <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line/70 bg-white/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
            <div className="mx-auto max-w-xl">
              <NextButton question={question} answers={answers} isLast={isLast} aiEnabled={aiEnabled} onNext={() => goTo(index + 1)} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function NextButton({
  question,
  answers,
  isLast,
  aiEnabled,
  onNext,
}: {
  question: Question;
  answers: Answers;
  isLast: boolean;
  aiEnabled: boolean;
  onNext: () => void;
}) {
  const count = question.kind === "multi" ? question.get(answers).length : 1;
  const needsMore = question.kind === "multi" && count < (question.min ?? 0);
  const noneSelected = question.kind === "multi" && count === 0 && !answers.medications;
  const label = isLast ? (aiEnabled ? "AI 추천 받기" : "추천 받기") : needsMore ? "하나 이상 골라주세요" : noneSelected ? "해당 없어요" : "다음";
  return (
    <button type="button" disabled={needsMore} onClick={onNext} className={`${PRIMARY_BUTTON} w-full`}>
      {label}
    </button>
  );
}

const PRIMARY_BUTTON =
  "flex h-14 items-center justify-center rounded-2xl bg-brand px-6 text-lg font-semibold text-white transition hover:bg-brand-dark disabled:bg-surface disabled:text-ink-soft/60";
const SECONDARY_BUTTON =
  "flex h-14 items-center justify-center rounded-2xl border border-line bg-white px-6 text-lg font-semibold text-foreground hover:bg-surface";

function OptionButton({
  label,
  icon,
  selected,
  multi,
  disabled,
  onClick,
}: {
  label: string;
  icon?: ConcernId;
  selected: boolean;
  multi?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-left text-[1.05rem] font-medium transition ${
        selected
          ? "border-brand-bright bg-mint text-brand"
          : "border-line bg-white text-foreground hover:border-brand-bright/60 disabled:opacity-40 disabled:hover:border-line"
      }`}
    >
      <span className="flex items-center gap-3.5">
        {icon && <ConcernIcon id={icon} />}
        {label}
      </span>
      <span
        aria-hidden
        className={`flex size-6 shrink-0 items-center justify-center border transition ${multi ? "rounded-md" : "rounded-full"} ${
          selected ? "border-brand-bright bg-brand-bright text-white" : "border-line bg-white text-transparent"
        }`}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center gap-6 px-5 text-center">
      {children}
    </div>
  );
}

function Intro({ count, aiEnabled, onStart }: { count: number; aiEnabled: boolean; onStart: () => void }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col px-5 pt-14 pb-16">
      <p className="text-base font-semibold text-brand-bright">{aiEnabled ? "AI 맞춤 영양제 추천" : "맞춤 영양제 추천"}</p>
      <h1 className="mt-2 text-[2rem] leading-tight font-bold tracking-tight text-foreground">
        몇 가지 질문으로
        <br />
        나에게 딱 맞는 영양제를
        <br />
        찾아드릴게요
      </h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">
        건강 고민과 식습관, 생활 습관, 드시는 약까지 살펴보고 {aiEnabled ? "AI가 " : ""}필요한 영양제를 골라드려요.
      </p>

      <dl className="mt-10 grid grid-cols-3 divide-x divide-line rounded-2xl bg-surface py-5 text-center">
        <div>
          <dt className="text-sm text-ink-soft">질문</dt>
          <dd className="mt-1 text-xl font-bold">{count}개</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">걸리는 시간</dt>
          <dd className="mt-1 text-xl font-bold">약 2분</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">비용</dt>
          <dd className="mt-1 text-xl font-bold">무료</dd>
        </div>
      </dl>

      <ul className="mt-6 flex flex-col gap-2 text-base text-ink-soft">
        <li>· 답변은 추천에만 쓰고 저장하지 않아요.</li>
        <li>· 드시는 약과 함께 먹으면 안 되는 성분은 걸러드려요.</li>
      </ul>

      <button type="button" onClick={onStart} className={`${PRIMARY_BUTTON} mt-10 w-full`}>
        시작하기
      </button>
    </div>
  );
}

function Loading({ aiEnabled }: { aiEnabled: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, LOADING_MESSAGES.length - 1)), 3500);
    return () => clearInterval(timer);
  }, []);
  return (
    <Centered>
      <span
        aria-hidden
        className="size-14 animate-spin rounded-full border-4 border-mint border-t-brand-bright motion-reduce:animate-none"
      />
      <div className="flex flex-col gap-2" role="status" aria-live="polite">
        <p className="text-xl font-bold text-foreground">{LOADING_MESSAGES[step]}</p>
        <p className="text-base text-ink-soft">
          {aiEnabled ? "AI가 답변을 꼼꼼히 살펴보고 있어요. 30초 정도 걸릴 수 있어요." : "답변을 하나하나 맞춰보고 있어요."}
        </p>
      </div>
    </Centered>
  );
}

// 기본 추천을 보여줄 때 이유를 쉬운 말로 알려준다.
const BASIC_NOTICE: Record<RecommendNotice | "default", string> = {
  default: "답변하신 고민과 식사·햇빛·운동·생활 습관을 영양제 백과 정보와 맞춰 고른 추천이에요.",
  "rate-limited": "짧은 시간에 추천을 여러 번 받으셔서, 이번에는 AI 대신 내장된 정보로 고른 기본 추천을 보여드려요. 10분쯤 뒤에 다시 받으면 AI 추천을 볼 수 있어요.",
  "ai-unavailable": "지금 AI 연결이 원활하지 않아 내장된 정보로 고른 기본 추천을 보여드려요. 잠시 뒤 다시 시도하면 AI 추천을 볼 수 있어요.",
};

function Result({
  source,
  result,
  profile,
  onRestart,
  shared = false,
  notice,
  takingIds = [],
  medIds = [],
}: {
  source: "ai" | "basic";
  result: RecommendationResult;
  profile: string[];
  notice?: RecommendNotice;
  onRestart: () => void;
  shared?: boolean;
  // 이미 먹고 있는 영양제. 플래너로 넘길 때 추천 영양제와 함께 넣는다.
  takingIds?: string[];
  // 설문에서 고른 약. 플래너에 약 먹는 때도 함께 넣는다.
  medIds?: string[];
}) {
  const planIds = [...new Set([...result.recommendations.map((r) => r.id).filter(Boolean), ...takingIds])];
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 pt-10 pb-16" aria-live="polite">
      <header className="flex flex-col gap-4">
        {shared && (
          <p className="rounded-2xl bg-violet-soft px-5 py-3 text-base font-semibold text-violet">
            가족이나 지인이 공유한 추천 결과예요. 나에게 맞는 추천은 아래 &lsquo;나도 추천받기&rsquo;로 받아 보세요.
          </p>
        )}
        <p className="text-base font-semibold text-brand-bright">
          {source === "ai" ? "AI 맞춤 추천 결과" : "맞춤 추천 결과"}
        </p>
        <h1 className="text-[1.9rem] leading-tight font-bold tracking-tight">
          나에게 필요한 영양제
          <br />
          <span className="text-brand-bright">{result.recommendations.length}가지</span>를 찾았어요
        </h1>
        <p className="-mb-2 text-sm font-medium text-ink-soft">이 답변을 보고 골랐어요</p>
        <ul className="flex flex-wrap gap-1.5" aria-label="반영한 답변">
          {profile.map((item) => (
            <li key={item} className="rounded-full bg-surface px-3 py-1 text-sm font-medium text-ink-soft">
              {item}
            </li>
          ))}
        </ul>
        {result.summary && <p className="rounded-2xl bg-mint px-5 py-4 text-lg leading-8 text-foreground">{result.summary}</p>}
        {source === "basic" && !shared && <p className="text-base leading-7 text-ink-soft">{BASIC_NOTICE[notice ?? "default"]}</p>}
      </header>

      <section className="flex flex-col gap-4" aria-label="추천 영양제">
        {result.recommendations.map((supplement, index) => (
          <SupplementCard
            key={`${supplement.name}-${index}`}
            supplement={supplement}
            rank={index + 1}
            href={supplement.id ? `/supplements/${supplement.id}` : undefined}
            deskHref={supplement.id && hasBottleStyle(supplement.id) ? `/desk?pick=${supplement.id}` : undefined}
            shopId={supplement.id || undefined}
          />
        ))}
      </section>

      {planIds.length > 0 && (
        <Link
          href={`/planner?ids=${planIds.join(",")}${medIds.length > 0 ? `&meds=${medIds.join(",")}` : ""}`}
          className="flex items-center justify-between gap-4 rounded-3xl bg-brand px-6 py-5 text-white hover:bg-brand-dark"
        >
          <span className="flex flex-col gap-1">
            <span className="text-xl font-bold">언제 먹으면 될까요?</span>
            <span className="text-base text-white/85">
              {medIds.length > 0 ? "드시는 약 시간까지 맞춰 " : takingIds.length > 0 ? "이미 드시는 영양제까지 넣어 " : ""}
              아침·점심·저녁 하루 계획을 짜 드려요
            </span>
          </span>
          <span aria-hidden className="text-2xl">›</span>
        </Link>
      )}

      {result.lifestyleTips.length > 0 && (
        <section className="rounded-3xl bg-surface px-6 py-6">
          <h2 className="text-xl font-bold">영양제보다 먼저, 생활 습관</h2>
          <ul className="mt-3 flex flex-col gap-2.5">
            {result.lifestyleTips.map((tip) => (
              <li key={tip} className="flex gap-3 text-base leading-7 text-foreground">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-bright" />
                {tip}
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.generalCautions.length > 0 && (
        <section className="rounded-3xl bg-caution-soft px-6 py-6">
          <h2 className="text-xl font-bold text-caution">함께 알아두세요</h2>
          <ul className="mt-3 flex flex-col gap-2.5">
            {result.generalCautions.map((caution) => (
              <li key={caution} className="flex gap-3 text-base leading-7 text-foreground">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-caution" />
                {caution}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="text-sm">
        <Disclaimer />
      </div>

      {!shared && <ShareActions source={source} result={result} profile={profile} />}

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={onRestart} className={SECONDARY_BUTTON}>
          {shared ? "나도 추천받기" : "처음부터 다시 하기"}
        </button>
        <Link href="/search" className={PRIMARY_BUTTON}>
          영양제 더 찾아보기
        </Link>
      </div>
    </div>
  );
}

// 결과를 링크로 보낸다. 휴대폰에서는 카카오톡 등 공유 창을, 컴퓨터에서는 링크 복사를 쓴다.
function ShareActions({
  source,
  result,
  profile,
}: {
  source: "ai" | "basic";
  result: RecommendationResult;
  profile: string[];
}) {
  const [message, setMessage] = useState("");

  async function share() {
    const code = await encodeSharedResult({ source, profile, result });
    const url = `${window.location.origin}/recommend${SHARE_HASH_PREFIX}${code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "nutrivida 영양제 추천 결과", url });
        return;
      } catch (error) {
        // 사용자가 공유 창을 닫은 경우는 조용히 끝낸다.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("링크를 복사했어요. 카카오톡이나 문자에 붙여넣어 보내세요.");
    } catch {
      setMessage("링크를 복사하지 못했어요. 주소창의 주소를 직접 복사해 주세요.");
      history.replaceState(null, "", url);
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-line px-6 py-6" aria-label="결과 공유">
      <h2 className="text-xl font-bold">가족과 함께 보기</h2>
      <p className="text-base leading-7 text-ink-soft">
        링크를 받은 사람도 이 결과를 그대로 볼 수 있어요. 결과는 링크 주소 안에만 담기고 사이트에 저장되지 않아요.
        &lsquo;함께 알아두세요&rsquo;에 드시는 약 이름이 있다면 링크를 받은 사람에게도 보여요.
      </p>
      <button type="button" onClick={share} className={PRIMARY_BUTTON}>
        링크로 공유하기
      </button>
      <p role="status" className="text-base font-semibold text-brand">
        {message}
      </p>
    </section>
  );
}
