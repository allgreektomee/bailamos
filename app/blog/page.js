import Link from "next/link";
import BlogList from "@/components/BlogList";
import Tx from "@/components/Tx";
import { getAllPostsPage } from "@/lib/blog";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "블로그 · BAILAMOS TANGO",
  description:
    "홍대·연남동 스튜디오 엘리에서 있었던 수업과 쁘락띠까, 밀롱가 이야기를 날짜별로 모았습니다.",
  path: "/blog",
});

export default async function Page() {
  // 홈페이지 글 + 아직 옮기지 않은 네이버 `Bailamos 이야기` 새 글(사진 카드, 누르면 원문)
  const { posts, total } = await getAllPostsPage(0, 10);
  return (
    <section className="blog">
      <div className="section-head">
        <h2>Blog</h2>
        <i />
      </div>
      <p className="section-lead">
        <Tx k="blogLead" />
      </p>
      <p className="comic-blog-link"><Link href="/comics">땅고 명랑만화 모아보기 <span aria-hidden="true">→</span></Link></p>
      <BlogList initialPosts={posts} total={total} />
    </section>
  );
}
