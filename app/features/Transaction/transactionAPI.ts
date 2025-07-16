import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import { TPaymentHistoryListRequest, TPaymentHistoryListReturn } from "./types";

const _fetchPaymentHistory: TRequest<TPaymentHistoryListReturn, TPaymentHistoryListRequest> =
  requestCreator<TPaymentHistoryListReturn, TPaymentHistoryListRequest>((params) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/payments/history`, {
          params,
        })
      );
    });
  });

const fetchPaymentHistory = attachAbortController<
  TPaymentHistoryListReturn,
  TPaymentHistoryListRequest
>(_fetchPaymentHistory);

const transactionAPI = {
  fetchPaymentHistory,
};

export default transactionAPI;
