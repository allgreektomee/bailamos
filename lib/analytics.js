/** GA4 이벤트 전송. gtag가 없거나 막힌 화면에서도 아무 일 없이 넘어간다.
 *  개인정보(이름·전화번호 등)는 파라미터에 넣지 않는다. */
export function trackEvent(name, params) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, params || {});
  }
}
