import { STATE_ON_OFF, STATUS } from "@/app/utils/enum";
import { IMeta, IResponseData } from "./type";

export type TLanguageMetadata = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  value: string;
};

export type TLanguageManagementData = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  value: string;
  group: string;
  order: number;
  status: STATUS;
  metadata: TLanguageMetadata[];
  language: string;
  subscriptionStatus: STATE_ON_OFF;
  coinsStatus: STATE_ON_OFF;
  currency: string;
};

export type TItemLanguageSupportData = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  code: string;
  name: string;
  locale: string;
  currency: string;
  currencySymbol: string;
  currencyName: string;
  isSubscription: boolean;
  isCoins: boolean;
  isDefault: boolean;
  status: STATUS;
  order: number;
  value?: string;
  action?: "init" | "add" | "edit" | "delete" | "registered";
};

export type TItemLanguagesDefaultsData = {
  code: string;
  locale: string;
  displayName: string;
};

export type ILanguageManagementState = TItemLanguageSupportData & {
  value?: string;
  action?: "init" | "add" | "edit" | "delete" | "registered";
};

export type ILanguageAddNewData = ILanguageManagementState;

export type ILanguageManagementRequest = {
  languages: ILanguageParams[];
};

export type ILanguageParams = {
  id: number;
  language?: string;
  currency?: string;
  isSubscription?: boolean;
  isCoins?: boolean;
  status?: STATUS;
  code?: string;
};

export type IUpdateLanguageManagementReturn = IMeta;

export type IDeleteLanguageManagementReturn = IResponseData<{ message: string }>;

export type IAddLanguageManagementRequest = {
  languages: Omit<ILanguageParams, "id">[];
};

export type IDeleteMultiLanguageRequest = {
  ids: number[];
};

export type IAddLanguageManagementReturn = IMeta;
