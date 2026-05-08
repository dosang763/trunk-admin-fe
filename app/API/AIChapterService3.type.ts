import { IImageState } from "../components/modals/modal-edit-bubble/EditArea";
import { FONT_STYLE_NAME } from "../constants/font";
import { IMeta } from "../shared/types/type";
import { EGpuType } from "./AIGenImage3.type";
import { Status } from "./CharacterService.type";
export interface IResGetByIDChapter3 {
  id: number;
  aiWebtoonStoryId: number;
  title: string;
  chapter: string;
  file: string;
  fileName: string;
  scenes: SceneFrame3[];
  warning: string;
  status: string;
  statusGenerateImage: Status;
  createdAt: Date;
  updatedAt: Date;
  order: number;
  deletedAt: null;
  aiWebtoonStory: AIWebtoonStory;
  bgColor: string;
  adminId: number;
  characters: Character3[];
}
export interface IAIWebtoonChapterById<IResGetByIDChapter3> extends IMeta {
  data: IResGetByIDChapter3;
}

export interface SceneFrame3 {
  id: number;
  aiWebtoonChapter3Id: number;
  title: string;
  description: string;
  prompt: string;
  numberOfImages: number | string;
  width: number;
  height: number;
  images: ImageBackground[];
  imageSizeType: string;
  order: number;
  statusGenerateImage: string;
  createdAt: Date;
  updatedAt: Date;
  cuts: Cut[];
  isDaft: boolean | undefined;
  negativePrompt?: string;
  danbooruPrompt?: string;
  negativeDescription?: string;
  info?: string;
  seed?: string | null;
  cfgScale: number | string;
  steps: number | string;
  baseModel?: EAiBaseModelGenImageType | EAiBaseModelInpaintType;
}
export interface Cut {
  id: number;
  aiWebtoonSceneChapterId: number;
  type: string;
  description: string;
  generalPrompt: string | null;
  characters: string[];
  dialogues: null;
  warning: string;
  statusGenerateImage: string;
  images: Image[];
  imageIndex: number;
  numberOfImages: number | string;
  totalNumberOfImages: number;
  apiGenName: string;
  imageGenerateType: string;
  isPreview: boolean;
  orderByPreview: number;
  imageSizeType: string;
  imageWidth: number;
  imageHeight: number;
  createdAt: Date;
  updatedAt: Date;
  isDaft: boolean | undefined;
  order: number;
  bgImage: string | null;
  baseModel: EAiBaseModelGenImageType | EAiBaseModelInpaintType;
  controlNetCannyImages: SketchImage[];
  controlNetCannyIndex: number | null;
  controlNetStrengthCanny?: number;
  orderWaitingNumber: number;
  orderWaitingId: number;
  negativePrompt: string;
  danbooruPrompt: string;
  isGeneratingPrompt: boolean;
  negativeDescription: string;
  isGeneratingNegativePrompt: boolean;
  isGeneratingDanbooruPrompt: boolean;
  info: string;
  seed: string | null;
  cfgScale: number | string;
  steps: number | string;
  controlNetDepthImages: SketchImage[];
  controlNetDepthIndex: number | null;
  controlNetStrengthDepth?: number;
}
export interface OriginalConfig {
  info?: string;
  description?: string;
  negativeDescription?: string;
  generalPrompt?: string;
  negativePrompt?: string;
  danbooruPrompt?: string;
  imageSizeType?: string;
  imageWidth?: number;
  imageHeight?: number;
  characters?: Character3[];
  baseModel?: EAiBaseModelGenImageType | EAiBaseModelInpaintType;
  controlNetStrengthCanny?: number | string;
  controlNetStrengthDepth?: number | string;
  sketchImage?: string;
  depthImage?: string;
  seed?: string | null;
  cfgScale?: number | string;
  steps?: number | string;
  numberOfImages?: number | string;
}
export interface SketchImage {
  image: string;
  imageWidth: number;
  imageHeight: number;
}

