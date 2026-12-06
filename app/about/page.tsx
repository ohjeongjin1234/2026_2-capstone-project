import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, ProsePage, ProseSection } from "@/components/Prose";
import { OPERATOR } from "@/lib/operator";

export const metadata: Metadata = {
  title: "소개",
  description: "nutrivida(뉴트리비다)가 어떤 서비스인지, 누가 만들고 어떤 기준으로 정보를 정리하는지 소개합니다.",
  alternates: { canonical: "/about" },
};

const linkClass = "font-semibold text-brand underline-offset-4 hover:underline";

export default function AboutPage() {
  return (
    <ProsePage
      title="nutrivida를 소개합니다"
      lead="nutrivida(뉴트리비다)는 ‘생명(Vida)을 위한 영양(Nutri)’이라는 뜻이에요. 영양제를 고를 때 무엇이 필요하고, 언제 어떻게 먹고, 무엇을 조심해야 하는지 쉽고 크게 알려드리는 서비스입니다."
    >
      <ProseSection title="왜 만들었나요">
        <p>
          약국 진열대와 온라인 광고에는 영양제가 넘쳐나지만, 정작 ‘나한테 필요한 게 뭔지’, ‘지금 먹는 약과 같이 먹어도
          되는지’는 알기 어려워요. 작은 글씨의 라벨을 읽기 힘든 부모님 세대에게는 더 그렇습니다.
        </p>
        <p>
          nutrivida는 2026년 대학 캡스톤 프로젝트로 시작했어요. 가족이 먹는 영양제를 정리하다 보니 성분이 겹치거나 약과
          시간을 나눠 먹어야 하는 경우가 많았고, 이런 정보를 누구나 쉽게 확인할 수 있으면 좋겠다는 생각으로
          만들었습니다.
        </p>
      </ProseSection>

      <ProseSection title="할 수 있는 것">
        <Bullets
          items={[
            <>
              <Link href="/recommend" className={linkClass}>
                맞춤 영양제 추천
              </Link>
              : 건강 고민, 식습관, 생활 습관, 드시는 약에 대한 질문에 답하면 고려해 볼 만한 영양제와 그 이유를
              알려드려요.
            </>,
            <>
              <Link href="/planner" className={linkClass}>
                영양제 플래너
              </Link>
              : 먹는 영양제와 약을 고르면 아침·점심·저녁·자기 전으로 나눈 하루 계획을 짜 드려요.
            </>,
            <>
              <Link href="/supplements" className={linkClass}>
                영양제 백과
              </Link>
              : 자주 먹는 영양제마다 효능, 하루 섭취량, 먹는 때, 함께 먹으면 안 되는 약을 정리했어요.
            </>,
            <>
              <Link href="/guide" className={linkClass}>
                영양제 상식
              </Link>
              : 라벨 읽는 법, 함께 먹으면 안 되는 조합처럼 알아두면 좋은 내용을 글로 정리했어요.
            </>,
            <>
              <Link href="/search" className={linkClass}>
                영양제 찾기
              </Link>
              : 영양제 이름이나 건강 고민으로 효능, 하루 섭취량, 주의사항을 찾아볼 수 있어요.
            </>,
            <>
              <Link href="/desk" className={linkClass}>
                어디에 좋을까?
              </Link>
              : 3D 책상에서 영양제 병을 열어 알약을 먹어 보면, 몸의 어디에 도움이 되는지 그림으로 보여드려요.
            </>,
          ]}
        />
      </ProseSection>

      <ProseSection title="정보를 정리하는 기준">
        <Bullets
          items={[
            "효능은 식품의약품안전처가 인정한 건강기능식품 기능성 내용의 범위 안에서만 설명해요.",
            "하루 섭취량과 상한섭취량은 「한국인 영양소 섭취기준」과 식약처 「건강기능식품의 기준 및 규격」을 따릅니다.",
            "특정 브랜드나 상품을 추천하지 않고 성분 이름으로만 안내해요. 쇼핑몰 버튼은 검색 결과로 연결되며, 판매 수수료를 받는 링크를 넣게 되면 그 옆에 밝혀 둡니다.",
            "질병을 치료하거나 예방한다는 표현은 쓰지 않아요.",
            "틀린 내용을 알려주시면 확인하고 고친 뒤, 글의 수정일을 바꿔 둡니다.",
          ]}
        />
      </ProseSection>

      <ProseSection title="맞춤 추천은 이렇게 만들어요">
        <p>
          기본 추천은 영양제 백과의 정보와 정해 둔 규칙으로 설문 답변을 맞춰 골라요. 고민·식습관·생활 습관에 맞는
          영양제를 고르고, 드시는 약이나 임신 중이라 피해야 하는 성분은 뺀 뒤 그 이유를 알려드려요.
        </p>
        <p>
          AI 추천을 켜 두었을 때는 Anthropic의 AI 모델(Claude)이 설문 답변을 바탕으로 추천을 만들어요. AI에게는 위의 기준을 지키고, 드시는
          약과 맞지 않는 성분은 빼거나 분명히 경고하도록 지시하고 있습니다. 그래도 AI는 실수할 수 있어서, 추천 결과는
          참고용으로 보시고 실제로 드시기 전에는 약사나 의사에게 확인해 주세요.
        </p>
        <p>설문 답변은 추천을 만드는 데만 쓰고 저장하지 않아요.</p>
      </ProseSection>

      <ProseSection title="꼭 알아두세요">
        <p>
          이 사이트의 정보는 일반적인 건강 정보이며, 의사·약사의 진료나 상담을 대신하지 않습니다. 진단받은 질환이 있거나
          약을 드시고 있다면 영양제를 시작하기 전에 전문가와 상의하세요.
        </p>
      </ProseSection>

      <ProseSection title="운영자">
        <p>
          운영: {OPERATOR.name}
          <br />
          문의: {OPERATOR.email} ·{" "}
          <Link href="/contact" className={linkClass}>
            문의하기
          </Link>
        </p>
      </ProseSection>
    </ProsePage>
  );
}
