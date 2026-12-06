// 영양제 플래너: 먹고 있는(먹을) 영양제와 드시는 약을 하루 생활 시간에 맞춰 나눠 준다.
// 영양제 백과의 '이렇게 드세요'와 같은 기준으로, 흡수를 서로 방해하는 조합은 시간을 떨어뜨린다.
import type { CURRENT_SUPPLEMENTS, MEDICATION_TYPES } from "./schema";

// ---------- 하루 생활 시간 ----------

export type Routine = {
  wake: string; // "07:00"
  breakfast: string;
  lunch: string;
  dinner: string;
  bed: string;
  skipBreakfast: boolean;
};

export const DEFAULT_ROUTINE: Routine = {
  wake: "07:00",
  breakfast: "08:00",
  lunch: "12:30",
  dinner: "18:30",
  bed: "23:00",
  skipBreakfast: false,
};

export const SLOT_IDS = ["wake", "breakfast", "lunch", "dinner", "bed"] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const SLOT_LABEL: Record<SlotId, string> = {
  wake: "아침 공복",
  breakfast: "아침 식후",
  lunch: "점심 식후",
  dinner: "저녁 식후",
  bed: "자기 전",
};

export function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

// "13:30" → "오후 1:30"
export function formatTime(minutes: number) {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  return `${h < 12 ? "오전" : "오후"} ${h % 12 === 0 ? 12 : h % 12}:${mm}`;
}

// 생활 시간으로 각 칸의 시각을 정한다. 식후는 식사 30분 뒤, 자기 전은 잠들기 30분 전.
function slotMinutes(routine: Routine): Partial<Record<SlotId, number>> {
  const times: Partial<Record<SlotId, number>> = {
    wake: toMinutes(routine.wake),
    lunch: toMinutes(routine.lunch) + 30,
    dinner: toMinutes(routine.dinner) + 30,
    bed: toMinutes(routine.bed) - 30,
  };
  if (!routine.skipBreakfast) times.breakfast = toMinutes(routine.breakfast) + 30;
  // 자정을 넘겨 자는 사람(예: 01:00)은 하루의 끝으로 본다.
  if (times.bed! < times.wake!) times.bed! += 1440;
  return times;
}

// ---------- 영양제 ----------

// slots: 먹기 좋은 때를 좋은 순서대로. why: 그때 먹는 이유.
// second: 하루 양을 두 번에 나눠 먹는 영양제의 두 번째 때(좋은 순서대로). tip: 양이 많을 때 나눠 먹으라는 안내.
// mealWhy: 빈속이 좋은 영양제를 다른 것과 겹쳐 식후로 옮겼을 때 쓰는 이유 (빈속 이유와 어긋나지 않게).
const TIMING: Record<string, { slots: SlotId[]; why: string; second?: SlotId[]; tip?: string; mealWhy?: string }> = {
  multivitamin: { slots: ["breakfast", "lunch"], why: "식사 직후에 먹으면 속 쓰림이 덜해요." },
  "vitamin-b": { slots: ["breakfast", "lunch"], why: "활동을 시작할 때 먹어요. 늦은 저녁은 피하세요." },
  "vitamin-d": { slots: ["lunch", "breakfast", "dinner"], why: "기름에 녹아서 식사 직후에 흡수가 잘 돼요." },
  calcium: {
    slots: ["dinner", "lunch", "breakfast"],
    why: "식후에 먹고, 한 번에 500mg을 넘기지 않아요.",
    tip: "한 번에 500mg 정도까지 잘 흡수돼요. 하루 500mg 넘게 드시면 두 번에 나눠 드세요.",
  },
  omega3: { slots: ["lunch", "dinner", "breakfast"], why: "식사 직후에 먹으면 비린 트림이 줄어요." },
  lutein: { slots: ["lunch", "breakfast", "dinner"], why: "기름에 녹아서 식사 직후에 먹어요." },
  probiotics: { slots: ["wake", "breakfast"], why: "제품 안내를 따르되, 매일 같은 때 꾸준히 먹어요." },
  magnesium: {
    slots: ["dinner", "bed"],
    why: "식후에 먹으면 속이 편하고, 저녁에 챙기는 사람이 많아요.",
    tip: "한 번에 많이 먹으면 설사가 날 수 있어요. 양이 많으면 저녁과 자기 전으로 나눠 드세요.",
  },
  "vitamin-c": {
    slots: ["breakfast", "lunch"],
    second: ["dinner"],
    why: "몸에 오래 머물지 않아서, 하루 양을 두 번에 나눠 식후에 먹으면 좋아요.",
    tip: "하루 500mg 넘게 드실 때 이렇게 두 번에 나눠 드세요. 500mg 이하라면 한 번만 드셔도 돼요.",
  },
  zinc: { slots: ["lunch", "dinner"], why: "빈속에 먹으면 메스꺼울 수 있어 식후에 먹어요." },
  collagen: { slots: ["wake", "bed", "breakfast"], why: "때는 상관없어요. 매일 같은 때 꾸준히 먹어요." },
  "milk-thistle": { slots: ["dinner", "lunch"], why: "식후에 물과 함께 먹어요." },
  iron: {
    slots: ["wake", "breakfast", "lunch"],
    why: "빈속에 흡수가 잘 돼요. 속이 불편하면 식후로 옮기세요.",
    mealWhy: "식후에 먹으면 속이 편해요. 빈속보다 흡수는 조금 줄어요.",
  },
  folate: { slots: ["breakfast", "lunch"], why: "매일 같은 시간에 먹는 것이 좋아요." },
  coq10: { slots: ["lunch", "breakfast"], why: "기름에 녹아서 식사 직후에 흡수가 잘 돼요." },
  biotin: { slots: ["breakfast", "lunch"], why: "때는 상관없고 하루 한 번이면 돼요." },
  glucosamine: {
    slots: ["dinner", "lunch", "breakfast"],
    why: "식후에 물과 함께 먹어요.",
    tip: "라벨에 '1일 2~3회'라고 적혀 있으면 라벨대로 식후에 나눠 드세요.",
  },
  "red-ginseng": { slots: ["breakfast", "lunch"], why: "늦게 먹으면 잠이 안 올 수 있어 낮에 먹어요." },
  propolis: { slots: ["lunch", "breakfast"], why: "하루 한 번 물과 함께 먹어요." },
};

