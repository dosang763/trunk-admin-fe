import { IComicsDisplay } from "../shared/types/comics";

export interface IReqPutDisplay {
  webtoonComicIds: number[];
  type: "main_menu" | "genre" | "popular" | "toomics";
}

export interface IReqPutDisplayWithGenres {
  webtoonComicIdsArr: Array<number[]>;
  webtoonGenresIds: number[];
}

export interface IResGetDisplayWithGenres {
  id: number;
  webtoonGenre: IWebtoonGenre;
  arrangeWebtoonComics: IComicsDisplay[];
}

export interface IWebtoonGenre {
  id: number;
  title: string;
}
