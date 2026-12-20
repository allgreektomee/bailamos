import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { comicEpisodes, comicPath, comicTitle } from "@/lib/comics";
import { shareMetadata } from "@/lib/shareMeta";

export function generateStaticParams() {
  return comicEpisodes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const episode = comicEpisodes.find((entry) => entry.slug === slug);
  if (!episode) return { title: comicTitle };
  return shareMetadata({
    title: `${episode.number}화 ${episode.title} · ${comicTitle}`,
    description: episode.summary,
    path: comicPath(episode),
    image: episode.cover,
    imageAlt: episode.coverAlt || episode.title,
    type: "article",
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const i = comicEpisodes.findIndex((entry) => entry.slug === slug);
  if (i < 0) notFound();
  const episode = comicEpisodes[i];
  const prev = comicEpisodes[i - 1];
  const next = comicEpisodes[i + 1];
  return (
    <main className="wrap comic-reader" lang="ko">
      <article>
        <Link href="/comics" className="comic-back">← 명랑만화 목록</Link>
        <header className="comic-intro comic-episode-head">
          <span className="comic-kicker">{comicTitle} · {episode.number}화</span>
          <h1>{episode.title}</h1>
          <p>{episode.summary}</p>
        </header>
        <div className="comic-strips">
          {episode.strips.map(({ src, height, alt }, index) => (
            <Image key={src} src={src} width={1080} height={height} alt={alt} unoptimized
              loading={index === 0 ? "eager" : "lazy"} />
          ))}
        </div>
        <footer className="comic-episode-foot">
          {next || episode.preview ? (
            <p className="comic-preview"><span className="comic-kicker">다음 화{next ? "" : " 예고"}</span>
              <strong>{next?.title ?? episode.preview}</strong>
            </p>
          ) : null}
          <nav className="comic-actions" aria-label="회차 이동">
            {prev && <Link className="comic-button" href={comicPath(prev)}>← 이전 화</Link>}
            <Link className="comic-button" href="/comics">목록</Link>
            {next && <Link className="comic-button" href={comicPath(next)}>다음 화 →</Link>}
          </nav>
          <div className="comic-actions">
            {episode.shorts && <a className="comic-button comic-button-primary" href={episode.shorts} target="_blank" rel="noreferrer">쇼츠로 보기 ↗</a>}
            {episode.naver && <a className="comic-button" href={episode.naver} target="_blank" rel="noreferrer">네이버 블로그 ↗</a>}
          </div>
        </footer>
      </article>
    </main>
  );
}
