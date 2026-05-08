import { AxiosRequestConfig } from "axios";
import axiosInstance from "../features/configuration/AxiosSetup";
import {
  Dialogue,
  IReqUpdateAllSceneFrame2,
  IReqUpdateDetailSceneFrame2,
  IReqUpdateSceneFrame2Coordinates,
  IResGenDialogueBubble,
  IResGetByIDChapter2,
} from "./AIChapterService2.type";

export const AIChapterService2 = {
  getById: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResGetByIDChapter2>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/${id}`,
      {
        ...config,
      }
    );
  },
  updateAllSceneFrame: (
    id: number,
    body: IReqUpdateAllSceneFrame2,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/update-all-scene-frame/${id}`,
      body,
      config
    );
  },
  updateDetailSceneFrame: (
    id: number,
    body: IReqUpdateDetailSceneFrame2,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/update-detail-scene-frame/${id}`,
      body,
      config
    );
  },
  createNewSceneFrame: (
    id: number,
    body: { indexScenFrame: number },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/create-detail-scene-frame/${id}`,
      body,
      config
    );
  },
  updateSceneFrameCoordinates: (
    id: number,
    body: IReqUpdateSceneFrame2Coordinates,
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/update-coordinates-images-scene-frame/${id}`,
      body,
      config
    );
  },
  generateImages: (
    id: number,
    body: { frameIds: string[]; isGenerateAll?: boolean },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/generate-images/${id}`,
      body,
      {
        ...config,
      }
    );
  },

  stopGenerateImages: (
    id: number,
    body: { frameId: string | null },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/stop-generate-images/${id}`,
      body,
      {
        ...config,
      }
    );
  },

  selectImage: (
    id: number,
    body: { frameId: string; imageIndex: number },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/select-image-scene-frame/${id}`,
      body,
      config
    );
  },
  deleteImage: (
    id: number,
    body: { frameId: string; imageIndex: number },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/delete-image-scene-frame/${id}`,
      { data: body, ...config }
    );
  },
  addImage: (
    id: number,
    body: {
      frameId: string;
      rootImage: string;
      image: string;
      imageHeight: number;
      imageWidth: number;
    },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/add-image-scene-frame/${id}`,
      body,
      config
    );
  },

  regenCoordinatesImagesSceneFrame: (
    id: number,
    body: { frameId: string; dialogues: Dialogue[] },
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.post<IResGenDialogueBubble>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/regen-coordinates-images-scene-frame/${id}`,
      body,
      config
    );
  },

  deleteSceneFrame: (id: number, body: { id: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.delete<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/delete-scene-frame/${id}`,
      { data: body, ...config }
    );
  },

  updatePreviewCut: (id: number, body: { frameId: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/update-preview-cut-in-scene-frame/${id}`,
      { ...body, ...config }
    );
  },

  updateBgColor: (id: number, body: { bgColor: string }, config?: AxiosRequestConfig) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/update-bg-color/${id}`,
      { ...body, ...config }
    );
  },

  updateOrderByPreviewScene: (
    id: number,
    body: { frameId?: string; orderByPreview: number }[],
    config?: AxiosRequestConfig
  ) => {
    return axiosInstance.put<boolean>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter2/update-order-by-preview-scene-frame/${id}`,
      { data: body, ...config }
    );
  },

  // inpaintImage: (body: InpaintRequest, config?: AxiosRequestConfig) => {
  //     return axiosInstance.post<{ image: string }>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/inpaint-image`,
  //         body,
  //         {
  //             ...config,
  //         }
  //     );
  // },
  // frameImagesTemporaryByChapter: (id: number, config?: AxiosRequestConfig) => {
  //     return axiosInstance.get<IResFrameImagesTemporary[]>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/frame-images-temporary-by-chapter/${id}`,
  //         {
  //             ...config,
  //         }
  //     );
  // },
  // regenerateImageByChapter: (
  //     { id, frameId, contentPrompt, material }: IReqRegenerateImageByChapter & { id: number },
  //     config?: AxiosRequestConfig
  // ) => {
  //     return axiosInstance.post<boolean>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/regenerate-image-by-chapter/${id}`,
  //         {
  //             frameId,
  //             contentPrompt,
  //             material,
  //         },
  //         config
  //     );
  // },
  // revertImageByChapterFrame: (
  //     { id, frameId }: { id: number; frameId: string },
  //     config?: AxiosRequestConfig
  // ) => {
  //     return axiosInstance.put<boolean>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/revert-image-by-chapter-frame/${id}`,
  //         {
  //             frameId,
  //         },
  //         config
  //     );
  // },

  // saveEditorImageByChapterFrame: (
  //     id: number | string,
  //     body: ReqSaveEditorImageByChapterFrameRequest,
  //     config?: AxiosRequestConfig
  // ) => {
  //     return axiosInstance.put<boolean>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/editor-image-by-chapter-frame/${id}`,
  //         body,
  //         {
  //             ...config,
  //         }
  //     );
  // },

  // saveInpaintImage: (id: number, body: SaveInpaintRequest, config?: AxiosRequestConfig) => {
  //     return axiosInstance.post<boolean>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/save-inpaint-image-for-chapter-frame/${id}`,
  //         body,
  //         {
  //             ...config,
  //         }
  //     );
  // },

  // saveImageByChapterFrame: (
  //     id: number,
  //     body: ReqSaveImageByChapterFrame,
  //     config?: AxiosRequestConfig
  // ) => {
  //     return axiosInstance.put<boolean>(
  //         `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-chapter/save-image-by-chapter-frame/${id}`,
  //         body,
  //         {
  //             ...config,
  //         }
  //     );
  // },
};
