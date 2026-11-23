import { CONCERNS, type ConcernId, type RecommendInput, type RecommendationResult, type SupplementInfo } from "./schema";

export type SupplementRecord = SupplementInfo & { id: string; concerns: ConcernId[] };

// 예시 데이터. 실제 서비스에서는 식품의약품안전처 「건강기능식품 기능성 원료 인정 현황」
// 공공데이터로 교체하면 된다. searchSupplements의 시그니처만 유지하면 검색 페이지는 수정할 필요가 없다.
const SAMPLE_SUPPLEMENTS: SupplementRecord[] = [
  {
    id: "multivitamin",
    name: "종합비타민·미네랄",
    category: "비타민·미네랄",
    concerns: ["fatigue", "immunity"],
    effects: ["부족하기 쉬운 비타민·미네랄을 고루 보충", "에너지 생성과 정상적인 면역 기능에 필요"],
    dailyIntake: "제품에 표시된 1일 섭취량 (보통 1일 1정)",
    howToTake: "아침 식사 직후에 물과 함께 먹으면 속 쓰림이 덜하고 흡수도 잘 됩니다.",
    cautions: [
      "다른 영양제와 같은 성분이 겹치지 않는지 확인하세요.",
      "흡연자는 베타카로틴 고함량 제품을 피하세요.",
    ],
  },
  {
    id: "vitamin-b",
    name: "비타민B군",
    category: "비타민",
    concerns: ["fatigue"],
    effects: ["탄수화물·단백질·지방에서 에너지를 만드는 데 필요", "피로감 개선에 도움"],
    dailyIntake: "제품에 표시된 1일 섭취량 (보통 1일 1정)",
    howToTake: "활동을 시작하는 아침이나 점심 식후에 먹는 것이 좋습니다.",
    cautions: ["소변이 진한 노란색이 될 수 있지만 정상입니다.", "저녁에 먹으면 잠들기 어려울 수 있어요."],
  },
  {
    id: "vitamin-d",
    name: "비타민D",
    category: "비타민",
    concerns: ["bones", "immunity"],
    effects: ["칼슘 흡수와 뼈 건강에 필요", "정상적인 면역 기능에 필요"],
    dailyIntake: "1일 400~2,000IU (상한 4,000IU)",
    howToTake: "기름에 녹는 비타민이라 지방이 있는 식사 직후에 먹으면 흡수가 잘 됩니다.",
    cautions: ["하루 4,000IU를 넘겨 오래 먹지 마세요.", "고칼슘혈증이나 신장 질환이 있으면 의사와 상의하세요."],
  },
  {
    id: "calcium",
    name: "칼슘",
    category: "미네랄",
    concerns: ["bones"],
    effects: ["뼈와 치아 형성에 필요", "골다공증 발생 위험 감소에 도움"],
    dailyIntake: "1일 300~700mg (식사로 섭취하는 양에 따라 조절)",
    howToTake: "한 번에 500mg 이하로 나누어 식후에 먹습니다. 비타민D와 함께 먹으면 좋아요.",
    cautions: [
      "철분과 같이 먹으면 흡수를 방해하니 2시간 이상 간격을 두세요.",
      "갑상선약·일부 항생제와는 시간 간격을 두어야 합니다.",
      "신장 결석 병력이 있으면 의사와 상의하세요.",
    ],
  },
  {
    id: "omega3",
    name: "오메가3 (EPA·DHA)",
    category: "지방산",
    concerns: ["blood", "eyes"],
    effects: ["혈중 중성지방 개선에 도움", "혈행 개선에 도움", "건조한 눈 개선에 도움"],
    dailyIntake: "EPA+DHA 합계 1일 500~2,000mg",
    howToTake: "식사 직후에 먹으면 비린 트림이 줄고 흡수가 잘 됩니다.",
    cautions: [
      "아스피린·와파린 등 피를 묽게 하는 약을 먹고 있다면 의사와 상의하세요.",
      "수술이나 치과 시술 1~2주 전에는 중단하는 것이 좋습니다.",
    ],
  },
  {
    id: "lutein",
    name: "루테인·지아잔틴",
    category: "식물성 원료",
    concerns: ["eyes"],
    effects: ["노화로 감소할 수 있는 황반 색소 밀도를 유지해 눈 건강에 도움"],
    dailyIntake: "루테인 1일 10~20mg",
    howToTake: "기름에 녹는 성분이라 식사 직후에 먹습니다.",
    cautions: ["피부가 약간 노랗게 될 수 있으며, 섭취를 줄이면 돌아옵니다."],
  },
  {
    id: "probiotics",
    name: "유산균 (프로바이오틱스)",
    category: "유산균",
    concerns: ["gut", "immunity"],
    effects: ["유익균 증식과 유해균 억제에 도움", "배변 활동 원활에 도움"],
    dailyIntake: "1일 1억~100억 CFU",
    howToTake: "제품 안내에 따라 공복 또는 식후에 꾸준히 먹습니다.",
    cautions: [
      "항생제를 먹는 중이라면 2시간 이상 간격을 두세요.",
      "처음 며칠은 배에 가스가 찰 수 있습니다.",
      "면역력이 크게 떨어진 환자는 의사와 상의하세요.",
    ],
  },
  {
    id: "magnesium",
    name: "마그네슘",
    category: "미네랄",
    concerns: ["sleep", "fatigue"],
    effects: ["에너지 이용과 신경·근육 기능 유지에 필요"],
    dailyIntake: "1일 100~350mg",
    howToTake: "저녁 식후에 먹으면 편안한 휴식에 도움이 됩니다.",
    cautions: [
      "많이 먹으면 설사를 할 수 있어요.",
      "신장 기능이 떨어져 있으면 의사와 상의하세요.",
      "일부 항생제·골다공증약과는 시간 간격을 두어야 합니다.",
    ],
  },
  {
    id: "vitamin-c",
    name: "비타민C",
    category: "비타민",
    concerns: ["immunity", "skin"],
    effects: ["유해산소로부터 세포를 보호", "결합조직(콜라겐) 형성과 기능 유지에 필요", "철분 흡수에 필요"],
    dailyIntake: "1일 100~1,000mg",
    howToTake: "물에 녹는 비타민이라 하루 두 번 나누어 식후에 먹으면 좋습니다.",
    cautions: ["고용량은 속 쓰림·설사를 일으킬 수 있어요.", "신장 결석 병력이 있으면 고용량을 피하세요."],
  },
  {
    id: "zinc",
    name: "아연",
    category: "미네랄",
    concerns: ["immunity", "skin"],
    effects: ["정상적인 면역 기능에 필요", "정상적인 세포 분열에 필요"],
    dailyIntake: "1일 8~15mg (상한 35mg)",
    howToTake: "빈속에 먹으면 메스꺼울 수 있으니 식후에 먹습니다.",
    cautions: ["고용량을 오래 먹으면 구리 결핍이 생길 수 있어요.", "칼슘·철분과는 시간 간격을 두세요."],
  },
  {
    id: "collagen",
    name: "콜라겐 펩타이드",
    category: "단백질",
    concerns: ["skin"],
    effects: ["피부 보습에 도움", "자외선으로 인한 피부 손상으로부터 피부 건강 유지에 도움"],
    dailyIntake: "제품에 표시된 1일 섭취량 (보통 1,000~3,000mg)",
    howToTake: "시간에 관계없이 꾸준히 먹되, 비타민C와 함께 먹으면 좋습니다.",
    cautions: ["어류·돼지 등 원료에 알레르기가 있다면 원료를 확인하세요."],
  },
  {
    id: "milk-thistle",
    name: "밀크씨슬 (실리마린)",
    category: "식물성 원료",
    concerns: ["liver"],
    effects: ["간 건강에 도움을 줄 수 있음"],
    dailyIntake: "실리마린 1일 130mg",
    howToTake: "식후에 물과 함께 먹습니다.",
    cautions: [
      "국화과 식물에 알레르기가 있으면 피하세요.",
      "간 질환으로 치료 중이라면 의사와 상의하세요.",
      "술을 마셔도 된다는 뜻은 아닙니다.",
    ],
  },
  {
    id: "iron",
    name: "철분",
    category: "미네랄",
    concerns: ["fatigue"],
    effects: ["체내 산소 운반과 혈액 생성에 필요", "에너지 생성에 필요"],
    dailyIntake: "1일 10~15mg (임신 중에는 의사 안내에 따름)",
    howToTake: "비타민C와 함께 먹으면 흡수가 잘 됩니다. 속이 불편하면 식후에 드세요.",
    cautions: [
      "변비나 검은 변이 생길 수 있어요.",
      "차·커피·우유·칼슘과는 2시간 이상 간격을 두세요.",
      "빈혈 검사 없이 고용량을 오래 먹지 마세요.",
    ],
  },
  {
    id: "folate",
    name: "엽산",
    category: "비타민",
    concerns: [],
    effects: ["태아 신경관의 정상 발달에 필요", "세포와 혈액 생성에 필요"],
    dailyIntake: "1일 400μg (임신 계획 중이거나 임신 초기)",
    howToTake: "임신을 계획한다면 3개월 전부터 매일 같은 시간에 먹는 것이 좋습니다.",
    cautions: ["상한량(1,000μg)을 넘기지 마세요.", "복용 중인 산전 영양제와 중복되지 않는지 확인하세요."],
  },
  {
    id: "coq10",
    name: "코엔자임Q10",
    category: "기타 원료",
    concerns: ["blood"],
    effects: ["항산화에 도움", "높은 혈압 감소에 도움"],
    dailyIntake: "1일 90~100mg",
    howToTake: "기름에 녹는 성분이라 식사 직후에 먹으면 흡수가 잘 됩니다.",
    cautions: [
      "어린이, 임산부·수유부는 섭취를 피하세요.",
      "혈압약을 먹고 있다면 혈압이 더 내려갈 수 있어 의사와 상의하세요.",
      "와파린을 먹고 있다면 약효에 영향을 줄 수 있어 의사와 상의하세요.",
    ],
  },
  {
    id: "biotin",
    name: "비오틴",
    category: "비타민",
    concerns: [],
    effects: ["지방, 탄수화물, 단백질 대사와 에너지 생성에 필요"],
    dailyIntake: "1일 30μg (충분섭취량)",
    howToTake: "물에 녹는 비타민이라 시간에 관계없이 하루 한 번 먹으면 됩니다.",
    cautions: [
      "고함량 비오틴은 갑상선·심장 관련 혈액검사 결과를 틀리게 만들 수 있어요. 검사 전에 먹고 있다고 꼭 알리세요.",
      "탈모 개선은 식약처가 인정한 기능이 아니에요.",
    ],
  },
  {
    id: "glucosamine",
    name: "글루코사민",
    category: "기타 원료",
    concerns: ["bones"],
    effects: ["관절 및 연골 건강에 도움을 줄 수 있음"],
    dailyIntake: "1일 1.5~2.6g",
    howToTake: "식후에 물과 함께 먹고, 효과를 보려면 몇 달 꾸준히 먹어야 합니다.",
    cautions: [
      "게·새우 껍질로 만든 제품이 많아 갑각류 알레르기가 있으면 원료를 확인하세요.",
      "와파린 등 피를 묽게 하는 약을 먹고 있다면 의사와 상의하세요.",
    ],
  },
  {
    id: "red-ginseng",
    name: "홍삼",
    category: "식물성 원료",
    concerns: ["fatigue", "immunity"],
    effects: ["면역력 증진에 도움", "피로 개선에 도움", "혈소판 응집 억제를 통한 혈액 흐름에 도움", "기억력 개선에 도움", "항산화에 도움"],
    dailyIntake: "진세노사이드 Rg1, Rb1, Rg3 합계 1일 3~80mg",
    howToTake: "진액·스틱·캡슐 등 형태가 다양하니 제품에 표시된 1일 섭취량을 지켜 꾸준히 먹습니다.",
    cautions: [
      "당뇨약을 먹고 있다면 혈당이 더 내려갈 수 있어 의사와 상의하세요.",
      "와파린 등 피를 묽게 하는 약을 먹고 있다면 의사와 상의하세요.",
      "잠이 잘 안 오거나 가슴이 두근거리면 양을 줄이거나 중단하세요.",
    ],
  },
  {
    id: "propolis",
    name: "프로폴리스",
    category: "기타 원료",
    concerns: [],
    effects: ["항산화에 도움", "입안(구강)에서의 항균 작용에 도움"],
    dailyIntake: "총 플라보노이드 1일 16~17mg",
    howToTake: "액상은 물에 몇 방울 타서, 캡슐은 물과 함께 하루 한 번 먹습니다.",
    cautions: [
      "벌에 쏘였을 때나 꽃가루·벌꿀에 알레르기가 있었다면 피하세요.",
      "어린이, 임산부·수유부는 먹기 전에 전문가와 상의하세요.",
      "액상 제품 중에는 알코올(주정)로 추출한 것이 있으니 라벨을 확인하세요.",
    ],
  },
];

