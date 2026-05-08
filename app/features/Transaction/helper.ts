import { TOption } from "@/app/components/bases/SelectBox";
import {
  PAYMENT_STATUS,
  PaymentMethod,
  PLATFORM,
  PRODUCT_TYPE,
  PURCHASE_TYPE,
  SEARCH_BY,
  SearchDateType,
} from "@/app/utils/enum";

export const datePaymentOptions: (Omit<TOption, "value"> & { value: "all" | SearchDateType })[] = [
  {
    label: "Purchase Date",
    value: SearchDateType.PURCHASE_DATE,
  },
  {
    label: "Sign-up Date",
    value: SearchDateType.SIGNUP_DATE,
  },
  {
    label: "Payment Attempt Date",
    value: SearchDateType.PAYMENT_ATTEMPT_DATE,
  },
  {
    label: "Next Billing Date",
    value: SearchDateType.NEXT_BILLING_DATE,
  },
  {
    label: "Refund Date",
    value: SearchDateType.REFUND_DATE,
  },
];

export const purchaseTypeOptions: (Omit<TOption, "value"> & { value: "all" | PURCHASE_TYPE })[] = [
  {
    label: "All",
    value: PURCHASE_TYPE.ALL,
  },
  {
    label: "First Purchase",
    value: PURCHASE_TYPE.FIRST_PURCHASE,
  },
  {
    label: "Re-Purchase",
    value: PURCHASE_TYPE.RE_PURCHASE,
  },
  {
    label: "Payment Attempt",
    value: PURCHASE_TYPE.PAYMENT_ATTEMPT,
  },
];
export const productTypeOptions: (Omit<TOption, "value"> & { value: "all" | PRODUCT_TYPE })[] = [
  {
    label: "All",
    value: "all",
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
export const platformOptions: (Omit<TOption, "value"> & { value: "all" | PLATFORM })[] = [
  {
    label: "All",
    value: "all",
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
export const paymentTypeOptions: (Omit<TOption, "value"> & { value: "all" | PaymentMethod })[] = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Paypal",
    value: PaymentMethod.PAYPAL,
  },
  {
    label: "Stripe",
    value: PaymentMethod.STRIPE,
  },
];
export const languageOptions: (Omit<TOption, "value"> & { value: "all" | "ko" | "en" })[] = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Korean",
    value: "ko",
  },
  {
    label: "English",
    value: "en",
  },
];
export const paymentStatusOptions: (Omit<TOption, "value"> & { value: "all" | PAYMENT_STATUS })[] =
  [
    {
      label: "All",
      value: "all",
    },
    {
      label: "Success",
      value: PAYMENT_STATUS.SUCCESS,
    },
    {
      label: "Payment Attempt",
      value: PAYMENT_STATUS.PENDING,
    },
    {
      label: "Cancelled",
      value: PAYMENT_STATUS.CANCELLED,
    },
    {
      label: "Refunded",
      value: PAYMENT_STATUS.REFUNDED,
    },
  ];
export const searchByOptions: (Omit<TOption, "value"> & { value: "all" | SEARCH_BY })[] = [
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
