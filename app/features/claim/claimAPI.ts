import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";
import { TClaimData } from "./claimSlice";

export const REQUEST_STATUS = {
  CREATE_SUCCESS: 201,
  BAD_REQUEST: 400,
  REQUEST_SUCCESS: 200,
};

export type TRegisterReturn = {
  data: {
    message?: string;
  };
  status: number;
};

export type TClaimDataReturn = {
  data: {
    pendingGT?: string;
    earningsGT?: string;
    earnedGT?: string;
    data: TClaimData[];
    totalRow: number;
    totalPage: number;
    page: number;
    size: number;
  };
  status: number;
};

export type TRequestOption = { page?: number; limit?: number; email?: string; status?: string };
export type TRequestOptionWebtoonAuthor = { page: number; limit: number; webtoonAuthorId: number };
export type TConfigClaimOption = { firstRate: number; secondRate: number; thirdRate: number };
export type TActionOption = { id: number | string };
export type TSuggestOption = { keyword: string; status: string };

const _getClaimRequestList: TRequest<TClaimDataReturn, TRequestOption> = requestCreator<
  TClaimDataReturn,
  TRequestOption
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/withdraw`, {
        params: {
          ...options,
        },
      })
    );
  });
});

const _getClaimRequestWebtoonAuthorList: TRequest<TClaimDataReturn, TRequestOptionWebtoonAuthor> =
  requestCreator<TClaimDataReturn, TRequestOptionWebtoonAuthor>((options) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(
          `${process.env.NEXT_PUBLIC_API_URL}/withdraw/webtoon-author/${options.webtoonAuthorId}`,
          {
            params: {
              ...options,
            },
          }
        )
      );
    });
  });

const _updateConfigClaim: TRequest<unknown, TConfigClaimOption> = requestCreator<
  unknown,
  TConfigClaimOption
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/config`, {
        data: options,
      })
    );
  });
});

const _approveRequest: TRequest<TRegisterReturn, TActionOption> = requestCreator<
  TRegisterReturn,
  TActionOption
>((options) => {
  return new Promise((resolve) => {
    const { id } = options;
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/approve/${id}`));
  });
});

const _rejectRequest: TRequest<TRegisterReturn, TActionOption> = requestCreator<
  TRegisterReturn,
  TActionOption
>((options) => {
  return new Promise((resolve) => {
    const { id } = options;
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/reject/${id}`));
  });
});

const _suggestListRequest: TRequest<{ data: string[] }, TSuggestOption> = requestCreator<
  { data: string[] },
  TSuggestOption
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/suggest`, { params: options })
    );
  });
});

const _countClaimRequest: TRequest<
  { data: { countWithdrawPending: number; countWithdrawByAuthorPending: number } },
  unknown
> = requestCreator<
  { data: { countWithdrawPending: number; countWithdrawByAuthorPending: number } },
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/withdraw/count`));
  });
});

const configClaim = attachAbortController<unknown, TConfigClaimOption>(_updateConfigClaim);
const approveRequest = attachAbortController<TRegisterReturn, TActionOption>(_approveRequest);
const rejectRequest = attachAbortController<TRegisterReturn, TActionOption>(_rejectRequest);
const getClaimRequestList = attachAbortController<TClaimDataReturn, TRequestOption>(
  _getClaimRequestList
);
const getClaimRequestWebtoonAuthorList = attachAbortController<
  TClaimDataReturn,
  TRequestOptionWebtoonAuthor
>(_getClaimRequestWebtoonAuthorList);

const getSuggestListRequest = attachAbortController<{ data: string[] }, TSuggestOption>(
  _suggestListRequest
);

const countClaimRequest = attachAbortController<
  { data: { countWithdrawPending: number; countWithdrawByAuthorPending: number } },
  unknown
>(_countClaimRequest);

const claimAPI = {
  configClaim,
  approveRequest,
  rejectRequest,
  getClaimRequestList,
  getClaimRequestWebtoonAuthorList,
  getSuggestListRequest,
  countClaimRequest,
};

export default claimAPI;
