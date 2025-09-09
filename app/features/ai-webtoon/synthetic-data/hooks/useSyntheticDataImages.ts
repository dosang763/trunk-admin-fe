import {
  AiWebtoonSyntheticDataType,
  EAiBaseModelPrepareCharacterGenerateCollectionImages,
  EAiWebtoonPrepareCharacterGeneratedImageType,
} from "@/app/constants/enumBE";
import { useCallback, useState } from "react";
import { SyntheticDataPageService } from "../services/SyntheticDataPageService";
import { IDataResultImage } from "../types/SyntheticDataTypes";

interface UseSyntheticDataImagesProps {
  featureSelected: AiWebtoonSyntheticDataType | EAiWebtoonPrepareCharacterGeneratedImageType;
  characterSelected: EAiBaseModelPrepareCharacterGenerateCollectionImages | "";
  page: number;
  size: number;
}

export const useSyntheticDataImages = ({
  featureSelected,
  characterSelected,
  page,
  size,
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
          featureSelected === AiWebtoonSyntheticDataType.FluxContextImages
        ) {
          const { data } = await SyntheticDataPageService.getSyntheticDataResultImages({
            page,
            limit: size,
            type: featureSelected,
          });

          if (isLoadMore) {
            setData((prev) => [...prev, ...data.data.data]);
          } else {
            setData(data.data.data);
          }

          setTotal(data.data.total || 0);
        } else if (
          characterSelected &&
          (featureSelected === EAiWebtoonPrepareCharacterGeneratedImageType.COLLECTION ||
            featureSelected === EAiWebtoonPrepareCharacterGeneratedImageType.CUT ||
            featureSelected === EAiWebtoonPrepareCharacterGeneratedImageType.EDIT)
        ) {
          const { data } = await SyntheticDataPageService.getSyntheticDataGeneratedImages({
            page,
            limit: size,
            type: featureSelected,
            model: characterSelected,
          });

          if (isLoadMore) {
            setData((prev) => [...prev, ...data.data.data]);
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
    [featureSelected, characterSelected, page, size]
  );

  return {
    data,
    loading,
    isLoadingMore,
    total,
    fetchListSyntheticData,
  };
};
