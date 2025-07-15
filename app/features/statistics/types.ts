import { IResponseData } from "@/app/shared/types/type";
import { STATUS } from "@/app/utils/enum";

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
  durationDays: number;
}

export type ISubscriptionManagementState = {
  id: number;
  name: string;
  description: string;
  price: string;
  durationDays: number | undefined;
  currency: string;
  status: STATUS;
  isPopular: boolean;
  discountPrice: number;
  action?: "init" | "add" | "edit" | "delete" | "registered";
};

export type ISubscriptionAddNewData = ISubscriptionManagementState;

export type IAddSubscriptionRequest = {
  name: string;
  description: string;
  price: number;
  durationDays: number;
  currency: string;
  status: STATUS;
};

export type IUpdateSubscriptionRequest = Partial<IAddSubscriptionRequest> & {
  id: number;
};

export interface IUsageStatsData {
  data: IUsageStats[];
  total: number;
}

export interface IUsageStats {
  date: Date;
  freeEpisodesRead: IResultCollect;
  paidEpisodesRead: IResultCollect;
  combinedBySection: IResultCollect;
  totalReads: number;
}

export interface IResultCollect {
  adult: number;
  nonAdult: number;
}

export type IUsageStatsDataResponse = IResponseData<IUsageStatsData>;
export type IUsageStatsDataRequest = {
  startDate: string;
  endDate: string;
  language: string;
};
