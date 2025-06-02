import { STATE_ON_OFF, STATUS } from "@/app/utils/enum";
import { IMeta, IResponseData } from "./type";

export type ILanguageAdminForm = Partial<TLanguageManagementData> & {
  isEditing?: boolean;
};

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

export type ILanguageAddNewData = ILanguageAdminForm;

export type ILanguageManagementRequest = {
  languages: ILanguageParams[];
};

export type ILanguageParams = {
  id: number;
  language: string;
  currency: string;
  subscriptionStatus: STATE_ON_OFF;
  coinsStatus: STATE_ON_OFF;
  status: STATUS;
};

export type IUpdateLanguageManagementReturn = IMeta;

export type IDeleteLanguageManagementReturn = IResponseData<{ message: string }>;

export type IAddLanguageManagementRequest = {
  languages: Omit<ILanguageParams, "id">[];
};

export type IAddLanguageManagementReturn = IMeta;
