import {
  AiWebtoonSyntheticDataType,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { useCallback, useState } from "react";
import { SyntheticDataPageService } from "../services/SyntheticDataPageService";
import { IDataResultImage } from "../types/SyntheticDataTypes";

interface UseSyntheticDataImagesProps {
  featureSelected: AiWebtoonSyntheticDataType | EAiWebtoonPrepareCharacterGeneratedImageType;
  characterSelectedId: string;
  page: number;
  size: number;
  syntheticDataId?: number;
  isChoosedSyntheticDataId?: boolean;
  characterId?: number;
}

export const useSyntheticDataImages = ({
  featureSelected,
  characterSelectedId,
  page,
  size,
  syntheticDataId,
  isChoosedSyntheticDataId,
  characterId,
}: UseSyntheticDataImagesProps) => {
  const [data, setData] = useState<IDataResultImage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [total, setTotal] = useState<number>(0);

  const fetchListSyntheticData = useCallback(
    async (showLoading: boolean, isLoadMore: boolean = false) => {
      try {
        if (showLoading) setLoading(true);
        if (isLoadMore) setIsLoadingMore(true);

        if (
          featureSelected === AiWebtoonSyntheticDataType.QwenImageEditImages ||
          featureSelected === AiWebtoonSyntheticDataType.FluxContextImages ||
          featureSelected === AiWebtoonSyntheticDataType.BLoraImages
        ) {
          const { data } = await SyntheticDataPageService.getSyntheticDataResultImages({
            page,
            limit: size,
            type: featureSelected,
            ...(characterId && { syntheticDataId: characterId }),
            ...(isChoosedSyntheticDataId &&
              characterSelectedId && { syntheticDataId: Number(characterSelectedId) }),
          });

          if (isLoadMore) {
            setData(data.data.data);
          } else {
            setData(data.data.data);
          }

          setTotal(data.data.total || 0);
        } else if (
          characterSelectedId &&
          (featureSelected === EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION ||
            featureSelected === EAiWebtoonPrepareCharacterGeneratedImageType.CUT ||
            featureSelected === EAiWebtoonPrepareCharacterGeneratedImageType.EDIT)
        ) {
          const { data } = await SyntheticDataPageService.getSyntheticDataGeneratedImages({
            page,
            limit: size,
            type: featureSelected,
            aiWebtoonPrepareCharacterId: Number(characterSelectedId),
          });

          if (isLoadMore) {
            setData(data.data.data);
          } else {
            setData(data.data.data);
          }

          setTotal(data.data.total || 0);
        } else {
          setData([]);
        }
      } catch (error) {
        console.error("Error fetching synthetic data:", error);
      } finally {
        if (showLoading) setLoading(false);
        if (isLoadMore) setIsLoadingMore(false);
      }
    },
    [featureSelected, characterSelectedId, page, size, isChoosedSyntheticDataId, characterId]
  );

  return {
    data,
    setData,
    loading,
    isLoadingMore,
    total,
    fetchListSyntheticData,
    syntheticDataId,
  };
};
