import fs from "node:fs";
import path from "node:path";

/** 블로그 글은 `content/blog/*.md` 에 둔다. 파일 이름이 주소(slug)가 된다.
 *  맨 위 `---` 사이에 title · date(YYYY-MM-DD) · time(HH:MM, 같은 날 쓴 글의 순서) · summary · cover · source(원문 주소) · author 를 적는다.
 *  `coverPos` 는 목록 카드 썸네일에서 사진의 어느 부분을 보여 줄지 정한다(`center 15%` 처럼). 없으면 가운데.
 *  사진은 `public/blog/<글 이름>/` 에 넣고 본문에서 `![설명](/blog/<글 이름>/사진.jpg)` 로 쓴다. */
const dir = path.join(process.cwd(), "content", "blog");

/** 네이버 블로그 `Bailamos 이야기` 카테고리의 RSS. 홈 화면은 이 피드의 가장 최근 글까지 보고
 *  홈페이지에 아직 옮기지 않은 새 글이 있으면 그 글을 맨 앞에 보여 준다. */
const FEED_URL = "https://rss.blog.naver.com/pjw810722.xml";
/** 홈페이지에는 바일라모스 이야기(수업·쁘락띠까·공지)만 올린다. 공연 이야기·Tango 음악 이야기·
 *  밀롱가 이야기 같은 다른 칼럼은 네이버 블로그에만 남기고 홈·/blog 에는 올리지 않는다
 *  (2026-12-08 지운 님: "홈피 블로그에는 바일라모스 이야기만 올리기로 했잖아"). */
const FEED_CATEGORY = "Bailamos 이야기";
const FEED_EXCLUDE = ["공연 이야기", "Tango 음악 이야기", "밀롱가 이야기"];

function parse(raw) {
  const match = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta = {};
  let body = raw;
  if (match) {
    body = match[2];
    match[1].split("\n").forEach((line) => {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    });
  }
  return { meta, body: body.trim() };
}

/** 글의 순서를 정하는 값. 같은 날 쓴 글은 `time` 으로 가른다. */
const orderKey = (post) => `${post.date} ${post.time || "00:00"}`;

/** 최신 글이 늘 맨 앞에 오도록 날짜(와 시각) 내림차순으로 돌려준다. */
export function getPosts() {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.md$/, "");
      const { meta } = parse(fs.readFileSync(path.join(dir, file), "utf8"));
      return {
        slug,
        title: meta.title || slug,
        date: meta.date || "",
        time: meta.time || "",
        summary: meta.summary || "",
        cover: meta.cover || "",
        coverPos: meta.coverPos || "",
        source: meta.source || "",
      };
    })
    .sort((a, b) => orderKey(b).localeCompare(orderKey(a)) || b.slug.localeCompare(a.slug));
}

/** 목록을 나눠 불러올 때 쓴다. 최신순 정렬 뒤 `offset` 부터 `limit` 개와 전체 개수를 돌려준다. */
export function getPostsPage(offset = 0, limit = 10) {
  const all = getPosts();
  const start = Math.max(0, Number(offset) || 0);
  const size = Math.min(30, Math.max(1, Number(limit) || 10));
  return { posts: all.slice(start, start + size), total: all.length };
}

