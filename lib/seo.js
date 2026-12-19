/** 검색엔진·AI 검색이 읽는 사이트 정보 (2026-12-08 지운 님 지시 "JSON-LD·llms.txt·canonical·RSS·meta description").
 *  구조화 데이터(JSON-LD)와 llms.txt 가 같은 값을 쓰도록 한곳에 모아 둔다.
 *  여기에 없는 사실(수강료·영업시간·평점)은 지어내지 않는다 — 바뀌면 lib/curriculum.js · lib/apply.js 가 기준이다. */

import { classes } from "@/lib/curriculum";
import { channels, studioAddress, studioLat, studioLng, blog } from "@/lib/links";

export const SITE_URL = "https://btstango.com";
export const SITE_NAME = "Bailamos Tango · 바일라모스 땅고";
export const SITE_TITLE = "BAILAMOS TANGO · 아르헨티나 탱고(땅고)";
/** 검색 결과·AI 요약에 그대로 인용되기 좋은 소개 문장. 예전 키워드 나열을 대신한다. */
export const SITE_DESCRIPTION =
  "홍대·연남동 스튜디오 엘리에서 진행하는 아르헨티나 탱고(땅고) 클래스 Bailamos Tango. 초급부터 상급 정규수업, 특강, 쁘락띠까, 수요 밀롱가 인무땅까지 체계적으로 배워보세요.";

/** 스튜디오 정식 주소 — 화면·지도·구조화 데이터가 같은 값을 쓴다. */
export const ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "연남로3길 72",
  addressLocality: "마포구",
  addressRegion: "서울특별시",
  addressCountry: "KR",
};

/** 공식 채널(같은 사람·같은 가게임을 알려 주는 sameAs). links.js 의 채널을 그대로 쓴다. */
export const SAME_AS = [
  ...channels.map((channel) => channel.href),
  "https://www.instagram.com/eltoritojiwoon/",
  "https://www.threads.com/@eltoritojiwoon",
];

/** 우리가 가르치는 과정 — 지도·llms.txt·구조화 데이터가 함께 쓴다. */
export function courseLinks() {
  return classes.map((course) => ({
    id: course.id,
    name: course.name,
    lead: course.lead || "",
    url: `${SITE_URL}/classes/${course.id}`,
    applyUrl: `${SITE_URL}/apply?course=${course.id}`,
  }));
}

const PERSON_JIWON = {
  "@type": "Person",
  name: "박지운",
  alternateName: ["El Torito", "지운"],
  jobTitle: "아르헨티나 탱고 강사",
  worksFor: { "@id": `${SITE_URL}/#school` },
};

const PERSON_ELLY = {
  "@type": "Person",
  name: "정동은",
  alternateName: ["Elly", "엘리"],
  jobTitle: "아르헨티나 탱고 강사",
  worksFor: { "@id": `${SITE_URL}/#school` },
};

/** 댄스 스쿨(지역 사업장) — 이름·강사·주소·좌표·채널·수업 목록. */
export function danceSchoolLd() {
  return {
    "@type": ["DanceSchool", "LocalBusiness"],
    "@id": `${SITE_URL}/#school`,
    name: SITE_NAME,
    alternateName: ["BAILAMOS TANGO · STUDIO ELLY", "바일라모스 땅고", "스튜디오 엘리"],
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/og-wordmark.jpg`,
    logo: `${SITE_URL}/wordmark-color.png`,
    telephone: "+82-10-4429-0315",
    address: ADDRESS,
    geo: { "@type": "GeoCoordinates", latitude: studioLat, longitude: studioLng },
    areaServed: [
      { "@type": "City", name: "서울특별시" },
      { "@type": "Place", name: "홍대·연남동" },
    ],
    sameAs: SAME_AS,
    founder: PERSON_JIWON,
    employee: [PERSON_JIWON, PERSON_ELLY],
    knowsLanguage: ["ko", "en", "ja", "zh", "es"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "아르헨티나 탱고 수업",
      itemListElement: courseLinks().map((course) => ({
        "@type": "Course",
        name: course.name,
        description: course.lead || undefined,
        url: course.url,
        inLanguage: "ko",
        provider: { "@id": `${SITE_URL}/#school` },
      })),
    },
    subjectOf: { "@type": "Blog", url: blog.href, name: "Bailamos Tango 네이버 블로그" },
  };
}

/** 사이트 자체 정보. */
export function webSiteLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "btstango.com",
    url: `${SITE_URL}/`,
    inLanguage: "ko",
    description: SITE_DESCRIPTION,
    publisher: { "@id": `${SITE_URL}/#school` },
  };
}

/** 화면에 보이는 FAQ 와 1:1로 맞춘 구조화 데이터. items: [{ q, a }] */
export function faqLd(items) {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/argentine-tango#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** @graph 한 덩어리로 찍는 JSON-LD 문자열 (script 태그에 그대로 넣는다). */
export function graphJson(nodes) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
}
