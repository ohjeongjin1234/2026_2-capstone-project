"use client";

import { useEffect, useRef, useState } from "react";
import DrugCard from "./DrugCard";
import type { AnalyzeResponse, PrescriptionAnalysis } from "@/lib/schema";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; demo: boolean; result: PrescriptionAnalysis };

const MAX_EDGE = 1600;

// 휴대폰 사진은 수 MB라서 업로드 전에 긴 변 1600px JPEG로 줄인다.
// 약봉투 글씨를 읽기에는 이 해상도로 충분하다.
async function shrinkImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    return blob ?? file;
  } catch {
    return file;
  }
}

export default function PrescriptionScanner() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [state, setState] = useState<State>({ status: "idle" });
  const cameraInput = useRef<HTMLInputElement>(null);
  const albumInput = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // 결과가 나오면 화면을 결과 위치로 옮겨준다. 스크롤을 찾기 어려운 분들을 위해서.
  useEffect(() => {
    if (state.status === "done") {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [state.status]);

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setState({ status: "idle" });
  }

  async function handleAnalyze() {
    if (!file) return;
    setState({ status: "loading" });

    const body = new FormData();
    body.append("image", await shrinkImage(file), "prescription.jpg");

    try {
      const response = await fetch("/api/analyze", { method: "POST", body });
      const data = (await response.json()) as AnalyzeResponse;
      if (!data.ok) {
        setState({ status: "error", message: data.error });
      } else if (!data.result.isPrescription || data.result.drugs.length === 0) {
        setState({
          status: "error",
          message: "사진에서 약 정보를 찾지 못했어요. 약 이름이 잘 보이게 밝은 곳에서 다시 찍어주세요.",
        });
      } else {
        setState({ status: "done", demo: data.demo, result: data.result });
      }
    } catch {
      setState({ status: "error", message: "인터넷 연결을 확인하고 다시 시도해 주세요." });
    }
  }

  const loading = state.status === "loading";

  return (
    <section id="scan" className="flex scroll-mt-6 flex-col gap-8">
      <div className="flex flex-col gap-6 rounded-3xl border-2 border-line bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-3xl font-black text-foreground">약봉투 사진으로 알아보기</h2>
          <ol className="mt-4 space-y-2 text-lg leading-8 text-foreground">
            <li>
              <strong className="text-brand">1.</strong> 아래 버튼을 눌러 약봉투를 찍어주세요.
            </li>
            <li>
              <strong className="text-brand">2.</strong> 약 이름과 먹는 방법이 잘 보이게 찍어주세요.
            </li>
            <li>
              <strong className="text-brand">3.</strong> &lsquo;약 정보 알아보기&rsquo;를 누르면 끝!
            </li>
          </ol>
          <p className="mt-3 text-base text-ink-soft">사진은 약 정보를 읽는 데만 쓰고 저장하지 않아요.</p>
        </div>

        <input
          ref={cameraInput}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleSelect}
          className="hidden"
        />
        <input ref={albumInput} type="file" accept="image/*" onChange={handleSelect} className="hidden" />

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => cameraInput.current?.click()}
            disabled={loading}
            className="flex h-18 items-center justify-center gap-2 rounded-2xl bg-brand text-xl font-bold text-white hover:bg-brand-dark disabled:opacity-50"
          >
            <span aria-hidden>📷</span> {file ? "다시 찍기" : "사진 찍기"}
          </button>
          <button
            type="button"
            onClick={() => albumInput.current?.click()}
            disabled={loading}
            className="flex h-18 items-center justify-center gap-2 rounded-2xl border-2 border-brand bg-white text-xl font-bold text-brand hover:bg-brand-soft disabled:opacity-50"
          >
            <span aria-hidden>🖼️</span> 앨범에서 고르기
          </button>
        </div>

        {previewUrl && (
          <div className="flex flex-col items-center gap-5 border-t border-line pt-6">
            {/* blob: URL 미리보기라 next/image 최적화를 쓸 수 없다 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="선택한 약봉투 사진"
              className="max-h-96 w-auto rounded-2xl border-2 border-line object-contain"
            />
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="h-20 w-full rounded-2xl bg-[#c2410c] text-2xl font-black text-white hover:bg-[#9a3412] disabled:opacity-70"
            >
              {loading ? "약 정보를 읽고 있어요…" : "약 정보 알아보기"}
            </button>
            {loading && (
              <p role="status" className="text-lg text-ink-soft">
                잠시만 기다려 주세요. 1분 정도 걸릴 수 있어요.
              </p>
            )}
          </div>
        )}

        {state.status === "error" && (
          <p
            role="alert"
            className="rounded-2xl border-2 border-danger/30 bg-danger-soft px-5 py-4 text-lg font-semibold leading-8 text-danger"
          >
            {state.message}
          </p>
        )}
      </div>

      {state.status === "done" && (
        <div ref={resultRef} className="scroll-mt-6">
          <AnalysisResult demo={state.demo} result={state.result} />
        </div>
      )}
    </section>
  );
}

function AnalysisResult({ demo, result }: { demo: boolean; result: PrescriptionAnalysis }) {
  return (
    <div className="flex flex-col gap-6" aria-live="polite">
      {demo && (
        <p className="rounded-2xl border-2 border-caution/30 bg-caution-soft px-5 py-4 text-base font-semibold text-caution">
          지금은 예시 결과입니다. (ANTHROPIC_API_KEY가 설정되지 않은 데모 모드)
        </p>
      )}

      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black text-foreground">
          처방받은 약은 <span className="text-brand">{result.drugs.length}가지</span>예요
        </h2>
        {result.prescriptionSummary && (
          <p className="text-xl font-bold text-foreground">📅 {result.prescriptionSummary}</p>
        )}
      </div>

      {result.generalWarnings.length > 0 && (
        <div className="rounded-3xl border-2 border-caution/30 bg-caution-soft px-6 py-5">
          <h3 className="text-xl font-black text-caution">함께 알아두세요</h3>
          <ul className="mt-2 list-disc space-y-2 pl-6 text-lg leading-8 text-foreground">
            {result.generalWarnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {result.drugs.map((drug, index) => (
        <DrugCard key={`${drug.name}-${index}`} drug={drug} />
      ))}
    </div>
  );
}
