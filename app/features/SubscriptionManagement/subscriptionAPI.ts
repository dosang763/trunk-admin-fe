import { TRequest, requestCreator } from "../../classes/API";
import { attachAbortController } from "../../classes/AbortSignal";
import { IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../configuration/AxiosSetup";
import { IAddSubscriptionRequest, ISubscription, IUpdateSubscriptionRequest, IReorderSubscriptionRequest } from "./types";

export type TSubscriptionListReturn = IResponseData<ISubscription[]>;

const _fetchSubscription: TRequest<TSubscriptionListReturn, unknown> = requestCreator<
  TSubscriptionListReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-plans`));
  });
});

const _createSubscription: TRequest<boolean, IAddSubscriptionRequest> = requestCreator<
  boolean,
  IAddSubscriptionRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-plans`, {
        ...options,
      })
    );
  });
});

const _updateSubscription: TRequest<boolean, IUpdateSubscriptionRequest> = requestCreator<
  boolean,
  IUpdateSubscriptionRequest
>(({ id, ...options }) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-plans/${id}`, {
        ...options,
      })
    );
  });
});

const _deleteSubscription: TRequest<boolean, number> = requestCreator<boolean, number>((id) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.delete(`${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-plans/${id}`)
    );
  });
});

// Add reorder endpoint for subscription plans
const _reorderSubscription: TRequest<boolean, IReorderSubscriptionRequest> = requestCreator<
  boolean,
  IReorderSubscriptionRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/subscription-plans/reorder`,
        {
          ...options,
        }
      )
    );
  });
});

const fetchSubscription = attachAbortController<TSubscriptionListReturn, unknown>(
  _fetchSubscription
);

const createSubscription = attachAbortController<boolean, IAddSubscriptionRequest>(
  _createSubscription
);

const updateSubscription = attachAbortController<boolean, IUpdateSubscriptionRequest>(
  _updateSubscription
);

const deleteSubscription = attachAbortController<boolean, number>(_deleteSubscription);
const reorderSubscription = attachAbortController<boolean, IReorderSubscriptionRequest>(_reorderSubscription);

const subscriptionAPI = {
  fetchSubscription,
  createSubscription,
  updateSubscription,
  deleteSubscription,
  reorderSubscription,
};

export default subscriptionAPI;
