import { STATUS } from "@/app/utils/enum";

export interface ISubscription {
  id: number;
  name: string;
  description: string;
  price: string;
  duration: number;
  currency: string;
  status: STATUS;
  isPopular: boolean;
  discountPrice: number;
  action?: "init" | "add" | "edit" | "delete" | "registered";
  // subheader: string;

  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  subheader: string;
  discountRate?: string;
  subscriptions?: Subscription[];
  language?: string;
  languageId?: number;
  order?: number;
  sanboxPlanId?: number;
  livePlanId?: number;
}

export type ISubscriptionManagementState = {
  id: number;
  name: string;
  description: string;
  price: string;
  duration: number;
  currency: string;
  status: STATUS;
  isPopular: boolean;
  action?: "init" | "add" | "edit" | "delete" | "registered";

  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  subheader: string;
  discountRate?: string;
  subscriptions?: Subscription[];
  language?: string;
  languageId?: number;
  originalPrice?: number | string;
  pricePerDuration?: number | string;
  order?: number;
  isManual?: boolean;
  livePlanId?: number;
  sanboxPlanId?: number;
  planId?: string;
};

export interface Subscription {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  currency: string;
  status: string;
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  isTrial: boolean;
  trialDays: number;
}

export type ISubscriptionAddNewData = ISubscriptionManagementState;

export type IAddSubscriptionRequest = {
  name: string;
  description: string;
  subheader?: string;
  price: number;
  duration: number;
  currency: string;
  status: STATUS;
  isPopular: boolean;
  discountPrice?: number;
  discountRate?: number;
  language?: string;
  languageId?: number;
  originalPrice?: number;
  pricePerDuration?: number;
  order?: number;
  isManual?: boolean;
  livePlanId?: number;
  sanboxPlanId?: number;
  planId?: string;
};

export type IUpdateSubscriptionRequest = Partial<IAddSubscriptionRequest> & {
  id: number;
};

// Reorder request payload for PUT /admin/subscription-plans/reorder
export type IReorderSubscriptionRequest = {
  planIds: number[];
};
