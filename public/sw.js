// 홈페이지 바로가기(앱 설치) 조건을 위한 최소 서비스워커. 캐시하지 않고 그대로 통과시킨다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
