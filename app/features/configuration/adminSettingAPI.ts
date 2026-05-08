import {
  IContentDate,
  IUpdateAutoReplyParams,
  TAdminSetting,
  TAdminSettingRequest,
} from "@/app/shared/types/adminSetting.type";
import { IResponseData } from "@/app/shared/types/type";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { TAdminSettingGroup } from "./otherStatSlice";

export type TSettingAccessPageReturn = IResponseData<TAdminSetting>;
export type TAdminUIMenuReturn = IResponseData<TAdminSetting[]>;
export type TAdminSettingByGroupReturn = IResponseData<TAdminSetting[]>;
export type TUploadImageAccessPageReturn = IResponseData<string>;
export type TAdminContentDateReturn = IResponseData<IContentDate[]>;

export type TUpdateOtherStatReturn = {
  status: number;
};

const _fetchSettingByGroup: TRequest<TSettingAccessPageReturn, TAdminSettingGroup> = requestCreator<
  TSettingAccessPageReturn,
  TAdminSettingGroup
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/group`, {
        params,
      })
    );
  });
});

const _fetchAdminUIMenu: TRequest<TAdminUIMenuReturn, TAdminSettingGroup> = requestCreator<
  TAdminUIMenuReturn,
  TAdminSettingGroup
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/group`, {
        params,
      })
    );
  });
});

const _fetchAdminSettingByGroup: TRequest<TAdminSettingByGroupReturn, TAdminSettingGroup> =
  requestCreator<TAdminSettingByGroupReturn, TAdminSettingGroup>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/group`, {
          params,
        })
      );
    });
  });

const _updateAdminSetting: TRequest<{}, TAdminSettingRequest> = requestCreator<
  {},
  TAdminSettingRequest
>((params) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting`, params));
  });
});

const _updateImageAccessPage: TRequest<TUploadImageAccessPageReturn, FormData> = requestCreator<
  TUploadImageAccessPageReturn,
  FormData
>((data) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/upload-image`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
    );
  });
});

const _fetchAdminSettingContentDate: TRequest<TAdminContentDateReturn, unknown> = requestCreator<
  TAdminContentDateReturn,
  unknown
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/content-date`, {
        params,
      })
    );
  });
});

const _deleteImageAccessPage: TRequest<{}, {}> = requestCreator<{}, {}>(() => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/image-access-page`)
    );
  });
});

const _updateAutoReply: TRequest<boolean, Partial<IUpdateAutoReplyParams>> = requestCreator<
  boolean,
  Partial<IUpdateAutoReplyParams>
>((data) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/auto-reply`, data));
  });
});

const fetchSettingByGroup = attachAbortController<TSettingAccessPageReturn, TAdminSettingGroup>(
  _fetchSettingByGroup
);
const fetchAdminUIMenu = attachAbortController<TAdminUIMenuReturn, TAdminSettingGroup>(
  _fetchAdminUIMenu
);
const fetchAdminSettingByGroup = attachAbortController<
  TAdminSettingByGroupReturn,
  TAdminSettingGroup
>(_fetchAdminSettingByGroup);
const updateAdminSetting = attachAbortController<{}, TAdminSettingRequest>(_updateAdminSetting);
const updateImageAccessPage = attachAbortController<TUploadImageAccessPageReturn, FormData>(
  _updateImageAccessPage
);
const deleteImageAccessPage = attachAbortController<{}, {}>(_deleteImageAccessPage);
const updateAutoReply = attachAbortController<boolean, Partial<IUpdateAutoReplyParams>>(
  _updateAutoReply
);
const fetchAdminSettingContentDate = attachAbortController<TAdminContentDateReturn, unknown>(
  _fetchAdminSettingContentDate
);

const adminSettingAPI = {
  fetchSettingByGroup,
  fetchAdminUIMenu,
  updateAdminSetting,
  updateImageAccessPage,
  deleteImageAccessPage,
  fetchAdminSettingByGroup,
  updateAutoReply,
  fetchAdminSettingContentDate,
};

export default adminSettingAPI;
