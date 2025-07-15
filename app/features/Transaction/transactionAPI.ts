import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import { IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../configuration/AxiosSetup";
import { ISubscription } from "./types";

export type TSubscriptionListReturn = IResponseData<ISubscription[]>;

const _fetchSubscription: TRequest<TSubscriptionListReturn, unknown> = requestCreator<
  TSubscriptionListReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-plans`));
  });
});

const fetchSubscription = attachAbortController<TSubscriptionListReturn, unknown>(
  _fetchSubscription
);

const transactionAPI = {
  fetchSubscription,
};

export default transactionAPI;
