import { TOption } from "@/app/components/bases/SelectBox";
import {
  PAYMENT_STATUS,
  PAYMENT_TYPE,
  PLATFORM,
  PRODUCT_TYPE,
  PURCHASE_TYPE,
  SEARCH_BY,
} from "@/app/utils/enum";

export const purchaseTypeOptions: (Omit<TOption, "value"> & { value: "All" | PURCHASE_TYPE })[] = [
  {
    label: "All",
    value: "All",
  },
  {
    label: "First Purchase",
    value: PURCHASE_TYPE.FIRST_PURCHASE,
  },
  {
    label: "Re-Purchase",
    value: PURCHASE_TYPE.RE_PURCHASE,
  },
];
export const productTypeOptions: (Omit<TOption, "value"> & { value: "All" | PRODUCT_TYPE })[] = [
  {
    label: "All",
    value: "All",
  },
  {
    label: "Subscription",
    value: PRODUCT_TYPE.SUBSCRIPTION,
  },
  {
    label: "Coin",
    value: PRODUCT_TYPE.COIN,
  },
];
export const platformOptions: (Omit<TOption, "value"> & { value: "All" | PLATFORM })[] = [
  {
    label: "All",
    value: "All",
  },
  {
    label: "Mobile",
    value: PLATFORM.MOBILE,
  },
  {
    label: "PC",
    value: PLATFORM.PC,
  },
];
export const paymentTypeOptions: (Omit<TOption, "value"> & { value: "All" | PAYMENT_TYPE })[] = [
  {
    label: "All",
    value: "All",
  },
  {
    label: "Credit Card",
    value: PAYMENT_TYPE.CREDIT_CARD,
  },
];
export const languageOptions: (Omit<TOption, "value"> & { value: "All" | "Korean" | "English" })[] =
  [
    {
      label: "All",
      value: "All",
    },
    {
      label: "Korean",
      value: "Korean",
    },
    {
      label: "English",
      value: "English",
    },
  ];
export const paymentStatusOptions: (Omit<TOption, "value"> & { value: "All" | PAYMENT_STATUS })[] =
  [
    {
      label: "All",
      value: "All",
    },
    {
      label: "Normal",
      value: PAYMENT_STATUS.NORMAL,
    },
    {
      label: "Cancelled",
      value: PAYMENT_STATUS.CANCELLED,
    },
  ];
export const searchByOptions: (Omit<TOption, "value"> & { value: "All" | SEARCH_BY })[] = [
  {
    label: "ID",
    value: SEARCH_BY.ID,
  },
  {
    label: "REF",
    value: SEARCH_BY.REF,
  },
  {
    label: "Purchase IP",
    value: SEARCH_BY.PURCHASE_IP,
  },
  {
    label: "Transaction ID",
    value: SEARCH_BY.TRANSACTION_ID,
  },
];
