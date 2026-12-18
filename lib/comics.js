export const comicTitle = "땅고 명랑만화";
export const comicLead = "El Torito가 들려주는 부에노스아이레스 땅고 이야기.";

const episodes = [
  {
    number: 1,
    slug: "1",
    title: "지구 반대편, 28시간의 비행 끝",
    summary: "서울에서 부에노스아이레스까지 28시간. 땅고 배우러 도착한 El Torito의 첫날.",
    cover: "/images/comics/01/cover.webp",
    coverAlt: "부에노스아이레스 공항 입국심사대에서 땅고를 배우러 왔다고 말하는 El Torito",
    shorts: "https://www.youtube.com/shorts/_bOhtveQKnU",
    naver: "https://blog.naver.com/pjw810722/224521786532",
    preview: "까제? 까예? 무슨 말이야?!",
    strips: [
      { height: 1854, alt: "비행 28시간 끝에 부에노스아이레스에 도착한 El Torito. 지구 반 바퀴? 별거 아니네." },
      { height: 2718, alt: "입국심사. 땅고 배우러 왔습니다! 관광? 다음. 땅고는 자신 있거든요." },
      { height: 1865, alt: "부에노스아이레스! 나 왔어! 신나서 나오던 El Torito가 잠시 멈춘다. 어? 내가 왜 이래." },
      { height: 2730, alt: "다리가 남의 다리 같고, 공기마저 다르게 느껴지는 El Torito." },
      { height: 2730, alt: "낯선 안내판을 바라보던 El Torito. 현지인이 올라! 하고 인사하자 안녕하세요! 하고 답한다." },
      { height: 1874, alt: "가방아! 거기 서! 28시간의 비행 끝, 정신줄은 아직 한국이었다." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/01/${index + 1}.webp` })),
  },
];

// 여기에 공개 회차를 한 번 등록하면 목록·홈 카드·사이트맵에서 함께 보여 준다.
export const comicEpisodes = [...episodes].sort((a, b) => a.number - b.number);
export const latestComic = comicEpisodes.at(-1);
export const comicPath = (episode) => `/comics/${episode.slug}`;