function toInfo({ name, category, effects, dailyIntake, howToTake, cautions }: SupplementRecord): SupplementInfo {
  return { name, category, effects, dailyIntake, howToTake, cautions };
}

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

// 사람들이 건강 고민을 말할 때 쓰는 일상어. "잠이 안 와요", "피곤해요"처럼 검색해도 해당 고민의 영양제가 나오게 한다.
const CONCERN_KEYWORDS: Record<ConcernId, string[]> = {
  fatigue: ["피곤", "피로", "활력", "기운", "에너지", "무기력", "지침", "나른"],
  immunity: ["면역", "감기", "잔병"],
  eyes: ["눈", "시력", "침침", "안구", "황반"],
  bones: ["뼈", "관절", "골다공증", "무릎", "골밀도"],
  gut: ["장", "변비", "소화", "배변", "설사", "더부룩"],
  sleep: ["잠", "잠이", "잠을", "못자", "불면", "수면", "숙면", "스트레스", "긴장", "예민", "불안"],
  blood: ["혈행", "혈관", "혈액순환", "콜레스테롤", "중성지방"],
  skin: ["피부", "주름", "탄력", "보습", "건조"],
  liver: ["간", "음주", "술", "숙취"],
};

// 검색어가 일상어의 일부이거나("피" → 피곤), 두 글자 이상 일상어가 검색 문장에 들어 있으면 찾는다("잠이 안 와요" → 잠이).
// 한 글자 일상어(잠, 눈, 장, 간 등)는 "간식", "장미"처럼 엉뚱한 단어에 걸리지 않도록 정확히 같을 때만 찾는다.
const matchesConcern = (q: string, id: ConcernId) =>
  CONCERN_KEYWORDS[id].some((word) => word.includes(q) || (word.length >= 2 && q.includes(word)));

