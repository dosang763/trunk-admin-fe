import { FileService } from "@/app/API/FileService";
import {
  AiWebtoonContentImageServerType,
  EAiLetteringClassificationType,
} from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
// import { resizeImageWithCanvas } from "@/app/utils/utils";
// import axios from "axios";
import { find } from "lodash";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
// import { uuid } from "uuidv4";
import { LetteringService } from "../services/LetteringService";
import { DataDetailLettering } from "../services/LetteringService.type";
import { useLetteringManagerPage } from "./useLetteringManagerPage";

export function useLetteringEditPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { query } = router;
  const id = query.idLettering;
  const [dataDetailLetting, setDataDetailLetting] = useState<DataDetailLettering>();
  const { languages, letteringTypes } = useLetteringManagerPage();

  const [image, setImage] = useState<{
    name: string;
    extension: string;
    url: string;
    thumbnailUrl: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedThumbnail, setSelectedThumbnail] = useState<string | null>(null);

  const form = useForm<any>({
    defaultValues: {
      classification: "all",
      aiLetteringLanguageId: 0,
      aiLetteringTypeId: 0,
    },
  });

  const { clearErrors, watch, reset } = form;

  const watchType = dataDetailLetting?.aiLetteringTypeId;
  const watchLang = dataDetailLetting?.aiLetteringLanguageId;
  const watchClass = dataDetailLetting;

  const isFormValid =
    !!watchType && !!watchLang && !!watchClass && !!image && !!dataDetailLetting?.name;

  const isCheckedSFX =
    find(letteringTypes, { id: Number(watchType) })?.title.toLowerCase() === "sfx";

  const idLangAll = find(languages, { title: "All" })?.id;

  const uploadImage = useCallback(async (files: FileList | null, clearError: () => void) => {
    if (!files || files.length === 0) return;

    const file = files[0];

    if (!/^image\/(jpeg|png)$/.test(file.type)) {
      return;
    }

    try {
      setIsUploading(true);
      clearError();
      const name = file.name.split(".").slice(0, -1).join(".");
      const extension = file.name.split(".").pop() || "";

      const responses = (
        await Promise.all(
          Array.from([file]).map(async (file) => {
            try {
              const { data } = await FileService.uploadContentImage({
                file,
                server: AiWebtoonContentImageServerType.AI_SERVER,
              });
              return data?.data;
            } catch (err) {
              console.error("Upload failed", file.name, err);
              return null;
            }
          })
        )
      ).filter((res): res is NonNullable<typeof res> => res !== null);

      const imageUrls = responses.map((key) => key.publicUrl);
      const thumbnailUrls = responses.map((key) => `${key.publicThumbnailUrl}`);

      const imageData = {
        name,
        extension,
        url: imageUrls[0],
        thumbnailUrl: thumbnailUrls[0],
      };

      setImage(imageData);

      setDataDetailLetting((prev) => {
        if (!prev) return undefined;
        return {
          ...prev,
          ...imageData,
        };
      });
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      uploadImage(e.target.files, () => clearErrors("thumbnailUrl"));
      e.target.value = "";
    },
    [uploadImage, clearErrors]
  );

  const fetchDetailLettering = useCallback(async () => {
    if (id) {
      try {
        const res = await LetteringService.getDetailLettering(Number(id));
        if (res.status === 200) {
          setDataDetailLetting(res.data.data);
          setImage({
            name: res.data.data.name,
            extension: res.data.data.extension,
            url: res.data.data.url,
            thumbnailUrl: res.data.data.thumbnailUrl,
          });

          reset({
            aiLetteringTypeId: String(res.data.data.aiLetteringTypeId),
            classification: res.data.data.classification,
            aiLetteringLanguageId: String(res.data.data.aiLetteringLanguageId),
            name: String(res.data.data.name),
          });
        }
      } catch (err) {
        console.log(err);
      }
    }
  }, [id, reset]);

  useEffect(() => {
    fetchDetailLettering();
  }, [fetchDetailLettering]);

  const handleSubmitUpload = useCallback(async () => {
    if (!dataDetailLetting || !image) {
      console.error("dataDetailLetting is undefined");
      return;
    }

    const body = {
      name: dataDetailLetting.name,
      classification: dataDetailLetting.classification,
      extension: dataDetailLetting.extension,
      url: image?.url || "",
      thumbnailUrl: image?.thumbnailUrl || "",
      aiLetteringLanguageId: dataDetailLetting.aiLetteringLanguageId,
      aiLetteringTypeId: dataDetailLetting.aiLetteringTypeId,
    };
    try {
      const res = await LetteringService.putUpdateDetailLettering(Number(id), body);
      if (res.status === 200) {
        dispatch(
          toastMessageActions.addToastMessage({ title: "Edit Successfully!", type: "success" })
        );
        router.back();
      } else {
        throw new Error();
      }
    } catch (error) {
      const textError = (error as any)?.response?.data?.message || "Edit Failed!";
      console.log(error);
      dispatch(toastMessageActions.addToastMessage({ title: textError, type: "danger" }));
    }
  }, [dataDetailLetting, dispatch, id, image, router]);

  const deleteSelected = () => {
    setDataDetailLetting((prev) => {
      if (!prev) return undefined;
      return {
        ...prev,
        thumbnailUrl: "",
      };
    });
    setSelectedThumbnail(null);
    setImage(null);
  };

  useEffect(() => {
    const updates: Partial<DataDetailLettering> = {};

    if (isCheckedSFX) {
      if (dataDetailLetting?.classification === EAiLetteringClassificationType.ALL) {
        updates.classification = undefined;
      }
      if (Number(dataDetailLetting?.aiLetteringLanguageId) === Number(idLangAll)) {
        updates.aiLetteringLanguageId = undefined;
      }
    }

    if (Object.keys(updates).length > 0) {
      setDataDetailLetting((prev) => {
        if (!prev) return undefined;
        return { ...prev, ...updates } as DataDetailLettering;
      });
    }
  }, [
    dataDetailLetting?.aiLetteringLanguageId,
    dataDetailLetting?.classification,
    idLangAll,
    isCheckedSFX,
    watchLang,
  ]);

  return {
    dataDetailLetting,
    setDataDetailLetting,
    image,
    isUploading,
    languages,
    letteringTypes,
    form,
    isFormValid,
    handleImageChange,
    handleSubmitUpload,
    selectedThumbnail,
    setSelectedThumbnail,
    deleteSelected,
    isCheckedSFX,
  };
}
