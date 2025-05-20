import { TOKEN_TYPE } from "../../../classes/Character";
import { EEventPartnerSite } from "../../event/eventListSlice";
import { AuthorInfo } from "../author/authorType";
import { GenreInfo } from "../genre/genreType";
import {
  EWebtoonComicsClassificationFilter,
  EWebtoonComicsDayFilter,
  EWebtoonComicsPaymentFormatFilter,
  EWebtoonComicsStatusFilter,
} from "./comicSlice";

export enum EWebtoonComicsClassification {
  DAILY = "daily",
  NEW = "new",
  POPULAR = "popular",
  COMPLETED = "completed",
}

export enum EWebtoonComicsDay {
  MON = "mon",
  TUE = "tue",
  WED = "wed",
  THU = "thu",
  FRI = "fri",
  SAT = "sat",
  SUN = "sun",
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

export interface ComicItem {
  id: number;
  landingSite: EEventPartnerSite;
  authorName?: string;
  contentsCode?: string;
  link?: string;
  title: string;
  description?: string;
  views: number;
  webtoonGenresId: number;
  webtoonAuthorsId?: number;
  classification: EWebtoonComicsClassification[];
  day: EWebtoonComicsDay[];
  expectedReleaseDate?: string;
  paymentType?: TOKEN_TYPE;
  paymentFormat?: EWebtoonComicsPaymentFormat;
  rs?: string;
  mg?: string;
  status: boolean;
  imagePc: string;
  imageMobile: string;
  imagePcThumbnail: string;
  imageMobileThumbnail: string;
  isEpisodeUploaded: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  webtoonAuthor?: AuthorInfo;
  webtoonGenre: GenreInfo;
  dataStatistic: DataStatistic;
}

export interface ComicResponse<T> {
  page: number;
  size: number;
  totalPage: number;
  total: number;
  data: T[];
}

export type TComicResponse = {
  data: ComicResponse<ComicItem>;
};

export interface ComicParams {
  page: number;
  take: number;
  status: EWebtoonComicsStatusFilter;
  webtoonGenresId?: number;
  classification: EWebtoonComicsClassificationFilter;
  day: EWebtoonComicsDayFilter;
  paymentFormat: EWebtoonComicsPaymentFormatFilter;
  searchByDate?: string;
  fromTime?: string;
  toTime?: string;
  searchBy?: "author" | "title";
  search?: string;
}

export interface ComicUploadRequest {
  title: string;
  description: string;
  webtoonGenresId: number;
  webtoonAuthorsId: number;
  classification: string[];
  day: string[];
  expectedReleaseDate: string;
  paymentType: string;
  paymentFormat: string;
  rs: number;
  mg: number;
  imagePc: string;
  imageMobile: string;
  imagePcThumbnail: string;
  imageMobileThumbnail: string;
}

export interface ComicEditRequest {
  id: number;
  body: ComicUploadRequest;
}

export interface ComicUploadResponse {
  status: number;
  data: boolean;
}

export interface ComicDetailResponse {
  data: ComicItem;
}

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
