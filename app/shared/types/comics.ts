// Comics display
export interface IComicsDisplay {
  id: number;
  title: string;
  views: string | number;
  imagePcThumbnail: string;
  imageMobileThumbnail: string;
  webtoonGenre: {
    id: number;
    title: string;
  };
  webtoonComicsDisplay: {
    id?: number;
  };
  dataStatistic: Partial<{
    webtoonComicsId: number;
    count: string;
    views: string | null;
    purchases: string | null;
    revenueGT: string | null;
    revenueRT: string | null;
    authorGT: string | null;
    authorRT: string | null;
  }>;
  //
  itemNew?: true;
  error?: string;
}