export async function searchSupplements(query: string): Promise<SupplementRecord[]> {
  const q = normalize(query);
  if (!q) return [];

  const concernLabels = (record: SupplementRecord) =>
    record.concerns.map((id) => CONCERNS.find((c) => c.id === id)!.label);

  return SAMPLE_SUPPLEMENTS.filter(
    (supplement) =>
      [supplement.name, supplement.category, ...supplement.effects, ...concernLabels(supplement)].some((field) =>
        normalize(field).includes(q),
      ) || supplement.concerns.some((id) => matchesConcern(q, id)),
  );
}

export async function getAllSupplements(): Promise<SupplementRecord[]> {
  return SAMPLE_SUPPLEMENTS;
}

// AI 추천 프롬프트에 넣는 목록과 결과 대조에 쓰는 동기 버전
export function listSupplements(): readonly SupplementRecord[] {
  return SAMPLE_SUPPLEMENTS;
}

export const POPULAR_KEYWORDS = ["비타민D", "오메가3", "유산균", "피로", "눈 건강", "마그네슘"];

const OLDER_AGE_GROUPS: RecommendInput["ageGroup"][] = ["50대", "60대 이상"];

// 이미 먹는 영양제(설문 답)와 겹치는 DB 영양제. 같은 성분을 또 추천하지 않으려고 쓴다.
const ALREADY_TAKING: Record<RecommendInput["currentSupplements"][number], string[]> = {
  종합비타민: ["multivitamin", "vitamin-b"],
  비타민D: ["vitamin-d"],
  오메가3: ["omega3"],
  유산균: ["probiotics"],
  "칼슘·마그네슘": ["calcium", "magnesium"],
  비타민C: ["vitamin-c"],
};

