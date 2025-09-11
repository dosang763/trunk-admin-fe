import { STATUS } from "@/app/utils/enum";

export interface ISubscription {
  id: number;
  name: string;
  description: string;
  price: string;
  durationDays: number | undefined;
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
}

export type ISubscriptionManagementState = {
  id: number;
  name: string;
  description: string;
  price: string;
  durationDays: number | undefined;
  currency: string;
  status: STATUS;
  isPopular: boolean;
  discountPrice: number;
  action?: "init" | "add" | "edit" | "delete" | "registered";

  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  subheader: string;
  discountRate?: string;
  subscriptions?: Subscription[];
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
  price: number;
  durationDays: number;
  currency: string;
  status: STATUS;
  discountRate?: number;
  subheader: string;
};

export type IUpdateSubscriptionRequest = Partial<IAddSubscriptionRequest> & {
  id: number;
};