// 식사와 함께 먹어야 하는 영양제가 좋아하는 때를 모두 못 쓸 때(아침을 거르는 등) 옮겨 갈 수 있는 식후 칸
const MEAL_SLOTS: SlotId[] = ["breakfast", "lunch", "dinner"];

export function canPlan(id: string) {
  return id in TIMING;
}

// ---------- 약 ----------

export type MedId = "bp" | "diabetes" | "thinner" | "thyroid" | "antacid" | "cholesterol";

// fixed: 먹는 때가 정해진 약 (갑상선약은 아침 공복). 나머지는 의사·약사가 정해 준 때를 사용자가 고른다.
export const MEDICATIONS: {
  id: MedId;
  label: string;
  survey: (typeof MEDICATION_TYPES)[number];
  defaultSlot: SlotId;
  fixed?: string;
}[] = [
  { id: "bp", label: "혈압약", survey: "혈압약", defaultSlot: "breakfast" },
  { id: "diabetes", label: "당뇨약", survey: "당뇨약", defaultSlot: "breakfast" },
  { id: "thinner", label: "혈액을 묽게 하는 약", survey: "혈액을 묽게 하는 약 (와파린, 아스피린 등)", defaultSlot: "dinner" },
  {
    id: "thyroid",
    label: "갑상선약",
    survey: "갑상선약",
    defaultSlot: "wake",
    fixed: "보통 아침 공복, 식사 30분~1시간 전에 먹어요.",
  },
  { id: "antacid", label: "위장약 (위산 억제제)", survey: "위장약 (위산 억제제)", defaultSlot: "wake" },
  { id: "cholesterol", label: "콜레스테롤약", survey: "콜레스테롤약", defaultSlot: "dinner" },
];

export const SURVEY_TO_MED = Object.fromEntries(MEDICATIONS.map((m) => [m.survey, m.id])) as Record<
  (typeof MEDICATION_TYPES)[number],
  MedId
>;

// 약을 아예 함께 먹어도 되는지 상의가 필요한 영양제 (시간을 떼어도 해결되지 않는 경우)
const MED_WARNINGS: { med: MedId; ids: string[]; why: string }[] = [
  { med: "thinner", ids: ["omega3", "coq10", "glucosamine", "red-ginseng"], why: "혈액을 묽게 하는 약과 함께 먹으면 출혈 위험이나 약효가 달라질 수 있어요." },
  { med: "diabetes", ids: ["red-ginseng"], why: "당뇨약과 함께 먹으면 혈당이 더 내려갈 수 있어요." },
  { med: "bp", ids: ["coq10"], why: "혈압약과 함께 먹으면 혈압이 더 내려갈 수 있어요." },
  { med: "antacid", ids: ["iron", "calcium", "vitamin-b"], why: "위산 억제제를 오래 드시면 흡수가 줄 수 있어요." },
];

