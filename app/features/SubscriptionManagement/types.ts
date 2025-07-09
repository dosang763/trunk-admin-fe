import { STATUS } from "@/app/utils/enum";

export interface ISubscription {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  name: string;
  description: string;
  price: string;
  duration_day: number;
  currency: string;
  status: STATUS;
  subscriptions: any[];
}

export type ISubscriptionManagementState = {
  id: number;
  name: string;
  description: string;
  price: string;
  duration_day: number | undefined;
  currency: string;
  status: STATUS;
  action?: "init" | "add" | "edit" | "delete" | "registered";
};

export type ISubscriptionAddNewData = ISubscriptionManagementState;

export type IAddSubscriptionRequest = {
  name: string;
  description: string;
  price: number;
  duration_day: number;
  currency: string;
  status: STATUS;
};

export type IUpdateSubscriptionRequest = IAddSubscriptionRequest & {
  id: number;
};
