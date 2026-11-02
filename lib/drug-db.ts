import type { DrugInfo, PrescriptionAnalysis } from "./schema";

export type DrugRecord = Omit<DrugInfo, "prescribedDosage" | "confidence"> & { id: string };

// 예시 데이터. 실제 서비스에서는 식품의약품안전처 「의약품개요정보(e약은요)」
// 공공데이터 API(DrbEasyDrugInfoService)로 교체하면 된다. searchDrugs의 시그니처만 유지하면
// 검색 페이지는 수정할 필요가 없다.
const SAMPLE_DRUGS: DrugRecord[] = [
  {
    id: "acetaminophen",
    name: "타이레놀정 500mg",
    ingredient: "아세트아미노펜",
    category: "해열진통제",
    effects: ["발열 완화", "두통·치통·생리통 등 통증 완화", "감기로 인한 몸살 완화"],
    sideEffects: ["드물게 발진, 가려움", "구역", "과량 복용 시 간 손상"],
    howToTake: "물과 함께 삼켜서 복용합니다. 복용 간격은 4~6시간 이상 둡니다.",
    precautions: [
      "하루 최대 용량(성인 4,000mg)을 넘기지 마세요.",
      "술과 함께 복용하면 간 손상 위험이 커집니다.",
      "종합감기약에도 같은 성분이 들어 있을 수 있어 중복 복용에 주의하세요.",
    ],
  },
  {
    id: "ibuprofen",
    name: "부루펜정 200mg",
    ingredient: "이부프로펜",
    category: "소염진통제 (NSAID)",
    effects: ["염증과 통증 완화", "발열 완화", "근육통·관절통 완화"],
    sideEffects: ["속쓰림, 소화불량", "구역, 복통", "드물게 위장 출혈"],
    howToTake: "위장 부담을 줄이기 위해 식후에 물과 함께 복용합니다.",
    precautions: [
      "위궤양이 있거나 위장 출혈 경험이 있다면 의사와 상의하세요.",
      "다른 소염진통제와 함께 복용하지 마세요.",
      "임신 후기에는 복용하지 않습니다.",
    ],
  },
  {
    id: "ambroxol",
    name: "뮤코펙트정 30mg",
    ingredient: "암브록솔염산염",
    category: "거담제 (가래약)",
    effects: ["가래를 묽게 해 배출을 도움", "기관지염 등 호흡기 질환의 가래 완화"],
    sideEffects: ["구역, 소화불량", "드물게 발진"],
    howToTake: "식후에 충분한 물과 함께 복용하면 가래 배출에 도움이 됩니다.",
    precautions: ["기침을 억제하는 약과 함께 복용할 때는 약사와 상의하세요."],
  },
  {
    id: "rebamipide",
    name: "무코스타정 100mg",
    ingredient: "레바미피드",
    category: "위점막 보호제",
    effects: ["위 점막 보호", "위염·위궤양 증상 개선", "진통제로 인한 위장 부담 완화"],
    sideEffects: ["변비, 복부 팽만감", "드물게 발진, 가려움"],
    howToTake: "물과 함께 복용합니다. 다른 약과 함께 처방된 경우 같은 시간에 복용합니다.",
    precautions: ["이상 반응이 나타나면 복용을 멈추고 약사와 상의하세요."],
  },
  {
    id: "cetirizine",
    name: "지르텍정 10mg",
    ingredient: "세티리진염산염",
    category: "항히스타민제 (알레르기약)",
    effects: ["콧물·재채기 등 알레르기 비염 증상 완화", "두드러기·가려움 완화"],
    sideEffects: ["졸음", "입마름", "피로감"],
    howToTake: "하루 한 번, 가능하면 같은 시간(주로 저녁)에 복용합니다.",
    precautions: [
      "졸릴 수 있으니 운전이나 기계 조작에 주의하세요.",
      "술과 함께 복용하면 졸음이 심해질 수 있습니다.",
    ],
  },
  {
    id: "amoxicillin",
    name: "아목시실린캡슐 500mg",
    ingredient: "아목시실린수화물",
    category: "항생제 (페니실린계)",
    effects: ["세균 감염 치료 (편도염, 중이염, 기관지염 등)"],
    sideEffects: ["설사, 묽은 변", "구역", "발진 — 심하면 알레르기 반응일 수 있음"],
    howToTake: "정해진 시간 간격을 지켜 복용하고, 증상이 나아져도 처방받은 기간을 끝까지 복용합니다.",
    precautions: [
      "페니실린 알레르기가 있다면 반드시 알려주세요.",
      "임의로 복용을 중단하면 내성균이 생길 수 있습니다.",
    ],
  },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

export async function searchDrugs(query: string): Promise<DrugRecord[]> {
  const q = normalize(query);
  if (!q) return [];

  return SAMPLE_DRUGS.filter((drug) =>
    [drug.name, drug.ingredient, drug.category, ...drug.effects].some((field) =>
      normalize(field).includes(q),
    ),
  );
}

export const POPULAR_KEYWORDS = ["타이레놀", "감기", "가래", "위염", "알레르기", "항생제"];

// ANTHROPIC_API_KEY 없이 실행할 때 사진 분석 결과 대신 보여주는 예시.
export const DEMO_ANALYSIS: PrescriptionAnalysis = {
  isPrescription: true,
  prescriptionSummary: "3일분 · 1일 3회 · 식후 30분",
  drugs: [SAMPLE_DRUGS[0], SAMPLE_DRUGS[2], SAMPLE_DRUGS[3]].map((drug) => ({
    ...drug,
    prescribedDosage: "1회 1정 · 1일 3회 · 식후 30분",
    confidence: "high",
  })),
  generalWarnings: [
    "이 약을 복용하는 동안에는 아세트아미노펜이 든 다른 감기약을 함께 먹지 마세요.",
    "3일 이상 복용해도 증상이 나아지지 않으면 다시 진료를 받으세요.",
  ],
};
