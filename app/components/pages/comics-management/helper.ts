import {
  EWebtoonComicsClassificationFilter,
  EWebtoonComicsDayFilter,
} from "@/app/features/content/comic/comicSlice";
import {
  EWebtoonComicsClassification,
  EWebtoonComicsDay,
} from "@/app/features/content/comic/comicType";
import { ADULT_STATUS, STATUS } from "@/app/utils/enum";
import { capitalizeFirstLetter } from "@/app/utils/utils";

export const statusOptions = [
  { label: "Status", value: "all" },
  {
    label: "Show",
    value: STATUS.ACTIVE,
  },
  {
    label: "Hidden",
    value: STATUS.INACTIVE,
  },
];

export const adultOptions = [
  { label: "All", value: 1 },
  { label: "Adult", value: ADULT_STATUS.TRUE },
  { label: "Non-adult", value: ADULT_STATUS.FALSE },
];

export const adultImageTypeOptions = [
  { label: "Adult (19+)", value: "19+" },
  { label: "Adult (17.5)", value: "17.5+" },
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
  { label: "Registerd Date", value: "createdAt" },
  { label: "Release Date", value: "expectedReleaseDate" },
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

//Comics upload form
export const IMAGE_PATH = process.env.NEXT_PUBLIC_IMAGE_SERVER;

export const classificationOptionsComics = [
  { label: "Daily", value: EWebtoonComicsClassification.DAILY },
  { label: "New", value: EWebtoonComicsClassification.NEW },
  { label: "Popular", value: EWebtoonComicsClassification.POPULAR },
  { label: "Completed", value: EWebtoonComicsClassification.COMPLETED },
];
export const dayOptionsComics = [
  { label: "Mon", value: EWebtoonComicsDay.MON },
  { label: "Tue", value: EWebtoonComicsDay.TUE },
  { label: "Wed", value: EWebtoonComicsDay.WED },
  { label: "Thu", value: EWebtoonComicsDay.THU },
  { label: "Fri", value: EWebtoonComicsDay.FRI },
  { label: "Sat", value: EWebtoonComicsDay.SAT },
  { label: "Sun", value: EWebtoonComicsDay.SUN },
];
