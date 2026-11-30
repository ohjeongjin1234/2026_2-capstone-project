import type { Metadata } from "next";
import RecommendSurvey from "@/components/RecommendSurvey";
import { isClaudeConfigured } from "@/lib/recommend";

export const metadata: Metadata = {
  title: "AI 맞춤 영양제 추천",
  description:
    "건강 고민, 식습관, 생활 습관, 드시는 약까지 몇 가지 질문에 답하면 AI가 나에게 필요한 영양제를 골라드려요.",
  alternates: { canonical: "/recommend" },
};

// 서버 환경 변수(API 키)는 배포 뒤에 바뀔 수 있으므로 요청마다 확인한다.
export const dynamic = "force-dynamic";

export default function RecommendPage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* 서비스 소개(RecommendHowItWorks)는 설문의 시작 전 화면 안에서만 보여준다. */}
      <RecommendSurvey aiEnabled={isClaudeConfigured()} />
    </main>
  );
}
