import { LanguageProvider } from "@/components/Language";
import { ContactProvider } from "@/components/ContactDialog";
import SiteNav from "@/components/SiteNav";
import { SITE_DESCRIPTION, SITE_TITLE, danceSchoolLd, graphJson, webSiteLd } from "@/lib/seo";
import "./globals.css";

const siteTitle = SITE_TITLE;
const siteDescription = SITE_DESCRIPTION;

/** 검색 결과 · 카카오톡 같은 링크 공유 미리보기에 나오는 제목, 설명, 사진.
 *  2026-12-08 — 대표 주소(canonical)와 RSS 링크를 함께 알려 준다. */
export const metadata = {
  metadataBase: new URL("https://btstango.com"),
  title: siteTitle,
  description: siteDescription,
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "btstango.com",
    locale: "ko_KR",
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/og-wordmark.jpg", width: 1200, height: 630, alt: "BAILAMOS TANGO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-wordmark.jpg"],
  },
};

/** 어두운 화면 모드에서도 항상 밝은 화면으로 보이게 한다. */
export const viewport = {
  colorScheme: "only light",
};

/** 모든 화면에 공통으로 넣는 구조화 데이터 — 댄스 스쿨 정보와 사이트 정보.
 *  값은 lib/seo.js 한곳에서 오므로 채널·주소를 고치면 여기도 함께 바뀐다. */
const siteJsonLd = graphJson([danceSchoolLd(), webSiteLd()]);

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* 본문 제목은 고운바탕(Gowun Batang), 달력·주간 일정은 숫자 Bebas Neue · 한글 Gowun Dodum · 제목 Jua */}
        <link
          href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Bebas+Neue&family=Gowun+Dodum&family=Jua&display=swap"
          rel="stylesheet"
        />
        {/* RSS 구독 링크 — 하위 페이지도 metadata.alternates 를 따로 쓰기 때문에,
            모든 화면에 꼭 보이도록 head 에 직접 넣는다(2026-12-08). */}
        <link rel="alternate" type="application/rss+xml" title="Bailamos Tango" href="https://btstango.com/rss.xml" />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteJsonLd }} />
        <LanguageProvider>
          <ContactProvider>
            <header className="topbar">
              <a className="logo" href="/" aria-label="BAILAMOS TANGO">
                <img src="/wordmark-color.png" alt="BAILAMOS TANGO" />
              </a>
              <SiteNav />
            </header>
            {children}
          </ContactProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
