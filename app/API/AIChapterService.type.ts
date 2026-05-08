export interface IResGetByIdChapter {
    id: number;
    aiWebtoonChapterRootId: number;
    chapter: number;
    titleKr: string;
    summaryKr: string;
    sceneFrame: SceneFrame[];
    characters: CharacterElement[];
    isConfirmChangeSummary: boolean;
    status: Status;
    statusGenerateImage: Status;
    frameImages: FrameImage[];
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
    characters: string;
    charactersGeneral: string;
    numberOfChapters: number;
    lang: string;
    status: Status;
    statusGenerateSceneFrame: Status;
    isChoice: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: null;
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

export interface CharacterElement {
    character: string;
    gender: Gender;
}

export enum Gender {
    Female = "female",
    Male = "male",
}

export interface FrameImage {
    id: string;
    image: string;
    dialogue: FrameImageDialogue[];
}

export interface SceneFrame {
    id: string;
    contentKr: string;
    characters: CharacterElement[];
    prompt: Prompt;
    characterDesc: CharacterDesc[];
    dialogueKr?: SceneFrameDialogue[];
    statusGenerateImage: Status;
}

export interface SceneFrameGen {
    id: string;
    image?: string;
    input?: string;
    general?: string;
    character1?: string;
    prompt?: string;
    character2?: string;
    prompt2?: string;
}

export interface FrameImageDialogue {
    coordinate: number[] | null;
    character: string;
}

export interface SceneFrameDialogue {
    /** Dialogue */
    character: string;
    /** Dialogue */
    content: string;
}

export interface CharacterDesc {
    character: string;
    description: string;
}

export interface Prompt {
    bg: string;
    generalCharacters: string;
}

export interface InpaintRequest {
    prompt: string;
    originImage: string;
    maskImage: string;
}

export interface ReqSaveEditorImageByChapterFrameRequest {
    frameId: string;
    dialogue: {
        content: string;
        character: string;
        coordinate: number[];
    }[];
}

export interface SaveInpaintRequest {
    prompt: string;
    data: {
        id: string;
        image: string;
        dialogue: {
            character: string;
            coordinate: number[];
        }[];
    };
}

export interface ReqSaveImageByChapterFrame {
    frameId: string;
    image: string;
}

export interface IResFrameImagesTemporary {
    id: string;
    data: Datum[];
    // characters: CharacterElement[];
}

export interface Datum {
    id: string;
    image: string;
    dialogue: Dialogue[];
}

export interface Dialogue {
    coordinate: number[] | null;
    character: string;
}

export interface IReqRegenerateImageByChapter {
    frameId: string;
    contentPrompt?: string;
    material?: string;
}
