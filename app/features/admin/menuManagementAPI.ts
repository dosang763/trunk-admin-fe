import axios from "axios";
import { TRequest, requestCreator } from "../../classes/API";
import { TAdminRole, TSectionsPage, TStatus } from "./menuManagementSlice";
import { attachAbortController } from "../../classes/AbortSignal";

type TMenuManagementData = {
  id: number;
  title: TSectionsPage;
  subtitle: string;
  status: TStatus;
  createdAt: string;
  updatedAt: string;
};

type TMenuAllowAdminAccessData = {
  id: number;
  title: TSectionsPage;
  subtitle: string;
  status: TStatus;
  createdAt: string;
  updatedAt: string;
};

export type TMenuManagementReturn = {
  data: TMenuManagementData[];
};

type TUpdateMenuManagementReturn = {
  data: boolean;
};

export type TMenuAllowAdminAccessReturn = {
  data: TMenuAllowAdminAccessData[];
};

export type TMenuManagementRequest = {
  adminId: number;
  role: TAdminRole;
  actionMenuActive: TStatus[];
};

const _fetchMenuManagement: TRequest<TMenuManagementReturn, number> = requestCreator<
  TMenuManagementReturn,
  number
>((adminId) => {
  return new Promise((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin-menu/${adminId}`));
  });
});

const _updateMenuManagement: TRequest<TUpdateMenuManagementReturn, TMenuManagementRequest> =
  requestCreator<TUpdateMenuManagementReturn, TMenuManagementRequest>((options) => {
    return new Promise((resolve) => {
      resolve(
        axios.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/action-menu-active-by-admin`, {
          ...options,
        }),
      );
    });
  });

const _fetMenuAllowAdminAccess: TRequest<TMenuAllowAdminAccessReturn, unknown> = requestCreator<
  TMenuAllowAdminAccessReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin-menu/menu`));
  });
});

const fetchMenuManagement = attachAbortController<TMenuManagementReturn, number>(
  _fetchMenuManagement,
);

const updateMenuManagement = attachAbortController<
  TUpdateMenuManagementReturn,
  TMenuManagementRequest
>(_updateMenuManagement);

const fetMenuAllowAdminAccess = attachAbortController<TMenuAllowAdminAccessReturn, unknown>(
  _fetMenuAllowAdminAccess,
);

const menuManagementAPI = { fetchMenuManagement, updateMenuManagement, fetMenuAllowAdminAccess };

export default menuManagementAPI;
