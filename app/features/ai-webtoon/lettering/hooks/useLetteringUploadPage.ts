import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";

import { FileService } from "@/app/API/FileService";
import { EAiLetteringClassificationType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { find } from "lodash";
import { LetteringService } from "../services/LetteringService";
import { TFormValuesUpload } from "../services/LetteringService.type";
import { useLetteringManagerPage } from "./useLetteringManagerPage";

const IMAGE_PATH = process.env.NEXT_PUBLIC_IMAGE_SERVER || "";

export interface ImageItem {
  name: string;
  extension: string;
  url: string;
  thumbnailUrl: string;
}

export const useLetteringUploadPage = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { languages, letteringTypes } = useLetteringManagerPage();

  const [selectedImages, setSelectedImages] = useState<ImageItem[]>([]);
  const [selectedThumbnails, setSelectedThumbnails] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [textErrorUpload, setTextErrorUpload] = useState<string>("");

  const form = useForm<TFormValuesUpload>({
    defaultValues: {
      aiLetteringTypeId: -1,
      classification: EAiLetteringClassificationType.ALL,
      aiLetteringLanguageId: -1,
      data: [],
    },
  });

  const { clearErrors, setError, reset, watch } = form;

  const watchType = watch("aiLetteringTypeId");
  const watchLang = watch("aiLetteringLanguageId");
  const watchClass = watch("classification");

  const isFormValid = !!watchType && !!watchLang && !!watchClass && selectedImages.length > 0;

  const isCheckedSFX =
    find(letteringTypes, { id: Number(watchType) })?.title.toLowerCase() === "sfx";

  const idLangAll = find(languages, { title: "All" })?.id;

  const mapImages = (
    names: string[],
    extensions: string[],
    images: string[],
    thumbnails: string[]
  ) =>
    images.map((url, i) => ({
      name: names[i],
      extension: extensions[i],
      url,
      thumbnailUrl: thumbnails[i],
    }));

  const uploadImages = useCallback(async (files: FileList | null, clearError: () => void) => {
    if (!files) return;

    const fileArray = Array.from(files).filter((file) => /^image\/(jpeg|png)$/.test(file.type));
    if (fileArray.length === 0) return;

    try {
      setIsUploading(true);
      // const thumbnails = await Promise.all(
      //   fileArray.map((file) => resizeImageWithCanvas(file, 500, 1000, "file"))
      // );

      // const keys = fileArray.map((file) => `${uuid()}-${file.name.replace(/\s+/g, "")}`);
      const names = fileArray.map((file) => file.name.split(".").slice(0, -1).join("."));
      const extensions = fileArray.map((file) => file.name.split(".").pop() || "");
      clearError();

      const responses = (
        await Promise.all(
          Array.from(fileArray).map(async (file) => {
            try {
              const { data } = await FileService.uploadContentImage({ file });
              return data?.data;
            } catch (err) {
              console.error("Upload failed", file.name, err);
              return null;
            }
          })
        )
      ).filter((res): res is NonNullable<typeof res> => res !== null);

      // const { data } = await FileService.generateUploadSignature({
      //   keys,
      //   folder: "ai_lettering",
      // });

      // await Promise.all([
      //   ...data.urls.map((url: string, i: number) =>
      //     axios.put(url, fileArray[i], {
      //       headers: { "Content-Type": "image/jpeg" },
      //     })
      //   ),
      //   ...data.thumbnailUrls.map((url: string, i: number) =>
      //     axios.put(url, thumbnails[i], {
      //       headers: { "Content-Type": "image/jpeg" },
      //     })
      //   ),
      // ]);

      const imageUrls = responses.map((key) => `${IMAGE_PATH}${key.filePath}`);
      // const thumbnailUrls = responses.map((key) => `${IMAGE_PATH}${key.thumbnailPath}`); // Todo
      const thumbnailUrls = responses.map((key) => `${key.publicUrl}`);

      console.log(thumbnailUrls);

      setSelectedImages((prev) => [
        ...prev,
        ...mapImages(names, extensions, imageUrls, thumbnailUrls),
      ]);
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      uploadImages(e.target.files, () => clearErrors("data"));
      e.target.value = "";
    },
    [uploadImages, clearErrors]
  );

  const toggleSelect = (path: string) => {
    setSelectedThumbnails((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    );
  };

  const deleteSelected = () => {
    setSelectedImages((prev) =>
      prev.filter((item) => !selectedThumbnails.includes(item.thumbnailUrl))
    );
    setSelectedThumbnails([]);
  };

  const handleSelectAllImages = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSelectedThumbnails(
        e.target.checked ? selectedImages.map((item) => item.thumbnailUrl) : []
      );
    },
    [selectedImages]
  );

  const handleSubmitUpload = useCallback(
    async (formData: TFormValuesUpload) => {
      if (selectedImages.length === 0) {
        setError("data", { type: "manual", message: "At least one image is required" });
        return;
      }

      const body = {
        ...formData,
        data: selectedImages,
        aiLetteringTypeId: Number(formData.aiLetteringTypeId),
        classification: String(formData.classification),
        aiLetteringLanguageId: Number(formData.aiLetteringLanguageId),
      };

      try {
        const res = await LetteringService.postUploadLettering(body);
        if (res.status === 201) {
          dispatch(
            toastMessageActions.addToastMessage({ title: "Upload Successfully!", type: "success" })
          );
          router.back();
        } else {
          throw new Error();
        }
      } catch (error: any) {
        const errorType = error?.response?.data?.type;
        if (errorType === "ai-lettering/existed") {
          return setTextErrorUpload(error?.response?.data?.message?.[0]);
        }
        const textError = (error as any)?.response?.data?.message?.[0] || "Upload Failed!";
        dispatch(toastMessageActions.addToastMessage({ title: textError, type: "danger" }));
      }
    },
    [selectedImages, setError, dispatch, router]
  );

  useEffect(() => {
    if (letteringTypes.length && languages.length) {
      reset({
        aiLetteringTypeId: String(letteringTypes[0].id),
        classification: EAiLetteringClassificationType.ALL,
        aiLetteringLanguageId: String(languages[0].id),
        data: [],
      });
    }
  }, [letteringTypes, languages, reset]);

  useEffect(() => {
    const updates: Partial<TFormValuesUpload> = {};

    if (isCheckedSFX) {
      if (watchClass === EAiLetteringClassificationType.ALL) {
        updates.classification = undefined;
      }
      if (Number(idLangAll) === Number(watchLang)) {
        updates.aiLetteringLanguageId = undefined;
      }
    }

    if (Object.keys(updates).length > 0) {
      reset((prev) => ({ ...prev, ...updates }));
    }
  }, [isCheckedSFX, languages, reset, watchClass, watchLang, watchType, idLangAll]);

  return {
    selectedImages,
    selectedThumbnails,
    isUploading,
    languages,
    letteringTypes,
    form,
    isFormValid,
    handleImageChange,
    handleSelectAllImages,
    toggleSelect,
    deleteSelected,
    handleSubmitUpload,
    isCheckedSFX,
    textErrorUpload,
    setTextErrorUpload,
  };
};
