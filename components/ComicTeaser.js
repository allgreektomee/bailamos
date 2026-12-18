import Image from "next/image";
import Link from "next/link";
import { comicPath, comicTitle, latestComic } from "@/lib/comics";

export function ComicCard({ episode = latestComic }) {
  return (
    <Link href={comicPath(episode)} className="comic-card">
      <Image src={episode.cover} alt="" width={640} height={800} sizes="(max-width: 540px) 110px, 178px" />
      <div className="comic-card-copy">
        <span className="comic-kicker">{episode.number}화 · EL TORITO STORY</span>
        <strong>{episode.title}</strong>
        <p>{episode.summary}</p>
        <span className="comic-card-action">만화 읽기 <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  );
}

export default function ComicTeaser() {
  if (!latestComic) return null;
  return (
    <section className="section comic-home" id="comics" aria-labelledby="comic-home-title">
      <div className="section-head">
        <p>El Torito Story</p>
        <h2 id="comic-home-title">{comicTitle}</h2>
        <i />
      </div>
      <ComicCard />
      <p className="comic-more"><Link href="/comics">명랑만화 모아보기 <span aria-hidden="true">›</span></Link></p>
    </section>
  );
}
