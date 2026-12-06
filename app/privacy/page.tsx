import type { Metadata } from "next";
import { Bullets, ProsePage, ProseSection } from "@/components/Prose";
import { OPERATOR } from "@/lib/operator";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "nutrivida가 어떤 정보를 어떻게 처리하는지, 광고 쿠키와 AI 추천에 쓰이는 정보에 대해 안내합니다.",
  alternates: { canonical: "/privacy" },
};

const EFFECTIVE_DATE = "2026년 11월 23일";

export default function PrivacyPage() {
  return (
    <ProsePage
      title="개인정보처리방침"
      lead={`nutrivida(${OPERATOR.site}, 이하 ‘사이트’)는 이용자의 개인정보를 소중히 다루며, 꼭 필요한 정보만 최소한으로 처리합니다. 이 방침은 ${EFFECTIVE_DATE}부터 적용됩니다.`}
    >
      <ProseSection title="1. 회원가입과 저장하는 개인정보">
        <p>사이트에는 회원가입 기능이 없으며, 이름·연락처 같은 개인정보를 입력받아 저장하지 않습니다.</p>
      </ProseSection>

      <ProseSection title="2. AI 맞춤 추천 설문 답변">
        <p>
          AI 맞춤 추천을 이용하면 설문 답변(나이대, 성별, 건강 고민, 식습관·생활 습관, 드시는 약 종류, 드시는 영양제)이
          추천 결과를 만들기 위해 사이트 서버를 거쳐 Anthropic, PBC의 AI 서비스(Claude API)로 전송됩니다.
        </p>
        <Bullets
          items={[
            "사이트 운영자는 설문 답변과 추천 결과를 데이터베이스나 파일로 저장하지 않습니다.",
            "전송된 정보는 Anthropic의 개인정보처리방침과 데이터 보존 정책에 따라 처리됩니다.",
            "설문은 이름이나 연락처처럼 개인을 알아볼 수 있는 정보를 묻지 않습니다. ‘그 밖에 드시는 약’ 칸에도 개인 정보를 적지 말아 주세요.",
          ]}
        />
      </ProseSection>

      <ProseSection title="3. 이용자의 기기에 저장하는 정보">
        <p>
          이용자의 브라우저(localStorage)에 다음 두 가지를 저장합니다. ‘글자 크게’ 설정의 글자 크기 값, 그리고 영양제
          플래너에서 고른 영양제·약 종류·하루 생활 시간입니다. 다음에 방문했을 때 이어서 보여드리기 위한 것으로, 이
          값들은 사이트 서버로 전송되지 않으며 브라우저의 사이트 데이터를 지우면 함께 삭제됩니다.
        </p>
      </ProseSection>

      <ProseSection title="4. 광고와 쿠키 (Google AdSense)">
        <p>사이트는 운영비를 마련하기 위해 Google AdSense 광고를 게재합니다.</p>
        <Bullets
          items={[
            "Google을 비롯한 제3자 광고 사업자는 쿠키를 사용해 이용자가 이 사이트나 다른 웹사이트를 방문한 기록을 바탕으로 광고를 보여줄 수 있습니다.",
            "Google은 광고 쿠키를 사용해 이용자의 방문 기록에 따라 맞춤 광고를 제공할 수 있습니다.",
            "맞춤 광고를 원하지 않으면 Google 광고 설정(https://adssettings.google.com)에서 끌 수 있습니다.",
            "Google이 파트너 사이트에서 얻은 정보를 사용하는 방식은 https://policies.google.com/technologies/partner-sites 에서 확인할 수 있습니다.",
            "브라우저 설정에서 쿠키 저장을 거부할 수도 있습니다. 이 경우 광고가 맞춤형으로 표시되지 않을 수 있습니다.",
          ]}
        />
      </ProseSection>

      <ProseSection title="5. 접속 기록">
        <p>
          사이트를 호스팅하는 Vercel Inc.는 보안과 서비스 안정성을 위해 접속 IP 주소, 브라우저 종류, 요청 시각 같은 접속
          기록을 자동으로 처리할 수 있습니다. 사이트 운영자는 이 기록으로 이용자를 식별하지 않습니다.
        </p>
        <p>Google 애널리틱스로 방문 기록을 모읍니다.</p>
        <Bullets
          items={[
            "Google 애널리틱스는 쿠키를 사용해 방문한 페이지, 머문 시간, 기기·브라우저 종류 같은 이용 기록을 수집하며, 사이트 운영자는 이를 사이트 개선을 위한 통계로만 확인합니다.",
            "수집된 정보는 Google의 개인정보처리방침(https://policies.google.com/privacy)에 따라 처리됩니다.",
            "수집을 원하지 않으면 Google 애널리틱스 차단 부가기능(https://tools.google.com/dlpage/gaoptout)을 설치하거나 브라우저 설정에서 쿠키 저장을 거부할 수 있습니다.",
          ]}
        />
      </ProseSection>

      <ProseSection title="6. 이메일 문의">
        <p>
          이메일로 문의하시면 보내주신 이메일 주소와 내용을 답변하는 데만 사용하고, 문의 처리가 끝나면 삭제합니다. 법령에
          따른 경우를 제외하고 제3자에게 제공하지 않습니다.
        </p>
      </ProseSection>

      <ProseSection title="7. 개인정보 보호책임자">
        <p>
          개인정보와 관련한 문의나 열람·삭제 요청은 아래로 연락해 주세요.
          <br />
          책임자: {OPERATOR.name}
          <br />
          이메일: {OPERATOR.email}
        </p>
      </ProseSection>

      <ProseSection title="8. 방침의 변경">
        <p>
          이 방침이 바뀌면 사이트에 변경 내용과 적용 날짜를 공지합니다.
          <br />
          시행일: {EFFECTIVE_DATE}
        </p>
      </ProseSection>
    </ProsePage>
  );
}
