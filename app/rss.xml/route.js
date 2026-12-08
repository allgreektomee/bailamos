import { getPosts } from "@/lib/blog";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

/** 블로그 글(content/blog/*.md)을 표준 RSS 2.0 으로 내보낸다 → https://btstango.com/rss.xml
 *  2026-12-08 지운 님 지시. 새 글을 쓰면 다음 배포·재생성 때 저절로 따라온다. */

const FEED_TITLE = `${SITE_NAME} · 탱고 수업 이야기`;
const FEED_DESCRIPTION = SITE_DESCRIPTION;

function esc(text = "") {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 글의 date(YYYY-MM-DD)·time(HH:MM)은 한국 시간 기준이다. */
function pubDate(post) {
  const time = /^\d{2}:\d{2}$/.test(post.time || "") ? post.time : "12:00";
  const t = new Date(`${post.date}T${time}:00+09:00`);
  if (Number.isNaN(t.getTime())) return "";
  return t.toUTCString();
}

function imageType(url = "") {
  if (/\.png(\?|$)/i.test(url)) return "image/png";
  if (/\.webp(\?|$)/i.test(url)) return "image/webp";
  return "image/jpeg";
}

export const dynamic = "force-static";

export function GET() {
  const posts = getPosts();
  const items = posts
    .map((post) => {
      if (!post.date) return "";
      const url = `${SITE_URL}/blog/${post.slug}`;
      const image = post.cover
        ? `<enclosure url="${esc(post.cover.startsWith("http") ? post.cover : `${SITE_URL}${post.cover}`)}" type="${imageType(post.cover)}" length="0" />`
        : "";
      return [
        "    <item>",
        `      <title>${esc(post.title)}</title>`,
        `      <link>${esc(url)}</link>`,
        `      <guid isPermaLink="true">${esc(url)}</guid>`,
        `      <pubDate>${pubDate(post)}</pubDate>`,
        `      <description>${esc(post.summary || post.title)}</description>`,
        image ? `      ${image}` : "",
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .filter(Boolean)
    .join("\n");

  const lastBuild = posts[0] ? pubDate(posts[0]) : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(FEED_TITLE)}</title>
    <link>${SITE_URL}/</link>
    <description>${esc(FEED_DESCRIPTION)}</description>
    <language>ko</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400",
    },
  });
}
