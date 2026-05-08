import { IResponseData } from "@/app/shared/types/type";
import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";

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

export interface IUser {
  id: number;
  email: string;
}
export interface IMemberSanctionsItem {
  id: number;
  type: "period" | string;
  reason: string;
  adminNote: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  isActive: boolean;
  user: IUser;
  admin: TAdminInfo;
}

export type TGetMemberSanctionsInfoRequest = {
  page: number;
  limit: number;
  userId: number;
};

export type TGetSanctionedUsersParams = {
  page: number;
  limit: number;
  emailLike: string;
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
export type TListSanctionedUsers = {
  data: IMemberSanctionsItem[];
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

export type TGetSanctionedUsersReturn = IResponseData<TListSanctionedUsers>;

const _memberSanction: TRequest<boolean, TMemberSanctionsOptions> = requestCreator<
  boolean,
  TMemberSanctionsOptions
>((options: TMemberSanctionsOptions) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(
        `${process.env.NEXT_PUBLIC_API_URL}/user-management/sanction-user`,
        options
      )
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
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user/sanctions/`, {
          params: { ...options },
        })
      );
    });
  }
);

const _getSanctionedUsers: TRequest<TGetSanctionedUsersReturn, TGetSanctionedUsersParams> =
  requestCreator<TGetSanctionedUsersReturn, TGetSanctionedUsersParams>(
    ({ emailLike, page, limit }: TGetSanctionedUsersParams) => {
      return new Promise((resolve) => {
        resolve(
          axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-management/sanctioned-users`, {
            params: { page, limit, emailLike },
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

const getSanctionedUsers = attachAbortController<
  TGetSanctionedUsersReturn,
  TGetSanctionedUsersParams
>(_getSanctionedUsers);

const memberSanctionAPI = { memberSanction, getMemberSanctionsInfo, getSanctionedUsers };

export default memberSanctionAPI;
