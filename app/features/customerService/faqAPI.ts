import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";

export type TFaq = {
  id: number;
  customerServiceCategory: {
    id: number;
    title: string;
    createdAt: string;
    deletedAt: string | null;
    status: number;
  };
  customerServiceCategoryId: number;
  title: string;
  name: string;
  createdAt: string;
  views: string;
  status: string;
  content: string;
  type: "faq";
  updatedAt: string;
  deletedAt: string;
};

export type TFaqReturn = {
  data: TFaq[];
};

export type TFaqDetailReturn = {
  data: TFaq;
};

export type TFaqRequestOption = {
  type: "faq";
  page?: number;
  take?: number;
  search?: string;
  fromTime?: string;
  toTime?: string;
  categoryId?: string;
};

export type TNewPostReturn = {
  data: {
    message?: string;
  };
};

export type TDeleteOption = { ids: number[] };

export type TFaqDetailRequest = { id: number };

export type TFaqOptionDetail = {
  id: number;
  name: string;
  title: string;
  customerServiceCategoryId: number;
  status: string;
  content: string;
  type: "faq";
};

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
  search?: string;
  page?: number;
  take?: number;
}

const _createNewPost: TRequest<TNewPostReturn, TFaqOptionDetail> = requestCreator<
  TNewPostReturn,
  TFaqOptionDetail
>(({ title, customerServiceCategoryId, status, content, type }: TFaqOptionDetail) => {
  return new Promise((resolve) => {
    const options = {
      title,
      customerServiceCategoryId,
      status,
      content,
      type,
    };
    resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/resource`, options));
  });
});

const _getPostList: TRequest<TFaqReturn, TFaqRequestOption> = requestCreator<
  TFaqReturn,
  TFaqRequestOption
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/resource`, {
        params: {
          ...options,
        },
      }),
    );
  });
});

const _deletePost: TRequest<unknown, TDeleteOption> = requestCreator<unknown, TDeleteOption>(
  (options: TDeleteOption) => {
    return new Promise((resolve) => {
      resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/resource/delete`, { ...options }));
    });
  },
);

const _fetchFaqDetail: TRequest<TFaqDetailReturn, TFaqDetailRequest> = requestCreator<
  TFaqDetailReturn,
  TFaqDetailRequest
>(({ id }: TFaqDetailRequest) => {
  return new Promise((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/resource/${id}`));
  });
});

const _updateFaqDetail: TRequest<boolean, TFaqOptionDetail> = requestCreator<
  boolean,
  TFaqOptionDetail
>(({ id, title, customerServiceCategoryId, status, content, type }: TFaqOptionDetail) => {
  const body = {
    id,
    title,
    customerServiceCategoryId,
    status,
    content,
    type,
  };
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/resource/${id}`, body));
  });
});

const createNewPost = attachAbortController<TNewPostReturn, TFaqOptionDetail>(_createNewPost);
const getPostList = attachAbortController<TFaqReturn, TFaqRequestOption>(_getPostList);
const deletePost = attachAbortController<unknown, TDeleteOption>(_deletePost);
const fetchFaqDetail = attachAbortController<TFaqDetailReturn, TFaqDetailRequest>(_fetchFaqDetail);
const updateFaqDetail = attachAbortController<boolean, TFaqOptionDetail>(_updateFaqDetail);

const faqAPI = {
  createNewPost,
  getPostList,
  deletePost,
  fetchFaqDetail,
  updateFaqDetail,
};

export default faqAPI;
