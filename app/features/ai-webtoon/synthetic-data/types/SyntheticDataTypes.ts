import {
  EAiWebtoonSyntheticDataStatus,
  ESyntheticDataImagesItemStatus,
} from "@/app/constants/enumBE";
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
  fluxContextImages: ISyntheticDataImagesItem[];
  bLoraImages: ISyntheticDataImagesItem[];
  qwenImageEditImages: ISyntheticDataImagesItem[];
  status: EAiWebtoonSyntheticDataStatus;
  apiGenName: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ISyntheticDataImagesItem {
  uuid: string;
  image: string;
  prompt?: string;
  resultImages: IResultImageItem[];
  activeResultImageUuid?: string | null;
  status: ESyntheticDataImagesItemStatus;
}
export interface IResultImageItem {
  uuid: string;
  image: string;
  prompt: string;
  createdAt: Date;
}
