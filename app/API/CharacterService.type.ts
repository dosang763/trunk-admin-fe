import { IData } from "../shared/types/type";

export enum TypeTraining {
  SDXL = "sdxl",
  FLUX = "flux",
  DREAM_BOOTH = "dream_booth",
  B_LORA_STYLE = "b_lora_style",
}

export type IReqTraining = {
  limit?: number;
  page?: number;
  aiWebtoonCharacterId?: number | null;
  type?: TypeTraining;
  status?: string;
  gender?: string;
  name?: string;
};
export interface IResCharacter {
  name: string;
  gender?: string;
  avatar: string;
  type: TypeTraining;
}

export interface IResListCharacter {
  data: IResDetailCharacter[];
  dataWaitingAndOrderNumber: DataWaitingAndOrderNumber[];
  total: number;
  totalPage: number;
  page: number;
  size: number;
}
export type IResponseListCharacter = IData<IResListCharacter>;

export interface IResDetailCharacter {
  id: number;
  name: string;
  avatar: string;
  gender?: string;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: null;
  loss?: string;
  percent?: string;
  countImage?: number;
  isTesting?: boolean;
  imagesTraineds?: any[];
  aiWebtoonPrepareCharacter?: AIWebtoonPrepareCharacter;
  //add
  storiesIdUsed?: number[];
  imagesPreparingTraining?: null | string;
  descriptionPromptPreparingTraining?: null | string;
  trainingOrderTime?: Date | null;
  samplePrompts?: ISamplePrompts[] | null;
}

export interface ISamplePrompts {
  uuid: string;
  prompt: string;
}
export interface AIWebtoonPrepareCharacter {
  id: number;
  aiWebtoonCharacterId: number;
  name: string;
  gender: string;
  note: null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

export interface IResListStatistics {
  data: IStatistics[];
  page: number;
  size: number;
  totalPage: number;
  total: number;
}

export interface IStatistics {
  id: number;
  aiWebtoonCharacterId: number;
  images: ImageStatic[];
  url: string;
  status: string;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
  countImage: number;
  loss: string;
  descriptionPrompt: string;
}

export interface ImageStatic {
  id: string;
  url: string;
  prompt: string;
}
export interface Character {
  id: number;
  name: string;
  avatar?: string;
  gender?: string;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: null;
  countImage?: number;
  type?: string;
  stories2IdUsed?: null;
  storiesIdUsed?: null;
  imagesPreparingTraining?: string;
  descriptionPromptPreparingTraining?: string;
  trainingOrderTime?: Date;
  countStory2Used?: number;
  countStory3Used?: number;
}
export type IResCharacterList = IData<Character[]>;
export interface DataWaitingAndOrderNumber {
  id: number;
  orderNumber: number;
}

export enum Status {
  Generated = "generated",
  Waiting = "waiting",
  Generating = "generating",
  NotGenerated = "not_generated",
  // UI
  "Reg-generating" = "Reg-generating",
  "Saving" = "Saving",
  Reverting = "reverting",
  Stopping = "stopping",
}
