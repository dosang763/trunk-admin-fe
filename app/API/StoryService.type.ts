import { IMeta } from "../shared/types/type";

export type IReqStoryList = {
  page?: number;
  limit?: number;
  screen?: string;
  aiWebtoonStoryId?: number | string;
};

export type IResponseStoryList = {
  data: IResStoryDetail[];
  total: number;
  totalPage: number;
  page: number;
  size: number;
};

export type IReqStatus = {
  id: number;
  screen?: string;
};

export interface Result {
  characters: string[];
  storyEn: string;
  storyKr: string;
}

export interface IResGen {
  // title: string;
  // story: string;
  // characters: any[];
  uuid: string;
}

export interface IResStoryByUuid {
  title: string;
  story: string;
  characters: string[];
}

export interface Result {
  characters: string[];
  storyEn: string;
  storyKr: string;
}
export interface IUploadFile {
  listPath: any[];
}
export interface IResDetailStory {
  title: string;
  prompt: string;
  materials: Material[];
  result: Result[];
}

export interface Material {
  url: string;
  name: string;
}

export interface Result {
  characters: string[];
  storyEn: string;
  storyKr: string;
}

export interface IResDetailStoryBoard {
  id: number;
  title: string;
  numberChap: number;
  statusGen: string;
}
export interface IResChapter {
  id: number;
  summary: string;
}
export interface IResStoryItem {
  title: string;
  prompt: string;
  storyEn: string;
  storyKr: string;
  characters: string[];
  materials: Material[];
  aiWebtoonStoryId: number;
}

export interface IResTranslate extends IMeta {
  data: {
    content: string;
  };
}

export interface Material {
  url: string;
  name: string;
}

export interface IResStoryDetail {
  id: number;
  aiWebtoonStoryId: number;
  title: string;
  prompt: string;
  materials: any[];
  characters: string[];
  storyEn: string;
  storyKr: string;
  isChoice: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  isReadyStory: boolean;
  isReadyStoryboard: boolean;
  isReadyGenerateImage: boolean;
  status: string;
  storyItemSelected: StoryItemSelected;
  numberOfStories: number;
  numberOfStoryboards: number;
}
export interface StoryItemSelected {
  id: number;
  aiWebtoonStoryId: number;
  title: string;
  prompt: string;
  materials: string;
  characters: string;
  storyEn: string;
  storyKr: string;
  isChoice: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}
