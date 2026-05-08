import { IResponseData } from "@/app/shared/types/type";

export interface IRefOverallFilters {
  startDate?: string;
  endDate?: string;
  search?: string;
  languageCode?: string;
}

export type TRefList = {
  ref: string;
  activeUsers: string;
  newRegistrations: string;
  deletedAccounts: string;
  adultVerifiedCount: string;
  firstPurchaseCount: string;
  firstPurchaseAttemptCount: string;
  firstPurchaseAmount: string;
  rePurchaseCount: string;
  rePurchaseAttemptCount: string;
  rePurchaseAmount: string;
  viewCount: string;
  loginCount: string;
  totalPurchase: string;
  totalPurchaseAmount: string;
};
export type IRefOverallDataResponse = IResponseData<TRefList>;
export type IRefOverallDataRequest = IRefOverallFilters;
