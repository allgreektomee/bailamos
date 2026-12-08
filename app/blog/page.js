import BlogList from "@/components/BlogList";
import Tx from "@/components/Tx";
import { getPostsPage } from "@/lib/blog";

export const metadata = {
  title: "블로그 · BAILAMOS TANGO",
  description:
    "홍대·연남동 스튜디오 엘리에서 있었던 수업과 쁘락띠까, 밀롱가 이야기를 날짜별로 모았습니다.",
  alternates: { canonical: "/blog" },
};

export default function Page() {
  const { posts, total } = getPostsPage(0, 10);
  return (
    <section className="blog">
      <div className="section-head">
        <h2>Blog</h2>
        <i />
      </div>
      <p className="section-lead">
        <Tx k="blogLead" />
      </p>
      <BlogList initialPosts={posts} total={total} />
    </section>
  );
}
