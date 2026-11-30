// 맞춤 추천이 어떻게 이루어지는지 설문·결과 화면 조각으로 보여주는 3단계. 설문 시작 전 화면 아래에만 둔다.
export default function RecommendHowItWorks({ aiEnabled }: { aiEnabled: boolean }) {
  return (
    <section aria-labelledby="how-headline" className="mt-20 bg-mint">
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-4 sm:py-20">
        <div className="flex max-w-xl flex-col gap-3">
          <h2 id="how-headline" className="text-[1.6rem] leading-snug font-bold tracking-tight sm:text-[2.1rem]">
            질문 몇 개로,
            <br />
            고른 이유까지 알려드려요
          </h2>
          <p className="text-base leading-7 text-ink-soft">
            식습관과 생활 습관, 드시는 약을 함께 보고 {aiEnabled ? "AI가 " : ""}영양제를 골라요. 왜 필요한지와 언제 먹으면 좋은지도 같이
            알려드려요. 설문 답변은 추천을 만드는 데만 쓰고 저장하지 않아요.
          </p>
        </div>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
          <Step number={1} title="질문에 답해요" description="건강 고민, 식사, 햇빛, 운동처럼 몇 가지만 골라주세요.">
            <p className="text-[0.95rem] font-semibold">하루에 햇빛을 얼마나 쬐시나요?</p>
            <div className="mt-3 flex flex-col gap-1.5 text-[0.95rem]">
              <FakeOption>하루 30분 이상</FakeOption>
              <FakeOption>하루 10~30분</FakeOption>
              <FakeOption selected>거의 안 쬐어요</FakeOption>
            </div>
          </Step>

          <Step number={2} title="드시는 약과 맞춰봐요" description="이미 드시는 영양제와 겹치거나, 드시는 약과 맞지 않는 성분은 빼요.">
            <dl className="flex flex-col divide-y divide-line text-[0.95rem]">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-ink-soft">드시는 약</dt>
                <dd className="font-semibold">혈액을 묽게 하는 약</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-ink-soft">이미 드시는 영양제</dt>
                <dd className="font-semibold">종합비타민</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-ink-soft">추천에서 빼요</dt>
                <dd className="font-semibold text-danger">오메가3, 비타민B군</dd>
              </div>
            </dl>
          </Step>

          <Step number={3} title="이유와 함께 받아요" description="추천마다 고른 이유, 하루 섭취량, 먹는 때를 정리해 드려요.">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-brand-bright text-sm font-bold text-white">
                1
              </span>
              <span className="text-[1.05rem] font-bold">비타민D</span>
              <span className="rounded-full bg-mint px-2 py-0.5 text-[0.8rem] font-semibold text-brand">먼저 챙겨보세요</span>
            </div>
            <p className="mt-3 text-[0.95rem] leading-6 text-ink-soft">
              햇빛을 거의 쬐지 않으면 몸에서 비타민D를 만들기 어려워요. 기름에 녹는 비타민이라 식사 직후에 드세요.
            </p>
          </Step>
        </ol>
      </div>
    </section>
  );
}

function Step({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <li className="group flex flex-col">
      {/* 단계 번호와 다음 단계로 이어지는 선 */}
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-brand text-base font-bold text-brand tabular-nums">
          {number}
        </span>
        <span aria-hidden className="h-px flex-1 bg-brand/25 md:group-last:hidden" />
      </div>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      <p className="mt-1 text-[0.95rem] leading-7 text-ink-soft">{description}</p>
      <div aria-hidden className="mt-5 rounded-2xl border border-brand/10 bg-white p-5">
        {children}
      </div>
    </li>
  );
}

function FakeOption({ selected, children }: { selected?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
        selected ? "border-brand-bright bg-mint font-semibold text-brand" : "border-line text-foreground"
      }`}
    >
      {children}
      <span
        className={`size-4 rounded-full border ${selected ? "border-[5px] border-brand-bright" : "border-line"}`}
      />
    </span>
  );
}
