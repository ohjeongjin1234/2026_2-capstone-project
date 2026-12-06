import { ANSWER_SHORT, CONCERNS, type ConcernId, type RecommendInput, type RecommendationResult, type SupplementInfo } from "./schema";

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
    effects: ["탄수화물·단백질·지방에서 에너지를 만드는 데 필요"],
    dailyIntake: "제품에 표시된 1일 섭취량 (보통 1일 1정)",
    howToTake: "활동을 시작하는 아침이나 점심 식후에 먹는 것이 좋습니다.",
    cautions: ["소변이 진한 노란색이 될 수 있지만 정상입니다.", "저녁에 먹으면 잠들기 어려울 수 있어요."],
  },
  {
    id: "vitamin-d",
    name: "비타민D",
    category: "비타민",
    concerns: ["bones"],
    effects: ["칼슘과 인의 흡수와 이용에 필요", "뼈의 형성과 유지에 필요", "골다공증 발생 위험 감소에 도움"],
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
    howToTake: "식후에 먹고, 저녁에 챙기는 사람이 많아요. 양이 많으면 두 번에 나눠 드세요.",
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
    concerns: ["skin"],
    effects: ["유해산소로부터 세포를 보호", "결합조직(콜라겐) 형성과 기능 유지에 필요", "철분 흡수에 필요"],
    dailyIntake: "1일 100~1,000mg",
    howToTake: "물에 녹는 비타민이라 식후에 먹고, 하루 500mg이 넘으면 두 번에 나누어 먹으면 좋습니다.",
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
    concerns: [],
    effects: ["체내 산소 운반과 혈액 생성에 필요", "에너지 생성에 필요"],
    dailyIntake: "성인 권장섭취량 1일 6~12mg (임신 중에는 의사 안내에 따름)",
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
const YOUNGER_AGE_GROUPS: RecommendInput["ageGroup"][] = ["10대", "20대", "30대", "40대"];

// 이미 먹는 영양제(설문 답)와 겹치는 DB 영양제. 같은 성분을 또 추천하지 않으려고 쓴다.
const ALREADY_TAKING: Record<RecommendInput["currentSupplements"][number], string[]> = {
  종합비타민: ["multivitamin", "vitamin-b"],
  비타민D: ["vitamin-d"],
  오메가3: ["omega3"],
  유산균: ["probiotics"],
  "칼슘·마그네슘": ["calcium", "magnesium"],
  비타민C: ["vitamin-c"],
};

// 고른 고민에 이 영양제가 왜 맞는지. "고민에 도움이 될 수 있어요"만 반복되지 않게 영양제·고민마다 이유를 적는다.
// 식약처가 인정한 기능성 범위 안에서만 쓴다.
const CONCERN_REASONS: Record<string, Partial<Record<ConcernId, string>>> = {
  multivitamin: {
    fatigue: "피로하다면 에너지를 만드는 데 쓰이는 비타민B군·마그네슘 등을 한 알로 고루 채우기 좋아요.",
    immunity: "정상적인 면역 기능에 필요한 아연 등 여러 영양소를 한 알로 고루 채울 수 있어요.",
  },
  "vitamin-b": { fatigue: "비타민B군은 먹은 음식을 에너지로 바꾸는 데 쓰여서, 피로할 때 먼저 챙겨볼 만해요." },
  "vitamin-d": { bones: "비타민D는 칼슘이 몸에 잘 흡수되도록 도와 뼈 건강에 필요해요." },
  calcium: { bones: "칼슘은 뼈와 치아를 이루는 주성분이라 뼈 건강의 기본이에요." },
  omega3: {
    blood: "오메가3는 혈중 중성지방과 혈행 개선에 도움을 줘요.",
    eyes: "오메가3는 건조한 눈 개선에 도움을 줄 수 있어요.",
  },
  // '화면을 오래 봐요' 이유와 같은 문장으로 둬서 둘 다 해당할 때 한 번만 나오게 한다.
  lutein: { eyes: "루테인은 황반 색소 밀도 유지에 도움을 줘요." },
  probiotics: {
    gut: "유산균은 장 속 유익균을 늘리고 배변 활동을 원활하게 하는 데 도움을 줘요.",
    immunity: "장 건강을 챙기는 기본 영양제예요. 면역 기능을 인정받은 제품은 일부 균주뿐이니 라벨을 확인하세요.",
  },
  magnesium: {
    sleep: "마그네슘은 신경과 근육 기능 유지에 필요해서, 긴장이 잦을 때 챙겨볼 만해요.",
    fatigue: "마그네슘은 몸이 에너지를 이용하는 데 필요한 미네랄이에요.",
  },
  "vitamin-c": {
    skin: "비타민C는 유해산소로부터 세포를 보호하고, 피부 탄력을 주는 콜라겐을 만드는 데도 필요해요.",
  },
  zinc: {
    immunity: "아연은 정상적인 면역 기능에 필요한 미네랄이에요.",
    skin: "새 세포가 만들어지는 정상적인 세포 분열에도 아연이 필요해요.",
  },
  collagen: { skin: "콜라겐은 피부 보습과 자외선으로 인한 피부 손상으로부터 피부 건강 유지에 도움을 줘요." },
  "milk-thistle": { liver: "밀크씨슬은 간 건강에 도움을 줄 수 있는 원료예요." },
  coq10: { blood: "코엔자임Q10은 높은 혈압 감소에 도움을 줄 수 있어요." },
  glucosamine: { bones: "글루코사민은 관절과 연골 건강에 도움을 줄 수 있어요." },
  "red-ginseng": {
    fatigue: "홍삼은 피로 개선에 도움을 주는 대표적인 원료예요.",
    immunity: "홍삼은 면역력 증진에 도움을 줘요.",
  },
};

// 함께 추천됐을 때 알려 줄 조합. apart: 시간을 떼어 먹을 것, together: 같이 먹으면 좋은 것.
const PAIR_NOTES: { ids: [string, string]; apart: boolean; note: string }[] = [
  { ids: ["iron", "calcium"], apart: true, note: "철분과 칼슘은 함께 먹으면 흡수를 서로 방해해요. 2시간 이상 떨어뜨려 드세요." },
  { ids: ["iron", "zinc"], apart: true, note: "철분과 아연은 흡수를 서로 방해해요. 2시간 이상 떨어뜨려 드세요." },
  { ids: ["calcium", "zinc"], apart: true, note: "칼슘과 아연은 2시간 정도 떨어뜨려 드시는 것이 좋아요." },
  { ids: ["vitamin-d", "calcium"], apart: false, note: "비타민D와 칼슘은 함께 먹으면 좋아요. 비타민D가 칼슘 흡수를 도와요." },
  { ids: ["iron", "vitamin-c"], apart: false, note: "철분과 비타민C는 함께 먹으면 좋아요. 비타민C가 철분 흡수를 도와요." },
  { ids: ["collagen", "vitamin-c"], apart: false, note: "콜라겐과 비타민C는 함께 먹으면 좋아요." },
];

// 고른 고민에 맞춘 생활 습관 팁. 생활 습관 답변에서 나온 팁이 모자랄 때 채운다.
const CONCERN_TIPS: Record<ConcernId, string> = {
  fatigue: "피로가 계속되면 잠을 먼저 챙겨 보세요. 같은 시간에 자고 일어나는 것만으로도 달라져요.",
  immunity: "잠을 충분히 자고 손을 자주 씻는 것이 면역 관리의 기본이에요.",
  eyes: "화면을 20분 보면 20초쯤 먼 곳을 바라보며 눈을 쉬게 해주세요.",
  bones: "걷기·계단 오르기처럼 체중이 실리는 운동이 뼈를 튼튼하게 해요.",
  gut: "물을 충분히 마시고, 채소·잡곡처럼 식이섬유가 많은 음식을 곁들여 보세요.",
  sleep: "잠들기 1시간 전에는 화면을 끄고, 오후에는 커피를 줄여 보세요.",
  blood: "짜고 기름진 음식을 줄이고, 하루 30분 빠르게 걷기를 해보세요.",
  skin: "자외선 차단제를 바르고 물을 자주 마시는 것이 피부 관리의 기본이에요.",
  liver: "술을 줄이고 늦은 야식을 피하는 것이 간 건강에 가장 중요해요.",
};

// 하루에 먹을 수 있는 개수 답변에 맞춘 최대 추천 수.
const PILL_LIMIT_COUNT = { "하루 1~2알": 2, "하루 3~4알": 3, 상관없어요: 4 } as const;

// 설문 답변 하나가 어떤 영양제를 얼마나 밀어주는지와 그 이유.
// must: 이 답변 때문에 꼭 챙겨야 할 영양제가 있으면, 자리가 남는 한 결과에 하나는 들어가게 한다.
// (예: '햇빛을 거의 안 쬐어요'를 골랐는데 비타민D가 빠지면 설문 안내와 결과가 어긋나 보인다.)
type Signal = {
  answer: string;
  must?: boolean;
  boosts: Record<string, { score: number; reason: string }>;
};

// 고민 하나와 맞으면 10점. must 신호는 고민 하나와 비슷한 무게로 둬서 고민과 생활 습관이 함께 반영되게 한다.
const CONCERN_SCORE = 10;

function signalsOf(input: RecommendInput): Signal[] {
  const signals: (Signal | false)[] = [
    input.sunlight === "거의 안 쬐어요" && {
      answer: ANSWER_SHORT.sunlight[input.sunlight],
      must: true,
      boosts: { "vitamin-d": { score: 10, reason: "햇빛을 거의 쬐지 않으면 몸에서 비타민D를 만들기 어려워요." } },
    },
    input.sunlight === "하루 10~30분" && {
      answer: ANSWER_SHORT.sunlight[input.sunlight],
      boosts: { "vitamin-d": { score: 3, reason: "햇빛 쬐는 시간이 짧은 편이라 비타민D가 모자라기 쉬워요." } },
    },
    input.dietGaps.includes("생선을 거의 안 먹어요") && {
      answer: ANSWER_SHORT.dietGaps["생선을 거의 안 먹어요"],
      must: true,
      boosts: { omega3: { score: 10, reason: "생선을 잘 먹지 않으면 오메가3가 부족하기 쉬워요." } },
    },
    input.dietGaps.includes("고기를 거의 안 먹어요") && {
      answer: ANSWER_SHORT.dietGaps["고기를 거의 안 먹어요"],
      must: true,
      boosts: {
        iron: { score: 7, reason: "고기를 잘 먹지 않으면 철분이 부족해지기 쉬워요." },
        "vitamin-b": { score: 7, reason: "고기를 잘 먹지 않으면 비타민B12가 부족해지기 쉬워요." },
      },
    },
    input.dietGaps.includes("우유·유제품을 거의 안 먹어요") && {
      answer: ANSWER_SHORT.dietGaps["우유·유제품을 거의 안 먹어요"],
      must: true,
      boosts: { calcium: { score: 9, reason: "우유·유제품을 잘 먹지 않으면 칼슘이 부족해지기 쉬워요." } },
    },
    input.dietGaps.includes("채소·과일을 적게 먹어요") && {
      answer: ANSWER_SHORT.dietGaps["채소·과일을 적게 먹어요"],
      must: true,
      boosts: {
        multivitamin: { score: 7, reason: "채소·과일이 적은 식단에서 기본 비타민·미네랄을 채우는 데 좋아요." },
        "vitamin-c": { score: 7, reason: "채소·과일을 적게 먹으면 비타민C가 부족해지기 쉬워요." },
      },
    },
    input.meals === "자주 거르거나 불규칙해요" && {
      answer: ANSWER_SHORT.meals[input.meals],
      must: true,
      boosts: { multivitamin: { score: 9, reason: "식사가 고르지 않을 때 기본 비타민·미네랄을 채우는 데 좋아요." } },
    },
    input.meals === "가끔 거르는 편이에요" && {
      answer: ANSWER_SHORT.meals[input.meals],
      boosts: { multivitamin: { score: 4, reason: "식사를 거르는 날의 기본 비타민·미네랄을 채우는 데 좋아요." } },
    },
    input.exercise === "주 3회 이상" && {
      answer: ANSWER_SHORT.exercise[input.exercise],
      boosts: { magnesium: { score: 4, reason: "운동을 자주 한다면 근육 기능에 필요한 마그네슘을 챙겨볼 만해요." } },
    },
    input.habits.includes("술을 자주 마셔요") && {
      answer: ANSWER_SHORT.habits["술을 자주 마셔요"],
      must: true,
      boosts: {
        "milk-thistle": { score: 10, reason: "술을 자주 마신다면 간 건강을 함께 챙겨볼 만해요." },
        "vitamin-b": { score: 4, reason: "술을 자주 마시면 비타민B군이 부족해지기 쉬워요." },
      },
    },
    input.habits.includes("담배를 피워요") && {
      answer: ANSWER_SHORT.habits["담배를 피워요"],
      must: true,
      boosts: { "vitamin-c": { score: 8, reason: "담배를 피우면 비타민C가 더 많이 필요해요." } },
    },
    input.habits.includes("스트레스를 많이 받아요") && {
      answer: ANSWER_SHORT.habits["스트레스를 많이 받아요"],
      must: true,
      boosts: {
        magnesium: { score: 7, reason: "스트레스로 긴장이 잦다면 신경 기능에 필요한 마그네슘을 챙겨볼 만해요." },
        "vitamin-b": { score: 4, reason: "비타민B군은 신경이 제 기능을 하는 데 필요해요." },
      },
    },
    input.habits.includes("화면을 오래 봐요") && {
      answer: ANSWER_SHORT.habits["화면을 오래 봐요"],
      must: true,
      boosts: {
        lutein: { score: 10, reason: "화면을 오래 보면 눈이 쉽게 지쳐요. 루테인은 황반 색소 밀도 유지에 도움을 줘요." },
        omega3: { score: 4, reason: "화면을 오래 보면 눈이 마르기 쉬워요. 오메가3는 건조한 눈 개선에 도움을 줄 수 있어요." },
      },
    },
    // 월경이 있는 나이의 여성은 철분이 부족해지기 쉽다. 철분은 검사 없이 아무에게나 권할 영양제가 아니라서
    // 피로 고민으로는 이 경우(와 고기를 안 먹는 경우)에만 철분이 올라오게 하고, 남성·50대 이상에게는 권하지 않는다.
    input.sex === "여성" && YOUNGER_AGE_GROUPS.includes(input.ageGroup) && input.concerns.includes("fatigue") && {
      answer: `${input.ageGroup} 여성`,
      boosts: {
        iron: {
          // 피로 고민과 맞는 다른 영양제(10점)보다 조금 앞서게 한다.
          score: CONCERN_SCORE + 3,
          reason: `${input.ageGroup} 여성은 철분이 부족해지기 쉬운 편이에요. 철분이 모자라면 몸에 산소가 잘 돌지 않아 쉽게 지쳐요.`,
        },
      },
    },
    OLDER_AGE_GROUPS.includes(input.ageGroup) && {
      answer: input.ageGroup,
      boosts: Object.fromEntries(
        ["vitamin-d", "calcium", "glucosamine"].map((id) => [
          id,
          { score: 3, reason: `${input.ageGroup}에는 뼈 건강을 챙기는 것이 좋아요.` },
        ]),
      ),
    },
  ];
  return signals.filter((signal): signal is Signal => Boolean(signal));
}

// 드시는 약·임신·이미 먹는 영양제 때문에 기본 추천에서 빼는 영양제와 그 이유.
function exclusionsOf(input: RecommendInput, pregnant: boolean) {
  const excluded = new Map<string, string>();
  const exclude = (ids: string[], why: string) => ids.forEach((id) => excluded.has(id) || excluded.set(id, why));
  if (input.medicationTypes.some((m) => m.startsWith("혈액을 묽게"))) {
    // 출혈 위험이나 약효 변화 때문에 상담이 필요한 원료
    exclude(["omega3", "coq10", "glucosamine", "red-ginseng"], "혈액을 묽게 하는 약을 드셔서");
  }
  if (input.medicationTypes.includes("당뇨약")) exclude(["red-ginseng"], "당뇨약을 드셔서");
  if (input.medicationTypes.includes("혈압약")) exclude(["coq10"], "혈압약을 드셔서");
  // 철분은 임신 중 필요량이 늘지만 얼마나 먹을지는 의사가 정해야 하고, 코엔자임Q10은 임신 중 피해야 한다.
  // 철분을 '임신 중이라 뺐다'고만 쓰면 해로운 것처럼 읽혀서 이유를 따로 적는다.
  // 홍삼·밀크씨슬·글루코사민은 임신 중 안전성이 충분히 확인되지 않아 기본 추천에서 뺀다.
  if (pregnant) {
    exclude(["iron"], "임신 중이거나 계획 중이면 철분이 얼마나 필요한지 담당 의사가 검사 후 정해야 해서");
    exclude(["coq10", "red-ginseng", "milk-thistle", "glucosamine", "propolis"], "임신 중 안전성이 충분히 확인되지 않아");
  }
  // 이미 먹는 영양제는 따로 안내하므로 이유를 비워 둔다.
  for (const name of input.currentSupplements) exclude(ALREADY_TAKING[name], "");
  return excluded;
}

// 끝 글자에 받침이 있으면 "은", 없으면 "는" (글루코사민은, 코엔자임Q10은, 홍삼은)
function withTopic(word: string) {
  const last = word.at(-1) ?? "";
  const code = last.charCodeAt(0) - 0xac00;
  const batchim =
    code >= 0 && code < 11172 ? code % 28 !== 0 : /[0-9]/.test(last) ? "013678".includes(last) : /[LMNR]/i.test(last);
  return `${word}${batchim ? "은" : "는"}`;
}

// 드시는 약에 맞춘 주의사항. 일반적인 복용 간격 안내만 하고 약을 바꾸라는 말은 하지 않는다.
const MEDICATION_CAUTIONS: Partial<Record<RecommendInput["medicationTypes"][number], string>> = {
  갑상선약: "갑상선약은 칼슘·철분·마그네슘과 함께 먹으면 약 흡수가 줄 수 있어요. 시간 간격을 약사에게 확인하세요.",
  "위장약 (위산 억제제)": "위산 억제제를 오래 드시면 비타민B12·칼슘·철분 흡수가 줄 수 있어요. 약사와 상의해 보세요.",
  콜레스테롤약: "콜레스테롤약을 드신다면 새 영양제를 시작하기 전에 의사나 약사에게 알려 주세요.",
};

// ANTHROPIC_API_KEY 없이 실행하거나 AI를 쓸 수 없을 때 쓰는 규칙 기반 추천.
// 고른 건강 고민과 식사·햇빛·운동·생활 습관 답변을 모두 점수에 넣고,
// 고른 고민마다, 그리고 꼭 챙겨야 할 생활 습관마다 자리가 남는 한 한 가지씩은 결과에 들어가게 한다.
export function recommendFromDb(input: RecommendInput): RecommendationResult {
  const pregnant = input.sex === "여성" && input.pregnant;
  const signals = signalsOf(input);
  const excluded = exclusionsOf(input, pregnant);

  const scored = SAMPLE_SUPPLEMENTS.filter((s) => !excluded.has(s.id))
    .map((supplement) => {
      const matched = supplement.concerns.filter((id) => input.concerns.includes(id));
      const hits = signals.filter((signal) => signal.boosts[supplement.id]);
      const score =
        matched.length * CONCERN_SCORE + hits.reduce((sum, signal) => sum + signal.boosts[supplement.id].score, 0);
      return { supplement, matched, hits, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  // 임신 중이면 엽산을 따로 맨 앞에 넣으므로, 고른 개수 안에 맞도록 한 자리를 비워 둔다.
  const limit = Math.max(1, PILL_LIMIT_COUNT[input.pillLimit ?? "상관없어요"] - (pregnant ? 1 : 0));
  const chosen: typeof scored = [];
  const add = (candidate: (typeof scored)[number] | undefined) => {
    if (candidate && chosen.length < limit && !chosen.includes(candidate)) chosen.push(candidate);
  };
  // 1) 고른 고민마다 하나씩 2) 꼭 챙겨야 할 생활 습관마다 하나씩 3) 남은 자리는 점수 순으로
  for (const concern of input.concerns) {
    if (!chosen.some((c) => c.matched.includes(concern))) add(scored.find((c) => c.matched.includes(concern)));
  }
  for (const signal of signals.filter((s) => s.must)) {
    if (!chosen.some((c) => c.hits.includes(signal))) add(scored.find((c) => c.hits.includes(signal)));
  }
  scored.forEach(add);
  chosen.sort((a, b) => b.score - a.score);

  const recommendations: RecommendationResult["recommendations"] = chosen.map(
    ({ supplement, matched, hits }, index) => {
      // 고민마다 정해 둔 이유를 쓰고, 없으면 고민 이름으로 짧게 적는다.
      const concernReasons = matched.map(
        (id) =>
          CONCERN_REASONS[supplement.id]?.[id] ??
          `고르신 '${CONCERNS.find((c) => c.id === id)!.label}' 고민에 도움이 될 수 있어요.`,
      );
      // 내 답변에서 나온 이유(생선을 안 먹음 등)를 먼저, 그다음 영양제의 기능을 적는다.
      // 같은 문장이 두 번 나오지 않도록 문장 단위로 겹치는 것을 지운다.
      const sentences = [...hits.map((signal) => signal.boosts[supplement.id].reason), ...concernReasons].flatMap(
        (text) => text.split(/(?<=[.요])\s+/),
      );
      const reasons = [...new Set(sentences)];
      return {
        ...toInfo(supplement),
        id: supplement.id,
        reason: reasons.join(" "),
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
  // 약·임신·이미 먹는 영양제 때문에 뺀 영양제 중, 고민이나 생활 습관과 맞아서 원래는 추천됐을 것들을 알려준다.
  const droppedByReason = new Map<string, string[]>();
  for (const supplement of SAMPLE_SUPPLEMENTS) {
    const why = excluded.get(supplement.id);
    const relevant =
      supplement.concerns.some((id) => input.concerns.includes(id)) || signals.some((s) => s.boosts[supplement.id]);
    if (why && relevant) droppedByReason.set(why, [...(droppedByReason.get(why) ?? []), supplement.name.split(" (")[0]]);
  }

  const generalCautions = [
    pregnant && "임신 중에는 어떤 영양제든 시작하기 전에 담당 의사와 상의하세요.",
    pregnant &&
      "종합비타민을 드신다면 비타민A(레티놀) 고함량 제품은 피하고, 들어 있는 엽산 양도 함께 확인하세요.",
    medications.length > 0 &&
      `복용 중인 약(${medications.join(", ")})이 있으니, 영양제를 시작하기 전에 약사나 의사에게 함께 먹어도 되는지 꼭 확인하세요.`,
    ...[...droppedByReason].map(([why, names]) => `${why} ${withTopic(names.join(", "))} 추천에서 뺐어요.`),
    ...input.medicationTypes.map((m) => MEDICATION_CAUTIONS[m]),
    input.currentSupplements.length > 0 &&
      `이미 드시는 영양제(${input.currentSupplements.join(", ")})와 성분이 겹치지 않는지 라벨을 한 번 확인하세요.`,
    input.habits.includes("커피를 하루 3잔 이상 마셔요") &&
      "커피는 철분·칼슘 흡수를 방해할 수 있어 영양제와 2시간 정도 간격을 두세요.",
    // 함께 추천한 영양제끼리 떼어 먹을 것과 같이 먹으면 좋은 것
    ...PAIR_NOTES.filter(({ ids }) => ids.every((id) => recommendations.some((r) => r.id === id)))
      .sort((a, b) => Number(b.apart) - Number(a.apart))
      .map(({ note }) => note),
    input.ageGroup === "10대" &&
      "10대는 성장기라 영양제보다 골고루 먹는 식사가 먼저예요. 보호자와 함께 제품 라벨의 섭취 연령을 확인하세요.",
    "영양제는 식사를 대신하지 않아요. 한 번에 여러 가지를 시작하기보다 하나씩 늘려가세요.",
  ].filter((caution): caution is string => Boolean(caution));

  const lifestyleTips = [
    input.sunlight === "거의 안 쬐어요" && "하루 10~20분 정도 햇빛을 쬐며 걸어보세요. 비타민D를 만드는 데 도움이 돼요.",
    input.meals === "자주 거르거나 불규칙해요" &&
      "식사를 거르지 않는 것이 영양제보다 먼저예요. 간단하게라도 세 끼를 챙겨보세요.",
    input.habits.includes("화면을 오래 봐요") && "화면을 20분 보면 20초쯤 먼 곳을 바라보며 눈을 쉬게 해주세요.",
    input.habits.includes("술을 자주 마셔요") && "술은 횟수와 양을 줄이는 것이 간 건강에 가장 중요해요.",
    input.habits.includes("담배를 피워요") && "금연은 어떤 영양제보다 건강에 큰 도움이 돼요. 보건소 금연클리닉을 이용해 보세요.",
    input.dietGaps.includes("채소·과일을 적게 먹어요") && "끼니마다 채소 반찬을 한 가지씩 더해보세요.",
    input.dietGaps.includes("생선을 거의 안 먹어요") && "고등어·연어 같은 등푸른생선을 일주일에 두 번 정도 드셔보세요.",
    input.exercise === "거의 안 해요" && "가벼운 걷기부터 시작해 하루 30분 움직이는 것을 목표로 해보세요.",
    input.habits.includes("스트레스를 많이 받아요") && "잠들기 전 30분은 화면을 끄고 가볍게 몸을 풀어보세요.",
  ].filter((tip): tip is string => Boolean(tip));

  // 결과에 실제로 반영된 생활 습관 답변을 요약 문장에 적는다.
  const usedAnswers = [
    // 나이·성별은 요약 문장 앞에 이미 나오므로 뺀다.
    ...new Set(
      signals
        .filter((s) => chosen.some((c) => c.hits.includes(s)) && !s.answer.startsWith(input.ageGroup))
        .map((s) => s.answer),
    ),
  ];
  const concernLabels = input.concerns.map((id) => CONCERNS.find((c) => c.id === id)!.label);
  // 드시는 약 등으로 맞는 영양제가 모두 빠진 경우
  const emptySummary = `${input.ageGroup} ${input.sex}, '${concernLabels.join("', '")}' 고민에 맞는 영양제가 드시는 약이나 몸 상태 때문에 모두 빠졌어요. 아래 내용을 보고 약사나 의사와 먼저 상의해 보세요.`;
  const summary = [
    `${input.ageGroup} ${input.sex}, '${concernLabels.join("', '")}' 고민`,
    usedAnswers.length > 0 && `에 '${usedAnswers.join("', '")}'까지 함께 보고`,
    usedAnswers.length === 0 && "을 보고",
    ` 고른 추천 ${recommendations.length}가지예요.`,
  ]
    .filter(Boolean)
    .join("");

  return {
    summary: recommendations.length > 0 ? summary : emptySummary,
    recommendations,
    generalCautions,
    // 생활 습관 답변에서 나온 팁을 먼저, 모자라면 고른 고민에 맞춘 팁으로 채운다.
    lifestyleTips: [...new Set([...lifestyleTips, ...input.concerns.map((id) => CONCERN_TIPS[id])])].slice(0, 4),
  };
}

export async function getSupplement(id: string): Promise<SupplementRecord | undefined> {
  return SAMPLE_SUPPLEMENTS.find((supplement) => supplement.id === id);
}
