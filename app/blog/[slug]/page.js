import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "@/components/Markdown";
import Tx from "@/components/Tx";
import { blogTags, getPost, getPosts } from "@/lib/blog";
import { shareMetadata } from "@/lib/shareMeta";

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "블로그" };
  return shareMetadata({
    title: `${post.title} · BAILAMOS TANGO`,
    description:
      post.summary ||
      `${post.title} — 홍대·연남동 스튜디오 엘리 Bailamos Tango의 수업·쁘락띠까·밀롱가 이야기예요.`,
    path: `/blog/${post.slug}`,
    image: post.cover || undefined,
    imageAlt: post.title,
    type: "article",
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <article className="blog blog-post">
      <Link href="/blog" className="back">
        ← <Tx k="blogBack" />
      </Link>
      <header>
        <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
        <h1>{post.title}</h1>
        {post.author ? <p className="blog-author">{post.author}</p> : null}
      </header>
      <Markdown source={post.body} />
      <ul className="blog-tags" aria-label="태그">
        {blogTags.map((tag) => (
          <li key={tag}>#{tag}</li>
        ))}
      </ul>
    </article>
  );
}
