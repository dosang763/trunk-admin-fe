import { TAdmin, TAdminListReturn } from "@/app/shared/types/adminManagement.type";
import { IResponseData } from "@/app/shared/types/type";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";

export const REQUEST_STATUS = {
  CREATE_SUCCESS: 201,
  BAD_REQUEST: 400,
  REQUEST_SUCCESS: 200,
};

export type TCategoryAdminReq = "payment" | "deduct";
export type TTypeOfPaymentAdminReq = "sgt" | "srt" | "stamina" | "hp";

export type TRegisterReturn = IResponseData<TAdmin>;

export type TResponseApiSettingReturn = {
  data: TResponseApiSetting[];
};

export type TAdminRequestReturn = {
  data: {
    adminId: number;
    requestType: string;
    type: string;
    memo: string;
    userId: number;
    value: number;
    id: number;
    createdAt: string;
  };
};

export type TResponseApiSetting = {
  id: number;
  link: string;
  message: string;
  type: string;
  [key: string]: string | number;
};

export type TResponseApiSettingParams = {
  data: TResponseApiSettingBody[];
};

export type TResponseApiSettingBody = {
  link: string;
  message: string;
  type: string;
};

export type TRegisterOption = {
  username: string;
  email: string;
  role: string;
  delay?: number;
};
export type TDeleteOption = { id: string; delay?: number };
export type TAdminListOption = { keyword?: string; page?: number; limit?: number };
export type TAdminRequestOptions = {
  user_id?: number;
  category: TCategoryAdminReq;
  payment: TTypeOfPaymentAdminReq;
  number: number;
  memo?: string;
};

const _register: TRequest<TRegisterReturn, TRegisterOption> = requestCreator<
  TRegisterReturn,
  TRegisterOption
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/create-admin`, options)
    );
  });
});

const _deleteAdmin: TRequest<unknown, TDeleteOption> = requestCreator<unknown, TDeleteOption>(
  (options: TDeleteOption) => {
    return new Promise((resolve) => {
      resolve(axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/admin/${options.id}`));
    });
  }
);

const _getAdminList: TRequest<TAdminListReturn, TAdminListOption> = requestCreator<
  TAdminListReturn,
  TAdminListOption
>((options) => {
  return new Promise((resolve) => {
    const { keyword, page, limit } = options;
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/admin`, {
        params: {
          search: keyword,
          page,
          limit: limit,
        },
      })
    );
  });
});

const _getResponseApiSetting: TRequest<TResponseApiSettingReturn> = requestCreator<
  TResponseApiSettingReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-response-api-setting`));
  });
});

const _updateResponseApiSetting: TRequest<TResponseApiSettingReturn, TResponseApiSettingParams> =
  requestCreator<TResponseApiSettingReturn, TResponseApiSettingParams>(
    (options: TResponseApiSettingParams) => {
      return new Promise((resolve) => {
        resolve(
          axiosInstance.put(
            `${process.env.NEXT_PUBLIC_API_URL}/admin/set-response-api-setting`,
            options
          )
        );
      });
    }
  );

const _adminRequest: TRequest<TAdminRequestReturn, TAdminRequestOptions> = requestCreator<
  TAdminRequestReturn,
  TAdminRequestOptions
>((options: TAdminRequestOptions) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/add-request`, options));
  });
});

const register = attachAbortController<TRegisterReturn, TRegisterOption>(_register);
const deleteAdmin = attachAbortController<unknown, TDeleteOption>(_deleteAdmin);
const getAdminList = attachAbortController<TAdminListReturn, TAdminListOption>(_getAdminList);
const getResponseApiSetting =
  attachAbortController<TResponseApiSettingReturn>(_getResponseApiSetting);
const updateResponseApiSetting = attachAbortController<
  TResponseApiSettingReturn,
  TResponseApiSettingParams
>(_updateResponseApiSetting);
const adminRequest = attachAbortController<TAdminRequestReturn, TAdminRequestOptions>(
  _adminRequest
);

const adminAPI = {
  register,
  deleteAdmin,
  getAdminList,
  getResponseApiSetting,
  updateResponseApiSetting,
  adminRequest,
};

export default adminAPI;
