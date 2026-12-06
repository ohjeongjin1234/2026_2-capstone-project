import type { Metadata } from "next";
import Link from "next/link";
import { Bullets, ProsePage, ProseSection } from "@/components/Prose";
import { OPERATOR } from "@/lib/operator";

export const metadata: Metadata = {
  title: "문의하기",
  description: "nutrivida에 대한 문의, 잘못된 정보 제보, 제휴 문의는 이메일로 보내주세요.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <ProsePage title="문의하기" lead="서비스 이용 중 궁금한 점, 잘못된 정보 제보, 그 밖의 문의는 아래 이메일로 보내주세요.">
      <ProseSection title="이메일">
        <p className="font-bold">{OPERATOR.email}</p>
        <div>
          <a
            href={`mailto:${OPERATOR.email}?subject=${encodeURIComponent("[nutrivida 문의] ")}`}
            className="inline-flex h-12 items-center rounded-full bg-brand px-6 text-base font-semibold text-white hover:bg-brand-dark"
          >
            메일 보내기
          </a>
        </div>
        <p className="text-ink-soft">보내주신 메일은 운영자가 직접 읽고, 확인하는 대로 답장드려요.</p>
      </ProseSection>

      <ProseSection title="이런 내용을 보내주세요">
        <Bullets
          items={[
            "영양제 정보나 영양제 상식 글에서 틀린 내용을 발견했을 때 (어느 페이지의 어떤 문장인지 알려주시면 빨리 고칠 수 있어요)",
            "맞춤 추천 결과가 이상하거나 위험해 보일 때 (어떤 답변을 골랐는지 함께 적어주세요)",
            "글자가 잘 안 보이거나 버튼을 누르기 어려운 등 사용하기 불편한 점",
            "제휴나 그 밖의 문의",
          ]}
        />
      </ProseSection>

      <ProseSection title="답변드리기 어려운 문의">
        <p>
          개인의 증상이나 질환에 대한 진단, 약을 바꾸거나 끊어도 되는지에 대한 판단은 드릴 수 없어요. 이런 내용은 다니시는
          병원이나 가까운 약국에 문의해 주세요.
        </p>
        <p>
          보내주신 이메일 주소와 내용은 답변에만 쓰며, 자세한 내용은{" "}
          <Link href="/privacy" className="text-brand underline-offset-4 hover:underline">
            개인정보처리방침
          </Link>
          에서 확인할 수 있어요.
        </p>
      </ProseSection>
    </ProsePage>
  );
}
