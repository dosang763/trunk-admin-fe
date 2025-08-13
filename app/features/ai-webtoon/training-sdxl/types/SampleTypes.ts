export interface SampleItem {
  imgUrl: string;
  prompt: string;
}

export interface AiWebtoonModel {
  id: number;
  aiWebtoonCharacterId: number;
  aiWebtoonTrainingCharacterSessionId: number;
  modelUrl: string;
  epoch: number;
  samples: SampleItem[];
  createdAt: string; // ISO date string
  deletedAt: string | null;
  isApplied: boolean;
}
