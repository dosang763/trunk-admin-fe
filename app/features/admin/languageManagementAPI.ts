import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import { IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../configuration/AxiosSetup";
import {
  IAddLanguageManagementRequest,
  IAddLanguageManagementReturn,
  IDeleteLanguageManagementReturn,
  IDeleteMultiLanguageRequest,
  ILanguageManagementRequest,
  IUpdateLanguageManagementReturn,
  TLanguageManagementData,
  TItemLanguageSuportData,
} from "@/app/shared/types/adminLanguage.type";

export type TLanguageListReturn = IResponseData<TLanguageManagementData[]>;
export type TListLanguageSuportReturn = IResponseData<TItemLanguageSuportData[]>;

const _fetchLanguageManagement: TRequest<TLanguageListReturn, unknown> = requestCreator<
  TLanguageListReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language`));
  });
});

const _fetchListLanguageSupport: TRequest<TListLanguageSuportReturn, unknown> = requestCreator<
  TListLanguageSuportReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language/list`));
  });
});

const _createLanguageManagement: TRequest<
  IAddLanguageManagementReturn,
  IAddLanguageManagementRequest
> = requestCreator<IAddLanguageManagementReturn, IAddLanguageManagementRequest>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language`, {
        ...options,
      })
    );
  });
});

const _updateLanguageManagement: TRequest<
  IUpdateLanguageManagementReturn,
  ILanguageManagementRequest
> = requestCreator<IUpdateLanguageManagementReturn, ILanguageManagementRequest>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language`, {
        ...options,
      })
    );
  });
});

const _deleteLanguageManagement: TRequest<IDeleteLanguageManagementReturn, number> = requestCreator<
  IDeleteLanguageManagementReturn,
  number
>((id) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language/${id}`)
    );
  });
});

const _deleteMultiLanguageManagement: TRequest<
  IDeleteLanguageManagementReturn,
  IDeleteMultiLanguageRequest
> = requestCreator<IDeleteLanguageManagementReturn, IDeleteMultiLanguageRequest>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/multiple-language`, {
        data: params,
      })
    );
  });
});

const fetchLanguageManagement = attachAbortController<TLanguageListReturn, unknown>(
  _fetchLanguageManagement
);

const fetchListLanguageSupport = attachAbortController<TListLanguageSuportReturn, unknown>(
  _fetchListLanguageSupport
);

const createLanguageManagement = attachAbortController<
  IAddLanguageManagementReturn,
  IAddLanguageManagementRequest
>(_createLanguageManagement);

const updateLanguageManagement = attachAbortController<
  IUpdateLanguageManagementReturn,
  ILanguageManagementRequest
>(_updateLanguageManagement);

const deleteLanguageManagement = attachAbortController<IDeleteLanguageManagementReturn, number>(
  _deleteLanguageManagement
);

const deleteMultiLanguageManagement = attachAbortController<
  IDeleteLanguageManagementReturn,
  IDeleteMultiLanguageRequest
>(_deleteMultiLanguageManagement);

const languageManagementAPI = {
  fetchLanguageManagement,
  fetchListLanguageSupport,
  createLanguageManagement,
  updateLanguageManagement,
  deleteLanguageManagement,
  deleteMultiLanguageManagement,
};

export default languageManagementAPI;
