import { IMeta } from "../shared/types/type";

export type IReqStoryList3 = {
  page: number;
  limit: number;
  hidden?: string;
  search?: string;
  fromTime?: string;
  toTime?: string;
  searchBy?: string;
  searchByTime?: string;
  sortBy?: string;
  direction?: "ASC" | "DESC";
};
export interface IResImage3<IResListImage3> extends IMeta {
  data: {
    data: IResListImage3[];
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
}

export interface IResStoryById extends IMeta {
  data: IResListImage3;
}

export interface IResListImage3 {
  id: number;
  title: string;
  isReady: boolean;
  characters: CharacterImages3[];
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
  aiLetteringLanguageId: number;
  dialogueColor: string;
  dialogueFontStyle: string;
  bubbleFillColor: string;
  bubbleStrokeColor: string;
  borderColor: string;
  borderType: string;
  borderWeight: number;
}

export interface Admin {
  id: number;
  username: string;
}
export interface CharacterImages3 {
  img: any;
  character: string;
  gender: string;
  characterId: string;
  uuid?: string;
  type?: string;
}

export interface IResChapter3 {
  id: number;
  aiWebtoonStoryId: number;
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
  characters: CharacterImages3[];
  totalCuts: number;
  cutsGenerated: number;
  cutsGenerating: number;
  notGenerated: number;
  adminId: number;
  admin: Admin;
  latestChapterUpdatedAt: Date;
}

export interface IResAIWebtoonStoryId<IResChapter3> extends IMeta {
  data: IResChapter3[];
}

export interface Admin {
  id: number;
  username: string;
}

export enum UploadFileFrom3 {
  LOCAL = "s3",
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
export enum EGpuType {
  RTX_4090 = "rtx_4090",
  RTX_5060_1X = "rtx_5060_1x",
  RTX_5060_2X = "rtx_5060_2x",
}
