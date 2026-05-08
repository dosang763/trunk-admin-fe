import { AxiosResponse } from "axios";
import { AiWebtoonContentImageServerType, ImageType } from "../constants/enumBE";
import axiosInstance from "../features/configuration/AxiosSetup";
import { IData } from "../shared/types/type";

export type UploadFolder =
  | "badge"
  | "items"
  | "setting"
  | "common"
  | "event"
  | "webtoon"
  | "ai_webtoon"
  | "ai_lettering";

export type TReturnUploadImage = AxiosResponse<IData<string>>;
export type TReUploadContentImage = AxiosResponse<
  IData<{
    success: boolean;
    uploadId: number;
    filePath: string;
    thumbnailPath: string;
    publicThumbnailUrl: string;
    publicUrl: string;
    originalUrl: string;
    originalPath: string;
    externalUploadStatus: "processing" | "completed" | "failed";
    externalUploadJobId: string;
  }>
>;
export type TReturnMultiUploadImage = AxiosResponse<{
  listPath: string[];
  listPathThumbnail: string[];
}>;
export type TReturnUploadMultiFile = AxiosResponse<{
  listPath: string[];
}>;
export type TReturnCombineFile = AxiosResponse<{
  data: {
    merge_url: string;
    crop_url: string;
  };
}>;

export type TReturnGenerateUploadSignature = AxiosResponse<{
  urls: string[];
  thumbnailUrls: string[];
}>;

export type TUploadOptions = {
  folder?: UploadFolder;
  file: File;
};
export type TUploadContentImage = {
  file: File;
  server?: AiWebtoonContentImageServerType;
  description?: string;
  imageType?: ImageType;
};

export type TMultiUploadOptions = {
  folder: UploadFolder;
  files: FileList;
};

export type TCombineImagesOptions = {
  frontImage: string;
  backImage: string;
  imageCenterPointX: number;
  imageCenterPointY: number;
  // scaleX: number;
  // scaleY: number;
  rotate: number;
  topLeft?: number[] | null;
  bottomRight?: number[] | null;

  resizeWidth: number;
  resizeHeight: number;

  borderType: string;
  borderColor: string;
  borderWeight: number;
  frameHeightImageContainer?: number;
};

export type TGenerateUploadSignatureOptions = {
  keys: string[];
  folder: UploadFolder;
};

export const FileService = {
  uploadImage: (options: TUploadOptions): Promise<TReturnUploadImage> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("image", options.file);
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/content-management/upload-image`, formData)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },
  uploadMultiImage: (options: TMultiUploadOptions): Promise<TReturnMultiUploadImage> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      Array.from(options.files).forEach((file) => formData.append("images", file));
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/file/multiple-image/${options.folder}`, formData)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },
  uploadMultiFile: (options: TMultiUploadOptions): Promise<TReturnUploadMultiFile> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      Array.from(options.files).forEach((file) => formData.append("files", file));

      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/file/multiple-file/${options.folder}`, formData)
        .then((data) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },
  generateUploadSignature: (
    options: TGenerateUploadSignatureOptions
  ): Promise<TReturnGenerateUploadSignature> => {
    return new Promise((resolve, reject) => {
      if (options.keys.some((key) => /\s/.test(key))) {
        reject(new Error("Keys cannot contain whitespace"));
        return;
      }
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/file/generate-upload-signature`, options)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },
  combineImages: (options: TCombineImagesOptions): Promise<TReturnCombineFile> => {
    return axiosInstance.post(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-cut-chapter/combine-images`,
      options
    );
  },

  uploadImageSettings: (options: TUploadOptions): Promise<TReturnUploadImage> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("image", options.file);
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/admin/upload/setting-image`, formData)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },

  uploadContentImage: (option: TUploadContentImage): Promise<TReUploadContentImage> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("image", option.file);
      formData.append("server", option.server || AiWebtoonContentImageServerType.BACKEND);
      formData.append("description", option.description ?? "");
      if (option.imageType) {
        formData.append("imageType", option.imageType);
      }

      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/admin/upload/content-image`, formData)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },

  uploadFile: (options: { archive: FileList }): Promise<TReUploadContentImage> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      Array.from(options.archive).forEach((file) => formData.append("archive", file));

      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/admin/upload/bulk-upload`, formData)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },
};