// ---------- 시간을 떼어야 하는 조합 ----------

type Entity = string; // 영양제 id 또는 "med:<MedId>"

const APART: { pair: [Entity, Entity]; minutes: number; why: string }[] = [
  { pair: ["iron", "calcium"], minutes: 120, why: "칼슘이 철분 흡수를 방해해요." },
  { pair: ["iron", "zinc"], minutes: 120, why: "철분과 아연은 흡수를 서로 방해해요." },
  { pair: ["calcium", "zinc"], minutes: 120, why: "칼슘을 많이 먹으면 아연 흡수가 줄 수 있어요." },
  ...["calcium", "iron", "magnesium", "multivitamin", "zinc"].map((id) => ({
    pair: ["med:thyroid", id] as [Entity, Entity],
    minutes: 240,
    why: "갑상선약은 미네랄과 가까이 먹으면 약 흡수가 줄어요.",
  })),
];

// 같은 때 먹으면 더 좋은 조합
const TOGETHER: { pair: [string, string]; why: string }[] = [
  { pair: ["iron", "vitamin-c"], why: "비타민C가 철분 흡수를 도와요." },
  { pair: ["calcium", "vitamin-d"], why: "비타민D가 칼슘 흡수를 도와요." },
  { pair: ["collagen", "vitamin-c"], why: "비타민C는 콜라겐을 만드는 데 필요해요." },
];

// 추천 설문의 '이미 먹는 영양제' 답을 플래너의 영양제로 바꾼다.
export const CURRENT_TO_IDS: Record<(typeof CURRENT_SUPPLEMENTS)[number], string[]> = {
  종합비타민: ["multivitamin"],
  비타민D: ["vitamin-d"],
  오메가3: ["omega3"],
  유산균: ["probiotics"],
  "칼슘·마그네슘": ["calcium", "magnesium"],
  비타민C: ["vitamin-c"],
};

// ---------- 계획 만들기 ----------

export type PlanEntry =
  | {
      kind: "supplement";
      id: string;
      why: string;
      // apart: 다른 것과 시간을 떼었다는 안내, together: 같이 먹으면 좋다는 안내
      note?: { kind: "apart" | "together"; text: string };
      warning?: string;
      tip?: string;
      dose?: { n: number; of: number }; // 하루 두 번 나눠 먹는 영양제의 몇 번째인지
    }
  | { kind: "med"; id: MedId; label: string; why: string };

export type PlanRow = { slot: SlotId; minutes: number; entries: PlanEntry[] };

export type PlanInput = {
  ids: string[];
  meds: { id: MedId; slot: SlotId }[];
  routine: Routine;
};

