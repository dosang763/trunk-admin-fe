import axios from "axios";
import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";

export type TDataRefOverallReturn = {
  views: string;
  DAU: string;
  login: string;
  walletCreation: string;
  signUpCount: string;
  mission1: string;
  mission2: string;
  mission3: string;
  ref: string;
  ownerEmail: string;
  ownerId: string;
  Date: string;
  [key: string]: string;
};

export type TRefOverall = {
  views: string;
  DAU: string;
  login: string;
  walletCreation: string;
  signUpCount: string;
  mission1: string;
  mission2: string;
  mission3: string;
  ref: string;
  ownerEmail: string;
  ownerId: string;
  [key: string]: string;
};

export type TRefOverallRequest = {
  startDate: string;
  endDate: string;
  ref: string;
};

export type TRefOverallDetailRequest = {
  startDate: string;
  endDate: string;
  ref: string;
  type: "Monthly" | "Daily" | "Hourly";
};

type TRefOverallReturn = {
  data: TDataRefOverallReturn[];
};

const _fetchRefOverall: TRequest<TRefOverallReturn, TRefOverallRequest> = requestCreator<
  TRefOverallReturn,
  TRefOverallRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-stats-ref-common`, {
        params: {
          ...options,
        },
      }),
    );
  });
});

const _fetchRefOverallDetail: TRequest<TRefOverallReturn, TRefOverallDetailRequest> =
  requestCreator<TRefOverallReturn, TRefOverallDetailRequest>((options) => {
    return new Promise((resolve) => {
      resolve(
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/get-stats-ref-by-ref`, {
          params: {
            ...options,
          },
        }),
      );
    });
  });

const fetRefOverall = attachAbortController<TRefOverallReturn, TRefOverallRequest>(
  _fetchRefOverall,
);

const fetchRefOverallDetail = attachAbortController<TRefOverallReturn, TRefOverallDetailRequest>(
  _fetchRefOverallDetail,
);

const refOverallAPI = {
  fetRefOverall,
  fetchRefOverallDetail,
};

export default refOverallAPI;
