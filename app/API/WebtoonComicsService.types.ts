import { GenreWithDisplay, IComicsDisplay, PopularWithDisplay } from "../shared/types/comics";
import { IData } from "../shared/types/type";
import { DISPLAY_TYPE } from "../utils/enum";

export interface IReqPutDisplay {
  displays: IReqDisplay[];
  type: DISPLAY_TYPE;
}

export interface IReqDisplay {
  contentId: number;
  order: number;
}

export interface IReqPutDisplayWithGenres {
  webtoonComicIdsArr: Array<number[]>;
  webtoonGenresIds: number[];
}

export type IResGetDisplayWithGenres = IData<{ genres: GenreWithDisplay[] }>;
export type IResGetDisplayWithPopular = IData<PopularWithDisplay>;

export interface IWebtoonGenre {
  id: number;
  title: string;
}

export type IComicsDisplayResponse = IData<{ displays: IComicsDisplay[] }>;
