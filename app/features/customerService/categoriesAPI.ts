import { IResponseData, TRequestPage } from "@/app/shared/types/type";
import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import { ICategoriesData } from "./categories.type";

// export type ICategoriesData = {
//   createdAt?: string;
//   deletedAt?: string;
//   id: number;
//   status: 1 | 0;
//   title: string;
// };

export type TCategoriesReturn = IResponseData<ICategoriesData>;
export type TCategoriesParams = TRequestPage;

export type TAddNewCategories = {
  title: string;
};

export type TDeleteItemListCategories = {
  ids: number[];
};

export type TUpdateStatusCategories = {
  id: number;
  status: 1 | 0;
};

const _getListCategories: TRequest<TCategoriesReturn, TCategoriesParams> = requestCreator<
  TCategoriesReturn,
  TCategoriesParams
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/support/categories`, { params })
    );
  });
});

const _addCategories: TRequest<unknown, TAddNewCategories> = requestCreator<
  unknown,
  TAddNewCategories
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/customer-service-categories`, {
        ...options,
      })
    );
  });
});

const _updateCategories: TRequest<boolean, TUpdateStatusCategories> = requestCreator<
  boolean,
  TUpdateStatusCategories
>(({ id, status }: TUpdateStatusCategories) => {
  const body = { status };
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/customer-service-categories/update-status/${id}`,
        body
      )
    );
  });
});

const _deleteCategories: TRequest<unknown, TDeleteItemListCategories> = requestCreator<
  unknown,
  TDeleteItemListCategories
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/customer-service-categories/delete`, {
        ...options,
      })
    );
  });
});

const getListCategories = attachAbortController<TCategoriesReturn, TCategoriesParams>(
  _getListCategories
);
const addCategories = attachAbortController<unknown, TAddNewCategories>(_addCategories);
const updateCategories = attachAbortController<boolean, TUpdateStatusCategories>(_updateCategories);
const deleteCategories = attachAbortController<unknown, TDeleteItemListCategories>(
  _deleteCategories
);

const categoriesAPI = { getListCategories, addCategories, updateCategories, deleteCategories };

export default categoriesAPI;
