import { FONT_STYLE_NAME } from "../constants/font";
import { Status } from "./CharacterService.type";

export interface IResGetByIDChapter2 {
  id: number;
  aiWebtoonStory2Id: number;
  title: string;
  chapter: string;
  file: string;
  fileName: string;
  sceneFrame: SceneFrame2[];
  warning: string;
  status: string;
  statusGenerateImage: Status;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  aiWebtoonStory: AIWebtoonStory;
  characters: Characters2[];
  bgColor: string;
}

export interface Characters2 {
  character: string;
  characterId: string;
  gender: string;
  uuid: string;
}

export interface SceneFrame2 {
  description: string;
  generalPrompt: string;
  characters: SceneFrameCharacter[];
  dialogues: Dialogue[];
  warning: string;
  id?: string;
  statusGenerateImage: string;
  images: Image[];
  imageIndex: number;
  numberOfImages: number | string;
  isDaft: boolean | undefined;
  imageGenerateType: string;
  isPreview: boolean;
  imageSizeType: EAIFrameImageSizeType;
  imageHeight: number;
  imageWidth: number;
  draftImageHeight?: number;
  orderByPreview: number | null;
}

export interface Dialogue {
  characterUuid: string;
  content: string;
  dialogueUuid: string;
}

export interface SceneFrameCharacter {
  characterUuid: string;
  description: string;
}

export interface Coordinate {
  bubbleType: string;
  coordinate: {
    head: number[];
    bubble: number[];
    mid: number[];
  };
  dialogueUuid: string;
  fontFamily: string;
  fontSize: number;
  //
  bubbleWidth: "auto" | number;
  bubbleHeight: "auto" | number;
  fontWeight?: keyof typeof FONT_STYLE_NAME;
  fontStyle?: string;
  bubbleBackgroundColor?: string;
  bubbleBorderColor?: string;
  bubbleFontColor?: string;
}

export interface IEffect {
  image: string;
  zIndex: number;
  rotate: number;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  x: number;
  y: number;
  isDisable: boolean;
}

export interface IText {
  text: string;
  fontFamily: string;
  fontSize: number;
  fontStyle: string;
  fontWeight: string;
  zIndex: number;
  rotate: number;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  x: number;
  y: number;
  isDisable: boolean;
  fontColor: string;
}

export interface Image {
  image: string;
  rootImage: string;
  coordinates: Coordinate[];
  effects: IEffect[];
  texts: IText[];
  imageHeight: number;
  imageWidth: number;
  cfgScale: number;
  seed: number;
  steps?: number;
  sampler: string;
}

export interface IReqUpdateSceneFrame2Coordinates {
  frameId: string;
  images: Image[];
  dialogues: Dialogue[];
}

export interface AIWebtoonStory {
  id: number;
  title: string;
  isReady: boolean;
  characters: Characters2[];
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  effects: string[];
  fontFamily: string;
  fontStyle: string;
  fontSize: number;
  fontWeight: string;
}

// export interface SceneFrameCharacter {
//     character: string;
//     gender: string;
// }

export interface IReqUpdateAllSceneFrame2 {
  sceneFrame: {
    id?: string;
    description: string;
    generalPrompt: string;
    characters: {
      characterUuid: string;
      description: string;
    }[];
    dialogues: {
      dialogueUuid: string;
      content: string;
      characterUuid: string;
    }[];
    numberOfImages: number;
    isPreview: boolean;
    imageSizeType: string;
    imageHeight: number;
    imageWidth: number;
  }[];
}
export interface IReqUpdateDetailSceneFrame2 {
  id?: string;
  description: string;
  generalPrompt: string;
  characters: {
    characterUuid: string;
    description: string;
  }[];
  dialogues: {
    dialogueUuid: string;
    content: string;
    characterUuid: string;
  }[];
  numberOfImages: number;
  indexScenFrame?: number;
  isPreview: boolean;
  imageSizeType: string;
  imageHeight: number;
  imageWidth: number;
}

// regenCoordinatesImagesSceneFrame
export interface IResGenDialogueBubble {
  chapterId: number;
  id: string;
  images: {
    coordinates: {
      coordinate: {
        bubble: number[];
        head: number[];
        mid: number[];
      };
      dialogueUuid: string;
    }[];
    image: string;
    rootImage: string;
  }[];
}

export enum EAIFrameImageSizeType {
  DEFAULT = "default",
  VERTICAL = "vertical",
  HORIZONTAL_LEFT = "horizontal_left",
  HORIZONTAL_RIGHT = "horizontal_right",
}
