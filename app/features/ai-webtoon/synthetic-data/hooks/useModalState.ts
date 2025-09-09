import {
  AiWebtoonSyntheticDataType,
  EAiBaseModelPrepareCharacterGenerateCollectionImages,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { useState } from "react";

export const useModalState = () => {
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [featureSelected, setFeatureSelected] = useState<
    AiWebtoonSyntheticDataType | EAiWebtoonPrepareCharacterGeneratedImageType
  >(EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION);
  const [characterSelected, setCharacterSelected] = useState<
    EAiBaseModelPrepareCharacterGenerateCollectionImages | ""
  >(EAiBaseModelPrepareCharacterGenerateCollectionImages.QWEN);

  return {
    selectedImageId,
    setSelectedImageId,
    featureSelected,
    setFeatureSelected,
    characterSelected,
    setCharacterSelected,
  };
};
