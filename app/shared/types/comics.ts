export interface IComicsDisplay {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  type: string;
  status: string;
  order: number;
  content: Content;
  genre: Genre;
  // New
  itemNew?: true;
  error?: string;
}

export interface Content {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  title: string;
  description: string;
  imagePc: string;
  imageMobile: string;
  expectedReleaseDate: string;
  status: string;
}

export interface Genre {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  name: string;
}

export interface GenreWithDisplay extends Genre {
  displays: IComicsDisplay[];
}

export interface PopularWithDisplay {
  displays: IComicsDisplay[];
}
