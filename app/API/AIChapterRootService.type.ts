export interface IReqChapter {
  aiWebtoonStoryId: number;
  numberOfChapters: number;
  lang: string;
  prompt: string;
}
export interface IResponseStoryChapter {
  data: IResListChapter[];
  page: number;
  size: number;
  totalPage: number;
  total: number;
}

export interface IResListChapter {
  id: number;
  aiWebtoonStoryId: number;
  aiWebtoonStoryItemId: number;
  title: string;
  story: string;
  characters: string;
  charactersGeneral: CharactersGeneral[];
  numberOfChapters: number;
  lang: string;
  status: string;
  statusGenerateSceneFrame: string;
  isChoice: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  aiWebtoonStoryItem: AIWebtoonStoryItem;
  aiWebtoonStory: AIWebtoonStory;
}

export interface AIWebtoonStory {
  id: number;
  title: string;
  isReadyStory: boolean;
  isReadyStoryboard: boolean;
  isReadyGenerateImage: boolean;
  status: string;
  statusGenerateImageChapter: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

export interface CharactersGeneral {
  img?: string | undefined;
  character: string;
  gender: string;
  characterId: string;
  id?: string;
}

export interface AIWebtoonStoryItem {
  id: number;
  title: string;
}

export interface AIWebtoonStory {
  id: number;
  title: string;
  isReadyStory: boolean;
  isReadyStoryboard: boolean;
  isReadyGenerateImage: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

export interface IReqUpdateSummary {
  id: number;
  summaryEn: string;
  summaryKr: string;
  summaryVi: string;
  titleEn: string;
  titleKr: string;
  titleVi: string;
}
export interface IResDetailChapter {
  id: number;
  aiWebtoonChapterRootId: number;
  chapter: number;
  titleEn: string;
  titleKr: string;
  titleVi: string;
  summaryEn: string;
  summaryKr: string;
  summaryVi: string;
  characters: CharacterStoryboard[];
  isConfirmChangeSummary: boolean;
  status: string;
  statusGenerateImage: string;
  frameImages: null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  isSceneFrame: boolean;
}

export interface IResScene {
  id: number;
  sceneFrame: string;
  dialogue: string;
  summaryEn: string;
  summaryKr: string;
  dialogueEn: string;
  dialogueKr: string;
}
export interface IResSceneFrame {
  id: number;
  aiWebtoonChapterRootId: number;
  chapter: number;
  titleEn: string;
  titleKr: string;
  titleVi: null;
  summaryEn: string;
  summaryKr: string;
  summaryVi: null;
  sceneFrame: SceneFrame[];
  characters: CharacterElement[];
  isConfirmChangeSummary: boolean;
  status: string;
  statusGenerateImage: string;
  frameImages: any[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  aiWebtoonChapterRoot: AIWebtoonChapterRoot;
}

export interface AIWebtoonChapterRoot {
  id: number;
  aiWebtoonStoryId: number;
  aiWebtoonStoryItemId: number;
  title: string;
  story: string;
  prompt: string;
  characters: string;
  charactersGeneral: string;
  numberOfChapters: number;
  lang: string;
  status: string;
  statusGenerateSceneFrame: string;
  isChoice: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

export interface CharacterElement {
  character: string;
  gender: string;
}

export interface SceneFrame {
  id: string;
  contentKr?: string;
  contentEn?: string;
  contentVi?: string;
  characters: CharacterElement[];
  prompt: Prompt;
  characterDesc: CharacterDesc[];
  dialogueKr?: Dialogue[];
  dialogueEn?: Dialogue[];
  dialogueVi?: Dialogue[];
  statusGenerateImage: string;
  content?: string;
  // dialogue?: any[];
}

export interface CharacterDesc {
  character: string;
  description: string;
}

export interface Dialogue {
  character: string;
  content: string;
}

export interface Prompt {
  bg: string;
  generalCharacters: string;
}

// export interface IResSceneFrame {
//     id: number;
//     aiWebtoonChapterRootId: number;
//     title: string;
//     chapter: number;
//     summaryEn: string;
//     summaryKr: string;
//     summaryVi: string;
//     sceneFrame: SceneFrame[];
//     isConfirmChangeSummary: boolean;
//     status: string;
//     createdAt: Date;
//     updatedAt: Date;
//     deletedAt: null;
// }

// export interface SceneFrame {
//     id: string;
//     contentEn?: string;
//     contentKr?: string;
//     contentVi?: string;
//     characters?: CharacterElement[];
//     prompt?: string;
//     characterDesc?: CharacterDesc[];
//     dialogue: Dialogue[];
//     characteristic?: string;
//     // character?: any o;
//     // character_desc?: CharacterDescClass;
// }

// // export interface CharacterDescClass {
// //     id: number;
// // }

// export interface CharacterDesc {
//     character: string;
//     description: string;
// }

export interface CharacterElement {
  character: string;
  gender: string;
}

export interface Dialogue {
  character: string;
  content: string;
}

export interface CharacterStoryboard {
  character: string;
  gender: string;
}

export interface AIWebtoonStory {
  id: number;
  title: string;
  isReadyStory: boolean;
  isReadyStoryboard: boolean;
  isReadyGenerateImage: boolean;
  status: string;
  statusGenerateImageChapter: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

export interface CharactersGeneral {
  character: string;
  gender: string;
  characterId: string;
}
