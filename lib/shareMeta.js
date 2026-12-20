/** 링크 공유 미리보기(카카오톡·페이스북·X 등) 메타를 페이지마다 같은 틀로 만든다.
 *  2026-12-20 지운 님 지시 — 모든 페이지의 공유 제목·설명·사진을 그 페이지에 맞게.
 *  레이아웃(app/layout.js)의 공통 openGraph·twitter가 그대로 남으면 어느 링크를
 *  공유해도 같은 카드가 뜨므로, 각 페이지는 이 헬퍼로 자기 값을 전부 채운다. */

export const DEFAULT_SHARE_IMAGE = "/og-wordmark.jpg";

export function shareMetadata({ title, description, path, image, imageAlt, type = "website" }) {
  const img = image || DEFAULT_SHARE_IMAGE;
  const alt = imageAlt || title;
  // 기본 이미지만 실제 크기(1200×630)를 안다. 다른 사진은 크기를 지어내지 않는다.
  const imageEntry =
    img === DEFAULT_SHARE_IMAGE
      ? { url: img, width: 1200, height: 630, alt }
      : { url: img, alt };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      siteName: "btstango.com",
      locale: "ko_KR",
      title,
      description,
      images: [imageEntry],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [img],
    },
  };
}
