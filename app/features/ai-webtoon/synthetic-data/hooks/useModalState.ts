import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { useState } from "react";

export const useModalState = () => {
  const [selectedImageId, setSelectedImageId] = useState<number | null>(null);
  const [featureSelected, setFeatureSelected] = useState<
    AiWebtoonSyntheticDataType | EAiWebtoonPrepareCharacterGeneratedImageType
  >(EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION);
  const [characterSelectedId, setCharacterSelectedId] = useState<string>("");

  return {
    selectedImageId,
    setSelectedImageId,
    featureSelected,
    setFeatureSelected,
    characterSelectedId,
    setCharacterSelectedId,
  };
};