export interface Dialogue3 {
  characterUuid: string;
  content: string;
  dialogueUuid: string;
}

export interface CutCharacter {
  characterUuid: string;
}

export interface Coordinate3 {
  head: number[];
  bubble: number[];
  mid: number[];
}

export interface IEffect3 {
  image: string;
  zIndex: number;
  rotate: number;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  x: number;
  y: number;
  isDisable?: boolean;
  flipX?: boolean;
  flipY?: boolean;
  text?: string;
}

export interface IText3 {
  image?: string;
  text: string;
  textJson: string;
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
  isDisable?: boolean;
  fontColor: string;
  scale: number;
  textAlign?: "left" | "center" | "right";
  hasBeenMoved?: boolean;
  flipX?: boolean;
  flipY?: boolean;
}

export interface Image {
  image: string;
  rootImage: string;
  bubbles: Bubble[];
  effects: IEffect3[];
  texts: IText3[];
  imageHeight: number;
  imageWidth: number;
  cfgScale: number;
  seed: string;
  steps?: number;
  sampler: string;
  finishedImage: string;
  editConfig?: EditConfig;
  prompt?: string;
  characters?: Character3[];
  baseModel: EAiBaseModelType;
  type: string;
  editImage: string;
  borderConfig: IBorderConfig;
  frameWidthImageContainer?: number;
  frameHeightImageContainer?: number;
  originalConfig?: OriginalConfig;
  gpu?: EGpuType;
  startTime?: string | null;
  endTime?: string | null;
  duration?: number;
}

export interface AIWebtoonStory {
  id: number;
  title: string;
  isReady: boolean;
  characters: Character3[];
  status: string;
  adminId: number;
  isHidden: boolean;
  effects: any[];
  fontFamily: string;
  fontSize: number;
  fontStyle: string;
  fontWeight: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;

  aiLetteringLanguageId: number;
  dialogueColor: string;
  dialogueFontStyle: "string";
  bubbleFillColor: string;
  bubbleStrokeColor: string;
  latestChapterUpdatedAt: string;

  borderType: string;
  borderColor: string;
  borderWeight: number;
}
export interface Character3 {
  uuid: string;
  characterId: string;
  character: string;
  gender: string;
  type: string;
}
export interface IReqUpdateAllCut3 {
  sceneFrame: {
    id?: string;
    description: string;
    generalPrompt: string | null;
    numberOfImages: number;
    isPreview: boolean;
    imageSizeType: string;
    imageHeight: number;
    imageWidth: number;
  }[];
}
export interface IReqUpdateCut3 {
  cuts: {
    id: number;
    description?: string;
    generalPrompt?: string | null;
    numberOfImages?: number;
    indexScenFrame?: number;
    isPreview?: boolean;
    imageSizeType?: string;
    imageHeight?: number;
    imageWidth?: number;
    characterUuids?: string[];
    baseModel?: EAiBaseModelGenImageType | EAiBaseModelInpaintType;
    controlNetStrengthCanny?: number;
    negativePrompt?: string;
    danbooruPrompt?: string;
    negativeDescription?: string;
    info?: string;
    seed?: string | null;
    steps?: number;
    cfgScale?: number;
    controlNetStrengthDepth?: number;
  }[];
}

export interface IReqUpdateDetailScene {
  title: string;
  description: string;
  prompt: string;
  numberOfImages: number;
  imageSizeType: string;
  width: number;
  height: number;
  negativePrompt?: string;
}

