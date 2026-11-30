// 영양제 책상에서 "몸의 어디에 도움이 되는지"를 그림으로 보여줄 때 쓰는 데이터.
// 문구는 식약처가 인정한 기능성 범위 안에서 짧게 쓴다.

export type BodyArea =
  | "brain"
  | "eyes"
  | "mouth"
  | "skin"
  | "blood"
  | "liver"
  | "gut"
  | "womb"
  | "bones"
  | "muscle"
  | "immunity"
  | "energy";

export const AREA_LABEL: Record<BodyArea, string> = {
  brain: "뇌·신경",
  eyes: "눈",
  mouth: "입안",
  skin: "피부",
  blood: "혈액·혈관",
  liver: "간",
  gut: "장",
  womb: "태아 발달",
  bones: "뼈·치아",
  muscle: "근육",
  immunity: "면역",
  energy: "활력",
};

// 켜진 부위는 실제 장기와 비슷한 색으로 칠하고 은은하게 빛나게, 꺼진 부위는 옅은 윤곽만 남긴다.
export const ORGAN_COLOR: Record<BodyArea, { fill: string; stroke: string }> = {
  brain: { fill: "#f7b3c2", stroke: "#c4506f" },
  eyes: { fill: "#ffffff", stroke: "#2f6fd6" },
  mouth: { fill: "#e8697a", stroke: "#b23a4c" },
  skin: { fill: "#fbd5bf", stroke: "#e07a52" },
  blood: { fill: "#e5484d", stroke: "#a51d24" },
  muscle: { fill: "#de7a62", stroke: "#a8452f" },
  liver: { fill: "#b6533a", stroke: "#7c2f1d" },
  gut: { fill: "#f4ad8a", stroke: "#c46a43" },
  womb: { fill: "#ee93bd", stroke: "#b8487c" },
  bones: { fill: "#fbf3dc", stroke: "#a88a4a" },
  immunity: { fill: "none", stroke: "#16a34a" },
  energy: { fill: "#facc15", stroke: "#facc15" },
};

// text: 한 줄 요약, detail: 왜·어떻게 도움이 되는지 덧붙이는 설명
export type BodyBenefit = { area: BodyArea; text: string; detail?: string };

// 결과 카드 위쪽에 보여주는 한두 문장짜리 소개
export const BLURB: Record<string, string> = {
  multivitamin: "여러 비타민과 미네랄을 한 알에 담았어요. 식사가 불규칙할 때 기본을 채워 주는 영양제예요.",
  "vitamin-b": "먹은 음식을 에너지로 바꾸는 데 쓰이는 비타민 8가지예요. 물에 녹아 몸에 쌓이지 않아 매일 챙겨야 해요.",
  "vitamin-d": "햇빛을 받으면 피부에서 만들어지는 비타민이에요. 실내 생활이 길면 부족해지기 쉬워요.",
  calcium: "뼈와 치아를 이루는 미네랄이에요. 한 번에 500mg 이하로 나눠 먹는 게 좋아요.",
  omega3: "등푸른생선에 많은 지방산(EPA·DHA)이에요. 생선을 잘 안 먹는다면 챙겨볼 만해요.",
  lutein: "눈의 황반에 모이는 노란 색소 성분이에요. 몸에서 만들지 못해 먹어서 채워야 해요.",
  probiotics: "장에 사는 이로운 균이에요. 꾸준히 먹어야 효과가 이어져요.",
  magnesium: "300가지가 넘는 몸속 작용에 쓰이는 미네랄이에요. 많이 먹으면 설사를 할 수 있어 나눠 먹어요.",
  "vitamin-c": "몸에서 만들지 못해 꼭 먹어야 하는 비타민이에요. 채소와 과일에 많아요.",
  zinc: "아주 적은 양으로 많은 일을 하는 미네랄이에요. 많이 먹을수록 좋은 건 아니에요.",
  collagen: "피부를 이루는 단백질을 잘게 쪼개 흡수되기 쉽게 만든 원료예요. 제품마다 인정받은 기능이 달라요.",
  "milk-thistle": "엉겅퀴 씨앗에서 뽑은 실리마린 성분이에요. 술을 마셔도 된다는 뜻은 아니에요.",
  iron: "산소를 나르는 혈액을 만드는 미네랄이에요. 검사 없이 오래 먹지는 마세요.",
  folate: "세포를 만드는 데 필요한 비타민B의 하나예요. 임신을 계획한다면 미리 챙겨야 해요.",
  coq10: "세포가 에너지를 만들 때 쓰는 성분이에요. 나이가 들면 몸에서 만드는 양이 줄어요.",
  biotin: "비타민B7이에요. 먹은 음식을 에너지로 바꾸는 데 쓰여요. 탈모 개선은 인정된 기능이 아니에요.",
  glucosamine: "연골을 이루는 성분의 재료예요. 효과를 보려면 몇 달은 꾸준히 먹어야 해요.",
  "red-ginseng": "인삼을 쪄서 말린 홍삼이에요. 진액·스틱이 흔하지만 캡슐 제품도 있어요.",
  propolis: "꿀벌이 벌집을 지키려고 만든 물질이에요. 액상·스프레이가 흔하지만 캡슐 제품도 있어요.",
};

