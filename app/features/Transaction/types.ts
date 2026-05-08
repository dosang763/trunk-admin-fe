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
  user: UserPayment;
  currency: string;
}

export interface UserPayment {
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
  signUpMethod: string;
  verificationIp: null;
  verifiedAt: Date;
  platform: string;
  initialRef: string;
  ref: string;
  gender: string;
  agreeUseInfomation: boolean;
  agreeUseInfomationAt: null;
  isMatureContent: boolean;
  isAdultVerified: boolean;
  countAdultVerified: number;
  language: string;
  safeModeAvailable: boolean;
  lastLoginTime: number;
}

export type TPaymentHistoryListReturn = IResponseData<IPaymentHistory>;
export type TPaymentHistoryListRequest = Omit<IPaymentHistoryFilterParams, "searchBy"> & {
  searchType: SEARCH_BY;
};