// regenCoordinatesImagesSceneFrame
export interface IResGenDialogueBubble3 {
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

export interface ImageBackground {
  image: string;
  url?: string;
  width: number;
  height: number;
  imageSizeType: string;
  description: string;
  prompt: string;
}

export enum EAiFrameImageSize3Type {
  DEFAULT = "default",
  VERTICAL = "vertical",
  HORIZONTAL_LEFT = "horizontal_left",
  HORIZONTAL_RIGHT = "horizontal_right",
  SKETCH_IMAGE = "sketch_image",
  CONTROLNET_CANNY = "controlnet_canny",
  CONTROLNET_DEPTH = "controlnet_depth",
}
export enum EAiCutChapter3Type {
  NORMAL = "normal",
  INPAINT = "inpaint",
}

export interface AddSceneRequest {
  title: string;
  order: number;
  cutIds: string[];
}
export interface IReqUploadImageBackground {
  url: string;
  width: number;
  height: number;
}
export interface IBorderConfig {
  borderType: string;
  borderColor: string;
  borderWeight: number;
}
export interface IReqEditImage {
  bubbles: Bubble[];
  effects: IEffect3[];
  texts: IText3[];
  editConfig: IImageState;
  finishedImage: string;
  editImage: string;
  borderConfig: IBorderConfig;
  frameHeightImageContainer?: number;
  frameWidthImageContainer?: number;
}

export interface Bubble {
  characterUuid: string;
  content: string;
  coordinate: Coordinate3;
  bubbleType: string;
  bubbleBorderColor?: string;
  bubbleBackgroundColor?: string;
  bubbleWidth: "auto" | number;
  bubbleHeight: "auto" | number;
  fontFamily: string;
  fontSize: number;
  fontWeight?: keyof typeof FONT_STYLE_NAME;
  fontStyle?: string;
  bubbleFontColor?: string;
  contentJson?: string;
}

export interface EditConfig {
  left: number;
  top: number;
  width: number;
  height: number;
  angle: number;
  scaleX: number;
  scaleY: number;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  image: string;
  frameWidth: number;
  frameHeight: number;

  newConfig?: INewConfig;
  isEdited?: boolean;
  isCropped?: boolean;
  imageCenterPoint?: { x: number; y: number };
}

export interface INewConfig {
  scaleX?: number;
  scaleY?: number;
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  image1?: string;
  image2?: string;
  width?: number;
  height?: number;
  imageCenterPointX?: number;
  imageCenterPointY?: number;
  rotate?: number;
  topLeft?: number[] | null;
  bottomRight?: number[] | null;
  imageCenterPoint?: { x: number; y: number };
}

export interface InpaintRequest3 {
  prompt: string;
  originImage: string;
  maskImage: string;
  characterUuids: string[];
  baseModel: EAiBaseModelInpaintType;
  numberOfImages?: number;
  negativePrompt?: string;
}

export interface ISaveSketchImageRequest {
  image: string;
  imageHeight: number;
  imageWidth: number;
}
export interface IResGenerateSketchImage {
  sketch_url: string;
  imageHeight: number;
  imageWidth: number;
}

export interface IResGetSketchImageByUuid {
  cutId: number;
  apiName: string;
  image: string;
  imageHeight: number;
  imageWidth: number;
}
export enum EAiBaseModelType {
  FLUX_NORMAL = "FLUX_NORMAL",
  FLUX_ADULT = "FLUX_ADULT",
  SDXL_ADULT = "SDXL_ADULT",
}
export enum EAiImageType {
  INPAINT_IMAGE = "inpaint_image",
  GENERATE_IMAGE = "generate_image",
}
export enum EAiBaseModelGenImageType {
  FLUX_NORMAL = "FLUX_NORMAL",
  FLUX_ADULT = "FLUX_ADULT",
  SDXL_4_OPT = "SDXL_4_OPT",
  DREAM_BOOTH = "DREAM_BOOTH",
}

export enum EAiBaseModelInpaintType {
  FLUX_NORMAL = "FLUX_NORMAL",
  FLUX_ADULT = "FLUX_ADULT",
  SDXL_ADULT = "SDXL_ADULT",
  SDXL_4_OPT = "SDXL_4_OPT",
}
export interface CharactersGeneral3 {
  character: string;
  gender: string;
  characterId: string;
  uuid: string;
  type: string;
}
