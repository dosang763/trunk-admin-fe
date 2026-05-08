import { CharacterService } from "@/app/API/CharacterService";
import { Character, TypeTraining } from "@/app/API/CharacterService.type";
import { FileService } from "@/app/API/FileService";
import { TOption } from "@/app/components/bases/SelectBox";
import {
  AiWebtoonContentImageServerType,
  AiWebtoonSyntheticDataType,
} from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { downloadImageFromUrl } from "@/app/utils/utils";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { SyntheticDataPageService } from "../services/SyntheticDataPageService";
import { IResDetailStoryByIdData, SyntheticDataImage } from "../types/SyntheticDataTypes";
import { useSynthenticUpdate } from "./useSynthenticUpdate";
import { AiCharacterService } from "../../create-character/services/ListPrepareCharacterService";
import { IResPrepareCharacterAllItem } from "../../create-character/types/ListPrepareCharacterTypes";

export const useTrainingSyntheticData = () => {
  const router = useRouter();
  const { characterId } = router.query;
  const typeTraining = router.query.type as string;
  const dispatch = useAppDispatch();

  // State management
  const [loading, setLoading] = useState<boolean>(false);
  const [detail, setDetail] = useState<IResDetailStoryByIdData | null>(null);
  const [data, setData] = useState<SyntheticDataImage[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isTraining, setTraining] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [characterOptions, setCharacterOptions] = useState<TOption[]>([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(null);
  const [openModalSelectImage, setOpenModalSelectImage] = useState<boolean>(false);
  const [prepareCharacterAll, setPrepareCharacterAll] = useState<IResPrepareCharacterAllItem[]>([]);

  // Show toast message
  const showToast = useCallback(
    (title: string, description: string, type: "success" | "danger") => {
      dispatch(
        toastMessageActions.addToastMessage({
          title,
          description,
          type,
        })
      );
    },
    [dispatch]
  );

  // Fetch story detail and images
  const fetchDetailStory = useCallback(
    async (showLoading: boolean) => {
      try {
        if (showLoading) setLoading(true);
        const res = await SyntheticDataPageService.getDetailStoryById(Number(characterId));
        setDetail(res.data.data);
        let dataResult: SyntheticDataImage[] = [];
        switch (typeTraining) {
          case AiWebtoonSyntheticDataType.BLoraImages:
            dataResult = res.data.data.bLoraImages || [];
            break;
          case AiWebtoonSyntheticDataType.FluxContextImages:
            dataResult = res.data.data.fluxContextImages || [];
            break;
          case AiWebtoonSyntheticDataType.QwenImageEditImages:
            dataResult = res.data.data.qwenImageEditImages || [];
            break;
          default:
            dataResult = [];
        }
        setData(dataResult);
      } catch (error) {
        console.error("Error fetching story list:", error);
      } finally {
        setLoading(false);
      }
    },
    [characterId, typeTraining]
  );

  const getListPrepareCharacter = useCallback(async () => {
    const res = await AiCharacterService.getPrepareCharacterAll();
    setPrepareCharacterAll(res.data.data);
  }, []);

  // Fetch all characters for selection
  const fetchAllCharacters = useCallback(
    async (showLoading: boolean) => {
      try {
        if (showLoading) setLoading(true);
        const res = await CharacterService.getAllCharacter(TypeTraining.B_LORA_STYLE);
        const originalOptions: TOption[] = res.data.data.map((char: Character) => ({
          label: char.name,
          value: char.id,
        }));

        const firstCharacterId =
          originalOptions.length > 0 ? Number(originalOptions[0].value) : null;
        const sortedOptions = [...originalOptions].sort((a, b) => a.label.localeCompare(b.label));

        setCharacterOptions(sortedOptions);
        if (!selectedCharacterId) {
          setSelectedCharacterId(firstCharacterId);
        }
      } catch (error) {
        console.error("Error fetching character list:", error);
      } finally {
        setLoading(false);
      }
    },
    [selectedCharacterId]
  );

  // Handle generate all
  const handleGenerateAll = useCallback(async () => {
    try {
      setIsProcessing(true);
      const paramData = data.map((item) => ({
        id: item.id,
        image: item.image,
        prompt: item.prompt,
      }));

      const res = await SyntheticDataPageService.generateImages(Number(characterId), {
        data: paramData,
        type: typeTraining as AiWebtoonSyntheticDataType,
        ...(typeTraining === AiWebtoonSyntheticDataType.BLoraImages && {
          characterId: Number(selectedCharacterId),
        }),
      });

      if (res.data) {
        showToast("Success", "Images generated successfully.", "success");
      }
    } catch (error) {
      console.error("Error generating label:", error);
      showToast("Error", "Failed to generate images.", "danger");
    } finally {
      await fetchDetailStory(false);
      setIsProcessing(false);
    }
  }, [characterId, data, fetchDetailStory, selectedCharacterId, showToast, typeTraining]);

  // Handle download all
  const handleDownloadAll = useCallback(async () => {
    if (!data || data.length === 0) {
      showToast("No images", "There are no images to download.", "danger");
      return;
    }

    try {
      setIsProcessing(true);
      await Promise.all(
        data.map((item) =>
          item.resultImages.map((resultImage) => downloadImageFromUrl(resultImage.image, "png"))
        )
      );

      showToast("Success", "All images downloaded successfully.", "success");
    } catch (error) {
      console.error("Error downloading images:", error);
      showToast("Error", "Failed to download all images.", "danger");
    } finally {
      setIsProcessing(false);
    }
  }, [data, showToast]);

  // Handle image upload
  const handleUpload = useCallback(async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept = "image/jpeg, image/png";

    input.onchange = async (e: Event) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files || files.length === 0) {
        setIsUploading(false);
        return;
      }

      try {
        setIsUploading(true);

        const validFiles = Array.from(files).filter((file) => {
          return file.type === "image/jpeg" || file.type === "image/png";
        });

        if (validFiles.length === 0) {
          showToast("Invalid files", "Please select only JPG or PNG images.", "danger");
          return;
        }

        const responses = (
          await Promise.all(
            validFiles.map(async (file) => {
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

        const { data } = await SyntheticDataPageService.uploadImagesTrainingStory(
          Number(characterId),
          {
            images: urlsSave,
            type: typeTraining as AiWebtoonSyntheticDataType,
          }
        );

        if (data) {
          showToast("Success", "Upload image successfully.", "success");
          fetchDetailStory(false);
        } else {
          showToast("Error", "Upload image failed.", "danger");
        }
      } catch (error) {
        console.error("Error uploading batch:", error);
        showToast("Error", "Upload image failed.", "danger");
      } finally {
        setIsUploading(false);
      }
    };

    // open file selection dialog
    input.click();
  }, [characterId, typeTraining, showToast, fetchDetailStory]);

  const onSaveImageSelectUpload = useCallback(async (urls: string[]) => {
    try {
      const { data } = await SyntheticDataPageService.uploadImagesTrainingStory(
        Number(characterId),
        {
          images: urls,
          type: typeTraining as AiWebtoonSyntheticDataType,
        }
      );

      if (data) {
        showToast("Success", "Upload image successfully.", "success");
        fetchDetailStory(false);
      } else {
        showToast("Error", "Upload image failed.", "danger");
      }
    } finally {
      setIsUploading(false);
    }
  }, []);

  // Handle image removal
  const handleRemoveImage = useCallback(
    async (id: number) => {
      try {
        setIsProcessing(true);
        await SyntheticDataPageService.deleteStory(id);
        fetchDetailStory(false);
        showToast("Success", "Removed image successfully.", "success");
      } catch (error) {
        console.error("Error removing image:", error);
        showToast("Error", "Failed to remove image.", "danger");
      } finally {
        setIsProcessing(false);
      }
    },
    [characterId, typeTraining, fetchDetailStory, showToast]
  );

  // Handle description editing
  const handleEditDescription = useCallback((id: number, newDescription: string) => {
    setData((images) =>
      images.map((img) => (img.id === id ? { ...img, prompt: newDescription } : img))
    );
  }, []);

  // Handle label generation
  const handleGenerateLabel = useCallback(
    async (id: number) => {
      try {
        const paramData = data
          .filter((item) => item.id === id)
          .map((item) => ({
            image: item.image,
            id: item.id,
            prompt: item.prompt,
          }));
        const res = await SyntheticDataPageService.generateImages(Number(characterId), {
          data: paramData,
          type: typeTraining as AiWebtoonSyntheticDataType,
          ...(typeTraining === AiWebtoonSyntheticDataType.BLoraImages && {
            characterId: Number(selectedCharacterId),
          }),
        });

        if (res.data) {
          showToast("Success", "Generated label successfully.", "success");
        }
      } catch (error) {
        console.error("Error generating label:", error);
        showToast("Error", "Failed to generate label.", "danger");
      } finally {
        fetchDetailStory(false);
      }
    },
    [data, characterId, typeTraining, selectedCharacterId, showToast, fetchDetailStory]
  );

  // Handle character selection change
  const handleCharacterChange = useCallback((value: string | number) => {
    setSelectedCharacterId(Number(value));
  }, []);

  // Handle image download
  const handleDownloadImage = useCallback(async (imageUrl: string) => {
    await downloadImageFromUrl(imageUrl, "png");
  }, []);

  const onSaveSlectImage = useCallback(async (resultImageId: number) => {
    try {
      await SyntheticDataPageService.selectResultActiveImage(Number(resultImageId));
      fetchDetailStory(false);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchDetailStory(true);
    fetchAllCharacters(true);
    getListPrepareCharacter();

    // const interval = setInterval(() => {
    //   fetchDetailStory(false);
    // }, 6000);

    // return () => clearInterval(interval);
  }, [fetchDetailStory, getListPrepareCharacter, fetchDetailStory]);

  useSynthenticUpdate(
    Number(characterId),
    () => {
      fetchDetailStory(false);
    },
    (error) => {
      console.error(error);
    }
  );
  const handleBack = () => {
    router.push("/ai-management/synthetic-data");
  };

  return {
    // State
    loading,
    detail,
    data,
    isUploading,
    isTraining,
    isProcessing,
    characterOptions,
    selectedCharacterId,
    typeTraining: typeTraining as AiWebtoonSyntheticDataType,
    characterId: Number(characterId),
    openModalSelectImage,
    setOpenModalSelectImage,

    // Handlers
    handleGenerateAll,
    handleDownloadAll,
    handleUpload,
    handleRemoveImage,
    handleEditDescription,
    handleGenerateLabel,
    handleCharacterChange,
    handleDownloadImage,
    handleBack,
    onSaveImageSelectUpload,
    prepareCharacterAll,
    onSaveSlectImage,
  };
};
