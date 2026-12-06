import { existsSync } from "node:fs";
import path from "node:path";

// 영양제 실물 사진. public/supplements/<영양제 id>.jpg (또는 .webp, .png)를 넣으면
// 영양제 백과 목록과 상세 페이지에 자동으로 보인다. 파일이 없으면 사진 칸을 그리지 않는다.
// 예: public/supplements/vitamin-d.jpg, public/supplements/omega3.webp
const EXTENSIONS = ["webp", "jpg", "jpeg", "png"] as const;

// 직접 찍은 사진이 아니라면 출처를 적어 두세요. 상세 페이지 사진 아래에 작게 표시된다.
// 예: "vitamin-d": "사진: Unsplash / 홍길동"
const CREDITS: Record<string, string> = {};

export type SupplementPhoto = { src: string; credit?: string };

export function getSupplementPhoto(id: string): SupplementPhoto | null {
  for (const ext of EXTENSIONS) {
    const file = `${id}.${ext}`;
    if (existsSync(path.join(process.cwd(), "public", "supplements", file))) {
      return { src: `/supplements/${file}`, credit: CREDITS[id] };
    }
  }
  return null;
}
