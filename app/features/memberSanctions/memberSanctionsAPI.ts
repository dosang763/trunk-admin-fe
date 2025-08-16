import axios from "axios";
import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";

export type TTypeSanctions = "permanent" | "period" | "none";
export type TSancionsStatus = "banned" | "unbanned";
export interface IUserSanctions {
  id: number;
  userId: number;
  type: TTypeSanctions;
  status: TSancionsStatus;
  reasons?: string;
  notes?: string;
  startTheBanTime?: string;
  endTheBanTime?: string;
}

export type TMemberSanctionsOptions = {
  userId: number;
  type: TTypeSanctions;
  reason: string;
  adminNote: string;
  startDate: string;
  endDate: string;
};

type TAdminInfo = {
  id: number;
  username: string;
  email: string;
};

type TMemberSanctionsInfoData = {
  id: number | string;
  userId: number;
  adminId: number;
  admin: TAdminInfo;
  reasons: string;
  notes: string;
  type: TTypeSanctions;
  status: TSancionsStatus;
  createdAt: string;
  updatedAt: string;
  startTheBanTime: string;
  endTheBanTime: string;
  deletedAt: string | null;
};

export type TGetMemberSanctionsInfoRequest = {
  page: number;
  limit: number;
  userId: number;
};

export type TGetMemberSanctionsInfoReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TMemberSanctionsInfoData[];
  };
};

const _memberSanction: TRequest<boolean, TMemberSanctionsOptions> = requestCreator<
  boolean,
  TMemberSanctionsOptions
>((options: TMemberSanctionsOptions) => {
  return new Promise((resolve) => {
    resolve(
      axios.post(`${process.env.NEXT_PUBLIC_API_URL}/user-management/sanction-user`, options)
    );
  });
});

const _getMemberSanctionsInfo: TRequest<
  TGetMemberSanctionsInfoReturn,
  TGetMemberSanctionsInfoRequest
> = requestCreator<TGetMemberSanctionsInfoReturn, TGetMemberSanctionsInfoRequest>(
  (options: TGetMemberSanctionsInfoRequest) => {
    return new Promise((resolve) => {
      resolve(
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user/sanctions/`, {
          params: { ...options },
        })
      );
    });
  }
);

const memberSanction = attachAbortController<boolean, TMemberSanctionsOptions>(_memberSanction);
const getMemberSanctionsInfo = attachAbortController<
  TGetMemberSanctionsInfoReturn,
  TGetMemberSanctionsInfoRequest
>(_getMemberSanctionsInfo);

const memberSanctionAPI = { memberSanction, getMemberSanctionsInfo };

export default memberSanctionAPI;
