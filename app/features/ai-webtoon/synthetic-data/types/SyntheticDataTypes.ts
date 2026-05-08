import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonSyntheticDataStatus,
  ESyntheticDataImagesItemStatus,
} from "@/app/constants/enumBE";
import { IMeta } from "@/app/shared/types/type";

export type IReqSyntheticData = {
  page: number;
  limit: number;
  type?: AiWebtoonSyntheticDataType;
};

export interface resCreateStory {
  id: number;
}

export interface IResponseListSyntheticData<IResListListSyntheticData> extends IMeta {
  data: {
    data: IResListListSyntheticData[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
export interface ResultImage {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  aiWebtoonSyntheticDataImageId: number;
  image: string;
  prompt: string;
}

export interface SyntheticDataImage {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  aiWebtoonSyntheticDataId: number;
  type: AiWebtoonSyntheticDataType;
  image: string;
  prompt: string;
  activeResultImageId: number | null;
  status: EAiWebtoonSyntheticDataStatus;
  resultImages: ResultImage[];
  activeResultImage: ResultImage | null;
}
export interface IResDetailStoryByIdData {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  storyName: string;
  qwenImageEditImagesStatus: EAiWebtoonSyntheticDataStatus;
  fluxContextImagesStatus: EAiWebtoonSyntheticDataStatus;
  bLoraImagesStatus: EAiWebtoonSyntheticDataStatus;
  qwenImageEditImages?: SyntheticDataImage[];
  fluxContextImages?: SyntheticDataImage[];
  bLoraImages?: SyntheticDataImage[];
}

export interface IResDetailStoryById extends IMeta {
  data: IResDetailStoryByIdData;
}

export interface IResListListSyntheticData {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  storyName: string;
  qwenImageEditImagesStatus: EAiWebtoonSyntheticDataStatus;
  fluxContextImagesStatus: EAiWebtoonSyntheticDataStatus;
  bLoraImagesStatus: EAiWebtoonSyntheticDataStatus;
  qwenImageEditImagesCount: number;
  fluxContextImagesCount: number;
  bLoraImagesCount: number;
}

export interface ISyntheticDataImagesItem {
  id: number;
  image: string;
  prompt?: string;
  resultImages?: IResultImageItem[];
  activeResultImageId?: string | null;
  status?: ESyntheticDataImagesItemStatus;
  activeResultImage?: ResultImage | null;
}
export interface IResultImageItem {
  id: string;
  image: string;
  prompt: string;
  createdAt: Date;
}
export interface IDataResultImage {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  aiWebtoonSyntheticDataImageId: number;
  image: string;
  prompt: string;
}
export interface IResResultImage<IDataResultImage> extends IMeta {
  data: {
    data: IDataResultImage[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
