import { TOption } from "@/app/components/bases/SelectBox";
import { PLATFORM, PRODUCT_TYPE, PURCHASE_TYPE } from "@/app/utils/enum";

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
    label: "PV",
    value: PLATFORM.PC,
  },
];
