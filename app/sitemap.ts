import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/guides";
import { SUPPLEMENT_DETAILS } from "@/lib/supplement-details";
import { getSiteUrl } from "@/lib/site-url";

const SITE_URL = getSiteUrl();

// 매번 빌드 시각을 넣으면 검색엔진이 수정일을 믿지 않으므로, 실제로 내용을 바꾼 날짜를 적는다.
// 메인·도구 페이지를 고치면 이 날짜도 함께 바꿔 주세요.
const PAGES_UPDATED = "2026-11-16";

const latest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b));

export default function sitemap(): MetadataRoute.Sitemap {
  const guideDates = GUIDES.map((g) => g.updated);
  const supplementEntries = Object.entries(SUPPLEMENT_DETAILS);
  const supplementDates = supplementEntries.map(([, d]) => d.updated);

  return [
    { url: SITE_URL, lastModified: latest([PAGES_UPDATED, ...guideDates, ...supplementDates]), priority: 1 },
    { url: `${SITE_URL}/recommend`, lastModified: PAGES_UPDATED, priority: 0.9 },
    { url: `${SITE_URL}/supplements`, lastModified: latest(supplementDates), priority: 0.9 },
    ...supplementEntries.map(([id, detail]) => ({
      url: `${SITE_URL}/supplements/${id}`,
      lastModified: detail.updated,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/guide`, lastModified: latest(guideDates), priority: 0.8 },
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/guide/${guide.slug}`,
      lastModified: guide.updated,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/desk`, lastModified: PAGES_UPDATED, priority: 0.6 },
    { url: `${SITE_URL}/search`, lastModified: PAGES_UPDATED, priority: 0.5 },
    ...["/about", "/contact", "/privacy", "/family"].map((path) => ({
      url: `${SITE_URL}${path}`,
      priority: 0.3,
    })),
  ];
}
