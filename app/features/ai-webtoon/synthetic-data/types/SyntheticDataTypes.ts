import { EAiWebtoonSyntheticDataStatus } from "@/app/constants/enumBE";
import { IMeta } from "@/app/shared/types/type";

export type IReqSyntheticData = {
  page: number;
  limit: number;
};

export interface resCreateStory {
  id: number;
}

export interface IResponseListSyntheticData<IResListListSyntheticData> extends IMeta {
  data: {
    data: IResListListSyntheticData[];
    page: number;
    size: number;
    totalPage: number;
    total: number;
  };
}

export interface IResDetailStoryById extends IMeta {
  data: IResListListSyntheticData;
}

export interface IResListListSyntheticData {
  id: number;
  storyName: string;
  fluxContextImages: ISyntheticImage[];
  bLoraImages: ISyntheticImage[];
  qwenImageEditImages: ISyntheticImage[];
  status: EAiWebtoonSyntheticDataStatus;
  apiGenName: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ISyntheticImage {
  image: string;
  prompt?: string;
  resultImages?: string[];
  uuid: string;
  status?: string;
}
