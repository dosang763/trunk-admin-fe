import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";

export type TVipMembershipOptions = {
  userId: number;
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

export type TConfirmVipMembershipParams = {
  userId: number;
  reason: string;
  adminNote: string;
  startDate: string;
  endDate: string;
};
const _confirmVipMembership: TRequest<boolean, TConfirmVipMembershipParams> = requestCreator<
  boolean,
  TConfirmVipMembershipParams
>((options: TConfirmVipMembershipParams) => {
  const { userId } = options;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/user-management/update-vip-member/${userId}`,
        {
          ...options,
        }
      )
    );
  });
});

const _deleteVipMembership: TRequest<boolean, number> = requestCreator<boolean, number>(
  (userId: number) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/user-management/delete-vip-member/${userId}`
        )
      );
    });
  }
);

const confirmVipMembership = attachAbortController<boolean, TVipMembershipOptions>(
  _confirmVipMembership
);
const deleteVipMembership = attachAbortController<boolean, number>(_deleteVipMembership);
const vipMembershipAPI = { confirmVipMembership, deleteVipMembership };

export default vipMembershipAPI;
