import { IResponseData } from "@/app/shared/types/type";
import { LEGAL_TYPE, STATUS } from "@/app/utils/enum";

export interface ILegalData {
  status: string;
  message: string;
  data: ILegal[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ILegal {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  title: string;
  name: string;
  adminId: number;
  viewCount: number;
  status: string;
  content: string;
  type: LEGAL_TYPE;
  version: string;
  admin: IAdmin;
}

export interface IAdmin {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  email: string;
  username: string;
  password: string;
  role: string;
  status: string;
  forgotPasswordToken: string;
  forgotPasswordTokenExpiresAt: Date;
}

export type TDeleteMultiLegalBody = {
  ids: number[];
};
export type TTermOfUseRegistrationBody = {
  name: string;
  title: string;
  uniqueIdentifierName: string;
  content: string;
  status: "active" | "inactive";
  type: "faq" | "term" | "policy";
};
export type TTermOfUseRegistrationByIdBody = {
  id: number;
  name: string;
  title: string;
  uniqueIdentifierName: string;
  content: string;
  status: "active" | "inactive";
  type: "faq" | "term" | "policy";
  createdAt?: string;
};
export type TLegalFormBody = {
  title: string;
  name: string;
  type: string;
  content: string;
  status: string;
  version: string;
};
export type TLegalUpdateBody = TLegalFormBody & {
  id: number;
};
export type TLegalDetailRequestById = {
  id: number;
};
export type TLegalUpdateStatus = {
  id: number;
  status: STATUS;
};
export type TLegalDetailByIdReturn = IResponseData<{
  status: string;
  message: string;
  data: ILegal;
}>;
export type TLegalReturn = IResponseData<ILegalData>;
export type TLegalRequest = {
  status?: STATUS;
  type: LEGAL_TYPE;
  search: string;
  page: number;
  limit: number;
};
export type TTermOfUseFilter = TLegalRequest;
export type TTermOfUsePage = {
  total?: number;
  totalPages?: number;
};
