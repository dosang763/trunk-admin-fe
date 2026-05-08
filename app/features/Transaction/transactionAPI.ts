import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import axiosInstance from "../configuration/AxiosSetup";
import { TPaymentHistoryListRequest, TPaymentHistoryListReturn } from "./types";

export type TReasonOptions = {
  id: number;
  reason: string;
};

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

const _paymentRefund: TRequest<TPaymentHistoryListReturn, TReasonOptions> = requestCreator<
  TPaymentHistoryListReturn,
  TReasonOptions
>(({ id, reason }) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/payments/refund/${id}`, {
        reason,
      })
    );
  });
});

const _cancelSubscriptions: TRequest<TPaymentHistoryListReturn, TReasonOptions> = requestCreator<
  TPaymentHistoryListReturn,
  TReasonOptions
>(({ id, reason }) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscriptions/cancel/${id}`, {
        reason,
      })
    );
  });
});

const fetchPaymentHistory = attachAbortController<
  TPaymentHistoryListReturn,
  TPaymentHistoryListRequest
>(_fetchPaymentHistory);

const paymentRefund = attachAbortController<TPaymentHistoryListReturn, TReasonOptions>(
  _paymentRefund
);
const cancelSubscriptions = attachAbortController<TPaymentHistoryListReturn, TReasonOptions>(
  _cancelSubscriptions
);

const transactionAPI = {
  fetchPaymentHistory,
  paymentRefund,
  cancelSubscriptions,
};

export default transactionAPI;
