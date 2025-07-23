import { TStatusQA } from "./questionAndAnswerSlice";

export const typeOfSubmittedDateOptions = [
  {
    label: "Submitted Date",
    value: "submit_date",
  },
  {
    label: "Response Date",
    value: "response_date",
  },
];

export const statusOption = [
  {
    label: "Status",
    value: "all",
  },
  {
    label: "Unanswered",
    value: "unanswered",
  },
  {
    label: "Pending",
    value: "pending",
  },
  {
    label: "Processing",
    value: "processing",
  },
  {
    label: "Complete",
    value: "complete",
  },
  {
    label: "Complete (Add)",
    value: "complete_add",
  },
  {
    label: "Automated Reply",
    value: "automated_reply",
  },
];

export const searchByOptions = [
  {
    label: "Title",
    value: "title",
  },
  {
    label: "Description",
    value: "description",
  },
  {
    label: "Id",
    value: "id",
  },
  {
    label: "Handler",
    value: "handler",
  },
];

export const typeOptions = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Read",
    value: "true",
  },
  {
    label: "Unread",
    value: "false",
  },
];

export const priorityOrder: TStatusQA[] = [
  "unanswered",
  "pending",
  "processing",
  "complete",
  "complete_add",
  "automated_reply",
];

export const statusOptions = [
  {
    label: "Unanswered",
    value: "unanswered",
  },
  {
    label: "Pending",
    value: "pending",
  },
  {
    label: "Processing",
    value: "processing",
  },
  {
    label: "Complete",
    value: "complete",
  },
  {
    label: "Complete (Add)",
    value: "complete_add",
  },
  {
    label: "Automated Reply",
    value: "automated_reply",
  },
];
