import { IResponseData } from "@/app/shared/types/type";
import { COMICS_TYPE, SERIES, STATUS } from "@/app/utils/enum";
import { EPaidFree } from "../content-history/contentHistorySlice";

export interface ISubscription {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  name: string;
  description: string;
  price: string;
  currency: string;
  status: STATUS;
  subscriptions: any[];

  discountPrice: number;
  isPopular: boolean;
  duration: number;
}

export type ISubscriptionManagementState = {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
  currency: string;
  status: STATUS;
  isPopular: boolean;
  discountPrice?: number;
  discountRate?: number;
  languageId: number;
  action?: "init" | "add" | "edit" | "delete" | "registered";
};

export type ISubscriptionAddNewData = ISubscriptionManagementState;

export type IAddSubscriptionRequest = {
  name: string;
  description: string;
  price: number;
  duration: number;
  currency: string;
  status: STATUS;
};

export type IUpdateSubscriptionRequest = Partial<IAddSubscriptionRequest> & {
  id: number;
};

export interface IUsageStatsData {
  data: IUsageStats[];
  total: number;
  queryInfo: IQueryInfo;
}

export interface IUserStatsData {
  data: IUserStats[];
  total: number;
  startDate: string;
  endDate: string;
  language: string;
}
export interface IUserStatsHourlyData {
  data: IUserStatsHourly[];
  total: number;
  date: string;
  language: string;
}
export interface IUserStatsMonthlyData {
  data: IUserStatsMonthly[];
  total: number;
  queryInfo: IQueryDate;
}

export interface IUsageStats {
  date: string;
  freeEpisodeViews: IResultCollect;
  paidEpisodeReads: IResultCollect;
  combinedBySection: IResultCollect;
  totalCombined: number;
}

export interface IResultCollect {
  adult: number;
  nonAdult: number;
}
export interface IQueryInfo {
  startDate: string;
  endDate: string;
  language: string;
}
export interface IQueryMonth {
  startMonth: string;
  endMonth: string;
}
export interface IQueryDate {
  startDate: string;
  endDate: string;
}
export interface IQueryContentStatsRanking {
  type: COMICS_TYPE;
  series: SERIES;
  startDate: string;
  endDate: string;
  author?: string;
  genre: string;
  limit: number;
  offset: number;
  day?: string;
  title?: string;
}

export interface IUserStats {
  date: string;
  language: string;
  activeUsers: number;
  newRegistrations: number;
  deletedAccounts: number;
  loginCount: number;
  uniqueLogins: number;
  adultVerifiedCount: number;
  firstPurchaseCount: number;
  firstPurchaseAttemptCount: number;
  firstPurchaseAmount: number;
  rePurchaseCount: number;
  rePurchaseAttemptCount: number;
  rePurchaseAmount: number;
  viewCount: number;
  cancelledAmount: number;
  cancelledCount: number;
  refundAmount: number;
  refundCount: number;
}
export interface IUserStatsHourly {
  date: string;
  hour: number;
  language: string;
  activeUsers: number;
  newRegistrations: number;
  deletedAccounts: number;
  loginCount: number;
  uniqueLogins: number;
  adultVerifiedCount: number;
  firstPurchaseCount: number;
  firstPurchaseAttemptCount: number;
  firstPurchaseAmount: number;
  rePurchaseCount: number;
  rePurchaseAttemptCount: number;
  rePurchaseAmount: number;
  viewCount: number;
  cancelledAmount: number;
  cancelledCount: number;
  refundAmount: number;
  refundCount: number;
}
export interface IUserStatsMonthly {
  month: string;
  language: string;
  activeUsers: number;
  newRegistrations: number;
  deletedAccounts: number;
  loginCount: number;
  uniqueLogins: number;
  adultVerifiedCount: number;
  firstPurchaseCount: number;
  firstPurchaseAttemptCount: number;
  firstPurchaseAmount: number;
  rePurchaseCount: number;
  rePurchaseAttemptCount: number;
  rePurchaseAmount: number;
  avgDailyActiveUsers: number;
  viewCount: number;
  cancelledAmount: number;
  cancelledCount: number;
  refundAmount: number;
  refundCount: number;
  monthlyActiveUsers: number;
}

export interface IContentStatsRankingData {
  data: IContentStatsRanking[];
  total: number;
  limit: number;
  offset: number;
  lastUpdated: string;
  cacheAge: number;
}

export interface IContentStatsRanking {
  contentId: number;
  title: string;
  releaseDate: string;
  type: string;
  episodes: number;
  author: string;
  series: string;
  genres: IGenreInfoRanking[];
  freeEpisodeRead: string;
  paidEpisodeRead: string;
  totalEpisodeRead: string;
  lastUpdated: string;
  rank: number;
  days: string[];
  exclusiveness: string;
}

export interface IGenreInfoRanking {
  adultName: string;
  darkColor: string;
  id: number;
  lightColor: string;
  name: string;
  order: number;
  type: string;
}
export type IUsageStatsDataResponse = IResponseData<IUsageStatsData>;
export type IUsageStatsDataRequest = IQueryInfo;

export type IRankingStatsDataResponse = IResponseData<IUsageStatsData>;
export type IRankingStatsDataRequest = IQueryInfo;

export type IUserStatsDailyDataResponse = IResponseData<IUserStatsData>;
export type IUserStatsDailyDataRequest = IQueryInfo;

export type IUserStatsHourlyDataResponse = IResponseData<IUserStatsHourlyData>;
export type IUserStatsHourlyDataRequest = { date: string; language: string };

export type IUserStatsMonthlyDataResponse = IResponseData<IUserStatsMonthlyData>;
export type IUserStatsMonthlyDataRequest = IQueryMonth;

export type IContentStatsRankingDataResponse = IResponseData<IContentStatsRankingData>;
export type IContentStatsRankingDataRequest = IQueryContentStatsRanking;

// Episode detail analytics
export type IEpisodeDetailAnalyticsRequest = {
  contentId: number;
  episodeId?: number;
  startDate?: string;
  endDate?: string;
};

export interface IEpisodeDetailAnalyticRow {
  id?: string | number;
  contentId: number;
  contentTitle: string;
  episodeId: number;
  episodeTitle: string;
  episodeNumber: number;
  episodeString: string;
  author: string;
  paymentType: EPaidFree;
  noneUserViewing: boolean;
  enableEpisodeString: boolean;
  episodeViews: number;
  uniqueViewers: number;
  totalReadTime: number;
  averageReadTime: number;
  startDate: string; // ISO date
  endDate: string; // ISO date
  daysInPeriod: number;
  episodesReadFree?: number;
  episodesReadPaid?: number;
  episodesReadTotal?: number;
  readingRetentionRate?: number;
}

export interface IEpisodeDetailAnalyticsData {
  contentId?: number;
  title?: string;
  contentTitle?: string;
  lastUpdated?: string;
  total?: number;
  data?: IEpisodeDetailAnalyticRow[];
  episodes?: IEpisodeDetailAnalyticRow[];
}

export type IEpisodeDetailAnalyticsResponse = IResponseData<IEpisodeDetailAnalyticsData>;
