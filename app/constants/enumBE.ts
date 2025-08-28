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
