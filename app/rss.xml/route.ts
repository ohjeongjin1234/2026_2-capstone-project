import { GUIDES } from "@/lib/guides";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";

const SITE_URL = getSiteUrl();

export async function GET() {
  const items = [
    {
      title: SITE_NAME,
      link: SITE_URL,
      description: SITE_DESCRIPTION,
      pubDate: new Date().toUTCString(),
      guid: `${SITE_URL}/#home`,
    },
    {
      title: "영양제 찾기",
      link: `${SITE_URL}/search`,
      description: "영양제 이름이나 건강 고민으로 영양제 정보를 빠르게 찾아볼 수 있습니다.",
      pubDate: new Date().toUTCString(),
      guid: `${SITE_URL}/search`,
    },
    {
      title: "AI 맞춤 영양제 추천",
      link: `${SITE_URL}/recommend`,
      description: "몇 가지 질문에 답하면 AI가 나에게 필요한 영양제를 골라드립니다.",
      pubDate: new Date().toUTCString(),
      guid: `${SITE_URL}/recommend`,
    },
    {
      title: "어디에 좋을까? 3D로 먹어 보는 영양제",
      link: `${SITE_URL}/desk`,
      description: "3D 책상에서 영양제를 먹어 보면 몸의 어디에 도움이 되는지 그림으로 보여드립니다.",
      pubDate: new Date().toUTCString(),
      guid: `${SITE_URL}/desk`,
    },
    // 가이드 글은 실제 수정일을 발행일로 쓴다.
    ...GUIDES.map((guide) => ({
      title: guide.title,
      link: `${SITE_URL}/guide/${guide.slug}`,
      description: guide.summary,
      pubDate: new Date(guide.updated).toUTCString(),
      guid: `${SITE_URL}/guide/${guide.slug}`,
    })),
  ];

  const lastBuildDate = new Date().toUTCString();

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[${SITE_NAME}]]></title>
    <link>${SITE_URL}</link>
    <description><![CDATA[${SITE_DESCRIPTION}]]></description>
    <language>ko-kr</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>Next.js</generator>
    <ttl>60</ttl>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    ${items
      .map(
        (item) => `
    <item>
      <title><![CDATA[${item.title}]]></title>
      <link>${item.link}</link>
      <description><![CDATA[${item.description}]]></description>
      <pubDate>${item.pubDate}</pubDate>
      <guid isPermaLink="false">${item.guid}</guid>
    </item>`,
      )
      .join("")}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
