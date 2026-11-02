import { SITE_NAME } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";

const SITE_URL = getSiteUrl();

export async function GET() {
  const items = [
    {
      title: SITE_NAME,
      link: SITE_URL,
      description: "처방받은 약 정보부터 주변 약국, 약국·편의점에서 살 수 있는 약까지 쉽고 크게 안내합니다.",
      pubDate: new Date().toUTCString(),
      guid: `${SITE_URL}/#home`,
    },
    {
      title: "약 이름으로 찾기",
      link: `${SITE_URL}/search`,
      description: "약 이름이나 증상으로 약 정보를 빠르게 찾아볼 수 있습니다.",
      pubDate: new Date().toUTCString(),
      guid: `${SITE_URL}/search`,
    },
  ];

  const lastBuildDate = new Date().toUTCString();

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[${SITE_NAME}]]></title>
    <link>${SITE_URL}</link>
    <description><![CDATA[처방받은 약 정보부터 주변 약국, 약국·편의점에서 살 수 있는 약까지 쉽고 크게 안내합니다.]]></description>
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
