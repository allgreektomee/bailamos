/** 사진 파일마다 붙이는 대체 텍스트(alt).
 *  같은 사진을 대문·수업 카드·상세·신청서·강사 프로필에서 함께 쓰기 때문에,
 *  파일 경로 하나에 설명 하나를 두고 어디서든 같은 설명이 나오게 한다.
 *  2026-12-08 SEO 진단(이미지 alt 빈 값 19개)에 따라 채웠다.
 *
 *  화면에 보이는 수업 이름·제목이 따로 있는 곳에서는 그 글자를 alt 로 쓰고,
 *  여기 설명은 사진 자체의 내용(누가 무엇을 하고 있는지)만 적는다. */

const PHOTO_ALTS = {
  "/wordmark-color.png": {
    ko: "BAILAMOS TANGO",
    en: "BAILAMOS TANGO",
    zh: "BAILAMOS TANGO",
    ja: "BAILAMOS TANGO",
    es: "BAILAMOS TANGO",
  },

  // 강사 화보 — 회색 배경, 검은 옷의 두 사람
  "/teachers/couple.jpg": {
    ko: "회색 배경 앞에서 검은 수트의 지운과 검은 시스루 원피스의 엘리가 함께 선 커플 화보",
    en: "Studio portrait of Ji Woon in a black suit and Elly in a black sheer dress, standing together on a grey backdrop",
    zh: "灰色背景前，穿黑色西装的智云与穿黑色透视礼服的艾莉并肩站立的双人写真",
    ja: "グレーの背景の前で、黒いスーツのジウンと黒いシースルードレスのエリが並んで立つカップル写真",
    es: "Retrato de estudio: Ji Woon con traje negro y Elly con vestido negro transparente, de pie sobre un fondo gris",
  },

  // 강사 화보 — 어두운 배경, 등을 맞댄 두 사람
  "/photos/back.jpg": {
    ko: "어두운 배경에서 와인색 재킷의 지운과 보랏빛 원피스의 엘리가 등을 맞대고 선 커플 화보",
    en: "Ji Woon in a wine-red jacket and Elly in a deep purple dress, standing back to back on a dark backdrop",
    zh: "深色背景前，穿酒红色外套的智云与穿紫黑色礼服的艾莉背靠背站立的双人写真",
    ja: "暗い背景で、ワイン色のジャケットのジウンと紫のドレスを着たエリが背中合わせに立つ写真",
    es: "Ji Woon con chaqueta color vino y Elly con vestido morado, de espaldas el uno al otro sobre un fondo oscuro",
  },

  // 엘리 — 꽃무늬 원피스를 펄럭이며
  "/photos/elly-floral.jpg": {
    ko: "청록색 배경에서 베이지 꽃무늬 원피스의 치맛자락을 날리며 춤추는 엘리",
    en: "Elly dancing in a beige floral dress, the skirt flying, against a teal backdrop",
    zh: "青绿色背景前，穿着米色花纹长裙、裙摆飞扬起舞的艾莉",
    ja: "青緑の背景で、ベージュの花柄ワンピースの裾をなびかせて踊るエリ",
    es: "Elly bailando con un vestido largo de flores beige que se abre en el aire, sobre un fondo verde azulado",
  },

  // 지운 — 옆모습
  "/photos/jiwoon.jpg": {
    ko: "와인색 벨벳 재킷을 입고 옆을 바라보는 지운의 옆모습",
    en: "Ji Woon in profile, wearing a wine-red velvet jacket",
    zh: "穿酒红色天鹅绒外套、侧脸示人的智云",
    ja: "ワイン色のベルベットジャケットを着て横を向いたジウンの横顔",
    es: "Ji Woon de perfil, con una chaqueta de terciopelo color vino",
  },

  // 엘리 — 검은 오프숄더 드레스
  "/teachers/elly.jpg": {
    ko: "검은 오프숄더 원피스를 입고 한 손을 들어 올린 엘리의 옆모습",
    en: "Elly in profile, wearing a black off-shoulder dress with one hand raised",
    zh: "穿黑色露肩礼服、抬起一只手的艾莉侧影",
    ja: "黒いオフショルダーのドレスを着て片手を上げたエリの横顔",
    es: "Elly de perfil, con un vestido negro de hombros descubiertos y una mano en alto",
  },

  // 연습실에서 추는 탱고
  "/hero.jpg": {
    ko: "콘크리트 벽 연습실에서 검은 옷을 입은 지운과 엘리가 크게 기울어 추는 땅고",
    en: "Ji Woon and Elly dressed in black, dancing a tango in a deep tilt against the concrete wall of the studio",
    zh: "水泥墙练舞室里，穿黑衣的智云与艾莉大幅度倾斜共舞的探戈",
    ja: "コンクリート壁のスタジオで、黒い衣装のジウンとエリが大きく傾いて踊るタンゴ",
    es: "Ji Woon y Elly de negro, bailando un tango en un gran desequilibrio junto a la pared de hormigón del estudio",
  },

  // 커플 화보 — 마주 보는 두 사람
  "/hero-banner.jpg": {
    ko: "회색 배경에서 베이지 꽃무늬 원피스의 엘리와 검은 수트의 지운이 마주 보며 선 커플 화보",
    en: "Elly in a beige floral dress and Ji Woon in a black suit, facing each other on a grey backdrop",
    zh: "灰色背景前，穿米色花纹礼服的艾莉与穿黑色西装的智云相对而立的双人写真",
    ja: "グレーの背景で、ベージュの花柄ドレスのエリと黒いスーツのジウンが見つめ合って立つ写真",
    es: "Elly con vestido de flores beige y Ji Woon con traje negro, mirándose de frente sobre un fondo gris",
  },

  // 쁘락띠까 시연 영상의 첫 장면(영상 포스터로도 쓴다)
  "/videos/practica-2026-12-06.jpg": {
    ko: "거울 벽 연습실에서 지운과 엘리가 땅고를 추고 옆에서 수강생들이 지켜보는 쁘락띠까 장면",
    en: "Ji Woon and Elly dancing tango in the mirrored studio while students watch — a práctica scene",
    zh: "镜面练舞室里智云与艾莉跳着探戈，学员们在旁边观看的练习场（práctica）场面",
    ja: "鏡張りのスタジオでジウンとエリがタンゴを踊り、生徒たちが見守るプラクティカの一場面",
    es: "Ji Woon y Elly bailando tango en el estudio con espejos mientras los alumnos miran: una escena de la práctica",
  },

  "/images/inmudang/silver-star-2026-12.jpg": {
    ko: "Silver Star in O nada, 12월 인무땅 DJ 포스터: 9일 Becca, 16일 Agnes, 23일 Nathalie, 30일 Ban-A.",
    en: "Silver Star in O nada, December DJ lineup: Dec 9 Becca, Dec 16 Agnes, Dec 23 Nathalie, Dec 30 Ban-A.",
    zh: "Silver Star in O nada，12月DJ阵容：9日 Becca、16日 Agnes、23日 Nathalie、30日 Ban-A。",
    ja: "Silver Star in O nada、12月のDJ：9日 Becca、16日 Agnes、23日 Nathalie、30日 Ban-A。",
    es: "Silver Star in O nada, DJs de diciembre: 9 Becca, 16 Agnes, 23 Nathalie, 30 Ban-A.",
  },

  "/images/inmudang/o-nada-group-four.webp": {
    ko: "오나다에서 숫자 4 풍선 아래 나란히 앉아 웃는 인무땅 단체 사진",
    en: "Inmudang group photo at Onada, smiling beneath a number four balloon",
    zh: "在 Onada 的数字4气球下微笑合影的 Inmudang 参加者",
    ja: "オナダで数字の4のバルーンの下に並んで笑うインムタンの集合写真",
    es: "Foto de grupo de Inmudang en Onada, sonriendo bajo un globo con el número cuatro",
  },

  // 인무땅 안내 — 화양연화 오마주
  "/images/inmudang/noodle-portrait.webp": {
    ko: "화양연화를 오마주한 장면 — 붉은 원피스의 여성과 남성이 어깨를 맞대고 국수를 먹는 모습",
    en: "A scene in homage to In the Mood for Love: a woman in a red dress and a man shoulder to shoulder over bowls of noodles",
    zh: "致敬《花样年华》的一幕——穿红色旗袍的女子与男子并肩低头吃面",
    ja: "花様年華へのオマージュ — 赤いワンピースの女性と男性が肩を寄せて麺をすする場面",
    es: "Una escena homenaje a Deseando amar: una mujer de vestido rojo y un hombre hombro con hombro comiendo fideos",
  },

  // 싱가포르 탱고 위크엔드 팝업 포스터
  "/images/singapore-2026-12.webp": {
    ko: "싱가포르 탱고 위크엔드 크리스마스 밀롱가 포스터 — 2026년 12월 11일부터 13일, 지운과 엘리",
    en: "Christmas Milonga · Singapore Tango Weekend poster — 11–13 December 2026, with Ji Woon & Elly",
    zh: "新加坡探戈周末圣诞米隆加海报——2026年12月11日至13日，智云与艾莉",
    ja: "シンガポール・タンゴ・ウィークエンドのクリスマス・ミロンガポスター — 2026年12月11日から13日、ジウンとエリ",
    es: "Cartel de la Christmas Milonga · Singapore Tango Weekend — del 11 al 13 de diciembre de 2026, con Ji Woon y Elly",
  },

  // 새해 LOCA 공연 팝업 포스터(두 장을 위아래로 붙임)
  "/images/loca-2027.webp": {
    ko: "2026년을 보내고 2027년을 맞는 LOCA 새해 공연 포스터 — 스페셜 퍼포먼스 엘 또리또 & 엘리, 마르코 & 에이미",
    en: "Goodbye 2026, welcome 2027 with LOCA poster — special performances by El Torito & Elly and Marco & Amy",
    zh: "告别2026、迎接2027的LOCA新年演出海报——特别演出 El Torito & Elly、Marco & Amy",
    ja: "2026年を送り2027年を迎えるLOCAのニューイヤー公演ポスター — スペシャルパフォーマンス エル・トリト & エリ、マルコ & エイミー",
    es: "Cartel de Año Nuevo 2027 con LOCA — actuaciones especiales de El Torito & Elly y Marco & Amy",
  },

  // Una vez más, contigo, en O nada 팝업 포스터
  "/images/una-vez-mas-onada-2026.svg": {
    ko: "Una vez más, contigo, en O nada 포스터 — 2026년 12월 30일 밤 8시부터 새벽 1시, Taeyang & Elly, In The Mood For Tango",
    en: "Una vez más, contigo, en O nada poster — 30 December 2026, 8pm to 1am, Taeyang & Elly, In The Mood For Tango",
    zh: "Una vez más, contigo, en O nada 海报——2026年12月30日晚上8点至凌晨1点，Taeyang & Elly，In The Mood For Tango",
    ja: "Una vez más, contigo, en O nada ポスター — 2026年12月30日20:00から25:00、Taeyang & Elly、In The Mood For Tango",
    es: "Cartel de Una vez más, contigo, en O nada — 30 de diciembre de 2026, de 20:00 a 1:00, Taeyang & Elly, In The Mood For Tango",
  },
};

/** 사진 경로로 설명을 찾는다. `?v=2` 같은 꼬리표는 떼고 본다.
 *  모르는 사진이면 넘겨받은 대체 글자(fallback)를 그대로 돌려준다. */
export function photoAlt(src, lang, fallback = "") {
  const key = String(src || "").split("?")[0];
  const entry = PHOTO_ALTS[key];
  if (!entry) return fallback;
  return entry[lang] || entry.ko || fallback;
}
