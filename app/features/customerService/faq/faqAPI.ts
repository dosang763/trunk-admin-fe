import axios from "axios";
import { attachAbortController } from "../../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../../classes/API";
import axiosInstance from "../../configuration/AxiosSetup";
import { STATUS } from "@/app/utils/enum";
import { IResponseData } from "@/app/shared/types/type";
import { IFaqData, IFaqDetail } from "./faq.type";

export type TFaqReturn = IResponseData<IFaqData>;
export type TFaqDetailReturn = IResponseData<IFaqDetail>;
export type TFaqRequestOption = {
  page: number;
  limit: number;
  search: string;
  startDate: string;
  endDate: string;
  status?: STATUS;
  categoryId: number | undefined;
};
export type TNewPostReturn = {
  data: {
    message?: string;
  };
};
export type TDeleteOption = { ids: number[] };
export type TFaqDetailRequest = { id: number };
export type TFaqOptionDetailParams = {
  name: string;
  title: string;
  categoryId: number;
  status: string;
  content: string;
};
export type TFaqUpdateDetailParams = TFaqOptionDetailParams & { id: number };
export type TFaqBody = {
  id: number;
  title: string;
  customerServiceCategoryId: number;
  status: string;
  content: string;
};
export interface IFiltersFAQ {
  total: number;
  totalPage: number;
  fromTime: string;
  toTime: string;
  categoryId: number;
  search: string;
  status: STATUS | undefined;
  page: number;
  limit: number;
}

const _createNewPost: TRequest<TNewPostReturn, TFaqOptionDetailParams> = requestCreator<
  TNewPostReturn,
  TFaqOptionDetailParams
>((params: TFaqOptionDetailParams) => {
  return new Promise((resolve) => {
    resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/faq`, params));
  });
});

const _getPostList: TRequest<TFaqReturn, Partial<TFaqRequestOption>> = requestCreator<
  TFaqReturn,
  Partial<TFaqRequestOption>
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/faq`, {
        params: {
          ...options,
        },
      })
    );
  });
});

const _deletePost: TRequest<unknown, TDeleteOption> = requestCreator<unknown, TDeleteOption>(
  (ids: TDeleteOption) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/faq`, {
          data: ids,
        })
      );
    });
  }
);

const _fetchFaqDetail: TRequest<TFaqDetailReturn, TFaqDetailRequest> = requestCreator<
  TFaqDetailReturn,
  TFaqDetailRequest
>(({ id }: TFaqDetailRequest) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/faq/${id}`));
  });
});

const _updateFaqDetail: TRequest<boolean, TFaqUpdateDetailParams> = requestCreator<
  boolean,
  TFaqUpdateDetailParams
>(({ id, ...body }: TFaqUpdateDetailParams) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/faq/${id}`, body));
  });
});

const createNewPost = attachAbortController<TNewPostReturn, TFaqOptionDetailParams>(_createNewPost);
const getPostList = attachAbortController<TFaqReturn, Partial<TFaqRequestOption>>(_getPostList);
const deletePost = attachAbortController<unknown, TDeleteOption>(_deletePost);
const fetchFaqDetail = attachAbortController<TFaqDetailReturn, TFaqDetailRequest>(_fetchFaqDetail);
const updateFaqDetail = attachAbortController<boolean, TFaqUpdateDetailParams>(_updateFaqDetail);

const faqAPI = {
  createNewPost,
  getPostList,
  deletePost,
  fetchFaqDetail,
  updateFaqDetail,
};

export default faqAPI;