export function getPost(slug) {
  if (!/^[\w-]+$/.test(slug)) return null;
  const file = path.join(dir, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { meta, body } = parse(fs.readFileSync(file, "utf8"));
  return {
    slug,
    title: meta.title || slug,
    date: meta.date || "",
    time: meta.time || "",
    summary: meta.summary || "",
    cover: meta.cover || "",
    coverPos: meta.coverPos || "",
    source: meta.source || "",
    author: meta.author || "",
    body,
  };
}

function feedText(item, tag) {
  const cdata = item.match(new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`));
  if (cdata) return cdata[1].trim();
  const plain = item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return plain ? plain[1].trim() : "";
}

function feedDate(pubDate) {
  const t = new Date(pubDate);
  if (Number.isNaN(t.getTime())) return "";
  // 네이버 발행 시각은 한국 시간 기준이라 날짜도 한국 시간으로 읽는다.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
}

function feedTime(pubDate) {
  const t = new Date(pubDate);
  if (Number.isNaN(t.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }).format(t);
}

/** 피드 설명 앞머리에 늘 붙는 홈페이지 링크 안내 줄을 걷어 낸다. */
function cleanFeedText(text) {
  return text
    .replace(/✨\s*Bailamos Tango 수업[·・]?\s*일정 둘러보기[^\n]*/g, " ")
    .replace(/https?:\/\/btstango\.com\S*/g, " ")
    .replace(/[\u3164\u200b]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/** 네이버 블로그 `Bailamos 이야기` 글들(RSS 최신순). 아직 홈페이지 글로 옮기지 않은 글은
 *  사진(피드 본문 첫 이미지)·제목·요약만 홈페이지에 보여 주고, 누르면 네이버 원문으로 간다.
 *  글 내용은 네이버 블로그에 쌓이는 구조 그대로다. 네이버가 응답하지 않으면 빈 배열.
 *  피드는 2분 캐시라 새 글을 올리면 잠시 뒤 홈·/blog 목록에 사진과 함께 뜬다. */
export async function getNaverPosts() {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 120 }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const posts = [];
    for (const item of xml.split("<item>").slice(1)) {
      const category = feedText(item, "category");
      // 바일라모스 이야기만 쓴다. 다른 칼럼(공연·음악·밀롱가)은 카테고리 이름으로 한 번 더 막는다.
      if (category !== FEED_CATEGORY) continue;
      if (FEED_EXCLUDE.some((excluded) => category.includes(excluded))) continue;
      const title = decodeEntities(feedText(item, "title"));
      const link = (feedText(item, "guid") || feedText(item, "link")).split("?")[0];
      const pubDate = feedText(item, "pubDate");
      const date = feedDate(pubDate);
      if (!title || !link || !date) continue;
      const body = feedText(item, "description");
      const image = body.match(/<img[^>]+src=["']([^"']+)["']/);
      const summary = cleanFeedText(decodeEntities(body.replace(/<[^>]+>/g, " "))).slice(0, 140);
      const id = link.match(/\/(\d+)$/)?.[1] || date;
      posts.push({
        slug: `naver-${id}`,
        href: link,
        title,
        date,
        time: feedTime(pubDate),
        summary: summary ? `${summary}…` : "",
        cover: image ? image[1].replace(/^http:/, "https:") : "",
        coverPos: "",
        source: link,
      });
    }
    return posts;
  } catch {
    return [];
  }
}

/** 홈페이지 글(content/blog)과 아직 옮기지 않은 네이버 새 글을 합친 최신순 목록.
 *  피드 글이 이미 홈페이지 글로 옮겨져 있으면(원문 주소가 같으면) 같은 글이 두 번 보이지 않게 홈페이지 글을 쓴다. */
export async function getAllPosts() {
  const local = getPosts();
  const mirrored = new Set(local.map((post) => post.source?.split("?")[0]).filter(Boolean));
  const naver = (await getNaverPosts()).filter((post) => !mirrored.has(post.source));
  return [...local, ...naver].sort(
    (a, b) => orderKey(b).localeCompare(orderKey(a)) || b.slug.localeCompare(a.slug),
  );
}

/** 합친 목록을 나눠 불러올 때 쓴다(`getPostsPage`의 비동기판). */
export async function getAllPostsPage(offset = 0, limit = 10) {
  const all = await getAllPosts();
  const start = Math.max(0, Number(offset) || 0);
  const size = Math.min(30, Math.max(1, Number(limit) || 10));
  return { posts: all.slice(start, start + size), total: all.length };
}

/** 홈 화면 '수업 이야기'에 보여 줄 가장 최근 글 하나(사진 카드). */
export async function getLatestPost() {
  const all = await getAllPosts();
  return all[0] || null;
}

/** 모든 블로그 글 맨 아래에 항상 붙는 태그. (# 없이 적는다) */
export const blogTags = [
  "아르헨티나탱고",
  "탱고",
  "땅고",
  "바일라모스땅고",
  "BailamosTango",
  "스튜디오엘리",
  "엘리스튜디오",
  "ElTorito",
  "Elly",
  "홍대탱고",
  "연남동탱고",
  "홍대땅고",
  "연남동땅고",
  "탱고레슨",
  "탱고수업",
  "탱고초급",
  "초급2기",
  "탱고2기",
  "탱고입문",
  "탱고배우기",
  "홍대탱고초급",
  "연남동탱고수업",
  "서울탱고",
  "아브라소",
  "소셜댄스",
  "커플댄스",
  "성인취미",
  "직장인취미",
  "홍대취미",
  "연남동취미",
];
