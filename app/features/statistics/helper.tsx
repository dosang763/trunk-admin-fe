import { TOption } from "@/app/components/bases/SelectBox";
import { COMICS_TYPE, SERIES } from "@/app/utils/enum";

export const comicsType: (Omit<TOption, "value"> & { value: "all" | COMICS_TYPE })[] = [
  {
    label: "All",
    value: "all",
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
export const seriesOption: (Omit<TOption, "value"> & { value: "all" | SERIES })[] = [
  {
    label: "All",
    value: "all",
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
