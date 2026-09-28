"use client";

// 현재 상태는 <html data-text-size>에 있고, 버튼 문구도 CSS(large-text 변형)로 바꾼다.
// React 상태를 두지 않아서 새로고침 직후에도 문구와 실제 크기가 어긋나지 않는다.
export default function TextSizeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.textSize === "large" ? "normal" : "large";
    root.dataset.textSize = next;
    try {
      localStorage.setItem("text-size", next);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex h-12 shrink-0 items-center gap-1 rounded-full border-2 border-brand bg-white px-3 font-bold sm:px-4 text-brand hover:bg-brand-soft"
    >
      <span aria-hidden className="text-xl font-black">
        가
      </span>
      <span className="large-text:hidden">글자 크게</span>
      <span className="hidden large-text:inline">글자 보통</span>
    </button>
  );
}
