export enum EAiLetteringClassificationType {
  ALL = "all",
  NORMAL = "normal",
  ADULT = "adult",
}

export enum EAiGenPromptByDescriptionType {
  GENERAL_PROMPT = "general_prompt",
  NEGATIVE_PROMPT = "negative_prompt",
  DANBOORU_PROMPT = "danbooru_prompt",
}

export enum EAiWebtoonStory3BorderType {
  NONE = "none",
  FULL = "full",
  LEFT = "left",
  RIGHT = "right",
  TOP = "top",
  BOTTOM = "bottom",
  TOP_BOTTOM = "top_bottom",
  LEFT_RIGHT = "left_right",
}

export enum EAiFrameImageSizeType {
  DEFAULT = "default",
  VERTICAL = "vertical",
  HORIZONTAL_LEFT = "horizontal_left",
  HORIZONTAL_RIGHT = "horizontal_right",
  CONTROLNET_CANNY = "controlnet_canny",
  CONTROLNET_DEPTH = "controlnet_depth",
}

export enum EAiWebtoonSyntheticDataStatus {
  NOT_GENERATED = "not_generated",
  GENERATING = "generating",
  GENERATED = "generated",
}

export enum AiWebtoonSyntheticDataType {
  QwenImageEditImages = "QwenImageEditImages",
  FluxContextImages = "FluxContextImages",
  BLoraImages = "BLoraImages",
}

export enum AiWebtoonContentImageServerType {
  BACKEND = "BACKEND",
  AI_SERVER = "AI_SERVER",
}

export enum EAiBaseModelPrepareCharacterGenerateCollectionImages {
  FLUX = "FLUX",
  QWEN = "QWEN",
}

export enum SupportedLanguage {
  EN = "en",
  ZH_CN = "zh-CN",
  ZH_TW = "zh-TW",
  ES_LA = "es-419",
  ES_ES = "es-ES",
  IT = "it-IT",
  PT = "pt-BR",
  DE = "de-DE",
  FR = "fr-FR",
  JA = "ja-JP",
  TH = "th-TH",
  KO = "ko-KR",
}

export enum Currency {
  EN = "USD", // English → US
  ZH_CN = "CNY", // 中文(简体) → China
  ZH_TW = "TWD", // 中文(繁體) → Taiwan (use HKD if HongKong is needed)
  ES_LA = "MXN", // Español (LA) → default Mexico Peso (can be replaced with ARS/CLP/COP depending on country)
  ES_ES = "EUR", // Español (ES) → Spain
  IT = "EUR", // Italiano → Italy
  PT = "BRL", // Português → Brazil (pt-PT uses EUR)
  DE = "EUR", // Deutsch → Germany
  FR = "EUR", // Français → France
  JA = "JPY", // 日本語 → Japan
  TH = "THB", // ภาษาไทย → Thailand
  KO = "KRW", // 한국어 → Korea
}

export enum ESyntheticDataImagesItemStatus {
  NOT_GENERATED = "not_generated",
  GENERATING = "generating",
  GENERATED = "generated",
}

export enum EPrepareCharacterGeneratedColumnFilter {
  COLLECTION_IMAGES = "collectionImages",
  EDIT_IMAGES = "editImages",
  CUT_IMAGES = "cutImages",
}

export enum EAiWebtoonPrepareCharacterGeneratedImageType {
  COLLECTION = "collection",
  CUT = "cut",
  EDIT = "edit",
}

export enum ImageType {
  VERTICAL_COVER = "vertical_cover", // Width: 300px (portraits, book covers)
  SQUARE_COVER = "square_cover", // Width: 375px (album covers, square posts)
  MAIN_BANNER = "main_banner", // Width: 800px (hero images, banners)
}
