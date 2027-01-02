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
  {
    "number": 2,
    "slug": "2",
    "title": "까제? 까예? 무슨 말이야?!",
    "summary": "택시 기사 아저씨와 나. 같은 말을 하는데 아무도 못 알아들은 10분.",
    "cover": "/images/comics/02/cover.webp",
    "coverAlt": "택시 안에서 까제와 까예를 두고 서로 다른 발음을 외치는 기사와 El Torito",
    "shorts": "https://www.youtube.com/shorts/qWGbLJgpSwU",
    "naver": "https://blog.naver.com/pjw810722/224524068170",
    "preview": "저녁 8시는 아직 낮이다",
    "strips": [
      {
        "src": "/images/comics/02/1.webp",
        "height": 2455,
        "alt": "부에노스아이레스에 도착한 El Torito가 택시를 잡고 기사에게 목적지를 말한다."
      },
      {
        "src": "/images/comics/02/2.webp",
        "height": 2732,
        "alt": "까예가 무슨 말인지 묻는 기사와 발음을 다시 외치는 El Torito."
      },
      {
        "src": "/images/comics/02/3.webp",
        "height": 2733,
        "alt": "택시 안에서 발음이 엇갈리고, El Torito가 손으로 길을 설명한다."
      },
      {
        "src": "/images/comics/02/4.webp",
        "height": 2730,
        "alt": "길이라는 뜻을 알아챈 기사와 안도하는 El Torito."
      },
      {
        "src": "/images/comics/02/5.webp",
        "height": 2732,
        "alt": "기사가 한국에서 왔는지 묻고 El Torito가 탱고를 배우러 왔다고 답한다."
      },
      {
        "src": "/images/comics/02/6.webp",
        "height": 2276,
        "alt": "택시가 부에노스아이레스의 밤거리로 달려간다. 다음 화는 저녁 8시는 아직 낮이다."
      }
    ]
  },
  {
    "number": 3,
    "slug": "3",
    "title": "저녁 8시는 아직 낮이다",
    "summary": "저녁 8시에 밥을 먹으러 나섰는데 식당 문이 닫혀 있다. 부에노스아이레스의 저녁은 밤 10시부터 시작된다.",
    "cover": "/images/comics/03/cover.webp",
    "coverAlt": "밤이 된 부에노스아이레스에서 유리창 너머 엠빠나다를 보고 기뻐하는 El Torito",
    "shorts": "https://youtube.com/shorts/jFtfBTM2FPg",
    "naver": "https://blog.naver.com/pjw810722/224526670599",
    "preview": "창밖으로 들린 첫 번째 반도네온",
    "strips": [
      {
        "src": "/images/comics/03/1.webp",
        "height": 2467,
        "alt": "부에노스아이레스에서 저녁을 먹으려 하지만 식당 문이 닫혀 있어 당황하는 El Torito."
      },
      {
        "src": "/images/comics/03/2.webp",
        "height": 2100,
        "alt": "저녁 8시인데 가게가 열지 않아 골목을 돌며 기다리는 El Torito."
      },
      {
        "src": "/images/comics/03/3.webp",
        "height": 2572,
        "alt": "해가 저무는 동안 닫힌 가게 앞에서 배고픔을 참는 El Torito."
      },
      {
        "src": "/images/comics/03/4.webp",
        "height": 2100,
        "alt": "밤 10시가 지나자 거리에 불이 켜지고, El Torito는 엠빠나다를 발견한다."
      },
      {
        "src": "/images/comics/03/5.webp",
        "height": 2572,
        "alt": "식당에 들어선 El Torito가 갓 나온 엠빠나다를 한입 베어 문다."
      },
      {
        "src": "/images/comics/03/6.webp",
        "height": 2293,
        "alt": "식사를 끝낸 El Torito가 배를 두드린다. 다음 화는 창밖으로 들린 첫 번째 반도네온."
      }
    ]
  },
  {
    "number": 4,
    "slug": "4",
    "title": "창밖으로 들린 첫 번째 반도네온",
    "summary": "잠 못 드는 새벽 1시, 골목 너머에서 낯선 선율이 흘러들어왔다.",
    "cover": "/images/comics/04/cover.webp",
    "coverAlt": "창문 너머 따뜻한 불빛 아래 반도네온을 연주하는 사람",
    "shorts": "https://youtube.com/shorts/8XWoqCx15dA",
    "naver": "https://blog.naver.com/pjw810722/224529502087",
    "preview": "거리마다 흐르는 선율",
    "strips": [
      {
        "src": "/images/comics/04/1.webp",
        "height": 2467,
        "alt": "새벽 1시, 시차 때문에 잠들지 못하는 El Torito."
      },
      {
        "src": "/images/comics/04/2.webp",
        "height": 2100,
        "alt": "결국 일어나 앉은 El Torito가 창밖의 조용한 골목을 바라본다."
      },
      {
        "src": "/images/comics/04/3.webp",
        "height": 2566,
        "alt": "낯선 낮고 긴 소리가 들리고 El Torito가 창가로 다가간다."
      },
      {
        "src": "/images/comics/04/4.webp",
        "height": 2578,
        "alt": "반도네온임을 알아챈 El Torito. 탱고의 심장 소리."
      },
      {
        "src": "/images/comics/04/5.webp",
        "height": 2100,
        "alt": "눈을 감고 선율에 귀를 기울이자 가슴이 두근거린다."
      },
      {
        "src": "/images/comics/04/6.webp",
        "height": 3125,
        "alt": "첫 반도네온을 들은 밤, 내일을 기다리는 El Torito. 다음 이야기는 거리마다 흐르는 선율."
      }
    ]
  },
  {
    number: 5,
    slug: "5",
    title: "원색의 골목, 라 보까 까미니또",
    summary: "부에노스아이레스에서 가장 색이 많은 동네. 사진 한 장에 값이 붙는 골목을 만난 El Torito.",
    cover: "/images/comics/05/cover.webp",
    coverAlt: "알록달록한 라 보까 골목에 들어선 흰 안경의 El Torito",
    shorts: "https://www.youtube.com/shorts/_n0QnqbhkMg",
    naver: "https://blog.naver.com/pjw810722/224531510923",
    preview: "일요일의 보물창고 산 뗄모 플라사 도레고",
    strips: [
      { height: 1370, alt: "5화 원색의 골목, 라 보까 까미니또. 부에노스아이레스에서 가장 색이 많은 동네." },
      { height: 2573, alt: "알록달록한 골목에서 사진을 찍고, 건물에 배에 쓰던 페인트를 칠했다는 이야기를 듣는 El Torito." },
      { height: 1739, alt: "1959년에 예술가들이 칠한 까미니또 골목. 거리의 탱고 커플이 함께 사진을 찍자고 부른다." },
      { height: 2100, alt: "손사래를 치던 El Torito가 어느새 거리의 탱고 커플 사이에서 포즈를 잡는다." },
      { height: 2572, alt: "카메라 플래시가 터지고, 익숙하지 않은 포즈를 취하며 당황하는 El Torito." },
      { height: 1740, alt: "사진을 스무 장 넘게 찍은 El Torito. 거리의 커플이 사진 값을 부탁한다." },
      { height: 1650, alt: "기념사진을 들고 골목을 나서는 El Torito. 다음 화는 일요일의 보물창고 산 뗄모 플라사 도레고." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/05/${index + 1}.webp` })),
  },
  {
    number: 6,
    slug: "6",
    title: "일요일의 보물창고, 산 뗄모 플라사 도레고",
    summary: "일요일 아침의 골동품 시장. 그리고 처음 본, 진짜 탱고의 걸음.",
    cover: "/images/comics/06/cover.webp",
    coverAlt: "일요일 아침 산 뗄모 플라사 도레고의 골동품 시장을 바라보는 El Torito",
    shorts: "https://youtube.com/shorts/hqmKQAXaZJk",
    naver: "https://blog.naver.com/pjw810722/224534123011",
    preview: "한 잔의 꼬르따도 카페 또르또니",
    strips: [
      { height: 1361, alt: "6화 일요일의 보물창고, 산 뗄모 플라사 도레고. 일요일 아침, 골동품 시장에 들어선 El Torito." },
      { height: 2331, alt: "시장의 골동품을 구경하다 반도네온을 발견하고, 만져 봐도 되느냐고 묻는 El Torito." },
      { height: 1740, alt: "광장 한가운데 모인 사람들과 노년의 탱고 커플. 음악 없이 걷는 두 사람의 발." },
      { height: 2100, alt: "놀란 El Torito. 서로 보지도 않는데 어긋나지 않는 노년 커플의 탱고." },
      { height: 2572, alt: "숨을 삼키고 가슴 위로 손을 올리는 El Torito. 말로 설명하기 어려운 감동." },
      { height: 1740, alt: "박수 소리가 멀리 들린다. 시장은 접히고 El Torito는 벤치에 남는다." },
      { height: 2019, alt: "화려한 쇼는 기억나지 않았다. 두 사람의 걷기에서 진짜 탱고를 느낀 El Torito. 다음 화는 한 잔의 꼬르따도 카페 또르또니." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/06/${index + 1}.webp` })),
  },

  {
    number: 7,
    slug: "7",
    title: "카페 또르또니, 한 잔의 꼬르따도",
    summary: "부에노스아이레스의 오래된 카페에서 한 잔의 꼬르따도와 탱고의 이야기를 만난 El Torito.",
    cover: "/images/comics/07/cover.webp",
    coverAlt: "카페에서 추로스를 한입 베어 물며 웃는 El Torito",
    shorts: "https://youtube.com/shorts/B4UFYkQWJIY",
    naver: "https://blog.naver.com/pjw810722/224535483527",
    preview: "나도 저렇게 걸어 보고 싶다",
    strips: [
      { height: 1361, alt: "7화 카페 또르또니, 한 잔의 꼬르따도. 오래된 카페 앞에 선 El Torito." },
      { height: 1469, alt: "1858년부터 이어진 카페 내부에 들어서 감탄하는 El Torito." },
      { height: 1104, alt: "직원이 꼬르따도와 추로스를 탁자에 놓자 El Torito가 인사한다." },
      { height: 1466, alt: "따뜻하고 바삭한 추로스를 한입 베어 무는 El Torito." },
      { height: 1106, alt: "진하고 쌉싸름한 꼬르따도를 마시는 El Torito." },
      { height: 634, alt: "옆 테이블의 노신사가 증조할아버지도 이 카페에 앉았다는 이야기를 들려준다." },
      { height: 634, alt: "19세기 말 부에노스아이레스 항구에 배와 사람들이 도착하는 모습." },
      { height: 1105, alt: "먼 타국에서 외로운 사람들이 서로 안고 춤추는 장면." },
      { height: 1466, alt: "노신사가 커피를 들고 탱고가 외로움을 달래는 춤이라는 이야기를 들려준다." },
      { height: 1477, alt: "백 년의 이야기가 담긴 꼬르따도를 음미하며 웃는 El Torito." },
      { height: 542, alt: "다음 화 예고: 나도 저렇게 걸어 보고 싶다." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/07/${index + 1}.webp` })),
  },
  {
    number: 8,
    slug: "8",
    title: "나도 저렇게 걸어 보고 싶다",
    summary: "해 질 녘 산 뗄모 골목, 탱고 커플을 보며 엘 또리또가 걷기를 따라 해 보지만 뜻밖의 일이 생긴다.",
    cover: "/images/comics/08/cover.webp",
    coverAlt: "산 뗄모 거리에서 탱고 걸음을 흉내 내며 윙크하는 El Torito",
    shorts: "https://youtube.com/shorts/_6s7ah7Xl58",
    naver: "https://blog.naver.com/pjw810722/224538208658",
    preview: "첫 쁘락띠까",
    strips: [
      { height: 1361, alt: "8화 나도 저렇게 걸어 보고 싶다. 해 질 녘 산 뗄모 골목에서 탱고 커플을 바라보는 El Torito." },
      { height: 1466, alt: "화려한 탱고를 보고 놀라움을 감추지 못하는 El Torito." },
      { height: 1106, alt: "마주 안은 탱고 커플의 발이 한 호흡으로 움직인다." },
      { height: 634, alt: "나도 저렇게 걸어 보고 싶다고 결심하는 El Torito." },
      { height: 1466, alt: "골목에서 스스로 완벽하다고 생각하는 탱고 워크를 흉내 내는 El Torito." },
      { height: 1106, alt: "이 정도면 프로라고 생각하며 자신 있게 윙크하는 El Torito." },
      { height: 634, alt: "즐겁게 걷지만 앞을 보지 않아 전봇대가 가까워진다." },
      { height: 1466, alt: "전봇대에 쿵 부딪히는 El Torito." },
      { height: 1106, alt: "고양이 옆에 주저앉아 머리와 안경을 걱정하는 El Torito." },
      { height: 1476, alt: "그날 저녁 진짜 탱고를 배워 보자고 결심하고 쁘락띠까로 향하는 El Torito." },
      { height: 543, alt: "다음 화 예고: 첫 쁘락띠까." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/08/${index + 1}.webp` })),
  },

  {
    number: 9,
    slug: "9",
    title: "걷기만 하면 된다면서요?",
    summary: "첫 쁘락띠까에서 자신 있게 첫발을 내디딘 엘 또리또. 평생 해 온 걷기가 생각보다 쉽지 않다.",
    cover: "/images/comics/09/cover.webp",
    coverAlt: "첫 쁘락띠까에서 다리가 떨리는 엘 또리또",
    shorts: "https://youtube.com/shorts/SVefIdSTQnc",
    naver: "https://blog.naver.com/pjw810722/224539453518",
    preview: "힘을 빼라는데, 몸이 로봇이 됐다",
    strips: [
      { height: 1361, alt: "9화 걷기만 하면 된다면서요? 첫 쁘락띠까에 들어선 엘 또리또." },
      { height: 1466, alt: "첫 탱고 수업을 시작하는 엘 또리또." },
      { height: 634, alt: "걷기만 하면 된다는 설명을 듣는 엘 또리또." },
      { height: 1106, alt: "자신 있게 첫걸음을 준비하는 엘 또리또." },
      { height: 1466, alt: "걷기를 연습하는 엘 또리또." },
      { height: 1106, alt: "몸의 균형을 잡으려 애쓰는 엘 또리또." },
      { height: 634, alt: "탱고 걸음에 집중하는 엘 또리또." },
      { height: 1466, alt: "생각처럼 쉽지 않은 걷기 연습." },
      { height: 1466, alt: "다리가 떨리는 엘 또리또." },
      { height: 634, alt: "첫 수업의 십 분을 견디는 엘 또리또." },
      { height: 1116, alt: "첫 쁘락띠까에서 탱고 걷기를 배우는 엘 또리또." },
      { height: 543, alt: "다음 화 예고: 힘을 빼라는데, 몸이 로봇이 됐다." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/09/${index + 1}.webp` })),
  },

  {
    number: 10,
    slug: "10",
    title: "힘을 빼라는데, 몸이 로봇이 됐다",
    summary: "첫 탱고 수업에서 어깨 힘을 빼라는 말을 들은 엘 또리또. 편하게 걸으려 할수록 몸이 굳어 버린다.",
    cover: "/images/comics/10/cover.webp",
    coverAlt: "걷기 연습에서 균형을 잃고 한쪽 다리를 들어 올리는 엘 또리또",
    shorts: "https://youtube.com/shorts/xCxa7xGXhTg",
    naver: "https://blog.naver.com/pjw810722/224540581128",
    preview: "바닥을 밀어, 중심이 내려앉았다",
    strips: [
      { height: 727, alt: "10화 힘을 빼라는데, 몸이 로봇이 됐다." },
      { height: 634, alt: "몸이 굳은 채 멈춰 있는 엘 또리또에게 마에스트라가 다가온다." },
      { height: 1466, alt: "처음 왔느냐고 묻는 마에스트라와 엘 또리또." },
      { height: 1106, alt: "지지하는 다리로 바닥을 밀어내는 방법을 보여 주는 마에스트라." },
      { height: 1106, alt: "자신 있게 발을 내딛는 엘 또리또." },
      { height: 634, alt: "어깨 힘을 빼라고 알려 주는 마에스트라." },
      { height: 1106, alt: "힘을 빼려다가 오히려 몸이 더 굳어 버린 엘 또리또." },
      { height: 1466, alt: "지지발이 바닥을 못 밀어 중심을 잃는 엘 또리또." },
      { height: 634, alt: "균형을 잃고 의자를 붙잡는 엘 또리또." },
      { height: 1106, alt: "숨 쉬는 법도 잊은 듯 지친 엘 또리또." },
      { height: 644, alt: "괜찮다며 몸의 감각을 다시 배워야 한다는 마에스트라." },
      { height: 543, alt: "다음 화 예고: 바닥을 밀어, 중심이 내려앉았다." },
    ].map((strip, index) => ({ ...strip, src: `/images/comics/10/${index + 1}.webp` })),
  },

];

// 여기에 공개 회차를 한 번 등록하면 목록·홈 카드·사이트맵에서 함께 보여 준다.
export const comicEpisodes = [...episodes].sort((a, b) => a.number - b.number);
export const latestComic = comicEpisodes.at(-1);
export const comicPath = (episode) => `/comics/${episode.slug}`;
