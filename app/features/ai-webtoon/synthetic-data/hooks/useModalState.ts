import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { useState } from "react";

export const useModalState = () => {
  const [selectedImageIds, setSelectedImageIds] = useState<number[]>([]);
  const [featureSelected, setFeatureSelected] = useState<
    AiWebtoonSyntheticDataType | EAiWebtoonPrepareCharacterGeneratedImageType
  >(EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION);
  const [characterSelectedId, setCharacterSelectedId] = useState<string>("");

  return {
    selectedImageIds,
    setSelectedImageIds,
    featureSelected,
    setFeatureSelected,
    characterSelectedId,
    setCharacterSelectedId,
  };
};
