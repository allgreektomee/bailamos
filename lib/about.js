/**
 * "아르헨티나 탱고란?" 소개 페이지 글.
 * 언어별로 같은 구조(kicker · title · photoAlt · lead · readMore · cta).
 * 본문은 짧은 요약 한 문단만 두고, 더 깊은 이야기는 아래 '자세히 >>>' 카드로
 * 네이버 블로그의 같은 이름 글에 연결한다.
 */

export const aboutTango = {
  ko: {
    docTitle: "아르헨티나 탱고(땅고)란? · BAILAMOS TANGO",
    kicker: "ARGENTINE TANGO",
    title: "아르헨티나 탱고(땅고)란?",
    photoAlt: "땅고를 추는 두 사람",
    lead:
      "19세기 말, 부에노스아이레스와 몬테비데오 항구에 모인 이민자들이 각자의 리듬을 섞어 만든 춤이 아르헨티나 탱고(땅고)입니다. 1910년대 파리에서 먼저 유행한 뒤 본고장으로 돌아와 자리 잡았고, 2009년 유네스코 인류무형문화유산으로 등재됐습니다.",
    readMore: "전체보기",
    readMoreSub: "네이버 블로그 · 아르헨티나 탱고(땅고)란?",
    blogHref: "https://blog.naver.com/pjw810722/224491096024",
    ctaTitle: "함께 한 곡 추실래요?",
    ctaCourses: "정규수업 보기",
    ctaApply: "수업 신청",
    // FAQ — 화면에 그대로 보이는 질문·답. app/argentine-tango/page.js 의 FAQPage 구조화 데이터와 같은 내용이다.
    faqTitle: "자주 묻는 질문",
    faq: [
      {
        q: "초급 수업은 언제 개강하나요? 신청은 어떻게 하나요?",
        a: "초급 4기는 2027년 1월 30일 토요일 18:10에 개강해 매주 토요일 8주 동안 진행됩니다. 혼자 와도 괜찮아요.",
        href: "/apply?course=beginner",
        hrefLabel: "초급 4기 신청하기",
      },
      {
        q: "땅고를 한 번도 배워본 적이 없는데 초급 수업을 들을 수 있나요?",
        a: "네. 초급은 처음 시작하는 분을 위한 수업입니다. 편하게 서는 방법, 음악을 들으며 걷는 방법, 파트너와 부드럽게 연결하는 방법을 천천히 배우고, 외우는 춤은 없습니다.",
      },
      {
        q: "혼자 와도 되나요? 파트너가 꼭 있어야 하나요?",
        a: "혼자 와도 괜찮고, 친구나 파트너와 함께 와도 환영합니다. 신청서에서 리더·팔로워·커플 가운데 고르실 수 있습니다.",
      },
      {
        q: "리더와 팔로워 중 뭘 고르나요?",
        a: "방향을 이끄는 쪽이 리더, 따라 추는 쪽이 팔로워입니다. 성별과 상관없이 고르실 수 있고, 모르겠으면 하고 싶은 쪽을 고르세요. 수업에서 바꿔 볼 수도 있습니다.",
      },
      {
        q: "복장과 신발은 어떻게 준비하나요?",
        a: "처음부터 땅고 슈즈나 수트·드레스는 필요 없습니다. 바닥이 너무 뻑뻑하지 않은 편한 단화·구두와, 걸을 때 불편하지 않은 편한 일상복이면 됩니다. 갈아신을 신발을 가볍게 챙겨 오시면 되고, 물은 스튜디오에 준비되어 있습니다.",
      },
      {
        q: "수업 장소는 어디인가요?",
        a: "서울특별시 마포구 연남로3길 72, 스튜디오 엘리(지하 1층)입니다. 홍대·연남동에 있고, 화면 아래 '찾아오는 길'의 지도 카드를 누르면 네이버 지도에서 열립니다. 구글맵·카카오맵·네이버맵 버튼도 있습니다.",
      },
      {
        q: "수강료는 얼마인가요?",
        a: "초급은 8주 10만원이고, 무제한 재수강할 수 있습니다.",
      },
      {
        q: "결석하면 어떻게 되나요?",
        a: "결석해도 괜찮아요. 초급은 무제한 재수강이라 다음 기수에 다시 오시면 돼요.",
      },
      {
        q: "환불은 어떻게 되나요?",
        a: "수업 전까지는 전액 환불됩니다. 수업 시작 후에는 문의해 주세요.",
      },
    ],
  },
  en: {
    docTitle: "What is Argentine tango? · BAILAMOS TANGO",
    kicker: "ARGENTINE TANGO",
    title: "What is Argentine tango?",
    photoAlt: "Two people dancing tango",
    lead:
      "Argentine tango is a dance that immigrants made at the end of the 19th century, when they gathered in the ports of Buenos Aires and Montevideo and mixed their own rhythms together. It was popular in Paris first, in the 1910s, then came home to settle, and in 2009 it was inscribed on UNESCO’s list of the Intangible Cultural Heritage of Humanity.",
    readMore: "View all",
    readMoreSub: "Naver Blog · What is Argentine tango?",
    blogHref: "https://blog.naver.com/pjw810722/224491096024",
    ctaTitle: "Shall we dance one song?",
    ctaCourses: "See the classes",
    ctaApply: "Class sign-up",
    faqTitle: "Questions",
    faq: [
      {
        q: "I have never danced before. Can I join the beginner class?",
        a: "Yes. The beginner class is for people starting from zero: how to stand comfortably, how to walk with the music, and how to connect gently with a partner, step by step. There is no choreography to memorize.",
      },
      {
        q: "Can I come alone, or do I need a partner?",
        a: "Come alone or with a friend or partner — both are welcome. On the sign-up form you choose leader, follower, or couple.",
      },
      {
        q: "Leader or follower — which do I choose?",
        a: "The leader guides the direction; the follower follows. You can choose either, whatever your gender. If you are not sure, pick the side you would like to dance; you can try the other in class.",
      },
      {
        q: "What should I wear, and what shoes?",
        a: "No tango shoes, suit, or dress needed at first. Comfortable everyday clothes and shoes that are not too sticky on the floor are enough. Bring a pair of shoes to change into if you like; water is ready at the studio.",
      },
      {
        q: "Where is the class held?",
        a: "Studio Elly, 72 Yeonnam-ro 3-gil, Mapo-gu, Seoul (B1), in Hongdae·Yeonnam-dong. The map card in 'Find us' at the bottom of the page opens Naver Map, and there are Google Maps, Kakao Map and Naver Map buttons as well.",
      },
      {
        q: "How much is the tuition?",
        a: "The beginner class is 100,000 KRW for 8 weeks, and you can retake it as many times as you like.",
      },
      {
        q: "What if I miss a class?",
        a: "Missing a class is fine. The beginner class can be retaken without limit, so you can come again with the next cohort.",
      },
      {
        q: "What is the refund policy?",
        a: "A full refund is available before the class starts. After classes begin, please contact us.",
      },
    ],
  },
  zh: {
    docTitle: "什么是阿根廷探戈？ · BAILAMOS TANGO",
    kicker: "ARGENTINE TANGO",
    title: "什么是阿根廷探戈？",
    photoAlt: "正在跳探戈的两个人",
    lead:
      "19世纪末，聚集在布宜诺斯艾利斯和蒙得维的亚港口的移民们把各自的节奏融合在一起，创造出了阿根廷探戈。它在1910年代先在巴黎流行，随后回到故乡扎下根来，2009年被列入联合国教科文组织人类非物质文化遗产名录。",
    readMore: "查看全部",
    readMoreSub: "Naver 博客 · 什么是阿根廷探戈？",
    blogHref: "https://blog.naver.com/pjw810722/224491096024",
    ctaTitle: "一起跳一首吗？",
    ctaCourses: "查看常规课",
    ctaApply: "课程报名",
    faqTitle: "常见问题",
    faq: [
      {
        q: "我从来没有学过舞蹈，可以上初级课吗？",
        a: "可以。初级课是为第一次接触探戈的人准备的：从如何放松地站立、听着音乐走路，到与舞伴柔和地连接，一步一步慢慢学，没有需要背诵的舞步。",
      },
      {
        q: "可以一个人来吗？需要有舞伴吗？",
        a: "一个人来也可以，和朋友或舞伴一起来也欢迎。在报名表上可以选择领舞、跟随或双人。",
      },
      {
        q: "领舞和跟随，该选哪一个？",
        a: "引导方向的一方是领舞，跟着跳的一方是跟随。不分性别都可以选，不确定的话选自己想跳的那一方就好，课上也可以换着试。",
      },
      {
        q: "服装和鞋子要怎么准备？",
        a: "一开始不需要探戈鞋，也不需要西装或礼服。穿走路舒服的日常服装，鞋子不要在地板上太涩、可以自然滑动就可以。可以带一双替换的鞋，水在工作室有准备。",
      },
      {
        q: "上课地点在哪里？",
        a: "首尔市麻浦区延南路3街72号，Studio Elly（地下一层），位于弘大·延南洞。点击页面下方“怎么来”里的地图卡片即可在 Naver 地图中打开，另有 Google 地图、Kakao 地图、Naver 地图按钮。",
      },
      {
        q: "学费是多少？",
        a: "初级课8周10万韩元，可以无限次重修。",
      },
      {
        q: "缺课怎么办？",
        a: "缺课也没关系。初级课可以无限次重修，下一期再来就可以。",
      },
      {
        q: "可以退款吗？",
        a: "开课前可以全额退款。开课后请联系我们咨询。",
      },
    ],
  },
  ja: {
    docTitle: "アルゼンチンタンゴとは？ · BAILAMOS TANGO",
    kicker: "ARGENTINE TANGO",
    title: "アルゼンチンタンゴとは？",
    photoAlt: "タンゴを踊る二人",
    lead:
      "19世紀末、ブエノスアイレスとモンテビデオの港に集まった移民たちが、それぞれのリズムを混ぜ合わせて生まれた踊りがアルゼンチンタンゴです。1910年代にパリで先に流行し、その後、本場に戻って根づきました。2009年にはユネスコの無形文化遺産に登録されています。",
    readMore: "すべて見る",
    readMoreSub: "Naver ブログ · アルゼンチンタンゴとは？",
    blogHref: "https://blog.naver.com/pjw810722/224491096024",
    ctaTitle: "一曲、ご一緒にいかがですか？",
    ctaCourses: "レギュラークラスを見る",
    ctaApply: "クラス申し込み",
    faqTitle: "よくあるご質問",
    faq: [
      {
        q: "タンゴを一度も習ったことがないのですが、初級クラスに入れますか？",
        a: "はい。初級は初めての方向けのクラスです。無理なく立つ方法、音楽を聴きながら歩く方法、パートナーとやわらかくつながる方法を、少しずつ学びます。覚える踊りはありません。",
      },
      {
        q: "お一人でも大丈夫ですか？パートナーは必要ですか？",
        a: "お一人でも、ご友人やパートナーとご一緒でも歓迎です。お申し込みフォームでリーダー・フォロワー・カップルからお選びいただけます。",
      },
      {
        q: "リーダーとフォロワー、どちらを選べばいいですか？",
        a: "方向を導く側がリーダー、ついていく側がフォロワーです。性別に関係なく選べます。迷ったらやってみたい方を選んでください。クラスで入れ替えて試すこともできます。",
      },
      {
        q: "服装と靴はどうしたらいいですか？",
        a: "最初からタンゴシューズやスーツ・ドレスは必要ありません。床ですべりすぎない履きやすい靴と、歩きやすい普段着で大丈夫です。履き替えの靴を軽くお持ちください。お水はスタジオにご用意しています。",
      },
      {
        q: "場所はどこですか？",
        a: "ソウル特別市麻浦区ヨンナム路3ギル72、スタジオ・エリー（地下1階）です。ホンデ・ヨンナムドンにあり、ページ下部の「アクセス」にある地図カードを押すと Naver マップで開きます。Google マップ・Kakao マップ・Naver マップのボタンもあります。",
      },
      {
        q: "受講料はいくらですか？",
        a: "初級は8週間で10万ウォンです。再受講は何度でもできます。",
      },
      {
        q: "欠席したらどうなりますか？",
        a: "欠席しても大丈夫です。初級は再受講が無制限なので、次の期にまたお越しください。",
      },
      {
        q: "返金はどうなりますか？",
        a: "授業が始まる前までは全額返金します。授業開始後はお問い合わせください。",
      },
    ],
  },
  es: {
    docTitle: "¿Qué es el tango argentino? · BAILAMOS TANGO",
    kicker: "ARGENTINE TANGO",
    title: "¿Qué es el tango argentino?",
    photoAlt: "Dos personas bailando tango",
    lead:
      "El tango argentino es el baile que crearon a fines del siglo XIX los inmigrantes reunidos en los puertos de Buenos Aires y Montevideo, mezclando sus propios ritmos. Se puso de moda primero en París, en la década de 1910, y después volvió a su tierra para quedarse; en 2009 fue inscrito en la lista del Patrimonio Cultural Inmaterial de la Humanidad de la UNESCO.",
    readMore: "Ver todo",
    readMoreSub: "Naver Blog · ¿Qué es el tango argentino?",
    blogHref: "https://blog.naver.com/pjw810722/224491096024",
    ctaTitle: "¿Bailamos una canción?",
    ctaCourses: "Ver las clases",
    ctaApply: "Inscripción a clases",
    faqTitle: "Preguntas frecuentes",
    faq: [
      {
        q: "Nunca he bailado. ¿Puedo entrar a la clase de principiantes?",
        a: "Sí. La clase de principiantes es para quien empieza desde cero: cómo pararse con comodidad, cómo caminar con la música y cómo conectarse con suavidad con la pareja, paso a paso. No hay coreografías para memorizar.",
      },
      {
        q: "¿Puedo ir solo o sola? ¿Necesito pareja?",
        a: "Puede venir solo o sola, o con un amigo o una pareja: ambos son bienvenidos. En el formulario se elige líder, seguidor o seguidora, o pareja.",
      },
      {
        q: "¿Líder o seguidor/a? ¿Qué elijo?",
        a: "Quien guía la dirección lidera; quien sigue, responde. Se puede elegir cualquiera, sin importar el género. Si no lo sabe, elija el rol que le gustaría bailar; en clase también se puede probar el otro.",
      },
      {
        q: "¿Qué ropa y qué zapatos llevo?",
        a: "Al principio no hacen falta zapatos de tango ni traje o vestido. Ropa cómoda de todos los días y zapatos que no se peguen al piso son suficientes. Puede llevar un par para cambiarse y en el estudio hay agua.",
      },
      {
        q: "¿Dónde es la clase?",
        a: "Studio Elly, 72 Yeonnam-ro 3-gil, Mapo-gu, Seúl (sótano 1), en Hongdae·Yeonnam-dong. La tarjeta de mapa en «Cómo llegar», al pie de la página, abre Naver Map, y también hay botones de Google Maps, Kakao Map y Naver Map.",
      },
      {
        q: "¿Cuánto cuesta la clase?",
        a: "La clase de principiantes cuesta 100.000 wones por 8 semanas, y se puede repetir sin límite.",
      },
      {
        q: "¿Qué pasa si falto a una clase?",
        a: "No pasa nada si falta. La clase de principiantes se puede repetir sin límite, así que puede volver con el siguiente grupo.",
      },
      {
        q: "¿Cómo es el reembolso?",
        a: "Antes de que empiece la clase, el reembolso es total. Después de que empiecen las clases, consúltenos.",
      },
    ],
  },
};
