import { CharacterService } from "@/app/API/CharacterService";
import { FileService } from "@/app/API/FileService";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import axios, { AxiosError } from "axios";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { AiCharacterService } from "../../create-character/services/ListPrepareCharacterService";
import {
  IGeneratedPrepare,
  IResPrepareCharacterAllItem,
} from "../../create-character/types/ListPrepareCharacterTypes";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";

export interface ImageItem {
  id: string;
  url: string;
  prompt: string | null;
  isGenerated?: boolean;
}

const BATCH_IMG = 5;

export const useTrainingBLora = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { characterId, tab: queryTab } = router.query;

  const [nameCharacter, setNameCharacter] = useState<string>("...");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isTraining, setTraining] = useState(false);
  const [tab, setTab] = useState(queryTab === "New" ? "New" : "Trained");
  const [idPrepCharacter, setIdPrepCharacter] = useState<number | null>(null);
  const [listGenerated, setListGenerated] = useState<IGeneratedPrepare[]>([]);
  const [isSelectModalOpen, setSelectModalOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState<ImageItem[]>([]);
  const [modalResetTrigger, setModalResetTrigger] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [prompt, setPrompt] = useState("");
  const [loadingRows, setLoadingRows] = useState<{ [key: string]: boolean }>({});
  const [prepareCharacterAll, setPrepareCharacterAll] = useState<IResPrepareCharacterAllItem[]>([]);

  const handleTabChange = useCallback(
    (newTab: string) => {
      setTab(newTab);
      if (router.query.from === "create-character") {
        router.push({
          pathname: router.pathname,
          query: { ...router.query, tab: newTab },
        });
      }
    },
    [router]
  );

  const handleSelectImageClick = useCallback(() => {
    setSelectModalOpen(true);
  }, []);

  const handleCloseModal = useCallback((selectedImageUrls?: string[]) => {
    setSelectModalOpen(false);
    if (selectedImageUrls && selectedImageUrls.length > 0) {
      handleProcessSelectedImages(selectedImageUrls);
    }
  }, []);

  const handleProcessSelectedImages = useCallback(async (selectedImageUrls: string[]) => {
    const newSelectedImages = selectedImageUrls.map((url) => ({
      id: uuidv4(),
      url,
      prompt: null,
    }));
    setImages((prevImages) => [...prevImages, ...newSelectedImages]);
  }, []);

  const fetchCharacterData = useCallback(
    async (id: number) => {
      try {
        setLoading(true);
        const resCharacter = await CharacterService.getCharacterById(id);
        setNameCharacter(resCharacter.data?.data?.name || "");
        setStatus(resCharacter.data?.data?.status || "");
      } catch (err) {
        console.error("Error fetching character detail:", err);
        if (
          axios.isAxiosError(err) &&
          (err.response?.data as any).message.includes("Character not found")
        ) {
          router.push("/ai-management/training-flux");
        }
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const handleUpload2 = useCallback(async () => {
    setIsUploading(true);
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "image/jpeg, image/png";

    input.onchange = async (e: Event) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files) return;

      try {
        setIsUploading(true);
        const validFiles = Array.from(files).filter((file) => {
          return file.type === "image/jpeg" || file.type === "image/png";
        });

        if (validFiles.length === 0) {
          console.error("No valid image files selected.");
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Invalid files",
              description: "Please select only JPG or PNG images.",
              type: "danger",
            })
          );
          setIsUploading(false);
          return;
        }

        const responses = (
          await Promise.all(
            Array.from(files).map(async (file) => {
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

        const urlsSave = responses.map((key) => `${key.publicUrl}`);

        const newImages = urlsSave.map<ImageItem>((path) => ({
          id: uuidv4(),
          url: path,
          prompt: null,
        }));

        setImages((prevImages) => [...prevImages, ...newImages]);
      } catch (error) {
        console.error("Error uploading batch:", error);
      } finally {
        setIsUploading(false);
      }
    };

    input.click();
    setIsUploading(false);
  }, [dispatch]);

  const handleRemoveImage = useCallback((id: string) => {
    setImages((prevImages) => prevImages.filter((img) => img.id !== id));
    setSelectedImages((prevSelectedImages) => prevSelectedImages.filter((img) => img.id !== id));
    setModalResetTrigger((prev) => !prev);
  }, []);

  const handleEditDescription = useCallback((id: string, newDescription: string) => {
    setImages((images) =>
      images.map((img) =>
        img.id === id ? { ...img, prompt: newDescription, isGenerated: false } : img
      )
    );
  }, []);

  const handleTrainAI = useCallback(async () => {
    setTraining(true);
    try {
      const r = await CharacterService.training({
        id: Number(characterId),
        data: images.map((item) => {
          return {
            url: item.url,
            id: item.id,
            prompt: "",
          };
        }),
        descriptionPrompt: prompt,
      });

      if (r.data.data === true) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Success",
            description:
              "You have successfully trained AI for the character with the uploaded images!",
            type: "success",
          })
        );
      } else {
        throw new Error("Training failed");
      }
    } catch (error) {
      console.error("Error training:", error);
      if (error instanceof AxiosError) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: error.response?.data?.message,
            type: "danger",
          })
        );
      } else {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: "Training failed",
            type: "danger",
          })
        );
      }
    } finally {
      setTraining(false);
    }
  }, [characterId, dispatch, images, prompt]);

  const hasImages = useMemo(() => images.length > 0, [images]);

  const getListGenerated = useCallback(async () => {
    const res = await AiCharacterService.getListGeneratedPrepareCharacter(Number(idPrepCharacter));
    setListGenerated(res.data.data);
  }, [idPrepCharacter]);

  const getListPrepareCharacter = useCallback(async () => {
    const res = await AiCharacterService.getPrepareCharacterAll();
    setPrepareCharacterAll(res.data.data);
  }, []);

  const handleGenerateLabel = useCallback(
    async (singleImageUrl?: string) => {
      if (singleImageUrl) {
        setLoadingRows((prev) => ({ ...prev, [singleImageUrl]: true }));
      } else {
        setIsProcessing(true);
      }

      try {
        const imageUrls = singleImageUrl
          ? [singleImageUrl]
          : [...images, ...selectedImages].map((img) => img.url);

        for (let i = 0; i < imageUrls.length; i += BATCH_IMG) {
          const batch = imageUrls.slice(i, i + BATCH_IMG);
          const resPrompt = await CharacterService.generateDescriptionLabelByImages({
            images: batch,
            prompt: prompt,
          });
          const promptMap = resPrompt.data.reduce((acc, item) => {
            acc[item.url] = item.prompt;
            return acc;
          }, {} as Record<string, string>);

          setImages((prevImages) =>
            prevImages.map((img) =>
              promptMap[img.url]
                ? {
                    ...img,
                    prompt: promptMap[img.url],
                    isGenerated: true,
                  }
                : img
            )
          );
        }
      } catch (error) {
        console.error("Error generating labels:", error);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Failed",
            description: "Failed to generate labels",
            type: "danger",
          })
        );
      } finally {
        if (singleImageUrl) {
          setLoadingRows((prev) => ({ ...prev, [singleImageUrl]: false }));
        } else {
          setIsProcessing(false);
        }
      }
    },
    [images, selectedImages, prompt, dispatch]
  );

  useEffect(() => {
    if (characterId) {
      fetchCharacterData(Number(characterId));
    }
  }, [characterId, fetchCharacterData]);

  useEffect(() => {
    getListPrepareCharacter();
  }, [getListPrepareCharacter]);

  useEffect(() => {
    getListGenerated();
  }, [getListGenerated]);

  return {
    nameCharacter,
    images,
    loading,
    isUploading,
    isTraining,
    tab,
    listGenerated,
    isSelectModalOpen,
    selectedImages,
    modalResetTrigger,
    isProcessing,
    status,
    prompt,
    loadingRows,
    prepareCharacterAll,
    idPrepCharacter,
    hasImages,
    handleTabChange,
    handleSelectImageClick,
    handleCloseModal,
    handleUpload2,
    handleRemoveImage,
    handleEditDescription,
    handleTrainAI,
    handleGenerateLabel,
    setPrompt,
    setImages,
    setIdPrepCharacter,
    characterId,
  };
};
