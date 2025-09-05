import { EAiBaseModelPrepareCharacterGenerateCollectionImages } from "@/app/constants/enumBE";
import { IData, IMeta } from "@/app/shared/types/type";

export type IReqPrepareCharacter = {
  page: number;
  limit: number;
  search?: string;
  fromTime?: string;
  toTime?: string;
  searchBy?: string;
  gender?: string;
};
export interface IResponseListPrepareCharacter {
  data: {
    data: IResListPrepareCharacter[];
    page: number;
    size: number;
    totalPage: number;
    total: number;
  };
}

export interface IResListPrepareCharacter {
  id: number;
  name: string;
  gender: string;
  note: null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  aiWebtoonCharacterId: number;
  admin: Admin | null;
}
export interface IPrepareCharacter {
  id: number;
  name: string;
  gender: string;
  note: null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  aiWebtoonCharacterId: number;
  admin: Admin | null;
}
export type IResDetailPrepareCharacter = IData<IPrepareCharacter>;

export interface IResPrepareCharacter {
  name: string;
  gender: string;
}
export interface IReqNewCharacter {
  id: number;
}
export interface IReqGenCollection {
  numberOfImages: number;
  characterId: number | null;
  prompt: string;
  loraStrength: number;
  model: EAiBaseModelPrepareCharacterGenerateCollectionImages;
  seed?: string | null;
}
export interface IReqSavePrepareCharacter {
  prepareCharacterId: number;
  prompt: string;
  characterId: number | null;
  images: string[];
}
export interface IResDataPrepareCharacter {
  id: number;
  aiWebtoonPrepareCharacterId: number;
  aiWebtoonCharacterId: number;
  adminId: number;
  prompt: string;
  collectionImages: string[];
  cutImages: ICutImageItem[];
  editImages: IEditImageItem[];
  numberOfImages: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

/// type generated
export type IResListGeneratedPrepare = IData<IGeneratedPrepare[]>;
export interface IGeneratedPrepare {
  id: number;
  aiWebtoonPrepareCharacterId: number;
  aiWebtoonCharacterId: number;
  adminId: number;
  prompt: string;
  collectionImages: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  aiWebtoonCharacter: AIWebtoonCharacter;
  admin: Admin;
  loraStrength: number | string;
  model: EAiBaseModelPrepareCharacterGenerateCollectionImages;
  seed?: string | null;
  cutImages: ICutImageItem[];
  editImages: IEditImageItem[];
}

export interface ICutImageItem {
  uuid: string;
  image: string;
  createdAt: Date;
}

export interface IEditImageItem {
  uuid: string;
  image: string;
  prompt: string;
  createdAt: Date;
}

export interface Admin {
  id: number;
  username: string;
}

export interface AIWebtoonCharacter {
  id: number;
  name: string;
  avatar: string;
  gender: string;
  status: string;
  images: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}
export interface IReqSaveGeneratedPrepareCharacter {
  collectionImages: string[];
  cutImages: ICutImageItem[];
  editImages: IEditImageItem[];
}
export interface IResCutImage {
  collectionImage: string[];
}
export interface IResListRefinedPrepareCharacter {
  items: IResListRefined[];
}

export interface IResListRefined {
  id: number;
  aiWebtoonPrepareCharacterId: number;
  adminId: number;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  admin: Admin;
}

export interface Admin {
  id: number;
  username: string;
}

export interface IResponseListPrepareCharacterAll<IResPrepareCharacterAllItem> extends IMeta {
  data: IResPrepareCharacterAllItem[];
}
export interface IResPrepareCharacterAllItem {
  id: number;
  name: string;
}

export interface IImageInfo {
  image: string;
  info?: string;
}
