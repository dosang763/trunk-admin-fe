import { IResponseData } from "@/app/shared/types/type";
import { IPaymentHistoryFilterParams } from "./transactionSlice";
import { SEARCH_BY } from "@/app/utils/enum";

export interface IPaymentHistory {
  payments: IPaymentData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  totalAmount: number;
  totalAmountKrw: number;
}

export interface IPaymentData {
  no: number;
  purchaseType: string;
  productType: string;
  ref: string;
  paymentId: string;
  paymentAmount: number;
  signUpDate: string;
  purchaseDate: string;
  platform: string;
  paymentType: string;
  language: string;
  paymentIp: string;
  providerOrderId: string;
  paymentStatus: string;
  userId: number;
}

export type TPaymentHistoryListReturn = IResponseData<IPaymentHistory>;
export type TPaymentHistoryListRequest = Omit<IPaymentHistoryFilterParams, "searchBy"> & {
  searchType: SEARCH_BY;
};
