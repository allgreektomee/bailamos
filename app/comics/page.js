import Link from "next/link";
import { ComicCard } from "@/components/ComicTeaser";
import { comicEpisodes, comicLead, comicPath, comicTitle, latestComic } from "@/lib/comics";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "땅고 명랑만화 · BAILAMOS TANGO",
  description: comicLead,
  path: "/comics",
  image: latestComic.cover,
  imageAlt: latestComic.coverAlt || comicTitle,
});

export default function Page() {
  const first = comicEpisodes[0];
  return (
    <main className="wrap comic-series" lang="ko">
      <header className="comic-intro">
        <span className="comic-kicker">EL TORITO STORY</span>
        <h1>{comicTitle}</h1>
        <p>{comicLead}</p>
        <div className="comic-actions">
          <Link className="comic-button comic-button-primary" href={comicPath(first)}>1화부터 보기</Link>
          <Link className="comic-button" href={comicPath(latestComic)}>최신화 보기</Link>
        </div>
      </header>
      <section aria-labelledby="comic-list-title">
        <h2 id="comic-list-title">회차 목록</h2>
        <ul className="comic-list">
          {[...comicEpisodes].reverse().map((episode) => (
            <li key={episode.slug}><ComicCard episode={episode} /></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
