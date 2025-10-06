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

const _paymentRefund: TRequest<TPaymentHistoryListReturn, unknown> = requestCreator<
  TPaymentHistoryListReturn,
  unknown
>((id) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/payments/refund/${id}`));
  });
});

const _cancelSubscriptions: TRequest<TPaymentHistoryListReturn, unknown> = requestCreator<
  TPaymentHistoryListReturn,
  unknown
>((id) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscriptions/cancel/${id}`)
    );
  });
});

const fetchPaymentHistory = attachAbortController<
  TPaymentHistoryListReturn,
  TPaymentHistoryListRequest
>(_fetchPaymentHistory);

const paymentRefund = attachAbortController<TPaymentHistoryListReturn, unknown>(_paymentRefund);
const cancelSubscriptions = attachAbortController<TPaymentHistoryListReturn, unknown>(
  _cancelSubscriptions
);

const transactionAPI = {
  fetchPaymentHistory,
  paymentRefund,
  cancelSubscriptions,
};

export default transactionAPI;
