import { IResponseData } from "@/app/shared/types/type";
import { TContentHistoryFilters } from "./contentHistorySlice";

export interface IContentHistory {
  data: IContentHistoryData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export interface IContentHistoryData {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  type: string;
  status: string;
  ipAddress: string;
  userAgent: string;
  platform: string;
  browser: string;
  os: string;
  lastUpdateTime: string;
  episode: Episode;
  user: User;
  language: string;
  content: Content;
}

export interface Content {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  title: string;
  description: string;
  imagePc: string;
  imageMobile: string;
  expectedReleaseDate: string;
  author: Author;
  genre: Genre;
  isAdult: boolean;
  status: string;
  viewCount: number;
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

export interface Genre {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  name: string;
}

export interface Episode {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  episodeNumber: number;
  status: string;
  episodeString: null;
  title: string;
  expectedReleaseDate: Date;
  thumbnail: string;
  noneUserViewing: boolean;
  viewCount: number;
  paymentType: string;
  paymentUnit: string;
  paymentAmount: null;
  bgColor: string;
}

export interface User {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  email: string;
  password: string;
  status: string;
  forgotPasswordToken: null;
  forgotPasswordTokenExpiresAt: null;
  signUpIp: string;
  verificationIp: null;
  totalPurchases: number;
  platform: string;
  initialRef: null;
  ref: string;
  gender: string;
  agreeUseInfomation: boolean;
  agreeUseInfomationAt: null;
  isMatureContent: boolean;
  isAdultVerified: boolean;
  language: string;
  loginWithSocial: string;
  isNotEmailWhenRegisterSocial: boolean;
  userSocialId: number;
}
export type TContentHistoryListReturn = IResponseData<IContentHistory>;
export type TContentHistoryListRequest = TContentHistoryFilters;
