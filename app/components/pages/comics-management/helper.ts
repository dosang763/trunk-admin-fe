import {
  EWebtoonComicsClassificationFilter,
  EWebtoonComicsDayFilter,
  EWebtoonComicsStatusFilter,
} from "@/app/features/content/comic/comicSlice";
import { capitalizeFirstLetter } from "@/app/utils/utils";

export const statusOptions = [
  { label: "Status", value: EWebtoonComicsStatusFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonComicsStatusFilter.SHOW),
    value: EWebtoonComicsStatusFilter.SHOW,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsStatusFilter.HIDDEN),
    value: EWebtoonComicsStatusFilter.HIDDEN,
  },
];

export const classificationOptions = [
  { label: "Classification", value: EWebtoonComicsClassificationFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.DAILY),
    value: EWebtoonComicsClassificationFilter.DAILY,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.NEW),
    value: EWebtoonComicsClassificationFilter.NEW,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.POPULAR),
    value: EWebtoonComicsClassificationFilter.POPULAR,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsClassificationFilter.COMPLETED),
    value: EWebtoonComicsClassificationFilter.COMPLETED,
  },
];
export const dayOptions = [
  { label: "Day", value: EWebtoonComicsDayFilter.ALL },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.MON),
    value: EWebtoonComicsDayFilter.MON,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.TUE),
    value: EWebtoonComicsDayFilter.TUE,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.WED),
    value: EWebtoonComicsDayFilter.WED,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.THU),
    value: EWebtoonComicsDayFilter.THU,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.FRI),
    value: EWebtoonComicsDayFilter.FRI,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.SAT),
    value: EWebtoonComicsDayFilter.SAT,
  },
  {
    label: capitalizeFirstLetter(EWebtoonComicsDayFilter.SUN),
    value: EWebtoonComicsDayFilter.SUN,
  },
];

export const dateOptions = [
  { label: "Registerd Date", value: "registered_date" },
  { label: "Release Date", value: "release_date" },
];
export const searchOptions = [
  { label: "Author", value: "author" },
  { label: "Title", value: "title" },
];

export type TLanguage = "all" | "en" | "kr";
export const languageOptions: Array<{ label: string; value: TLanguage }> = [
  { label: "All", value: "all" },
  { label: "English", value: "en" },
  { label: "Korean", value: "kr" },
];
