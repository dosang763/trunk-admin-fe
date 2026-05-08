import { IResponseData, IResponsePage } from "@/app/shared/types/type";

interface RSData {
  webtoonAuthorId: number;
  rs: string;
  count: string;
}

interface DataStatistic {
  webtoonAuthorId: number;
  countComics: string;
  countEpisodes: string;
  views: string;
  purchases: string;
  revenueGT: string;
  revenueRT: string;
  authorGT: string;
  authorRT: string;
  countComicsGT: string;
  countComicsRT: string;
  mgTotal: null;
  mgCount: string;
  rsData: RSData[];
}

interface Social {
  id: number;
  userId: number;
  socialId: string;
  socialName: string;
  type: string;
  createdAt: string;
  updatedAt: string;
}

interface UserInfo {
  id: number;
  password: string;
  email: string;
  RTBalance: string;
  GTBalance: string;
  RTAvailable: string;
  GTAvailable: string;
  RTEarned: string;
  GTEarned: string;
  GTSpending: string;
  RTSpending: string;
  verifyStatus: string;
  totalEpisodesRead: number;
  totalReadTime: number;
  userBadgeId: number | null;
  verifiedAt: string;
  characterId: number;
  stamina: string;
  hp: string;
  episodePerCycle: number;
  refillAt: string;
  refillHpAt: string;
  registrationRewardCharecter: number;
  openRegistration: number;
  ipSignup: string;
  ipLastestLogin: string;
  lastestLogin: string;
  DAUTime: string;
  isNotEmailWhenRegisterSocial: boolean;
  method: string;
  syncStatus: string;
  publisherId: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  social: Social;
}

interface PaymentStatus {
  completedAmount: number;
  hasDone: boolean;
  hasPending: boolean;
  webtoonAuthorId: number;
}

export interface AuthorInfo {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  name: string;
  email: string;
  bankNumber: string;
  memo: string;
  publishedContentCount: number;
  totalEpisodeViews: number;
  totalViewPurchases: number;
}

export enum EWebtoonAuthorsEditLogsCategory {
  USER_ID = "user_id",
  ADDRESS = "address",
}

export interface AuthorEditLogs {
  id: number;
  category: EWebtoonAuthorsEditLogsCategory;
  webtoonAuthorsId: number;
  oldUserId?: number;
  newUserId?: number;
  oldAddress?: string;
  newAddress?: string;
  adminId: number;
  createdAt: string;
  oldUser?: UserInfo;
  newUser?: UserInfo;
  admin: {
    id: number;
    username: string;
    email: string;
  };
}

export interface AuthorRespones extends IResponsePage {
  authors: AuthorInfo[];
}

export type TAuthorResponse = IResponseData<AuthorRespones>;

export type AuthorInfoSelect = Omit<AuthorInfo, "dataStatistic" | "user" | "paymentStatus">;

export type TAuthorAllResponse = IResponseData<AuthorInfoSelect[]>;

export type TAuthorEditLogsResponse = {
  data: AuthorEditLogs[];
};

export interface AuthorParams {
  page: number;
  limit: number;
  dateFilterStart?: string;
  dateFilterEnd?: string;
  // searchBy?: string;
  name?: string;
  dateFilter?: string;
}

export interface AuthorRegistrationRequest {
  name: string;
  email: number;
  bankNumber: string;
  memo: string;
}

export type AuthorRegistrationResponse = IResponseData<AuthorInfo>;

export type AuthorNameCheckResponse = IResponseData<boolean>;

export type AuthorDetailResponse = IResponseData<
  AuthorInfo & {
    contents: any[];
  }
>;

export interface AuthorUpdateRequest {
  id: number;
  name: string;
  email: number;
  bankNumber: string;
  memo: string;
}
