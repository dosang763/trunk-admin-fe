import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import { IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../configuration/AxiosSetup";
import {
  IAddLanguageManagementRequest,
  IAddLanguageManagementReturn,
  IDeleteLanguageManagementReturn,
  ILanguageManagementRequest,
  IUpdateLanguageManagementReturn,
  TLanguageManagementData,
} from "@/app/shared/types/adminLanguage.type";

export type TLanguageListReturn = IResponseData<TLanguageManagementData[]>;

const _fetchLanguageManagement: TRequest<TLanguageListReturn, unknown> = requestCreator<
  TLanguageListReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/language`));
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

const fetchLanguageManagement = attachAbortController<TLanguageListReturn, unknown>(
  _fetchLanguageManagement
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

const languageManagementAPI = {
  fetchLanguageManagement,
  createLanguageManagement,
  updateLanguageManagement,
  deleteLanguageManagement,
};

export default languageManagementAPI;
