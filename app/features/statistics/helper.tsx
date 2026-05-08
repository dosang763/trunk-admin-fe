import { TOption } from "@/app/components/bases/SelectBox";
import { COMICS_TYPE, SERIES } from "@/app/utils/enum";

export const comicsType: (Omit<TOption, "value"> & { value: undefined | COMICS_TYPE })[] = [
  {
    label: "All",
    value: undefined,
  },
  {
    label: "Adult",
    value: COMICS_TYPE.ADULT,
  },
  {
    label: "Non-Adult",
    value: COMICS_TYPE.GENERAL,
  },
];
export const seriesOption: (Omit<TOption, "value"> & { value: undefined | SERIES })[] = [
  {
    label: "All",
    value: undefined,
  },
  {
    label: "Ongoing",
    value: SERIES.ON_GOING,
  },
  {
    label: "Completed",
    value: SERIES.COMPLETED,
  },
];

export const dayOptions: (Omit<TOption, "value"> & { value: undefined | string })[] = [
  {
    label: "All",
    value: undefined,
  },
  {
    label: "Mon",
    value: "mon",
  },
  {
    label: "Tue",
    value: "tue",
  },
  {
    label: "Wed",
    value: "wed",
  },
  {
    label: "Thu",
    value: "thu",
  },
  {
    label: "Fri",
    value: "fri",
  },
  {
    label: "Sat",
    value: "sat",
  },
  {
    label: "Sun",
    value: "sun",
  },
];