export const BODY_BENEFITS: Record<string, BodyBenefit[]> = {
  multivitamin: [
    { area: "energy", text: "에너지를 만드는 데 필요한 비타민·미네랄을 고루 보충해요.", detail: "B군 비타민과 철·마그네슘 같은 미네랄이 음식이 에너지로 바뀌는 과정마다 쓰여요." },
    { area: "immunity", text: "정상적인 면역 기능에 필요해요.", detail: "비타민A·C·D와 아연이 면역세포가 제 역할을 하는 데 필요해요." },
  ],
  "vitamin-b": [
    { area: "energy", text: "탄수화물·단백질·지방에서 에너지를 만드는 데 필요해요.", detail: "B1·B2·B3·B6가 먹은 음식을 태워 에너지를 만드는 효소를 도와요." },
    { area: "brain", text: "신경이 제 기능을 하는 데 필요해요.", detail: "B6·B12는 신경세포와 신경 신호를 전달하는 물질을 만드는 데 쓰여요." },
  ],
  "vitamin-d": [
    { area: "bones", text: "칼슘과 인의 흡수를 도와 뼈를 튼튼하게 유지해요.", detail: "장에서 칼슘이 잘 흡수되게 해서, 먹은 칼슘이 뼈까지 가도록 도와요." },
    { area: "immunity", text: "정상적인 면역 기능에 필요해요.", detail: "면역세포에도 비타민D가 작용하는 자리가 있어요." },
  ],
  calcium: [
    { area: "bones", text: "뼈와 치아를 만들고, 골다공증 발생 위험 감소에 도움을 줘요.", detail: "몸속 칼슘의 99%가 뼈와 치아에 있어요. 나이가 들수록 빠져나가는 양이 늘어 꾸준히 채워야 해요." },
  ],
  omega3: [
    { area: "blood", text: "혈중 중성지방 개선과 혈행 개선에 도움을 줘요.", detail: "EPA·DHA가 혈액 속 중성지방을 낮추고 피가 잘 흐르도록 도와요." },
    { area: "eyes", text: "건조한 눈 개선에 도움을 줘요.", detail: "눈물막의 기름층을 건강하게 해 눈이 덜 마르게 도와요." },
  ],
  lutein: [
    { area: "eyes", text: "노화로 줄어들 수 있는 황반 색소 밀도를 유지해 줘요.", detail: "황반은 물체를 또렷하게 보는 눈 안쪽 중심부예요. 루테인이 이곳에 모여 강한 빛으로부터 지켜요." },
  ],
  probiotics: [
    { area: "gut", text: "유익균은 늘리고 유해균은 줄여 배변 활동을 원활하게 해요.", detail: "장에 도착한 유익균이 자리를 잡으면서 장 환경을 건강하게 바꿔요." },
  ],
  magnesium: [
    { area: "energy", text: "몸이 에너지를 이용하는 데 필요해요.", detail: "세포가 에너지를 꺼내 쓰는 과정에 마그네슘이 꼭 함께 있어야 해요." },
    { area: "muscle", text: "근육 기능 유지에 필요해요.", detail: "근육이 수축했다가 풀리는 데 쓰여요. 부족하면 근육 떨림이나 쥐가 나기 쉬워요." },
    { area: "brain", text: "신경 기능 유지에 필요해요.", detail: "신경이 지나치게 흥분하지 않도록 조절하는 데 쓰여요." },
  ],
  "vitamin-c": [
    { area: "skin", text: "피부를 이루는 결합조직(콜라겐) 형성에 필요해요.", detail: "몸이 콜라겐을 만들 때 비타민C가 꼭 필요해요." },
    { area: "blood", text: "철분 흡수를 도와요.", detail: "채소·곡물 속 철분을 몸이 흡수하기 쉬운 형태로 바꿔 줘요." },
  ],
  zinc: [
    { area: "immunity", text: "정상적인 면역 기능과 세포 분열에 필요해요.", detail: "면역세포가 만들어지고 자라는 데 쓰이는 미네랄이에요." },
  ],
  collagen: [
    { area: "skin", text: "피부 보습과 자외선으로부터 피부 건강 유지에 도움을 줘요.", detail: "피부 속 수분을 붙잡아 두는 데 도움을 줄 수 있어요. 제품마다 인정받은 기능이 달라 라벨을 확인하세요." },
  ],
  "milk-thistle": [
    { area: "liver", text: "간 건강에 도움을 줄 수 있어요.", detail: "실리마린이 간세포를 유해산소로부터 보호하는 데 도움을 줄 수 있어요." },
  ],
  iron: [
    { area: "blood", text: "산소를 실어 나르는 혈액을 만드는 데 필요해요.", detail: "적혈구 속 헤모글로빈의 재료예요. 부족하면 산소를 덜 날라 쉽게 지쳐요." },
    { area: "energy", text: "에너지 생성에 필요해요.", detail: "세포가 산소로 에너지를 만드는 과정에도 철이 쓰여요." },
  ],
  folate: [
    { area: "womb", text: "태아의 신경관이 정상적으로 발달하는 데 필요해요.", detail: "임신 3~4주, 임신 사실을 알기 전에 태아의 뇌와 척수가 될 신경관이 만들어져요." },
    { area: "blood", text: "세포와 혈액을 만드는 데 필요해요.", detail: "새 혈구 세포가 만들어질 때 유전 물질(DNA)을 만드는 데 쓰여요." },
  ],
  coq10: [
    { area: "blood", text: "높은 혈압을 낮추는 데 도움을 줄 수 있어요. 항산화에도 도움을 줘요.", detail: "하루 90~100mg을 먹었을 때 인정된 기능이에요. 혈압약을 대신하지는 못해요." },
  ],
  biotin: [
    { area: "energy", text: "지방·탄수화물·단백질을 에너지로 바꾸는 데 필요해요.", detail: "먹은 영양소를 분해하는 효소들의 짝꿍 역할을 해요." },
  ],
  glucosamine: [
    { area: "bones", text: "관절과 연골 건강에 도움을 줄 수 있어요.", detail: "연골을 이루는 성분의 재료예요. 효과를 보려면 몇 달은 꾸준히 먹어야 해요." },
  ],
  "red-ginseng": [
    { area: "immunity", text: "면역력 증진에 도움을 줘요.", detail: "홍삼의 진세노사이드가 면역세포 활동에 도움을 줄 수 있어요." },
    { area: "energy", text: "피로 개선에 도움을 줘요.", detail: "피로감을 덜 느끼게 하는 데 도움을 줄 수 있어요." },
    { area: "blood", text: "혈소판이 뭉치는 것을 억제해 혈액 흐름에 도움을 줘요.", detail: "그래서 피를 묽게 하는 약을 드신다면 함께 먹기 전에 의사와 상의하세요." },
    { area: "brain", text: "기억력 개선에 도움을 줘요.", detail: "기억력 개선에 도움을 줄 수 있다고 인정받은 기능이에요." },
  ],
  propolis: [
    { area: "mouth", text: "입안에서 세균을 억제하는 데 도움을 줘요. 항산화에도 도움을 줘요.", detail: "플라보노이드 성분이 입안 세균이 늘어나는 것을 억제하는 데 도움을 줘요." },
  ],
};
