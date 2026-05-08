export type TUserType = "all" | "general" | "deleted" | "restricted";
export const listTypeUser: { label: string; value: TUserType }[] = [
  { label: "All", value: "all" },
  { label: "General", value: "general" },
  { label: "Deleted", value: "deleted" },
  { label: "Restricted ", value: "restricted" },
];

export type PlatformType = "all" | "mobile" | "pc";
export const listPlatform: { label: string; value: PlatformType }[] = [
  { label: "All", value: "all" },
  { label: "Mobile", value: "mobile" },
  { label: "PC", value: "pc" },
];

export type DateLoginType =
  | "all"
  | "createdAt"
  | "verifiedAt"
  | "lastSignInDate"
  | "deletedAt"
  | "restrictedDate";
export const listTypeDate: { label: string; value: DateLoginType }[] = [
  { label: "All", value: "all" },
  { label: "Sign-up Date", value: "createdAt" },
  { label: "Verified Date", value: "verifiedAt" },
  { label: "Recent Sign-in Date", value: "lastSignInDate" },
  { label: "Deleted Date", value: "deletedAt" },
  { label: "Restricted Date", value: "restrictedDate" },
];

export type SearchByType = "id" | "email" | "ref" | "signUpIp" | "recentIp";
export const listSearchBy: { label: string; value: SearchByType }[] = [
  { label: "User ID", value: "id" },
  { label: "REF", value: "ref" },
  { label: "Sign-up IP", value: "signUpIp" },
  { label: "Recent IP", value: "recentIp" },
];

export const listHeader = [
  {
    listTd: [
      {
        value: "No",
        rowSpan: 2,
        dataIndex: "id",
      },
      {
        value: "User Type",
        rowSpan: 2,
        dataIndex: "id",
      },
      {
        value: "REF",
        rowSpan: 2,
        dataIndex: "id",
      },
      {
        value: "Platform",
        rowSpan: 2,
        dataIndex: "id",
      },
      {
        value: "ID",
        rowSpan: 2,
        dataIndex: "id",
      },
      {
        value: "Access",
        columnSpan: 8,
      },
      {
        value: "Purchases",
        rowSpan: 2,
        dataIndex: "id",
      },
      {
        value: "Detailed Information",
        rowSpan: 2,
        dataIndex: "id",
      },
    ],
  },
  {
    listTd: [
      {
        value: "Sign-up Date",
      },
      {
        value: "Sign-up IP",
      },
      {
        value: "Verification Date",
      },
      {
        value: "Verification IP",
      },
      {
        value: "Recent Sign-in Date",
      },
      {
        value: "Recent IP",
      },
      {
        value: "Deleted Date",
      },
      {
        value: "Restricted Date",
      },
    ],
  },
];
