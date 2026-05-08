import { EXCLUSIVENESS, PAYMENT_TYPE, STATUS } from "@/app/utils/enum";
import { AuthorInfo } from "../author/authorType";
import { GenreInfo } from "../genre/genreType";
import { DateFieldFilter } from "./comicSlice";
import { IResponseData, IResponsePage, TRequestPage } from "@/app/shared/types/type";
import { Content } from "@/app/shared/types/comics";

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
  language?: string;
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
  imagePcOriginal?: string;
  imagePcNonAdult: string;
  imagePcNonAdultOriginal?: string;
  imageMobile: string;
  imageMobileOriginal?: string;
  imageMobileNonAdult: string;
  imageMobileNonAdultOriginal?: string;
  imagePcSeventeen: string;
  imagePcSeventeenOriginal?: string;
  imageMobileSeventeen: string;
  imageMobileSeventeenOriginal?: string;
  expectedReleaseDate: string;
  isAdult: boolean;
  genre: GenreInfo;
  status: STATUS;
  contentSettings: ContentSettings[];
  episodes: any[];
  settingLanguage: Setting;
  settingClassification: Setting[];
  settingDate: Setting[];
  exclusiveness: EXCLUSIVENESS;
  mainBanner: string;
  mainBannerOriginal?: string;
  mainBannerNonAdult: string;
  mainBannerNonAdultOriginal?: string;
  mainBannerSeventeen: string;
  mainBannerSeventeenOriginal?: string;
  isFifteen: boolean;

  author: Author;
  contentGenres: ContentGenre[];
  viewCount: number;
  likeCount: number;
  totalViewEpisode: number;
  episodeCount: number;
  firstEpisode?: EpisodeInfo;
  adultImageType: string;
}

export interface Author {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  name: string;
  email: string;
  bankNumber: string;
  memo: string;
}

export interface ContentGenre {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  contentId: number;
  genreId: number;
  genre: Genre;
  order: number;
}

export interface Genre {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  name: string;
  type: string;
  order: number;
}

export interface ContentSetting {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  setting: Setting;
  status: string;
  type: string;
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
    adultCountSeventeen: number;
    adultCountNineteen: number;
  }
>;

export interface ComicParams extends TRequestPage {
  language?: string;
  status?: "" | STATUS;
  genre?: number;
  classification?: number;
  authorPaymentFormat?: string;
  dateFieldFilter?: "" | DateFieldFilter;
  dateFieldStart?: string;
  dateFieldEnd?: string;
  author?: string;
  title?: string;
  dateId?: number;
  isAdult?: boolean;
  adultImageType?: string;
}

export interface ComicUploadRequest {
  language: string;
  isAdult: boolean;
  title: string;
  description: string;
  genreIds: number[];
  authorId: number | null;
  classificationIds: number[];
  dateIds: number[];
  expectedReleaseDate: string;
  authorPaymentFormatId: number | null;
  imagePc: string;
  imagePcOriginal?: string;
  imagePcNonAdultOriginal?: string;
  imageMobile: string;
  imageMobileOriginal?: string;
  imageMobileNonAdultOriginal?: string;
  //Adult 17.5
  imagePcSeventeen: string;
  imagePcSeventeenOriginal: string;
  //Adult 19+
  imageMobileSeventeen: string;
  imageMobileSeventeenOriginal: string;

  mainBanner: string;
  mainBannerOriginal?: string;
  mainBannerNonAdultOriginal?: string;
  mainBannerSeventeen: string;
  mainBannerSeventeenOriginal: string;
  isFifteen: boolean;
  exclusiveness: EXCLUSIVENESS;
  status: STATUS;
  adultImageType: string;
}

export interface ComicUploadStatusRequest {
  episodeId: number;
  status: STATUS;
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
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  episodeNumber: null;
  episodeString: string;
  title: string;
  expectedReleaseDate: Date;
  thumbnail: string;
  thumbnailNonAdult: string;
  thumbnailSeventeen: string;
  noneUserViewing: boolean;
  bgColor: string;
  content: Content;
  images: Image[];

  paymentAmount: number | null;
  paymentType: string;
  paymentUnit: string;

  enableEpisodeString: boolean;
  status: STATUS;
  viewCount: number;
  isAdult: boolean;
}

export interface Image {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  path: string;
  order: number;
}

export interface EpisodeResponse {
  episodes: EpisodeInfo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type TEpisodeResponse = IResponseData<EpisodeResponse>;

export interface EpisodeParams {
  id: number;
  page: number;
  limit: number;
}

export interface EpisodeForm {
  title: string;
  episodeNumber: number | null;
  episodeString: string;
  expectedReleaseDate: string;
  bgColor: string;
  thumbnail: string;
  thumbnailNonAdult: string;
  thumbnailSeventeen: string;
  noneUserViewing: boolean | null;
  images: string[];
  enableEpisodeString: boolean;
  paymentType: PAYMENT_TYPE;
  paymentUnit: string;
  paymentAmount: number | null;
}
export interface EpisodeRequest {
  title: string;
  episodeNumber: number | null;
  episodeString: string;
  expectedReleaseDate: string;
  bgColor: string;
  thumbnail: string;
  noneUserViewing: boolean;
  images: string[];
  contentId: number;
  enableEpisodeString: boolean;
  paymentType: PAYMENT_TYPE;
  paymentUnit: string;
  paymentAmount: number | null;

  status: STATUS;
}

// export interface EpisodeRequest {
//   title: string;
//   episodeNumber: number;
//   episodeString: string;
//   expectedReleaseDate: string;
//   paymentType: EWebtoonEpisodePaymentType;
//   amount?: number;
//   avatar: string;
//   images: string[];
//   imagesThumbnail: string[];
//   isDarkMode: boolean;
//   isNonUserViewing: boolean;
// }

export type TEpisodeRequest = {
  webtoonComicsId: number;
  body: EpisodeRequest;
};

export type EpisodeDetailResponse = IResponseData<EpisodeInfo>;

export type TEpisodeEditRequest = {
  id: number;
  body: Partial<EpisodeRequest>;
};

export interface NextEpisode {
  nextEpisodeNumber: number;
}

export type TNextEpisode = IResponseData<NextEpisode>;

export type TClassificationResponse = IResponseData<TClassificationItem[]>;

export interface TClassificationItem {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  key: string;
  value: string;
  group: string;
  order: number;
  status: STATUS;
}
