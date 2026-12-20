"use client";

import Link from "next/link";
import { useI18n } from "@/components/Language";
import { aboutTango } from "@/lib/about";
import { trackEvent } from "@/lib/analytics";

export default function AboutTango() {
  const { lang, t } = useI18n();
  const copy = aboutTango[lang] || aboutTango.ko;

  return (
    <article className="detail about">
      <Link href="/" className="back">
        ← {t("backHome")}
      </Link>
      <p className="hero-kicker">{copy.kicker}</p>
      <h1>{copy.title}</h1>
      <figure className="about-photo">
        <img src="/about-tango-bw.svg" alt={copy.photoAlt} width="902" height="600" />
      </figure>
      <p className="lead about-lead">{copy.lead}</p>
      <a
        className="about-readmore"
        href={copy.blogHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="about-readmore-text">
          <span className="about-readmore-label">{copy.readMore}</span>
          <span className="about-readmore-sub">{copy.readMoreSub}</span>
        </span>
        <span className="about-readmore-arrow" aria-hidden="true">
          &gt;&gt;&gt;
        </span>
      </a>
      {copy.faq?.length ? (
        <section className="about-faq" aria-label={copy.faqTitle}>
          <h2 className="about-faq-title">{copy.faqTitle}</h2>
          <dl className="about-faq-list">
            {copy.faq.map((item) => (
              <div className="about-faq-item" key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.a}{item.href ? <>{" "}<Link href={item.href}>{item.hrefLabel || item.href}</Link></> : null}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <section className="about-cta">
        <p className="about-cta-title">{copy.ctaTitle}</p>
        <div className="inquire">
          <Link className="inquire-btn inquire-line" href="/#courses">
            {copy.ctaCourses}
          </Link>
          <Link className="inquire-btn" href="/apply" onClick={() => trackEvent("apply_click", { location: "about" })}>
            {copy.ctaApply}
          </Link>
        </div>
      </section>
    </article>
  );
}
