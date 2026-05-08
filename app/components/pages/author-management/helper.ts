import { SearchBy, SearchPaymentStatus } from "@/app/features/content/author/authorSlice";

export const paymentStatusOptions = [
  {
    label: "Payment Status",
    value: SearchPaymentStatus.ALL,
  },
  {
    label: "Payment Request",
    value: SearchPaymentStatus.PAYMENT_REQUEST,
  },
  {
    label: "Payment Completed",
    value: SearchPaymentStatus.PAYMENT_COMPELETED,
  },
];

export const searchOptions = [{ label: "Author", value: SearchBy.AUTHOR }];
