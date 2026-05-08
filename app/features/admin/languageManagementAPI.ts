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
  TItemLanguageSupportData,
  TItemLanguagesDefaultsData,
} from "@/app/shared/types/adminLanguage.type";

export type TLanguageListReturn = IResponseData<TLanguageManagementData[]>;
export type TListLanguageSupportReturn = IResponseData<TItemLanguageSupportData[]>;
export type TListLanguagesDefaultsReturn = IResponseData<TItemLanguagesDefaultsData[]>;

const _fetchLanguageManagement: TRequest<TLanguageListReturn, unknown> = requestCreator<
  TLanguageListReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language`));
  });
});

const _fetchListLanguageSupport: TRequest<TListLanguageSupportReturn, unknown> = requestCreator<
  TListLanguageSupportReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/languages`));
  });
});

const _fetchListLanguagesDefaults: TRequest<TListLanguagesDefaultsReturn, unknown> = requestCreator<
  TListLanguagesDefaultsReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/languages/defaults`));
  });
});

const _createLanguageManagement: TRequest<
  IAddLanguageManagementReturn,
  IAddLanguageManagementRequest
> = requestCreator<IAddLanguageManagementReturn, IAddLanguageManagementRequest>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/languages/multiple`, {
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
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/languages`, {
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
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/languages`, {
        data: params,
      })
    );
  });
});

const fetchLanguageManagement = attachAbortController<TLanguageListReturn, unknown>(
  _fetchLanguageManagement
);

const fetchListLanguageSupport = attachAbortController<TListLanguageSupportReturn, unknown>(
  _fetchListLanguageSupport
);
const fetchListLanguagesDefaults = attachAbortController<TListLanguagesDefaultsReturn, unknown>(
  _fetchListLanguagesDefaults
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
  fetchListLanguagesDefaults,
  createLanguageManagement,
  updateLanguageManagement,
  deleteLanguageManagement,
  deleteMultiLanguageManagement,
};

export default languageManagementAPI;
