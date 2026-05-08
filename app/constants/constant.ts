import { EAiBaseModelInpaintType } from "../API/AIChapterService3.type";

import BigNumber from "bignumber.js";
import { Currency, SupportedLanguage } from "./enumBE";
import { TItemLanguageSupportData } from "../shared/types/adminLanguage.type";
export type TToken = "0" | "1";

export type TDenom = {
  name: "EP" | "FLKZ";
  symbol: "EP" | "FLKZ";
  tokenType: TToken;
};

export const SRT: TDenom = {
  name: "EP",
  symbol: "EP",
  tokenType: "0",
};

export const SGT: TDenom = {
  name: "FLKZ",
  symbol: "FLKZ",
  tokenType: "1",
};

export const publicRoutes = [
  "/login",
  "/forgot-password",
  "/reset-password",
  "/resend-password",
  "/set-password",
];

export const TOAST_MESSAGE = {
  SUCCESS: {
    title: "Changes saved",
    description: "All your changes have been saved",
    type: "success" as const,
  },

  DELETE_SUCCESS: {
    title: "Deleted successfully",
    description: "The record has been deleted successfully.",
    type: "success" as const,
  },
  ERROR: {
    title: "Something went wrong",
    type: "danger" as const,
  },
};

export const DEFAULT_PAGE_LIMIT = 20;

export const VALUE_OF_INJECTION = "VALUE_OF_INJECTION";
export const MINUTES_OF_ROUTINE_INJECTION = "MINUTES_OF_ROUTINE_INJECTION";
export const MINIMUM_VALUE_OF_CURRENT_POOL = "MINIMUM_VALUE_OF_CURRENT_POOL";
export const INIT_POOL = "INIT_POOL";
export const SWAP_FEE = "SWAP_FEE";
export const EXCHANGE_RATE = "EXCHANGE_RATE";

export const DATEPICKER_FROM = "from";
export const DATEPICKER_TO = "to";
export const DAILY = "Daily";
export const MONTHLY = "Monthly";
export const HOURLY = "Hourly";
export const MAX_DATE = 90;

export const DESKTOP = "desktop";
export const SMART_PHONE = "smartphone";
export const TABLET = "tablet";
export const PC = "PC";
export const MOBILE = "Mobile";
export const IPAD = "Ipad";

export const TIME_START_CHECK_EXPIRED = Number(process.env.NEXT_PUBLIC_START_CHECK_EXPIRED);

export const NOTIFICATION_TYPE = {
  ALL: "all_user",
  INDIVIDUAL: "individual",
} as const;
export const START_DATE = "startDate";
export const END_DATE = "endDate";

export enum ComicManagementTypeError {
  EXISTED = "webtoon-title/existed",
}

export enum EpisodeManagementTypeError {
  TITLE_EXISTED = "webtoon-title/existed",
  EPISODE_EXISTED = "webtoon-episode/existed",
}

export const REG_EXP = {
  DECIMAL_NUMBER: /^\d*\.?\d*$/,
};

export const PAGE_LIMIT_ADMIN_COMPANY = 50;
export const MAX_LIMIT = 100;

export const BASE_MODEL_OPTIONS = [
  { label: "Flux Normal", value: EAiBaseModelInpaintType.FLUX_NORMAL },
  { label: "Flux Adult", value: EAiBaseModelInpaintType.FLUX_ADULT },
  { label: "SDXL", value: EAiBaseModelInpaintType.SDXL_ADULT },
  { label: "Animagine XL 4.0 opt", value: EAiBaseModelInpaintType.SDXL_4_OPT },
] as const;

export const IMAGE_PATH = process.env.NEXT_PUBLIC_IMAGE_SERVER || "";

export const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "New", value: "new" },
  { label: "Ready", value: "ready" },
  { label: "Training", value: "training" },
  { label: "Waiting", value: "waiting" },
  { label: "Syncing", value: "syncing" },
];

export const GENDER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export const MAX_SEED_NUMBER = new BigNumber("18446744073709551615");

export const SupportedLanguageOptions = [
  { label: "English", value: SupportedLanguage.EN },
  { label: "Chinese (Simplified)", value: SupportedLanguage.ZH_CN },
  { label: "Chinese (Traditional)", value: SupportedLanguage.ZH_TW },
  { label: "Spanish (Latin America)", value: SupportedLanguage.ES_LA },
  { label: "Spanish (Spain)", value: SupportedLanguage.ES_ES },
  { label: "Italian", value: SupportedLanguage.IT },
  { label: "Portuguese (Brazil)", value: SupportedLanguage.PT },
  { label: "German", value: SupportedLanguage.DE },
  { label: "French", value: SupportedLanguage.FR },
  { label: "Japanese", value: SupportedLanguage.JA },
  { label: "Thai", value: SupportedLanguage.TH },
  { label: "Korean", value: SupportedLanguage.KO },
];

export const CurrencyOptions = [
  { label: "USD - US Dollar", value: Currency.EN },
  { label: "CNY - Chinese Yuan", value: Currency.ZH_CN },
  { label: "TWD - New Taiwan Dollar", value: Currency.ZH_TW },
  { label: "MXN - Mexican Peso", value: Currency.ES_LA },
  { label: "EUR - Euro (Spain)", value: Currency.ES_ES },
  { label: "EUR - Euro (Italy)", value: Currency.IT },
  { label: "BRL - Brazilian Real", value: Currency.PT },
  { label: "EUR - Euro (Germany)", value: Currency.DE },
  { label: "EUR - Euro (France)", value: Currency.FR },
  { label: "JPY - Japanese Yen", value: Currency.JA },
  { label: "THB - Thai Baht", value: Currency.TH },
  { label: "KRW - Korean Won", value: Currency.KO },
];

export function getNameByCodeLanguage(
  list: TItemLanguageSupportData[],
  code: string
): string | undefined {
  return list.find((item) => item.code === code)?.name;
}
