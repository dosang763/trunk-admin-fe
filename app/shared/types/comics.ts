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
  // Saction
  title?: string;
  description?: string;
  imagePc?: string;
  imagePcNonAdult?: string;
  imageMobile?: string;
  imageMobileNonAdult?: string;
  author?: string;
  isAdult?: boolean;
  viewCount?: number;
  likeCount?: number;
  contentGenreOrder?: number;
  mainBanner?: string;
  mainBannerNonAdult?: string;
}

export interface Content {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  title: string;
  description: string;
  imagePc?: string;
  imagePcNonAdult?: string;
  imageMobile?: string;
  imageMobileNonAdult?: string;
  expectedReleaseDate: string;
  status: string;
  mainBanner?: string;
  mainBannerNonAdult?: string;
  isAdult: boolean;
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
