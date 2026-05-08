import { AxiosRequestConfig } from "axios";
import { EAiFrameImageSizeType } from "../constants/enumBE";
import axiosInstance from "../features/configuration/AxiosSetup";
import {
  AddSceneRequest,
  EAiCutChapter3Type,
  EAiFrameImageSize3Type,
  IAIWebtoonChapterById,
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
import { EGpuType } from "./AIGenImage3.type";
import { IData } from "../shared/types/type";

export const AIChapterService3 = {
  /* api Gen 3 */
  getById3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IAIWebtoonChapterById<IResGetByIDChapter3>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/${id}`,
      {
        ...config,
      }
    );
  },

  addScene3: async (chapterId: number, data: AddSceneRequest) => {
    return await axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter/${chapterId}`,
      data
    );
  },

  updateScene3: (id: number, body: IReqUpdateDetailScene, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter/${id}`,
      body,
      { ...config }
    );
  },
  deleteScene3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter/${id}`,
      { ...config }
    );
  },

  addCut3: (
    sceneId: number,
    body: { type: EAiCutChapter3Type; order: number },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<{ cutId: number }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/${sceneId}`,
      body,
      { ...config }
    );
  },
  deleteCut3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/${id}`,
      { ...config }
    );
  },

  uploadImageBackground: (
    id: number,
    body: { images: IReqUploadImageBackground[] },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter/add-images/${id}`,
      body,
      config
    );
  },

  generateImageBackground: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter/generate-images/${id}`,
      config
    );
  },

  deleteImageBackground: (id: number, body: { index: number }, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-scene-chapter/remove-image/${id}`,
      { data: body, ...config }
    );
  },
  saveOneCut: (body: IReqUpdateCut3, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/normal-cuts`,
      body,
      config
    );
  },
  generateCut: (
    id: number,
    body: { cutId?: number; gpu?: EGpuType },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/generate-images/${id}`,
      body,
      config
    );
  },

  selectImageCut: (id: number, body: { imageIndex: number }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/select-image-by-index/${id}`,
      body,
      config
    );
  },

  deleteImageCut: (id: number, body: { imageIndex: number }, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/delete-image-by-index/${id}`,
      { data: body, ...config }
    );
  },
  deleteMultipleImageCut: (
    id: number,
    body: { imageIndices: number[] },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/delete-multiple-images-by-index/${id}`,
      { data: body, ...config }
    );
  },
  addImageSelectCut: (
    id: number,
    body: { image: string; imageHeight: number; imageWidth: number },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/add-image-cut-normal/${id}`,
      body,
      config
    );
  },

  editImageCut: (id: number, body: IReqEditImage, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/edit-image/${id}`,
      body,
      config
    );
  },

  selectBackgroundInpaint: (id: number, body: { bgImage: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/select-bg-image-inpaint/${id}`,
      body,
      config
    );
  },

  deleteImageSelectInpaint: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/delete-bg-image-inpaint/${id}`,
      { ...config }
    );
  },
  inpaintImage3: (id: number, body: InpaintRequest3, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ image: string }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/inpaint-image/${id}`,
      body,
      {
        ...config,
      }
    );
  },
  selectInpaintImage3: (id: number, body: { bgImage: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/select-bg-image-inpaint/${id}`,
      body,
      config
    );
  },

  updatePreviewCut3: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/update-preview-cut/${id}`,
      config
    );
  },

  stopGenerateImages3: (
    body: { chapterId: number; cutId: number | null },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/stop-generate-images`,
      body,
      {
        ...config,
      }
    );
  },
  stopInpaintImages: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/stop-inpaint-image/${id}`,
      config
    );
  },

  inpaintSketchImage3: (id: number, body: InpaintRequest3, config?: AxiosRequestConfig) => {
    return axiosInstance.post<IData<{ uuid: string }>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/sketch-inpaint-image/${id}`,
      body,
      {
        ...config,
      }
    );
  },
  getSketchImageByUuid: (uuid: string, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResGetSketchImageByUuid>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/get-sketch-inpaint-image/${uuid}`,
      { ...config }
    );
  },
  stopInpaintSketchImage: (uuid: string, config?: AxiosRequestConfig) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/stop-sketch-inpaint-image/${uuid}`,
      config
    );
  },
  saveSketchImage: (
    id: number,
    body: { images: ISaveSketchImageRequest[]; imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/add-sketch-image/${id}`,
      body,
      config
    );
  },

  sketchImage: (image: string, config?: AxiosRequestConfig) => {
    return axiosInstance.post<IData<IResGenerateSketchImage>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/generate-sketch-image`,
      { image },
      config
    );
  },

  selectSketchImage: (
    id: number,
    body: { imageIndex: number; imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/select-sketch-image-by-index/${id}`,
      body,
      config
    );
  },

  deleteSketchImage: (
    id: number,
    body: { imageIndex: number; imageSizeType: EAiFrameImageSizeType },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/delete-sketch-image/${id}`,
      { data: body, ...config }
    );
  },

  unselectSketchImage: (
    id: number,
    body: { imageSizeType: EAiFrameImageSize3Type },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/unselect-sketch-image-by-index/${id}`,
      body,
      config
    );
  },

  // inpaint normal
  inpaintNormal: (id: number, body: InpaintRequest3, config?: AxiosRequestConfig) => {
    return axiosInstance.post<{ image: string }>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/inpaint-image-by-cut-normal/${id}`,
      body,
      config
    );
  },
  /* old */

  updateBgColor: (id: number, body: { bgColor: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/update-bg-color/${id}`,
      { ...body, ...config }
    );
  },

  updateOrderByPreviewScene: (
    id: number,
    body: { frameId?: string; orderByPreview: number }[],
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/update-order-by-preview-scene-frame/${id}`,
      { data: body, ...config }
    );
  },

  updateOrderByPreviewcuts: (
    id: number,
    body: { cutId: number; orderByPreview: number }[],
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/update-order-by-preview-cuts/${id}`,
      { data: body, ...config }
    );
  },

  deleteOrderGenerateImage: (
    aiWebtoonOrderGenerateCutChapter3Id: number,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/delete-order-generate-image/${aiWebtoonOrderGenerateCutChapter3Id}`,
      { ...config }
    );
  },
  handleConvertToAnimaginePrompt: (
    id: number,
    body: { description: string; typePrompt: string },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/generate-prompt-by-description/${id}`,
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
    return axiosInstance.post<any>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/merge-preview-images`,
      body,
      config
    );
  },
};
