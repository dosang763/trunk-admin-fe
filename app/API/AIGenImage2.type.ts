export type IReqStoryList2 = {
  page: number;
  take: number;
  hidden?: string;
  search?: string;
  fromTime?: string;
  toTime?: string;
  searchBy?: string;
  searchByTime?: string;
  sortBy?: string;
  direction?: "ASC" | "DESC";
};
export interface IResImage2 {
  data: IResListImage2[];
  page: number;
  size: number;
  totalPage: number;
  total: number;
}

export interface IResListImage2 {
  id: number;
  title: string;
  isReady: boolean;
  characters: CharacterImages2[];
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  numberOfChapters: number;
  numberOfChaptersDone: number;
  admin: Admin | null;
  adminId: number | null;
  isHidden: boolean;
  effects?: null | string;
  fontFamily?: string;
  fontSize?: number;
  fontStyle?: string;
  fontWeight?: string;
  latestChapterUpdatedAt: Date;
}

export interface Admin {
  id: number;
  username: string;
}
export interface CharacterImages2 {
  img: any;
  character: string;
  gender: string;
  characterId: string;
  uuid?: string;
}
export interface IResChapter2 {
  id: number;
  aiWebtoonStory2Id: number;
  title: string;
  chapter: string;
  file: string;
  fileName: string;
  warning: null;
  status: string;
  statusGenerateImage: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  characters: CharacterImages2[];
  totalCuts: number;
  cutsGenerated: number;
  cutsGenerating: number;
  notGenerated: number;
  adminId: number;
  admin: Admin;
  latestChapterUpdatedAt: Date;
}

export interface Admin {
  id: number;
  username: string;
}

export enum UploadFileFrom {
  LOCAL = "local",
  DRIVE = "drive",
}
export interface IResStoryUsedByCharacter {
  id: number;
  title: string;
  isReady: boolean;
  characters: string;
  status: string;
  adminId: number;
  isHidden: boolean;
  effects: null;
  fontFamily: string;
  fontSize: number;
  fontStyle: string;
  fontWeight: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}
