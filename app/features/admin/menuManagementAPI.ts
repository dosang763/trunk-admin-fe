import axios from "axios";
import { TRequest, requestCreator } from "../../classes/API";
import { TSectionsPage, TStatus } from "./menuManagementSlice";
import { attachAbortController } from "../../classes/AbortSignal";
import { IMeta, IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../configuration/AxiosSetup";
import { ROLE_ADMIN, STATUS } from "@/app/utils/enum";

type TMenuManagementData = {
  id: number;
  title: TSectionsPage;
  subtitle: string;
  status: TStatus;
  createdAt: string;
  updatedAt: string;
};

export type TMenuAdminData = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  label: string;
  icon: string;
  route: string;
  order: number;
  status: string;
  parentId: number;
  children: Omit<TMenuAdminData, "children">[];
};

export type TMenuAllowAdminAccessData = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  label: string;
  icon: string;
  route: string;
  order: number;
  status: STATUS;
  parentId: number;
  children?: IChild[];
};
export type TLanguageSupportData = {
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
  status: "active" | "inactive" | string;
  order: number;
};

export interface IChild {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  menu: TMenuAllowAdminAccessData;
  status: STATUS;
}

export interface IMenu {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  label: string;
  icon: string;
  route: string;
  order: number;
  status: string;
  parentId: number;
}

export type TStatusMenuData = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  menu: Omit<TMenuAllowAdminAccessData, "children">;
  status: STATUS;
};
export type TUpdateStatusMenuReturn = IMeta;

export type TStatusMenu = { menuId: number; status: STATUS };

export type TMenuManagementReturn = {
  data: TMenuManagementData[];
};

type TUpdateMenuManagementReturn = {
  data: boolean;
};

export type TMenuAllowAdminAccessReturn = IResponseData<TMenuAllowAdminAccessData[]>;
export type TLanguageSupportReturn = IResponseData<TLanguageSupportData[]>;
export type TMenuAdminReturn = IResponseData<TMenuAdminData[]>;
export type TStatusMenuReturn = IResponseData<TStatusMenuData[]>;
export type TStatusMenuRequest = {
  adminId: number;
  menus: TStatusMenu[];
};
export type TUpdateRoleAdminRequest = {
  adminId: number;
  email: string;
  password: string;
  role: string;
  status: STATUS;
};

export type TAdminInfo = {
  id: number;
  email: string;
  username: string;
  password: string;
  role: ROLE_ADMIN;
  status: STATUS;
};
export type TAdminInfoReturn = IResponseData<TAdminInfo>;

export type TMenuManagementRequest = {
  adminId: number;
  role: ROLE_ADMIN;
  actionMenuActive: TStatus[];
};

const _fetchMenuManagement: TRequest<TMenuAdminReturn, unknown> = requestCreator<
  TMenuAdminReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/menu`));
  });
});

const _fetchStatusMenuById: TRequest<TStatusMenuReturn, number> = requestCreator<
  TStatusMenuReturn,
  number
>((adminId: number) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/admin/menu/${adminId}`));
  });
});

const _updateStatusMenu: TRequest<TUpdateStatusMenuReturn, TStatusMenuRequest> = requestCreator<
  TUpdateStatusMenuReturn,
  TStatusMenuRequest
>((options) => {
  const { adminId, menus } = options;
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/admin/menu/${adminId}`, {
        menus,
      })
    );
  });
});

const _fetchAdminInfoById: TRequest<TAdminInfoReturn, number> = requestCreator<
  TAdminInfoReturn,
  number
>((adminId: number) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/admin/${adminId}`));
  });
});

const _updateRoleAdmin: TRequest<
  TUpdateStatusMenuReturn,
  Partial<TUpdateRoleAdminRequest>
> = requestCreator<TUpdateStatusMenuReturn, Partial<TUpdateRoleAdminRequest>>((options) => {
  const { adminId, ...params } = options;
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/admin/${adminId}`, params));
  });
});

const _updateMenuManagement: TRequest<TUpdateMenuManagementReturn, TMenuManagementRequest> =
  requestCreator<TUpdateMenuManagementReturn, TMenuManagementRequest>((options) => {
    return new Promise((resolve) => {
      resolve(
        axios.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/action-menu-active-by-admin`, {
          ...options,
        })
      );
    });
  });

const _fetMenuAllowAdminAccess: TRequest<TMenuAllowAdminAccessReturn, unknown> = requestCreator<
  TMenuAllowAdminAccessReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/menu/my-menu`));
  });
});

const _fetLanguagesSupport: TRequest<TLanguageSupportReturn, unknown> = requestCreator<
  TLanguageSupportReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/languages`));
  });
});

const fetchMenuManagement = attachAbortController<TMenuAdminReturn, unknown>(_fetchMenuManagement);

const fetchStatusMenuById = attachAbortController<TStatusMenuReturn, number>(_fetchStatusMenuById);
const fetchAdminInfoById = attachAbortController<TAdminInfoReturn, number>(_fetchAdminInfoById);
const updateStatusMenu = attachAbortController<TUpdateStatusMenuReturn, TStatusMenuRequest>(
  _updateStatusMenu
);
const updateRoleAdmin = attachAbortController<IMeta, Partial<TUpdateRoleAdminRequest>>(
  _updateRoleAdmin
);

const updateMenuManagement = attachAbortController<
  TUpdateMenuManagementReturn,
  TMenuManagementRequest
>(_updateMenuManagement);

const fetMenuAllowAdminAccess = attachAbortController<TMenuAllowAdminAccessReturn, string>(
  _fetMenuAllowAdminAccess
);
const fetLanguagesSupport = attachAbortController<TLanguageSupportReturn, unknown>(
  _fetLanguagesSupport
);

const menuManagementAPI = {
  fetchMenuManagement,
  fetchStatusMenuById,
  updateStatusMenu,
  fetchAdminInfoById,
  updateRoleAdmin,

  updateMenuManagement,
  fetMenuAllowAdminAccess,
  fetLanguagesSupport,
};

export default menuManagementAPI;