// 하루에 먹을 수 있는 개수 답변에 맞춘 최대 추천 수.
const PILL_LIMIT_COUNT = { "하루 1~2알": 2, "하루 3~4알": 3, 상관없어요: 4 } as const;

// ANTHROPIC_API_KEY 없이 실행할 때 쓰는 규칙 기반 추천.
// 고른 고민과 많이 겹치는 영양제를 우선으로, 나이·생활 습관·임신 여부에 따라 몇 가지를 보정한다.
export function recommendFromDb(input: RecommendInput): RecommendationResult {
  const older = OLDER_AGE_GROUPS.includes(input.ageGroup);
  const pregnant = input.sex === "여성" && input.pregnant;
  const taking = new Set(input.currentSupplements.flatMap((name) => ALREADY_TAKING[name]));
  const littleSun = input.sunlight === "거의 안 쬐어요";
  const noFish = input.dietGaps.includes("생선을 거의 안 먹어요");
  const fewVegetables = input.dietGaps.includes("채소·과일을 적게 먹어요");
  const irregularMeals = input.meals === "자주 거르거나 불규칙해요";
  const drinks = input.habits.includes("술을 자주 마셔요");
  const screens = input.habits.includes("화면을 오래 봐요");
  const takesBloodThinner = input.medicationTypes.some((m) => m.startsWith("혈액을 묽게"));
  const takesDiabetesMed = input.medicationTypes.includes("당뇨약");
  const takesBloodPressureMed = input.medicationTypes.includes("혈압약");

  const scored = SAMPLE_SUPPLEMENTS.map((supplement) => {
    const matched = supplement.concerns.filter((id) => input.concerns.includes(id));
    const extraReasons: string[] = [];
    let score = matched.length * 10;
    // 나이가 들수록 뼈 건강 영양제가 더 중요해진다.
    if (older && supplement.concerns.includes("bones")) score += 3;
    if (littleSun && supplement.id === "vitamin-d") {
      score += 8;
      extraReasons.push("햇빛을 거의 쬐지 않으면 몸에서 비타민D를 만들기 어려워요.");
    }
    if (noFish && supplement.id === "omega3") {
      score += 6;
      extraReasons.push("생선을 잘 먹지 않으면 오메가3가 부족하기 쉬워요.");
    }
    if ((fewVegetables || irregularMeals) && supplement.id === "multivitamin") {
      score += 6;
      extraReasons.push("식사가 고르지 않을 때 기본 비타민·미네랄을 채우는 데 좋아요.");
    }
    if (drinks && supplement.id === "milk-thistle") score += 4;
    if (screens && supplement.id === "lutein") score += 4;
    // 철분은 임신 중 고용량 여부를 의사가 정해야 해서 기본 추천에서는 뺀다.
    if (pregnant && supplement.id === "iron") score = 0;
    // 혈액을 묽게 하는 약과 오메가3는 출혈 위험 때문에 기본 추천에서 뺀다.
    if (takesBloodThinner && supplement.id === "omega3") score = 0;
    // 약과 함께 먹을 때 상담이 필요한 원료도 기본 추천에서 뺀다.
    if (takesBloodThinner && ["coq10", "glucosamine", "red-ginseng"].includes(supplement.id)) score = 0;
    if (takesDiabetesMed && supplement.id === "red-ginseng") score = 0;
    if (takesBloodPressureMed && supplement.id === "coq10") score = 0;
    // 임신 중 섭취를 피해야 하는 원료
    if (pregnant && supplement.id === "coq10") score = 0;
    if (taking.has(supplement.id)) score = 0;
    return { supplement, matched, extraReasons, score };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(PILL_LIMIT_COUNT[input.pillLimit ?? "상관없어요"], pregnant ? 3 : 4));

  const recommendations: RecommendationResult["recommendations"] = scored.map(
    ({ supplement, matched, extraReasons }, index) => {
      const labels = matched.map((id) => CONCERNS.find((c) => c.id === id)!.label);
      const reasons = [
        labels.length > 0 && `고르신 '${labels.join("', '")}' 고민에 도움이 될 수 있어요.`,
        ...extraReasons,
      ].filter(Boolean);
      return {
        ...toInfo(supplement),
        id: supplement.id,
        reason: reasons.length > 0 ? reasons.join(" ") : `${input.ageGroup}에는 뼈 건강을 챙기는 것이 좋아요.`,
        priority: index < 2 ? "high" : "medium",
      };
    },
  );

  if (pregnant) {
    recommendations.unshift({
      ...toInfo(SAMPLE_SUPPLEMENTS.find((s) => s.id === "folate")!),
      id: "folate",
      reason: "임신 중이거나 임신을 계획하고 있다면 가장 먼저 챙겨야 할 영양제예요.",
      priority: "high",
    });
  }

  const medications = [...input.medicationTypes, input.medications].filter(Boolean);
  const generalCautions = [
    "영양제는 식사를 대신하지 않아요. 한 번에 여러 가지를 시작하기보다 하나씩 늘려가세요.",
  ];
  if (input.currentSupplements.length > 0) {
    generalCautions.unshift(
      `이미 드시는 영양제(${input.currentSupplements.join(", ")})와 성분이 겹치지 않는지 라벨을 한 번 확인하세요.`,
    );
  }
  if (medications.length > 0) {
    generalCautions.unshift(
      `복용 중인 약(${medications.join(", ")})이 있으니, 영양제를 시작하기 전에 약사나 의사에게 함께 먹어도 되는지 꼭 확인하세요.`,
    );
  }
  if (pregnant) {
    generalCautions.unshift("임신 중에는 어떤 영양제든 시작하기 전에 담당 의사와 상의하세요.");
  }

  const lifestyleTips = [
    littleSun && "하루 10~20분 정도 햇빛을 쬐며 걸어보세요. 비타민D를 만드는 데 도움이 돼요.",
    irregularMeals && "식사를 거르지 않는 것이 영양제보다 먼저예요. 간단하게라도 세 끼를 챙겨보세요.",
    fewVegetables && "끼니마다 채소 반찬을 한 가지씩 더해보세요.",
    noFish && "고등어·연어 같은 등푸른생선을 일주일에 두 번 정도 드셔보세요.",
    input.exercise === "거의 안 해요" && "가벼운 걷기부터 시작해 하루 30분 움직이는 것을 목표로 해보세요.",
    drinks && "술은 횟수와 양을 줄이는 것이 간 건강에 가장 중요해요.",
    input.habits.includes("커피를 하루 3잔 이상 마셔요") &&
      "커피는 철분·칼슘 흡수를 방해할 수 있어 영양제와 1~2시간 간격을 두세요.",
  ].filter((tip): tip is string => Boolean(tip));

  return {
    summary: `${input.ageGroup} ${input.sex}에게 맞춘 기본 추천 ${recommendations.length}가지예요.`,
    recommendations,
    generalCautions,
    lifestyleTips: lifestyleTips.length > 0 ? lifestyleTips : ["물을 충분히 마시고, 잠을 7시간 정도 자는 것이 기본이에요."],
  };
}

export async function getSupplement(id: string): Promise<SupplementRecord | undefined> {
  return SAMPLE_SUPPLEMENTS.find((supplement) => supplement.id === id);
}
