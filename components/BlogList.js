"use client";

import { useState } from "react";
import Link from "next/link";
import { useI18n } from "@/components/Language";
import { photoAlt } from "@/lib/photoAlts";

const PAGE = 10;

/** 글 목록. 처음 10개는 서버가 그려 주고, `더 보기` 를 누르면 10개씩 이어서 불러온다. */
export default function BlogList({ initialPosts, total }) {
  const { lang, t } = useI18n();
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function more() {
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch(`/api/blog?offset=${posts.length}&limit=${PAGE}`);
      const data = await response.json();
      if (!Array.isArray(data.posts)) throw new Error("bad");
      setPosts((current) => {
        const seen = new Set(current.map((post) => post.slug));
        return [...current, ...data.posts.filter((post) => !seen.has(post.slug))];
      });
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ul className="blog-list">
        {posts.map((post) => {
          const card = (
            <>
              {post.cover ? (
                // 네이버 RSS 썸네일(blogthumb.pstatic.net)은 referer를 보내면 403이라 보내지 않는다(홈 카드와 같음).
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.cover}
                  alt={photoAlt(post.cover, lang, post.title)}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  style={post.coverPos ? { objectPosition: post.coverPos } : undefined}
                />
              ) : null}
              <span className="blog-card-body">
                <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
                <strong>{post.title}</strong>
                {post.summary ? <span>{post.summary}</span> : null}
              </span>
            </>
          );
          return (
            <li key={post.slug}>
              {post.href ? (
                // 아직 홈페이지로 옮기지 않은 네이버 새 글은 사진 카드에서 원문으로 보낸다.
                <a href={post.href} className="blog-card" target="_blank" rel="noreferrer">
                  {card}
                </a>
              ) : (
                <Link href={`/blog/${post.slug}`} className="blog-card">
                  {card}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {posts.length < total ? (
        <p className="blog-more">
          <button type="button" onClick={more} disabled={loading}>
            {loading ? t("blogLoading") : t("blogLoadMore")}
          </button>
          {failed ? <span className="blog-more-error">{t("blogLoadFail")}</span> : null}
        </p>
      ) : null}
    </>
  );
}
