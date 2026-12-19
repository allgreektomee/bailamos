/** GA4 이벤트 전송. gtag가 없거나 막힌 화면에서도 아무 일 없이 넘어간다.
 *  개인정보(이름·전화번호 등)는 파라미터에 넣지 않는다. */
export function trackEvent(name, params) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, params || {});
  }
}

const attributionKey = "bailamos_campaign";
const sources = new Set([
  "instagram", "instagram_reels", "youtube", "youtube_shorts", "naver", "naver_blog", "naver_cafe",
  "naver_clip", "facebook", "threads", "x", "tiktok", "tistory", "tangonow", "daangn", "kakao",
]);
const media = new Set(["social", "organic", "organic_social", "referral", "video", "social_video", "blog", "cafe", "shorts", "reels", "clip"]);
const campaigns = new Set(["beginner", "beginner_4", "beginner4", "beginner_entry", "beginner_signup", "intro", "trial", "one_day"]);

function normalized(value) {
  return typeof value === "string" ? value.toLowerCase().replaceAll("-", "_") : "";
}

/** Only carry known campaign metadata forward; never store URL/query text, IDs, fields or referrers. */
export function signupAttribution(search) {
  const query = new URLSearchParams(search);
  const source = normalized(query.get("utm_source"));
  if (!sources.has(source)) return {};
  const medium = normalized(query.get("utm_medium"));
  const campaign = normalized(query.get("utm_campaign"));
  return {
    traffic_source: source,
    ...(media.has(medium) ? { traffic_medium: medium } : {}),
    ...(campaigns.has(campaign) ? { traffic_campaign: campaign } : {}),
  };
}

export function rememberSignupAttribution() {
  if (typeof window === "undefined") return {};
  const found = signupAttribution(window.location.search);
  try {
    if (found.traffic_source) {
      window.sessionStorage.setItem(attributionKey, JSON.stringify(found));
      return found;
    }
    const stored = JSON.parse(window.sessionStorage.getItem(attributionKey) || "{}") || {};
    return signupAttribution(new URLSearchParams({
      utm_source: stored.traffic_source || "", utm_medium: stored.traffic_medium || "", utm_campaign: stored.traffic_campaign || "",
    }));
  } catch {
    return found;
  }
}

export function trackSignupEvent(name, params) {
  trackEvent(name, { ...rememberSignupAttribution(), ...params });
}