export function makePlan({ ids, meds, routine }: PlanInput): PlanRow[] {
  const times = slotMinutes(routine);
  const available = (slot: SlotId) => times[slot] !== undefined;
  const placed = new Map<Entity, SlotId>();
  const notes = new Map<string, { kind: "apart" | "together"; text: string }>();

  // 약은 의사·약사가 정해 준 때에 먼저 둔다. 고른 때가 없어졌으면(아침을 거름) 가장 가까운 식후로.
  for (const med of meds) {
    const slot = available(med.slot) ? med.slot : med.slot === "breakfast" ? "lunch" : med.slot;
    placed.set(`med:${med.id}`, slot);
  }

  const gap = (a: SlotId, b: SlotId) => Math.abs(times[a]! - times[b]!);
  const clashesAt = (id: string, slot: SlotId) =>
    APART.filter(({ pair }) => pair.includes(id)).flatMap(({ pair, minutes, why }) => {
      const other = pair[0] === id ? pair[1] : pair[0];
      const at = placed.get(other);
      return at !== undefined && gap(at, slot) < minutes ? [{ other, minutes, why }] : [];
    });

  const chosen = [...new Set(ids)].filter(canPlan);
  // 고를 수 있는 때가 적은 영양제부터 자리를 잡아야 다른 영양제를 옮겨 줄 여유가 생긴다.
  const order = [...chosen].sort((a, b) => TIMING[a].slots.length - TIMING[b].slots.length);
  for (const id of order) {
    const prefs = TIMING[id].slots.filter(available);
    // 좋아하는 때를 다 쓸 수 없거나 모두 겹치면 다른 식후 칸까지 살펴본다.
    const candidates = [...prefs, ...MEAL_SLOTS.filter((s) => available(s) && !prefs.includes(s))];
    const first = candidates[0];
    const free = candidates.find((slot) => clashesAt(id, slot).length === 0);
    if (free) {
      placed.set(id, free);
      if (free !== first) {
        const clash = clashesAt(id, first)[0];
        notes.set(id, { kind: "apart", text: `${clash.why} 그래서 ${clash.minutes / 60}시간 이상 떨어뜨렸어요.` });
      }
    } else {
      // 어디에 둬도 겹치면 먹기 좋은 때에 두고, 간격을 직접 두라고 알려준다.
      placed.set(id, first);
      const clash = clashesAt(id, first)[0];
      notes.set(id, {
        kind: "apart",
        text: `${clash.why} 하루 시간표로는 간격을 두기 어려워요. ${clash.minutes / 60}시간 이상 떨어뜨려 드세요.`,
      });
    }
  }

  // 같이 먹으면 좋은 짝(칼슘+비타민D 등)이 다른 때에 놓였으면, 짝이 좋아하는 때로 옮길 수 있는지 본다.
  // 옮겨 갈 때가 그 영양제도 먹기 좋은 때이고 다른 것과 겹치지 않을 때만 옮긴다.
  for (const { pair } of TOGETHER) {
    const [a, b] = pair;
    const at = placed.get(a);
    if (at === undefined || !placed.has(b) || placed.get(b) === at) continue;
    if (TIMING[b].slots.includes(at) && clashesAt(b, at).length === 0 && !notes.has(b)) placed.set(b, at);
  }

  // 하루 두 번 나눠 먹는 영양제(비타민C)는 첫 번째와 다른 식후 칸에 한 번 더 둔다.
  // 지금 나눠 먹는 영양제는 떼어야 하는 조합이 없어서 겹침은 따로 살피지 않는다.
  const secondAt = new Map<string, SlotId>();
  for (const id of chosen) {
    const slot = TIMING[id].second?.find((s) => available(s) && s !== placed.get(id));
    if (slot) secondAt.set(id, slot);
  }
  const takenAt = (id: string) => [placed.get(id), secondAt.get(id)].filter((s): s is SlotId => s !== undefined);

  for (const { pair, why } of TOGETHER) {
    const [a, b] = pair;
    if (!placed.has(a) || !placed.has(b) || notes.has(a)) continue;
    // 다른 때에 놓였어도 같이 먹으면 좋다는 것은 알려 준다.
    notes.set(a, {
      kind: "together",
      text: takenAt(b).includes(placed.get(a)!) ? why : `${why} 같은 때 함께 드셔도 좋아요.`,
    });
  }

  const warnings = new Map<string, string>();
  for (const { med, ids: warned, why } of MED_WARNINGS) {
    if (!meds.some((m) => m.id === med)) continue;
    for (const id of warned) if (placed.has(id) && !warnings.has(id)) warnings.set(id, `${why} 먹기 전에 의사·약사와 상의하세요.`);
  }

  return SLOT_IDS.filter(available)
    .map((slot) => ({
      slot,
      minutes: times[slot]!,
      entries: [
        ...meds
          .filter((m) => placed.get(`med:${m.id}`) === slot)
          .map((m): PlanEntry => {
            const info = MEDICATIONS.find((x) => x.id === m.id)!;
            return { kind: "med", id: m.id, label: info.label, why: info.fixed ?? "의사·약사가 알려 준 때에 드세요." };
          }),
        ...chosen
          .filter((id) => takenAt(id).includes(slot))
          .map((id): PlanEntry => {
            const split = secondAt.has(id);
            const isSecond = secondAt.get(id) === slot;
            return {
              kind: "supplement",
              id,
              // 빈속이 좋은 영양제를 식후로 옮겼으면 식후에 맞는 이유를 쓴다.
              why:
                TIMING[id].mealWhy && MEAL_SLOTS.includes(slot) && TIMING[id].slots[0] !== slot
                  ? TIMING[id].mealWhy
                  : TIMING[id].why,
              // 주의·안내 문구는 한 번만: 첫 번째 때에 붙이고, 나눠 먹는 안내는 마지막 때에 붙인다.
              note: isSecond ? undefined : notes.get(id),
              warning: isSecond ? undefined : warnings.get(id),
              tip: split && !isSecond ? undefined : TIMING[id].tip,
              dose: split ? { n: isSecond ? 2 : 1, of: 2 } : undefined,
            };
          }),
      ],
    }))
    .filter((row) => row.entries.length > 0)
    .sort((a, b) => a.minutes - b.minutes);
}
