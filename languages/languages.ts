import { LangEN } from "./LangEN";
import { LangJA } from "./LangJA";
import { LangKO } from "./LangKO";

/* eslint-disable quotes */
export type TLanguage = "ja" | "en" | "ko";

export interface ILanguage {
  [key: string]: string | undefined;
  "name/lang": string;
  "title/page/home"?: string;
}

const MLanguages = new Map<TLanguage, ILanguage>([
  ["en", LangEN],
  ["ja", LangJA],
  ["ko", LangKO],
]);

export default MLanguages;
