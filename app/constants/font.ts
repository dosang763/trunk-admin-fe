export const FONT_FAMILY = {
  Arial: {
    regular: "Arial",
  },
  Helvetica: {
    regular: "Helvetica",
  },
  Verdana: {
    regular: "Helvetica",
  },
  "Trebuchet MS": {
    regular: "Trebuchet MS",
  },
  Tahoma: {
    regular: "Tahoma",
  },
  "Times New Roman": {
    regular: "Times New Roman",
  },
  Georgia: {
    regular: "Georgia",
  },
  "EB Garamond": {
    regular: "EB Garamond",
    medium: "EB Garamond",
    semiBold: "EB Garamond",
    bold: "EB Garamond",
    extraBold: "EB Garamond",
  },
  "Courier New": {
    regular: "Courier New",
  },
  "Lucida Console": {
    regular: "Lucida Console",
  },
  "Anime Ace": {
    regular: "Anime Ace",
    boldItalic: "AnimeAce2BoldItalic",
  },
  AppleSDGothicNeo: {
    regular: "AppleSDGothicNeoRegular",
    medium: "AppleSDGothicNeoMedium",
    bold: "AppleSDGothicNeoBold",
    extraBold: "AppleSDGothicNeoExtraBold",
    light: "AppleSDGothicNeoLight",
    ultraLight: "AppleSDGothicNeoUltraLight",
  },
  NanumSquare: {
    regular: "NanumSquare",
    light: "NanumSquareLight",
    bold: "NanumSquareBold",
    extraBold: "NanumSquareExtraBold",
  },
  NanumPen: {
    regular: "NanumPen",
  },
  NanumMyeongjo: {
    regular: "NanumMyeongjo",
    bold: "NanumMyeongjoBold",
    extraBold: "NanumMyeongjoExtraBold",
  },
  BaedalMinjokDohyunFont: {
    regular: "BaedalMinjokDohyunFont",
  },
  Eulyu1945: {
    regular: "Eulyoo1945Regular",
    semiBold: "Eulyoo1945SemiBold",
  },
  HannaFont: {
    regular: "BMHANNA11yrRegular",
  },
  Bombaram: {
    regular: "HS봄바람체Regular",
  },
  KotraHope: {
    regular: "KotraHopeRegular",
  },
  LightSuccessor: {
    regular: "LightSuccessorRegular",
    bold: "LightSuccessorBold",
  },
  NanumBarunGothic: {
    regular: "NanumBarunGothic",
    light: "NanumBareunGothicLight",
    bold: "NanumBarunGothicBold",
    ultraLight: "NanumBareunGothicUltraLight",
  },
  NanumGothic: {
    regular: "NanumGothicRegular",
    bold: "NanumGothicBold",
    extraBold: "NanumGothicExtraBold",
    light: "NanumGothicLight",
  },
  SeoulNamsan: {
    medium: "SeoulNamsanMedium",
    bold: "SeoulNamsanBold",
    extraBold: "SeoulNamsanExtraBold",
    light: "SeoulNamsanLight",
  },
  Yoonson: {
    regular: "YoonsonRegular",
  },
  Badaboom: {
    regular: "BadaboomRegular",
  },

  WildWords: {
    regular: "CCWildWordsRomanRegular",
    boldItalic: "CCWildWordsBoldItalic",
  },
  Bangers: {
    regular: "Bangers",
  },
} as const;

export const FONT_STYLE_NAME = {
  ultraLight: "Ultra Light",
  light: "Light",
  regular: "Regular",
  medium: "Medium",
  semiBold: "Semi Bold",
  bold: "Bold",
  extraBold: "Extra Bold",
  boldItalic: "Bold Italic",
};

export const FONTS = [
  { label: "Anime Ace", value: "Anime Ace", style: { fontFamily: "Anime Ace" } },
  { label: "Arial", value: "Arial", style: { fontFamily: "Arial" } },
  { label: "Helvetica", value: "Helvetica", style: { fontFamily: "Helvetica" } },
  { label: "Verdana", value: "Verdana", style: { fontFamily: "Verdana" } },
  { label: "Trebuchet MS", value: "Trebuchet MS", style: { fontFamily: "Trebuchet MS" } },
  { label: "Tahoma", value: "Tahoma", style: { fontFamily: "Tahoma" } },
  {
    label: "Times New Roman",
    value: "Times New Roman",
    style: { fontFamily: "Times New Roman" },
  },
  { label: "Georgia", value: "Georgia", style: { fontFamily: "Georgia" } },
  { label: "EB Garamond", value: "EB Garamond", style: { fontFamily: "EB Garamond" } },
  { label: "Courier New", value: "Courier New", style: { fontFamily: "Courier New" } },
  { label: "Lucida Console", value: "Lucida Console", style: { fontFamily: "Lucida Console" } },
  {
    label: "Apple SD Gothic Neo",
    value: "AppleSDGothicNeo",
    style: { fontFamily: "AppleSDGothicNeoRegular" },
  },
  { label: "Nanum Square", value: "NanumSquare", style: { fontFamily: "NanumSquare" } },
  { label: "Nanum Handwriting", value: "NanumPen", style: { fontFamily: "NanumPen" } },
  { label: "Nanum Myeongjo", value: "NanumMyeongjo", style: { fontFamily: "NanumMyeongjo" } },
  { label: "Seoul Namsan", value: "SeoulNamsan", style: { fontFamily: "SeoulNamsan" } },
  {
    label: "Baedal Minjok Dohyun Font",
    value: "BaedalMinjokDohyunFont",
    style: { fontFamily: "BaedalMinjokDohyunFont" },
  },
  { label: "Eulyu 1945", value: "Eulyu1945", style: { fontFamily: "Eulyoo1945Regular" } },
  { label: "Hanna Font", value: "HannaFont", style: { fontFamily: "BMHANNA11yrRegular" } },
  { label: "Bombaram", value: "Bombaram", style: { fontFamily: "HS봄바람체Regular" } },
  { label: "Kotra Hope", value: "KotraHope", style: { fontFamily: "KotraHopeRegular" } },
  {
    label: "Light Successor",
    value: "LightSuccessor",
    style: { fontFamily: "LightSuccessorRegular" },
  },
  {
    label: "Nanum Barun Gothic",
    value: "NanumBarunGothic",
    style: { fontFamily: "NanumBarunGothic" },
  },
  { label: "Nanum Gothic", value: "NanumGothic", style: { fontFamily: "NanumGothicRegular" } },
  { label: "Yoonson", value: "Yoonson", style: { fontFamily: "YoonsonRegular" } },
  { label: "Badaboom", value: "Badaboom", style: { fontFamily: "BadaboomRegular" } },
  { label: "Wild Words", value: "WildWords", style: { fontFamily: "CCWildWordsRomanRegular" } },
  { label: "Bangers", value: "Bangers", style: { fontFamily: "Bangers" } },
];

export const fontWeightMap: { [key: string]: number } = {
  thin: 100,
  extraLight: 200,
  ultraLight: 250,
  light: 300,
  normal: 400,
  regular: 450,
  medium: 500,
  semiBold: 600,
  demiBold: 650,
  bold: 700,
  extraBold: 800,
  ultraBold: 850,
  boldItalic: 860,
  black: 900,
  heavy: 950,
};
