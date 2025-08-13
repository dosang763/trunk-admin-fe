import axios, { AxiosRequestConfig } from "axios";
import { EAiFrameImageSizeType } from "../constants/enumBE";
import {
  AddSceneRequest,
  EAiCutChapter3Type,
  InpaintRequest3,
  IReqEditImage,
  IReqUpdateCut3,
  IReqUpdateDetailScene,
  IReqUploadImageBackground,
  IResGenerateSketchImage,
  IResGetByIDChapter3,
  IResGetSketchImageByUuid,
  ISaveSketchImageRequest,
} from "./AIChapterService3.type";

export const AIChapterService3 = {
  /* api Gen 3 */
  getById3: (id: number, config?: AxiosRequestConfig) => {
    return axios.get<IResGetByIDChapter3>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3/${id}`,
      {
        ...config,
      }
    );
  },

  addScene3: async (chapterId: number, data: AddSceneRequest) => {
    return await axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter3/${chapterId}`,
      data
    );
  },

  updateScene3: (id: number, body: IReqUpdateDetailScene, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter3/${id}`,
      body,
      { ...config }
    );
  },
  deleteScene3: (id: number, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter3/${id}`,
      { ...config }
    );
  },

  addCut3: (
    sceneId: number,
    body: { type: EAiCutChapter3Type; order: number },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<{ cutId: number }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/${sceneId}`,
      body,
      { ...config }
    );
  },
  deleteCut3: (id: number, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/${id}`,
      { ...config }
    );
  },

  uploadImageBackground: (
    id: number,
    body: { images: IReqUploadImageBackground[] },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter3/add-images/${id}`,
      body,
      config
    );
  },

  generateImageBackground: (id: number, config?: AxiosRequestConfig) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter3/generate-images/${id}`,
      config
    );
  },

  deleteImageBackground: (id: number, body: { index: number }, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter3/remove-image/${id}`,
      { data: body, ...config }
    );
  },
  saveOneCut: (body: IReqUpdateCut3, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/normal-cuts`,
      body,
      config
    );
  },
  generateCut: (id: number, body: { cutId?: number }, config?: AxiosRequestConfig) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/generate-images/${id}`,
      body,
      config
    );
  },

  selectImageCut: (id: number, body: { imageIndex: number }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/select-image-by-index/${id}`,
      body,
      config
    );
  },

  deleteImageCut: (id: number, body: { imageIndex: number }, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/delete-image-by-index/${id}`,
      { data: body, ...config }
    );
  },
  addImageSelectCut: (
    id: number,
    body: { image: string; imageHeight: number; imageWidth: number },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/add-image-cut-normal/${id}`,
      body,
      config
    );
  },

  editImageCut: (id: number, body: IReqEditImage, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/edit-image/${id}`,
      body,
      config
    );
  },

  selectBackgroundInpaint: (id: number, body: { bgImage: string }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/select-bg-image-inpaint/${id}`,
      body,
      config
    );
  },

  deleteImageSelectInpaint: (id: number, config?: AxiosRequestConfig) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/delete-bg-image-inpaint/${id}`,
      { ...config }
    );
  },
  inpaintImage3: (id: number, body: InpaintRequest3, config?: AxiosRequestConfig) => {
    return axios.post<{ image: string }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/inpaint-image/${id}`,
      body,
      {
        ...config,
      }
    );
  },
  selectInpaintImage3: (id: number, body: { bgImage: string }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/select-bg-image-inpaint/${id}`,
      body,
      config
    );
  },

  updatePreviewCut3: (id: number, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/update-preview-cut/${id}`,
      config
    );
  },

  stopGenerateImages3: (
    body: { chapterId: number; cutId: number | null },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/stop-generate-images`,
      body,
      {
        ...config,
      }
    );
  },
  stopInpaintImages: (id: number, config?: AxiosRequestConfig) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/stop-inpaint-image/${id}`,
      config
    );
  },

  inpaintSketchImage3: (id: number, body: InpaintRequest3, config?: AxiosRequestConfig) => {
    return axios.post<{ uuid: string }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/sketch-inpaint-image/${id}`,
      body,
      {
        ...config,
      }
    );
  },
  getSketchImageByUuid: (uuid: string, config?: AxiosRequestConfig) => {
    return axios.get<IResGetSketchImageByUuid>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/get-sketch-inpaint-image/${uuid}`,
      { ...config }
    );
  },
  stopInpaintSketchImage: (uuid: string, config?: AxiosRequestConfig) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/stop-sketch-inpaint-image/${uuid}`,
      config
    );
  },
  saveSketchImage: (
    id: number,
    body: { images: ISaveSketchImageRequest[]; imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/add-sketch-image/${id}`,
      body,
      config
    );
  },

  sketchImage: (image: string, config?: AxiosRequestConfig) => {
    return axios.post<IResGenerateSketchImage>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/generate-sketch-image`,
      { image },
      config
    );
  },

  selectSketchImage: (
    id: number,
    body: { imageIndex: number; imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/select-sketch-image-by-index/${id}`,
      body,
      config
    );
  },

  deleteSketchImage: (
    id: number,
    body: { imageIndex: number; imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/delete-sketch-image/${id}`,
      { data: body, ...config }
    );
  },

  unselectSketchImage: (
    id: number,
    body: { imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/unselect-sketch-image-by-index/${id}`,
      body,
      config
    );
  },

  // inpaint normal
  inpaintNormal: (id: number, body: InpaintRequest3, config?: AxiosRequestConfig) => {
    return axios.post<{ image: string }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/inpaint-image-by-cut-normal/${id}`,
      body,
      config
    );
  },
  /* old */

  updateBgColor: (id: number, body: { bgColor: string }, config?: AxiosRequestConfig) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3/update-bg-color/${id}`,
      { ...body, ...config }
    );
  },

  updateOrderByPreviewScene: (
    id: number,
    body: { frameId?: string; orderByPreview: number }[],
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3/update-order-by-preview-scene-frame/${id}`,
      { data: body, ...config }
    );
  },

  updateOrderByPreviewcuts: (
    id: number,
    body: { cutId: number; orderByPreview: number }[],
    config?: AxiosRequestConfig
  ) => {
    return axios.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/update-order-by-preview-cuts/${id}`,
      { data: body, ...config }
    );
  },

  deleteOrderGenerateImage: (
    aiWebtoonOrderGenerateCutChapter3Id: number,
    config?: AxiosRequestConfig
  ) => {
    return axios.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/delete-order-generate-image/${aiWebtoonOrderGenerateCutChapter3Id}`,
      { ...config }
    );
  },
  handleConvertToAnimaginePrompt: (
    id: number,
    body: { description: string; typePrompt: string },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter3/generate-prompt-by-description/${id}`,
      body,
      config
    );
  },

  mergePreviewImages: (
    body: {
      chapterId: number;
      background: string;
      gap: number;
      images: string[];
      width: number;
      format: string;
    },
    config?: AxiosRequestConfig
  ) => {
    return axios.post<any>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter3/merge-preview-images`,
      body,
      config
    );
  },
};
