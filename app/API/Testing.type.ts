export interface IReqTesting {
  id1: number;
  id2?: number;
  bg?: string;
  numberOfImages: number;
  prompt: string;
  promptCharacter1?: string;
  promptCharacter2?: string;
  type: EAiWebtoonCharacterTestedType;
}
export type IResSamplePrompt = string;

export interface IResTesting {
  prompt: string;
  image: string;
}
export interface IReqSaveTesting {
  id1: number;
  id2?: number;
  prompt: string;
  promptCharacter1?: string;
  promptCharacter2?: string;
  images: string[];
  type: EAiWebtoonCharacterTestedType;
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
}

export enum EAiWebtoonCharacterType {
  SDXL = "sdxl",
  FLUX = "flux",
  DREAM_BOOTH = "dream_booth",
  B_LORA_STYLE = "b_lora_style",
}

export enum EAiWebtoonCharacterTestedType {
  ONE = "one",
  TWO = "two",
}

export interface IResTested {
  id: number;
  aiWebtoonCharacterId1: number;
  aiWebtoonCharacterId2: null;
  administratorId: number;
  bg?: string;
  prompt: string;
  promptCharacter1?: string;
  promptCharacter2?: string;
  images: string[];
  type: string;
  createdAt: Date;
  aiWebtoonCharacter1: {
    id: number;
    name: string;
    avatar: string;
    gender: string;
  };
  aiWebtoonCharacter2: {
    id: number;
    name: string;
    avatar: string;
    gender: string;
  } | null;
  administrator: {
    id: number;
    username: string;
    email: string;
  };
}
