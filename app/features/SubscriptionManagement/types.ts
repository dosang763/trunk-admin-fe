import { STATUS } from "@/app/utils/enum";

export interface ISubscription {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  name: string;
  description: string;
  price: string;
  currency: string;
  status: STATUS;
  subscriptions: any[];

  discountPrice: number;
  isPopular: boolean;
  durationDays: number;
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
};

export type ISubscriptionAddNewData = ISubscriptionManagementState;

export type IAddSubscriptionRequest = {
  name: string;
  description: string;
  price: number;
  durationDays: number;
  currency: string;
  status: STATUS;
};

export type IUpdateSubscriptionRequest = Partial<IAddSubscriptionRequest> & {
  id: number;
};
