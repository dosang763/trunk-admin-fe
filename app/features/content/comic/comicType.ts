import { STATUS } from "@/app/utils/enum";
import { AuthorInfo } from "../author/authorType";
import { GenreInfo } from "../genre/genreType";
import { DateFeildFilter } from "./comicSlice";
import { IResponseData, IResponsePage, TRequestPage } from "@/app/shared/types/type";

export enum EWebtoonComicsClassification {
  DAILY = 1,
  NEW = 2,
  POPULAR = 3,
  COMPLETED = 4,
}

export enum EWebtoonComicsDay {
  MON = 1,
  TUE = 2,
  WED = 3,
  THU = 4,
  FRI = 5,
  SAT = 6,
  SUN = 7,
}

export enum EWebtoonComicsPaymentFormat {
  NONE = "none",
  RS = "rs",
  MG = "mg",
  RS_MG = "rs_mg",
}

export enum EWebtoonEpisodePaymentType {
  FREE = "free",
  RT = "0",
  GT = "1",
}

export enum ContentSettingType {
  DATE = "date",
  CLASSIFICATION = "classification",
  LANGUAGE = "language",
}

export interface DataStatistic {
  webtoonComicsId: number;
  count: string;
  views: string | null;
  purchases: string | null;
  revenueGT: string | null;
  revenueRT: string | null;
  authorGT: string | null;
  authorRT: string | null;
}

export interface ContentSettings {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  setting: SettingClass;
  status: STATUS;
  type: ContentSettingType;
}

export interface Setting {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  setting: SettingClass;
  status: string;
  type: string;
}

export interface SettingClass {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  value: string;
  group: string;
  order: number;
  status: string;
}

export interface ComicItem {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  title: string;
  description: string;
  imagePc: string;
  imageMobile: string;
  expectedReleaseDate: string;
  author: AuthorInfo;
  genre: GenreInfo;
  status: string;
  contentSettings: ContentSettings[];
  episodes: any[];
  settingLanguage: Setting;
  settingClassification: Setting[];
  settingDate: Setting[];
}

export interface ComicTableItem {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  title: string;
  description: string;
  imagePc: string;
  imageMobile: string;
  expectedReleaseDate: string;
  author: AuthorInfo;
  genre: GenreInfo;
  status: string;
  contentSettings: any[];
  episodes: any[];
  settingLanguage: Setting;
  settingClassification: Setting[];
  settingDate: Setting[];
}

export interface ComicResponse<T> {
  page: number;
  size: number;
  totalPage: number;
  total: number;
  data: T[];
}

export type TComicResponse = IResponseData<
  IResponsePage & {
    contents: ComicItem[];
  }
>;

export interface ComicParams extends TRequestPage {
  languageId?: number;
  status?: "" | STATUS;
  genre?: number;
  classification?: number;
  authorPaymentFormat?: string;
  dateFeildFilter?: "" | DateFeildFilter;
  dateFeildStart?: string;
  dateFeildEnd?: string;
  author?: string;
  title?: string;
}

export interface ComicUploadRequest {
  languageId: number | null;
  title: string;
  description: string;
  genreId: number | null;
  authorId: number | null;
  classificationIds: number[];
  dateIds: number[];
  expectedReleaseDate: string;
  authorPaymentFormatId: number | null;
  imagePc: string;
  imageMobile: string;
}

export interface ComicEditRequest {
  id: number;
  body: ComicUploadRequest;
}

export interface ComicUploadResponse {
  status: number;
  data: boolean;
}

export type ComicDetailResponse = IResponseData<ComicItem>;

export interface EpisodeInfo {
  id: number;
  title: string;
  webtoonComicsId: number;
  episodeNumber: string;
  episodeString: string;
  expectedReleaseDate: string;
  paymentType: EWebtoonEpisodePaymentType;
  status: boolean;
  amount: string;
  avatar: string;
  images: string[];
  imagesThumbnail: string[];
  views: string;
  purchases: string;
  revenueGT: string;
  revenueRT: string;
  authorGT: string;
  authorRT: string;
  isDarkMode: boolean;
  isNonUserViewing: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  webtoonComic: ComicItem;
}

export interface EpisodeResponse {
  firstEpisodeId: number;
  page: number;
  size: number;
  totalPage: number;
  totalRow: number;
  data: EpisodeInfo[];
}

export type TEpisodeResponse = {
  data: EpisodeResponse;
};

export interface EpisodeParams {
  webtoonComicsId: number;
  page: number;
  take: number;
}

export interface EpisodeForm {
  title: string;
  episodeNumber: string;
  episodeString: string;
  expectedReleaseDate: string;
  paymentType: EWebtoonEpisodePaymentType;
  amount: string;
  avatar: string;
  images: string[];
  imagesThumbnail: string[];
  isDarkMode: string;
  isNonUserViewing: boolean;
}

export interface EpisodeRequest {
  title: string;
  episodeNumber: number;
  episodeString: string;
  expectedReleaseDate: string;
  paymentType: EWebtoonEpisodePaymentType;
  amount?: number;
  avatar: string;
  images: string[];
  imagesThumbnail: string[];
  isDarkMode: boolean;
  isNonUserViewing: boolean;
}

export type TEpisodeRequest = {
  webtoonComicsId: number;
  body: EpisodeRequest;
};

export interface EpisodeDetailResponse {
  data: EpisodeInfo;
}

export type TEpisodeEditRequest = {
  id: number;
  body: EpisodeRequest;
};

export interface NextEpisode {
  nextEpisodeNumber: number;
}

export type TNextEpisode = {
  data: NextEpisode;
};
