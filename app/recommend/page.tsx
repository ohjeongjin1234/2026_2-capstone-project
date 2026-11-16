import type { Metadata } from "next";
import RecommendHowItWorks from "@/components/RecommendHowItWorks";
import RecommendSurvey from "@/components/RecommendSurvey";

export const metadata: Metadata = {
  title: "AI 맞춤 영양제 추천",
  description:
    "건강 고민, 식습관, 생활 습관, 드시는 약까지 몇 가지 질문에 답하면 AI가 나에게 필요한 영양제를 골라드려요.",
  alternates: { canonical: "/recommend" },
};

export default function RecommendPage() {
  return (
    <main className="flex flex-1 flex-col">
      <RecommendSurvey />
      <RecommendHowItWorks />
    </main>
  );
}
