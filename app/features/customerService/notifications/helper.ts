import { NOTIFICATION_TYPE } from "@/app/constants/constant";

export const tabOptions = [
  {
    label: "Notifications (All)",
    value: NOTIFICATION_TYPE.ALL,
  },
  {
    label: "Notifications (Individual)",
    value: NOTIFICATION_TYPE.INDIVIDUAL,
  },
];

export const typeOptions = [
  {
    label: "All",
    value: "",
  },
  {
    label: "Active",
    value: "active",
  },
  {
    label: "Inactive",
    value: "inactive",
  },
];
